// The result of a task handed over (spec 201 U4, strom task return): the whole difference from the package the small
// research was opened from, as one file; what is in it and what never is; a later result holds the earlier one; refused
// where nothing came as a task; the files as Windows writes them. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { SCHEMA_VERSION, type AnyRecord, type Event, type Person, type Task } from "../../src/core/model.ts";
import { handoverToken } from "../../src/core/taskfound.ts";
import { TASK_RESULT_FORMATS } from "../../src/core/taskpack.ts";
import { packResult, readerIsOlder, resultFormat, writeTaskResult, type TaskResult, type TaskResultManifest } from "../../src/core/taskresult.ts";
import { Tree } from "../../src/core/tree.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { FORMAT_1, changed, hash, partsOf, type Parts } from "./task-open.helpers.ts";
import { AT, event, person, search, sha, source, task, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };
const FIXTURES = path.join(import.meta.dirname, "..", "fixtures", "task-pack");
const NAME = "Tajný počítač";

interface Small { w: World; root: string; shared: string; task: string; tree(): Tree }

/** A computer where the package of a task was opened. */
async function small(of: "person" | "own", change?: (p: Parts) => void): Promise<Small> {
  const w = new World();
  await w.withTree("Zkušební rodina");
  const file = change ? changed(path.join(w.dir, "changed.zip"), of, change) : path.join(FORMAT_1, `${of}.zip`);
  await w.ok(["unpack", file], { answers: ["a"] });
  const id = String(partsOf(of).manifest.task);
  const trees = path.dirname(w.treeDir("x"));
  const root = path.join(trees, fs.readdirSync(trees).find((n) => n.startsWith(`${id} `))!);
  return { w, root, shared: path.join(w.home, "shared"), task: id, tree: () => Tree.open(root, w.env) };
}

const TYPES: Record<string, string> = { P: "person", S: "source", M: "media", Q: "search", T: "task", N: "session", K: "lesson" };

/** Records written as strom writes them, saved. */
function put(s: Small, records: Record<string, Raw>): void {
  const tree = s.tree();
  tree.withTreeLock(() => {
    for (const [id, r] of Object.entries(records)) {
      const rec = JSON.parse(JSON.stringify({ type: TYPES[id[0]!], created: AT, updated: AT, ...r, id })) as AnyRecord;
      assert.deepEqual(validateRecord(rec), [], id);
      tree.put(rec, { op: "import", targets: [id], summary: id });
    }
    tree.commit("work in the small research");
  });
}
const get = <T extends AnyRecord>(s: Small, id: string): T => structuredClone(s.tree().get<T>(id)!);

/** A new image with its file in the shared library. */
function scan(s: Small, content: string, more: Raw = {}): Raw {
  const file = `media/${sha(content).slice(0, 2)}/${sha(content).slice(2, 4)}/${sha(content)}.jpg`;
  fs.mkdirSync(path.dirname(path.join(s.shared, file)), { recursive: true });
  fs.writeFileSync(path.join(s.shared, file), content);
  return { sha: sha(content), file, mime: "image/jpeg", size: Buffer.byteLength(content), notes: [], recordset: "B0001", image: 7, ...more };
}

const result = (s: Small): TaskResult => packResult(s.tree(), { shared: s.shared });
const unpacked = (file: string): Map<string, Buffer> => new Map(readZip(file).map((e) => [e.name, readEntry(file, e)]));
const json = (files: Map<string, Buffer>, name: string) => JSON.parse(files.get(name)!.toString("utf8"));
const read = (file: string) => {
  const files = unpacked(file);
  return { files, m: json(files, "strom-task.json") as TaskResultManifest, records: json(files, "records.json") as AnyRecord[] };
};

/** The command, and what it wrote. */
async function returned(s: Small, name: string): Promise<ReturnType<typeof read> & { out: string }> {
  const file = path.join(s.w.dir, name);
  const r = await s.w.ok(["task", "return", "--out", file], { ...tty, cwd: s.root });
  return { ...read(file), out: r.out };
}

/** The find of a baptism: a new source with a new image, a fact of it on the person, a search in vain. */
function found(s: Small): void {
  const p = get<Person>(s, "P0002");
  put(s, {
    M900001: scan(s, "nový sken"),
    M900002: scan(s, "stažený, nepoužitý", { image: 8 }),
    S900001: source("Křest Matěje", { recordset: "B0001", media: ["M900001"] }),
    P0002: { ...p, events: [...p.events, event("E900001", "BAPM", "1820", "S900001")] } as unknown as Raw,
    Q900001: search("T0001", ["B0001"]),
  });
}

