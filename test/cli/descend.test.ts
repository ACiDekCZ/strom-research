// What a line of descendants looks for by itself (core/descend.ts): a marriage not recorded of who lived to be an adult,
// further children of a couple it knows, a death not recorded — a known book (link) or where the books are (locate).
// Never of who may be alive, never for years the registers are closed for, nothing of a child who died;
// what an open task covers or what was tried is not proposed again; ten open at once, the nearer generation first.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { DESCEND_OPEN_MAX, descendants, descendProposals, type DescendItem } from "../../src/core/descend.ts";
import { frontier } from "../../src/core/frontier.ts";
import { update } from "../../src/core/records.ts";
import { applyFrontier, researchProposals } from "../../src/commands/session.ts";
import type { Research, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 120_000 };

// Jan ⚭ Marie 1825: Josef (lived in 1850), Žofie (died a child), Karel (a baptism only), Anna (⚭ Пётр, no marriage recorded)
const [JAN, MARIE, JOSEF, ZOFIE, KAREL, ANNA, PETR, OLGA] = ["P0001", "P0002", "P0003", "P0004", "P0005", "P0006", "P0007", "P0008"] as const;
// Vilém ⚭ Eva 1915: Adam (1916–1990), Ivan (born 1950, nothing of his death)
const [VILEM, EVA, ADAM, IVAN] = ["P0009", "P0010", "P0011", "P0012"] as const;
const [DOWN, LATE] = ["G0001", "G0002"] as const;
const [BIRTHS, DEATHS] = ["B0001", "B0002"] as const;

async function world(): Promise<{ w: World; books: Record<string, string>; end: () => void }> {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env, { LANG: "en_US.UTF-8" });
  await w.ready("descend", async () => {
    await w.withTree("Lhotákovi");
    const add = (name: string, sex: string, ...more: string[]) => w.ok(["person", "add", name, "--sex", sex, "--born-place", "Žďár", ...more]);
    await add("Jan /Lhoták/", "M", "--born", "1800", "--died", "1870");
    await add("Marie /Lhotáková/", "F", "--born", "1805", "--died", "1880");
    await add("Josef /Lhoták/", "M", "--born", "1826", "--died", "1890");
    await add("Žofie /Lhotáková/", "F", "--born", "1828", "--died", "1830");
    await add("Karel /Lhoták/", "M", "--born", "1830");
    await add("Anna /Lhotáková/", "F", "--born", "1832", "--died", "1900");
    await add("Пётр /Лхотак/", "M", "--born", "1830", "--died", "1899");
    await add("Olga /Lhotáková/", "F", "--born", "1860", "--died", "1861");
    await add("Vilém /Lhota/", "M", "--born", "1890", "--died", "1960");
    await add("Eva /Lhotová/", "F", "--born", "1895", "--died", "1970");
    await add("Adam /Lhota/", "M", "--born", "1916", "--died", "1990");
    await add("Ivan /Lhota/", "M", "--born", "1950");
    await w.ok(["family", "add", "--partner", JAN, "--partner", MARIE, ...[JOSEF, ZOFIE, KAREL, ANNA].flatMap((c) => ["--child", c]), "--married", "1825", "--married-place", "Žďár"]);
    await w.ok(["family", "add", "--partner", ANNA, "--partner", PETR, "--child", OLGA]);
    await w.ok(["family", "add", "--partner", VILEM, "--partner", EVA, "--child", ADAM, "--child", IVAN, "--married", "1915", "--married-place", "Žďár"]);
    await w.ok(["recordset", "add", "Žďár N", "--kinds", "baptism", "--places", "Žďár", "--years", "1784-1920"]);
    await w.ok(["recordset", "add", "Žďár Z", "--kinds", "burial", "--places", "Žďár", "--years", "1784-1860"]);
    await w.ok(["research", "new", "Potomci Jana", "--person", JAN, "--direction", "descendants"]);
    await w.ok(["research", "new", "Potomci Viléma", "--person", VILEM, "--direction", "descendants"]);
  });
  const sets = Tree.open(w.cwd, w.env).list("recordset") as unknown as { id: string; kinds: string[] }[];
  const of = (k: string) => sets.find((s) => s.kinds.includes(k))!.id;
  return { w, books: { [BIRTHS]: of("baptism"), [DEATHS]: of("burial") }, end: () => (clock.stop(), w.cleanup()) };
}

