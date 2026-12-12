// A tree for the app made on a large research takes minutes (K071: the app gave up after 120 s, the bridge still making
// it). The bridge says it is making one (feature ged.building): GET /ged.state at once, never waiting for the making or
// /status, and the event ged on /events as a making starts and ends; the log says how long each making took and what it
// made; the cost line says what the inbox's looks took.

import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { World, bridgeLogSince, hasGit, until } from "../helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const APP = "https://beta.stromapp.info";

type Info = { url: string };
type Got = { code: number; body: string; ms: number };
type GedState = { building: boolean; phase?: string; since?: string; ms?: number; head?: string; images?: string; last?: { head: string; images: string; ms: number; at: string } };

function get(url: string): Promise<Got> {
  const t = performance.now();
  return new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, headers: { Origin: APP, "X-Strom-App-Version": "3.37.1" } }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve({ code: res.statusCode ?? 0, body, ms: performance.now() - t }));
    });
    req.on("error", reject);
    req.end();
  });
}

/** The events the bridge sends on /events, as they come (closed by `end`). */
function follow(url: string): { events: { event: string; data: string }[]; end: () => void } {
  const events: { event: string; data: string }[] = [];
  let rest = "";
  const req = http.request(`${url}/events`, { agent: false, headers: { Origin: APP, "X-Strom-App-Version": "3.37.1" } }, (res) => {
    res.setEncoding("utf8");
    res.on("data", (c: string) => {
      rest += c;
      for (let i = rest.indexOf("\n\n"); i >= 0; i = rest.indexOf("\n\n")) {
        const block = rest.slice(0, i);
        rest = rest.slice(i + 2);
        const event = /^event: (.*)$/mu.exec(block)?.[1];
        const data = /^data: (.*)$/mu.exec(block)?.[1];
        if (event && data !== undefined) events.push({ event, data });
      }
    });
    res.on("error", () => undefined);
  });
  req.on("error", () => undefined);
  req.end();
  return { events, end: () => req.destroy() };
}

test("a tree for the app being made: /ged.state says so at once, the event ged as it starts and ends; the log says what it took (K071)", opts, async () => {
  const w = new World();
  let events: ReturnType<typeof follow> | undefined;
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Matěj /Lhoták/", "--sex", "M", "--born", "1850"]);
    const pause = 3000;
    const started = Date.now();
    const info = (await w.ok(["live", "start", "--json"], { env: { STROM_TEST_GED_MS: String(pause), STROM_LIVE_COST_MS: "1000", STROM_LIVE_QUIET_MS: "0" } })).json as Info;
    await until("/status made", async () => (await get(`${info.url}/status?poll=1`)).code === 200, { ms: 60_000 });
    const status = JSON.parse((await get(`${info.url}/status?poll=1`)).body) as { features: string[] };
    assert.ok(status.features.includes("ged.building"), "feature ged.building");

    // nothing made yet
    const idle = await get(`${info.url}/ged.state`);
    assert.equal(idle.code, 200, idle.body);
    assert.deepEqual(JSON.parse(idle.body), { building: false });

    events = follow(info.url);
    await until("following", async () => events!.events.some((e) => e.event === "hello"), { ms: 30_000 });
    const tree = get(`${info.url}/tree.ged?images=ref`);
    // while it is made: said at once (a budget, never the making's time)
    let state: GedState = { building: false };
    let asked: Got | undefined;
    await until("making said", async () => {
      asked = await get(`${info.url}/ged.state`);
      state = JSON.parse(asked.body) as GedState;
      return state.building && state.phase === "making";
    }, { ms: 30_000, every: 100 });
    assert.ok(asked!.ms < pause / 2, `/ged.state answered in ${Math.round(asked!.ms)} ms while the making is held ${pause} ms`);
    assert.equal(state.images, "ref");
    assert.match(state.head ?? "", /^[0-9a-f]{40}$/u);
    assert.ok(Date.parse(state.since ?? "") > 0, `since ${state.since}`);
    // /status is not held by it either
    const meanwhile = await get(`${info.url}/status?poll=1`);
    assert.equal(meanwhile.code, 200);
    assert.ok(meanwhile.ms < pause / 2, `/status answered in ${Math.round(meanwhile.ms)} ms meanwhile`);

    const got = await tree;
    assert.equal(got.code, 200);
    assert.match(got.body, /Lhoták/u);
    const after = JSON.parse((await get(`${info.url}/ged.state`)).body) as GedState;
    assert.equal(after.building, false);
    assert.equal(after.last?.head, state.head);
    assert.equal(after.last?.images, "ref");
    assert.ok((after.last?.ms ?? 0) >= pause, `the last one took ${after.last?.ms} ms`);

    // the event ged as it started and ended
    await until("the event ged of its end", () => events!.events.some((e) => e.event === "ged" && JSON.parse(e.data).building === false), { ms: 30_000 });
    const geds = events.events.filter((e) => e.event === "ged").map((e) => JSON.parse(e.data) as GedState);
    assert.equal(geds[0]?.building, true);
    assert.equal(geds[0]?.phase, "making");
    assert.equal(geds.at(-1)?.head, state.head);

    // the log: what the making took and made; the cost line with the inbox's looks
    await until("the cost line", () => bridgeLogSince(w.cwd, started - 1000).some((l) => /cost of \d+ min/u.test(l)), { ms: 30_000, state: () => bridgeLogSince(w.cwd, started - 1000).slice(-15).join("\n") });
    const log = bridgeLogSince(w.cwd, started - 1000).join("\n");
    assert.match(log, /the tree's file for app 3\.37\.1 \(images ref\) made in [\d.]+ s \(built [\d.]+ s, its images [\d.]+ s\): \d+ records, \d+ images, [\d.]+ MB/u);
    assert.match(log, /cost of \d+ min: [^\n]*; inbox looked at \d+× \(\d+ ms[^\n]*\d+ folder scans, \d+ kept\)/u);
  } finally {
    events?.end();
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
