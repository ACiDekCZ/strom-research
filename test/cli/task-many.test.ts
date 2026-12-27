// Several tasks handed over as one file (spec 201 U7, core/handmany.ts, commands/taskhand.ts): what they share once,
// who is living protected over all of them, one that cannot go says why, all of them handed over or none, taken back
// one by one or all; one task alone is written as before. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, type World } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { waitingLines } from "../../src/commands/tasks.ts";
import { Tree } from "../../src/core/tree.ts";
import type { AnyRecord, Task } from "../../src/core/model.ts";
import { eachAlone, lineTasks, whyNotHanded } from "../../src/core/handmany.ts";
import { handedGroups, handTasks, HAND_TASKS_MAX, isHanded, takeTasksBack } from "../../src/core/handover.ts";
import { changeLines } from "../../src/core/changelog.ts";
import { cutTask, cutTasks } from "../../src/core/taskcut.ts";
import { packTask, manifestOf } from "../../src/core/taskpack.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { AT, event, person, task, world, type Raw } from "./task-cut.helpers.ts";

const opts = { skip: !hasGit };
const TO = "Žofie Lhotáková";
const tty = { tty: true };
const AGENT = { AI_AGENT: "1", STROM_WORKER: "agent-a" };
const open = (w: World): Tree => Tree.open(w.cwd, w.env);
const taskOf = (w: World, id: string): Task => open(w).get<Task>(id)!;
const inZip = (file: string, name: string): string => readEntry(file, readZip(file).find((e) => e.name === name)!).toString("utf8");
const manifest = (file: string) => JSON.parse(inZip(file, "strom-task.json"));
const records = (file: string): AnyRecord[] => JSON.parse(inZip(file, "records.json"));
const stateOf = (w: World, ids: string[]) => ids.map((id) => ((t) => [t.state, isHanded(t)])(taskOf(w, id)));

test("three tasks in one file: people, sources and images once; each with its own title and hand-over; one operation", opts, async () => {
  const { w, shared } = await world();
  const file = path.join(w.dir, "více.zip");
  const logs = open(w).commit === undefined ? 0 : fs.readdirSync(path.join(w.cwd, "data", "ops"), { recursive: true }).length;
  const r = await w.ok(["task", "hand", "T1", "T4", "T8", "--to", TO, "--yes", "--out", file], tty);
  assert.match(r.out, /\(3\): T0001, T0004, T0008/u);
  assert.match(r.out, /strom task hand T0001 --back --all/u);
  const m = manifest(file);
  assert.deepEqual([m.format, m.minFormat, m.needs, m.task, m.title], [1, 1, ["tasks"], "T0001", "Křest Vojtěcha Lhotáka"]);
  assert.deepEqual(m.tasks, [{ id: "T0001", title: "Křest Vojtěcha Lhotáka" }, { id: "T0004", title: "Přečíst křest" }, { id: "T0008", title: "Křest svědka" }]);
  const all = records(file);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  assert.equal(new Set(m.media.map((f: { id: string }) => f.id)).size, m.media.length);
  // everything each of them would have alone is in it
  const tree = open(w);
  for (const id of ["T0001", "T0004", "T0008"]) for (const x of cutTask(takenBack(tree, id), id, { audience: "other", shared }).records) assert.ok(all.some((y) => y.id === x.id) || x.type === "research", `${id}: ${x.id}`);
  assert.match(inZip(file, "README.txt"), /- T0001 Křest Vojtěcha Lhotáka\r?\n- T0004 Přečíst křest\r?\n- T0008 Křest svědka/u);
  const [lead, second, third] = ["T0001", "T0004", "T0008"].map((id) => taskOf(w, id).handovers![0]!);
  assert.deepEqual([lead!.tasks, lead!.lead, second!.lead, third!.lead], [["T0001", "T0004", "T0008"], undefined, "T0001", "T0001"]);
  assert.equal(new Set([lead!.id, second!.id, third!.id]).size, 1);
  assert.deepEqual([second!.whatOut, second!.token, second!.sent, second!.files], ["Přečíst křest", undefined, undefined, undefined]);
  assert.deepEqual(stateOf(w, ["T0001", "T0004", "T0008"]), [["waiting", true], ["waiting", true], ["waiting", true]]);
  assert.deepEqual(handedGroups(open(w)).get(lead!.id), { tasks: 3, returned: 0 });
  assert.equal(fs.readdirSync(path.join(w.cwd, "data", "ops"), { recursive: true }).length, logs + 1);
  const check = await w.run(["check"], tty);
  assert.equal(check.code, 0, check.out + check.err);
  w.cleanup();
});