test("the package as it came: nothing to return, nothing written, whatever is asked", opts, async () => {
  for (const which of ["person", "own"] as const) {
    const s = await small(which);
    const r = result(s);
    assert.deepEqual([r.nothing, r.changed, r.new, r.removed, r.notes.map((n) => n.name)], [true, {}, [], [], []], which);
    const desk = path.join(s.w.env.HOME!, "Desktop");
    fs.mkdirSync(desk, { recursive: true });
    const said = await s.w.ok(["task", "return", "--json"], { ...tty, cwd: s.root });
    assert.equal((JSON.parse(said.out) as { nothing: boolean }).nothing, true);
    assert.ok((await s.w.ok(["task", "return", "--lang", "en"], { ...tty, cwd: s.root })).out.includes("nothing to return"));
    assert.deepEqual(fs.readdirSync(desk), []);
    assert.equal(s.tree().config.handover!.returned, undefined);
    s.w.cleanup();
  }
});

test("a finished task through its session: what came of it, the words of the session, the file on the desktop", opts, async () => {
  const s = await small("person");
  const desk = path.join(s.w.env.HOME!, "Desktop");
  fs.mkdirSync(desk, { recursive: true });
  const cwd = { cwd: s.root };
  await s.w.ok(["session", "start", "T0001"], cwd);
  // a session at work: not yet
  const busy = await s.w.run(["task", "return"], { ...tty, ...cwd });
  assert.equal(busy.code, 2, busy.err);
  // the command it says closes the session: whole, and good to paste into PowerShell too
  assert.match(busy.err, /strom session close N900001 --done "[^"$`]*" --next "[^"$`]*"/u);
  found(s);
  const closed = await s.w.ok(["session", "close", "--done", "Křest nalezen na obrázku 7.", "--next", "Oddací matrika."], cwd);
  assert.match(closed.out, /strom task return/u);
  if (s.tree().get<Task>("T0001")!.state !== "done") put(s, { T0001: { ...get<Task>(s, "T0001"), state: "done" } as unknown as Raw });

  const preview = await s.w.ok(["task", "return", "--dry-run"], { ...tty, ...cwd });
  assert.deepEqual(fs.readdirSync(desk), []);
  assert.equal(s.tree().config.handover!.returned, undefined);
  assert.match(preview.out, /M900002/u);
  const data = JSON.parse((await s.w.ok(["task", "return", "--json"], { ...tty, ...cwd })).out) as { file: string; seq: number };
  assert.equal(path.dirname(data.file), desk);
  assert.match(path.basename(data.file), /^T0001 .*1.*\.zip$/u);
  const { m, records, files } = read(data.file);
  assert.deepEqual([m.kind, m.format, m.schema, m.task], ["strom-task-result", TASK_RESULT_FORMATS[1], SCHEMA_VERSION, "T0001"]);
  assert.deepEqual([m.result.seq, m.result.finished, m.result.summary, m.result.left], [1, true, "Křest nalezen na obrázku 7.", "Oddací matrika."]);
  assert.deepEqual(m.new, ["M900001", "Q900001", "S900001"].sort((a, b) => m.new.indexOf(a) - m.new.indexOf(b)));
  assert.equal(m.new.length, 3);
  assert.deepEqual(Object.keys(m.changed).sort(), ["P0002", "T0001"]);
  // the base is the record of the package itself: the other computer has its hash
  const sent = partsOf("person");
  for (const id of ["P0002", "T0001"]) assert.equal(m.changed[id]!.base, hash(stringifyCanonical(sent.of(id))), id);
  assert.deepEqual([m.handover.id, m.handover.token, m.handover.pack], [sent.manifest.handover.id, sent.manifest.handover.token, sent.manifest.records.sha256]);
  assert.deepEqual([m.records.count, m.records.sha256], [records.length, hash(files.get("records.json")!)]);
  assert.deepEqual(records.flatMap(validateRecord), []);
  // the new image, never the one nothing uses
  assert.deepEqual(m.media.map((f) => f.id), ["M900001"]);
  assert.equal(files.get(m.media[0]!.file)!.toString("utf8"), "nový sken");
  assert.ok([...files.keys()].every((n) => !n.includes("\\") && !path.isAbsolute(n)), [...files.keys()].join());
  assert.match(files.get("README.txt")!.toString("utf8"), /strom task accept "T0001 [^"]*\.zip"\r\n/u);
  s.w.cleanup();
});

