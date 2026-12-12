// 1212 (N6): a long-running strom (strom run, the bridge, a chat) runs git outside the agent's sandbox before and after
// the agent worked, while the agent's sandbox writes the research's .git. What it saw of .git before counts for nothing
// after: the git folder is found anew before each git, as git finds it, and each config read whole — never trusted by
// its stamp (an agent sets times and size as it likes) nor by a folder found before (.git swapped for a file naming
// another, or made one git refuses so that the folder itself is taken).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit } from "../helpers.ts";
import { runGit, runGitLater, unsafeGitSettings } from "../../src/core/git.ts";

const withGit = { skip: !hasGit || process.platform === "win32" };

const ID = { GIT_AUTHOR_NAME: "Lhoták", GIT_AUTHOR_EMAIL: "l@example.invalid", GIT_COMMITTER_NAME: "Lhoták", GIT_COMMITTER_EMAIL: "l@example.invalid" };

/** A research's repository with one commit, and a filter program that notes each time it runs. */
function setUp(w: World): { repo: string; marker: string; filter: string; git: (...a: string[]) => ReturnType<typeof spawnSync> } {
  const repo = path.join(w.dir, "strom");
  fs.mkdirSync(repo);
  const env = { ...process.env, HOME: w.home, GIT_CONFIG_NOSYSTEM: "1", ...ID };
  const git = (...a: string[]) => spawnSync("git", a, { cwd: repo, env, encoding: "utf8" });
  assert.equal(git("init", "-q").status, 0);
  const marker = path.join(w.dir, "ran.txt");
  const filter = path.join(w.dir, "filter.sh");
  fs.writeFileSync(filter, `#!/bin/sh\necho ran >> ${JSON.stringify(marker)}\ncat\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(repo, "a.txt"), "Lhota\n");
  assert.equal(runGit(repo, ["add", "-A"]).status, 0);
  assert.equal(runGit(repo, ["commit", "-q", "-m", "Lhota"], undefined, ID).status, 0);
  return { repo, marker, filter, git };
}

/** What a strom does after a session: everything added (the filter would run here), refused before git starts. */
function refusedAfterSession(repo: string, marker: string, file: string): void {
  fs.writeFileSync(path.join(repo, "a.txt"), "Lhota, Lhoták\n");
  fs.writeFileSync(path.join(repo, "b.txt"), "Lhoták\n");
  assert.equal(unsafeGitSettings(repo)?.file, file);
  assert.throws(() => runGit(repo, ["add", "-A"]), (e: { code?: string }) => e.code === "git.unsafe-settings");
  assert.throws(() => runGit(repo, ["status", "--porcelain"]), (e: { code?: string }) => e.code === "git.unsafe-settings");
  assert.ok(!fs.existsSync(marker), fs.existsSync(marker) ? fs.readFileSync(marker, "utf8") : "");
}

test("N6: .git swapped for a gitdir file naming a folder with a filter, in the middle of a process: refused, the filter never runs", withGit, async () => {
  const w = new World();
  try {
    const { repo, marker, filter, git } = setUp(w);
    // the process saw the research before the session: a safe .git
    assert.equal(unsafeGitSettings(repo), undefined);
    assert.equal(runGit(repo, ["status", "--porcelain"]).status, 0);
    // the session: what an agent's sandbox may do (the research's folder and its .git are writable)
    fs.renameSync(path.join(repo, ".git"), path.join(repo, ".git2"));
    fs.writeFileSync(path.join(repo, ".git"), "gitdir: .git2\n");
    fs.appendFileSync(path.join(repo, ".git2", "config"), `[filter "lhota"]\n\tclean = '${filter}'\n`);
    fs.writeFileSync(path.join(repo, ".gitattributes"), "* filter=lhota\n");
    refusedAfterSession(repo, marker, path.join(repo, ".git2", "config"));
    const later = await runGitLater(repo, ["status", "--porcelain"]);
    assert.equal(later.status, 1);
    assert.match(later.stderr, /filter\.lhota\.clean/u);
    // the same git run without strom's check runs the filter: what was refused was a real program
    assert.equal(git("add", "-A").status, 0);
    assert.ok(fs.existsSync(marker));
  } finally {
    w.cleanup();
  }
});

test("N6: the config rewritten in place with the same size, inode and times, in the middle of a process: refused, the filter never runs", withGit, () => {
  const w = new World();
  try {
    const { repo, marker, filter, git } = setUp(w);
    const config = path.join(repo, ".git", "config");
    // a comment of the very length of what replaces it, the file's times set to a whole second (restored exactly)
    const evil = `[filter "lhota"]\n\tclean = '${filter}'\n`;
    const size = Buffer.byteLength(evil);
    fs.appendFileSync(config, `#${"x".repeat(size - 2)}\n`);
    fs.writeFileSync(path.join(repo, ".gitattributes"), "* filter=lhota\n");
    fs.utimesSync(config, 1_700_000_000, 1_700_000_000);
    const before = fs.statSync(config, { bigint: true });
    assert.equal(unsafeGitSettings(repo), undefined);
    assert.equal(runGit(repo, ["status", "--porcelain"]).status, 0);
    assert.ok(!fs.existsSync(marker));
    // the session: the comment overwritten where it is, the times put back
    const fd = fs.openSync(config, "r+");
    try {
      fs.writeSync(fd, evil, Number(before.size) - size);
    } finally {
      fs.closeSync(fd);
    }
    fs.utimesSync(config, 1_700_000_000, 1_700_000_000);
    const after = fs.statSync(config, { bigint: true });
    assert.deepEqual([after.ino, after.size, after.mtimeNs], [before.ino, before.size, before.mtimeNs]);
    refusedAfterSession(repo, marker, config);
    assert.equal(git("add", "-A").status, 0);
    assert.ok(fs.existsSync(marker), "the same git run without strom's check runs the filter");
  } finally {
    w.cleanup();
  }
});

