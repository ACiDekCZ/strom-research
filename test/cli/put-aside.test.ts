// What does not go just now and mostly goes later by itself is never the person's at once (1.1.2027,
// core/putaside.ts): no browser of the agent's connected, none at all, an archive that did not answer in the sessions
// that recorded nothing, a catalogue that is down — put aside and tried again by itself after 1 h, 6 h and 24 h, the
// person asked only when the last try gives nothing either. What an older strom left for the person over it is put
// aside at the next start. Synthetic, no network, on a clock that can be moved on.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, notBusy } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { archiveQuestions } from "../../src/core/archiveasks.ts";
import { loadArchives } from "../../src/core/terms.ts";
import { settlePutOff, silentArchive } from "../../src/core/putaside.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { nextAgain, taskQueue } from "../../src/commands/tasks.ts";
import { appendMetric } from "../../src/core/metrics.ts";
import type { Session, Task } from "../../src/core/model.ts";
import { runner } from "./save-postponed.helpers.ts";
import { ask } from "./handover-app.helpers.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { page } from "../scanpages.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-hleda" };
const H = 3600_000;
const SHUT = "www.archiv-lhota.example";
const OPEN = "katalog.lhota.example";
const ALL = ["T0001", "T0002", "T0003", "T0004"];

interface Lab {
  w: World;
  tree: () => Tree;
  task: (id: string) => Task;
  later: (ms: number) => void;
  /** What the person is asked, anywhere: items of What waits, the archives' questions. */
  asked: () => string[];
  queue: () => string[];
}

/** T1–T3: images of an archive only a browser goes to; T4: a book elsewhere. `browser`: the extension is in a browser here. */
async function lab(o: { browser: boolean }, f: (x: Lab) => Promise<void>): Promise<void> {
  const w = new World();
  let clock = fixedClock();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "archives-test.json");
    fs.writeFileSync(file, JSON.stringify({ archives: [{ host: SHUT, name: "Archiv Lhota", level: "restricted", browserOnly: true, checked: "2026-11-01" }, { host: OPEN, name: "Katalog Lhota", level: "open", checked: "2026-11-01" }] }));
    w.env.STROM_ARCHIVES_FILE = file;
    if (o.browser) extension(w);
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", `https://${SHUT}/kniha/11`]); // B1
    await w.ok(["recordset", "add", "Lhota O 1784–1820", "--url", `https://${SHUT}/kniha/12`]); // B2
    await w.ok(["recordset", "add", "Lhota Z 1784–1820", "--url", `https://${OPEN}/kniha/13`]); // B3
    for (const [n, b] of [[1, "B1"], [2, "B2"], [3, "B1"], [4, "B3"]] as const) await w.ok(["task", "add", `Křest Jana 180${n}`, "--level", "link", "--where", b, "--why", "a", "--done-when", "b", "--anyway"]);
    const tree = () => Tree.open(w.cwd, w.env);
    await f({
      w,
      tree,
      task: (id) => tree().get<Task>(id)!,
      later: (ms) => {
        const at = Date.now() + ms;
        clock.stop();
        clock = fixedClock(at);
        Object.assign(w.env, clock.env);
      },
      asked: () => [...waitingFor(tree()).map((x) => `${x.item.kind} ${x.item.id}`), ...archiveQuestions(tree()).map((q) => `question ${q.host}`)],
      queue: () => taskQueue(tree(), {}).map((t) => t.id).sort(),
    });
  } finally {
    clock.stop();
    w.cleanup();
  }
}

/** The Claude in Chrome extension in a profile of this computer's Chrome: the browser strom keeps. */
function extension(w: World): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn"), { recursive: true });
}

/** The agent's browser opened a page in the research. */
async function opens(w: World): Promise<void> {
  const post = JSON.stringify({ session_id: "agent-1", cwd: w.cwd, hook_event_name: "PostToolUse", tool_name: "mcp__claude-in-chrome__navigate", tool_input: { url: "https://lhota-katalog.example.org/", tabId: 7 }, tool_use_id: "n1" });
  assert.equal((await w.run(["net", "web", "--hook"], { stdin: post, env: AGENT })).code, 0);
}

