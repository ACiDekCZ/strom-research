// Whose tasks a line takes (core/directions.ts ofResearch, core/afterdeath.ts): the people of the line, of every kind —
// a line of descendants the descendants, a question its person, never the whole tree because strom proposes nothing for
// them by itself. A task of an event dated after a death is raised in a line for its people alone; one an older strom
// raised in such a line for a person outside it goes off the line once, and stays in the queue.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { misplacedAfterDeath, releaseAfterDeath } from "../../src/core/afterdeath.ts";
import { lineTasks } from "../../src/core/handmany.ts";
import { update } from "../../src/core/records.ts";
import { researchProposals } from "../../src/commands/session.ts";
import { taskQueue } from "../../src/commands/tasks.ts";
import type { Person, Research, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit, timeout: 120_000 };
const open = (w: World) => Tree.open(w.cwd, w.env);

/** Jan → Josef → Karel, Marie (Jan's wife); Pyotr → Vít, no kin of theirs. Josef and Pyotr both live after their death. */
const [JAN, MARIE, JOSEF, KAREL, PYOTR, VIT] = ["P0001", "P0002", "P0003", "P0004", "P0005", "P0006"] as const;
/** A task about each, by its person, and one about nobody. */
const OF: Record<string, string> = { [JOSEF]: "T0001", [KAREL]: "T0002", [MARIE]: "T0003", [PYOTR]: "T0004", [VIT]: "T0005" };
const NOBODY = "T0006";
const [DOWN, QUESTION, UP, ALONE] = ["G0001", "G0002", "G0003", "G0004"] as const;

async function lines(): Promise<World> {
  const w = new World();
  await w.ready("linePeople", async () => {
    await w.withTree("Lhotákovi");
    const add = (name: string, sex: string, ...more: string[]) => w.ok(["person", "add", name, "--sex", sex, ...more]);
    await add("Jan /Lhoták/", "M");
    await add("Marie /Lhotáková/", "F");
    await add("Josef /Lhoták/", "M", "--born", "1800", "--died", "1850");
    await add("Karel /Lhoták/", "M");
    await add("Пётр /Лхотак/", "M", "--born", "1801", "--died", "1851");
    await add("Vít /Lhotka/", "M");
    await w.ok(["family", "add", "--partner", JAN, "--partner", MARIE, "--child", JOSEF]);
    await w.ok(["family", "add", "--partner", JOSEF, "--child", KAREL]);
    await w.ok(["family", "add", "--partner", PYOTR, "--child", VIT]);
    await w.ok(["event", "add", JOSEF, "RESI", "--date", "1860", "--place", "Lhota"]);
    await w.ok(["event", "add", PYOTR, "RESI", "--date", "1861", "--place", "Lhota"]);
    // before any line: of no research
    const task = (what: string, ...about: string[]) => w.ok(["task", "add", what, "--level", "enrich", "--where", "Lhota", "--why", "rodina", "--done-when", "zápis", ...about.flatMap((p) => ["--about", p])]);
    for (const p of [JOSEF, KAREL, MARIE, PYOTR, VIT]) await task(`Zápis ${p}`, p);
    await task("Kronika obce");
    await w.ok(["research", "new", "Potomci Jana", "--person", JAN, "--direction", "descendants"]);
    await w.ok(["research", "new", "Kde žil Karel", "--person", KAREL, "--direction", "question", "--question", "Kde žil Karel?"]);
    await w.ok(["research", "new", "Předci Víta", "--person", VIT]);
    await w.ok(["research", "new", "Marie", "--person", MARIE, "--direction", "person"]);
  });
  return w;
}

const queue = (tree: Tree, research: string) => taskQueue(tree, { research }).map((t) => t.id).sort();
const raised = (tree: Tree, id: string) => researchProposals(tree, tree.get<Research>(id)!).filter((p) => p.kind === "after-death").map((p) => p.proposal.subject[0]);