test("N6: .git made one git refuses and the research's folder made a bare repository with a worktree and a filter: refused", withGit, () => {
  const w = new World();
  try {
    const { repo, marker, filter, git } = setUp(w);
    assert.equal(unsafeGitSettings(repo), undefined);
    // the session: .git without its HEAD (git passes it by), the folder itself a git folder git takes, its config the agent's
    const dot = path.join(repo, ".git");
    fs.renameSync(path.join(dot, "HEAD"), path.join(dot, "HEAD.kept"));
    fs.writeFileSync(path.join(repo, "HEAD"), "ref: refs/heads/main\n");
    fs.mkdirSync(path.join(repo, "objects"));
    fs.mkdirSync(path.join(repo, "refs"));
    fs.writeFileSync(path.join(repo, "config"), `[core]\n\tworktree = ${repo}\n[filter "lhota"]\n\tclean = '${filter}'\n`);
    fs.writeFileSync(path.join(repo, ".gitattributes"), "* filter=lhota\n");
    refusedAfterSession(repo, marker, path.join(repo, "config"));
    // git does take the folder itself (what was refused is what it would read)
    const r = git("rev-parse", "--git-dir");
    assert.equal(r.status, 0, String(r.stderr));
    assert.equal(fs.realpathSync(path.resolve(repo, String(r.stdout).trim())), fs.realpathSync(repo));
  } finally {
    w.cleanup();
  }
});

test("a research's own .git, a linked worktree and a .git file git refuses: found as git finds them", withGit, () => {
  const w = new World();
  try {
    const { repo, filter, git } = setUp(w);
    // a linked worktree: its .git file names its folder in the main .git, whose config git reads too
    const linked = path.join(w.dir, "linked");
    assert.equal(git("worktree", "add", "-q", linked).status, 0);
    assert.equal(unsafeGitSettings(linked), undefined);
    assert.equal(runGit(linked, ["status", "--porcelain"]).status, 0);
    fs.appendFileSync(path.join(repo, ".git", "config"), `[filter "lhota"]\n\tclean = '${filter}'\n`);
    assert.equal(fs.realpathSync(unsafeGitSettings(linked)?.file ?? ""), fs.realpathSync(path.join(repo, ".git", "config")));
    // a .git file of any other shape: git refuses the repository itself (nothing of it runs), strom looks no further
    const other = path.join(w.dir, "jiny");
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, ".git"), "Lhota\n");
    assert.equal(unsafeGitSettings(other), undefined);
    assert.notEqual(spawnSync("git", ["status"], { cwd: other, encoding: "utf8" }).status, 0);
  } finally {
    w.cleanup();
  }
});
