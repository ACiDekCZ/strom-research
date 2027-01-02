// What proves a taking over (integrity.ts provenAdoptions; found 2027-01-02: the subject of a commit was enough, so a
// made-up operation in the log of the taking over passed a full check once anything stood under that subject). Whoever
// may write into a research's .git may write any commit, put another object in an object's place and take a seal strom
// really made over to a commit of their own — each of those ways is tried here, and each has to be said as it was
// before takings over were told apart at all. So has everything of a research whose history cannot be read.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { hasGit } from "../helpers.ts";
import { ADOPTED_COMMIT, fromElsewhere, provenAdoptions } from "../../src/core/integrity.ts";
import { opsLogs } from "../../src/core/opslog.ts";
import { readCommitSeal } from "../../src/core/seal.ts";
import * as gitOf from "../../src/core/git.ts";
import { adoptionLog, codes, errors, git, LATER, made, madeUp, readOps, twice } from "./seal-taken.helpers.ts";

const opts = { skip: !hasGit };

type Twice = Awaited<ReturnType<typeof twice>>;

/** The commit of the taking over on C. */
const adoption = (root: string) => git(root, "log", "-1", "--format=%H", `--grep=${ADOPTED_COMMIT}`).trim();
const messageOf = (root: string, commit: string) => git(root, "log", "-1", "--format=%B", commit).trim();
const commitTree = (root: string, tree: string, message: string, parent: string) => git(root, "commit-tree", tree, "-p", parent, "-m", message).trim();

/** A made-up operation below the taking over on C, in its log: what 1.48.0 said and a full check has to say. */
function forge({ root, open }: Twice): { log: string; rel: string } {
  const log = adoptionLog(open("C"));
  fs.appendFileSync(log, JSON.stringify(madeUp(readOps(log).at(-1)!.sig, LATER)) + "\n");
  return { log, rel: path.relative(root, log).split(path.sep).join("/") };
}

/** The tree git has of the folder as it is now, the index put back. */
function treeNow(root: string): string {
  git(root, "add", "-A", "data");
  const tree = git(root, "write-tree").trim();
  git(root, "reset", "-q");
  return tree;
}

/** A commit of this tree and message put into the history below the taking over on C, everything above as it was. */
function below(root: string, tree: string, message: string): void {
  const real = adoption(root);
  const above = git(root, "rev-list", "--reverse", `${real}^..HEAD`).trim().split("\n");
  let on = commitTree(root, tree, message, `${real}^`);
  for (const c of above) on = commitTree(root, `${c}^{tree}`, messageOf(root, c), on);
  git(root, "update-ref", "HEAD", on);
}

const WAYS: [string, (s: Twice) => void][] = [
  [
    "a commit of that subject with no seal among those of before",
    (s) => {
      forge(s);
      below(s.root, treeNow(s.root), ADOPTED_COMMIT);
    },
  ],
  [
    "the same with the seal of the real one",
    (s) => {
      forge(s);
      below(s.root, treeNow(s.root), messageOf(s.root, adoption(s.root)));
    },
  ],
  [
    "git replace: another commit in the place of the real one",
    (s) => {
      const real = adoption(s.root);
      forge(s);
      git(s.root, "replace", real, commitTree(s.root, treeNow(s.root), messageOf(s.root, real), `${real}^`));
    },
  ],
  [
    "git replace: another tree in the place of the sealed one",
    (s) => {
      const sealed = git(s.root, "rev-parse", `${adoption(s.root)}^{tree}`).trim();
      forge(s);
      git(s.root, "replace", sealed, treeNow(s.root));
    },
  ],
  [
    "git replace: another log in the place of the one taken over",
    (s) => {
      const real = adoption(s.root);
      const { rel, log } = forge(s);
      git(s.root, "replace", git(s.root, "rev-parse", `${real}:${rel}`).trim(), git(s.root, "hash-object", "-w", log).trim());
    },
  ],
  [
    "info/grafts: a commit of that subject among the parents",
    (s) => {
      const real = adoption(s.root);
      forge(s);
      const fake = commitTree(s.root, treeNow(s.root), messageOf(s.root, real), `${real}^`);
      fs.mkdirSync(path.join(s.root, ".git", "info"), { recursive: true });
      fs.writeFileSync(path.join(s.root, ".git", "info", "grafts"), `${real} ${fake}\n`);
    },
  ],
  [
    "the object of the log written over by hand",
    (s) => {
      const { rel, log } = forge(s);
      const blob = git(s.root, "rev-parse", `${adoption(s.root)}:${rel}`).trim();
      const file = path.join(s.root, ".git", "objects", blob.slice(0, 2), blob.slice(2));
      const bytes = fs.readFileSync(log);
      fs.rmSync(file, { force: true });
      fs.writeFileSync(file, zlib.deflateSync(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes])));
    },
  ],
];

