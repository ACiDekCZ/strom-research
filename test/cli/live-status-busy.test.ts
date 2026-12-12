// The bridge's /status when its making takes long (core/livestatus.ts): found 2026-12-08, the first /status after the
// bridge started took 327 s and the app (its patience 15 s, then "stuck" after three) said the research does not answer.
// Now an ask with nothing made to stand for it is answered 503 research.busy with Retry-After within a bound, the making
// goes on and the next ask has it; /status goes before the /log asked earlier on the same thread; a job that took long
// says in the bridge's log what it waited for (the thread's steps, a lock or git among them).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { World, bridgeLogSince, hasGit, until } from "../helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const APP = "https://beta.stromapp.info";

type Info = { url: string };
type Got = { code: number; body: string; retry?: string; ms: number; end: number };

function get(url: string): Promise<Got> {
  const t = performance.now();
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, headers: { Origin: APP } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => (body += c));
      res.on("end", () => {
        const end = performance.now();
        resolve({ code: res.statusCode ?? 0, body, retry: res.headers["retry-after"] as string | undefined, ms: end - t, end });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

test("the first /status after the start, its making slow: answered busy (503, Retry-After) within the bound, made meanwhile, the log says what it waited for", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M", "--born", "1850"]);
    // each job of the thread of /status held 4 s (as a lock waited for would hold it); told busy after 1 s
    const pause = 4000;
    const started = Date.now();
    const info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_STATUS_MS: String(pause), STROM_LIVE_STATUS_BUSY_MS: "1000", STROM_LIVE_STATUS_SLOW_MS: "2000" } })).json as Info;
    const first = await get(`${info.url}/status?poll=1`);
    assert.equal(first.code, 503, first.body);
    const said = JSON.parse(first.body) as { code: string; retry: number };
    assert.equal(said.code, "research.busy");
    assert.equal(first.retry, String(said.retry));
    assert.ok(said.retry >= 1 && said.retry <= 30, `Retry-After ${said.retry}`);
    // a budget, not fixed time: never left waiting for the making (held, it would wait the whole pause)
    assert.ok(first.ms < pause * 0.75, `the first /status waited ${Math.round(first.ms)} ms of the making's ${pause} ms`);
    // a part and the glance are told busy the same way
    const part = await get(`${info.url}/status/waiting`);
    assert.ok(part.code === 503 || part.code === 200, `${part.code} ${part.body}`);
    if (part.code === 503) assert.equal(JSON.parse(part.body).code, "research.busy");
    // the making went on: an ask a while later has it, whole
    let got: Got = first;
    await until("/status made", async () => (got = await get(`${info.url}/status?poll=1`)).code === 200, { ms: 30_000 });
    const status = JSON.parse(got.body) as { persons: number; tree: { name: string } };
    assert.equal(status.persons, 1);
    assert.equal(status.tree.name, "Lhotákovi");
    // the log: the ask told busy, what the thread was at then; the job that took long, what it waited for
    const log = bridgeLogSince(w.cwd, started - 1000).join("\n");
    // (what the thread is at is said when it began a step: under load it may not have begun one within the bound)
    assert.match(log, /\/status[^\n]* \(the first since the start\) not made in [\d.]+ s: answered busy \(503, again in \d+ s\), still made — the thread on \/status[^\n]*/u);
    assert.match(log, /\/status[^\n]* took [\d.]+ s: [^\n]*made in [\d.]+ s \(total [\d.]+ s · test pause [\d.]+ s/u);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("/status goes before the /log of the Diary asked before it: the thread's jobs in turn, /status first", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M", "--born", "1850"]);
    const pause = 1500;
    const info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_STATUS_MS: String(pause) } })).json as Info;
    // the app's Diary reads four periods (each a job of the thread), then asks /status
    const periods = [1, 2, 3, 4].map((d) => get(`${info.url}/log?since=2026-0${d}-01T00:00:00Z&until=2026-0${d}-28T00:00:00Z`));
    await new Promise((r) => setTimeout(r, 100));
    const status = await get(`${info.url}/status?poll=1`);
    const logs = await Promise.all(periods);
    assert.equal(status.code, 200, status.body);
    for (const l of logs) assert.equal(l.code, 200, l.body);
    // made before the periods that waited: answered before the last of them (in their turn it would come after them all)
    const last = Math.max(...logs.map((l) => l.end));
    assert.ok(status.end < last, `/status answered ${Math.round(last - status.end)} ms after the last period`);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("a bridge started again answers its first /status at once from what the one before made of the research as it is (K071); changed, made anew; ended, nothing made on its own thread", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M", "--born", "1850"]);
    const started = Date.now();
    let info = (await w.ok(["live", "start", "--json"])).json as Info;
    const made = await get(`${info.url}/status?poll=1`);
    assert.equal(made.code, 200, made.body);
    // kept for the next bridge (written after it was made)
    const kept = `${w.cwd}/.strom/live-status.json`;
    await until("/status kept", () => fs.existsSync(kept), { ms: 10_000 });
    // the last 24 hours, worked out after the first /status was answered, kept with it (written again once worked out)
    const recentKept = () => {
      try {
        return (JSON.parse(fs.readFileSync(kept, "utf8")) as { more?: { recent?: { value?: { head?: string } } | null } }).more?.recent?.value;
      } catch {
        return undefined;
      }
    };
    await until("the last 24 hours kept", () => !!recentKept(), { ms: 10_000 });
    await w.ok(["live", "stop"]);

    // started again, each making of /status held 4 s (a long research), told busy after 1 s: never busy, never waited
    const pause = 4000;
    info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_STATUS_MS: String(pause), STROM_LIVE_STATUS_BUSY_MS: "1000" } })).json as Info;
    const first = await get(`${info.url}/status?poll=1`);
    assert.equal(first.code, 200, first.body);
    assert.ok(first.ms < pause * 0.5, `the first /status waited ${Math.round(first.ms)} ms of the making's ${pause} ms`);
    const said = JSON.parse(first.body) as { persons: number; tree: { name: string }; head: string; recent?: { head: string; persons: { added: number } } };
    assert.equal(said.persons, 1);
    assert.equal(said.tree.name, "Lhotákovi");
    // the last 24 hours said at once too, of the very commit (found 11 December 2026: missing in 7 restarts of 9)
    assert.equal(said.recent?.head, said.head, first.body.slice(0, 400));
    assert.equal(said.recent?.persons.added, 1);
    // the research changed: made anew (what the bridge before made is never said for another state)
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--born", "1852"]);
    let got: Got = first;
    await until("/status made anew", async () => {
      got = await get(`${info.url}/status?poll=1`);
      return got.code === 200 && (JSON.parse(got.body) as { persons: number }).persons === 2;
    }, { ms: 30_000 });
    // ended while it makes (the research changed again): nothing made on the bridge's own thread instead
    await w.ok(["person", "add", "Jan /Lhota/", "--sex", "M", "--born", "1878"]);
    await get(`${info.url}/status?poll=1`);
    await w.ok(["live", "stop"]);
    const log = bridgeLogSince(w.cwd, started - 1000).join("\n");
    assert.doesNotMatch(log, /made on the bridge's/u);

    // the research changed since what was kept was made (Jan came after it): never said for it, made as for a first bridge
    info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_STATUS_MS: String(pause), STROM_LIVE_STATUS_BUSY_MS: "1000" } })).json as Info;
    const changed = await get(`${info.url}/status?poll=1`);
    assert.equal(changed.code, 503, changed.body);
    await until("/status made", async () => (got = await get(`${info.url}/status?poll=1`)).code === 200, { ms: 30_000 });
    assert.equal((JSON.parse(got.body) as { persons: number }).persons, 3);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("what a bridge kept is not believed of another strom or another research, nor whole when damaged", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M", "--born", "1850"]);
    const kept = `${w.cwd}/.strom/live-status.json`;
    fs.mkdirSync(`${w.cwd}/.strom`, { recursive: true });
    for (const text of [JSON.stringify({ stamp: "0.0.1\nelsewhere", made: { "": { key: "x", at: 1, full: "{}", lite: "{}", parts: {} } } }), "{"]) {
      fs.writeFileSync(kept, text);
      const info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_STATUS_MS: "3000", STROM_LIVE_STATUS_BUSY_MS: "500" } })).json as Info;
      const first = await get(`${info.url}/status?poll=1`);
      assert.equal(first.code, 503, "nothing to stand for it: made as for a first bridge");
      await w.ok(["live", "stop"]);
    }
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
