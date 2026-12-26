// A task handed over to another person or computer (spec 201 U1, core/handover.ts): nothing here takes it up — the
// queue, a session, a run, saved images, an archive or a browser allowed —, the person's own commands and the bridge
// refuse it (task.handed), until it is taken back: its record then as before, but for updated and handovers. A record
// an older strom changed is no longer handed over. handTask does it here, the command: task-hand.test.ts.
// Made-up names only (Lhoták, Lhota).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Task } from "../../src/core/model.ts";
import { HANDED_LONG_DAYS, handTask, isHanded, takeBack } from "../../src/core/handover.ts";
import { inboxFolderFor } from "../../src/core/media.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import { wakeForArchive } from "../../src/core/archivewait.ts";
import { wakeBrowserWaits } from "../../src/core/browserwait.ts";
import { waitingFor, waitingSplit } from "../../src/core/waiting.ts";
import { get, post } from "./sync.helpers.ts";

const opts = { skip: !hasGit };
const bridged = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const app = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");
const AGENT = { AI_AGENT: "1", STROM_WORKER: "agent-a" };
const TO = "Žofie Lhotáková";

/** A research with a book and the tasks T0001… in the queue. */
async function world(n = 2): Promise<{ w: World; shared: string }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "Předci Vojtěcha", "--new-person", "Vojtěch /Lhoták/", "--sex", "M"]);
  await w.ok(["recordset", "add", "Lhota N 1850–1870", "--url", "https://archive.example.org/book/77"]); // B0001
  const what = ["Křest Vojtěcha", "Sňatek rodičů", "Úmrtí otce", "Sčítání domu 5"];
  for (let i = 0; i < n; i++) await w.ok(["task", "add", what[i]!, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b", "--about", "P1", "--priority", String(5 - i), "--anyway"]);
  return { w, shared: path.join(w.home, "shared") };
}

const file = (w: World, id: string) => path.join(w.cwd, "data", "tasks", `${id}.json`);
const task = (w: World, id: string): Task => Tree.open(w.cwd, w.env).get<Task>(id)!;

/** Hand a task over as the package will: under the lock, committed. */
function hand(w: World, id: string, to = TO): Task {
  const tree = Tree.open(w.cwd, w.env);
  const t = handTask(tree, id, { to });
  tree.commit(`${id} handed over`);
  return t;
}

/** The record as JSON without what a hand-over may leave changed. */
function kept(w: World, id: string): string {
  const { updated: _u, handovers: _h, ...rest } = readJsonFile(file(w, id)) as Record<string, unknown>;
  return JSON.stringify(rest);
}

/** Every record of a task written straight into the research, as a strom that knows nothing of hand-overs would. */
function put(w: World, id: string, change: (t: Task) => Task): void {
  fs.writeFileSync(file(w, id), JSON.stringify(change(readJsonFile(file(w, id)) as Task), null, 2) + "\n");
}

test("(a) a task handed over is taken by nobody here: task next, task start with a session and without one, session start, run", opts, async () => {
  const { w } = await world(2);
  hand(w, "T0001");
  assert.ok(isHanded(task(w, "T0001")));
  assert.equal((await w.ok(["task", "next", "--json"], { env: AGENT })).json.task.id, "T0002");
  // without a session, in one, and as a session's task: refused with whom and since when, and the way back
  const refused = async (args: string[], env?: Record<string, string>) => {
    const r = await w.run([...args, "--json"], env ? { env } : {});
    assert.notEqual(r.code, 0, args.join(" "));
    assert.equal(r.json.code, "task.handed", r.out + r.err);
    assert.equal(r.json.params.task, "T0001");
    assert.equal(r.json.params.to, TO);
    assert.match(r.json.params.since, /^\d{4}-\d{2}-\d{2}$/u);
  };
  await refused(["task", "start", "T1"], AGENT);
  await refused(["task", "start", "T1"]);
  await refused(["session", "start", "T1"], AGENT);
  await w.ok(["session", "start", "T2"], { env: AGENT });
  await refused(["task", "start", "T1"], AGENT);
  await refused(["session", "start", "T1"], AGENT);
  await w.ok(["session", "close", "--summary", "nic", "--next", "dál", "--continue"], { env: AGENT });
  // nor may anything else change it: the person's own commands too
  await refused(["task", "done", "T1", "--result", "nalezeno"]);
  await refused(["task", "wake", "T1"]);
  await refused(["task", "drop", "T1", "--reason", "netřeba"]);
  await refused(["task", "park", "T1", "--reason", "později"]);
  await refused(["task", "wait", "T1", "--on", "dopis"]);
  await refused(["task", "sent", "T1", "--undo"]);
  await refused(["task", "edit", "T1", "--what", "Jiný název"]);
  await refused(["chat", "--task", "T1"]);
  const before = kept(w, "T0001");
  assert.ok(isHanded(task(w, "T0001")));
  // a note may be added: it stays handed over
  await w.ok(["task", "edit", "T1", "--note", "Zpráva z archivu přišla"]);
  assert.ok(isHanded(task(w, "T0001")));
  assert.notEqual(kept(w, "T0001"), before);
  // a run works the other task only
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: path.join(import.meta.dirname, "..", "fixtures", "agent.ts"), AGENT_MODE: "echo" });
  const run = (await w.ok(["run", "--agent", "script", "--loop", "--json"])).json;
  assert.ok(!run.sessions.some((s: { task?: string }) => s.task === "T0001"), JSON.stringify(run.sessions));
  assert.ok(isHanded(task(w, "T0001")));
  w.cleanup();
});

