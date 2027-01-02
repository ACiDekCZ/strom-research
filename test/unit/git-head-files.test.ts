// The last commit, and whether a commit is there, read from git's own files instead of a process for each: always what
// git itself says — or left to git where the files alone do not surely say it (packed, a commit another object stands
// in for, a message in another encoding, a damaged object, a worktree). And the paths a commit names that git's index
// holds nothing of.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { hasGit } from "../helpers.ts";
import * as git from "../../src/core/git.ts";
import { startTiming, stopTiming, timingReport } from "../../src/core/timing.ts";

const opts = { skip: !hasGit };
const env = { ...process.env, GIT_AUTHOR_NAME: "Strom", GIT_AUTHOR_EMAIL: "strom@localhost", GIT_COMMITTER_NAME: "Strom", GIT_COMMITTER_EMAIL: "strom@localhost" };
const said = (dir: string, ...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env });

function repo(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-git-head ěš "));
  said(dir, "init", "-q");
  return dir;
}
function commit(dir: string, message: string, ...more: string[]): string {
  fs.appendFileSync(path.join(dir, "zápis.txt"), `${message}\n`);
  said(dir, "add", "-A");
  said(dir, ...more, "commit", "-q", "-m", message);
  return said(dir, "rev-parse", "HEAD").trim();
}
/** How many gits a step of strom's started. */
function processesStarted(step: () => void): number {
  startTiming();
  try {
    step();
    return timingReport().steps.reduce((n, s) => n + (s.calls.git ?? 0), 0);
  } finally {
    stopTiming();
  }
}
/** What git says of HEAD, and strom's answer to compare with it: with how many processes. */
function both(dir: string) {
  const [hash, tree, body] = said(dir, "log", "-1", "--format=%H%x00%T%x00%B").split("\0");
  git.resetCache();
  let info: git.HeadInfo | undefined;
  const processes = processesStarted(() => (info = git.headInfo(dir)));
  return { processes, git: { hash, tree, message: body!.trimEnd() }, strom: info && { ...info, message: info.message.trimEnd() } };
}
function within(run: (dir: string) => void): void {
  const dir = repo();
  try {
    run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}

test("the last commit read with no process is what git says of it: a message of more lines, diacritics, a next commit", opts, () =>
  within((dir) => {
    for (const message of ["První zápis", "Žlutý kůň 東京\n\nDruhý odstavec\n\nStrom-Seal: v1 abc"]) {
      commit(dir, message);
      const r = both(dir);
      assert.deepEqual(r.strom, r.git);
      assert.equal(r.processes, 0);
    }
  }));

test("no commit yet: none, and none taken from anywhere", opts, () => within((dir) => assert.equal(git.headInfo(dir), undefined)));

test("the history packed, HEAD on no branch: the same answer", opts, () =>
  within((dir) => {
    const first = commit(dir, "První");
    commit(dir, "Druhý");
    said(dir, "gc", "-q");
    let r = both(dir);
    assert.deepEqual(r.strom, r.git);
    assert.ok(r.processes > 0, "packed: git is asked");
    assert.ok(git.hasCommit(dir, first));
    said(dir, "checkout", "-q", first);
    r = both(dir);
    assert.deepEqual(r.strom, r.git);
    assert.equal(r.strom!.hash, first);
  }));

test("another object put in place of the last commit (refs/replace): strom sees the commit itself, loose or packed, and so does its git", opts, () =>
  within((dir) => {
    const first = commit(dir, "První");
    const last = commit(dir, "Druhý");
    said(dir, "replace", last, first);
    for (const packed of [false, true]) {
      if (packed) said(dir, "pack-refs", "--all");
      const r = both(dir);
      assert.equal(r.git.message, "První", "git left to itself follows it");
      assert.equal(r.strom!.message, "Druhý", `packed refs: ${packed}`);
      assert.equal(r.strom!.tree, git.runGit(dir, ["rev-parse", "HEAD^{tree}"]).stdout.trim());
      assert.equal(git.runGit(dir, ["log", "-1", "--format=%s"]).stdout.trim(), "Druhý");
    }
  }));

test("a commit's object whose bytes are not those of its name is never believed", opts, () =>
  within((dir) => {
    const first = commit(dir, "První");
    const last = commit(dir, "Druhý");
    const file = (h: string) => path.join(dir, ".git", "objects", h.slice(0, 2), h.slice(2));
    fs.rmSync(file(last), { force: true });
    fs.copyFileSync(file(first), file(last));
    const r = both(dir);
    assert.equal(r.processes, 1, "git asked, what it says is its own");
    assert.deepEqual(r.strom, r.git);
  }));

test("a message in another encoding, a worktree: git is asked", opts, () =>
  within((dir) => {
    fs.appendFileSync(path.join(dir, "zápis.txt"), "x\n");
    said(dir, "add", "-A");
    fs.writeFileSync(path.join(dir, ".git", "msg"), Buffer.from("K\xf9\xf2", "latin1"));
    said(dir, "-c", "i18n.commitEncoding=ISO-8859-2", "commit", "-q", "-F", path.join(dir, ".git", "msg"));
    let r = both(dir);
    assert.deepEqual(r.strom, r.git);
    assert.equal(r.strom!.message, "Kůň");
    const other = `${dir}-vedle`;
    said(dir, "worktree", "add", "-q", "--detach", other);
    try {
      r = both(other);
      assert.deepEqual(r.strom, r.git);
    } finally {
      fs.rmSync(other, { recursive: true, force: true, maxRetries: 3 });
    }
  }));

test("a commit of the history told without a process; a file's object, a hash of nothing, the beginning of a hash as git says", opts, () =>
  within((dir) => {
    const first = commit(dir, "První");
    commit(dir, "Druhý");
    assert.equal(processesStarted(() => assert.ok(git.hasCommit(dir, first))), 0);
    assert.ok(git.hasCommit(dir, first.slice(0, 12)));
    assert.ok(!git.hasCommit(dir, "0".repeat(40)));
    assert.ok(!git.hasCommit(dir, said(dir, "rev-parse", "HEAD:zápis.txt").trim()));
  }));

test("a commit takes the removal of a file and of a folder named, one gone and never known is passed over", opts, () =>
  within((dir) => {
    fs.mkdirSync(path.join(dir, "tools"));
    fs.writeFileSync(path.join(dir, "tools", "čtení.ts"), "1");
    fs.writeFileSync(path.join(dir, "Kůň.txt"), "1");
    fs.writeFileSync(path.join(dir, "zůstane.txt"), "1");
    assert.ok(git.commitAll(dir, "Vše"));
    fs.rmSync(path.join(dir, "tools"), { recursive: true });
    fs.rmSync(path.join(dir, "Kůň.txt"));
    assert.ok(git.commitAll(dir, "Pryč", ["tools", "Kůň.txt", "nikdy", "zůstane.txt"]));
    assert.deepEqual(git.listFiles(dir, "HEAD", "."), ["zůstane.txt"]);
    // again: neither known any more, no process to learn it (the three of git add, git diff-files — a file replaced meanwhile — and git write-tree alone, the commit's)
    assert.equal(git.commitAll(dir, "Nic", ["tools", "nikdy", "zůstane.txt"]), undefined);
    assert.equal(processesStarted(() => git.commitAll(dir, "Nic", ["tools", "nikdy", "zůstane.txt"])), 3);
  }));

// Where git's files do not say it as git writes it, git is asked — never an older hash found further on.
const shapes: [string, (dir: string, first: string, last: string, ref: string) => string | void][] = [
  ["the ref in capitals", (dir, _f, last, ref) => fs.writeFileSync(path.join(dir, ".git", ref), `${last.toUpperCase()}\n`)],
  ["the ref with more behind the hash", (dir, _f, last, ref) => fs.writeFileSync(path.join(dir, ".git", ref), `${last} x\n`)],
  ["the ref naming another", (dir, _f, last, ref) => {
    fs.writeFileSync(path.join(dir, ".git", "refs", "heads", "jiná"), `${last}\n`);
    fs.writeFileSync(path.join(dir, ".git", ref), "ref: refs/heads/jiná\n");
  }],
  ["packed-refs with another end of line", (dir, first, _l, ref) => {
    fs.rmSync(path.join(dir, ".git", ref));
    fs.writeFileSync(path.join(dir, ".git", "packed-refs"), `${first} ${ref}\r\n`);
  }],
  ["packed-refs with the branch twice", (dir, first, last, ref) => {
    fs.rmSync(path.join(dir, ".git", ref));
    fs.writeFileSync(path.join(dir, ".git", "packed-refs"), `# pack-refs with: peeled fully-peeled sorted \n${first} ${ref}\n${last} ${ref}\n`);
  }],
  ["HEAD on a tag", (dir) => {
    said(dir, "tag", "-a", "značka", "-m", "značka");
    fs.writeFileSync(path.join(dir, ".git", "HEAD"), "ref: refs/tags/značka\n");
  }],
  ["a worktree with a branch of its own put in its folder", (dir, first, last) => {
    const other = `${dir}-vedle`;
    said(dir, "worktree", "add", "-q", "-b", "vedle", other, first);
    const own = path.join(dir, ".git", "worktrees", path.basename(other), "refs", "heads");
    fs.mkdirSync(own, { recursive: true });
    fs.writeFileSync(path.join(own, "vedle"), `${last}\n`);
    return other;
  }],
  ["a folder .git that is none, inside another research", (dir, first) => {
    const inner = path.join(dir, "uvnitř");
    fs.mkdirSync(path.join(inner, ".git", "refs", "heads"), { recursive: true });
    fs.writeFileSync(path.join(inner, ".git", "HEAD"), "ref: refs/heads/main\n");
    fs.writeFileSync(path.join(inner, ".git", "refs", "heads", "main"), `${first}\n`);
    return inner;
  }],
];
// a symlink asks for a right on Windows
if (process.platform !== "win32")
  shapes.push(["the ref a symlink out of git's folder", (dir, first, _l, ref) => {
    fs.writeFileSync(path.join(dir, "ven"), `${first}\n`);
    fs.rmSync(path.join(dir, ".git", ref));
    fs.symlinkSync(path.join(dir, "ven"), path.join(dir, ".git", ref));
  }]);

for (const [name, make] of shapes)
  test(`HEAD as git says it, packed-refs older: ${name}`, opts, () =>
    within((dir) => {
      const first = commit(dir, "První");
      const last = commit(dir, "Druhý");
      const ref = said(dir, "symbolic-ref", "HEAD").trim();
      fs.writeFileSync(path.join(dir, ".git", "packed-refs"), `# pack-refs with: peeled fully-peeled sorted \n${first} ${ref}\n`);
      const at = make(dir, first, last, ref) ?? dir;
      try {
        const ask = (...args: string[]) => spawnSync("git", args, { cwd: at, encoding: "utf8", env }).stdout;
        assert.equal(git.headCommit(at) ?? "", ask("rev-parse", "--verify", "-q", "HEAD").trim());
        git.resetCache();
        assert.equal(git.headInfo(at)?.hash ?? "", ask("log", "-1", "--format=%H").trim());
      } finally {
        if (at !== dir) fs.rmSync(at, { recursive: true, force: true, maxRetries: 3 });
      }
    }));

test("HEAD on a branch, loose or packed, and on none: read with no process", opts, () =>
  within((dir) => {
    commit(dir, "První");
    const last = commit(dir, "Druhý");
    const read = () => assert.equal(processesStarted(() => assert.equal(git.headCommit(dir), last)), 0);
    read();
    said(dir, "pack-refs", "--all");
    read();
    said(dir, "checkout", "-q", "-b", "větev/další");
    read();
    said(dir, "checkout", "-q", last);
    read();
  }));
