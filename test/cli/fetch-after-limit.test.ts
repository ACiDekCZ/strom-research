// Images that come only after an archive's limit (1207): a fetch in the background waits for it, and nothing stands in
// for them meanwhile — strom read of them ends at once (exit 7, the time they come after, other work), the output of the
// fetch says so in place of "read them as they come", and strom run neither ends nor parks the task while its fetch is
// at work: it waits for it when nothing else is left, then takes the task up again.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { netFile, opts, robotsReadToday, scans } from "./connectors.helpers.ts";
import { World, fakeConnector, pluginDir, readJsonFile, until } from "../helpers.ts";
import { FETCH, Started } from "../bridges.ts";
import { BACKGROUND_OFFER_MS } from "../../src/commands/connectors.ts";
import { fixedClock } from "../fixed-clock.ts";

const fixed = fixedClock();
const started = new Started();
after(() => {
  started.end();
  fixed.stop();
});

/** An archive of book 5359: each image its own file, answered once `ready()` says so (else at once). */
async function bookArchive(ready: () => boolean = () => true): Promise<{ base: string; hits: string[]; close: () => Promise<void> }> {
  const scan = fs.readFileSync(path.join(scans, "s0001.jpg"));
  const hits: string[] = [];
  const s = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    hits.push(u.pathname);
    const img = /^\/img\/5359\/(\d+)\.jpg$/.exec(u.pathname);
    if (!img) return void res.writeHead(404).end();
    const since = Date.now();
    const answer = () => {
      if (!ready() && Date.now() - since < 120_000) return void setTimeout(answer, 50);
      const note = Buffer.from(`image ${img[1]}`);
      const com = Buffer.from([0xff, 0xfe, 0, note.length + 2]);
      res.writeHead(200, { "content-type": "image/jpeg" }).end(Buffer.concat([scan.subarray(0, 2), com, note, scan.subarray(2)]));
    };
    answer();
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, hits, close: () => new Promise<void>((r) => s.close(() => r())) };
}

async function setUp(archive: { base: string }): Promise<World> {
  const w = new World();
  await w.withTree();
  Object.assign(w.env, fixed.env, { STROM_LANG: "en" });
  await fakeConnector(w, "zkusebni", archive.base);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism"]);
  await w.ok(["task", "add", "Křest Prokopa Lhotáka", "--level", "locate", "--where", "B1", "--why", "zkouška", "--done-when", "hotovo"]);
  return w;
}

/** The mark of a fetch at work (this process: alive) that waits for the archive's limit until `waitUntil`. */
function waitingMark(w: World, images: number[], waitUntil: number): void {
  const dir = path.join(w.cwd, ".strom", "fetch");
  fs.mkdirSync(dir, { recursive: true });
  const mark = { pid: process.pid, host: os.hostname(), at: new Date().toISOString(), recordset: "B0001", connector: "zkusebni", book: "5359", images, registered: 0, waitUntil, background: true };
  fs.writeFileSync(path.join(dir, `active-B0001.${process.pid}.json`), JSON.stringify(mark));
}

/** A reader that answers each image with nothing found. */
function reader(w: World): string {
  const file = path.join(w.dir, "reader.mjs");
  fs.writeFileSync(file, `const p = process.env.STROM_PROMPT ?? "";\nfor (const m of p.matchAll(/^- (M\\d{4}) · image (\\d+)/gm)) console.log("## Image " + m[2] + " · " + m[1] + "\\nresult: nothing\\n");\n`);
  return file;
}

