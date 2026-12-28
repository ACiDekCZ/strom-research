// strom fixes app-edits (B091): the questions of what the person changed in the Strom app, asked before strom 1.47.0 where
// it holds at once since. Closed by itself once for the person — a record's date, a child's parents, a proposal that only
// says more — only where it is certain that the person saw the value there was; a side that only lacks what the fact says
// and the rest wait, one decided stays as it is;
// the undo puts all back exactly. Also in an archive. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { backupsMade } from "../../src/core/backup.ts";
import { changeLines } from "../../src/core/changelog.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { proposeFact } from "../../src/core/origin.ts";
import { keptSend, receiveTree, type SyncInput } from "../../src/core/sync.ts";
import { APP_EDITS_SETTLED, appEditFixes, settleAppEdits } from "../../src/core/appeditfix.ts";
import type { Conflict, Family, Person } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const PERSON = { tty: true };

const open = (w: World) => Tree.open(w.cwd, w.env);
const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
const commits = (w: World) => Number(execFileSync("git", ["rev-list", "--count", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim());
const conflict = (w: World, id: string) => open(w).get<Conflict>(id)!;
const births = (w: World, id: string) => open(w).get<Person>(id)!.events.filter((e) => e.kind === "BIRT" && !e.retracted).map((e) => [e.date, e.place]);
const kids = (w: World, id: string) => open(w).get<Family>(id)!.children.map((c) => c.person);
/** What the records say and holds, without when they were written (a fact the fix wrote stays withdrawn: nothing is deleted). */
const said = (w: World) => {
  const tree = open(w);
  const people = [...tree.list<Person>("person"), ...tree.list<Family>("family")].map(({ updated: _, ...r }) => ({ ...r, events: r.events.filter((e) => !e.retracted) }));
  return JSON.stringify([...people, ...tree.list<Conflict>("conflict")], undefined, 1);
};
const given = (w: World) => exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map() }).text.replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM").replace(/^(1 _STROM_HEAD .*\r?\n)/mu, "$11 _STROM_APP_TREE treeA\n");
const inRecord = (t: string, id: string, edit: (r: string) => string) => {
  const out = t.split(/\n(?=0 )/u).map((r) => (r.startsWith(`0 @${id}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${id}`);
  return out;
};
const birth = (t: string, id: string, was: string, date: string) => inRecord(t, id, (r) => r.replace(`2 DATE ${was}`, `2 DATE ${date}`));
const moved = (t: string, child: string, from: string, to: string) =>
  inRecord(inRecord(inRecord(t, from, (r) => r.replace(`\n1 CHIL @${child}@`, "")), to, (r) => `${r.trimEnd()}\n1 CHIL @${child}@`), child, (r) => r.replace(`1 FAMC @${from}@`, `1 FAMC @${to}@`));

/** The fix by itself, what it says of what it did without the backup it made first (a test of its own below). */
const settled = (w: World) => {
  const { backup: _, ...done } = settleAppEdits(open(w)) ?? {};
  return done;
};

let sent = 0;
/** A send as a strom before took it: every change of a record's value a question (as an agent's send is taken now). */
async function asked(w: World, text: string, client = true): Promise<void> {
  const said = client ? "1 _STROM_CLIENT c1\n2 NAME Notebook\n" : "";
  const r = receiveTree(w.cwd, w.env, text.replace(/^(1 _STROM_APP_TREE .*\r?\n)/mu, `$1${said}1 _STROM_SENT s${++sent}\n`), { plan: false });
  await w.ok(["sync", r.file, "--apply", "--json"], AGENT);
}
/** The questions waiting written as the person's own send wrote them, the look of this strom not done yet. */
function before(w: World, but: string[] = []): void {
  const tree = open(w);
  tree.actor = "user";
  tree.withTreeLock(() => {
    for (const c of tree.list<Conflict>("conflict")) if (c.state === "open" && !c.proposal && !but.includes(c.id)) tree.put(c, { op: "conflict.edit", targets: [c.id], summary: `${c.id} as a person's send wrote it` });
    tree.updateConfig((c) => void (c.settled = (c.settled ?? []).filter((x) => x !== APP_EDITS_SETTLED)), { op: "tree.settle", summary: "a research of an older strom" });
    tree.commit("A research of an older strom");
  });
}

/** Josef, Karel, Marie (P1–P3), births of S1; Karel's parents F1 (P4, P5: a marriage of S1), another couple F2 (P6, P7). */
async function setUp(): Promise<World> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["source", "add", "Narození Lhota 1812–1820", "--kind", "birth", "--transcript", "Josef, Karel a Marie."]); // S0001
    for (const [i, [n, s]] of [["Josef /Lhoták/", "M"], ["Karel /Lhoták/", "M"], ["Marie /Lhotáková/", "F"]].entries()) {
      await w.ok(["person", "add", n!, "--sex", s!], AGENT);
      await w.ok(["event", "add", `P${i + 1}`, "BIRT", "--date", `${i + 1} MAR 1812`, "--place", "Lhota", "--cite", "S1"], AGENT); // E0001–E0003
    }
    for (const [n, s] of [["Jan /Lhoták/", "M"], ["Anna /Lhotecká/", "F"], ["Tomáš /Lhotský/", "M"], ["Eva /Lhotská/", "F"]]) await w.ok(["person", "add", n!, "--sex", s!], AGENT);
    await w.ok(["family", "add", "--partner", "P4", "--partner", "P5", "--child", "P2"], AGENT);
    await w.ok(["event", "add", "F1", "MARR", "--date", "1811", "--place", "Lhota", "--cite", "S1"], AGENT);
    await w.ok(["family", "add", "--partner", "P6", "--partner", "P7"], AGENT);
  });
  return w;
}