test("(b) taken back, a task is as it was, but for updated and handovers: from the queue, a wait for images, a letter sent, put aside", opts, async () => {
  const { w } = await world(4);
  await w.ok(["task", "wait", "T2", "--images", "B1:9-10", "--on", "snímky 9–10"]);
  await w.ok(["task", "park", "T3", "--reason", "až v létě", "--until", "2031-06-01"]);
  await w.ok(["task", "wait", "T4", "--kind", "letter", "--to", "Archiv Lhota", "--on", "odpověď archivu"]);
  await w.ok(["task", "sent", "T4"]);
  const ids = ["T0001", "T0002", "T0003", "T0004"];
  const before = ids.map((id) => kept(w, id));
  for (const id of ids) hand(w, id);
  const listed = (await w.ok(["task", "list", "--handed", "--json"])).json.handed as { id: string; to: string; results: number; days: number }[];
  assert.deepEqual(listed.map((h) => [h.id, h.to, h.results, h.days]), ids.map((id) => [id, TO, 0, 0]));
  assert.match((await w.ok(["task", "show", "T2"])).out, new RegExp(`handed to ${TO}`, "u"));
  // only the person takes one back
  const agent = await w.run(["task", "hand", "T1", "--back"], { env: AGENT });
  assert.equal(agent.code, 4, agent.out + agent.err);
  assert.ok(isHanded(task(w, "T0001")));
  // one handed over is not handed over again
  const over = await w.run(["task", "hand", "T1", "--to", TO, "--json"], { tty: true });
  assert.equal(over.json.code, "task.handed");
  for (const [i, id] of ids.entries()) {
    await w.ok(["task", "hand", id, "--back"], { tty: true });
    assert.equal(kept(w, id), before[i], id);
    const h = task(w, id).handovers!;
    assert.deepEqual([h.length, h[0]!.to, typeof h[0]!.back?.at], [1, TO, "string"]);
  }
  assert.equal((await w.run(["task", "hand", "T1", "--back", "--json"], { tty: true })).json.code, "task.not-handed");
  assert.deepEqual((await w.ok(["task", "list", "--handed", "--json"])).json.handed, []);
  // the command is not said before a task can be handed over with its package
  assert.doesNotMatch((await w.ok(["help", "task"])).out, /task hand/u);
  assert.match((await w.ok(["verify"])).out, /./u);
  w.cleanup();
});

