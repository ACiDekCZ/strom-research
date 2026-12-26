// strom task accept (spec 201 U5a), by real commands: a task handed over, opened, returned, and its result looked at in
// the research it was handed over from — nothing written there, whatever the file — and taken in with --yes (U5b). Made-up names only (Lhoták, Lhota).

import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import type { AnyRecord, Person, Source, Task } from "../../src/core/model.ts";
import { packResult, writeTaskResult } from "../../src/core/taskresult.ts";
import { Tree } from "../../src/core/tree.ts";
import { AT, event, search, source, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };

/** Every file of a folder with its content (git's own too): the same before and after a command that writes nothing. */
function print(root: string): string {
  const files = (fs.readdirSync(root, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name)).sort();
  return files.map((f) => `${path.relative(root, f)} ${crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")}`).join("\n");
}

/** The research here, and the small one of the task on another computer. */
interface Two { w: World; there: World; small: string; tree(): Tree }

/** The research with a task handed over by the commands, and the small research opened from its package on another computer. */
async function two(t: TestContext, own = false): Promise<Two> {
  const variants = [{ label: "A", claim: "křest ve Lhotě", support: [], against: [] }, { label: "B", claim: "křest jinde", support: [], against: [] }];
  const { w } = await world((r) => {
    // a record of each kind that goes with the task, its texts as people write them
    r.H0001 = { question: "Kde byl křest?", subject: ["P0001"], variants, state: "open", notes: [] };
    r.X0001 = { title: "Dvě data křtu", subject: ["P0001"], claims: [{ value: "1850", citations: [{ source: "S0001" }] }, { value: "1851", citations: [] }], state: "open", notes: [] };
    r.S0001!.transcript = "První řádek\r\nPříjmení Lhoták\n";
    (r.P0002!.events as Raw[]).push(event("E0003", "OCCU", "1845", undefined, { value: "kovář", note: "podle křtu syna" }));
  });
  t.after(() => w.cleanup());
  const pack = path.join(w.dir, "úkol.zip");
  await w.ok(["task", "hand", "T0001", own ? "--own" : "--to", own ? "notebook" : "Karel Ukázkový", "--yes", "--out", pack], tty);
  const there = new World();
  t.after(() => there.cleanup());
  await there.withTree("Zkušební rodina");
  await there.ok(["unpack", pack], { answers: ["a"] });
  const trees = path.dirname(there.treeDir("x"));
  const small = path.join(trees, fs.readdirSync(trees).find((n) => n.startsWith("T0001 "))!);
  return { w, there, small, tree: () => Tree.open(w.cwd, w.env) };
}

const accept = (x: Two, file: string, ...more: string[]) => x.w.run(["task", "accept", file, ...more], tty);

test("a task handed over, opened and returned with nothing done is an empty plan; done there with only its result: words, no new data", opts, async (t) => {
  for (const own of [false, true]) {
    const x = await two(t, own);
    // strom task return writes no file of nothing: the package itself, sent back as a result
    const tree = Tree.open(x.small, x.there.env);
    const untouched = path.join(x.w.dir, "beze změny.zip");
    const r = packResult(tree, { shared: path.join(x.there.home, "shared") });
    assert.ok(r.nothing);
    writeTaskResult(tree, r, untouched, { readme: "", commit: () => tree.commit("result") });
    const before = print(x.w.cwd);
    const same = await accept(x, untouched, "--json");
    assert.equal(same.code, 0, same.err);
    for (const list of ["fresh", "facts", "known", "added", "items", "lowered", "notes", "texts", "absent", "leftOut"]) assert.deepEqual(same.json[list], [], list);
    assert.deepEqual(same.json.work, { notes: [], answers: [] });
    assert.match((await accept(x, untouched)).out, /^Výsledek 1 úkolu T0001, od: .*: nic nového, všechno už tu je\.$/mu);
    // nor does the opening of the small research and closing its task make anything new
    const done = path.join(x.w.dir, "hotovo.zip");
    await x.there.ok(["task", "done", "T0001", "--result", "Ve Lhotě nenalezen."], { cwd: x.small });
    await x.there.ok(["task", "return", "--out", done], { ...tty, cwd: x.small });
    const words = await accept(x, done);
    assert.match(words.out, /: jen slova, žádné nové údaje\.\nÚkol T0001 je tam dokončený\n/u);
    assert.match(words.out, /^Výsledek úkolu: “Ve Lhotě nenalezen\.”$/mu);
    assert.equal(print(x.w.cwd), before);
  }
});

