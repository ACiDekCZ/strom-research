// The print of what was taken over, signed in the operation seal.adopt itself (integrity.ts takenPrint; found
// 2027-01-02: strom seals what lies in git's index also in a commit without an operation of its own, so a made-up
// operation got under a real seal right after the taking over, and that commit then passed for the taking over). Only
// what the print covers is in order; a taking over by a strom before 1.49 has none and keeps the proof of then
// (seal-taken-proof, seal-taken-twice). The keys are the tests' own, each computer a settings folder of its own.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit } from "../helpers.ts";
import { Tree, type Op } from "../../src/core/tree.ts";
import { ADOPTED_COMMIT, provenAdoptions, verifyFull } from "../../src/core/integrity.ts";
import { findPack, unpack } from "../../src/core/pack.ts";
import { fingerprint, sha256, signOp, verifyCommitSeal } from "../../src/core/seal.ts";
import { opsLogs } from "../../src/core/opslog.ts";
import * as gitOf from "../../src/core/git.ts";
import { adoption, adoptionLog, below, codes, errors, git, madeUp, messageOf, readOps, treeNow, twice, writeOps } from "./seal-taken.helpers.ts";

const opts = { skip: !hasGit };

type Twice = Awaited<ReturnType<typeof twice>>;

/** A person changed and the operation of it made up in the log of B, with a time of before C took the research over. */
function forge(root: string, c: string): void {
  const logs = opsLogs(path.join(root, "data"));
  const own = logs.find((f) => readOps(f).some((o) => o.op === "seal.adopt" && o.k === c))!;
  const ofB = logs.find((f) => f !== own && readOps(f).some((o) => o.op === "seal.adopt"))!;
  const people = path.join(root, "data", "persons");
  const name = fs.readdirSync(people).sort()[0]!;
  const text = fs.readFileSync(path.join(people, name), "utf8").replace("Lhoták", "Podvrh");
  fs.writeFileSync(path.join(people, name), text);
  const ops = readOps(ofB);
  writeOps(ofB, [...ops, { ...madeUp(ops.at(-1)!.sig, ops[0]!.at), targets: [name.replace(".json", "")], files: [{ path: `data/persons/${name}`, sha: sha256(text) }] }]);
}

const copy = (from: string, to: string) => {
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
};

/** What git remembers of the folders in its index (its cached trees) written over by those of another tree. */
function indexOver(root: string, tree: string): void {
  git(root, "read-tree", "HEAD");
  git(root, "update-index", "-q", "--refresh");
  const file = path.join(root, ".git", "index");
  const bytes = fs.readFileSync(file).subarray(0, -20);
  for (const dir of ["data", "data/ops", "data/persons"]) {
    const was = Buffer.from(git(root, "rev-parse", `HEAD:${dir}`).trim(), "hex");
    const is = Buffer.from(git(root, "rev-parse", `${tree}:${dir}`).trim(), "hex");
    for (let i = bytes.indexOf(was); i >= 0; i = bytes.indexOf(was, i + 1)) is.copy(bytes, i);
  }
  fs.writeFileSync(file, Buffer.concat([bytes, crypto.createHash("sha1").update(bytes).digest()]));
}

/** The ways to strom's own seal over a made-up operation, with no operation of its own above the taking over. */
const WAYS: [string, string[], boolean][] = [
  ["strom agents sync", ["agents", "sync"], false],
  ["strom export gedcom", ["export", "gedcom", "--living", "full"], false],
  ["git's index written over, then strom agents sync", ["agents", "sync"], true],
];

/**
 * The research put back to its taking over on C, a made-up operation in git's index and a command of strom that
 * commits: strom's seal over it, in the message of a taking over. The folder is then as it was, that commit below the
 * real one in its history.
 */
async function sealedForgery(s: Twice, command: string[], index: boolean): Promise<{ tree: string; message: string }> {
  const { w, on, root, open } = s;
  const c = fingerprint(open("C").key!);
  const real = adoption(root);
  const aside = path.join(w.dir, "aside");
  copy(root, aside);
  git(root, "reset", "-q", "--hard", real);
  forge(root, c);
  if (index) {
    const tree = treeNow(root);
    git(root, "reset", "-q", "--hard", real);
    indexOver(root, tree);
  } else git(root, "add", "data");
  if (command[0] === "agents") fs.writeFileSync(path.join(root, "AGENTS.md"), "x\n");
  await w.ok(command, { env: on("C") });
  const head = git(root, "rev-parse", "HEAD").trim();
  const tree = git(root, "rev-parse", "HEAD^{tree}").trim();
  assert.notEqual(head, real, "a commit of its own");
  const seal = /^Strom-Seal: .*$/mu.exec(messageOf(root, head))![0];
  const message = `${ADOPTED_COMMIT}\n\n${seal}`;
  // what the test stands on: strom itself sealed it, the made-up operation and the change in it
  gitOf.resetCache();
  assert.ok(verifyCommitSeal(open("C").key!, tree, message), "sealed");
  assert.match(git(root, "grep", "-h", "Podvrh", head, "--", "data/persons"), /Podvrh/u);
  const donor = path.join(w.dir, "donor");
  copy(root, donor);
  copy(aside, root);
  git(root, "fetch", "-q", donor, "HEAD");
  gitOf.resetCache();
  return { tree, message };
}