test("strom read of images a fetch brings only after the archive's limit: exit 7 at once, the time they come after; those here read, the rest said", opts, async () => {
  const a = await bookArchive();
  const w = await setUp(a);
  try {
    await w.ok(["fetch", "zkusebni", "5359", "--images", "1-3", "--recordset", "B1"]);
    const free = Date.now() + 20 * 60_000;
    waitingMark(w, [4, 5, 6], free);
    w.env.STROM_RUNNER_SCRIPT = reader(w);
    // nothing of them here: no waiting at all — exit 7, other work
    const t0 = Date.now();
    const none = await w.run(["read", "B1", "--images", "4-6", "--question", "Křty Lhotáků", "--agent", "script", "--no-index"]);
    assert.equal(none.code, 7, none.out + none.err);
    assert.ok(Date.now() - t0 < BACKGROUND_OFFER_MS / 30, "ended at once");
    assert.match(none.err, /nothing to read now: images 4–6 of B0001 come only after (\d{4}-\d\d-\d\d )?\d\d:\d\d: the fetch at work waits for the archive's limit until then/);
    assert.match(none.err, /meanwhile other work: what needs nothing more from the archive/);
    assert.match(none.err, /no sleeping, no waiting for them/);
    const j = await w.run(["read", "B1", "--images", "4-6", "--question", "Křty Lhotáků", "--agent", "script", "--no-index", "--json"]);
    assert.equal(j.code, 7);
    const err = JSON.parse(j.out || j.err) as { error?: { code?: string; details?: { images?: number[]; retryAt?: string } }; code?: string; details?: { images?: number[] } };
    const e = err.error ?? (err as never);
    assert.equal(e.code, "read.later");
    assert.deepEqual(e.details?.images, [4, 5, 6]);
    // those here read, the rest said with the time — never waited for
    const some = await w.ok(["read", "B1", "--images", "1-6", "--question", "Křty Lhotáků", "--agent", "script", "--no-index"]);
    assert.match(some.out, /^read 3 images/m);
    assert.match(some.out, /4–6 come only after (\d{4}-\d\d-\d\d )?\d\d:\d\d \(the fetch waits for the archive's limit until then/);
    // a fetch waiting a short while (under 15 min) is waited for as before: not said to come later
    waitingMark(w, [4, 5, 6], Date.now() + 5 * 60_000);
    const soon = await w.run(["read", "B1:4", "--question", "Křty", "--agent", "script"]);
    assert.doesNotMatch(soon.out + soon.err, /come only after/);
  } finally {
    fs.rmSync(path.join(w.cwd, ".strom", "fetch"), { recursive: true, force: true });
    w.cleanup();
    await a.close();
  }
});

test("fetch --background at an archive's limit far off: the images come after it — no \"read them as they come\"", opts, async () => {
  const a = await bookArchive();
  const w = await setUp(a);
  try {
    // two requests an hour, both used 44 min ago: the archive takes nothing for 16 min
    const file = path.join(pluginDir(w, "zkusebni"), "connector.json");
    const m = readJsonFile(file);
    fs.writeFileSync(file, JSON.stringify({ ...m, policy: { ...m.policy, pace: { perHour: 2, source: "the archive's terms of use" } } }, null, 2));
    robotsReadToday(w);
    const at = Date.now() - 44 * 60_000;
    fs.writeFileSync(netFile(w), JSON.stringify({ ...JSON.parse(fs.readFileSync(netFile(w), "utf8")), recent: [at, at + 1000], last: at + 1000 }));
    await w.ok(["session", "start", "T1"]);
    const r = await w.ok(["fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1", "--background"]);
    const pid = Number(/pid (\d+)/.exec(r.out)?.[1]);
    started.add(pid, FETCH, w.dirs());
    assert.match(r.out, /the archive takes nothing before (\d{4}-\d\d-\d\d )?\d\d:\d\d \(its limit used up\): the images come only after it — the fetch waits for it by itself; strom read of them before then ends at once/);
    assert.match(r.out, /Meanwhile other work: what needs nothing more from the archive \(the fetch stops when this session closes\); no sleeping, no waiting for them/);
    assert.doesNotMatch(r.out, /read them as they come/);
    assert.match(r.out, /once they are here: strom read B0001 --images 1-2/);
    await w.ok(["fetch", "--stop", "B0001"]);
    assert.equal(a.hits.filter((h) => h.startsWith("/img/")).length, 0, "nothing beyond the cap");
  } finally {
    started.end();
    w.cleanup();
    await a.close();
  }
});

test("strom run: a session that fetches in the background and hands the task back — the run waits for the fetch, then takes the task up again; never parked, the fetch never stopped", opts, async () => {
  let w: World | undefined;
  // the images are answered once the first session closed: the fetch is at work when its session ends, however fast
  const first = () => !!w && fs.existsSync(path.join(w.cwd, "data", "sessions", "N0001.json")) && readJsonFile(path.join(w.cwd, "data", "sessions", "N0001.json")).state !== "open";
  const a = await bookArchive(first);
  w = await setUp(a);
  try {
    await w.ok(["allow", "host", "127.0.0.1", "--pace", "0.5"], { tty: true, answers: ["y"] });
    w.env.STROM_RUNNER_SCRIPT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
    w.env.AGENT_MODE = "fetch-background";
    const r = await w.ok(["run", "--agent", "script", "--json"]);
    assert.deepEqual(r.json.sessions.map((s: { task: string }) => s.task), ["T0001", "T0001"], r.err);
    assert.match(r.err, /waiting for the fetch in the background of T0001 \(B0001: \d of 2 images here\) — the task comes back once it ended/);
    assert.equal(readJsonFile(path.join(w.cwd, "data", "tasks", "T0001.json")).state, "done");
    assert.equal((await w.ok(["media", "list", "--recordset", "B1", "--json"])).json.total, 2);
    const status = (await w.ok(["fetch", "--status", "--json"])).json as { ended: { stopped?: string; registered: number[] }[] };
    assert.ok(status.ended.every((e) => !e.stopped), JSON.stringify(status.ended));
    await until("its process gone", () => !(w!.env && fs.existsSync(path.join(w!.cwd, ".strom", "fetch")) && fs.readdirSync(path.join(w!.cwd, ".strom", "fetch")).some((f) => f.startsWith("active-"))), { every: 50 });
  } finally {
    started.end();
    w.cleanup();
    await a.close();
  }
});
