// K072: a lock of git's index a git that ended mid-way left is taken away by strom itself — only when it is old enough
// and no git is at work in the research, as far as the system says (POSIX: ps and each git's folder; Windows: tasklist).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { gitAtWork, parsePsGits, tasklistNamesGit, type Run } from "../../src/core/gitprocs.ts";
import { freeLeftIndexLock, STALE_INDEX_LOCK_MS } from "../../src/core/git.ts";
import { fixedClock } from "../fixed-clock.ts";

test("ps of this user's processes: the PIDs of git, by name or path, never git's helpers, another user's or a zombie", () => {
  const ps = [
    "  101   501 S    /Library/Developer/CommandLineTools/usr/bin/git",
    "  102   501 R+   git",
    "  103   501 S    git-remote-https",
    "  104     0 Ss   git",
    "  105   501 S    /usr/bin/node",
    // an ended git its parent has not yet been told of (found on Linux CI under load)
    "  106   501 Z    git",
    "  107   501 Z+   /usr/bin/git",
    "garbage",
  ].join("\n");
  assert.deepEqual(parsePsGits(ps, 501), [101, 102]);
  assert.deepEqual(parsePsGits(ps), [101, 102, 104]);
});

test("a zombie git whose folder was the research is no git at work there (the real table of processes)", { skip: process.platform === "win32" }, async (t) => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "strom-zombie-ěš ")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  // sh starts a short git and becomes a sleep that never waits for it: the git, ended, stays a zombie while sleep runs
  const parent = spawn("sh", ["-c", "git --version >/dev/null 2>&1 & exec sleep 30"], { cwd: root, stdio: "ignore" });
  t.after(() => parent.kill("SIGKILL"));
  const zombie = async (): Promise<boolean> => {
    for (let i = 0; i < 200; i++) {
      const ps = spawnSync("ps", ["-A", "-o", "ppid=", "-o", "stat="], { encoding: "utf8" }).stdout ?? "";
      // Linux keeps its name (git), macOS calls it <defunct>
      if (ps.split("\n").some((l) => new RegExp(`^\\s*${parent.pid}\\s+Z`, "u").test(l))) return true;
      await new Promise((r) => setTimeout(r, 50));
    }
    return false;
  };
  if (!(await zombie())) return t.skip("no zombie seen in this system's table of processes");
  if (gitAtWork(root) === undefined) return t.skip("this system's table of processes cannot be read");
  assert.equal(gitAtWork(root), false);
  // and its folder told by a stand-in table with the zombie left out: the state asked of the process itself
  const real = spawnSync("ps", ["-A", "-o", "pid=", "-o", "ppid=", "-o", "stat="], { encoding: "utf8" }).stdout ?? "";
  const zpid = Number(real.split("\n").find((l) => new RegExp(`^\\s*\\d+\\s+${parent.pid}\\s+Z`, "u").test(l))?.trim().split(/\s+/u)[0]);
  assert.ok(zpid > 0, real);
  const uid = typeof process.getuid === "function" ? process.getuid() : 0;
  const run: Run = (cmd, args) => {
    if (cmd === "ps" && args.includes("-A")) return { status: 0, stdout: `  ${zpid} ${uid} S git\n` };
    if (cmd === "ps") return spawnSync(cmd, args, { encoding: "utf8" }) as { status: number | null; stdout: string };
    return { status: 0, stdout: "" };
  };
  assert.equal(gitAtWork(root, process.platform, run), false);
});

test("tasklist of git.exe: a quoted image name is a git running; its words of nothing running (any language) are none", () => {
  assert.equal(tasklistNamesGit('"git.exe","4242","Console","1","12 345 K"\r\n'), true);
  assert.equal(tasklistNamesGit("INFORMACE: Nejsou spuštěny žádné úlohy odpovídající zadaným kritériím.\r\n"), false);
  assert.equal(tasklistNamesGit(""), false);
});

