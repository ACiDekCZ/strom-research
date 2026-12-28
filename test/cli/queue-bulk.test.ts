// Many tasks of the queue at once from the Strom app (spec 180 K1/K2): GET /queue with several kinds and lines
// (feature queue.kinds) and only the person's next (own=next, feature queue.ownNext), with the counts the other
// filters leave; POST /queue {do, tasks[]} (feature queue.bulk) as one change — one commit, one line of the history —
// and its was[] put back with one restore; a task the change does not take skipped and said. strom task bulk in the
// terminal the same. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { execFileSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";
import { bulkItems } from "../../src/core/queuebulk.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

const ids = (a: Answer) => (a.body.items as { id: string }[]).map((x) => x.id);
const commits = (w: World, from: string, to: string) => Number(execFileSync("git", ["-C", w.cwd, "rev-list", "--count", `${from}..${to}`], { encoding: "utf8" }).trim());

/** Two lines: Jan's (P1) with four tasks of records and one to enrich, Marie's (P2) with one of each. */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["research", "new", "Předci Jana", "--new-person", "Jan /Lhoták/", "--sex", "M"]);
    await w.ok(["person", "add", "Marie /Lhotová/", "--sex", "F"]); // P2
    await w.ok(["research", "new", "Předci Marie", "--person", "P2"]);
    await w.ok(["task", "add", "Křest Jana", "--level", "locate", "--where", "katalog archivu Lhota", "--why", "rodiče", "--done-when", "zápis", "--about", "P1"]);
    const tree = Tree.open(w.cwd, w.env);
    const { research: _none, ...plain } = tree.get<Task>("T0001")!;
    tree.withTreeLock(() => {
      const made: Task[] = [];
      const add = (what: string, about: string, level: Task["level"]) => made.push({ ...plain, id: tree.allocate("T"), what, subject: [about], level });
      add("Oddavky Jana", "P0001", "locate");
      add("Úmrtí Jana", "P0001", "locate");
      add("Křest otce Jana", "P0001", "locate");
      add("Povolání Jana", "P0001", "enrich");
      add("Křest Marie", "P0002", "locate");
      add("Domek Marie", "P0002", "enrich");
      tree.putMany(made, [], { op: "task.add", targets: made.map((t) => t.id), summary: `${made.length} tasks` });
    });
    tree.commit("tasks");
  });
  return w;
}

test("bulkItems: IDs as typed, each once in the order given; a turn only with restore; none, too many and a bad one refused", () => {
  assert.deepEqual(bulkItems("next", ["T4", " t0002 ", "7", "T0004", ""]), [{ id: "T0004" }, { id: "T0002" }, { id: "T0007" }]);
  const at = "2026-12-01T10:00:00.000Z";
  assert.deepEqual(bulkItems("restore", [`T3=next@${at}`, "T5"], Date.parse("2026-12-11T12:00:00Z")), [{ id: "T0003", turn: { do: "next", at } }, { id: "T0005" }]);
  // a state as it was (a change of state's was, JSON): its date, reason (NFD in, NFC kept), who gave it up
  assert.deepEqual(bulkItems("restore", ['{"task":"T2","state":"parked","until":"2031-05-01","reason":"čeká"}', '{"task":"T6","state":"dropped","by":"person"}', '{"task":"T7","state":"open","own":"last","at":"2026-12-01T10:00:00Z"}'], Date.parse("2026-12-11T12:00:00Z")), [
    { id: "T0002", back: { state: "parked", until: "2031-05-01", reason: "čeká" } },
    { id: "T0006", back: { state: "dropped", by: "person" } },
    { id: "T0007", turn: { do: "last", at }, back: { state: "open" } },
  ]);
  for (const [how, words] of [["next", ['{"task":"T2","state":"open"}']], ["restore", ['{"task":"T2","state":"waiting"}']], ["restore", ["{not json"]], ["next", []], ["next", ["Ž1"]], ["next", [`T3=next@${at}`]], ["restore", ["T3=sideways@2026-12-01T10:00:00Z"]], ["park", Array.from({ length: 501 }, (_, i) => `T${i + 1}`)]] as const)
    assert.ok("bad" in (bulkItems(how, [...words]) as object), `${how} ${words.slice(0, 2).join(" ")}`);
});