test("a line takes the tasks of its people and those about nobody: descendants, a question, ancestors, a person — in the queue, the list and the hand-over", opts, async () => {
  const w = await lines();
  const want: Record<string, string[]> = {
    [DOWN]: [OF[JOSEF]!, OF[KAREL]!, NOBODY],
    [QUESTION]: [OF[KAREL]!, NOBODY],
    [UP]: [OF[PYOTR]!, OF[VIT]!, NOBODY],
    [ALONE]: [OF[MARIE]!, NOBODY],
  };
  const tree = open(w);
  assert.equal(taskQueue(tree).length, 6, "the common queue has them all");
  for (const [line, tasks] of Object.entries(want)) {
    assert.deepEqual(queue(tree, line), tasks, line);
    assert.deepEqual(lineTasks(tree, line), tasks, `${line} handed over whole`);
    const listed = (await w.ok(["task", "list", "--research", line, "--state", "open", "--json"])).json.tasks.map((t: Task) => t.id).sort();
    assert.deepEqual(listed, tasks, `${line} listed`);
  }
  // a review all of whose people are proven has nobody left: none of the tree's either
  const none = { ...tree.get<Research>(ALONE)!, review: { scope: "person" as const, people: [], unproven: true } };
  update<Research>(tree, ALONE, "research", () => none, { op: "research.edit", summary: `${ALONE} review` });
  assert.deepEqual(queue(tree, ALONE), [NOBODY]);
  w.cleanup();
});

test("a task of an event after a death is raised in a line for its people alone", opts, async () => {
  const w = await lines();
  const tree = open(w);
  assert.deepEqual(raised(tree, DOWN), [JOSEF]);
  assert.deepEqual(raised(tree, QUESTION), []);
  assert.deepEqual(raised(tree, UP), [PYOTR]);
  assert.deepEqual(raised(tree, ALONE), []);
  // a question about the very person: theirs
  assert.deepEqual(researchProposals(tree, { ...tree.get<Research>(QUESTION)!, focus: JOSEF }).map((p) => [p.kind, p.proposal.subject[0]]), [["after-death", JOSEF]]);
  w.cleanup();
});

/** Tasks of an event after a death as an older strom left them in these lines, committed: their IDs. */
async function left(w: World, of: { line: string; person: string; more?: Partial<Task> }[]): Promise<string[]> {
  const ids: string[] = [];
  for (const { person } of of)
    ids.push((await w.ok(["task", "add", `Po smrti ${person}`, "--level", "verify", "--where", "Lhota", "--why", "data", "--done-when", "zápis", "--about", person, "--anyway", "--json"])).json.task.id);
  const tree = open(w);
  // where: the event after the death and the death, as strom writes them
  const facts = (p: string) => ["RESI", "DEAT"].map((k) => tree.get<Person>(p)!.events.find((e) => e.kind === k)!.id);
  of.forEach(({ line, person, more }, i) =>
    update<Task>(tree, ids[i]!, "task", ({ research: _r, ...t }) => ({ ...t, research: line, origin: "after-death", where: facts(person), ...more }) as Task, { op: "task.edit", summary: `${ids[i]} as an older strom left it` }),
  );
  tree.withTreeLock(() => tree.commit("an older strom"));
  return ids;
}