test("work done there is shown with nothing written here; the whole plan for a program; the same plan told by its hash", opts, async (t) => {
  const x = await two(t);
  const tree = Tree.open(x.small, x.there.env);
  tree.withTreeLock(() => {
    const p = structuredClone(tree.get<Person>("P0002")!);
    p.events.find((e) => e.kind === "BIRT")!.date = "1821";
    tree.put(p, { op: "import", targets: [p.id], summary: "date" });
    const q = JSON.parse(JSON.stringify({ id: "Q900001", type: "search", created: AT, updated: AT, ...search("T0001", ["B0001"]) })) as AnyRecord;
    tree.put(q, { op: "import", targets: [q.id], summary: "search" });
    tree.commit("work");
  });
  const file = path.join(x.w.dir, "výsledek.zip");
  await x.there.ok(["task", "return", "--out", file], { ...tty, cwd: x.small });
  const before = print(x.w.cwd);
  const r = await accept(x, file);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /: nové: 1, změny k odsouhlasení: 1\.\nÚkol T0001 tam dokončený není\n/u);
  assert.match(r.out, /^ {2}hledání bez nálezu: 1 \(Křest\)$/mu);
  assert.match(r.out, /^ {4}\[1\] Matěj Lhoták \(1820–1880\) \[P0002\], narození – datum: 1820 → 1821$/mu);
  const plan = (await accept(x, file, "--json")).json;
  assert.deepEqual([plan.task, plan.from, plan.items.length, plan.fresh[0].id], ["T0001", "Karel Ukázkový", 1, "Q900001"]);
  assert.match(r.out, new RegExp(`Nic se nezapsalo\\. Plán ${plan.hash}\nZápis: stejný příkaz s --yes --plan ${plan.hash}\nZ očíslovaných: --take <čísla> \\(nebo all, none\\)\\s*$`, "u"));
  // --plan is the same look; with a hash: whether the plan is still that one
  assert.equal((await accept(x, file, "--plan")).out, r.out);
  assert.equal((await accept(x, file, "--plan", plan.hash)).out, r.out);
  assert.match((await accept(x, file, "--plan", "00000000")).out, new RegExp(`^⚠ plán 00000000 už neplatí.*${plan.hash}\n`, "u"));
  // somebody else's file is the user's to look at, never an agent's; and no help says the command yet
  const agent = await x.w.run(["task", "accept", file], { env: { AI_AGENT: "1", STROM_WORKER: "agent-a" } });
  assert.equal(agent.code, 4, agent.out + agent.err);
  assert.doesNotMatch(agent.out + agent.err, /1821/u);
  assert.doesNotMatch((await x.w.ok(["help", "task"])).out, /task accept/u);
  assert.equal(print(x.w.cwd), before);
});

test("a session open on the task here: refused till it ends, whosever it is", opts, async (t) => {
  const x = await two(t);
  const file = path.join(x.w.dir, "hotovo.zip");
  await x.there.ok(["task", "done", "T0001", "--result", "nenalezen"], { cwd: x.small });
  await x.there.ok(["task", "return", "--out", file], { ...tty, cwd: x.small });
  const tree = x.tree();
  const session = (state: string): AnyRecord => ({ id: "N0001", type: "session", created: AT, updated: AT, state, task: "T0001", agent: "claude", started: AT, notes: [], ...(state === "open" ? {} : { ended: AT }) }) as unknown as AnyRecord;
  const put = (state: string) => tree.withTreeLock(() => {
    tree.put(session(state), { op: "import", targets: ["N0001"], summary: state });
    tree.commit(state);
  });
  put("open");
  const before = print(x.w.cwd);
  const r = await accept(x, file, "--json");
  assert.equal(r.json.code, "task.held", r.out);
  assert.match((await accept(x, file)).err, /T0001.*N0001[\s\S]*výsledek počká: stejný příkaz znovu, až sezení skončí/u);
  assert.equal(print(x.w.cwd), before);
  put("closed");
  assert.equal((await accept(x, file)).code, 0);
});

