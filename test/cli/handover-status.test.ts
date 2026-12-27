// Handing tasks over in the Strom app (spec 201 V1), what /status says of it: what the app needs before it asks, whose a
// task handed over is and since when, what somebody's result left to do here, the files being made — a part of its own.
// Never in an archive or the sample research. Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fixedClock } from "../fixed-clock.ts";
import { World, hasGit } from "../helpers.ts";
import { now, offered, results } from "./task-accept.helpers.ts";
import { get } from "./sync.helpers.ts";
import { HANDED_LONG_DAYS, canHandAgain, handBackAgain, handTask, handedSaid, leftByResult, snoozeHanded, takeBack, isHanded } from "../../src/core/handover.ts";
import { newJobId, openJob, saveJob, type HandJob } from "../../src/core/handjobs.ts";
import { status } from "../../src/core/live.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import type { Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const TO = "Žofie Lhotáková";
type Said = { features: string[]; handover?: { strom: string; installUrl: string; decide: unknown; jobs: { id: string; state: string }[] }; queue: { id: string; result?: { n: number; from: string; at: string; left?: string } }[]; archives?: unknown };

async function research(env: Record<string, string> = {}): Promise<World> {
  const w = new World();
  Object.assign(w.env, env);
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "Předci Vojtěcha", "--new-person", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", "https://archive.example.org/book/77"]); // B0001
  await w.ok(["task", "add", "Křest Vojtěcha", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b", "--about", "P1", "--anyway"]);
  return w;
}
const open = (w: World): Tree => Tree.open(w.cwd, w.env);
const task = (t: Tree): Task => t.get<Task>("T0001")!;
const job = (o: Partial<HandJob> = {}): HandJob => ({
  id: newJobId(), kind: "hand", tasks: ["T0001"], state: "running", phase: "scans", done: 1, total: 3, started: Date.now(), beat: Date.now(), pid: process.pid,
  handover: "h", whatOut: "Křest", out: "/nowhere/Lhota.strom-ukol.zip", folder: "Plocha", place: "desktop", ...o,
});

test("/status says what the app needs to hand over, in the research alone: not in an archive nor the sample", opts, async () => {
  const w = await research();
  try {
    const said = () => status(w.cwd, w.env) as Said;
    assert.deepEqual(said().handover, { strom: "1.47.0", installUrl: "https://stromapp.info/research/", decide: { own: "human", other: "human" }, jobs: [] });
    assert.equal((status(w.cwd, { ...w.env, STROM_CHANNEL: "beta" }) as Said).handover!.installUrl, "https://beta.stromapp.info/research/");
    // the feature with it: what this strom does alone (no decide nor device yet)
    const features = (env = w.env) => (status(w.cwd, env) as Said).features.filter((f) => f.startsWith("task.handover"));
    assert.deepEqual(features(), ["task.handover", "task.handover.many", "task.handover.review", "task.handover.decide", "task.handover.device"]);
    const without = { ...w.env, PATH: [path.dirname(process.execPath), "/usr/bin", "/bin"].join(path.delimiter) };
    assert.deepEqual(features(without), ["task.handover", "task.handover.many", "task.handover.review", "task.handover.decide", "task.handover.device"], "no agent on this computer: the person's as anywhere");
    assert.ok("handover" in status(w.cwd, without));
    await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
    assert.ok(!("handover" in said()));
    assert.deepEqual(features(), [], "an archive hands nothing over");
    assert.deepEqual(features(without), []);
  } finally {
    await w.cleanup();
  }
});

test("a task handed over says to whom, since when and by which hand-over; after a month again, unless put off; the taking back can be undone", opts, async () => {
  const clock = fixedClock();
  const w = await research(clock.env);
  try {
    let t = open(w);
    handTask(t, "T0001", { to: TO, id: "ho-1", whatOut: "Křest", fromName: "Karel Ukázkový", own: true });
    t.commit("handed");
    t = open(w);
    const item = waitingFor(t, {}).find((x) => x.task?.id === "T0001")!.item as unknown as { handed: Record<string, unknown> };
    assert.deepEqual(item.handed, { to: TO, kind: "computer", since: "2026-11-18", results: 0, remind: false, handover: "ho-1", whatOut: "Křest", fromName: "Karel Ukázkový" });
    const month = Date.now() + (HANDED_LONG_DAYS + 1) * 86_400_000;
    assert.equal(handedSaid(task(t), month)!.remind, true);
    const { until } = snoozeHanded(t, "T0001", "ho-1", month);
    assert.equal(until, "2027-01-18");
    assert.deepEqual([handedSaid(task(t), month)!.remind, handedSaid(task(t), month + (HANDED_LONG_DAYS + 1) * 86_400_000)!.remind], [false, true]);
    assert.throws(() => snoozeHanded(t, "T0001", "ho-2"), { code: "task.not-handed" });

    const handed = task(t);
    takeBack(t, "T0001");
    assert.deepEqual([isHanded(task(t)), canHandAgain(task(t), "ho-1"), canHandAgain(task(t), "ho-2")], [false, true, false]);
    handBackAgain(t, "T0001", "ho-1");
    const { updated: _a, ...was } = handed;
    const { updated: _b, ...is } = task(t);
    assert.deepEqual(is, was);
    // something else written into it since: it goes with a new file
    takeBack(t, "T0001");
    t.put({ ...task(t), why: "jinak", updated: new Date(Date.now() + 5).toISOString() }, { op: "task.edit", targets: ["T0001"], summary: "x" });
    assert.throws(() => handBackAgain(t, "T0001", "ho-1"), { code: "task.hand-state" });
    t.commit("back");
    await w.ok(["check"]);
  } finally {
    clock.stop();
    await w.cleanup();
  }
});

test("a result that left something to do: the task in the queue says from whom, when and their words, named as theirs; a finished one says nothing", opts, async () => {
  const x = await offered({ there: (r) => void (r.P0001!.notes = [{ text: "Viz Lhota.", at: "2026-10-02T08:00:00.000Z", by: "agent-z" }]), finished: false, left: "Zbývá kniha Lhoty od roku 1860." });
  try {
    const at = () => (status(now(x).root, x.w.env) as Said).queue.find((q) => q.id === "T0001");
    assert.ok(!at()?.result);
    x.accept({}, { take: "all" });
    const r = results(now(x))[0]!;
    assert.deepEqual(at()!.result, { n: 1, from: "Karel Ukázkový", at: r.at, left: "Zbývá kniha Lhoty od roku 1860." });
    // their words are quoted to an agent of here
    assert.match((await x.w.ok(["task", "show", "T0001"], { env: { AI_AGENT: "1" } })).out, /Karel Ukázkový/u);
    x.accept({ seq: 2, finished: true, left: "" }, { take: "all" });
    assert.equal(leftByResult(now(x).get<Task>("T0001")!), undefined);
  } finally {
    await x.w.cleanup();
  }
});

test("the files being made are told at each ask, in a part of its own whose rev moves with them; the rest of /status stays", { ...opts, timeout: 120_000 }, async () => {
  const w = await research();
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const ask = async (at: string) => JSON.parse((await get(`${info.url}/${at}`)).body);
    const before = await ask("status?parts=1");
    assert.equal(before.handover, undefined);
    assert.deepEqual((await ask("status/handover")).handover.jobs, []);
    const t = open(w);
    const j = job();
    openJob(t, j);
    const during = await ask("status?parts=1");
    assert.notEqual(during.parts.handover, before.parts.handover);
    assert.deepEqual({ ...during.parts, handover: 0 }, { ...before.parts, handover: 0 });
    const part = await ask("status/handover");
    assert.equal(part.rev, during.parts.handover);
    assert.deepEqual(part.handover.jobs, [{ id: j.id, kind: "hand", tasks: ["T0001"], state: "running", phase: "scans", done: 1, total: 3 }]);
    assert.deepEqual((await ask("status")).handover, part.handover);
    // ended long ago: said no more
    saveJob(t, { ...j, state: "failed", code: "disk.full", ended: Date.now() - 11 * 60_000 });
    assert.equal((await ask("status?parts=1")).parts.handover, before.parts.handover);
  } finally {
    await w.ok(["live", "stop"]);
    await w.cleanup();
  }
});
