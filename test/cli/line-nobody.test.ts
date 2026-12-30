// Whose a task about nobody is (a house, a book, a source, a place, a region's history; core/linework.ts): of the lines
// whose people it serves — a house they lived in or held, a source they cite, a book their open tasks are to be
// searched in, a place of their events, their name or their house in its words —, else of no line and the common
// queue's alone; with one line that has not ended, that line's. The same in the queue, the list, the hand-over and what
// a run takes, and the run of a line that has nothing left says what the common queue has. Made-up data, with
// diacritics, decomposed input and names in Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { lineTasks } from "../../src/core/handmany.ts";
import { lineRunFilter, linesOfTasks } from "../../src/core/linerun.ts";
import { mapPlace } from "../../src/core/pastevents.ts";
import { update } from "../../src/core/records.ts";
import { taskQueue } from "../../src/commands/tasks.ts";
import type { Research, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 180_000 };
const open = (w: World) => Tree.open(w.cwd, w.env);
const [UP, OTHER] = ["G0001", "G0002"] as const;

/** A task about nobody: its words, and where the rule puts it — the Lhotáks' line, Pyotr's, both or none. */
type Case = { name: string; what: string; about?: string; where?: string; why?: string; origin?: string; of: string[] };
const CASES: Case[] = [
  { name: "a house whose resident is of the line", what: "Dějiny domu", about: "A0001", of: [UP] },
  { name: "a house whose holder is of the line", what: "Dějiny domu", about: "A0002", of: [UP] },
  { name: "a house a fact of theirs is in", what: "Dějiny domu", about: "A0003", of: [OTHER] },
  { name: "a house of nobody", what: "Dějiny domu", about: "A0004", of: [] },
  { name: "a source they cite", what: "Ověřit čtení", about: "S0001", of: [UP] },
  { name: "a source nobody cites, of a book nobody uses", what: "Ověřit čtení", about: "S0002", of: [] },
  { name: "the book of a source they cite", what: "Rejstřík knihy", where: "B0001", of: [UP] },
  { name: "a book an open task of the line is searched in", what: "Rejstřík knihy", where: "B0002", of: [OTHER] },
  { name: "a book of nobody", what: "Rejstřík knihy", where: "B0003", of: [] },
  { name: "a place of their event", what: "Určit místo", about: "L0002", of: [OTHER] },
  { name: "a place of nobody", what: "Určit místo", about: "L0003", of: [] },
  { name: "the history of a place of theirs", what: "Dějiny místa", origin: "history:place:L0002", of: [OTHER] },
  { name: "the history of the region their place is in", what: "Dějiny kraje", origin: "history:region:xx-horni", of: [OTHER] },
  { name: "the history of a region of nobody", what: "Dějiny kraje", origin: "history:region:xx-dolni", of: [] },
  { name: "a whole name in its words, the letters decomposed", what: "Pozůstalost: kdo byl JOSEF LHOTÁK".normalize("NFD"), of: [UP] },
  { name: "the surname first", what: "Matriční listina Lhoták Josef", of: [UP] },
  { name: "a whole name in another script", what: "Ревизская сказка: Пётр Лхотак", of: [OTHER] },
  { name: "a surname alone", what: "Rod Lhoták v kraji", of: [] },
  { name: "a name inside other words", what: "Josefina Lhotáková, kronikářka", of: [] },
  { name: "a person's ID in its reasons", what: "Kronika", why: "zmiňuje P0001 i P0003", of: [UP, OTHER] },
  { name: "the ID of a house", what: "Mapa k A0001", of: [UP] },
  { name: "a house in words", what: "Kdo držel Lhota čp. 7", of: [UP] },
  { name: "another house of the same municipality", what: "Kdo držel Lhota čp. 77", of: [] },
  { name: "a source only its reasons name", what: "Kronika", why: "vzešlo z S0001", of: [] },
  { name: "nothing of anybody", what: "Přehled archivů kraje", of: [] },
];
const FIRST = 3; // T0001, T0002: tasks about people
const id = (i: number) => `T${String(FIRST + i).padStart(4, "0")}`;