/** The tree as if the task were not handed over: only read. */
function takenBack(tree: Tree, id: string): Tree {
  const get = tree.get.bind(tree);
  return new Proxy(tree, { get: (t, k) => (k === "get" ? (x: string) => (x === id ? { ...get<Task>(x)!, ...get<Task>(x)!.handed?.before, state: get<Task>(x)!.handed?.before?.state ?? get<Task>(x)!.state } : get(x)) : ((v) => (typeof v === "function" ? v.bind(t) : v))(Reflect.get(t, k))) });
}

test("one task is written as before: no word in needs, no list, no lead; several named twice are one", opts, async () => {
  const { w, shared, tree } = await world();
  const p = packTask(tree, ["T0001"], { audience: "other", shared });
  assert.deepEqual(packTask(tree, "T0001", { audience: "other", shared }).records, p.records);
  const m = manifestOf(tree, p, "x");
  assert.deepEqual([m.needs, "tasks" in m], [[], false]);
  const file = path.join(w.dir, "jeden.zip");
  await w.ok(["task", "hand", "T1", "t0001", "--to", TO, "--yes", "--out", file], tty);
  assert.equal("tasks" in manifest(file), false);
  const [h] = taskOf(w, "T0001").handovers!;
  assert.deepEqual([h!.tasks, h!.lead], [undefined, undefined]);
  assert.equal(handedGroups(open(w)).size, 0);
  w.cleanup();
});

test("the living: whoever is hidden for one task is hidden for all, and each task about one of them is named", opts, async () => {
  const { w, tree, shared } = await world((r) => {
    // a living person who is a stranger to one task and a parent in another; a second task about the same one
    r.P0030 = person("Ludmila", "Lhotáková", "F", 1992, undefined, { events: [event("E0001", "BIRT", "1992", "S0002")] });
    r.T0009 = task(["P0010", "P0030"], ["B0001"], { what: "Svatba Jitky Vymyšlené 1990 a Ludmily Lhotákové" });
    r.T0010 = task(["P0001"], ["B0001"], { what: "Proč se Jitka Vymyšlená narodila 1990 jinde", why: "řekla to Ludmila Lhotáková 1992" });
  });
  const cut = cutTasks(tree, ["T0001", "T0007", "T0009", "T0010"], { audience: "other", shared });
  assert.deepEqual([...cut.aboutOf], [["T0007", ["P0010"]], ["T0009", ["P0010", "P0030"]]]);
  assert.deepEqual([...cut.about].sort(), ["P0010", "P0030"]);
  const out = JSON.stringify(cut.records);
  for (const word of ["Jitka", "Jitky", "Vymyšlená", "Vymyšlené", "Ludmil", "1990", "1992"]) {
    // the dead daughter of the same surname goes as she is
    const said = cut.records.filter((r) => JSON.stringify(r).includes(word)).map((r) => r.id);
    assert.deepEqual(said.filter((id) => !["P0013"].includes(id)), [], `${word}: ${out.slice(Math.max(0, out.indexOf(word) - 80), out.indexOf(word) + 80)}`);
  }
  assert.deepEqual(cut.hidden.filter((id) => ["P0010", "P0030"].includes(id)).sort(), ["P0010", "P0030"]);
  // what of each title goes is kept with each task, never its whole title
  for (const t of cut.tasks) assert.doesNotMatch(t.what, /Jitk|Ludmil|1990/u);
  const said = await w.run(["task", "hand", "T1", "T7", "T9", "--to", TO, "--yes"], tty);
  assert.notEqual(said.code, 0);
  assert.match(said.err, /T0007 \(P0010\), T0009 \(P0010, P0030\)/u);
  const j = (await w.run(["task", "hand", "T1", "T7", "T9", "--to", TO, "--yes", "--json"], tty)).json;
  assert.deepEqual([j.code, j.details.tasks], ["task.hand-living", ["T0007", "T0009"]]);
  assert.deepEqual(stateOf(w, ["T0001", "T0007"]), [["open", false], ["open", false]]);
  const file = path.join(w.dir, "žijící.zip");
  await w.ok(["task", "hand", "T1", "T7", "T9", "T10", "--to", TO, "--yes", "--about-living", "--out", file], tty);
  for (const name of ["strom-task.json", "README.txt", "records.json"]) assert.doesNotMatch(inZip(file, name), /Jitk|Ludmil|1992/u);
  assert.doesNotMatch(JSON.stringify(["T0001", "T0007", "T0009", "T0010"].map((id) => taskOf(w, id).handovers)), /Jitk|Ludmil|1990/u);
  w.cleanup();
});

