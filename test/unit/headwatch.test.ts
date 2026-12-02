// The commit a bridge follows (core/headwatch.ts, K063): told by the stamps of the files git keeps it in — a new commit
// on the branch, a branch packed by git gc (its own file gone, packed-refs written), a commit made after that into the
// packed branch, another branch checked out, a detached HEAD — and git asked only once one changed (or the safety time
// went by), never at each look.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { HeadWatch } from "../../src/core/headwatch.ts";

/** The watch's own clock, moved by the test (no real time read). */
function manualClock(): { now: () => number; advance: (ms: number) => void } {
  let t = Date.UTC(2026, 10, 18, 11, 0, 0);
  return { now: () => t, advance: (ms) => void (t += ms) };
}

const hasGit = spawnSync("git", ["--version"]).status === 0;
const GIT_ENV = { ...process.env, GIT_AUTHOR_NAME: "Lhoták", GIT_AUTHOR_EMAIL: "lhotak@example.org", GIT_COMMITTER_NAME: "Lhoták", GIT_COMMITTER_EMAIL: "lhotak@example.org", GIT_CONFIG_NOSYSTEM: "1", HOME: os.tmpdir() };

function git(cwd: string, ...args: string[]): string {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: GIT_ENV });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

function commit(cwd: string, text: string): string {
  fs.writeFileSync(path.join(cwd, "Lhota.txt"), text);
  git(cwd, "add", "-A");
  git(cwd, "commit", "-q", "-m", `Lhoták ${text}`);
  return git(cwd, "rev-parse", "HEAD");
}

test("a new commit told by the branch's file, packed-refs and git gc — git asked only once a file changed", { skip: !hasGit }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-headwatch-Lhoták-"));
  try {
    git(dir, "init", "-q", "-b", "main");
    const c1 = commit(dir, "první");
    const clock = manualClock();
    const watch = new HeadWatch(dir, { git: "git", clock: () => clock.now() });
    assert.equal(watch.peek(), undefined, "nothing known before the first ask");
    const t1 = await watch.now();
    assert.equal(t1.head, c1);
    assert.match(t1.at ?? "", /^\d{4}-\d{2}-\d{2}T/u, "when it was made");
    assert.equal(watch.gits, 1);

    // nothing changed: the files say so, git not asked (look after look)
    for (let i = 0; i < 10; i++) {
      clock.advance(2_000);
      assert.equal((await watch.now()).head, c1);
    }
    assert.equal(watch.gits, 1, "no git while nothing changed");
    assert.equal(watch.changed(), false);

    // a commit: the branch's file changed
    const c2 = commit(dir, "druhý");
    assert.equal(watch.changed(), true);
    assert.equal((await watch.now()).head, c2);
    assert.equal(watch.gits, 2);

    // git gc: the branch packed (its own file gone, packed-refs written) — the same commit, said again once
    git(dir, "gc", "-q");
    git(dir, "pack-refs", "--all", "--prune");
    assert.ok(!fs.existsSync(path.join(dir, ".git", "refs", "heads", "main")), "the branch only in packed-refs");
    assert.equal(watch.changed(), true, "packed: the files changed");
    assert.equal((await watch.now()).head, c2);
    const gits = watch.gits;
    clock.advance(2_000);
    await watch.now();
    assert.equal(watch.gits, gits, "packed and known: no git again");

    // a commit after the gc (the branch's own file again, beside packed-refs)
    const c3 = commit(dir, "třetí");
    assert.equal((await watch.now()).head, c3, "a commit into a packed branch told");

    // the branch's file taken back into packed-refs alone, with a commit made by update-ref straight into it
    git(dir, "pack-refs", "--all", "--prune");
    await watch.now();
    fs.writeFileSync(path.join(dir, "Lhota.txt"), "čtvrtý");
    git(dir, "add", "-A");
    const tree = git(dir, "write-tree");
    const c4 = git(dir, "commit-tree", tree, "-p", c3, "-m", "Lhoták čtvrtý");
    git(dir, "update-ref", "refs/heads/main", c4);
    assert.equal((await watch.now()).head, c4);

    // another branch checked out, then a detached HEAD
    git(dir, "checkout", "-q", "-b", "Lhotákova");
    const c5 = commit(dir, "pátý");
    assert.equal((await watch.now()).head, c5, "HEAD names another branch");
    git(dir, "checkout", "-q", "--detach", c4);
    assert.equal((await watch.now()).head, c4, "a detached HEAD");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("asked again after the safety time all the same, and asks meanwhile wait for one git", { skip: !hasGit }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-headwatch-Lhota-"));
  try {
    git(dir, "init", "-q", "-b", "main");
    const c1 = commit(dir, "první");
    const clock = manualClock();
    const watch = new HeadWatch(dir, { git: "git", clock: () => clock.now(), checkMs: 30_000 });
    const [a, b, c] = await Promise.all([watch.now(), watch.now(), watch.now()]);
    assert.deepEqual([a.head, b.head, c.head], [c1, c1, c1]);
    assert.equal(watch.gits, 1, "three asks at once: one git");
    clock.advance(29_000);
    await watch.now();
    assert.equal(watch.gits, 1);
    clock.advance(2_000);
    await watch.now();
    assert.equal(watch.gits, 2, "30 s on: asked once all the same");
    // 15 minutes of a look every 2 s with nothing changed: at most one git each 30 s
    for (let i = 0; i < 450; i++) {
      clock.advance(2_000);
      await watch.now();
    }
    assert.ok(watch.gits <= 2 + 30, `${watch.gits} gits in 15 min`);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a research of a worktree (.git a file naming its folder): its own HEAD, the branches in the common folder", { skip: !hasGit }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-headwatch-wt-"));
  try {
    const main = path.join(dir, "Lhotákovi");
    fs.mkdirSync(main);
    git(main, "init", "-q", "-b", "main");
    commit(main, "první");
    const wt = path.join(dir, "Lhota větev");
    git(main, "worktree", "add", "-q", "-b", "vetev", wt);
    const clock = manualClock();
    const watch = new HeadWatch(wt, { git: "git", clock: () => clock.now() });
    await watch.now();
    const c2 = commit(wt, "druhý");
    assert.equal(watch.changed(), true);
    assert.equal((await watch.now()).head, c2);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
