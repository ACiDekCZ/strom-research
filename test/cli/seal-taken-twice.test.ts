// A research that went through several computers: A made it, B took it over, C took it from B (found 2027-01-02: every
// full check then said for good that the taking over on B was written outside strom, and nothing could settle it). What
// other computers wrote before the last taking over with this computer's key was taken with it; anything after it, a
// made-up taking over, a changed signature and a broken chain are said as ever. The keys are the test's own, each
// computer a settings folder of its own; the taking over is made as strom makes it, by its functions.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { Tree, type Op } from "../../src/core/tree.ts";
import { ADOPTED_COMMIT, verifyFast, verifyFull } from "../../src/core/integrity.ts";
import { createKey, fingerprint, signOp } from "../../src/core/seal.ts";
import { opsLogs } from "../../src/core/opslog.ts";
import * as gitOf from "../../src/core/git.ts";

const opts = { skip: !hasGit };

const git = (cwd: string, ...args: string[]) => execFileSync("git", ["-c", "user.name=Lhoták", "-c", "user.email=l@example.org", ...args], { cwd, encoding: "utf8" });

/** Lhotákovi made on computer A; `on(pc)` is the environment of a computer, `open(pc)` the tree as it sees it. */
async function made() {
  const w = new World();
  const on = (pc: string) => ({ STROM_CONFIG_DIR: path.join(w.dir, `settings ${pc}`) });
  const settle = async (pc: string) => {
    await w.ok(["setup", "--yes"], { env: on(pc) });
    w.historyAsked(on(pc));
  };
  await settle("A");
  await w.ok(["init", "Lhotákovi"], { env: on("A") });
  const root = (w.cwd = w.treeDir("Lhotákovi"));
  await w.ok(["person", "add", "Jan /Lhoták/", "--sex", "M"], { env: on("A") });
  const open = (pc: string) => {
    gitOf.resetCache();
    return Tree.open(root, { ...w.env, ...on(pc) });
  };
  /** Taken over on a computer, as strom seal adopt does on the person's yes. */
  const takeOver = async (pc: string) => {
    await settle(pc);
    const tree = open(pc);
    assert.deepEqual(errors(tree), [], `before the taking over on ${pc}`);
    tree.withTreeLock(() => {
      if (!tree.key) createKey(tree.env, tree.config.id);
      tree.reloadKey();
      tree.appendOp({ op: "seal.adopt", targets: [], files: [], summary: "Tree adopted on this computer" });
      tree.commit(ADOPTED_COMMIT);
    });
  };
  const add = (pc: string, name: string) => w.ok(["person", "add", name, "--sex", "F"], { env: on(pc) });
  return { w, on, root, open, takeOver, add };
}

const errors = (tree: Tree) => verifyFull(tree).findings.filter((f) => f.level === "error").map((f) => `${f.code} ${f.file ?? ""} ${f.message}`);
const codes = (tree: Tree) => verifyFull(tree).findings.filter((f) => f.level === "error").map((f) => f.code);

const readOps = (file: string) => fs.readFileSync(file, "utf8").trimEnd().split("\n").map((l) => JSON.parse(l) as Op);
const writeOps = (file: string, ops: Op[]) => fs.writeFileSync(file, ops.map((o) => JSON.stringify(o)).join("\n") + "\n");
/** The log whose operation is the taking over with this computer's key. */
const adoptionLog = (tree: Tree) => opsLogs(tree.dataDir).find((f) => readOps(f).some((o) => o.op === "seal.adopt" && o.k === fingerprint(tree.key!)))!;
/** An operation as an unknown strom would sign it. */
const madeUp = (prev: string, at: string, op = "person.edit"): Op => ({ at, by: "user", op, targets: [], files: [], summary: "x", prev, k: "ab".repeat(6), sig: "cd".repeat(16) }) as Op;
const LATER = "2099-01-01T00:00:00.000Z";

/** The fingerprint of a computer's key of the tree. */
function keyOf(env: Record<string, string>, root: string): string {
  const id = readJsonFile(path.join(root, "strom.json")).id as string;
  return fingerprint(Buffer.from(fs.readFileSync(path.join(env.STROM_CONFIG_DIR!, "keys", `${id}.key`), "utf8").trim(), "hex"));
}

/** A → B → C, work on each. */
async function twice() {
  const s = await made();
  await s.takeOver("B");
  await s.add("B", "Eva /Lhotáková/");
  await s.takeOver("C");
  await s.add("C", "Anna /Lhotáková/");
  return s;
}

test("taken over twice: check, verify, doctor and seal accept find nothing, without the keys of before and with nothing written", opts, async () => {
  const { w, on, root, open } = await twice();
  const before = git(root, "rev-parse", "HEAD");
  for (const cmd of ["check", "verify"]) {
    const r = await w.run([cmd, "--json"], { env: on("C") });
    assert.equal(r.code, 0, r.out + r.err);
  }
  const doctor = await w.run(["doctor"], { env: on("C"), tty: true });
  assert.match(doctor.out, /Lhotákovi/, doctor.out);
  assert.doesNotMatch(doctor.out, /strom verify|strom repair|strom seal adopt/, doctor.out);
  const accept = await w.ok(["seal", "accept", "--preview", "--json"], { env: on("C") });
  assert.equal(accept.json.refused, 0, accept.out);
  assert.deepEqual(errors(open("C")), []);
  assert.equal(git(root, "rev-parse", "HEAD"), before, "only read");
  assert.equal(git(root, "status", "--porcelain"), "");
  w.cleanup();
});