for (const [what, way] of WAYS)
  test(`no proof of a taking over: ${what}`, opts, async () => {
    const s = await twice();
    assert.deepEqual(errors(s.open("C")), []);
    way(s);
    assert.ok(codes(s.open("C")).includes("forged-op"), errors(s.open("C")).join("\n") || "nothing said");
    const verify = await s.w.run(["verify", "--json"], { env: s.on("C") });
    assert.equal(verify.code, 1, verify.out);
    s.w.cleanup();
  });

test("no proof of a taking over: a tree strom sealed later, the made-up operation in it, in a commit of that subject", opts, async () => {
  const s = await twice();
  const { root, open } = s;
  const { rel } = forge(s);
  // a commit of the whole folder (not of one write's files alone) takes the log along, and is sealed
  const c = open("C");
  c.withTreeLock(() => {
    c.appendOp({ op: "task.start", targets: [], files: [], summary: "x" });
    c.commit("x");
  });
  assert.ok(git(root, "show", `HEAD:${rel}`).includes(LATER), "the made-up operation is in the sealed tree");
  const head = git(root, "rev-parse", "HEAD").trim();
  const seal = readCommitSeal(messageOf(root, head));
  assert.ok(seal);
  below(root, `${head}^{tree}`, `${ADOPTED_COMMIT}\n\nStrom-Seal: ${seal}`);
  assert.ok(codes(open("C")).includes("forged-op"));
  s.w.cleanup();
});

test("an older sealed tree in a new commit of that subject proves no more than it held", opts, async () => {
  const s = await twice();
  const { root, open } = s;
  const real = adoption(root);
  // the real one once more, on top: what it held stays taken over, nothing else does
  const head = git(root, "rev-parse", "HEAD").trim();
  const again = commitTree(root, `${real}^{tree}`, messageOf(root, real), head);
  git(root, "update-ref", "HEAD", commitTree(root, `${head}^{tree}`, messageOf(root, head), again));
  assert.deepEqual(errors(open("C")), []);
  forge(s);
  assert.ok(codes(open("C")).includes("forged-op"));
  s.w.cleanup();
});

const LOST: [string, (root: string) => void][] = [
  ["no .git", (root) => fs.rmSync(path.join(root, ".git"), { recursive: true })],
  ["a damaged HEAD", (root) => fs.writeFileSync(path.join(root, ".git", "HEAD"), "x\n")],
  [
    "a new .git",
    (root) => {
      fs.rmSync(path.join(root, ".git"), { recursive: true });
      gitOf.initRepo(root);
    },
  ],
];

for (const [what, lose] of LOST)
  test(`the history cannot be read (${what}): nothing is excused by the time of an operation, seal accept --preview neither`, opts, async () => {
    const s = await twice();
    const { w, on, root, open } = s;
    // made up in B's log with a time of before C took it over
    const ofB = opsLogs(open("C").dataDir).find((f) => f !== adoptionLog(open("C")) && readOps(f).some((o) => o.op === "seal.adopt"))!;
    fs.appendFileSync(ofB, JSON.stringify(madeUp(readOps(ofB).at(-1)!.sig, readOps(ofB)[0]!.at)) + "\n");
    lose(root);
    assert.equal(codes(open("C")).filter((c) => c === "forged-op").length, 2, errors(open("C")).join("\n"));
    const accept = await w.run(["seal", "accept", "--preview", "--json"], { env: on("C") });
    assert.notEqual(accept.code, 0, accept.out);
    assert.match(accept.out + accept.err, /forged-op|signed with an unknown key|outside strom/, accept.out + accept.err);
    w.cleanup();
  });

/** A → B → A, A's settings kept all the while: the research goes there and back in packages. */
async function thereAndBack() {
  const s = await made();
  const { w, on, root, takeOver, add } = s;
  await takeOver("B");
  await add("B", "Eva /Lhotáková/");
  const zip = path.join(w.dir, "lhotakovi.zip");
  await w.ok(["pack", "--out", zip], { env: on("B") });
  return { ...s, zip, root };
}

