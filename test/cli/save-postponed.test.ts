// Images the agent's browser was to save and did not (Milan, 1 January 2027): put aside and tried again by themselves,
// the person's only when every try saved nothing over more than a day. Each row of that rule on a fixed clock: the
// script never ran (once more at once, then after 1 h, 6 h, 24 h), the file held back by the browser (the same), the
// queue and strom run take the task once its time came, the last try gives one thing to do by hand with how many tries
// and since when, an image saved meanwhile begins the count anew, what is a person's alone is never tried again by
// itself, and what an older strom had put on the person is put aside too. One synthetic archive, no network.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { SETTLE_MS } from "../../src/core/inboxwait.ts";
import { waitFileBase } from "../../src/core/browser.ts";
import { archiveLevel, grantWay, loadArchives } from "../../src/core/terms.ts";
import { askTrouble } from "../../src/core/archivetrouble.ts";
import { archiveQuestions, troubleText } from "../../src/core/archiveasks.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { taskQueue, waitingLines } from "../../src/commands/tasks.ts";
import { resumeStoppedSaves } from "../../src/core/retry.ts";
import { holdFile } from "../../src/core/holds.ts";
import { DEFAULT_SAVE_AGAIN, parseSaveAgain } from "../../src/core/config.ts";
import type { Session, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const H = 3600_000;
const MIN = 60_000;
const HOST = "www.archiv-lhota.example";
const PAGE = (n: number | string) => `https://${HOST}/kniha/11?snimek=${n}`;
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-ukládá", STROM_DOWNLOAD_WAIT_MS: "0" };
/** Two scans: the same content twice is one image. */
const scan = (n: number) => path.join(import.meta.dirname, "..", "fixtures", "images", n % 2 ? "grey.jpg" : "base420.jpg");

type Save = { n: number; task: string; at: number; answer?: { saved: boolean; said?: string; at: number }; held?: boolean; taken?: number };

/**
 * A research with one book of an archive only the browser goes to, one task on it, on a clock that can be moved on.
 * `from`: where the clock begins — an operation's time never goes back in one process, so a test that compares one with
 * a session's own time begins after where the others got.
 */
async function lab(f: (x: {
  w: World;
  tree: () => Tree;
  task: () => Task;
  /** The clock moved on. */
  later: (ms: number) => void;
  /** One session of the agent on T1: its images given to the browser, `between`, the session over. */
  tries: (images?: string, between?: () => void | Promise<void>) => Promise<string>;
  saves: (change: (r: Save) => Save) => void;
  /** What its scripts said: saved — and no file came. */
  heldBack: () => void;
  came: (n: number) => void;
  /** What the person is asked or told to do about T1, anywhere. */
  persons: () => string[];
  queued: () => boolean;
}) => Promise<void>, from?: number): Promise<void> {
  const w = new World();
  let clock = fixedClock(from);
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    const file = path.join(w.dir, "archives-test.json");
    fs.writeFileSync(file, JSON.stringify({ archives: [{ host: HOST, name: "Archiv Lhota", level: "restricted", browserOnly: true, checked: "2026-11-01" }] }));
    w.env.STROM_ARCHIVES_FILE = file;
    assert.ok(grantWay(w.env, [HOST], "browser", { by: "terminal" }));
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    const downloads = path.join(w.dir, "Stažené soubory");
    fs.mkdirSync(downloads);
    await w.ok(["config", "set", "browser.downloads", downloads], { tty: true });
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", PAGE(1)]); // B1
    await w.ok(["task", "add", "Křest Jana", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T1
    const records = path.join(w.cwd, ".strom", "browser-saves.json");
    const tree = () => Tree.open(w.cwd, w.env);
    const task = () => tree().get<Task>("T0001")!;
    const saves = (change: (r: Save) => Save) => fs.writeFileSync(records, JSON.stringify((readJsonFile(records) as unknown as Save[]).map(change)));
    await f({
      w,
      tree,
      task,
      later: (ms) => {
        const at = Date.now() + ms;
        clock.stop();
        clock = fixedClock(at);
        Object.assign(w.env, clock.env);
      },
      tries: async (images = "5", between) => {
        await w.ok(["session", "start", "T1"], { env: AGENT });
        await w.ok(["media", "save", "T1", "--image", images, "--at", PAGE(/^\d+$/u.test(images) ? images : "{n}")], { env: AGENT });
        await between?.();
        await w.ok(["media", "add", "--inbox", "--waiting"], { env: AGENT });
        return (await w.ok(["session", "close", "--summary", "snímky se neuložily", "--next", "uložit je"], { env: AGENT })).out;
      },
      saves,
      heldBack: () => saves((r) => (r.taken === undefined ? { ...r, answer: { saved: true, at: Date.now() - 30_000 } } : r)),
      came: (n) => {
        const to = path.join(downloads, `${waitFileBase((readJsonFile(path.join(w.cwd, "strom.json")) as { id: string }).id, "T0001", n)}.jpg`);
        fs.copyFileSync(scan(n), to);
        const past = new Date(Date.now() - 2 * SETTLE_MS);
        fs.utimesSync(to, past, past);
      },
      persons: () => {
        const t = tree();
        return [...waitingFor(t).map((x) => `item ${x.item.on ?? x.item.id}`), ...archiveQuestions(t).map((q) => `question ${JSON.stringify(q)}`), ...loadArchives(w.env).pending.map((p) => `pending ${p.host}`), ...((waitingLines(t) ?? "").includes("T0001") ? ["line"] : [])];
      },
      queued: () => taskQueue(tree(), {}).some((t) => t.id === "T0001"),
    });
  } finally {
    clock.stop();
    w.cleanup();
  }
}

test("its script never ran: once more at once, then put aside 1 h, 6 h and 24 h, back in the queue by itself each time; only after the last try something to do by hand, with how many tries and since when", opts, () =>
  lab(async ({ w, task, later, tries, persons, queued }) => {
    await w.ok(["task", "add", "Jiný úkol", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
    const began = Date.now();
    await tries();
    assert.equal(task().state, "open", "the first time: again at once");
    assert.ok(queued());
    assert.deepEqual(persons(), []);

    for (const [i, hours] of [1, 6, 24].entries()) {
      const out = await tries();
      let t = task();
      assert.equal(t.state, "parked", `try ${i + 1}`);
      assert.equal(t.postponed?.tries, i + 1);
      assert.equal(t.postponed?.why, "stopped");
      assert.ok(Math.abs(Date.parse(t.postponed!.until!) - (Date.now() + hours * H)) < 2 * MIN, `${t.postponed!.until} (${hours} h)`);
      assert.match(out, /T0001: images 5 of B0001 did not come through the browser — put aside, tried again by itself from 2026-11-/u, out);
      assert.doesNotMatch(out, /waits for the user/u, out);
      assert.deepEqual(persons(), [], "nothing for the person");
      // put aside, said so where the task is seen
      assert.match(t.parkedReason!, /odloženo do .*zkusí se znovu/u);
      const shown = (await w.ok(["task", "show", "T1"])).out;
      assert.match(shown, /later {2}.*odloženo do .*comes back by itself then, nothing for the user/u, shown);
      assert.match((await w.ok(["task", "list", "--all"])).out, /T0001.*\[put aside, tried again 2026-11-\d\d \d\d:\d\d\]/u);
      // not before its time: the other task goes meanwhile
      later(hours * H - 5 * MIN);
      assert.equal(queued(), false, `not before ${hours} h`);
      assert.ok(taskQueue(Tree.open(w.cwd, w.env), {}).some((x) => x.id === "T0002"));
      later(6 * MIN);
      assert.ok(queued(), `after ${hours} h`);
      t = task();
      assert.equal(t.state, "parked", "nothing written for it: its time alone");
    }

    const last = await tries();
    const t = task();
    assert.equal(t.state, "waiting");
    assert.equal(t.postponed, undefined);
    assert.deepEqual(t.awaits?.images, "5");
    assert.match(t.waitingOn!, /snímky 5 knihy B0001 .*uložit ručně z https:\/\/www\.archiv-lhota\.example\/kniha\/11\?snimek=5/u);
    assert.match(t.waitingOn!, /pokusů: 4/u);
    assert.ok(Date.now() - began > 24 * H);
    assert.match(last, /T0001/u);
    assert.ok(persons().some((p) => p.startsWith("item ")), "now the person's");
    assert.ok(persons().includes("line"));
    assert.deepEqual(archiveQuestions(Tree.open(w.cwd, w.env)), [], "nothing held back: no downloads to allow");
    // … and stays so: nothing tries it again by itself
    later(48 * H);
    assert.deepEqual(resumeStoppedSaves(Tree.open(w.cwd, w.env)), []);
    assert.equal(task().state, "waiting");
  }));

test("the browser held the file back (said saved, no file): put aside the same, nothing asked; after the last try the one question of the archive, with the tries", opts, () =>
  lab(async ({ w, task, later, tries, heldBack, persons, queued }) => {
    for (const [i, hours] of [1, 6, 24].entries()) {
      await tries("5", heldBack);
      const t = task();
      assert.equal(t.state, "parked", `try ${i + 1}`);
      assert.equal(t.postponed?.why, "held");
      assert.equal(t.postponed?.tries, i + 1);
      assert.match(t.parkedReason!, /odloženo do .*, zkusí se znovu – prohlížeč zadržel soubory z webu/u);
      assert.deepEqual(persons(), [], "nothing for the person yet");
      later(hours * H + MIN);
      assert.ok(queued());
    }
    await tries("5", heldBack);
    const t = task();
    assert.equal(t.state, "waiting");
    assert.deepEqual(t.awaitsPermission?.hosts, [HOST]);
    const q = loadArchives(w.env).pending;
    assert.equal(q.length, 1);
    assert.equal(q[0]!.trouble?.kind, "downloads");
    assert.equal(q[0]!.trouble?.tries, 4);
    assert.ok(q[0]!.trouble?.since);
    assert.equal(archiveQuestions(Tree.open(w.cwd, w.env)).length, 1);
    assert.match(troubleText("cs", q[0]!.trouble!, true), /zkoušeno 4× od 18\. 11\./u);
  }));

test("an image saved meanwhile: the count begins anew and nothing by hand comes of it; the last one in, no trace of it is left", opts, () =>
  lab(async ({ task, later, tries, came, persons, queued }) => {
    await tries("5-6");
    await tries("5-6");
    assert.equal(task().postponed?.tries, 1);
    later(H + MIN);
    await tries("5-6");
    assert.equal(task().postponed?.tries, 2);
    later(6 * H + MIN);
    await tries("5-6", () => came(5));
    assert.equal(task().state, "open", "a part saved: it goes on at once");
    assert.equal(task().postponed, undefined);
    assert.ok(queued());
    // (the first try of what is left again: once more at once, then an hour)
    await tries("6");
    assert.equal(task().state, "open");
    await tries("6");
    assert.equal(task().postponed?.tries, 1);
    later(H + MIN);
    await tries("6", () => came(6));
    assert.notEqual(task().state, "waiting");
    assert.equal(task().postponed, undefined);
    assert.deepEqual(persons(), []);
  }));

test("what is a person's alone is never put aside nor tried again by itself: a wait handed over in the agent's words, a letter", opts, () =>
  lab(async ({ w, task, later, persons, queued }) => {
    await w.ok(["session", "start", "T1"], { env: AGENT });
    await w.ok(["media", "save", "T1", "--image", "5", "--at", PAGE(5)], { env: AGENT });
    await w.ok(["task", "wait", "T1", "--images", "B1:5", "--on", "stránka se neotevře: uložit ručně"], { env: AGENT });
    await w.ok(["session", "close", "--summary", "nejde to", "--next", "ručně"], { env: AGENT });
    for (const days of [0, 3]) {
      later(days * 24 * H);
      assert.deepEqual(resumeStoppedSaves(Tree.open(w.cwd, w.env)), []);
      assert.equal(task().state, "waiting");
      assert.equal(task().postponed, undefined);
      assert.equal(task().waitingOn, "stránka se neotevře: uložit ručně");
      assert.equal(queued(), false);
      assert.ok(persons().length);
    }
  }));

test("what an older strom had put on the person (downloads to be allowed): the question goes, the task is put aside or back with the agent by itself; the person's answers stay", opts, () =>
  lab(async ({ w, tree, task, later, heldBack, persons }) => {
    const id = (await w.ok(["session", "start", "T1", "--json"], { env: AGENT })).json.session.id as string;
    await w.ok(["media", "save", "T1", "--image", "5-9", "--at", PAGE("{n}")], { env: AGENT });
    heldBack();
    // as 1.49.0-beta.4 left it: the record marked, the archive's question, the wait in strom's words, its session gone
    const t0 = tree();
    t0.put({ ...task(), answers: [{ by: "person", asked: "povolit stahování", at: new Date().toISOString(), answer: "zkusit to znovu", via: "terminal" }], updated: new Date().toISOString() } as unknown as Task, { op: "task.edit", targets: ["T0001"], summary: "answer" });
    t0.commit("answer");
    assert.equal(askTrouble(w.env, tree(), archiveLevel(w.env, { url: PAGE(5), tree: tree(), readOnly: true }), { kind: "downloads", host: HOST }, { task: "T0001" }), true);
    const t1 = tree();
    t1.put({ ...t1.get<Session>(id)!, state: "interrupted", ended: new Date().toISOString() } as Session, { op: "session.close", targets: [id], summary: "over" });
    t1.commit("over");
    fs.rmSync(holdFile(w.cwd, id), { force: true });
    later(20 * MIN);
    resumeStoppedSaves(tree());
    const t = task();
    assert.equal(t.state, "parked");
    assert.equal(t.postponed?.tries, 1);
    assert.equal(t.awaitsPermission, undefined);
    assert.deepEqual(loadArchives(w.env).pending, []);
    assert.deepEqual(persons(), []);
    assert.equal(t.answers?.[0]?.answer, "zkusit to znovu");
  }));

test("strom run: nothing else to do but a task put aside over its images — one started for a session ends and says when, one that goes on by itself waits and takes the task once its time came", opts, () =>
  lab(async ({ w, tree, task, tries, heldBack }) => {
    const agent = path.join(w.dir, "agent.mjs");
    fs.writeFileSync(agent, `console.log(JSON.stringify({ type: "result", result: "ok" }));\n`);
    Object.assign(w.env, { STROM_RUNNER_SCRIPT: agent });
    await tries("5", heldBack);
    assert.equal(task().state, "parked");
    const one = await w.ok(["run", "--agent", "script", "--json"]);
    assert.equal(one.json.stop, "later", JSON.stringify(one.json));
    assert.match(one.json.stopped, /do .* není co dělat – snímky zbylých úkolů/u);
    assert.equal(one.json.sessions.length, 0);
    // its time in a moment: waited for, then taken
    const t0 = tree();
    const until = new Date(Date.now() + 2500).toISOString();
    t0.put({ ...task(), parkedUntil: until.slice(0, 10), postponed: { ...task().postponed!, until } } as Task, { op: "task.park", targets: ["T0001"], summary: "sooner" });
    t0.commit("sooner");
    const loop = await w.ok(["run", "--agent", "script", "--loop", "--max", "1", "--json"]);
    assert.equal(loop.json.sessions.length, 1, JSON.stringify(loop.json));
    assert.equal(loop.json.sessions[0].task, "T0001");
  }));

test("browser.again: the times between the tries are the user's to set; what is no list of times is refused", opts, () =>
  lab(async ({ w, task, later, tries, heldBack, persons }) => {
    assert.deepEqual(parseSaveAgain(DEFAULT_SAVE_AGAIN), [60, 360, 1440]);
    for (const bad of ["", "1m", "abc", "1h 40d", "0"]) assert.equal(parseSaveAgain(bad), undefined, bad);
    await w.ok(["config", "set", "browser.again", "20m 2h"], { tty: true });
    assert.notEqual((await w.run(["config", "set", "browser.again", "brzy"], { tty: true })).code, 0);
    for (const min of [20, 120]) {
      await tries("5", heldBack);
      assert.ok(Math.abs(Date.parse(task().postponed!.until!) - (Date.now() + min * MIN)) < 2 * MIN);
      later(min * MIN + MIN);
    }
    assert.deepEqual(persons(), []);
    await tries("5", heldBack);
    assert.equal(task().state, "waiting");
  }));

test("the bridge: a task put aside over its images is in the queue's put-aside ones with when it is tried again (later), in no list of what waits; woken by the person or given up, no trace of it is left", { skip: !hasGit || process.platform === "win32" }, () =>
  lab(async ({ w, task, tries, heldBack }) => {
    await tries("5-6", heldBack);
    const { get } = await import("./sync.helpers.ts");
    const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
    try {
      const q = JSON.parse((await get(`${url}/queue?state=parked`)).body) as { items: Record<string, unknown>[] };
      const item = q.items.find((x) => x.id === "T0001")!;
      const p = task().postponed!;
      assert.equal(item.state, "parked");
      assert.deepEqual(item.later, { at: p.until, tries: 1, since: p.since, recordset: "B0001", images: "5–6", says: task().parkedReason });
      const s = JSON.parse((await get(`${url}/status`)).body) as { waiting: { id: string }[] };
      assert.deepEqual(s.waiting.map((x) => x.id), []);
    } finally {
      await w.ok(["live", "stop"]);
    }
    await w.ok(["task", "wake", "T1"]);
    assert.equal(task().state, "open");
    assert.equal(task().postponed, undefined);
    await tries("5-6", heldBack);
    assert.equal(task().postponed?.tries, 1);
    await w.ok(["task", "drop", "T1", "--reason", "není třeba"]);
    assert.equal(task().postponed, undefined);
  }));

// ── sessions with nothing recorded, and a file left half downloaded ─────────

/** strom run's agent: `script` is its session (`strom(...args)` runs strom in it). */
function runner(w: World, script = ""): void {
  const agent = path.join(w.dir, "agent.mjs");
  const cli = path.join(import.meta.dirname, "..", "..", "src", "cli.ts");
  fs.writeFileSync(
    agent,
    `import { spawnSync } from "node:child_process";
const strom = (...args) => {
  const r = spawnSync(process.execPath, [${JSON.stringify(cli)}, ...args], { encoding: "utf8", env: { ...process.env, ...${JSON.stringify(AGENT)} } });
  if (r.status) { console.error(r.stdout + r.stderr); process.exit(3); }
};
${script}
console.log(JSON.stringify({ type: "result", result: "ok" }));
`,
  );
  Object.assign(w.env, { STROM_RUNNER_SCRIPT: agent });
}
const SAVES = `strom("media", "save", "T1", "--image", "5", "--at", ${JSON.stringify(PAGE(5))});`;
const idle = async (w: World) => {
  await w.ok(["session", "start", "T1"], { env: AGENT });
  await w.ok(["session", "close", "--summary", "nic", "--next", "dál", "--continue"], { env: AGENT });
};
const once = async (w: World) => (await w.run(["run", "--agent", "script", "--max", "1", "--json"])).json;
const IDLE = /sessions in a row recorded nothing/u;

test("a session with nothing recorded before one whose image was not saved: the task goes by its images' times alone, never parked with no time it comes back at — to the person only after all of them", opts, () =>
  lab(async ({ w, task, later, persons, queued }) => {
    runner(w, SAVES);
    await idle(w);
    await once(w);
    assert.equal(task().state, "open", `once more at once: ${task().parkedReason}`);
    for (const [i, hours] of [1, 6, 24].entries()) {
      await once(w);
      const t = task();
      assert.equal(t.state, "parked", `try ${i + 1}`);
      assert.doesNotMatch(t.parkedReason!, IDLE);
      assert.equal(t.postponed?.tries, i + 1);
      assert.ok(Math.abs(Date.parse(t.postponed!.until!) - (Date.now() + hours * H)) < 2 * MIN, `${hours} h`);
      assert.deepEqual(persons(), []);
      later(hours * H + MIN);
      assert.ok(queued());
    }
    await once(w);
    assert.equal(task().state, "waiting");
    assert.match(task().waitingOn!, /pokusů: 4/u);
  }));

test("the other order and by turns (image not saved, nothing recorded, image not saved): the session with its image not saved is counted among the idle ones neither then nor later", opts, () =>
  lab(async ({ w, tree, task, later, tries, queued }) => {
    runner(w);
    await tries();
    assert.equal(tree().list<Session>("session").at(-1)!.unsaved, "tried");
    await once(w); // the only idle one
    assert.equal(task().state, "open", task().parkedReason);
    await tries();
    assert.equal(task().postponed?.tries, 1);
    later(H + MIN);
    assert.ok(queued());
    // the second idle one: its images are still to come, so their next time — not the park without one
    await once(w);
    const t = task();
    assert.equal(t.state, "parked");
    assert.doesNotMatch(t.parkedReason!, IDLE);
    assert.equal(t.postponed?.tries, 2);
    assert.ok(Date.parse(t.postponed!.until!) > Date.now() + 5 * H);
    later(6 * H + MIN);
    assert.ok(queued());
  }));

test("two sessions with nothing recorded and no image to be saved: parked for a look, as ever", opts, () =>
  lab(async ({ w, task, later, queued }) => {
    runner(w);
    await idle(w);
    await once(w);
    const t = task();
    assert.equal(t.state, "parked");
    assert.match(t.parkedReason!, IDLE);
    assert.equal(t.parkedUntil, undefined);
    assert.equal(t.postponed, undefined);
    later(48 * H);
    assert.deepEqual(resumeStoppedSaves(Tree.open(w.cwd, w.env)), []);
    assert.equal(queued(), false);
  }));

test("parked so by an older strom: back in the queue where it recorded the images not saved, once; without that record left as it is", opts, () =>
  lab(async ({ w, tree, task, tries, queued }) => {
    /** As an older strom left T1: parked over its idle sessions, its sessions without what this one says of them. */
    const older = () => {
      const t = tree();
      for (const s of t.list<Session>("session").filter((x) => x.unsaved)) {
        const { unsaved: _u, ...rest } = s;
        t.put(rest as Session, { op: "session.close", targets: [s.id], summary: "as older" });
      }
      const { postponed: _p, parkedUntil: _n, ...rest } = task();
      t.put({ ...rest, state: "parked", parkedReason: "2 sessions in a row recorded nothing for it — needs a look (strom task show T0001)" } as Task, { op: "task.park", targets: ["T0001"], summary: "as older" });
      t.commit("as older");
    };
    await idle(w);
    older();
    assert.deepEqual(resumeStoppedSaves(tree()), [], "nothing recorded of images: not guessed");
    assert.equal(task().state, "parked");
    await w.ok(["task", "wake", "T1"]);
    await tries();
    older();
    assert.deepEqual(resumeStoppedSaves(tree()), ["T0001"]);
    assert.equal(task().state, "open");
    assert.equal(task().postponed?.images, "5");
    assert.ok(queued());
    assert.deepEqual(resumeStoppedSaves(tree()), [], "once");
    // a park of the person's own stays
    await w.ok(["task", "park", "T1", "--reason", "až na jaře"]);
    assert.deepEqual(resumeStoppedSaves(tree()), []);
    assert.equal(task().state, "parked");
  }));

/** The image's file half downloaded, last written to `ago` ms ago. */
const half = (w: World, ago: number): string => {
  const id = (readJsonFile(path.join(w.cwd, "strom.json")) as { id: string }).id;
  const file = path.join(w.dir, "Stažené soubory", `${waitFileBase(id, "T0001", 5)}.jpg.crdownload`);
  fs.writeFileSync(file, "půlka");
  const at = new Date(Date.now() - ago);
  fs.utimesSync(file, at, at);
  return file;
};

test("a file left half downloaded long ago is no download on its way: each try counts by the table, the file is left where it is", opts, () =>
  lab(async ({ w, task, later, tries, persons }) => {
    let file = "";
    const left = () => void (file = half(w, 10 * MIN));
    await tries("5", left);
    assert.equal(task().state, "open");
    for (const [i, hours] of [1, 6, 24].entries()) {
      await tries("5", left);
      assert.equal(task().state, "parked", `try ${i + 1}`);
      assert.equal(task().postponed?.tries, i + 1);
      later(hours * H + MIN);
    }
    await tries("5", left);
    assert.equal(task().state, "waiting");
    assert.ok(persons().length);
    assert.equal(fs.readFileSync(file, "utf8"), "půlka", "never deleted");
  }));

test("a download running now is waited for — neither put aside nor tried again meanwhile; once it stopped, it is a try that saved nothing", opts, () =>
  lab(async ({ w, tree, task, later, tries }) => {
    await tries();
    await tries("5", () => void half(w, 0));
    assert.equal(task().state, "waiting");
    half(w, 0);
    assert.deepEqual(resumeStoppedSaves(tree()), [], "still running");
    assert.equal(task().state, "waiting");
    later(3 * MIN);
    resumeStoppedSaves(tree());
    assert.equal(task().state, "parked");
    assert.equal(task().postponed?.tries, 1);
  }));

test("strom run: a download its session left running that stopped since is a try that saved nothing in the same run", opts, () =>
  lab(async ({ w, tree, task, tries }) => {
    await w.ok(["task", "add", "Jiný úkol", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]); // T2
    await tries();
    await tries("5", () => void half(w, 0));
    assert.equal(task().state, "waiting");
    half(w, 0);
    // the session of the other task outlives the download
    const file = half(w, 0);
    runner(w, `import fs from "node:fs";\nconst at = new Date(Date.now() - 600000);\nfs.utimesSync(${JSON.stringify(file)}, at, at);`);
    await w.run(["run", "--agent", "script", "--max", "2", "--json"]);
    assert.equal(tree().get<Task>("T0002")!.type, "task");
    assert.equal(task().state, "parked");
    assert.equal(task().postponed?.tries, 1);
    assert.ok(fs.existsSync(file));
  }));

test("strom refused to the agent three sessions in a row on a task with images to be saved: parked for it, and back by itself at their next time", { skip: !hasGit || process.platform === "win32" }, () =>
  lab(async ({ w, task, later, tries, queued }) => {
    await tries();
    await tries();
    later(H + MIN);
    const bin = path.join(w.dir, "bin");
    fs.mkdirSync(bin, { recursive: true });
    const events = [
      { type: "thread.started", thread_id: "t" },
      { type: "item.completed", item: { type: "command_execution", command: `"C:\\WINDOWS\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -Command 'strom.cmd session close --done x'`, aggregated_output: "error: no permission to write into .git — run this strom command outside the agent's sandbox", exit_code: 1, status: "failed" } },
      { type: "turn.completed", usage: { input_tokens: 100, cached_input_tokens: 0, output_tokens: 9 } },
    ];
    fs.writeFileSync(path.join(bin, "codex"), `#!/bin/sh\ncat > /dev/null\ncat <<'EOT'\n${events.map((e) => JSON.stringify(e)).join("\n")}\nEOT\n`, { mode: 0o755 });
    w.env.PATH = `${bin}:${w.env.PATH ?? process.env.PATH}`;
    for (let i = 0; i < 3; i++) await w.run(["run", "--agent", "codex", "--max", "1", "--json"]);
    const t = task();
    assert.equal(t.state, "parked");
    assert.equal(t.parkedFor, "denied");
    assert.equal(t.postponed?.tries, 2);
    assert.ok(t.parkedUntil);
    later(6 * H + MIN);
    assert.ok(queued());
  }, Date.parse("2026-12-10T12:00:00Z")));