test("taken over three and four times, then again on the first computer: nothing said on the one that has it", opts, async () => {
  const { w, open, takeOver, add } = await twice();
  await takeOver("D");
  await add("D", "Žofie /Lhotáková/");
  assert.deepEqual(errors(open("D")), []);
  await takeOver("E");
  assert.deepEqual(errors(open("E")), []);
  // back on A with its settings gone: a new key there
  fs.rmSync(path.join(w.dir, "settings A"), { recursive: true });
  await takeOver("A");
  await add("A", "Ota /Lhoták/");
  assert.deepEqual(errors(open("A")), []);
  w.cleanup();
});

test("a package of a research taken over twice comes to a computer that has its key: where it was last, and back on the first", opts, async () => {
  const { w, on, root } = await twice();
  const zip = path.join(w.dir, "lhotakovi.zip");
  await w.ok(["pack", "--out", zip], { env: on("C") });
  const head = git(root, "log", "-1", "--format=%s").trim();
  // the folder itself is gone from here: only the keys stayed (strom trees remove)
  fs.rmSync(root, { recursive: true });
  for (const [pc, adopted] of [["C", false], ["A", true]] as const) {
    w.cwd = w.dir;
    const r = await w.run(["unpack", zip], { env: on(pc), tty: true, answers: Array(6).fill("") });
    assert.equal(r.code, 0, `${pc}: ${r.out}${r.err}`);
    assert.equal(/převzato na tento počítač/u.test(r.out), adopted, r.out);
    w.cwd = root;
    const verify = await w.run(["verify", "--json"], { env: on(pc) });
    assert.equal(verify.code, 0, `${pc}: ${verify.out}`);
    assert.ok(git(root, "log", "--format=%s").split("\n").includes(head), "its history came along");
    await w.ok(["person", "add", "Petr /Lhoták/", "--sex", "M"], { env: on(pc) });
    assert.equal((await w.run(["check"], { env: on(pc) })).code, 0);
    w.cwd = w.dir;
    fs.rmSync(root, { recursive: true });
  }
  w.cleanup();
});

test("a package coming back to the first computer is refused while a record of it, or its own work in it, was changed", opts, async () => {
  const { w, on, root } = await twice();
  const zip = path.join(w.dir, "lhotakovi.zip");
  const refused = async (what: RegExp) => {
    gitOf.resetCache();
    await w.ok(["pack", "--out", zip], { env: on("C") });
    const aside = path.join(w.dir, "aside");
    fs.renameSync(root, aside);
    w.cwd = w.dir;
    const r = await w.run(["unpack", zip], { env: on("A"), tty: true, answers: Array(6).fill("") });
    assert.notEqual(r.code, 0, r.out);
    assert.match(r.err, what, r.err);
    assert.ok(!fs.existsSync(root), "nothing left of it");
    fs.renameSync(aside, root);
    w.cwd = root;
    fs.rmSync(zip);
  };
  // a record changed and committed with git under a message that looks like strom's
  const people = path.join(root, "data", "persons");
  const file = path.join(people, fs.readdirSync(people).sort()[0]!);
  const was = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, was.replace("Lhoták", "Lhota"));
  git(root, "commit", "-qam", `x\n\nStrom-Seal: ${"ab".repeat(16)}`);
  await refused(/record was edited outside strom/);
  fs.writeFileSync(file, was);
  // an operation of A's own changed in its log
  const a = keyOf(on("A"), root);
  const log = opsLogs(path.join(root, "data")).find((f) => readOps(f)[0]!.k === a)!;
  const kept = fs.readFileSync(log, "utf8");
  const ops = readOps(log);
  writeOps(log, [...ops.slice(0, -1), { ...ops.at(-1)!, summary: "changed" }]);
  git(root, "commit", "-qam", `x\n\nStrom-Seal: ${"ab".repeat(16)}`);
  await refused(/invalid signature/);
  // git used directly, no seal at all
  fs.writeFileSync(log, kept);
  git(root, "commit", "-qam", "x");
  await refused(/not made by strom/);
  w.cleanup();
});