test("no browser connected: put aside 1 h, 6 h, 24 h, nobody asked; one task looks for all that go only through it; the person's once, after the last try — and still looked for once a day", opts, async () => {
  await lab({ browser: true }, async ({ w, task, later, asked, queue, tree }) => {
    assert.deepEqual(queue(), ALL);
    const none = async (id: string) => (await w.ok(["task", "wait", id, "--browser", "none"], { env: AGENT })).out;
    const said = await none("T1");
    assert.match(said, /T0001 put aside until \d{4}-\d\d-\d\d \d\d:\d\d, then tried again by itself \(tries so far: 1\); back at once when your browser opens a page.*nobody is asked/);
    const t = task("T0001");
    assert.equal(t.state, "parked");
    assert.equal(t.putOff!.why, "browser");
    assert.ok(Math.abs(Date.parse(t.putOff!.until) - Date.now() - H) < 60_000);
    assert.match(t.parkedReason!, /^odloženo do .*, zkusí se znovu – žádný prohlížeč agenta nebyl připojený \(pokusů: 1\)/);
    assert.deepEqual(asked(), []);
    // the others of the browser's archive out of the queue with it, no session spent on them; the book elsewhere goes on
    assert.deepEqual(queue(), ["T0004"]);
    // another session that finds none too joins the same time
    await none("T2");
    assert.deepEqual([task("T0002").putOff!.until, task("T0002").putOff!.tries], [t.putOff!.until, 1]);
    later(H + 60_000);
    assert.deepEqual(queue(), ALL);
    await none("T1");
    assert.equal(task("T0001").putOff!.tries, 2);
    assert.deepEqual(queue(), ["T0004"], "T2's own time came, the look is the last one's");
    assert.equal(nextAgain(tree(), {}), Date.parse(task("T0001").putOff!.until));
    later(6 * H + 60_000);
    await none("T3");
    assert.equal(task("T0003").putOff!.tries, 3);
    assert.deepEqual(asked(), []);
    later(24 * H + 60_000);
    assert.match(await none("T1"), /no browser in 4 tries: the user is asked to connect one now/);
    assert.equal(task("T0001").state, "waiting");
    assert.match(task("T0001").waitingOn!, /v žádném pokusu nebyl připojený \(pokusů: 4, od /);
    assert.deepEqual(asked(), ["question T0001"].map((x) => x.replace("question", waitingFor(tree())[0]!.item.kind)));
    assert.deepEqual(queue(), ["T0004"]);
    // asked already: a day later one looks again, no second question
    later(24 * H + 60_000);
    assert.ok(queue().length > 1);
    await none("T2");
    assert.equal(task("T0002").state, "parked");
    assert.equal(asked().length, 1);
    // settled at a start: what this strom left for the person stays theirs
    assert.deepEqual(settlePutOff(tree()), []);
    await opens(w);
    assert.deepEqual(queue(), ALL);
    for (const id of ALL) assert.equal(task(id).putOff, undefined, id);
  });
});

test("no browser for the agent at all: the archive's one question kept and not shown until the tries are gone; its tasks put aside, never each in a session of its own; back once the browser is there", opts, async () => {
  await lab({ browser: false }, async ({ w, task, later, asked, queue, tree }) => {
    const r = await w.ok(["task", "wait", "T1", "--images", "B1:5", "--on", "snímek 5 křtů Lhoty"], { env: AGENT });
    assert.match(r.out, /T0001 put aside: its images come only through the agent's browser, and it has none now/);
    assert.deepEqual([task("T0001").state, task("T0001").awaits!.images, task("T0001").putOff!.why], ["parked", "5", "browser"]);
    assert.equal(loadArchives(w.env).pending.length, 1);
    assert.deepEqual(asked(), []);
    assert.deepEqual(queue(), ["T0004"]);
    later(30 * H);
    settlePutOff(tree());
    assert.deepEqual(asked(), []);
    later(2 * H);
    settlePutOff(tree());
    assert.deepEqual([task("T0001").state, task("T0001").awaits!.images, task("T0001").waitingOn, task("T0001").putOff], ["waiting", "5", "snímek 5 křtů Lhoty", undefined]);
    assert.equal(asked().filter((x) => x.startsWith("question")).length, 1, asked().join());
    assert.equal(asked().filter((x) => /T000/u.test(x)).length, 0, "no item of its own beside the archive's");
    extension(w);
    await w.ok(["session", "start", "T4"], { env: AGENT });
    assert.equal(task("T0001").state, "open");
    assert.deepEqual(asked(), []);
    assert.deepEqual(loadArchives(w.env).pending, []);
  });
});

test("images asked for while the agent has no browser: put aside, and the person may save them by hand meanwhile — told with its number (later, GET waiting/<T>), taken from its folder, the task back", opts, async () => {
  await lab({ browser: false }, async ({ w, task, asked }) => {
    await w.ok(["task", "wait", "T1", "--images", "B1:5", "--on", "snímek 5 křtů Lhoty"], { env: AGENT });
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const q = (await notBusy(() => ask("GET", `${url}/queue?state=parked`))).json as { items: { id: string; later?: unknown }[] };
      const p = task("T0001").putOff!;
      assert.deepEqual(q.items.find((x) => x.id === "T0001")!.later, { at: p.until, tries: 0, since: p.since, recordset: "B0001", images: "5", says: task("T0001").parkedReason });
      const one = (await notBusy(() => ask("GET", `${url}/waiting/T0001`))).json as { item: { id: string; kind: string; inbox: { missing: number[] } } };
      assert.deepEqual([one.item.id, one.item.kind, one.item.inbox.missing], ["T0001", "images", [5]]);
    } finally {
      await w.ok(["live", "stop"]);
    }
    assert.deepEqual(asked(), [], "nobody asked");
    const file = path.join(w.home, "shared", "inbox", task("T0001").awaits!.folder, "5.jpg");
    fs.writeFileSync(file, encodeJpeg(page(5, 600, 800), 80));
    const old = new Date(Date.now() - 600_000);
    fs.utimesSync(file, old, old);
    const r = await w.ok(["media", "add", "--inbox", "--waiting"], { env: { STROM_DOWNLOAD_WAIT_MS: "0" } });
    assert.match(r.out, /back in the queue: T0001/);
    assert.deepEqual([task("T0001").state, task("T0001").awaits, task("T0001").awaitsPermission, task("T0001").putOff], ["open", undefined, undefined, undefined]);
  });
});

test("an agent whose browser strom does not keep: none comes by itself — the images are the person's at once, as before; a task put aside under another agent goes over to them", opts, async () => {
  await lab({ browser: false }, async ({ w, task, tree, asked }) => {
    await w.ok(["task", "wait", "T1", "--images", "B1:5", "--on", "snímek 5 křtů Lhoty"], { env: AGENT });
    assert.equal(task("T0001").state, "parked");
    w.agentsHere("grok");
    await w.ok(["config", "set", "agent", "grok"]);
    settlePutOff(tree());
    assert.deepEqual([task("T0001").state, task("T0001").waitingOn], ["waiting", "snímek 5 křtů Lhoty"]);
    assert.equal(asked().filter((x) => x.startsWith("question")).length, 1, asked().join());
    const r = await w.ok(["task", "wait", "T2", "--images", "B2:7", "--on", "snímek 7 oddaných Lhoty"]);
    assert.doesNotMatch(r.out, /put aside/);
    assert.equal(task("T0002").state, "waiting");
  });
});

/** A session of the agent on a task that recorded nothing; its fetch ended so. */
async function empty(w: World, tree: () => Tree, id: string, run?: Record<string, unknown>): Promise<void> {
  const s = (await w.ok(["session", "start", id, "--json"], { env: AGENT })).json.session.id as string;
  if (run) appendMetric(tree().root, "fetch.jsonl", { at: new Date().toISOString(), cmd: "pages", connector: "lhota", session: s, by: s, ...run });
  await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "znovu"], { env: AGENT });
}

