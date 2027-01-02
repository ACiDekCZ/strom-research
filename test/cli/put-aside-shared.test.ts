// One look for all that waits for the same (1.1.2027, core/putaside.ts): an archive that does not answer is tried by one
// task for all of its tasks, as a missing browser is looked for, and every task back once it answers; every try gone, one
// question for the archive. What stops a task may change — its tries are not begun anew with each. And every task that
// waits so is to be seen: GET /queue (parked, with later), strom task list. Synthetic, no network, a clock moved on.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, notBusy, type World } from "../helpers.ts";
import type { Tree } from "../../src/core/tree.ts";
import { settlePutOff } from "../../src/core/putaside.ts";
import { idleParkReason } from "../../src/core/idlesessions.ts";
import { nextAgain } from "../../src/commands/tasks.ts";
import type { Session, Task } from "../../src/core/model.ts";
import { lab as saveLab, runner } from "./save-postponed.helpers.ts";
import { ask } from "./handover-app.helpers.ts";
import { AGENT, H, OPEN, fetched, lab, opens, opts } from "./put-aside.helpers.ts";

const unix = { skip: !hasGit || process.platform === "win32" };
const SILENT = { down: "error", stopped: `${OPEN} answered 503 3 times — the server has trouble; try later` };

/** `n` tasks more like this one. */
function more(tree: () => Tree, like: string, n: number): string[] {
  const t = tree();
  const ids = Array.from({ length: n }, (_, i) => `T${String(100 + i).padStart(4, "0")}`);
  t.atomically(() => {
    for (const id of ids) t.put({ ...t.get<Task>(like)!, id, what: `Křest ${id}` } as Task, { op: "task.add", targets: [id], summary: id });
    t.commit("tasks");
  });
  return ids;
}

/** What the limiter keeps of a host. */
function limiter(w: World, host: string, state: Record<string, unknown>): void {
  const dir = path.join(w.home, "shared", "net");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${host}.json`), JSON.stringify({ recent: [], ...state }));
}

const states = (tree: () => Tree, ids: string[]) => {
  const n: Record<string, number> = {};
  for (const id of ids) ((s) => (n[s] = (n[s] ?? 0) + 1))(tree().get<Task>(id)!.state);
  return n;
};

test("21 tasks of an archive that does not answer: a few sessions till the one question, one a day after it; the archive answers and every one of them is back", unix, async () => {
  await lab({ browser: true }, async ({ w, tree, later, asked, queue }) => {
    for (const id of ["T1", "T2", "T3"]) await w.ok(["task", "drop", id, "--reason", "x"]);
    const ids = ["T0004", ...more(tree, "T0004", 20)];
    runner(w, fetched(SILENT));
    const run = async () => {
      const had = tree().list<Session>("session").length;
      const r = await w.run(["run", "--agent", "script", "--max", "30", "--json"]);
      return [tree().list<Session>("session").length - had, r.out] as const;
    };
    const first = await run();
    assert.equal(first[0], 2, first[1]);
    assert.deepEqual(queue(), []);
    assert.deepEqual(asked(), []);
    for (const ms of [H, 6 * H]) {
      later(ms + 60_000);
      assert.equal(queue().length, 21);
      assert.equal((await run())[0], 1);
      assert.deepEqual([queue(), asked()], [[], []]);
    }
    later(24 * H + 60_000);
    assert.equal((await run())[0], 1);
    assert.equal(asked().length, 1, asked().join());
    assert.deepEqual(states(tree, ids).waiting, 1);
    const asks = tree().list<Task>("task").find((t) => t.state === "waiting")!;
    assert.deepEqual(asks.wait, { kind: "web", url: `https://${OPEN}/kniha/13` });
    // a day later one looks again, no second question
    later(24 * H + 60_000);
    assert.equal((await run())[0], 1);
    assert.equal(asked().length, 1);
    assert.deepEqual(queue(), []);
    // it answers again, by the limiter's own record: all of them back, the one that asked too
    limiter(w, OPEN, { okAt: Date.now() + 1000, tracked: Date.now() });
    assert.ok(settlePutOff(tree()).length >= 2);
    assert.equal(queue().length, 21);
    assert.deepEqual([states(tree, ids), asked()], [{ open: 21 }, []]);
    assert.ok(ids.every((id) => !tree().get<Task>(id)!.putOff));
  });
});