test("one that cannot go says why, the others go without it; none of them can: refused; an agent never", opts, async () => {
  const { w } = await world((r) => {
    r.T0009 = task(["P0001"], ["B0001"], { what: "Hotovo", state: "done" });
    r.T0010 = task(["P0001"], ["B0001"], { what: "Rozhodnout", state: "waiting", waitingOn: "rozhodnutí", wait: { kind: "other", human: true } });
  });
  assert.equal((await w.run(["task", "hand", "T1", "T4", "--to", TO], { env: AGENT })).code, 4);
  await w.ok(["session", "start", "T8"], { env: AGENT });
  const j = (await w.ok(["task", "hand", "T1", "T5", "T9", "T4", "T8", "T10", "--to", TO, "--json"], tty)).json.preview;
  assert.deepEqual(j.tasks.map((t: { id: string }) => t.id), ["T0001", "T0004"]);
  assert.deepEqual(j.refused.map((r: { task: string; code: string }) => [r.task, r.code]), [["T0005", "task.hand-nothing"], ["T0009", "task.hand-state.over"], ["T0008", "task.held"], ["T0010", "task.hand-state.person"]]);
  assert.equal(j.command, `strom task hand T0001 T0004 --to "${TO}" --yes`);
  const said = await w.ok(["task", "hand", "T1", "T5", "T4", "--to", TO], tty);
  assert.match(said.out, /předat nejdou: 1\n {2}úkol T0005 neuvádí osobu/u);
  const none = await w.run(["task", "hand", "T5", "T9", "--to", TO, "--json"], tty);
  assert.deepEqual([none.json.code, none.json.details.refused.map((r: { task: string }) => r.task)], ["task.hand-none", ["T0005", "T0009"]]);
  const file = path.join(w.dir, "x.zip");
  await w.ok(["task", "hand", "T1", "T5", "T4", "--to", TO, "--yes", "--out", file], tty);
  assert.deepEqual(manifest(file).tasks.map((t: { id: string }) => t.id), ["T0001", "T0004"]);
  assert.deepEqual(stateOf(w, ["T0005"]), [["open", false]]);
  w.cleanup();
});

test("a record that cannot go as it is keeps only the tasks that need it here", opts, async () => {
  const { w } = await world((r) => {
    // without the name of somebody living its title is longer than one may be
    r.P0030 = person("Ida", "Ro", "F", 1992);
    r.S0002!.title = `Ida Ro ${"x".repeat(293)}`;
  });
  const j = (await w.ok(["task", "hand", "T3", "T4", "--to", TO, "--json"], tty)).json.preview;
  assert.deepEqual([j.task, j.refused.map((r: { task: string; code: string }) => [r.task, r.code])], ["T0003", [["T0004", "task.hand-record"]]]);
  assert.equal((await w.run(["task", "hand", "T4", "--to", TO, "--json"], tty)).json.code, "task.hand-record");
  w.cleanup();
});

