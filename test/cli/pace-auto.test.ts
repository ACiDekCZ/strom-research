// A pace's "auto" says what it means (found on Windows, win139 P2: config get and config where said "auto" alone, the
// numbers were only in the setting's description): the numbers strom keeps to, as the setting is written.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { BROWSER_PACE, HUMAN_PACE } from "../../src/core/net.ts";

const opts = { skip: !hasGit };

test("a pace's auto says what it means: config get and config where, the numbers strom keeps to", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const browser = [BROWSER_PACE.minIntervalMs / 1000, BROWSER_PACE.perHour, BROWSER_PACE.burst, BROWSER_PACE.burstPauseMs! / 1000].join(" ");
    const archive = [HUMAN_PACE.minIntervalMs / 1000, HUMAN_PACE.perHour].join(" ");
    assert.equal((await w.ok(["config", "get", "browser.pace"])).out.trim(), `auto (${browser})`);
    assert.equal((await w.ok(["config", "get", "archive.pace"])).out.trim(), `auto (${archive})`);
    const json = (await w.ok(["config", "get", "browser.pace", "--json"])).json;
    assert.deepEqual([json.value, json.means, json.source], ["auto", browser, "default"]);
    const where = await w.ok(["config", "where"]);
    assert.match(where.out, new RegExp(`browser\\.pace\\s+auto \\(${browser}\\)\\s+default`, "u"));
    // set by the person: the numbers as set, nothing added
    await w.ok(["config", "set", "browser.pace", "8 60 10 300"], { tty: true });
    assert.equal((await w.ok(["config", "get", "browser.pace"])).out.trim(), "8 60 10 300");
  } finally {
    w.cleanup();
  }
});