/** Jan → Josef (the line UP: Josef's ancestors); Pyotr alone (OTHER). Every case a task of no research. */
async function nobody(): Promise<World> {
  const w = new World();
  await w.ready("lineNobody", async () => {
    await w.withTree("Lhotákovi");
    for (const name of ["Jan /Lhoták/", "Josef /Lhoták/", "Пётр /Лхотак/"]) await w.ok(["person", "add", name, "--sex", "M"]);
    await w.ok(["family", "add", "--partner", "P0001", "--child", "P0002"]);
    for (const p of ["Lhota", "Horní Lhota", "Dolní Ves"]) await w.ok(["place", "add", p, "--kind", "village"]);
    for (const n of ["7", "8", "9", "10"]) await w.ok(["house", "add", "L0001", n]);
    await w.ok(["house", "add", "resident", "A0001", "--name", "Jan Lhoták", "--person", "P0001", "--since", "1800"]);
    await w.ok(["house", "add", "holder", "A0002", "--name", "Josef Lhoták", "--person", "P0002", "--since", "1830"]);
    await w.ok(["house", "add", "resident", "A0004", "--name", "Vít Lhotka", "--since", "1830"]);
    await w.ok(["repo", "add", "Archiv Lhota", "--automation", "manual"]);
    for (const n of [1, 2, 3]) await w.ok(["recordset", "add", `Kniha ${n}`, "--repo", "R1", "--kinds", "baptism", "--places", "Dolní Ves", "--years", "1790-1850", "--access", "online-free"]);
    await w.ok(["source", "add", "Křest", "--kind", "baptism", "--recordset", "B0001", "--locator", "fol. 1", "--information", "primary"]);
    await w.ok(["source", "add", "Křest cizí", "--kind", "baptism", "--recordset", "B0003", "--locator", "fol. 2", "--information", "primary"]);
    await w.ok(["event", "add", "P0001", "BIRT", "--date", "1790", "--cite", "S0001", "--locator", "fol. 1"]);
    await w.ok(["event", "add", "P0003", "RESI", "--date", "1820", "--place", "Lhota", "--house", "9"]);
    await w.ok(["event", "add", "P0003", "RESI", "--date", "1830", "--place", "Horní Lhota"]);
    const task = (c: Omit<Case, "name" | "of">) =>
      w.ok(["task", "add", c.what, "--level", "enrich", "--where", c.where ?? "archiv", "--why", c.why ?? "souvislosti", "--done-when", "hotovo", "--anyway", ...(c.about ? ["--about", c.about] : [])]);
    await task({ what: "Zápis Josefa", about: "P0002" });
    await task({ what: "Zápis Petra", about: "P0003", where: "B0002" });
    for (const c of CASES) await task(c);
    await w.ok(["research", "new", "Předci Josefa", "--person", "P0002"]);
    await w.ok(["research", "new", "Předci Petra", "--person", "P0003"]);
    const tree = open(w);
    CASES.forEach((c, i) => c.origin && update<Task>(tree, id(i), "task", (t) => ({ ...t, origin: c.origin! }), { op: "task.edit", summary: `${id(i)} as strom raises it` }));
    mapPlace(tree, "Horní Lhota", { regions: [{ id: "xx-horni" }] });
    mapPlace(tree, "Dolní Ves", { regions: [{ id: "xx-dolni" }] });
    tree.withTreeLock(() => tree.commit("as strom raises them"));
  });
  return w;
}

test("a task about nobody is of the lines whose people it serves; what serves none is the common queue's alone", opts, async () => {
  const w = await nobody();
  const tree = open(w);
  const of = linesOfTasks(tree);
  const held = { [UP]: new Set(lineTasks(tree, UP)), [OTHER]: new Set(lineTasks(tree, OTHER)) };
  const runs = { [UP]: lineRunFilter(tree, UP, "run-a"), [OTHER]: lineRunFilter(tree, OTHER, "run-b") };
  for (const [i, c] of CASES.entries()) {
    const t = tree.get<Task>(id(i))!;
    assert.equal(t.what.normalize("NFC"), c.what.normalize("NFC"));
    assert.deepEqual([...of(t).lines].sort(), c.of, c.name);
    for (const g of [UP, OTHER]) {
      assert.equal(held[g].has(t.id), c.of.includes(g), `${c.name}: handed over with ${g}`);
      assert.equal(runs[g](t), c.of.includes(g), `${c.name}: a run of ${g}`);
    }
    assert.equal(lineRunFilter(tree, undefined, "run-g")(t), true, `${c.name}: a run of the whole queue`);
  }
  // nothing lost: the common queue has every task it may take, a line's the part of it that is the line's
  const common = taskQueue(tree, { history: true }).map((t) => t.id);
  for (const [i, c] of CASES.entries()) if (!c.origin) assert.ok(common.includes(id(i)), c.name);
  for (const g of [UP, OTHER]) {
    const queue = taskQueue(tree, { research: g }).map((t) => t.id).sort();
    const listed = (await w.ok(["task", "list", "--research", g, "--state", "open", "--limit", "100", "--json"])).json.tasks.map((t: Task) => t.id).sort();
    const want = [g === UP ? "T0001" : "T0002", ...CASES.flatMap((c, i) => (c.of.includes(g) ? [id(i)] : []))];
    assert.deepEqual(listed, want, `${g} listed`);
    assert.deepEqual(queue, want.filter((t) => !tree.get<Task>(t)!.origin.startsWith("history:")), `${g} queued`);
  }
  w.cleanup();
});