test("(c) the images saved, an archive or the agent's browser allowed wake no task handed over", opts, async () => {
  const { w, shared } = await world(3);
  await w.ok(["task", "wait", "T1", "--images", "B1:9-10", "--on", "snímky 9–10"]);
  await w.ok(["task", "wait", "T2", "--browser", "none"], { env: AGENT });
  // T3 as strom puts a task aside for the person's decision about an archive
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => tree.put({ ...tree.get<Task>("T0003")!, state: "waiting", waitingOn: "rozhodnutí o archivu", awaitsPermission: { hosts: ["archive.example.org"], since: "2026-12-01T10:00:00.000Z" } }, { op: "task.wait", targets: ["T0003"], summary: "T0003 wait" }));
  tree.commit("T0003 wait");
  const ids = ["T0001", "T0002", "T0003"];
  const before = ids.map((id) => kept(w, id));
  for (const id of ids) hand(w, id);
  const dir = path.join(shared, "inbox", inboxFolderFor({ id: "B0001", title: "Lhota N 1850–1870" }));
  fs.mkdirSync(dir, { recursive: true });
  for (const [from, to] of [["grey.jpg", "9.jpg"], ["cmyk.jpg", "10.jpg"]] as const) {
    const at = path.join(dir, to);
    fs.copyFileSync(path.join(fixtures, from), at);
    const past = new Date(fs.statSync(at).mtimeMs - 2 * SETTLE_MS);
    fs.utimesSync(at, past, past);
  }
  await w.run(["media", "add", "--inbox", "--waiting"]);
  assert.deepEqual(wakeForArchive(w.env, [w.cwd], "archive.example.org", { shared, way: "slow" }).flatMap((r) => r.woken), []);
  assert.deepEqual(wakeBrowserWaits(w.cwd, w.env), []);
  await w.ok(["session", "start"], { env: AGENT }).catch(() => undefined);
  for (const id of ids) assert.ok(isHanded(task(w, id)), id);
  for (const [i, id] of ids.entries()) {
    const back = Tree.open(w.cwd, w.env);
    takeBack(back, id);
    back.commit(`${id} back`);
    assert.equal(kept(w, id), before[i], id);
  }
  w.cleanup();
});

test("(d) a task an older strom changed is no longer handed over; the guard of every write lets nothing else through", opts, async () => {
  const { w } = await world(2);
  hand(w, "T0001");
  hand(w, "T0002");
  // the guard itself, whoever writes: a wake that knows nothing of hand-overs
  const tree = Tree.open(w.cwd, w.env);
  assert.throws(
    () => tree.withTreeLock(() => tree.put({ ...tree.get<Task>("T0001")!, state: "open" }, { op: "task.wake", targets: ["T0001"], summary: "T0001 wake" })),
    (e: { code?: string }) => e.code === "task.handed",
  );
  // an older strom: woken there; or set waiting for something else (it keeps `handed`)
  put(w, "T0001", ({ waitingOn: _w, wait: _k, sent: _s, ...t }) => ({ ...t, state: "open" }) as Task);
  put(w, "T0002", (t) => ({ ...t, waitingOn: "odpověď archivu" }));
  assert.equal(isHanded(task(w, "T0001")), false);
  assert.equal(isHanded(task(w, "T0002")), false);
  assert.deepEqual((await w.ok(["task", "list", "--handed", "--json"])).json.handed, []);
  assert.equal((await w.ok(["task", "next", "--json"])).json.task.id, "T0001");
  w.cleanup();
});

test("what waits: a task handed over waits for nobody here, said again only once it is long without a result", opts, async () => {
  const { w } = await world(2);
  await w.ok(["task", "wait", "T2", "--on", "odpověď archivu"]);
  hand(w, "T0001");
  const items = () => waitingFor(Tree.open(w.cwd, w.env), {});
  const it = items().find((x) => x.task?.id === "T0001")!.item;
  assert.deepEqual([it.kind, it.phase, it.actions, (it.handed as { to: string }).to, it.group.name], ["handed", "sent", [], TO, "Předané úkoly"]);
  assert.equal(it.sentDay, (it.handed as { since: string }).since);
  assert.equal(waitingSplit(items()).all, 1);
  assert.doesNotMatch((await w.ok(["status"])).out, new RegExp(TO, "u"));
  // long ago: one line, with the way back
  const old = new Date(Date.now() - (HANDED_LONG_DAYS + 3) * 86_400_000).toISOString();
  put(w, "T0001", (t) => ({ ...t, handovers: t.handovers!.map((h) => ({ ...h, at: old })) }));
  assert.match((await w.ok(["status"])).out, new RegExp(`T0001: předáno – ${TO}, dní bez výsledku: ${HANDED_LONG_DAYS + 3}; zpět: strom task hand T0001 --back`, "u"));
  w.cleanup();
});