test("a git at work in the research: its folder or one inside it; a git elsewhere is none; Windows says any git.exe", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-gitprocs-ěš "));
  try {
    fs.mkdirSync(path.join(root, "data"));
    const other = os.tmpdir();
    const uid = typeof process.getuid === "function" ? process.getuid() : 0;
    // a git running (this process stands for it) and one ended since ps said it
    const ended = spawnSync(process.execPath, ["-e", ""]).pid!;
    const [a, b] = [process.pid, ended];
    const table =
      (cwds: Record<number, string>, ps = `  ${a} ${uid} S git\n  ${b} ${uid} S git\n`): Run =>
      (cmd) =>
        cmd === "ps" ? { status: 0, stdout: ps } : { status: 0, stdout: Object.entries(cwds).map(([pid, dir]) => `p${pid}\nfcwd\nn${dir}`).join("\n") };
    assert.equal(gitAtWork(root, "darwin", table({ [a]: other, [b]: other })), false);
    assert.equal(gitAtWork(root, "darwin", table({ [a]: path.join(root, "data") })), true);
    assert.equal(gitAtWork(root, "darwin", table({ [a]: root })), true);
    // a git still running whose folder is not said: taken as one in the research; one ended since is none
    assert.equal(gitAtWork(root, "darwin", table({ [b]: other })), true);
    assert.equal(gitAtWork(root, "darwin", table({ [a]: other })), false);
    // no git at all
    assert.equal(gitAtWork(root, "darwin", table({}, `  9 ${uid} S node\n`)), false);
    // the table not readable: not told
    assert.equal(gitAtWork(root, "darwin", () => ({ status: null, stdout: "" })), undefined);
    const win = (stdout: string, status: number | null = 0): Run => (cmd) => {
      assert.equal(cmd, "tasklist");
      return { status, stdout };
    };
    assert.equal(gitAtWork(root, "win32", win('"git.exe","1","Console","1","1 K"\r\n')), true);
    assert.equal(gitAtWork(root, "win32", win("INFO: No tasks are running which match the specified criteria.\r\n")), false);
    assert.equal(gitAtWork(root, "win32", win("", null)), undefined);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("freeLeftIndexLock: only .git/index.lock, only an old one, never while a git is at work; nothing else of .git", (t) => {
  const clock = fixedClock();
  t.after(clock.stop);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-indexlock-ěš "));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = path.join(root, ".git");
  fs.mkdirSync(git);
  const lock = path.join(git, "index.lock");
  const others = ["index", "HEAD", "HEAD.lock", "config"];
  for (const f of others) fs.writeFileSync(path.join(git, f), "x");
  const age = (ms: number) => {
    const at = new Date(Date.now() - ms);
    fs.utimesSync(lock, at, at);
  };
  const none = () => false;
  // no lock: nothing
  assert.deepEqual(freeLeftIndexLock(root, { atWork: none }), {});
  // a young one: kept
  fs.writeFileSync(lock, "");
  age(STALE_INDEX_LOCK_MS - 60_000);
  assert.deepEqual(freeLeftIndexLock(root, { atWork: none }), { kept: "young" });
  assert.ok(fs.existsSync(lock));
  // old, a git at work: kept
  age(STALE_INDEX_LOCK_MS + 60_000);
  assert.deepEqual(freeLeftIndexLock(root, { atWork: () => true }), { kept: "at-work" });
  assert.ok(fs.existsSync(lock));
  // old, the table not readable: its age alone — taken away
  assert.deepEqual(freeLeftIndexLock(root, { atWork: () => undefined }), { freed: lock });
  assert.equal(fs.existsSync(lock), false);
  // old, no git: taken away, a lock with content too (a git ended after it wrote it, before it renamed it)
  fs.writeFileSync(lock, "DIRC");
  age(STALE_INDEX_LOCK_MS);
  assert.deepEqual(freeLeftIndexLock(root, { atWork: none }), { freed: lock });
  // never another file of .git
  for (const f of others) assert.equal(fs.readFileSync(path.join(git, f), "utf8"), "x", f);
  // a folder of that name is no lock of git's: never removed
  fs.mkdirSync(lock);
  assert.deepEqual(freeLeftIndexLock(root, { atWork: none }), { kept: "held" });
  assert.ok(fs.statSync(lock).isDirectory());
});
