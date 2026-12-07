// An archive's limit used up for longer than BACKGROUND_OFFER_MS (15 min) stops no agent — found in a live run
// (7. 12.): a fetch ended at an hourly cap (exit 7, free in 25 minutes) and the agent slept 25 minutes, its session
// standing. Where a fetch in the background can wait for it, the foreground waits no longer than that and says the
// ready command with --background (data.background) and other work meanwhile; where it cannot (the person's browser),
// other work and the next task. A wait of 15 minutes or less: as before. A local archive; nothing is slept.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { netFile, opts, robotsReadToday, world } from "./connectors.helpers.ts";
import { pluginDir, readJsonFile } from "../helpers.ts";
import { testHooks } from "../../src/core/net.ts";
import { BACKGROUND_OFFER_MS } from "../../src/commands/connectors.ts";
import { fixedClock } from "../fixed-clock.ts";

// the times said (until when, how many minutes) on a fixed clock, away from midnight
const fixed = fixedClock();
after(() => fixed.stop());

/** The archive's terms: two requests an hour — both used `ago` ms back (the cap frees an hour after the first). */
function capUsed(w: Parameters<typeof netFile>[0], ago: number, keep = 2): number {
  const file = path.join(pluginDir(w, "zkusebni"), "connector.json");
  const m = readJsonFile(file);
  fs.writeFileSync(file, JSON.stringify({ ...m, policy: { ...m.policy, pace: { perHour: 2, source: "the archive's terms of use" } } }, null, 2));
  robotsReadToday(w); // the hour counts the archive's requests: its robots.txt read today already
  const at = Date.now() - ago;
  const net = JSON.parse(fs.readFileSync(netFile(w), "utf8"));
  fs.writeFileSync(netFile(w), JSON.stringify({ ...net, recent: [at, at + 1000].slice(0, keep), last: at + 1000 }));
  return at + 3600_000;
}

async function inSession(w: Awaited<ReturnType<typeof world>>["w"], base: string): Promise<void> {
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", `${base}/book/5359`]); // B0001
  await w.ok(["task", "add", "Křest Prokopa Lhotáka", "--level", "locate", "--where", "B1", "--why", "zkouška", "--done-when", "hotovo"]);
  await w.ok(["session", "start", "T1"]);
}

test("BACKGROUND_OFFER_MS: a quarter of an hour", () => {
  assert.equal(BACKGROUND_OFFER_MS, 15 * 60_000);
});