test("an archive that did not answer is told by the run's own record alone: no answer, 5xx, an answer cut off — never a refusal, a limit, an unknown reason", opts, async () => {
  await lab({ browser: true }, async ({ w, tree }) => {
    for (const [run, host] of [
      [{ down: "silent", stopped: `no answer from ${OPEN} (timeout) — it is down, or it blocks this IP` }, OPEN],
      [{ stopped: `${OPEN} answered 503 3 times — the server has trouble; try later` }, OPEN],
      [{ stopped: `${OPEN}: no answer at 12:00 — the server is down — left alone until 13:00` }, OPEN],
      [{ stopped: `${OPEN} answered 403 — strom stops and leaves it alone for a day` }, undefined],
      [{ stopped: `${OPEN} asked us to slow down` }, undefined],
      [{ got: 0 }, undefined],
      [undefined, undefined],
    ] as const) {
      await empty(w, tree, "T4", run);
      assert.equal(silentArchive(tree(), "T0004")?.host, host, JSON.stringify(run));
    }
  });
});

test("a catalogue that is down: put aside by strom's times, the person asked with the reason only after the last try; what a person alone does is never put aside so", opts, async () => {
  await lab({ browser: true }, async ({ w, task, later, asked, queue }) => {
    const down = (more: string[] = []) => w.run(["task", "park", "T4", "--down", `https://${OPEN}/hledat`, "--reason", "křty Lhoty 1784–1820 v katalogu archivu", ...more], { env: AGENT });
    assert.match((await down(["--until", "2027-05-01"])).err, /--down says when by itself/);
    assert.match((await w.run(["task", "park", "T4", "--down", "katalog", "--reason", "x"], { env: AGENT })).err, /http\(s\) address/);
    for (const [n, ms] of [[1, H], [2, 6 * H], [3, 24 * H]] as const) {
      const r = await down();
      assert.equal(r.code, 0, r.err);
      assert.deepEqual([task("T0004").state, task("T0004").putOff!.tries], ["parked", n]);
      assert.match(task("T0004").parkedReason!, /katalog\.lhota\.example neodpovídá/);
      assert.deepEqual(asked(), []);
      assert.ok(!queue().includes("T0004"));
      later(ms + 60_000);
      assert.ok(queue().includes("T0004"));
    }
    assert.match((await down()).out, /did not answer in 4 tries: the user looks there now/);
    assert.deepEqual([task("T0004").state, task("T0004").wait!.kind, task("T0004").wait!.url], ["waiting", "web", `https://${OPEN}/hledat`]);
    assert.match(task("T0004").waitingOn!, /^křty Lhoty 1784–1820 v katalogu archivu \(katalog\.lhota\.example v žádném pokusu neodpověděl: 4, od /);
    assert.equal(asked().length, 1);
  });
});

test("what an older strom left for the person over it is put aside at the next start; what the person decided, and a wait for anything else, stays", opts, async () => {
  await lab({ browser: true }, async ({ w, tree, task, asked }) => {
    const since = new Date().toISOString();
    tree().atomically(() => {});
    const t = tree();
    t.atomically(() => {
      t.put({ ...t.get<Task>("T0001")!, state: "waiting", waitingOn: "prohlížeč agenta", awaitsBrowser: { since }, wait: { kind: "other" } } as Task, { op: "task.wait", targets: ["T0001"], summary: "x" });
      t.put({ ...t.get<Task>("T0002")!, state: "waiting", waitingOn: "který prohlížeč", awaitsBrowser: { since, names: ["A", "B"] }, wait: { kind: "other" } } as Task, { op: "task.wait", targets: ["T0002"], summary: "x" });
      t.put({ ...t.get<Task>("T0003")!, state: "waiting", waitingOn: "odpověď archivu", wait: { kind: "letter" } } as Task, { op: "task.wait", targets: ["T0003"], summary: "x" });
      t.commit("as an older strom left it");
    });
    assert.equal(asked().length, 3);
    await w.ok(["session", "start", "T4"], { env: AGENT });
    assert.deepEqual([task("T0001").state, task("T0001").putOff!.tries, task("T0001").putOff!.since, task("T0001").awaitsBrowser], ["parked", 1, since, undefined]);
    assert.deepEqual([task("T0002").state, task("T0003").state], ["waiting", "waiting"]);
    assert.equal(asked().length, 2);
  });
});

const unix = { skip: !hasGit || process.platform === "win32" };
const IDLE = /sessions in a row recorded nothing/u;
/** A session of strom run whose fetch of the archive ended so, as strom writes it down; nothing recorded. */
const fetched = (run: Record<string, unknown>) => `
import fs from "node:fs";
fs.mkdirSync(".strom/metrics", { recursive: true });
fs.appendFileSync(".strom/metrics/fetch.jsonl", JSON.stringify({ at: new Date().toISOString(), cmd: "pages", connector: "lhota", session: process.env.STROM_SESSION, ...${JSON.stringify(run)} }) + "\\n");`;

test("two sessions of a run with nothing recorded while the archive did not answer: tried again by itself, one session each time, as today only when every try is gone", unix, async () => {
  await lab({ browser: true }, async ({ w, tree, task, later, asked }) => {
    runner(w, fetched({ down: "error", stopped: `${OPEN} answered 503 3 times — the server has trouble; try later` }));
    const run = () => w.run(["run", "--agent", "script", "--task", "T4", "--max", "1", "--json"]);
    const sessions = () => tree().list<Session>("session").length;
    await run();
    assert.equal(task("T0004").state, "open");
    for (const [n, ms] of [[1, H], [2, 6 * H], [3, 24 * H]] as const) {
      const had = sessions();
      await run();
      assert.equal(sessions(), had + 1);
      assert.deepEqual([task("T0004").state, task("T0004").putOff?.tries, task("T0004").putOff?.host], ["parked", n, OPEN], task("T0004").parkedReason);
      assert.doesNotMatch(task("T0004").parkedReason!, IDLE);
      assert.deepEqual(asked(), []);
      later(ms + 60_000);
      assert.deepEqual(settlePutOff(tree()), []);
    }
    await run();
    assert.equal(task("T0004").state, "parked");
    assert.match(task("T0004").parkedReason!, IDLE);
    assert.equal(task("T0004").parkedUntil, undefined);
    // and it stays so: no round begun anew at the next start
    later(48 * H);
    assert.deepEqual(settlePutOff(tree()), []);
  });
});

test("two sessions with nothing recorded for an unknown reason: put aside as they always were; one an older strom put aside over an archive that did not answer comes back by itself", unix, async () => {
  await lab({ browser: true }, async ({ w, tree, task }) => {
    runner(w);
    const run = () => w.run(["run", "--agent", "script", "--task", "T4", "--max", "1", "--json"]);
    await run();
    await run();
    assert.match(task("T0004").parkedReason!, IDLE);
    assert.deepEqual([task("T0004").state, task("T0004").putOff, task("T0004").parkedUntil], ["parked", undefined, undefined]);
    assert.deepEqual(settlePutOff(tree()), []);
    const last = tree().list<Session>("session").at(-1)!.id;
    appendMetric(tree().root, "fetch.jsonl", { at: new Date().toISOString(), cmd: "pages", connector: "lhota", session: last, stopped: `no answer from ${OPEN} (timeout) — it is down, or it blocks this IP` });
    assert.deepEqual(settlePutOff(tree()), ["T0004"]);
    assert.deepEqual([task("T0004").state, task("T0004").putOff!.tries, task("T0004").putOff!.host], ["parked", 1, OPEN]);
  });
});

test("the bridge: put aside over no browser or a catalogue that is down — in the queue's put-aside ones with when it is tried again and why (later), in no list of what waits", opts, async () => {
  await lab({ browser: true }, async ({ w, task }) => {
    await w.ok(["task", "wait", "T1", "--browser", "none"], { env: AGENT });
    await w.ok(["task", "park", "T4", "--down", `https://${OPEN}/hledat`, "--reason", "křty Lhoty"], { env: AGENT });
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const q = (await notBusy(() => ask("GET", `${url}/queue?state=parked`))).json as { items: { id: string; later?: unknown }[] };
      for (const id of ["T0001", "T0004"]) {
        const p = task(id).putOff!;
        assert.deepEqual(q.items.find((x) => x.id === id)!.later, { at: p.until, tries: 1, since: p.since, says: task(id).parkedReason });
      }
      const s = (await notBusy(() => ask("GET", `${url}/status`))).json as { waiting: { id: string }[] };
      assert.deepEqual(s.waiting, []);
    } finally {
      await w.ok(["live", "stop"]);
    }
  });
});