test("an unfinished task goes back too; the next result holds the first one, the same again is the same one", opts, async () => {
  const s = await small("person");
  found(s);
  put(s, { N900001: { task: "T0001", state: "closed", started: AT, ended: AT, summary: "Půl knihy projito.", next: "Od obrázku 40.", by: "main", notes: [] } });
  const one = await returned(s, "one.zip");
  assert.deepEqual([one.m.result.finished, one.m.result.left, one.m.result.seq], [false, "Od obrázku 40.", 1]);
  assert.match(one.out, /Od obrázku 40\./u);
  assert.ok(!one.records.some((r) => r.type === "session"));

  const again = await returned(s, "again.zip");
  assert.deepEqual(again.m.result, one.m.result);

  const p = get<Person>(s, "P0003");
  put(s, { P0003: { ...p, events: [...p.events, event("E900002", "BAPM", "1825", "S900001")] } as unknown as Raw });
  const two = await returned(s, "two.zip");
  assert.equal(two.m.result.seq, 2);
  assert.notEqual(two.m.result.id, one.m.result.id);
  for (const r of one.records) assert.deepEqual(two.records.find((x) => x.id === r.id), r, r.id);
  assert.deepEqual(one.m.new.filter((id) => !two.m.new.includes(id)), []);
  for (const f of one.m.media) assert.ok(two.files.has(f.file));
  assert.ok(two.m.changed.P0003 && two.m.changed.P0002);

  // a source of the first result taken back since: the reader of both learns why
  const q = get<Person>(s, "P0002");
  const r = get<Person>(s, "P0003");
  const without = (x: Person) => ({ ...x, events: x.events.filter((e) => !/^E9/u.test(e.id)) }) as unknown as Raw;
  put(s, { P0002: without(q), P0003: without(r), S900001: { ...get(s, "S900001"), retracted: { at: AT, reason: "jiná osoba" } } as unknown as Raw });
  const three = await returned(s, "three.zip");
  assert.deepEqual(three.m.removed.find((x) => x.id === "S900001"), { id: "S900001", reason: "jiná osoba" });
  assert.ok(!three.m.new.includes("S900001") && !three.m.media.length);
  s.w.cleanup();
});

test("done or not is the person's to say: only those words make another result, unsaid they stay as said of the same work", opts, async () => {
  const s = await small("person");
  found(s);
  put(s, { N900001: { task: "T0001", state: "closed", started: AT, ended: AT, summary: "Půl knihy projito.", next: "Od obrázku 40.", by: "main", notes: [] } });
  const cwd = { ...tty, cwd: s.root };
  const go = async (...args: string[]) => {
    const file = path.join(s.w.dir, `r${fs.readdirSync(s.w.dir).length}.zip`);
    await s.w.ok(["task", "return", "--out", file, ...args], cwd);
    return read(file).m.result;
  };
  const one = await go();
  assert.deepEqual([one.seq, one.finished, one.left], [1, false, "Od obrázku 40."]);

  const preview = await s.w.ok(["task", "return", "--dry-run", "--left", "  Chybí matrika oddaných Lhoty.  "], cwd);
  assert.match(preview.out, /Chybí matrika oddaných Lhoty\..*--left "…"/su);
  const two = await go("--left", "  Chybí matrika oddaných Lhoty.  ");
  assert.deepEqual([two.seq, two.finished, two.left, two.summary], [2, false, "Chybí matrika oddaných Lhoty.", one.summary]);
  // unsaid: as the person said it of this very work
  assert.deepEqual(await go(), two);
  // done, though the session left something: that is not left any more
  const three = await go("--done");
  assert.deepEqual([three.seq, three.finished, three.left], [3, true, ""]);
  assert.deepEqual(await go(), three);

  // work since: its session says again
  put(s, { N900002: { task: "T0001", state: "closed", started: AT, ended: AT.replace(/^2/u, "3"), summary: "Kniha projita.", next: "Jiná farnost.", by: "main", notes: [] } });
  const four = await go();
  assert.deepEqual([four.seq, four.finished, four.left], [4, false, "Jiná farnost."]);

  for (const [args, code] of [[["--done", "--left", "něco"], "both"], [["--left", " "], "left"], [["--left", "á".repeat(2001)], "left-long"]] as const) {
    const no = await s.w.run(["task", "return", "--json", ...args], cwd);
    assert.equal(no.code, 2, no.out);
    assert.match(no.err + no.out, new RegExp(`task\\.return-${code}"`, "u"));
  }
  assert.equal(s.tree().config.handover!.returned!.seq, 4);
  s.w.cleanup();
});