test("bridge: GET /queue kind= and research= several at once, own=next, counts at the other filters; features queue.kinds, queue.ownNext, queue.bulk", opts, async () => {
  const w = await world();
  try {
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const s = (await request(`${url}/status?app=3.30.0`)).body;
    for (const f of ["queue.kinds", "queue.ownNext", "queue.bulk"]) assert.ok(s.features.includes(f), f);

    const all = await request(`${url}/queue?kind=records,enrich`);
    assert.equal(all.status, 200, JSON.stringify(all.body));
    assert.equal(all.body.total, 7);
    assert.deepEqual(all.body.counts, { kind: { records: 5, enrich: 2 }, research: { G0001: 5, G0002: 2 } });
    const enrich = await request(`${url}/queue?kind=enrich`);
    assert.deepEqual(ids(enrich).sort(), ["T0005", "T0007"]);
    assert.deepEqual(enrich.body.counts.kind, { records: 5, enrich: 2 }, "a kind chosen leaves the counts of the kinds as they are");
    assert.deepEqual(enrich.body.counts.research, { G0001: 1, G0002: 1 }, "the lines counted at the kind chosen");
    const marie = await request(`${url}/queue?research=G2&kind=enrich,records`);
    assert.deepEqual(ids(marie).sort(), ["T0006", "T0007"]);
    assert.deepEqual(marie.body.counts.kind, { records: 1, enrich: 1 }, "the kinds counted at the line chosen");
    assert.equal((await request(`${url}/queue?research=G0001,G0002,G1`)).body.total, 7);
    assert.equal((await request(`${url}/queue?own=next`)).body.total, 0, "nothing put next yet");
    for (const bad of ["kind=records,", "kind=records,sideways", "research=G1,X2", "own=last"]) assert.equal((await request(`${url}/queue?${bad}`)).status, 400, bad);
  } finally {
    await w.run(["live", "stop"]);
  }
});