for (const [what, command, index] of WAYS)
  test(`strom's own seal over a made-up operation proves no taking over: ${what}`, opts, async () => {
    const s = await twice(true);
    const { w, on, root, open } = s;
    const { tree, message } = await sealedForgery(s, command, index);
    below(root, tree, message);
    assert.deepEqual(errors(open("C")), [], "the folder itself is as it was");
    forge(root, fingerprint(open("C").key!));
    const said = errors(open("C"));
    assert.equal(said.length, 1, said.join("\n") || "nothing said");
    assert.match(said[0]!, /^forged-op .* operation person\.edit at .* signed with an unknown key/u);
    for (const cmd of ["check", "verify"]) {
      const r = await w.run([cmd, "--json"], { env: on("C") });
      assert.equal(r.code, 1, r.out);
      assert.match(r.out, /forged-op/u, cmd);
    }
    const doctor = await w.run(["doctor"], { env: on("C"), tty: true });
    assert.match(doctor.out, /strom verify/u, doctor.out);
    const accept = await w.run(["seal", "accept", "--preview", "--json"], { env: on("C") });
    assert.notEqual(accept.code, 0, accept.out);
    w.cleanup();
  });

test("the same put into a package after it was made: not taken on the computer that made it", opts, async () => {
  const s = await twice(true);
  const { w, on, root, open } = s;
  const c = fingerprint(open("C").key!);
  const { tree, message } = await sealedForgery(s, ["agents", "sync"], false);
  const env = { ...w.env, ...on("C") };
  const zip = path.join(w.dir, "lhotakovi.zip");
  await w.ok(["pack", "--out", zip], { env: on("C") });
  const into = (name: string) => path.join(w.dir, name);
  const honest = findPack(zip);
  gitOf.resetCache();
  const r = unpack(honest, into("trees 1"), into("shared 1"), env);
  assert.equal(r.adopted, false);
  gitOf.resetCache();
  assert.deepEqual(errors(Tree.open(r.root, env)), []);
  const made = findPack(zip);
  const inside = path.dirname((fs.readdirSync(made.dir, { recursive: true }) as string[]).map((f) => path.join(made.dir, f)).find((f) => path.basename(f) === "strom.json")!);
  git(inside, "fetch", "-q", path.join(w.dir, "donor"), "HEAD");
  fs.rmSync(path.join(inside, ".git", "FETCH_HEAD"), { force: true });
  below(inside, tree, message);
  forge(inside, c);
  gitOf.resetCache();
  assert.throws(() => unpack(made, into("trees 2"), into("shared 2"), env), /does not check out/u);
  assert.ok(fs.existsSync(root));
  w.cleanup();
});

test("a print that is not there, not as it was signed or of something else excuses nothing", opts, async () => {
  const s = await twice(true);
  const { root, open } = s;
  const c = open("C");
  const log = adoptionLog(c);
  const [own, ...rest] = readOps(log) as [Op, ...Op[]];
  const ofB = readOps(opsLogs(c.dataDir).find((f) => f !== log && readOps(f).some((o) => o.op === "seal.adopt"))!).find((o) => o.op === "seal.adopt")!;
  assert.match(own.taken ?? "", /^[0-9a-f]{64}$/u);
  const signed = (op: object): Op => ({ ...op, sig: signOp(op as Record<string, unknown>, c.key!) }) as Op;
  const { taken: _taken, ...without } = own;
  // the history holds this operation alone, in a commit strom sealed: no other proof beside it
  const tried = (op: Op): string[] => {
    writeOps(log, [op, ...rest]);
    fs.rmSync(path.join(root, ".git"), { recursive: true });
    gitOf.initRepo(root);
    gitOf.resetCache();
    open("C").commit(ADOPTED_COMMIT);
    return codes(open("C"));
  };
  assert.deepEqual(tried(own), [], "as it was signed");
  // (its own signature said, and the taking over on B that nothing excuses)
  assert.deepEqual(tried(without as Op), ["forged-op", "forged-op"], "taken off");
  assert.deepEqual(tried({ ...own, taken: "0".repeat(64) }), ["forged-op", "forged-op"], "changed");
  assert.deepEqual(tried(signed({ ...own, taken: "0".repeat(64) })), ["forged-op"], "another one, signed");
  assert.deepEqual(tried(signed({ ...own, taken: ofB.taken })), ["forged-op"], "the one of the taking over on B");
  assert.deepEqual(tried(signed({ ...own, taken: null })), ["forged-op"], "none, yet no taking over of before 1.49");
  assert.deepEqual(tried(signed(own)), []);
  s.w.cleanup();
});