test("a version written after the story was approved goes back as the last words of it; one that only came along is no change", opts, async () => {
  const approved = { status: "final", text: "Schválené vyprávění.", facts: [], at: AT, by: "user" };
  for (const which of ["person", "own"] as const) {
    const s = await small(which);
    const id = s.tree().list<Person>("person")[0]!.id;
    put(s, { [id]: { ...get<Person>(s, id), story: { ...approved, draft: { text: "Nové vyprávění.", facts: [], at: AT, by: "agent" } } } as unknown as Raw });
    const went = (JSON.parse(result(s).records) as AnyRecord[]).find((r) => r.id === id) as Person;
    assert.deepEqual([went.story?.status, went.story?.text, went.story?.draft], ["draft", "Nové vyprávění.", undefined], which);
    // here it stays as it was
    assert.deepEqual([get<Person>(s, id).story!.text, get<Person>(s, id).story!.draft!.text], ["Schválené vyprávění.", "Nové vyprávění."]);
    s.w.cleanup();
  }
  let id = "";
  const s = await small("own", (p) => {
    id = String(p.records.find((r) => r.type === "person")!.id);
    p.of(id).story = { ...approved, draft: { text: "Čeká už tam.", facts: [], at: AT, by: "agent" } };
  });
  assert.equal(get<Person>(s, id).story?.draft?.text, "Čeká už tam.");
  assert.ok(result(s).nothing);
  s.w.cleanup();
});

test("a fact changed, a fact taken back with its reason; the name given here to a record of which only the name came stays here", opts, async () => {
  const s = await small("person");
  const p = get<Person>(s, "P0002");
  const [born, died] = p.events as [Event, Event];
  const named = (id: string) => ({ ...get<Person>(s, id), names: [{ given: "Nové", surname: "Jméno" }] }) as unknown as Raw;
  put(s, {
    P0002: { ...p, events: [{ ...born, date: "1821" }, { ...died, status: "retracted", retracted: { at: AT, reason: "jiný Matěj" } }] } as unknown as Raw,
    P0010: named("P0010"), P0013: named("P0013"),
  });
  const r = result(s);
  assert.deepEqual(Object.keys(r.changed), ["P0002"]);
  assert.deepEqual([r.counts.factsChanged, r.counts.factsAdded], [1, 0]);
  assert.deepEqual(r.removed, [{ id: died.id, of: "P0002", reason: "jiný Matěj" }]);
  assert.ok(!r.records.includes("Nové"));
  s.w.cleanup();
});