test("what an older strom raised in a line of descendants or a question for people outside it goes off the line once; the rest stays as it was", opts, async () => {
  const w = await lines();
  const [a, b, mine, done, dropped, parked, doing, up] = await left(w, [
    { line: DOWN, person: PYOTR, more: { queueAt: { do: "last", at: "2026-01-02T03:04:05.000Z" } } },
    { line: QUESTION, person: PYOTR },
    { line: DOWN, person: JOSEF },
    { line: DOWN, person: PYOTR, more: { state: "done", result: "zapsáno" } },
    { line: DOWN, person: PYOTR, more: { state: "dropped", droppedBy: "person" } },
    { line: DOWN, person: PYOTR, more: { state: "parked", parkedReason: "později" } },
    { line: DOWN, person: PYOTR, more: { state: "doing" } },
    { line: UP, person: JOSEF },
  ]);
  const before = open(w).list<Task>("task").map((t) => structuredClone(t));
  assert.deepEqual(misplacedAfterDeath(open(w)).map((t) => t.id).sort(), [a, b]);

  // the plan of any line does it
  await w.ok(["frontier", "--apply", "--research", QUESTION]);
  const after = open(w);
  for (const was of before) {
    const now = after.get<Task>(was.id)!;
    if (was.id !== a && was.id !== b) assert.deepEqual(now, was, was.id);
    else {
      const { research: _r, updated: _u, ...rest } = was;
      const { updated: _n, ...is } = now;
      assert.deepEqual(is, rest, `${was.id}: off its line, nothing else of it changed`);
    }
  }
  assert.ok(!queue(after, DOWN).includes(a!) && queue(after, DOWN).includes(mine!));
  assert.ok(!queue(after, QUESTION).includes(b!));
  assert.ok(queue(after, UP).includes(a!) && queue(after, UP).includes(up!), "the line their person is in has them");
  assert.ok([a, b].every((id) => taskQueue(after).some((t) => t.id === id)), "still in the common queue");
  assert.ok([done, dropped, parked, doing].every((id) => after.get<Task>(id!)!.research === DOWN));
  assert.equal((await w.run(["verify"])).code, 0);

  // again: nothing to take off, nothing written
  const ops = after.readOps().length;
  assert.deepEqual(releaseAfterDeath(after), []);
  await w.ok(["frontier", "--apply", "--research", QUESTION]);
  assert.equal(open(w).readOps().length, ops);
  w.cleanup();
});

test("a session of the line takes them off before it takes its task", opts, async () => {
  const w = await lines();
  const [stray] = await left(w, [{ line: DOWN, person: PYOTR, more: { queueAt: { do: "next", at: "2026-01-02T03:04:05.000Z" } } }]);
  assert.equal(taskQueue(open(w), { research: DOWN })[0]!.id, stray, "it stood first in the line");
  const s = (await w.ok(["session", "start", "--research", DOWN, "--json"])).json;
  assert.notEqual(s.session.task, stray);
  assert.ok([OF[JOSEF], OF[KAREL], NOBODY].includes(s.session.task), s.session.task);
  assert.equal(open(w).get<Task>(stray!)!.research, undefined);
  w.cleanup();
});

test("a line of descendants or a question whose tasks are done ends as a line of ancestors does: no open tasks", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  for (const name of ["Jan /Lhoták/", "Vít /Lhotka/"]) await w.ok(["person", "add", name, "--sex", "M"]);
  await w.ok(["task", "add", "Zápis Víta", "--level", "enrich", "--where", "Lhota", "--why", "rodina", "--done-when", "zápis", "--about", "P0002"]);
  await w.ok(["research", "new", "Předci Jana", "--person", "P0001"]);
  await w.ok(["research", "new", "Potomci Jana", "--person", "P0001", "--direction", "descendants"]);
  await w.ok(["research", "new", "Kde žil Jan", "--person", "P0001", "--direction", "question", "--question", "Kde žil?"]);
  const said: string[] = [];
  for (const line of ["G0001", "G0002", "G0003"]) {
    const r = await w.ok(["run", "--agent", "script", "--research", line, "--max", "1", "--lang", "en"], { env: { STROM_RUNNER_SCRIPT: "/nonexistent.ts" } });
    said.push((r.out + r.err).trim().split("\n").at(-1)!); // the lines before name the line
  }
  for (const line of ["G0001", "G0002", "G0003"]) assert.deepEqual(queue(open(w), line), [], line);
  assert.match(said[0]!, /no open tasks/u);
  assert.equal(open(w).list("session").length, 0);
  assert.deepEqual(said.slice(1), [said[0], said[0]]);
  w.cleanup();
});