test("fetch at an hourly cap free in 16 min, in a session: exit 7 at once with the ready --background command — no sleeping; 10 min: waited for as before", opts, async () => {
  const { w, a } = await world();
  await inSession(w, a.base);
  let clock = Date.now();
  const slept: number[] = [];
  testHooks.now = () => clock;
  testHooks.sleep = async (ms) => void (slept.push(ms), (clock += ms));
  try {
    capUsed(w, 44 * 60_000);
    const r = await w.run(["fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1"]);
    assert.equal(r.code, 7, r.out + r.err);
    assert.deepEqual(slept.filter((ms) => ms > 60_000), [], "the foreground waits no longer than 15 min");
    assert.match(r.out, /→ the archive's limit is used up until (\d{4}-\d\d-\d\d )?\d\d:\d\d \(1[67] min\)/);
    assert.ok(r.out.includes("next: start the fetch in the background now — strom fetch zkusebni 5359 --images 1-2 --recordset B0001 --background — it waits for the archive by itself"), r.out);
    assert.match(r.out, /meanwhile other work: what needs nothing more from the archive .*; no sleeping, no waiting for it/);
    assert.equal(a.hits.filter((h) => h.startsWith("/img/")).length, 0, "nothing beyond the cap");
    // --json: the command ready to run, what to do meanwhile
    const j = await w.run(["fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1", "--json"]);
    assert.equal(j.code, 7);
    const data = JSON.parse(j.out) as { background?: string; next?: string; retryAt: string };
    assert.equal(data.background, "strom fetch zkusebni 5359 --images 1-2 --recordset B0001 --background");
    assert.match(data.next ?? "", /no sleeping/);
    // free in 10 min: waited for by itself, then on — as before, nothing offered
    capUsed(w, 50 * 60_000);
    slept.length = 0;
    const soon = await w.run(["fetch", "zkusebni", "5359", "--images", "1", "--recordset", "B1"]);
    assert.equal(soon.code, 0, soon.out + soon.err);
    assert.match(soon.err, /its hourly cap is used up — strom waits until (\d{4}-\d\d-\d\d )?\d\d:\d\d \(1[01] min\), then goes on by itself \(it waits at most 15 min\)/);
    assert.ok(slept.some((ms) => ms > 9 * 60_000), slept.join(","));
    assert.doesNotMatch(soon.out, /--background/);
    assert.match(soon.out, /1 image of B0001 \(images 1\) fetched and registered/);
  } finally {
    testHooks.now = undefined;
    testHooks.sleep = undefined;
  }
  w.cleanup();
});

test("fetch through the person's browser at an hourly cap free in 16 min: no fetch in the background there — other work and the next task, no sleeping", opts, async () => {
  const { w, a, dir } = await world();
  const manifest = path.join(dir, "connector.json");
  const m = readJsonFile(manifest);
  fs.writeFileSync(manifest, JSON.stringify({ ...m, can: [...m.can, "locate"], routes: ["direct", "browser"] }));
  await w.ok(["connector", "use", "zkusebni", "--via", "browser"]);
  await inSession(w, a.base);
  // one request of the hour used 44 min ago: the book's page takes the other, nothing left for the browser
  capUsed(w, 44 * 60_000, 1);
  const r = await w.run(["fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1"]);
  assert.equal(r.code, 7, r.out + r.err);
  assert.match(r.out, /nothing planned: 2 requests to 127\.0\.0\.1 in the last hour — its hourly cap; try again at/);
  assert.match(r.out, /→ the archive's limit is used up: try again at (\d{4}-\d\d-\d\d )?\d\d:\d\d, not sooner \(strom fetch zkusebni 5359 --images 1-2 --recordset B0001\); meanwhile other work: what needs nothing from the archive, or the next task — strom session close --continue --summary "…" --next "…", then strom task next — no sleeping, no asking again sooner/);
  assert.doesNotMatch(r.out, /--background/);
  capUsed(w, 44 * 60_000, 1);
  const j = await w.run(["fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1", "--json"]);
  assert.equal(j.code, 7);
  const data = JSON.parse(j.out) as { background?: string; next?: string };
  assert.equal(data.background, undefined);
  assert.match(data.next ?? "", /^other work: .*strom task next — no sleeping/);
  w.cleanup();
});

test("a search of the catalogue in a session at an hourly cap free in 16 min: exit 7 at once, other work — no session stands in it (1207)", opts, async () => {
  const { w, a } = await world();
  await inSession(w, a.base);
  let clock = Date.now();
  const slept: number[] = [];
  testHooks.now = () => clock;
  testHooks.sleep = async (ms) => void (slept.push(ms), (clock += ms));
  try {
    capUsed(w, 44 * 60_000);
    const r = await w.run(["fetch", "zkusebni", "--find", "Lhota", "--years", "1784-1820"]);
    assert.equal(r.code, 7, r.out + r.err);
    assert.deepEqual(slept.filter((ms) => ms > 60_000), [], "the session waits no longer than 15 min");
    assert.match(r.out, /other work: what needs nothing from the archive, or the next task — strom session close --continue/);
    assert.doesNotMatch(r.out, /--background/);
    assert.equal(a.hits.filter((h) => h.startsWith("/catalog")).length, 0, "nothing beyond the cap");
    // outside a session: waited for as before (a person at a terminal, up to 30 min)
    await w.ok(["session", "close", "--continue", "--summary", "s", "--next", "n", "--reason", "r"]);
    capUsed(w, 44 * 60_000);
    slept.length = 0;
    const out = await w.run(["fetch", "zkusebni", "--find", "Lhota", "--years", "1784-1820"]);
    assert.equal(out.code, 0, out.out + out.err);
    assert.ok(slept.some((ms) => ms > 15 * 60_000), slept.join(","));
  } finally {
    testHooks.now = undefined;
    testHooks.sleep = undefined;
  }
  w.cleanup();
});