const line = (tree: Tree, id: string, more: Partial<Research> = {}): Research => ({ ...tree.get<Research>(id)!, ...more });
const what = (items: DescendItem[]) => items.map((i) => `${i.person.id} ${i.kind} ${i.coveredBy ? "covered" : (i.proposal?.level ?? (i.exhausted ? "exhausted" : "-"))}`);
const wipe = (tree: Tree) => tree.list<Task>("task").forEach((t) => update<Task>(tree, t.id, "task", (x) => ({ ...x, state: "dropped", origin: "frontier", subject: [] }) as Task, { op: "task.edit", summary: "test" }));
/** The task of a kind for a person, made as strom makes it. */
const taskOf = (tree: Tree, person: string, kind: string) => tree.list<Task>("task").find((t) => t.subject[0] === person && t.origin === `descend:${kind}`)!;
const edit = (tree: Tree, id: string, more: Partial<Task>) => update<Task>(tree, id, "task", (t) => ({ ...t, ...more }) as Task, { op: "task.edit", summary: "test" });

test("each of its people: the marriage of an adult, the children of a couple once, the death — a known book, else where the books are; a child who died has nothing", opts, async () => {
  const { w, books, end } = await world();
  try {
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    const items = descendants(tree, line(tree, DOWN));
    assert.deepEqual(what(items), [
      `${JAN} children link`,
      `${JOSEF} marriage locate`,
      `${KAREL} death link`,
      `${ANNA} children link`,
    ]);
    // Anna's marriage: the same books are asked for with Josef's — once for a place and its years, not for each
    const of = (p: string, k: string) => items.find((i) => i.person.id === p && i.kind === k)!.proposal!;
    // the wedding to the mother's fiftieth year; the couple and their family named
    assert.match(of(JAN, "children").what, /Jan Lhoták and Marie Lhotáková, Žďár, 1825–1855/u);
    assert.deepEqual(of(JAN, "children").where, [books[BIRTHS]]);
    assert.deepEqual(of(JAN, "children").subject.slice(0, 2), [JAN, MARIE]);
    // from eighteen on, to forty-five
    assert.match(of(JOSEF, "marriage").what, /1844–1871/);
    // of a baptism alone: a death as a child first
    assert.match(of(KAREL, "death").what, /1830–1848/);
    assert.deepEqual(of(KAREL, "death").where, [books[DEATHS]]);
    // before the eldest child, with the partner of another script
    const anna = descendants(tree, line(tree, DOWN, { focus: ANNA }));
    assert.deepEqual(what(anna), [`${ANNA} marriage locate`, `${ANNA} children link`]);
    assert.match(anna[0]!.proposal!.what, /1852–1860.*Anna Lhotáková and Пётр Лхотак/u);
    // no proposal of the ancestors' kind, nor of any of these in a line of ancestors, a question, a person
    assert.deepEqual(frontier(tree, line(tree, DOWN)).map((i) => i.person.id), []);
    for (const direction of ["ancestors", "question", "person"] as const) assert.deepEqual(descendants(tree, line(tree, DOWN, { direction })), [], direction);
    // a line paused or ended raises nothing
    for (const state of ["paused", "done"] as const) assert.deepEqual(descendProposals(tree, line(tree, DOWN, { state: state as Research["state"] })), [], state);
    // the limits: no children beyond the last generation, nobody born before the year
    assert.deepEqual(what(descendants(tree, line(tree, DOWN, { limits: { generations: 2 } }))), [`${JAN} children link`, `${JOSEF} marriage locate`, `${KAREL} death link`]);
    assert.deepEqual(what(descendants(tree, line(tree, DOWN, { limits: { generations: 1 } }))), []);
    assert.deepEqual(what(descendants(tree, line(tree, DOWN, { limits: { before: 1831 } }))), [`${ANNA} marriage locate`, `${ANNA} children link`]);
  } finally {
    end();
  }
});

