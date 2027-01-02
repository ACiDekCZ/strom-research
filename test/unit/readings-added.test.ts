// When each reading came into the research (git), for strom's fixes: kept with the commit it was told at and only the
// commits since asked for — always what the whole history says, also after a history written anew and a broken file.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { hasGit } from "../helpers.ts";
import { addedTimes } from "../../src/commands/fixchecks.ts";

test("the times readings were added: from the last commit on, the same as from the whole history", { skip: !hasGit }, () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-added-"));
  const file = path.join(root, ".strom", "cache", "readings-added.json");
  const git = (args: string[], day = "2026-01-01") =>
    execFileSync("git", ["-c", "user.name=Lhota", "-c", "user.email=lhota@example.org", "-c", "commit.gpgsign=false", ...args], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, GIT_AUTHOR_DATE: `${day}T10:00:00Z`, GIT_COMMITTER_DATE: `${day}T10:00:00Z` },
      stdio: ["ignore", "pipe", "ignore"],
    });
  const report = (name: string, day: string) => {
    fs.mkdirSync(path.join(root, "notes", "readings"), { recursive: true });
    fs.writeFileSync(path.join(root, "notes", "readings", `${name}.md`), `# Reading ${name}\n`);
    git(["add", "notes"], day);
    git(["commit", "-qm", name], day);
  };
  const at = (day: string) => Date.parse(`${day}T10:00:00Z`);
  const now = (dryRun = false) => Object.fromEntries([...addedTimes({ root, dryRun })].sort());
  /** What the whole history says: the kept file away. */
  const whole = () => {
    fs.rmSync(file, { force: true });
    return now(true);
  };
  try {
    git(["init", "-q", "-b", "main"]);
    fs.writeFileSync(path.join(root, ".gitignore"), ".strom/\n");
    // no commit yet: nothing known, nothing kept
    assert.deepEqual(now(), {});
    assert.equal(fs.existsSync(file), false);
    report("2026-01-02-B0001-1-2", "2026-01-02");
    // (a run that writes nothing keeps none)
    assert.deepEqual(now(true), { "2026-01-02-B0001-1-2": at("2026-01-02") });
    assert.equal(fs.existsSync(file), false);
    assert.deepEqual(now(), { "2026-01-02-B0001-1-2": at("2026-01-02") });
    const first = JSON.parse(fs.readFileSync(file, "utf8")).head;
    report("2026-01-03-B0001-3-4", "2026-01-03");
    // one taken away and added again: as old as its first time
    git(["rm", "-q", "notes/readings/2026-01-02-B0001-1-2.md"], "2026-01-04");
    git(["commit", "-qm", "away"], "2026-01-04");
    report("2026-01-02-B0001-1-2", "2026-01-05");
    const both = { "2026-01-02-B0001-1-2": at("2026-01-02"), "2026-01-03-B0001-3-4": at("2026-01-03") };
    assert.deepEqual(now(), both);
    assert.notEqual(JSON.parse(fs.readFileSync(file, "utf8")).head, first);
    assert.deepEqual(whole(), both);
    // kept and nothing new: the kept is what is said (git not asked: a time changed in the file is seen)
    now();
    const kept = JSON.parse(fs.readFileSync(file, "utf8"));
    fs.writeFileSync(file, JSON.stringify({ ...kept, times: { ...kept.times, "2026-01-03-B0001-3-4": 5 } }));
    assert.equal(now()["2026-01-03-B0001-3-4"], 5);
    // the history written anew: the commit it was told at is no more in it
    git(["commit", "-q", "--amend", "-m", "again"], "2026-01-06");
    assert.deepEqual(now(), both);
    // a broken file, one of another shape: the whole history
    for (const broken of ["{", '{"v":1,"head":"--all","times":{}}', `{"v":1,"head":"${"0".repeat(40)}","times":{}}`, '{"v":2}']) {
      fs.writeFileSync(file, broken);
      assert.deepEqual(now(), both, broken);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