test("nothing of this computer in the file: no path, device, key, session, setting, leave of an archive, name of the research", opts, async () => {
  for (const which of ["person", "own"] as const) {
    const s = await small(which);
    fs.writeFileSync(path.join(s.w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify({ archives: { "tajny.example.org": { floor: "restricted", floorBy: "person", floorAt: AT } } }));
    const t = get<Task>(s, s.task);
    put(s, {
      M900001: scan(s, "nový sken"),
      S900001: source("Nález", { recordset: "B0001", media: ["M900001"], by: "main" }),
      N900001: { task: s.task, state: "closed", started: AT, ended: AT, summary: "Hotovo.", by: "main", device: NAME, notes: [] },
      [s.task]: { ...t, state: "done", result: "nalezeno" } as unknown as Raw,
    });
    const { files, m } = await returned(s, "r.zip");
    const tree = s.tree();
    const all = [...files].map(([n, b]) => `${n}\n${b.toString("utf8")}`).join("\n");
    const never = [s.w.dir, s.w.home, s.root, path.basename(s.root), s.shared, tree.config.id ?? "", tree.config.name, NAME, "N900001", "tajny.example.org", "archives", "BEGIN ", "seal"];
    for (const x of never.filter(Boolean)) assert.ok(!all.includes(x) && !all.includes(JSON.stringify(x).slice(1, -1)), `${which}: ${x}`);
    // the word of the hand-over: in the manifest alone
    assert.equal(all.split(m.handover.token).length, 2);
    s.w.cleanup();
  }
});

test("the person's own computer: a note beside the sources goes, the lines of Windows are no change", opts, async () => {
  const s = await small("own");
  const note = path.join(s.root, "notes", "Lhota.md");
  fs.writeFileSync(note, fs.readFileSync(note, "utf8").replace(/\r?\n/gu, "\r\n"));
  // and the records, as git for Windows would write them
  const dir = path.join(s.root, "data");
  for (const e of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || !/^[A-Z]\d+\.json$/u.test(e.name)) continue;
    const f = path.join(e.parentPath, e.name);
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/\r?\n/gu, "\r\n"));
  }
  assert.equal(result(s).nothing, true);
  fs.appendFileSync(note, "S0002: přečteno znovu.\r\n");
  const r = result(s);
  assert.deepEqual([r.nothing, r.notes.map((n) => n.name)], [false, ["Lhota.md"]]);
  assert.match(r.notes[0]!.text, /přečteno znovu/u);
  s.w.cleanup();
});

test("an archive whose terms let nothing be passed on, an image not here: they stay and are said", opts, async () => {
  const s = await small("person");
  fs.writeFileSync(path.join(s.w.env.STROM_CONFIG_DIR!, "archives.json"), JSON.stringify({ archives: { "matriky.example.org": { floor: "restricted", floorBy: "person", floorAt: AT } } }));
  put(s, {
    M900001: scan(s, "chráněný", { url: "https://matriky.example.org/5" }),
    M900002: scan(s, "ztracený", { image: 9 }),
    S900001: source("Nález", { recordset: "B0001", media: ["M900001", "M900002"] }),
  });
  fs.rmSync(path.join(s.shared, get<AnyRecord & { file: string }>(s, "M900002").file));
  const r = result(s);
  assert.deepEqual(r.stays, [{ id: "M900001", why: "archive", host: "matriky.example.org" }, { id: "M900002", why: "missing" }]);
  assert.deepEqual([r.files, r.new], [[], ["S900001"]]);
  const said = await s.w.ok(["task", "return", "--dry-run"], { ...tty, cwd: s.root });
  assert.match(said.out, /matriky\.example\.org/u);
  s.w.cleanup();
});

test("refused: a research that is no task handed over, an agent, a computer without the word of the hand-over; opened once more it goes", opts, async () => {
  const s = await small("person");
  const plain = await s.w.run(["task", "return"], { ...tty, cwd: s.w.treeDir("Zkušební rodina") });
  assert.notEqual(plain.code, 0);
  assert.match(plain.err, /strom trees use/u);

  found(s);
  const agent = await s.w.run(["task", "return"], { cwd: s.root, env: { CLAUDECODE: "1" } });
  assert.equal(agent.code, 4, agent.err);
  await s.w.ok(["task", "return", "--dry-run"], { cwd: s.root, env: { CLAUDECODE: "1" } });

  // the research carried to another computer: the settings stayed
  const id = s.tree().config.handover!.id;
  fs.rmSync(path.join(s.w.env.STROM_CONFIG_DIR!, "handovers"), { recursive: true });
  const out = path.join(s.w.dir, "r.zip");
  const lost = await s.w.run(["task", "return", "--out", out], { ...tty, cwd: s.root });
  assert.notEqual(lost.code, 0);
  assert.match(lost.err, /strom unpack/u);
  assert.ok(!fs.existsSync(out));
  await s.w.ok(["unpack", path.join(FORMAT_1, "person.zip")], { answers: ["a"] });
  assert.equal(handoverToken(s.w.env, id), partsOf("person").manifest.handover.token);
  await s.w.ok(["task", "return", "--out", out], { ...tty, cwd: s.root });
  // a result is no package to work on
  const wrong = await s.w.run(["unpack", out], { answers: ["a"] });
  assert.notEqual(wrong.code, 0);
  assert.match(wrong.err, /T0001/u);
  // a name a shell would read as more than a name is not put into the command
  const odd = await returned(s, "cena $HOME.zip");
  assert.match(odd.files.get("README.txt")!.toString("utf8"), /strom task accept "<file\.zip>"/u);
  assert.ok(!odd.files.get("README.txt")!.toString("utf8").includes("$HOME"));
  // a file there is never written over
  const there = await s.w.run(["task", "return", "--out", out], { ...tty, cwd: s.root });
  assert.notEqual(there.code, 0);
  s.w.cleanup();
});