test("bridge: POST /queue {do, tasks[]} — next in the order given, one commit and one line of the history; restore with was[]; park, drop, wake with skips said", opts, async () => {
  const w = await world();
  try {
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const first = ids(await request(`${url}/queue`));

    // next: the first given first, all before the rest; one commit
    const next = await request(`${url}/queue`, "POST", { do: "next", tasks: ["T4", "T2", "T6"] });
    assert.equal(next.status, 200, JSON.stringify(next.body));
    assert.deepEqual(next.body.done.map((d: { task: string }) => d.task), ["T0004", "T0002", "T0006"]);
    assert.deepEqual(next.body.done.map((d: { was: unknown }) => d.was), [{}, {}, {}]);
    assert.deepEqual(next.body.skipped, []);
    assert.equal(commits(w, next.body.parent, next.body.head), 1, "one commit");
    assert.deepEqual(ids(await request(`${url}/queue`)).slice(0, 3), ["T0004", "T0002", "T0006"]);
    assert.deepEqual(ids(await request(`${url}/queue?own=next`)), ["T0004", "T0002", "T0006"]);
    const log = (await request(`${url}/log`)).body.entries as { head: string; text: string[] }[];
    assert.deepEqual(log.find((e) => e.head === next.body.head)?.text, ["3 úkoly jako další"]);

    // next again, others: before those put next before, in their order
    const again = await request(`${url}/queue`, "POST", { do: "next", tasks: ["T1", "T7"] });
    assert.equal(again.status, 200, JSON.stringify(again.body));
    assert.deepEqual(ids(await request(`${url}/queue?own=next`)), ["T0001", "T0007", "T0004", "T0002", "T0006"]);

    // restore: was[] given back, in one change — the queue as before
    const undo = await request(`${url}/queue`, "POST", { do: "restore", was: again.body.done.map((d: { task: string; was: object }) => ({ task: d.task, ...d.was })) });
    assert.equal(undo.status, 200, JSON.stringify(undo.body));
    const undo2 = await request(`${url}/queue`, "POST", { do: "restore", was: next.body.done.map((d: { task: string; was: object }) => ({ task: d.task, ...d.was })) });
    assert.equal(undo2.status, 200, JSON.stringify(undo2.body));
    assert.deepEqual(ids(await request(`${url}/queue`)), first, "the queue's order as before");

    // park: a task at work and one parked already skipped, the rest put aside — the reason said in the research's language
    await w.ok(["task", "start", "T3"]);
    await w.ok(["task", "park", "T5", "--reason", "později"]);
    const park = await request(`${url}/queue`, "POST", { do: "park", tasks: ["T1", "T3", "T5", "T99", "T2"], until: "2031-05-01" });
    assert.equal(park.status, 200, JSON.stringify(park.body));
    assert.deepEqual(park.body.done.map((d: { task: string; state: string; was: unknown }) => [d.task, d.state, d.was]), [["T0001", "parked", { state: "open" }], ["T0002", "parked", { state: "open" }]]);
    assert.deepEqual(park.body.skipped, [{ task: "T0003", code: "queue.doing", state: "doing" }, { task: "T0005", code: "queue.state", state: "parked" }, { task: "T0099", code: "queue.none" }]);
    const t1 = Tree.open(w.cwd, w.env).get<Task>("T0001")!;
    assert.deepEqual([t1.state, t1.parkedUntil, t1.parkedReason], ["parked", "2031-05-01", "odloženo v aplikaci Strom"]);
    const parkLog = (await request(`${url}/log`)).body.entries as { head: string; text: string[] }[];
    assert.deepEqual(parkLog.find((e) => e.head === park.body.head)?.text, ["Odloženo: 2 úkoly"]);

    // drop (open, parked) the person's, and wake brings them back
    const drop = await request(`${url}/queue`, "POST", { do: "drop", tasks: ["T1", "T6"], reason: "kniha zničena" });
    assert.equal(drop.status, 200, JSON.stringify(drop.body));
    const t6 = Tree.open(w.cwd, w.env).get<Task>("T0006")!;
    assert.deepEqual([t6.state, t6.droppedBy], ["dropped", "person"]);
    const wake = await request(`${url}/queue`, "POST", { do: "wake", tasks: ["T1", "T2", "T6", "T7"] });
    assert.equal(wake.status, 200, JSON.stringify(wake.body));
    assert.deepEqual(wake.body.done.map((d: { task: string }) => d.task), ["T0001", "T0002", "T0006"]);
    assert.deepEqual(wake.body.skipped, [{ task: "T0007", code: "queue.state", state: "open" }]);
    const t1b = Tree.open(w.cwd, w.env).get<Task>("T0001")!;
    assert.deepEqual([t1b.state, t1b.parkedUntil, t1b.droppedBy], ["open", undefined, undefined]);

    // nothing taken: nothing written
    const none = await request(`${url}/queue`, "POST", { do: "next", tasks: ["T3"] });
    assert.equal(none.status, 200, JSON.stringify(none.body));
    assert.deepEqual([none.body.done, none.body.skipped], [[], [{ task: "T0003", code: "queue.doing", state: "doing" }]]);
    assert.equal(none.body.head, none.body.parent);

    // a body not known: 400 queue.body, nothing written
    for (const body of [{ do: "next" }, { do: "next", tasks: [] }, { do: "sideways", tasks: ["T1"] }, { do: "next", tasks: ["T1"], reason: "x" }, { do: "park", tasks: ["T1"], until: "zítra" }, { do: "restore", was: [{ task: "T1", own: "next" }] }, { do: "next", tasks: Array.from({ length: 501 }, (_, i) => `T${i + 1}`) }]) {
      const r = await request(`${url}/queue`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "queue.body"], JSON.stringify(body).slice(0, 80));
    }
  } finally {
    await w.run(["live", "stop"]);
  }
});

test("strom task bulk in the terminal: the same change, --tasks-from a list; park needs --reason; --json done and skipped", opts, async () => {
  const w = await world();
  try {
    const r = await w.ok(["task", "bulk", "last", "T1", "T2", "--json"]);
    assert.deepEqual((r.json as { done: { task: string }[] }).done.map((d) => d.task), ["T0001", "T0002"]);
    const ops = Tree.open(w.cwd, w.env).readOps().filter((o) => o.op === "task.order");
    assert.equal(ops.length, 1, "one operation");
    assert.deepEqual(ops[0]!.targets, ["T0001", "T0002"]);
    const no = await w.run(["task", "bulk", "park", "T3"]);
    assert.notEqual(no.code, 0);
    const list = `${w.dir}/vyber.txt`;
    (await import("node:fs")).writeFileSync(list, "T3\nT4\n\nT3\n", "utf8");
    const p = await w.ok(["task", "bulk", "park", "--tasks-from", list, "--reason", "později", "--json"]);
    assert.deepEqual((p.json as { done: { task: string }[] }).done.map((d) => d.task), ["T0003", "T0004"]);
  } finally {
    await w.run(["live", "stop"]);
  }
});

