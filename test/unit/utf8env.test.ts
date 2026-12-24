// A strom started without LANG (a service, a session in the background) still knows the folder of a process when it has
// an accent: macOS's lsof writes "Ž" as \xc5\xbd outside a UTF-8 locale — a git at work was not seen, a bridge was taken
// for another research's.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import "../helpers.ts";
import { gitAtWork } from "../../src/core/gitprocs.ts";
import { cwdsOf } from "../../src/core/bridgeprocs.ts";
import { processCwd } from "../../src/core/live.ts";

test("the folder of a process with an accent and another script, asked by a strom without LANG", { skip: process.platform === "win32" }, async (t) => {
  const locale = ["LANG", "LC_ALL", "LC_CTYPE"].map((k) => [k, process.env[k]] as const);
  for (const [k] of locale) delete process.env[k];
  t.after(() => locale.forEach(([k, v]) => (v === undefined ? delete process.env[k] : (process.env[k] = v))));
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), "strom Žluť 系図 ")));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  if (spawnSync("git", ["init", "-q"], { cwd: root }).status !== 0) return t.skip("no git");
  // a git at work: it waits for the names of objects
  const git = spawn("git", ["cat-file", "--batch-check"], { cwd: root, stdio: ["pipe", "pipe", "ignore"] });
  t.after(() => git.kill("SIGKILL"));
  // answered once: it runs in its folder
  git.stdin.write("HEAD\n");
  await new Promise((r) => git.stdout.once("data", r));
  if (gitAtWork(root) === undefined || !cwdsOf([git.pid!]).size) return t.skip("this system's table of processes cannot be read");
  assert.equal(gitAtWork(root), true);
  assert.equal(cwdsOf([git.pid!]).get(git.pid!)?.dir.normalize("NFC"), root.normalize("NFC"));
  assert.equal(processCwd(git.pid!)?.normalize("NFC"), root.normalize("NFC"));
});