test("25 tasks only the browser's archive has: put aside one, every one of them seen — GET /queue and strom task list, also once the time came and before the next try; woken by the person, all of them back", opts, async () => {
  await lab({ browser: true }, async ({ w, tree, task, later, asked, queue }) => {
    const ids = ["T0001", "T0002", "T0003", ...more(tree, "T0001", 22)];
    await w.ok(["task", "wait", "T1", "--browser", "none"], { env: AGENT });
    assert.deepEqual(queue(), ["T0004"]);
    type Page = { total: number; items: { id: string; state: string; later?: { at: string; tries: number; since: string; says: string } }[] };
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const page = async (state: string) => (await notBusy(() => ask("GET", `${url}/queue?state=${state}&count=100`))).json as unknown as Page;
    try {
      const parked = await page("parked");
      assert.deepEqual(parked.items.map((x) => x.id).sort(), ids);
      for (const x of parked.items) assert.deepEqual([x.state, x.later!.at, x.later!.tries, x.later!.says], ["parked", task("T0001").putOff!.until, 1, task("T0001").parkedReason]);
      const s = (await notBusy(() => ask("GET", `${url}/status`))).json as unknown as { waiting: unknown[]; queueCounts: { next: number; parked: number } };
      assert.deepEqual([s.waiting, s.queueCounts.next, s.queueCounts.parked], [[], 1, 25]);
      const list = await w.ok(["task", "list"], { env: AGENT });
      assert.match(list.out, /^25 more wait for the next try, \d{4}-\d\d-\d\d \d\d:\d\d \(T0001, .* \+17\): no browser of the agent's is connected — .*; nothing for the user$/mu);
      const data = (await w.ok(["task", "list", "--json"], { env: AGENT })).json as unknown as { aside: { why: string; count: number; tasks: string[] }[] };
      assert.deepEqual(data.aside.map((x) => [x.why, x.count, x.tasks.length]), [["browser", 25, 25]]);
    } finally {
      await w.ok(["live", "stop"]);
    }
    later(H + 60_000);
    assert.equal(queue().length, 26, "its time came: in the queue, one of them looks");
    await w.ok(["task", "wait", "T2", "--browser", "none"], { env: AGENT });
    // T1's own time is over, the next look is T2's: seen still
    const again = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const q = (await notBusy(() => ask("GET", `${again}/queue?state=parked&count=100`))).json as unknown as Page;
      assert.deepEqual(q.items.map((x) => x.id).sort(), ids);
      assert.equal(nextAgain(tree(), {}), Date.parse(task("T0002").putOff!.until));
      // T3 is open in the records, held beside it: the person returns it, and what holds it is looked at anew
      const r = await notBusy(() => ask("POST", `${again}/queue/T0003`, JSON.stringify({ do: "wake" })));
      assert.equal(r.status, 200, JSON.stringify(r.json));
    } finally {
      await w.ok(["live", "stop"]);
    }
    assert.equal(queue().length, 26);
    assert.ok(ids.every((id) => !task(id).putOff && !task(id).tried));
    assert.deepEqual(asked(), []);
  });
});

test("what stops a task changes — one archive, another, no browser: its tries go on, the person asked after the fourth; a session that recorded something begins them anew", opts, async () => {
  await lab({ browser: true }, async ({ w, task, later, asked, queue }) => {
    const down = (host: string) => w.ok(["task", "park", "T4", "--down", `https://${host}/hledat`, "--reason", "křty Lhoty 1784–1820"], { env: AGENT });
    const none = () => w.ok(["task", "wait", "T4", "--browser", "none"], { env: AGENT });
    const other = "archiv.druhy-lhota.example";
    await down(OPEN);
    later(H + 60_000);
    assert.match((await down(other)).out, /tries so far: 2/);
    assert.ok(Math.abs(Date.parse(task("T0004").putOff!.until) - Date.now() - 6 * H) < 60_000, "the second try's time, not the first's");
    later(6 * H + 60_000);
    assert.match((await none()).out, /tries so far: 3/);
    assert.deepEqual(asked(), []);
    later(24 * H + 60_000);
    assert.ok(queue().includes("T0004"));
    assert.match((await down(OPEN)).out, /did not answer in 4 tries: the user looks there now/);
    assert.deepEqual([task("T0004").state, asked().length], ["waiting", 1]);
    // returned by the person: from the first
    await w.ok(["task", "wake", "T4"], { env: {} });
    assert.deepEqual([task("T0004").state, task("T0004").tried, task("T0004").putOff], ["open", undefined, undefined]);
    await down(other);
    later(H + 60_000);
    await w.ok(["session", "start", "T4"], { env: AGENT });
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"], { env: AGENT });
    await w.ok(["session", "close", "--continue", "--summary", "Marie", "--next", "dál"], { env: AGENT });
    assert.equal(task("T0004").tried, undefined);
    assert.match((await down(OPEN)).out, /tries so far: 1/);
  });
});