test("the menu: a task handed over says to whom and offers only its taking back; a link to change it is refused", opts, async () => {
  const { w } = await world(2);
  await w.ok(["task", "wait", "T2", "--kind", "letter", "--to", "Archiv Lhota", "--on", "odpověď archivu"]);
  const before = kept(w, "T0001");
  hand(w, "T0001");
  // What waits (3) · what waits for a reply (?) · the task · take back
  const r = await w.run(["menu"], { tty: true, answers: ["3", "?", "1", "1", "0", "0", "0"] });
  assert.match(r.out, new RegExp(`předáno: ${TO}`, "u"), r.out);
  assert.match(r.out, /\[1\] {2}Vzít zpět\n\n? {2}\[0\]/u, r.out);
  assert.match(r.out, /✓ Vzato zpět/u, r.out);
  assert.equal(kept(w, "T0001"), before);
  w.cleanup();
});

test("the menu: only tasks handed over: What waits says how many and leads right to them, 0 straight back", opts, async () => {
  const { w } = await world(2);
  hand(w, "T0001");
  const r = await w.run(["menu"], { tty: true, answers: ["3", "0", "0"] });
  assert.match(r.out, /Co čeká.*předáno: 1/u, r.out);
  assert.doesNotMatch(r.out, /Nic nečeká|Teď není nic k vyřízení/u, r.out);
  // the place, its task, taken back: then nothing waits
  const back = await w.run(["menu"], { tty: true, answers: ["3", "1", "1", "0", "0"] });
  assert.match(back.out, new RegExp(`předáno: ${TO}`, "u"), back.out);
  assert.match(back.out, /✓ Vzato zpět/u, back.out);
  assert.match((await w.run(["menu"], { tty: true, answers: ["3", "", "0"] })).out, /Nic nečeká/u);
  w.cleanup();
});

test("(e) the bridge refuses every write of a task handed over: 409 task.handed {task, to, since}; none handed over: /status says nothing of it", bridged, async () => {
  const { w } = await world(2);
  const info = (await w.ok(["live", "start", "--json"])).json;
  try {
    const send = async (at: string, body: unknown) => {
      const r = await post(`${info.url}${at}`, JSON.stringify(body), app);
      return { status: r.status, body: JSON.parse(r.body) };
    };
    assert.doesNotMatch((await get(`${info.url}/status`)).body, /"handed"/u);
    const t = hand(w, "T0001");
    const since = (await w.ok(["task", "list", "--handed", "--json"])).json.handed[0].since;
    for (const [at, body] of [
      ["/queue/T0001", { do: "park" }],
      ["/queue/T0001", { do: "drop" }],
      ["/queue/T0001", { do: "wake" }],
      ["/queue/T0001", { do: "next" }],
      ["/queue/T0001", { do: "last" }],
      ["/waiting/T0001", { do: "answer", text: "ano" }],
      ["/waiting/T0001", { do: "retry", expect: t.updated }],
      ["/waiting/T0001", { do: "sent" }],
      ["/waiting/T0001", { do: "unsent" }],
      ["/waiting/T0001", { do: "keep", expect: `T0001@${t.updated}` }],
    ] as const) {
      const r = await send(at, body);
      assert.deepEqual([r.status, r.body.code, r.body.params], [409, "task.handed", { task: "T0001", to: TO, since }], `${at} ${JSON.stringify(body)}: ${JSON.stringify(r.body)}`);
    }
    const fix = await get(`${info.url}/waiting/T0001/fix`);
    assert.deepEqual([fix.status, JSON.parse(fix.body).code], [409, "task.handed"]);
    // many at once: the others done, this one skipped with its code
    const bulk = await send("/queue", { do: "park", tasks: ["T0001", "T0002"], reason: "později" });
    assert.equal(bulk.status, 200, JSON.stringify(bulk.body));
    assert.deepEqual(bulk.body.skipped.map((s: { task: string; code: string }) => [s.task, s.code]), [["T0001", "task.handed"]]);
    assert.ok(isHanded(task(w, "T0001")));
    assert.equal(task(w, "T0002").state, "parked");
  } finally {
    await w.ok(["live", "stop"]);
    w.cleanup();
  }
});