test("the questions of what the person saw and changed are closed for them once, listed, and put back exactly", opts, async () => {
  const w = await setUp();
  try {
    let t = birth(given(w), "P0001", "1 MAR 1812", "11 MAR 1812");
    t = moved(t, "P0002", "F0001", "F0002");
    t = birth(t, "P0003", "3 MAR 1812", "13 MAR 1812");
    await asked(w, t);
    const titles = open(w).list<Conflict>("conflict").map((c) => [c.id, c.subject[0], c.fact]);
    assert.equal(titles.length, 3, JSON.stringify(titles));
    const of = (p: string) => titles.find((x) => x[1] === p)![0]!;
    // Marie's was changed in the research since: the person never saw that value — it waits
    await w.ok(["event", "edit", "E3", "--date", "5 MAR 1812", "--reason", "druhé čtení"], AGENT);
    before(w);
    const was = said(w);
    const n = commits(w);
    const found = await w.ok(["fixes", "show", "app-edits", "--lang", "en"]);
    assert.match(found.out, /Found: 2 questions that would not be asked now/u);
    // by itself, as at the first start of this strom and a bridge's start
    assert.deepEqual(settled(w), { changed: 2, records: 3, left: 0 });
    assert.equal(settleAppEdits(open(w)), undefined);
    assert.deepEqual([births(w, "P0001"), kids(w, "F0001"), kids(w, "F0002"), births(w, "P0003")], [[["11 MAR 1812", "Lhota"]], [], ["P0002"], [["5 MAR 1812", "Lhota"]]]);
    const x = conflict(w, of("P0001"));
    assert.deepEqual([x.state, x.taken, x.decidedBy], ["resolved", "user", "user"]);
    assert.match(x.reasoning ?? "", /oprava app-edits/u);
    assert.equal(conflict(w, of("P0003")).state, "open");
    const old = open(w).get<Person>("P0001")!.events.find((e) => e.id === "E0001")!;
    assert.deepEqual([!!old.retracted, old.date, old.citations.map((c) => c.source)], [true, "1 MAR 1812", ["S0001"]]);
    assert.ok(!open(w).get<Family>("F0001")!.retracted, "the couple of the record stays");
    assert.equal(commits(w), n + 1);
    const list = await w.ok(["fixes", "show", "app-edits", "--lang", "en"]);
    assert.ok(list.out.includes(of("P0001")) && list.out.includes(of("P0002")), list.out);
    assert.ok(!/agent|claude/iu.test(list.out), list.out);
    // again: nothing
    const after = said(w);
    await w.run(["fixes", "run", "app-edits", "--yes"], PERSON);
    assert.equal(said(w), after);
    // back: exactly as it was
    await w.ok(["fixes", "undo", "app-edits"], PERSON);
    assert.equal(said(w), was);
    const tree = open(w);
    const lines = changeLines(tree, tree.readOps().filter((o) => o.op.startsWith("appedits.")), "", tree.lang).map((l) => l.text);
    assert.deepEqual(lines, ["Otázky na změny v aplikaci Strom uzavřeny: 2", "Otázky na změny v aplikaci Strom znovu otevřeny: 2"]);
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
});

test("where it is not certain what the person saw, the question waits: no head, no app, an agent's send; one decided or left to the agent stays", opts, async () => {
  const w = await setUp();
  try {
    const t = given(w);
    // a file with no device of the app
    await asked(w, birth(t, "P0001", "1 MAR 1812", "11 MAR 1812"), false);
    // a send an agent took in: asked now too
    await asked(w, birth(given(w), "P0002", "2 MAR 1812", "12 MAR 1812"));
    await asked(w, birth(given(w), "P0003", "3 MAR 1812", "13 MAR 1812"));
    const waits = open(w).list<Conflict>("conflict").filter((c) => c.state === "open");
    assert.equal(waits.length, 3, JSON.stringify(waits.map((c) => c.title)));
    const of = (p: string) => waits.find((c) => c.subject[0] === p)!.id;
    before(w, [of("P0002")]);
    await w.ok(["conflict", "leave", of("P0003")], PERSON);
    const was = said(w);
    assert.deepEqual(settled(w), { changed: 0, records: 0, left: 0 });
    assert.equal(said(w), was);
    assert.ok(open(w).config.settled?.includes(APP_EDITS_SETTLED));
  } finally {
    w.cleanup();
  }
  const d = await setUp();
  try {
    await asked(d, birth(given(d), "P0001", "1 MAR 1812", "11 MAR 1812"));
    const [x] = open(d).list<Conflict>("conflict");
    before(d);
    await d.ok(["conflict", "resolve", x!.id, "--take", "research", "--reasoning", "matrika je jasná"], PERSON);
    const was = said(d);
    settleAppEdits(open(d));
    assert.equal(said(d), was, "one decided is never touched");
  } finally {
    d.cleanup();
  }
});

test("the kinds of a real research together: a side that lacks what the fact says waits, the parents and what a record only adds are closed; twice, and all back", opts, async () => {
  const w = await setUp();
  try {
    // facts of a record in words of their own (E0005, E0006), a wedding day of the person's own (E0007)
    for (const p of ["P1", "P3"]) await w.ok(["event", "add", p, "EVEN", "--value", "Zdědil grunt po otci.", "--date", "1840", "--place", "Lhota", "--cite", "S1"], AGENT);
    await w.ok(["event", "add", "F2", "MARR", "--date", "23 DEC 1835"], PERSON);
    let t = given(w);
    // its words gone, all else as it was; its words gone and another day; a place gone
    t = inRecord(t, "P0001", (r) => r.replace("1 EVEN Zdědil grunt po otci.", "1 EVEN"));
    t = inRecord(t, "P0003", (r) => r.replace("1 EVEN Zdědil grunt po otci.", "1 EVEN").replace("2 DATE 1840", "2 DATE 1841").replace("\n2 PLAC Lhota", ""));
    t = moved(t, "P0002", "F0001", "F0002");
    await asked(w, t);
    const tree = open(w);
    tree.withTreeLock(() => {
      proposeFact(tree, "E0007", { place: "Lhota" }, "user", { cite: { source: "S0001" } });
      tree.commit("A record says where");
    });
    const waiting = () => open(w).list<Conflict>("conflict").filter((c) => c.state === "open").map((c) => (c.proposal ? `more ${c.edit!.event}` : c.parents ? `parents ${c.parents.child}` : c.edit!.event)).sort();
    assert.deepEqual(waiting(), ["E0003", "E0005", "E0006", "more E0007", "parents P0002"]);
    before(w);
    const was = said(w);
    assert.equal(settleAppEdits(open(w))?.changed, 2);
    assert.deepEqual(waiting(), ["E0003", "E0005", "E0006"]);
    const words = (p: string) => open(w).get<Person>(p)!.events.filter((e) => e.kind === "EVEN" && !e.retracted).map((e) => [e.value, e.date, e.place]);
    assert.deepEqual([words("P0001"), words("P0003"), births(w, "P0003")], [[["Zdědil grunt po otci.", "1840", "Lhota"]], [["Zdědil grunt po otci.", "1840", "Lhota"]], [["3 MAR 1812", "Lhota"]]]);
    const wedding = open(w).get<Family>("F0002")!.events.find((e) => e.id === "E0007")!;
    assert.deepEqual([wedding.date, wedding.place, kids(w, "F0002"), kids(w, "F0001")], ["23 DEC 1835", "Lhota", ["P0002"], []]);
    const after = said(w);
    assert.equal(settleAppEdits(open(w)), undefined);
    await w.run(["fixes", "run", "app-edits", "--yes"], PERSON);
    assert.equal(said(w), after, "twice: nothing more");
    await w.ok(["fixes", "undo", "app-edits"], PERSON);
    assert.equal(said(w), was, "all as before");
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
});

test("what the person changed since the fix stays: the undo leaves it and says so; in an archive too, a new research is settled", opts, async () => {
  const w = await setUp();
  try {
    let t = birth(given(w), "P0001", "1 MAR 1812", "11 MAR 1812");
    t = birth(t, "P0003", "3 MAR 1812", "13 MAR 1812");
    await asked(w, t);
    before(w);
    await w.ok(["mode", "archive"], PERSON);
    assert.equal(settleAppEdits(open(w))?.changed, 2);
    const now = open(w).get<Person>("P0001")!.events.find((e) => e.kind === "BIRT" && !e.retracted)!;
    await w.ok(["event", "edit", now.id, "--date", "21 MAR 1812", "--reason", "jinak"], PERSON);
    const r = await w.ok(["fixes", "undo", "app-edits", "--lang", "cs"], PERSON);
    assert.match(r.out, /1 otázka · 1 se mezitím změnila/u);
    assert.deepEqual([births(w, "P0001"), births(w, "P0003")], [[["21 MAR 1812", "Lhota"]], [["3 MAR 1812", "Lhota"]]]);
  } finally {
    w.cleanup();
  }
  const fresh = new World();
  try {
    await fresh.withTree("Lhotákovi");
    assert.ok(open(fresh).config.settled?.includes(APP_EDITS_SETTLED));
  } finally {
    fresh.cleanup();
  }
});

/** The question as a strom before wrote it of the app's own shape of an event of words and no name: its words gone. */
async function ofShape(w: World, text: string, event: string): Promise<string> {
  await asked(w, text);
  const tree = open(w);
  const x = tree.list<Conflict>("conflict").find((c) => c.edit?.event === event)!;
  tree.actor = "user";
  tree.withTreeLock(() => {
    const e = tree.get<Person>(x.subject[0]!)!.events.find((y) => y.id === event)!;
    const { value: _v, ...edit } = x.edit!;
    tree.put({ ...x, edit: { ...edit, date: e.date, place: e.place }, claims: [x.claims[0]!, { ...x.claims[1]!, value: `${e.date}, ${e.place}` }] } as Conflict, { op: "conflict.edit", targets: [x.id], summary: `${x.id} as a strom before wrote it` });
    tree.commit("A question of a strom before");
  });
  return x.id;
}

test("a question of the app's shape alone (an event's words come back as its name) is closed with the research's fact, words and all; without its file, or something changed too, it waits; back exactly", opts, async () => {
  const w = await setUp();
  try {
    await w.ok(["event", "add", "P1", "EVEN", "--value", "Zdědil grunt po otci.", "--date", "1840", "--place", "Lhota", "--cite", "S1"], AGENT); // E0005
    await w.ok(["event", "add", "P2", "EVEN", "--value", "Koupil pole.", "--date", "1841", "--place", "Lhota", "--cite", "S1"], AGENT); // E0006
    const shape = (t: string) => t.replace(/^1 EVEN (.+)$/gmu, "1 EVEN\n2 TYPE $1");
    // the question is made of a changed day, the file kept is then the one of the shape alone
    const x = await ofShape(w, birth(shape(given(w)), "P0001", "1840", "1850"), "E0005");
    const y = await ofShape(w, birth(shape(given(w)), "P0002", "1841", "1851"), "E0006");
    before(w);
    const input = open(w).list<SyncInput>("input").find((i) => i.sync?.applied.some((a) => a.id === x))!;
    const kept = keptSend(w.cwd, input.name)!;
    assert.ok(kept, "the send is kept aside");
    // another day in the file than the question says: something was changed there — both wait
    assert.deepEqual(appEditFixes(open(w)).fixes, []);
    const text = fs.readFileSync(kept, "utf8").replace("2 DATE 1850", "2 DATE 1840");
    fs.writeFileSync(kept, text);
    assert.deepEqual(appEditFixes(open(w)).fixes, [], "not the bytes the sync read");
    const tree = open(w);
    tree.withTreeLock(() => {
      tree.put({ ...tree.get<SyncInput>(input.id)!, sha: createHash("sha256").update(text).digest("hex") } as SyncInput, { op: "input.edit", targets: [input.id], summary: "the file of the shape alone" });
      tree.commit("The file of the shape alone");
    });
    before(w);
    const was = said(w);
    assert.deepEqual(appEditFixes(open(w)).fixes.map((f) => [f.conflict, f.kind]), [[x, "shape"]]);
    assert.deepEqual(settled(w), { changed: 1, records: 1, left: 0 });
    const c = conflict(w, x);
    assert.deepEqual([c.state, c.taken], ["resolved", "research"]);
    assert.match(c.resolution ?? "", /Zůstává údaj výzkumu: .*Zdědil grunt po otci/u);
    const e = open(w).get<Person>("P0001")!.events.find((z) => z.id === "E0005")!;
    assert.deepEqual([e.value, e.date, !!e.retracted], ["Zdědil grunt po otci.", "1840", false]);
    assert.equal(conflict(w, y).state, "open", "one with another day in its file waits");
    await w.ok(["fixes", "undo", "app-edits"], PERSON);
    assert.equal(said(w), was);
    fs.rmSync(kept);
    assert.deepEqual(appEditFixes(open(w)).fixes, [], "its file gone: nobody can tell");
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
});

test("a birth beside which the research wrote another since is no question the fix closes", opts, async () => {
  const w = await setUp();
  try {
    await asked(w, birth(birth(given(w), "P0001", "1 MAR 1812", "11 MAR 1812"), "P0003", "3 MAR 1812", "13 MAR 1812"));
    await w.ok(["event", "add", "P1", "BIRT", "--date", "27 MAR 1812", "--place", "Lhota", "--cite", "S1"], AGENT);
    before(w);
    assert.deepEqual(appEditFixes(open(w)).fixes.map((f) => f.subject[0]), ["P0003"]);
  } finally {
    w.cleanup();
  }
});

test("an ordinary update makes no backup: the research is backed up before its questions are closed, at the first start of this strom, once; nothing to close: none; none can be made: nothing closed", opts, async () => {
  const w = await setUp();
  try {
    const config = path.join(w.env.STROM_CONFIG_DIR!, "config.json");
    const updated = () => fs.writeFileSync(config, JSON.stringify({ ...JSON.parse(fs.readFileSync(config, "utf8")), lastVersion: "1.46.0" }, null, 2));
    before(w);
    assert.deepEqual([settled(w), backupsMade(w.env)], [{ changed: 0, records: 0, left: 0 }, []], "nothing to close: no backup");
    await asked(w, birth(given(w), "P0001", "1 MAR 1812", "11 MAR 1812"));
    const [x] = open(w).list<Conflict>("conflict");
    before(w);
    const was = said(w);
    // no backup can be made (a file where its folder goes): the question waits, looked at again next time
    const backups = path.join(w.home, "backups");
    fs.writeFileSync(backups, "");
    assert.throws(() => settleAppEdits(open(w)));
    assert.equal(said(w), was);
    assert.ok(!open(w).config.settled?.includes(APP_EDITS_SETTLED), "not marked done");
    fs.rmSync(backups);
    // the first command after an ordinary update (the same channel), a note of the person's not committed yet
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "rozepsane.md"), "Rozepsaná poznámka.\n");
    updated();
    const first = await w.ok(["status"], PERSON);
    assert.equal(conflict(w, x!.id).state, "resolved");
    const made = backupsMade(w.env);
    assert.deepEqual(made.map((b) => b.from), ["1.46.0"]);
    assert.ok(first.err.includes(made[0]!.path), first.err);
    const copy = path.join(made[0]!.path, "trees", path.basename(w.cwd));
    assert.equal(said({ cwd: copy, env: w.env } as World), was, "the research as it was before");
    assert.equal(fs.readFileSync(path.join(copy, "notes", "rozepsane.md"), "utf8"), "Rozepsaná poznámka.\n", "what was not committed too");
    assert.ok(fs.existsSync(path.join(copy, ".git")), "with its history");
    assert.match(fs.readFileSync(path.join(made[0]!.path, "README.txt"), "utf8"), /otázky na změny v aplikaci Strom.*Lhotákovi/su);
    // once
    updated();
    await w.ok(["status"], PERSON);
    assert.equal(backupsMade(w.env).length, 1);
    await w.ok(["check"]);
  } finally {
    w.cleanup();
  }
});