test("never who may be alive, never the years the registers are closed for", opts, async () => {
  const { w, end } = await world();
  try {
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    const items = descendants(tree, line(tree, LATE));
    assert.ok(!items.some((i) => i.person.id === IVAN), "born 1950, no death: may be alive");
    // 2026: births to 1916, marriages to 1946 — cut, not asked for beyond
    assert.deepEqual(what(items), [`${VILEM} children link`, `${ADAM} marriage locate`]);
    assert.match(items[0]!.proposal!.what, /1915–1916/);
    assert.match(items[1]!.proposal!.what, /1934–1946/);
    // all of the years closed: nothing at all
    const adam = tree.get(ADAM) as any;
    update(tree, ADAM, "person", () => ({ ...adam, events: adam.events.map((e: any) => (e.kind === "BIRT" ? { ...e, date: "1935" } : e)) }), { op: "event.edit", summary: "test" });
    assert.ok(!descendants(tree, line(tree, LATE)).some((i) => i.person.id === ADAM));
    // a partner nothing is known of may be alive (the rule of what leaves the research): nothing of the couple
    const petr = tree.get(PETR) as any;
    assert.ok(descendants(tree, line(tree, DOWN)).some((i) => i.person.id === ANNA));
    update(tree, PETR, "person", () => ({ ...petr, events: [] }), { op: "event.edit", summary: "test" });
    update(tree, OLGA, "person", (p: any) => ({ ...p, events: [] }), { op: "event.edit", summary: "test" });
    assert.deepEqual(what(descendants(tree, line(tree, DOWN))).filter((x) => x.startsWith(ANNA)), []);
  } finally {
    end();
  }
});

test("what an open task covers — of another line or of none — and what was tried is not proposed again; a childhood searched without a death leaves the person for grown up", opts, async () => {
  const { w, books, end } = await world();
  try {
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    const made = applyFrontier(tree, line(tree, DOWN), { verify: false });
    assert.deepEqual(made.map((id) => tree.get<Task>(id)!).map((t) => `${t.subject[0]} ${t.origin} ${t.research}`), [
      `${JAN} descend:children ${DOWN}`,
      `${JOSEF} descend:marriage ${DOWN}`,
      `${KAREL} descend:death ${DOWN}`,
      `${ANNA} descend:children ${DOWN}`,
    ]);
    assert.deepEqual(applyFrontier(tree, line(tree, DOWN), { verify: false }), [], "nothing twice");
    // the review of the person does not raise the same beside it — and would without it
    const review = (t: Tree) => researchProposals(t, line(t, DOWN, { direction: "person", focus: KAREL, review: { scope: "person" } as Research["review"] })).filter((p) => p.proposal.origin === "review:death").length;
    assert.equal(review(tree), 0);
    const death = taskOf(tree, KAREL, "death").id;
    edit(tree, death, { origin: "user" });
    assert.equal(review(tree), 1);
    edit(tree, death, { origin: "descend:death" });
    // of another line, waiting; and of none
    edit(tree, taskOf(tree, JAN, "children").id, { research: LATE, state: "waiting", origin: "user" });
    const none = tree.get<Task>(taskOf(tree, JOSEF, "marriage").id)!;
    update<Task>(tree, none.id, "task", ({ research: _r, ...t }) => ({ ...t, origin: "user" }) as Task, { op: "task.edit", summary: "test" });
    assert.deepEqual(descendProposals(tree, line(tree, DOWN)), []);
    assert.equal(what(descendants(tree, line(tree, DOWN))).filter((x) => x.endsWith("covered")).length, 5);
    // Karel did not die as a child: his marriage is looked for
    edit(tree, taskOf(tree, KAREL, "death").id, { state: "done" });
    const karel = descendProposals(tree, line(tree, DOWN)).filter((p) => p.subject[0] === KAREL);
    assert.deepEqual(karel.map((p) => p.origin), ["descend:marriage"]);
    // the only book of the deaths searched for him: where another would be is asked once, then nothing more
    const his = () => what(descendants(tree, line(tree, DOWN))).filter((x) => x.startsWith(KAREL));
    assert.deepEqual(his(), [`${KAREL} marriage locate`, `${KAREL} death locate`]);
    for (const kind of ["marriage", "death"]) {
      applyFrontier(tree, line(tree, DOWN), { verify: false });
      const asked = tree.list<Task>("task").find((t) => t.subject[0] === KAREL && t.origin === `descend:${kind}` && t.state === "open")!;
      assert.equal(asked.level, "locate", kind);
      edit(tree, asked.id, { state: "done" });
    }
    assert.deepEqual(his(), [`${KAREL} marriage exhausted`, `${KAREL} death exhausted`]);
    assert.deepEqual(applyFrontier(tree, line(tree, DOWN), { verify: false }), []);
  } finally {
    end();
  }
});