test("a whole line: every task of it still ahead; more than a file holds is refused; how big each is alone", opts, async () => {
  const { w, tree, shared } = await world((r) => {
    r.T0009 = task(["P0001"], ["B0001"], { what: "Hotovo", state: "done", research: "G0001" });
    r.T0010 = task(["P0002"], ["B0001"], { what: "Křest Matěje", research: "G0001" });
    r.T0001!.research = "G0001";
  });
  const line = lineTasks(tree, "G0001");
  assert.ok(line.includes("T0006") && line.includes("T0010") && line.includes("T0001"));
  assert.ok(!line.includes("T0009"));
  const j = (await w.ok(["task", "hand", "G1", "--to", TO, "--json"], tty)).json.preview;
  assert.deepEqual([...j.tasks.map((t: { id: string }) => t.id), ...(j.refused ?? []).map((r: { task: string }) => r.task)].sort(), [...line].sort());
  // one research there for the tasks of the line, of the person it is of here
  const cut = cutTasks(tree, ["T0001", "T0010"], { audience: "other", shared });
  const made = cut.records.filter((r) => r.type === "research");
  assert.deepEqual(made.map((r) => [r.id, r.type === "research" && r.focus, r.type === "research" && r.question]), [["G0001", "P0001", "Křest Vojtěcha Lhotáka · Křest Matěje"]]);
  assert.deepEqual(cut.tasks.map((t) => t.research), ["G0001", "G0001"]);
  const alone = new Map([...eachAlone(tree, ["T0001", "T0004"], { audience: "other", shared })].map(([id, p]) => [id, p.bytes]));
  assert.deepEqual([...alone], ["T0001", "T0004"].map((id) => [id, packTask(tree, id, { audience: "other", shared }).bytes]));
  assert.ok(packTask(tree, ["T0001", "T0004"], { audience: "other", shared }).bytes < alone.get("T0001")! + alone.get("T0004")!);
  assert.equal(whyNotHanded(tree, w.env, ["T0001"], { audience: "other" }).length, 0);
  const many = Array.from({ length: HAND_TASKS_MAX + 1 }, (_, i) => `T${String(i + 100).padStart(4, "0")}`);
  tree.withTreeLock(() => tree.putMany(many.map((id) => ({ id, type: "task", created: AT, updated: AT, ...task(["P0001"], ["B0001"]) }) as unknown as AnyRecord), [], { op: "import", targets: many, summary: "many" }));
  tree.commit("many");
  assert.equal((await w.run(["task", "hand", ...many, "--to", TO, "--json"], tty)).json.code, "task.hand-many");
  assert.equal((await w.run(["task", "hand", "G1", "--to", TO, "--yes", "--json"], tty)).json.code, "task.hand-many");
  w.cleanup();
});

test("taken back one by one, the rest stays handed over, and all of the file at once", opts, async () => {
  const { w } = await world();
  const file = path.join(w.dir, "x.zip");
  await w.ok(["task", "hand", "T1", "T4", "T8", "--to", TO, "--yes", "--out", file], tty);
  const one = await w.ok(["task", "hand", "T4", "--back"], tty);
  assert.match(one.out, /T0004 je zpět[\s\S]*zůstávají předané \(2\): T0001, T0008[\s\S]*strom task hand T0001 --back --all/u);
  assert.deepEqual(stateOf(w, ["T0001", "T0004", "T0008"]), [["waiting", true], ["open", false], ["waiting", true]]);
  assert.equal(handedGroups(open(w)).get(taskOf(w, "T0001").handovers![0]!.id)!.back, 1);
  // the lead back: the file and what it needs stay known
  await w.ok(["task", "hand", "T1", "--back"], tty);
  assert.ok(taskOf(w, "T0001").handovers![0]!.token);
  assert.equal((await w.run(["task", "hand", "T1", "T8", "--back", "--json"], tty)).json.code, "task.not-handed");
  assert.deepEqual(stateOf(w, ["T0008"]), [["waiting", true]]);
  await w.ok(["task", "hand", "T1", "T4", "--own", "notebook", "--yes", "--out", path.join(w.dir, "y.zip")], tty);
  await w.ok(["task", "hand", "T1", "--back", "--all"], tty);
  assert.deepEqual(stateOf(w, ["T0001", "T0004", "T0008"]), [["open", false], ["open", false], ["waiting", true]]);
  await w.ok(["task", "hand", "T8", "--back"], tty);
  const check = await w.run(["check"], tty);
  assert.equal(check.code, 0, check.out + check.err);
  assert.match(changeLines(open(w), open(w).readOps(), "", "cs").map((l) => l.text).join("\n"), /Předáno dál: \(3\) .*Křest Vojtěcha Lhotáka.* · /u);
  w.cleanup();
});

test("cut off in the middle of writing them: all or none — a command that fails puts all back, a process that ended is brought to its end", opts, async () => {
  const files = (t: Tree) => t.list<Task>("task").filter((x) => ["T0001", "T0004", "T0008"].includes(x.id)).map((x) => [x.id, x.state, x.handovers?.filter((h) => !h.back).length ?? 0]);
  const [free, handed] = [["T0001", "T0004", "T0008"].map((id) => [id, "open", 0]), ["T0001", "T0004", "T0008"].map((id) => [id, "waiting", 1])];
  /** The n-th of the tasks cannot be written while `run` runs. */
  const broken = async (n: number, run: () => unknown): Promise<unknown> => {
    const real = fs.renameSync;
    let k = 0;
    fs.renameSync = ((a: string, b: string) => {
      if (/T\d{4}\.json$/u.test(String(b)) && ++k === n) throw Object.assign(new Error("ENOSPC: no space left"), { code: "ENOSPC" });
      return real(a, b);
    }) as typeof fs.renameSync;
    try {
      return await run();
    } finally {
      fs.renameSync = real;
    }
  };
  for (const n of [1, 2, 3]) {
    const { w } = await world();
    const file = path.join(w.dir, "x.zip");
    const got = await broken(n, () => w.run(["task", "hand", "T1", "T4", "T8", "--to", TO, "--yes", "--out", file], tty)) as { code: number };
    assert.notEqual(got.code, 0);
    assert.deepEqual([files(open(w)), fs.existsSync(file)], [free, false]);
    // the same without a command around it to put it back: as a process that was ended
    await broken(n, () => assert.throws(() => handTasks(open(w), [{ id: "T0001" }, { id: "T0004" }, { id: "T0008" }], { to: TO }), /ENOSPC/u));
    open(w).withTreeLock(() => {});
    assert.deepEqual(files(open(w)), handed);
    await broken(n, () => assert.throws(() => takeTasksBack(open(w), ["T0001", "T0004", "T0008"]), /ENOSPC/u));
    open(w).withTreeLock(() => {});
    assert.deepEqual(files(open(w)), free);
    w.cleanup();
  }
});

