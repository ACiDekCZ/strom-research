// Several tasks handed over as one file, where they are worked on (spec 201 U7): one research with all of them in its
// queue, how far each of them is; and a file whose list of tasks is not as strom writes it, refused with nothing left
// on the disk. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";
import { handedTasks } from "../../src/core/recipient.ts";
import { runOrder } from "../../src/core/queue.ts";
import { answersCame, handedIds } from "../../src/core/smalltree.ts";
import { foundCommit, foundName } from "../../src/core/taskfound.ts";
import { readTaskPack } from "../../src/core/taskopen.ts";
import { changeLines } from "../../src/core/changelog.ts";
import { changed, type Parts } from "./task-open.helpers.ts";
import { task, world } from "./task-cut.helpers.ts";
import { two } from "./task-two.helpers.ts";

const opts = { skip: !hasGit };
const tty = { tty: true };
const IDS = ["T0001", "T0004", "T0008"];

test("opened: one research, every task in its queue, the first answers of each the sender's; how far each is", opts, async (t) => {
  const { there, small } = await two(t, false, (r) => {
    Object.assign(r.T0004!, { answers: [{ at: "2026-01-02T10:00:00.000Z", answer: "Kniha je v Lhotě", by: "person", asked: "kde je kniha" }] });
  }, IDS);
  const open = () => Tree.open(small, there.env);
  const tree = open();
  const cwd = { cwd: small };
  assert.equal(path.basename(small), "T0001 +2 Křest Vojtěcha Lhotáka");
  assert.deepEqual(handedIds(tree), IDS);
  assert.deepEqual(tree.config.handover!.tasks, [{ id: "T0001" }, { id: "T0004", answers: 1 }, { id: "T0008" }]);
  assert.equal(tree.config.handover!.task, "T0001");
  assert.deepEqual(IDS.map((id) => answersCame(tree, id)), [0, 1, 0]);
  assert.deepEqual(tree.list<Task>("task").map((x) => x.id).sort(), IDS);
  assert.deepEqual(runOrder(tree).map((x) => x.task.id).sort(), IDS);
  assert.ok(foundCommit(tree));
  assert.match(JSON.stringify(changeLines(tree, tree.readOps(), "", "cs")), /\(3\)/u);
  assert.deepEqual(handedTasks(tree).map((x) => [x.id, x.what, x.state]), [["T0001", "Křest Vojtěcha Lhotáka", "open"], ["T0004", "Přečíst křest", "open"], ["T0008", "Křest svědka", "open"]]);

  // the brief says what this research is for, and that the finds of one serve the others
  const brief = (await there.ok(["brief", "T8"], cwd)).out;
  assert.match(brief, /3 tasks handed over together \(T0001 T0004 T0008\)/u);
  assert.match(brief, /words of whoever handed it over/u);

  // one after another
  await there.ok(["session", "start", "T4"], cwd);
  assert.deepEqual(handedTasks(open()).map((x) => [x.state, x.begun]), [["open", undefined], ["working", undefined], ["open", undefined]]);
  await there.ok(["session", "close", open().list("session")[0]!.id, "--done", "Přečteno", "--next", "-"], cwd);
  assert.deepEqual(handedTasks(open()).map((x) => x.state), ["open", "done", "open"]);
  assert.deepEqual(runOrder(open()).map((x) => x.task.id).sort(), ["T0001", "T0008"]);
});

test("the whole line opened: every one of its tasks", opts, async (t) => {
  const { there, small } = await two(t, false, (r) => {
    r.T0004 = task(["S0002"], ["B0001"], { what: "Přečíst křest", research: "G0001" });
  }, ["G0001"]);
  const tree = Tree.open(small, there.env);
  assert.ok(handedIds(tree).length > 1);
  assert.deepEqual(tree.list("task").map((x) => x.id).sort(), [...handedIds(tree)].sort());
});

test("a list of tasks not as strom writes it: refused, nothing on the disk", opts, async (t) => {
  const { w } = await world();
  t.after(() => w.cleanup());
  const file = path.join(w.dir, "tři.zip");
  await w.ok(["task", "hand", ...IDS, "--to", "Karel Ukázkový", "--yes", "--out", file], tty);
  const there = new World();
  t.after(() => there.cleanup());
  await there.withTree("Zkušební rodina");
  const trees = path.dirname(there.treeDir("x"));
  const before = fs.readdirSync(trees).sort();
  type Row = { id: string; title: string };
  const list = (p: Parts) => p.manifest.tasks as unknown as Row[];
  const cases: [string, string, (p: Parts) => void][] = [
    ["another word", "taskpack.newer", (p) => void (p.manifest.needs = ["tasks", "zcela-nové"])],
    ["the word without the list", "taskpack.bad", (p) => void delete p.manifest.tasks],
    ["the list without the word", "taskpack.bad", (p) => void (p.manifest.needs = [])],
    ["no list at all", "taskpack.bad", (p) => void (p.manifest.tasks = "T0001")],
    ["one task as several", "taskpack.bad", (p) => { p.manifest.tasks = list(p).slice(0, 1); p.records = p.records.filter((r) => r.type !== "task" || r.id === "T0001"); }],
    ["a task twice", "taskpack.bad", (p) => void list(p).push({ ...list(p)[1]! })],
    ["another first", "taskpack.bad", (p) => void list(p).reverse()],
    ["a task that is not in it", "taskpack.bad", (p) => void list(p).push({ id: "T0002", title: "Navíc" })],
    ["a task in it that is not named", "taskpack.bad", (p) => void list(p).pop()],
    ["a title that is none", "taskpack.bad", (p) => void ((list(p)[1] as unknown as { title: number }).title = 4)],
    ["a number that is none", "taskpack.bad", (p) => void (list(p)[1]!.id = "../T0004")],
    ["more than a file holds", "taskpack.over", (p) => void list(p).push(...Array.from({ length: 198 }, (_, i) => ({ id: `T${1000 + i}`, title: "Navíc" })))],
  ];
  for (const [name, code, change] of cases) {
    const bad = changed(path.join(w.dir, `${cases.findIndex((c) => c[0] === name)}.zip`), file, change);
    assert.throws(() => readTaskPack(bad), (e: { code?: string }) => e.code === code, name);
  }
  const r = await there.run(["unpack", path.join(w.dir, "7.zip")], { answers: ["a"] });
  assert.notEqual(r.code, 0);
  assert.deepEqual(fs.readdirSync(trees).sort(), before);

  // its titles are somebody else's words: one clean line, and a folder every system takes
  const long = readTaskPack(changed(path.join(w.dir, "long.zip"), file, (p) => {
    p.manifest.title = `Křest\u001b[31m\n${"č".repeat(400)}`;
    list(p)[1]!.title = "Druhý\u001b[2J\nřádek";
  }));
  assert.ok(foundName(long.manifest).length <= 48 && !/[\u0000-\u001f]/u.test(foundName(long.manifest)));
  const said = await there.run(["unpack", path.join(w.dir, "long.zip")], { answers: ["n"] });
  assert.doesNotMatch(said.out, /\u001b\[2J/u);
  assert.match(said.out, /T0004 Druhý/u);
  assert.deepEqual(fs.readdirSync(trees).sort(), before);
});