test("taken over twice, then on D and once more on C: in order after every later write, with the history and without it", opts, async () => {
  const s = await twice(true);
  const { w, on, root, open, takeOver, add } = s;
  assert.deepEqual(errors(open("C")), []);
  for (const cmd of ["check", "verify"]) assert.equal((await w.run([cmd], { env: on("C") })).code, 0, cmd);
  await takeOver("D", true);
  await add("D", "Žofie /Lhotáková/");
  assert.deepEqual(errors(open("D")), []);
  await takeOver("C", true);
  await add("C", "Ota /Lhoták/");
  assert.deepEqual(errors(open("C")), []);
  assert.equal([...provenAdoptions(root, open("C").key!)].length, 2, "both of C's");
  fs.rmSync(path.join(root, ".git"), { recursive: true });
  gitOf.initRepo(root);
  gitOf.resetCache();
  open("C").commit("Seal: the research accepted as it is");
  assert.deepEqual(errors(open("C")), [], "the print needs no history");
  w.cleanup();
});

test("taken over by a strom before 1.49, then with the print: what strom sealed after the first one proves nothing any more", opts, async () => {
  const s = await twice();
  const { w, root, open, takeOver, add } = s;
  const { tree, message } = await sealedForgery(s, ["agents", "sync"], false);
  below(root, tree, message);
  const old = adoption(root);
  await takeOver("D");
  await add("D", "Žofie /Lhotáková/");
  await takeOver("C", true);
  await add("C", "Ota /Lhoták/");
  assert.deepEqual(errors(open("C")), []);
  assert.ok([...provenAdoptions(root, open("C").key!)].some((a) => a.unprinted), `${old} is still found`);
  forge(root, fingerprint(open("C").key!));
  // (the history beside it: the rest stays in order, line by line)
  const said = verifyFull(open("C")).findings.filter((f) => f.level === "error");
  assert.deepEqual(said.map((f) => f.code), ["forged-op"], said.map((f) => f.message).join("\n"));
  assert.match(said[0]!.message, /person\.edit/u);
  w.cleanup();
});

test("there and back in packages, their history written again, twice: in order on every computer", opts, async () => {
  const s = await twice(true);
  const { w, on, root, open, add } = s;
  const pass = async (from: string, to: string, adopted: boolean) => {
    // an agent's file of this computer in the history: the package is made of a history written again
    fs.mkdirSync(path.join(root, ".claude"), { recursive: true });
    fs.writeFileSync(path.join(root, ".claude", "settings.json"), `{"n":"${from}${to}"}\n`);
    git(root, "add", "-f", ".claude/settings.json");
    gitOf.resetCache();
    const tree = open(from);
    tree.withTreeLock(() => {
      tree.appendOp({ op: "task.start", targets: [], files: [], summary: "x" });
      tree.commit("x");
    });
    const zip = path.join(w.dir, `${from}${to}.zip`);
    await w.ok(["pack", "--out", zip], { env: on(from) });
    fs.rmSync(root, { recursive: true });
    w.cwd = w.dir;
    const r = await w.run(["unpack", zip], { env: on(to), tty: true, answers: Array(6).fill("") });
    assert.equal(r.code, 0, `${to}: ${r.out}${r.err}`);
    assert.equal(/převzato na tento počítač/u.test(r.out), adopted, r.out);
    w.cwd = root;
    assert.deepEqual(errors(open(to)), [], `${from} → ${to}`);
  };
  await pass("C", "A", true);
  await add("A", "Petra /Lhotáková/");
  await pass("A", "A", false);
  await pass("A", "C", true);
  await add("C", "Ota /Lhoták/");
  await pass("C", "C", false);
  w.cleanup();
});
