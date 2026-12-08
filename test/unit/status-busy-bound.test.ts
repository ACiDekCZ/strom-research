// How long the bridge's /status waits before it says busy (core/livestatus.ts STATUS_BUSY_MS, 1208 N1): the Strom app
// 3.37.0 takes 503 research.busy as a research not running and drops the state it had, so the bound sits just under the
// app's patience (15 s, strom-beta bridge-ask.ts BRIDGE_ANSWER_MS) — a /status that took 10–13 s on a large research
// (seen 2026-12-03 and 2026-12-07) is answered as before, busy only where the app would have given up anyway.

import { test } from "node:test";
import assert from "node:assert/strict";
import { STATUS_BUSY_MS, STATUS_RETRY_S, STATUS_WAIT_MS } from "../../src/core/livestatus.ts";

const APP_PATIENCE_MS = 15_000;

test("busy only after 13 s: under the app's patience, never before what a large research took", () => {
  assert.equal(STATUS_BUSY_MS, 13_000);
  assert.ok(STATUS_BUSY_MS < APP_PATIENCE_MS, "told busy before the app gives up");
  assert.ok(STATUS_BUSY_MS > STATUS_WAIT_MS, "longer than the wait with something made to stand for it");
  assert.ok(STATUS_RETRY_S >= 1 && STATUS_RETRY_S <= 30);
});