test("a failure on the way: no file, nothing remembered; a file held by another program too", opts, async (c) => {
  const s = await small("person");
  found(s);
  const out = path.join(s.w.dir, "out");
  fs.mkdirSync(out);
  const go = (commit = () => {}) => {
    const tree = s.tree();
    try {
      return writeTaskResult(tree, packResult(tree, { shared: s.shared }), path.join(out, "r.zip"), { readme: "x\n", commit });
    } catch (e) {
      tree.withTreeLock(() => tree.rollback());
      throw e;
    }
  };
  const nothing = () => {
    assert.deepEqual(fs.readdirSync(out), []);
    assert.equal(s.tree().config.handover!.returned, undefined);
  };
  assert.throws(() => go(() => { throw new Error("not committed"); }), /not committed/u);
  nothing();
  const held = c.mock.method(fs, "renameSync", (() => { throw Object.assign(new Error("EPERM: operation not permitted, rename"), { code: "EPERM" }); }) as typeof fs.renameSync);
  assert.throws(() => go(), (e: { code?: string }) => e.code === "EPERM");
  held.mock.restore();
  nothing();
  const image = path.join(s.shared, get<AnyRecord & { file: string }>(s, "M900001").file);
  fs.writeFileSync(image, "jiný");
  assert.throws(() => go(), { code: "task.return-image" });
  nothing();
  s.w.cleanup();
});

test("a reader of another version: the newest format both know, an older strom told, none in common refused", opts, async () => {
  const h = (format: [number, number], schema = SCHEMA_VERSION) => ({ task: "T0001", accepts: { format, schema } });
  assert.equal(resultFormat(h([1, 1])), 1);
  assert.equal(resultFormat(h([1, 7])), TASK_RESULT_FORMATS[1]);
  assert.equal(resultFormat(h([1, 1]), [1, 3]), 1);
  assert.throws(() => resultFormat(h([2, 3]), [1, 1]), { code: "task.return-version" });
  assert.throws(() => resultFormat(h([1, 1]), [2, 3]), { code: "task.return-version" });
  assert.deepEqual([readerIsOlder(h([1, 1])), readerIsOlder(h([1, 1], SCHEMA_VERSION - 1)), readerIsOlder(h([1, 1], SCHEMA_VERSION + 1))], [false, true, false]);

  // a package that reads only a format this strom does not write: refused before a file is there, the preview says it too
  const s = await small("person", (p) => void (p.manifest.accepts = { format: [8, 9], schema: SCHEMA_VERSION + 1 }));
  found(s);
  for (const more of [["--dry-run"], ["--out", path.join(s.w.dir, "r.zip")]]) {
    const r = await s.w.run(["task", "return", ...more], { ...tty, cwd: s.root });
    assert.notEqual(r.code, 0);
    assert.match(r.err, /strom update/u);
  }
  assert.ok(!fs.existsSync(path.join(s.w.dir, "r.zip")));
  s.w.cleanup();
});

test("what the strom here did not know of the package goes along by name", opts, async () => {
  const s = await small("person", (p) => void (p.of("P0002").aura = "modrá"));
  assert.equal(result(s).nothing, true);
  found(s);
  const { m, out } = await returned(s, "r.zip");
  assert.ok(m.leftOut!.some((l) => l.includes("aura")), JSON.stringify(m.leftOut));
  assert.match(out, /strom update/u);
  // the record this strom reads in another shape: both hashes, the other computer knows the one it sent
  assert.equal(m.changed.P0002!.sent !== undefined, true);
  s.w.cleanup();
});

test("own new tasks that are over do not go, one still to be done does; a new note of the task does", opts, async () => {
  const s = await small("person");
  const t = get<Task>(s, "T0001");
  put(s, {
    T900001: task(["P0001"], ["B0001"], { state: "done", what: "Hotové" }),
    T900002: task(["P0001"], ["B0001"], { what: "Projít oddací matriku" }),
    T0001: { ...t, notes: [{ at: AT, by: "agent", text: "Kniha má mezeru." }] } as unknown as Raw,
  });
  const r = result(s);
  assert.deepEqual([r.new, Object.keys(r.changed)], [["T900002"], ["T0001"]]);
  s.w.cleanup();
});