test("there and back again: the dialog of strom unpack says who sealed it last; no changes nothing, yes takes it over and doctor and seal accept find nothing", opts, async () => {
  const { w, on, root, zip, open } = await thereAndBack();
  const aside = path.join(w.dir, "aside");
  fs.renameSync(root, aside);
  w.cwd = w.dir;
  const settings = () => fs.readdirSync(on("A").STROM_CONFIG_DIR, { recursive: true }).map(String).filter((f) => f.startsWith("keys") || f.startsWith("trees")).sort();
  const before = settings();
  const no = await w.run(["unpack", zip], { env: on("A"), tty: true, answers: ["n"] });
  assert.match(no.out, /naposledy zapečetil jiný počítač\. Převezme se v podobě, v jaké přišel/u, no.out + no.err);
  assert.match(no.out, /naposledy se na něm tady pracovalo: \d{4}-\d\d-\d\d\n {2}zápisy z jiných počítačů: 2, poslední \d{4}-\d\d-\d\d/u);
  assert.ok(!fs.existsSync(root), "nothing put in place");
  assert.deepEqual(settings(), before);
  const yes = await w.run(["unpack", zip], { env: on("A"), tty: true, answers: Array(6).fill("") });
  assert.equal(yes.code, 0, yes.out + yes.err);
  w.cwd = root;
  await w.ok(["person", "add", "Petr /Lhoták/", "--sex", "M"], { env: on("A") });
  assert.deepEqual(errors(open("A")), []);
  for (const cmd of ["check", "verify"]) assert.equal((await w.run([cmd], { env: on("A") })).code, 0, cmd);
  const doctor = await w.run(["doctor"], { env: on("A"), tty: true });
  assert.match(doctor.out, /Lhotákovi/);
  assert.doesNotMatch(doctor.out, /strom verify|strom repair|strom seal adopt/, doctor.out);
  const accept = await w.ok(["seal", "accept", "--preview", "--json"], { env: on("A") });
  assert.equal(accept.json.refused, 0, accept.out);
  w.cleanup();
});

test("what the dialog says is read from a file of another's: a line that is no operation, or its time no time, is passed by", opts, async () => {
  const s = await made();
  const { w, on, root, takeOver } = s;
  await takeOver("B");
  const id = JSON.parse(fs.readFileSync(path.join(root, "strom.json"), "utf8")).id as string;
  const env = { ...w.env, ...on("A") };
  const was = fromElsewhere(root, env, id);
  assert.equal(was?.others, 1);
  const log = opsLogs(path.join(root, "data"))[0]!;
  fs.appendFileSync(log, `null\n7\n"x"\n{}\n${JSON.stringify(madeUp("", "\u001b[2J9999-99"))}\nnot json\n`);
  assert.deepEqual(fromElsewhere(root, env, id), was);
  w.cleanup();
});

test("the dialog of strom unpack says nothing of another computer where there is none to speak of", opts, async () => {
  const { w, on, root, zip } = await thereAndBack();
  fs.renameSync(root, path.join(w.dir, "aside"));
  w.cwd = w.dir;
  // B sealed it itself; D has never had it
  await w.ok(["setup", "--yes"], { env: on("D") });
  w.historyAsked(on("D"));
  for (const pc of ["B", "D"]) {
    const r = await w.run(["unpack", zip], { env: on(pc), tty: true, answers: ["n"] });
    assert.doesNotMatch(r.out, /zapečetil jiný počítač/u, `${pc}: ${r.out}`);
  }
  w.cleanup();
});

test("a package whose history is written again (the agents' files left out) keeps the proof of every taking over of this computer", opts, async () => {
  const s = await made();
  const { w, on, root, open, takeOver, add } = s;
  // an agent's file of this computer in the history from the start, as a strom before 1.49 committed it
  fs.mkdirSync(path.join(root, ".claude"), { recursive: true });
  fs.writeFileSync(path.join(root, ".claude", "settings.json"), "{}\n");
  git(root, "add", "-f", ".claude/settings.json");
  const a = open("A");
  a.withTreeLock(() => {
    a.appendOp({ op: "task.start", targets: [], files: [], summary: "x" });
    a.commit("x");
  });
  await takeOver("B");
  await add("B", "Eva /Lhotáková/");
  await takeOver("C");
  await add("C", "Anna /Lhotáková/");
  assert.ok(git(root, "log", "--format=%H", "--", ".claude/settings.json").trim(), "in the history");
  assert.equal([...provenAdoptions(root, open("C").key!)].length, 1);
  const zip = path.join(w.dir, "lhotakovi.zip");
  await w.ok(["pack", "--out", zip], { env: on("C") });
  fs.renameSync(root, path.join(w.dir, "aside"));
  w.cwd = w.dir;
  const r = await w.run(["unpack", zip], { env: on("C"), tty: true, answers: Array(6).fill("") });
  assert.equal(r.code, 0, r.out + r.err);
  // (the unpacking itself writes them for the computer it is on, in a commit of its own)
  const old = adoption(root);
  assert.equal(git(root, "log", "--format=%H", old, "--", ".claude/settings.json").trim(), "", "out of the history");
  assert.equal([...provenAdoptions(root, open("C").key!)].length, 1, "proven in the history written again");
  assert.deepEqual(errors(open("C")), []);
  w.cleanup();
});