test("an archive that refused is not down: nothing put aside, the right command said — and it goes", opts, async () => {
  await lab({ browser: true }, async ({ w, task }) => {
    limiter(w, OPEN, { refusedKind: "first", blockedUntil: Date.now() + 24 * H, reason: "it refused us (HTTP 403)" });
    const r = await w.run(["task", "park", "T4", "--down", `https://${OPEN}/hledat`, "--reason", "křty Lhoty"], { env: AGENT });
    assert.notEqual(r.code, 0);
    assert.match(r.err, /katalog\.lhota\.example is not down: it refused/);
    assert.match(r.err, /strom task wait T0004 --on "…" --kind web --url https:\/\/katalog\.lhota\.example\/hledat/);
    assert.equal(task("T0004").state, "open");
    await w.ok(["task", "wait", "T4", "--on", "křty Lhoty 1784–1820", "--kind", "web", "--url", `https://${OPEN}/hledat`], { env: AGENT });
    assert.equal(task("T0004").state, "waiting");
  });
});

test("an archive that answered a session through the agent's browser: its other tasks are back too, never those of another one", opts, async () => {
  await lab({ browser: true }, async ({ w, tree, task, later }) => {
    const [a, b] = more(tree, "T0004", 2) as [string, string];
    const down = (id: string, host: string) => w.ok(["task", "park", id, "--down", `https://${host}/hledat`, "--reason", "křty"], { env: AGENT });
    await down("T4", OPEN);
    await down(a, OPEN);
    await down(b, "archiv.druhy-lhota.example");
    later(H + 60_000);
    await w.ok(["session", "start", "T4"], { env: AGENT });
    await opens(w, `https://${OPEN}/hledat`);
    await w.ok(["person", "add", "Marie /Lhotáková/", "--sex", "F"], { env: AGENT });
    await w.ok(["session", "close", "--continue", "--summary", "Marie", "--next", "dál"], { env: AGENT });
    assert.deepEqual([task("T0004").putOff, task(a).state, task(a).putOff, task(b).putOff?.host], [undefined, "open", undefined, "archiv.druhy-lhota.example"]);
  });
});

test("what an older strom put aside for good once every try was gone: looked at once more, then the one question; what the person decided stays; settled twice, nothing changes", opts, async () => {
  await lab({ browser: true }, async ({ w, tree, task, asked }) => {
    const [a] = more(tree, "T0004", 1) as [string];
    const t = tree();
    const since = new Date(Date.now() - 40 * H).toISOString();
    const putOff = { why: "archive" as const, until: new Date(Date.now() - H).toISOString(), since, tries: 4, host: OPEN };
    t.atomically(() => {
      for (const id of ["T0004", a]) t.put({ ...t.get<Task>(id)!, state: "parked", parkedReason: idleParkReason(2, id), putOff } as Task, { op: "task.park", targets: [id], summary: "x" });
      t.put({ ...t.get<Task>("T0001")!, state: "parked", parkedReason: "až na jaře" } as Task, { op: "task.park", targets: ["T0001"], summary: "x" });
      t.commit("as an older strom left it");
    });
    assert.deepEqual(settlePutOff(tree()).sort(), ["T0004", a].sort());
    assert.deepEqual(settlePutOff(tree()), []);
    assert.deepEqual([task("T0004").state, task("T0004").putOff, task("T0001").parkedReason, task("T0001").parkedUntil], ["parked", putOff, "až na jaře", undefined]);
    assert.deepEqual(asked(), []);
    const r = await w.ok(["task", "park", a, "--down", `https://${OPEN}/hledat`, "--reason", "křty Lhoty"], { env: AGENT });
    assert.match(r.out, /did not answer in 5 tries/);
    assert.equal(asked().length, 1);
  });
});

test("an image not saved after the browser was not there twice: the third of the task's tries, not the first", opts, async () => {
  await saveLab(async ({ w, task, later, tries }) => {
    const none = () => w.ok(["task", "wait", "T1", "--browser", "none"], { env: AGENT });
    await none();
    const since = task().tried!.since;
    later(H + 60_000);
    await none();
    assert.equal(task().tried!.tries, 2);
    later(6 * H + 60_000);
    // (the first time it did not come is tried once more at once)
    for (let i = 0; i < 2 && !task().postponed?.tries; i++) await tries();
    assert.deepEqual([task().state, task().tried!.since], ["parked", since]);
    assert.ok(task().tried!.tries >= 3, String(task().tried!.tries));
    assert.ok(Date.parse(task().postponed!.until!) - Date.now() > 20 * H, "a day, not an hour");
    later(24 * H + 60_000);
    await none();
    assert.equal(task().state, "waiting", "every try gone: the person's");
  });
});