test("a finished search for further children ends it for the couple, found or not; without a book, or dropped, where the books are is still asked", opts, async () => {
  const { w, books, end } = await world();
  try {
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    applyFrontier(tree, line(tree, DOWN), { verify: false });
    const kids = taskOf(tree, JAN, "children").id;
    const jan = () => what(descendants(tree, line(tree, DOWN))).filter((x) => x.startsWith(JAN));
    const again = () => descendProposals(tree, line(tree, DOWN)).filter((p) => p.subject.includes(JAN));
    assert.deepEqual(jan(), [`${JAN} children covered`]);
    edit(tree, kids, { state: "done" });
    assert.deepEqual([jan(), again()], [[], []], "nothing found");
    // one found, baptised elsewhere, and a book of that place
    const family = tree.list("family").find((f: any) => f.partners.includes(JAN)) as any;
    const karel = tree.get(KAREL) as any;
    const by = (id: string) => ({ op: "person.add", targets: [id], summary: "test" });
    tree.put({ ...karel, id: "P0100", events: karel.events.map((e: any) => ({ ...e, id: "E9000", date: "1840", place: "Lhota" })) }, by("P0100"));
    tree.put({ ...family, children: [...family.children, { ...family.children[0], person: "P0100" }] }, by(family.id));
    assert.deepEqual([jan(), again()], [[], []], "one found");
    // another couple of the same man is another search
    const marie = tree.get(MARIE) as any;
    tree.put({ ...marie, id: "P0101", events: marie.events.map((e: any, i: number) => ({ ...e, id: `E901${i}` })) }, by("P0101"));
    const second = { ...family, id: "F0100", partners: [JAN, "P0101"], children: [], events: family.events.map((e: any) => ({ ...e, id: "E9001", date: "1845" })) };
    tree.put(second, by(second.id));
    assert.deepEqual(jan(), [`${JAN} children link`]);
    tree.put({ ...second, retracted: { at: new Date(0).toISOString(), reason: "test" } }, by(second.id));
    // finished with no book to search, or dropped unsearched: the second step stays
    for (const more of [{ where: ["the registers of Žďár"] }, { state: "dropped", where: [books[BIRTHS]!] }] as Partial<Task>[]) {
      edit(tree, kids, { state: "done", ...more });
      assert.deepEqual(jan().length, 1, JSON.stringify(more));
    }
    // …and where no book is known at all: asked where, once
    edit(tree, kids, { state: "dropped", subject: [] });
    const book = tree.get(books[BIRTHS]!) as any;
    tree.put({ ...book, kinds: ["burial"] }, by(book.id));
    const [where] = again();
    assert.equal(where?.level, "locate");
  } finally {
    end();
  }
});