test("the file held by another program — not to be opened, or not to be read: said so, never called damaged", opts, async (t) => {
  const x = await two(t);
  const file = path.join(x.w.dir, "hotovo.zip");
  await x.there.ok(["task", "done", "T0001", "--result", "nenalezen"], { cwd: x.small });
  await x.there.ok(["task", "return", "--out", file], { ...tty, cwd: x.small });
  const open = fs.openSync;
  const read = fs.readSync as (...a: unknown[]) => number;
  for (const what of ["open", "read"]) {
    const fds = new Set<number>();
    const busy = () => Object.assign(new Error(`EBUSY: resource busy or locked, ${what}`), { code: "EBUSY" });
    t.mock.method(fs, "openSync", (f: fs.PathLike, ...rest: [fs.OpenMode, fs.Mode?]) => {
      if (String(f) !== file) return open(f, ...rest);
      if (what === "open") throw busy();
      const fd = open(f, ...rest);
      fds.add(fd);
      return fd;
    });
    t.mock.method(fs, "readSync", (fd: number, ...rest: unknown[]) => {
      if (fds.has(fd)) throw busy();
      return read(fd, ...rest);
    });
    const r = await accept(x, file);
    t.mock.restoreAll();
    assert.notEqual(r.code, 0, what);
    assert.match(r.err, /drží jiný program/u, what);
    assert.match(r.err, /hotovo\.zip/u, what);
    assert.doesNotMatch(r.err, /poškozený/u, what);
  }
  assert.equal((await accept(x, file)).code, 0);
});