test("the package that cannot be saved: no file, every task as it was", opts, async () => {
  const { w } = await world();
  const f = path.join(w.cwd, "data");
  const at = (fs.readdirSync(f, { recursive: true }) as string[]).find((n) => n.endsWith("P0020.json"))!;
  const r = JSON.parse(fs.readFileSync(path.join(f, at), "utf8")) as Raw;
  fs.writeFileSync(path.join(f, at), JSON.stringify({ ...r, sex: "?" }));
  const file = path.join(w.dir, "x.zip");
  const got = await w.run(["task", "hand", "T1", "T4", "--to", TO, "--yes", "--out", file], tty);
  assert.notEqual(got.code, 0);
  assert.equal(fs.existsSync(file), false);
  assert.deepEqual(stateOf(w, ["T0001", "T0004"]), [["open", false], ["open", false]]);
  w.cleanup();
});

test("the list of tasks handed over: one file is one entry — how many came back, reminded of since the last result", opts, async () => {
  const clock = fixedClock();
  const { w } = await world();
  Object.assign(w.env, clock.env);
  try {
    await w.ok(["task", "hand", "T1", "T4", "T8", "--to", TO, "--yes", "--out", path.join(w.dir, "h.zip")], tty);
    const tree = () => Tree.open(w.cwd, w.env);
    const patch = (id: string, change: (h: NonNullable<Task["handovers"]>[number], t: Task) => void) => {
      const file = path.join(w.cwd, "data", "tasks", `${id}.json`);
      const t = JSON.parse(fs.readFileSync(file, "utf8")) as Task;
      change(t.handovers![0]!, t);
      fs.writeFileSync(file, `${JSON.stringify(t, null, 2)}\n`);
    };
    const day = 86_400_000;
    const long = new Date(Date.now() - 60 * day).toISOString();
    for (const id of ["T0001", "T0004", "T0008"]) patch(id, (h) => { h.at = long; });
    const list = async () => (await w.ok(["task", "list", "--handed"])).out;
    assert.match(await list(), /^3 tasks in one file → .* · returned 0 of 3 · 60 days without a word\n {2}T0001 handed over\n/u);
    assert.match(waitingLines(tree())!, /T0001 T0004 T0008/u);
    // one of them came back a few days ago: nobody is reminded of the others
    const at = new Date(Date.now() - 3 * day).toISOString();
    patch("T0001", (h, t) => {
      h.results = [{ id: "r-1", seq: 1, at, tasks: ["T0004"] } as never];
      assert.ok(t.handed);
    });
    patch("T0004", (h, t) => {
      h.results = [{ id: "r-1", seq: 1, at } as never];
      delete t.handed;
      t.state = "done";
    });
    const out = await list();
    assert.match(out, /returned 1 of 3 · last result \d{4}-\d\d-\d\d\n {2}T0001 handed over\n {2}T0004 returned in result 1 · done\n {2}T0008 handed over/u);
    assert.doesNotMatch(out, /without a word/u);
    assert.doesNotMatch(waitingLines(tree()) ?? "", /T0008/u);
    const { groups, handed } = (await w.ok(["task", "list", "--handed", "--json"])).json;
    assert.deepEqual(handed.map((a: { id: string }) => a.id), ["T0001", "T0008"]);
    assert.deepEqual([groups.length, groups[0].tasks, groups[0].returned, groups[0].remind], [1, 3, 1, false]);
  } finally {
    clock.stop();
    w.cleanup();
  }
});
