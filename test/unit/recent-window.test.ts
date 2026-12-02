// The last 24 hours of /status (core/recent.ts recentNow, K063): worked out again when the oldest commit of the window
// leaves it — never every ten minutes of a quiet research (git asked four times each, on Windows a process each).

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { recentNow } from "../../src/core/recent.ts";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function git(w: World, date: Date, ...args: string[]): void {
  const iso = date.toISOString();
  const r = spawnSync("git", ["-c", "user.name=Lhoták", "-c", "user.email=lhotak@example.org", ...args], { cwd: w.cwd, encoding: "utf8", env: { ...w.env, GIT_AUTHOR_DATE: iso, GIT_COMMITTER_DATE: iso } });
  assert.equal(r.status, 0, r.stderr);
}

test("a quiet research: the last 24 hours kept until its oldest commit leaves them, then worked out again", { skip: !hasGit }, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    const day = 24 * 3_600_000;
    const t0 = Date.now();
    // a history of its own: the research made 30 hours ago, one commit ten seconds short of 24 hours ago
    git(w, new Date(t0 - 30 * 3_600_000), "checkout", "-q", "--orphan", "Lhota");
    git(w, new Date(t0 - 30 * 3_600_000), "commit", "-q", "-m", "Lhoták první");
    git(w, new Date(t0 - day + 10_000), "commit", "-q", "--allow-empty", "-m", "Lhoták druhý");
    const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).stdout.trim();
    const at = async (ms: number, was?: unknown) => {
      let got = recentNow(w.cwd, w.env, head, t0 + ms);
      for (let i = 0; i < 200 && (got === undefined || got === was); i++) {
        await wait(10);
        got = recentNow(w.cwd, w.env, head, t0 + ms);
      }
      return got;
    };
    assert.equal(recentNow(w.cwd, w.env, head, t0), undefined, "worked out in the background");
    const first = await at(0);
    assert.equal(first?.commits, 1, "the one commit of the window");
    // asked again and again before it leaves: the same summary, nothing worked out (a new one would be another object)
    for (const ms of [1_000, 5_000, 8_500]) assert.equal(recentNow(w.cwd, w.env, head, t0 + ms), first, `${ms} ms on`);
    await wait(50);
    assert.equal(recentNow(w.cwd, w.env, head, t0 + 8_500), first, "nothing was worked out meanwhile");
    // the commit left the window (its time in whole seconds: by 10 s at the latest): worked out again — none in it
    const after = await at(10_500, first);
    assert.notEqual(after, first);
    assert.equal(after?.commits, 0, "the window empty now");
    // nothing in the window: nothing can leave it — kept, however long (an hour at the most: once all the same)
    for (const ms of [60_000, 30 * 60_000]) assert.equal(recentNow(w.cwd, w.env, head, t0 + ms), after);
    await wait(50);
    assert.equal(recentNow(w.cwd, w.env, head, t0 + 30 * 60_000), after);
  } finally {
    w.cleanup();
  }
});