test("one log of a month as an older strom wrote it, two takings over in it, the clock of the second computer ahead", opts, async () => {
  const { w, root, open, takeOver } = await made();
  await takeOver("B");
  const b = open("B");
  // B's work in a log of the month, its clock a day ahead of C's
  const log = path.join(root, "data", "ops", "user-2026-12.jsonl");
  let prev = "";
  const signed = (tree: Tree, op: string, at: string): Op => {
    const entry = { at, by: "user", op, targets: [], files: [], summary: "x", prev, k: fingerprint(tree.key!), sig: "" } as Op;
    entry.sig = prev = signOp(entry as unknown as Record<string, unknown>, tree.key!);
    return entry;
  };
  const ahead = new Date(Date.now() + 86_400_000).toISOString();
  writeOps(log, [signed(open("A"), "task.start", "2026-12-01T10:00:00.000Z"), signed(b, "seal.adopt", ahead), signed(b, "task.start", ahead)]);
  b.commit("a log of the month");
  await takeOver("C");
  assert.deepEqual(errors(open("C")), [], "what the commit of the taking over held, whatever its time says");
  // C's own taking over in the very log: the order tells
  const c = open("C");
  fs.appendFileSync(log, JSON.stringify(signed(c, "seal.adopt", new Date().toISOString())) + "\n");
  c.commit("x");
  assert.deepEqual(errors(open("C")), []);
  // anything of another key below it is said
  fs.appendFileSync(log, JSON.stringify(madeUp(prev, LATER)) + "\n");
  assert.deepEqual(codes(open("C")), ["forged-op"]);
  w.cleanup();
});

test("after the last taking over everything is said as before: a made-up operation, a made-up taking over, a changed signature, a broken chain", opts, async () => {
  const { w, root, open } = await twice();
  const c = open("C");
  const own = adoptionLog(c);
  const ofB = opsLogs(c.dataDir).find((f) => readOps(f).some((o) => o.op === "seal.adopt" && o.k !== fingerprint(c.key!)))!;
  const early = readOps(ofB)[0]!.at; // before C took it over
  const fresh = path.join(path.dirname(own), "user-2027-01.000000000Z-abcdef.jsonl");
  const tried = (what: string, change: () => void, code: string) => {
    change();
    const said = codes(open("C"));
    assert.ok(said.includes(code), `${what}: ${said.join(", ") || "nothing said"}`);
    git(root, "checkout", "-q", "--", ".");
    git(root, "clean", "-qfd", "data");
    assert.deepEqual(errors(open("C")), [], `${what}: put back`);
  };
  const append = (file: string, op: Op) => fs.appendFileSync(file, JSON.stringify(op) + "\n");
  const end = (file: string) => readOps(file).at(-1)!.sig;
  tried("made up below C's taking over", () => append(own, madeUp(end(own), LATER)), "forged-op");
  tried("the same with a time of before", () => append(own, madeUp(end(own), early)), "forged-op");
  tried("made up in B's log, with a time of before", () => append(ofB, madeUp(end(ofB), early)), "forged-op");
  tried("a taking over made up below C's", () => append(own, madeUp(end(own), LATER, "seal.adopt")), "forged-op");
  tried("a taking over made up in a log of its own", () => writeOps(fresh, [madeUp("", LATER, "seal.adopt")]), "forged-op");
  tried("the same with a time of before", () => writeOps(fresh, [madeUp("", early, "seal.adopt")]), "forged-op");
  tried(
    "a taking over made up with C's fingerprint covers nothing",
    () => {
      append(own, madeUp(end(own), LATER));
      append(own, { ...madeUp(end(own), LATER, "seal.adopt"), k: fingerprint(c.key!) } as Op);
      const said = verifyFull(open("C")).findings.filter((f) => f.code === "forged-op");
      assert.equal(said.length, 2, JSON.stringify(said));
    },
    "forged-op",
  );
  tried("the signature of C's taking over changed", () => writeOps(own, [{ ...readOps(own)[0]!, sig: "0".repeat(32) }]), "forged-op");
  tried("the signature of B's taking over changed", () => writeOps(ofB, [{ ...readOps(ofB)[0]!, sig: "0".repeat(32) }]), "forged-op");
  tried("B's taking over pointing elsewhere", () => writeOps(ofB, [{ ...readOps(ofB)[0]!, prev: "0".repeat(32) }]), "chain-broken");
  // nor does strom ever save a made-up taking over with its own work: the check of a write says it as well
  writeOps(fresh, [madeUp("", early, "seal.adopt")]);
  assert.ok(verifyFast(open("C")).findings.some((f) => f.code === "forged-op"));
  w.cleanup();
});

test("the history lost and begun anew: what was there before the last taking over is told by its time, a later one is said", opts, async () => {
  const { w, root, open } = await twice();
  // as strom seal accept leaves it: a new history, its commit sealed here
  fs.rmSync(path.join(root, ".git"), { recursive: true });
  assert.deepEqual(codes(open("C")).filter((c) => c === "forged-op"), [], "no git at all");
  gitOf.initRepo(root);
  open("C").commit("Seal: the research accepted as it is");
  assert.deepEqual(errors(open("C")), []);
  const fresh = path.join(path.dirname(adoptionLog(open("C"))), "user-2027-01.000000000Z-abcdef.jsonl");
  for (const at of [LATER, "2026-01-01T00:00:00.000Z"]) {
    writeOps(fresh, [madeUp("", at, "seal.adopt")]);
    assert.ok(codes(open("C")).includes("forged-op"), at);
  }
  w.cleanup();
});