test("--yes: the person writes it, in one commit; an agent gets nothing of it; another plan is refused and shown; taken once", opts, async (t) => {
  for (const own of [false, true]) {
    const x = await two(t, own);
    const tree = Tree.open(x.small, x.there.env);
    tree.withTreeLock(() => {
      const s = JSON.parse(JSON.stringify({ id: "S900001", type: "source", created: AT, updated: AT, ...source("Křest Matěje".normalize("NFD"), { recordset: "B0001", transcript: "Řádek\r\nLhoták\r\n" }) })) as AnyRecord;
      tree.put(s, { op: "import", targets: [s.id], summary: "source" });
      const p = structuredClone(tree.get<Person>("P0002")!);
      p.events.find((e) => e.kind === "BIRT")!.date = "1821";
      p.events.push({ id: "E900001", kind: "OCCU", date: "1845", value: "mlynář", status: "possible", citations: [{ source: "S900001" }] } as never);
      tree.put(p, { op: "import", targets: [p.id], summary: "work" });
      tree.commit("work");
    });
    await x.there.ok(["task", "done", "T0001", "--result", "Matěj byl mlynář (S900001)."], { cwd: x.small });
    const file = path.join(x.w.dir, "výsledek.zip");
    await x.there.ok(["task", "return", "--out", file], { ...tty, cwd: x.small });
    const git = (...a: string[]) => execFileSync("git", a, { cwd: x.w.cwd, encoding: "utf8" }).trim();
    const before = print(x.w.cwd);

    const agent = await x.w.run(["task", "accept", file, "--yes"], { env: { AI_AGENT: "1", STROM_WORKER: "agent-a" } });
    assert.equal(agent.code, 4, agent.out + agent.err);
    assert.doesNotMatch(agent.out + agent.err, /mlynář|1821/u);
    const { hash } = (await accept(x, file, "--json")).json;
    const other = await accept(x, file, "--yes", "--plan", "00000000");
    assert.equal(other.code, 1);
    assert.match(other.out, new RegExp(`^⚠ plán 00000000 už neplatí.*${hash}\nNic se nezapsalo\.`, "u"));
    // --plan with no hash is a look
    assert.match((await accept(x, file, "--yes", "--plan")).out, new RegExp(`Plán ${hash}\nZápis: `, "u"));
    assert.equal(print(x.w.cwd), before);

    const head = git("rev-parse", "HEAD");
    const done = await accept(x, file, "--yes", "--plan", hash);
    assert.equal(done.code, 0, done.out + done.err);
    assert.match(done.out, /^✓ Výsledek 1 úkolu T0001 převzatý, od: .*\nnové záznamy: 1 · nové události: 1 · /u);
    // the date alone: a conclusion that came as a lead is written, and nothing the same file would show again
    // of one's own computer the change comes by itself, of another person's it waits
    assert.match(done.out, own ? /^změněno: 1 · rozpory: 0 · [^\n]*\nÚkol T0001 je hotový\.\s*$/mu : /^Úkol T0001 je hotový\.\nNezapsáno, čeká na rozhodnutí: 1\. /mu);
    assert.deepEqual((await accept(x, file, "--json")).json.items.map((i: { n: number }) => i.n), own ? [] : [1]);
    assert.equal(git("rev-list", "--count", `${head}..HEAD`), "1");
    const now = x.tree();
    const task = now.get<Task>("T0001")!;
    const id = task.handovers![0]!.results![0]!.ids!.S900001!;
    assert.deepEqual([task.state, task.result], ["done", `Matěj byl mlynář (${id}).`]);
    const s = now.get<Source>(id)!;
    assert.deepEqual([s.title, s.transcript], ["Křest Matěje", "Řádek\nLhoták\n"]);
    assert.equal(now.get<Person>("P0002")!.events.find((e) => e.kind === "BIRT")!.date, own ? "1821" : "1820");
    await x.w.ok(["verify"]);

    // written and never saved in git (killed before its commit): a look says it, the command brings it to its end
    git("reset", "-q", "--soft", "HEAD~1");
    git("reset", "-q");
    assert.match((await accept(x, file)).err, /dokončení: stejný příkaz s --yes/u);
    const again = await accept(x, file, "--yes");
    assert.equal(again.code, 0, again.out + again.err);
    assert.match(again.out, /^Z výsledku 1 úkolu T0001 už není co převzít bez rozhodnutí\./u);
    assert.equal(git("status", "--porcelain", "data", "strom.json"), "");
    assert.equal(git("rev-list", "--count", `${head}..HEAD`), "1");
    await x.w.ok(["verify"]);
    assert.equal((await accept(x, file, "--yes")).code, 0);
    assert.equal(x.tree().list("source").length, now.list("source").length);
    assert.equal(git("rev-list", "--count", `${head}..HEAD`), "1");

    // what waited, by its number: the words of what is wrong first, and nothing written by them
    if (own) continue;
    const waits = print(x.w.cwd);
    for (const [more, code, said] of [
      [["--take", "1"], 2, /--yes/u],
      [["--yes", "--take", "1,x"], 2, /o \[x\] se v tomto výsledku takto rozhodnout nedá\. Nic se nezapsalo\./u],
      [["--yes", "--take", "7"], 2, /o \[7\]/u],
      [["--yes", "--same", "1"], 2, /o \[1\]/u],
    ] as const) {
      const r = await accept(x, file, ...more);
      assert.equal(r.code, code, r.out + r.err);
      assert.match(r.err, said);
    }
    assert.equal(print(x.w.cwd), waits);
    const took = await accept(x, file, "--yes", "--take", "1");
    assert.match(took.out, /^změněno: 1 · rozpory: 0 · /mu);
    assert.equal(x.tree().get<Person>("P0002")!.events.find((e) => e.kind === "BIRT")!.date, "1821");
    assert.equal(git("rev-list", "--count", `${head}..HEAD`), "2");
    await x.w.ok(["verify"]);
  }
});

test("a research opened from the package of a task hands nothing on", opts, async (t) => {
  const x = await two(t);
  const before = print(x.small);
  for (const more of [[], ["--yes"]]) {
    const r = await x.there.run(["task", "hand", "T0001", "--to", "Někdo Další", ...more], { ...tty, cwd: x.small });
    assert.equal(r.code, 2, r.out);
    assert.match(r.err, /vznikl otevřením předaného úkolu[\s\S]*strom task return/u);
  }
  assert.equal(print(x.small), before);
});