test("a task put in a line stays there whatever it is about, and is no other line's", opts, async () => {
  const w = await nobody();
  const tree = open(w);
  const nothing = id(CASES.findIndex((c) => c.name === "nothing of anybody"));
  update<Task>(tree, nothing, "task", (t) => ({ ...t, research: OTHER }), { op: "task.edit", summary: "in the line" });
  assert.ok(lineTasks(tree, OTHER).includes(nothing));
  assert.ok(!lineTasks(tree, UP).includes(nothing));
  w.cleanup();
});

test("the one line that has not ended takes every task about nobody, and a run of the whole queue still may", opts, async () => {
  const w = await nobody();
  const tree = open(w);
  update<Research>(tree, OTHER, "research", (r) => ({ ...r, state: "done" }), { op: "research.edit", summary: "ended" });
  const mine = new Set(lineTasks(tree, UP));
  const run = lineRunFilter(tree, UP, "run-a");
  for (const [i, c] of CASES.entries()) {
    assert.ok(mine.has(id(i)), c.name);
    assert.ok(run(tree.get<Task>(id(i))!), `${c.name}: its run`);
  }
  const nothing = tree.get<Task>(id(CASES.findIndex((c) => c.name === "nothing of anybody")))!;
  assert.deepEqual([...linesOfTasks(tree)(nothing).lines], [], "it serves nobody of the line: a run of the whole queue beside takes it too");
  // a paused line has not ended: two lines again
  update<Research>(tree, OTHER, "research", (r) => ({ ...r, state: "paused" }), { op: "research.edit", summary: "paused" });
  assert.ok(!lineTasks(tree, UP).includes(nothing.id));
  w.cleanup();
});

test("a line with nothing left says how many tasks the common queue has, in the language of the run", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const name of ["Jan /Lhoták/", "Vít /Lhotka/"]) await w.ok(["person", "add", name, "--sex", "M"]);
  for (const n of [1, 2]) await w.ok(["task", "add", `Přehled archivů ${n}`, "--level", "enrich", "--where", "archiv", "--why", "souvislosti", "--done-when", "hotovo", "--anyway"]);
  await w.ok(["research", "new", "Kde žil Jan", "--person", "P0001", "--direction", "question", "--question", "Kde žil?"]);
  await w.ok(["research", "new", "Kde žil Vít", "--person", "P0002", "--direction", "question", "--question", "Kde žil?"]);
  const end = async (lang: string, ...more: string[]) => {
    const r = await w.ok(["run", "--agent", "script", "--max", "1", "--lang", lang, ...more], { env: { STROM_RUNNER_SCRIPT: "/nonexistent.ts" } });
    return (r.out + r.err).trim().split("\n").at(-1)!;
  };
  assert.match(await end("en", "--research", "G0001"), /no open tasks in G0001 — 2 tasks in the common queue/u);
  assert.match(await end("cs", "--research", "G0001"), /v G0001 – ve společné frontě jsou 2 úkoly/u);
  assert.match(await end("de", "--research", "G0001"), /in der gemeinsamen Warteschlange 2 Aufgaben/u);
  assert.match(await end("pl", "--research", "G0001"), /we wspólnej kolejce 2 zadania/u);
  assert.match((await w.ok(["task", "next", "--research", "G0001"])).out, /not of G0001: 2 open in the common queue/u);
  assert.equal(open(w).list("session").length, 0);
  w.cleanup();
});