test("handed over and opened: the same hashes on both computers", opts, async () => {
  const x = await world((r) => (r.P0002!.notes = [{ at: AT, by: "user", text: "Kovář." }]));
  const out = path.join(x.w.dir, "úkol.zip");
  await x.w.ok(["task", "hand", "T1", "--to", "Žofie Lhotáková", "--out", out, "--yes"], tty);
  const sent = partsOf(out);
  const w = new World();
  await w.withTree("Zkušební rodina");
  await w.ok(["unpack", out], { answers: ["a"] });
  const trees = path.dirname(w.treeDir("x"));
  const root = path.join(trees, fs.readdirSync(trees).find((n) => n.startsWith("T0001 "))!);
  const s: Small = { w, root, shared: path.join(w.home, "shared"), task: "T0001", tree: () => Tree.open(root, w.env) };
  assert.equal(result(s).nothing, true);
  found(s);
  const { m } = await returned(s, "r.zip");
  assert.equal(m.changed.P0002!.base, hash(stringifyCanonical(sent.of("P0002"))));
  w.cleanup();
  x.w.cleanup();
});

/** The shape of a value: every path in it with what stands there; the items of a list as one, a record's ID as such. */
function shapeOf(v: unknown, at = ""): string[] {
  if (Array.isArray(v)) return [`${at}[]`, ...v.flatMap((i) => shapeOf(i, `${at}[]`))];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, i]) => shapeOf(i, `${at}.${k.replace(/^[A-Z]\d{4,}$/u, "<id>")}`));
  return [`${at}: ${typeof v}`];
}
const shape = (files: Map<string, Buffer>) => ({
  files: [...new Set([...files.keys()].map((f) => f.replace(/[0-9a-f]{64}/u, "<sha256>").replace(/^texts\/.*$/u, "texts/<path>")))].sort(),
  manifest: [...new Set(shapeOf(json(files, "strom-task.json")))].sort(),
});

test("what is written has the shape of the kept results of its format, in a schema those who wait for one can read", opts, async () => {
  const format = TASK_RESULT_FORMATS[1];
  const dir = path.join(FIXTURES, `format-${format}`);
  for (const which of ["person", "own"] as const) {
    const s = await small(which);
    if (which === "person") {
      found(s);
      const p = get<Person>(s, "P0003");
      const [born, ...rest] = p.events as [Event, ...Event[]];
      put(s, { P0003: { ...p, events: [{ ...born, status: "retracted", retracted: { at: AT, reason: "jiná Dorota" } }, ...rest] } as unknown as Raw });
    } else {
      const src = get(s, "S0002");
      put(s, { S0002: { ...src, transcript: "Lhota, 5. Mai 1840." } as unknown as Raw });
      fs.appendFileSync(path.join(s.root, "notes", "Lhota.md"), "S0002: přečteno.\n");
    }
    put(s, {
      N900001: { task: s.task, state: "closed", started: AT, ended: AT, summary: "Nalezeno.", by: "main", notes: [] },
      [s.task]: { ...get<Task>(s, s.task), state: "done", result: "nalezeno" } as unknown as Raw,
    });
    const { files, m } = await returned(s, "r.zip");
    const kept = path.join(dir, `result-${which}.zip`);
    // made anew only before its format is first released (test/fixtures/task-pack/README.md)
    if (process.env.STROM_MAKE_TASK_PACK === "1") fs.copyFileSync(path.join(s.w.dir, "r.zip"), kept);
    const was = unpacked(kept);
    assert.deepEqual(shape(files), shape(was), `result-${which}.zip: the shape changed — a new format of the result, its fixture beside this one (core/taskpack.ts)`);
    assert.equal((json(was, "strom-task.json") as TaskResultManifest).format, format);
    // whoever handed a task over with the kept package reads this schema: a newer one here needs the records turned back to it
    assert.ok(m.schema <= (partsOf(which).manifest.accepts as { schema: number }).schema, "SCHEMA_VERSION is over what the packages out there accept: core/taskresult.ts must write their schema");
    s.w.cleanup();
  }
});