test("restore of a change of state (N1 of 180's check): drop [open, put aside] → restore was[] → states, dates and reasons as before, one commit and one line of the history; the terminal the same with JSON lines", opts, async () => {
  const w = await world();
  try {
    await w.ok(["task", "park", "T2", "--reason", "čeká na digitalizaci matriky Lhota", "--until", "2031-05-01"]);
    await w.ok(["task", "park", "T4", "--reason", "ждёт Лхоту"]);
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    const before = Tree.open(w.cwd, w.env);
    const was = (id: string) => {
      const t = before.get<Task>(id)!;
      return [t.state, t.parkedUntil, t.parkedReason, t.droppedBy];
    };
    const kept = ["T0001", "T0002", "T0004"].map(was);
    const drop = await request(`${url}/queue`, "POST", { do: "drop", tasks: ["T1", "T2", "T4"], reason: "kniha zničena" });
    assert.equal(drop.status, 200, JSON.stringify(drop.body));
    assert.deepEqual(drop.body.done.map((d: { was: unknown }) => d.was), [
      { state: "open" },
      { state: "parked", until: "2031-05-01", reason: "čeká na digitalizaci matriky Lhota" },
      { state: "parked", reason: "ждёт Лхоту" },
    ]);
    const undo = await request(`${url}/queue`, "POST", { do: "restore", was: drop.body.done.map((d: { task: string; was: object }) => ({ task: d.task, ...d.was })) });
    assert.equal(undo.status, 200, JSON.stringify(undo.body));
    assert.deepEqual(undo.body.skipped, []);
    assert.equal(commits(w, undo.body.parent, undo.body.head), 1, "one commit");
    const after = Tree.open(w.cwd, w.env);
    assert.deepEqual(["T0001", "T0002", "T0004"].map((id) => {
      const t = after.get<Task>(id)!;
      return [t.state, t.parkedUntil, t.parkedReason, t.droppedBy];
    }), kept);
    // its was: the state it was given back from, so the change of the change can be undone again
    assert.deepEqual(undo.body.done.map((d: { state: string; was: unknown }) => [d.state, d.was]), [["open", { state: "dropped", by: "person" }], ["parked", { state: "dropped", by: "person" }], ["parked", { state: "dropped", by: "person" }]]);
    const log = (await request(`${url}/log`)).body.entries as { head: string; text: string[] }[];
    assert.deepEqual(log.find((e) => e.head === undo.body.head)?.text, ["Vráceno, jak bylo: 3 úkoly"], JSON.stringify(log[0]));
    // at work: skipped; a state no change of state leaves, a reason with another state: refused or skipped
    await w.ok(["task", "start", "T3"]);
    const doing = await request(`${url}/queue`, "POST", { do: "restore", was: [{ task: "T3", state: "parked" }] });
    assert.deepEqual(doing.body.skipped, [{ task: "T0003", code: "queue.doing", state: "doing" }]);
    for (const item of [{ task: "T1", state: "done" }, { task: "T1", state: "open", reason: "x" }, { task: "T1", state: "parked", until: "zítra" }, { task: "T1", state: "dropped", by: "agent" }, { task: "T1", until: "2031-05-01" }, { task: "T1", state: "parked", own: "next", at: "2026-12-01T10:00:00Z" }, { task: "T1", state: "parked", more: 1 }]) {
      const r = await request(`${url}/queue`, "POST", { do: "restore", was: [item] });
      assert.deepEqual([r.status, r.body.code], [400, "queue.body"], JSON.stringify(item));
    }
    await w.ok(["live", "stop"]);

    // the terminal: the was of strom task bulk --json as JSON lines of --tasks-from
    const d = (await w.ok(["task", "bulk", "drop", "T2", "T4", "--reason", "zničeno", "--json"])).json as { done: { task: string; was: object }[] };
    const list = `${w.dir}/zpet.txt`;
    (await import("node:fs")).writeFileSync(list, d.done.map((x) => JSON.stringify({ task: x.task, ...x.was })).join("\n"), "utf8");
    await w.ok(["task", "bulk", "restore", "--tasks-from", list]);
    const back = Tree.open(w.cwd, w.env);
    assert.deepEqual(["T0002", "T0004"].map((id) => [back.get<Task>(id)!.state, back.get<Task>(id)!.parkedUntil, back.get<Task>(id)!.parkedReason]), [kept[1]!.slice(0, 3), kept[2]!.slice(0, 3)]);
  } finally {
    await w.run(["live", "stop"]);
  }
});