test("ten of them open at once, the nearer generation first; the next once some are finished", opts, async () => {
  const { w, end } = await world();
  try {
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    // twelve more children of Jan's, a baptism of each
    const family = tree.list("family").find((f: any) => f.partners.includes(JAN)) as any;
    const karel = tree.get(KAREL) as any;
    const by = (id: string) => ({ op: "person.add", targets: [id], summary: "test" });
    const more = Array.from({ length: 12 }, (_, i) => `P01${String(i).padStart(2, "0")}`);
    more.forEach((id, i) => tree.put({ ...karel, id, events: karel.events.map((e: any) => ({ ...e, id: `E9${String(i).padStart(3, "0")}`, date: `${1833 + i}` })) }, by(id)));
    tree.put({ ...family, children: [...family.children, ...more.map((person) => ({ ...family.children[0], person }))] }, by(family.id));
    const all = descendProposals(tree, line(tree, DOWN));
    assert.equal(all.length, DESCEND_OPEN_MAX);
    assert.equal(all[0]!.subject[0], JAN);
    const made = applyFrontier(tree, line(tree, DOWN), { verify: false });
    assert.equal(made.length, DESCEND_OPEN_MAX);
    assert.deepEqual(applyFrontier(tree, line(tree, DOWN), { verify: false }), []);
    // …and it says so, with what waits for them
    const full = await w.ok(["frontier", "--research", DOWN, "--apply"]);
    const waiting = descendants(tree, line(tree, DOWN)).filter((i) => i.proposal).length;
    assert.ok(waiting > 0);
    assert.match(full.out, new RegExp(`^nothing added — 10 searches of this line are open, at most 10 at once; ${waiting} more wait`));
    const json = (await w.ok(["frontier", "--research", DOWN, "--apply", "--json"])).json;
    assert.deepEqual([json.created, json.open, json.waiting], [[], 10, waiting]);
    // parked and waiting ones are open too
    edit(tree, made[9]!, { state: "waiting" });
    assert.equal(descendProposals(tree, line(tree, DOWN)).length, 0);
    edit(tree, made[8]!, { state: "done" });
    edit(tree, made[7]!, { state: "done" });
    assert.equal(descendProposals(tree, line(tree, DOWN)).length, 2);
  } finally {
    end();
  }
});

test("the terminal: strom frontier lists and raises them, in every language a person reads them in", opts, async () => {
  const { w, end } = await world();
  try {
    await w.ok(["frontier", "--research", DOWN, "--apply"]);
    const listed = (await w.ok(["task", "list", "--research", DOWN, "--state", "open", "--json"])).json.tasks as Task[];
    assert.deepEqual(listed.map((t) => Tree.open(w.cwd, w.env).get<Task>(t.id)!.origin).sort(), ["descend:children", "descend:children", "descend:death", "descend:marriage"]);
    const r = await w.ok(["frontier", "--research", DOWN]);
    assert.match(r.out, /further children not sought\s+task T/);
    assert.match(r.out, /no marriage recorded/);
    // again: each has its task; a line with nothing to look for says that; a paused one that it is paused
    assert.match((await w.ok(["frontier", "--research", DOWN, "--apply"])).out, /^nothing to add — every search of this line has a task or was made already/);
    await w.ok(["research", "new", "Potomci Ivana", "--person", IVAN, "--direction", "descendants"]);
    assert.match((await w.ok(["frontier", "--research", "G0003", "--apply"])).out, /^nothing to look for by itself/);
    await w.ok(["research", "pause", "G0003"]);
    assert.match((await w.ok(["frontier", "--research", "G0003", "--apply"])).out, /^nothing added — G0003 is paused → strom research resume G0003/);
    const j = (await w.ok(["frontier", "--research", DOWN, "--json"])).json;
    assert.equal(j.frontier.length, 5);
    const tree = Tree.open(w.cwd, w.env);
    wipe(tree);
    const texts = new Set<string>();
    for (const lang of ["en", "cs", "de", "pl"]) {
      (tree.config as { lang?: string }).lang = lang;
      const p = researchProposals(tree, line(tree, DOWN)).map((x) => x.proposal);
      assert.equal(p.length, 4, lang);
      for (const x of p) for (const text of [x.what, x.why, x.doneWhen]) assert.doesNotMatch(text, /\{|descend\./, lang);
      texts.add(p[0]!.what);
    }
    assert.equal(texts.size, 4, "each language its own words");
  } finally {
    end();
  }
});
