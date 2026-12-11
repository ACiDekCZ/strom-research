// The bridge's one thread that stays (core/liveged.ts, K063): the jobs one after another on the same thread (none
// started anew, strom's code not loaded again each time); a job that comes while it works on a thread of its own; an
// idle thread never holds the process (a test, a strom ending). The tree for the app on one that stays of its own.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as liveged from "../../src/core/liveged.ts";

test("jobs one after another on the one thread that stays; two at once: one more thread", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-stays Lhoták "));
  try {
    const ask = { root: path.join(dir, "Lhotákovi"), env: { HOME: dir, STROM_CONFIG_DIR: path.join(dir, "config") }, now: Date.UTC(2026, 10, 18, 11) };
    const before = liveged.threadsStarted;
    for (let i = 0; i < 4; i++) await assert.rejects(liveged.widgetOnThread(ask), /not a Strom tree/u, "its error said back");
    assert.equal(liveged.threadsStarted - before, 1, "four jobs: one thread");
    const both = await Promise.allSettled([liveged.widgetOnThread(ask), liveged.widgetOnThread(ask)]);
    assert.deepEqual(both.map((r) => r.status), ["rejected", "rejected"]);
    assert.equal(liveged.threadsStarted - before, 2, "two at once: one of its own beside it");
    // other settings: a thread of its own (the one that stays was made with the bridge's)
    await assert.rejects(liveged.widgetOnThread({ ...ask, env: { ...ask.env, STROM_LANG: "cs" } }));
    assert.equal(liveged.threadsStarted - before, 3);
    await assert.rejects(liveged.widgetOnThread(ask));
    assert.equal(liveged.threadsStarted - before, 3, "back on the one that stays");
    // the tree for the app on a thread that stays of its own (K071: never behind the widget's overview of the same
    // commit, nor a thread of its own reading the whole research again for it)
    const ged = { root: ask.root, env: ask.env, head: "", version: "3.40.0", links: [], budgetMs: 0 };
    for (let i = 0; i < 3; i++) await assert.rejects(liveged.gedOnThread(ged), /not a Strom tree/u);
    assert.equal(liveged.threadsStarted - before, 4, "the tree's: one thread of its own, staying");
    await Promise.allSettled([liveged.gedOnThread(ged), liveged.widgetOnThread(ask)]);
    assert.equal(liveged.threadsStarted - before, 4, "the tree and the widget at once: each on its own that stays");
  } finally {
    liveged.endWork();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
