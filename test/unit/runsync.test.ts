// A short command run to its end (core/runsync.ts): an npm launcher on Windows goes through cmd.exe verbatim, never
// node's shell option (DEP0190 in a reader's output); at its time limit everything it started is ended — a launcher's
// node too, not cmd.exe alone (K040, Windows). Where the platform allows: a real process tree.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import "../helpers.ts";
import { cmdQuote, isLauncher, LauncherArgError, launcherArg, npmShimTarget, runSync, startOf } from "../../src/core/runsync.ts";
import { which } from "../../src/core/which.ts";

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function gone(pid: number, ms = 5000): Promise<boolean> {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 100))) if (!alive(pid)) return true;
  return false;
}

test("a Windows launcher goes through cmd.exe, its line one verbatim argument; anything else as it is", () => {
  assert.equal(isLauncher("C:\\npm\\claude.cmd", "win32"), true);
  assert.equal(isLauncher("C:\\npm\\CLAUDE.BAT", "win32"), true);
  assert.equal(isLauncher("C:\\npm\\claude.exe", "win32"), false);
  assert.equal(isLauncher("/usr/local/bin/claude.cmd", "darwin"), false);
  const s = startOf("C:\\Program Files\\nodejs\\claude.cmd", ["auth", "status", "Lhoták & syn"], { ComSpec: "C:\\Windows\\system32\\cmd.exe" }, "win32");
  assert.deepEqual(s, {
    file: "C:\\Windows\\system32\\cmd.exe",
    args: ["/d", "/v:off", "/s", "/c", '""C:\\Program Files\\nodejs\\claude.cmd" auth status "Lhoták & syn""'],
    verbatim: true,
  });
  assert.equal(startOf("claude.cmd", ["x"], {}, "win32").file, "cmd.exe");
  assert.deepEqual(startOf("/usr/bin/claude", ["auth", "status"], {}, "linux"), { file: "/usr/bin/claude", args: ["auth", "status"], verbatim: false });
  assert.equal(cmdQuote('a "b"'), '"a ""b"""');
  assert.equal(cmdQuote("--version"), "--version");
});

/** cmd.exe's reading of a line (/s /c "…"): what it would expand (%) or take as its own (& | < > ^ outside quotes). */
function cmdDangers(line: string): string[] {
  const found: string[] = [];
  let quoted = false;
  for (const ch of line) {
    if (ch === "%" || ch === "\r" || ch === "\n") found.push(ch);
    if (ch === '"') quoted = !quoted;
    else if (!quoted && "&|<>^".includes(ch)) found.push(ch);
  }
  if (quoted) found.push("unclosed quote");
  return found;
}

// the payloads of the Windows test (win142b6 W142-N2): a task's title that ended cmd.exe's quotes and ran a command
const PAYLOADS = [
  "X%CMDCMDLINE:~-1%&type nul>INJ142&rem",
  "Strom · Lhotákovi rod · X%CMDCMDLINE:~-1%&type nul>INJ142&rem",
  "Křest %USERNAME% X%CMDCMDLINE:~-1%&type nul>W142-INJ.txt&rem ",
  "%PATH%",
  'a "b" & c | d > e < f ^ g',
  "!USERNAME! & calc",
  "řádek\r\ndruhý & calc\ntřetí",
  "Ольга %CMDCMDLINE:~-1% & 河北",
];

test("W142-N2: no argument through cmd.exe ends its quotes or is expanded (%, !, a line end)", () => {
  for (const p of PAYLOADS) {
    const s = startOf("C:\\tools\\agent.bat", ["--name", p, "--", p], { ComSpec: "cmd.exe" }, "win32");
    assert.equal(s.verbatim, true);
    assert.deepEqual(s.args.slice(0, 4), ["/d", "/v:off", "/s", "/c"], "delayed expansion off");
    const line = s.args[4]!;
    assert.deepEqual(cmdDangers(line.slice(1, -1)), [], `${JSON.stringify(p)} → ${line}`);
    assert.doesNotMatch(line, /[!\r\n]/u);
  }
  // the words read the same
  assert.equal(launcherArg("agent.bat", "Křest %USERNAME%!"), "Křest ％USERNAME％！");
  assert.equal(launcherArg("agent.bat", "a\r\nb\nc"), "a b c");
  assert.equal(launcherArg("agent.bat", "Lhota\u0301k · Ольга"), "Lhota\u0301k · Ольга");
  assert.equal(cmdQuote("Lhoták"), "Lhoták");
  assert.equal(cmdQuote("Lhota\u0301k"), '"Lhota\u0301k"');
  // a path cannot change without leading elsewhere: refused, nothing started
  for (const bad of ["C:\\Users\\100%\\skeny", "\\\\server\\share\\a%b", "--add-dir=C:\\data\\x!y"]) assert.throws(() => startOf("C:\\tools\\agent.bat", ["--add-dir", bad], {}, "win32"), LauncherArgError, bad);
  assert.throws(() => startOf("C:\\tools\\100%\\agent.cmd", [], {}, "win32"), (e: unknown) => e instanceof LauncherArgError && e.code === "launcher.unsafe" && /cmd\.exe/u.test(e.message));
});

/** npm's cmd-shim of a package's command (as npm 7+ writes it): node beside it or on PATH, the package's script. */
const SHIM_NODE = '@ECHO off\r\nGOTO start\r\n:find_dp0\r\nSET dp0=%~dp0\r\nEXIT /b\r\n:start\r\nSETLOCAL\r\nCALL :find_dp0\r\n\r\nIF EXIST "%dp0%\\node.exe" (\r\n  SET "_prog=%dp0%\\node.exe"\r\n) ELSE (\r\n  SET "_prog=node"\r\n  SET PATHEXT=%PATHEXT:;.JS;=;%\r\n)\r\n\r\nendLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\node_modules\\@anthropic-ai\\claude-code\\cli.js" %*\r\n';
/** npm 6's. */
const SHIM_OLD = '@IF EXIST "%~dp0\\node.exe" (\r\n  "%~dp0\\node.exe"  "%~dp0\\node_modules\\@openai\\codex\\bin\\codex.js" %*\r\n) ELSE (\r\n  @SETLOCAL\r\n  @SET PATHEXT=%PATHEXT:;.JS;=;%\r\n  node  "%~dp0\\node_modules\\@openai\\codex\\bin\\codex.js" %*\r\n)';
/** A package whose command is its own program. */
const SHIM_EXE = '@ECHO off\r\nGOTO start\r\n:find_dp0\r\nSET dp0=%~dp0\r\nEXIT /b\r\n:start\r\nSETLOCAL\r\nCALL :find_dp0\r\n"%dp0%\\node_modules\\@vendor\\agent\\bin\\agent.exe"   %*\r\n';

test("W142-N2: npm's launcher is started as what it starts (node and its script, or its program) — never through cmd.exe", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom shim Lhoták "));
  try {
    const put = (rel: string, text = "") => {
      const f = path.join(dir, ...rel.split("/"));
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, text);
      return f;
    };
    const cli = put("node_modules/@anthropic-ai/claude-code/cli.js");
    const codex = put("node_modules/@openai/codex/bin/codex.js");
    const exe = put("node_modules/@vendor/agent/bin/agent.exe");
    const claude = put("claude.cmd", SHIM_NODE);
    const node = which("node", process.env, "win32") ?? process.execPath;
    assert.deepEqual(npmShimTarget(claude, process.env, "win32"), { file: node, args: [cli] });
    for (const p of PAYLOADS) assert.deepEqual(startOf(claude, ["--name", p, "-p"], process.env, "win32"), { file: node, args: [cli, "--name", p, "-p"], verbatim: false }, "its arguments as they are");
    // node beside the launcher first, as the launcher does
    const beside = put("node.exe");
    assert.deepEqual(npmShimTarget(claude, process.env, "win32"), { file: beside, args: [cli] });
    assert.deepEqual(npmShimTarget(put("codex.cmd", SHIM_OLD), process.env, "win32"), { file: beside, args: [codex] });
    assert.deepEqual(startOf(put("agent.cmd", SHIM_EXE), ["%PATH%"], process.env, "win32"), { file: exe, args: ["%PATH%"], verbatim: false });
    // not npm's, or what it names is not there: through cmd.exe, made fit
    assert.equal(npmShimTarget(put("own.cmd", "@echo off\r\n\"%~dp0tool.exe\" %*\r\n"), process.env, "win32"), undefined);
    assert.equal(npmShimTarget(put("gone.cmd", SHIM_NODE.replace("claude-code", "gone")), process.env, "win32"), undefined);
    assert.equal(npmShimTarget(path.join(dir, "missing.cmd"), process.env, "win32"), undefined);
    const own = startOf(path.join(dir, "own.cmd"), ["%PATH%"], { ComSpec: "cmd.exe" }, "win32");
    assert.equal(own.verbatim, true);
    assert.doesNotMatch(own.args.at(-1)!, /%/u);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("no command of strom is started with node's shell option (DEP0190)", () => {
  const src = path.join(import.meta.dirname, "..", "..", "src");
  const found: string[] = [];
  for (const f of fs.readdirSync(src, { recursive: true, encoding: "utf8" }))
    if (f.endsWith(".ts") && /\b(?:spawn|spawnSync|execFile|execFileSync)\([^;]*(?:\bshell:\s*(?!["'])|[{,]\s*shell\s*[,}])/u.test(fs.readFileSync(path.join(src, f), "utf8"))) found.push(f);
  assert.deepEqual(found, []);
});

test("its output passed on and its exit said, under the watchdog too", () => {
  for (const wholeTree of [false, true]) {
    const r = runSync(process.execPath, ["-e", "console.log(JSON.stringify({loggedIn:true, name:'Václav Лхотак'})); process.exit(3)"], { env: process.env, timeout: 10_000, wholeTree });
    assert.equal(r.status, 3, `wholeTree ${wholeTree}`);
    assert.deepEqual(JSON.parse(r.stdout.trim()), { loggedIn: true, name: "Václav Лхотак" });
    assert.equal(r.timedOut, false);
  }
  const missing = runSync(path.join(os.tmpdir(), "no-such-program-of-strom"), [], { env: process.env, timeout: 2000, wholeTree: true });
  assert.equal(missing.stdout, "");
  assert.notEqual(missing.status, 0);
});

/** A program that starts a child of its own (as a launcher starts node) which writes its pid and waits forever. */
function treeScript(dir: string): { script: string; pidFile: string } {
  const pidFile = path.join(dir, "child.pid");
  const child = path.join(dir, "child.js");
  fs.writeFileSync(child, `require("node:fs").writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); setInterval(() => {}, 1000);`);
  const script = path.join(dir, "parent.js");
  fs.writeFileSync(script, `require("node:child_process").spawn(process.execPath, [${JSON.stringify(child)}], { stdio: "ignore" }); setInterval(() => {}, 1000);`);
  return { script, pidFile };
}

test("at its time limit everything it started is ended (its own process group)", { skip: process.platform === "win32" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-runsync-"));
  try {
    const { script, pidFile } = treeScript(dir);
    const r = runSync(process.execPath, [script], { env: process.env, timeout: 1500, wholeTree: true });
    assert.equal(r.timedOut, true);
    const pid = Number(fs.readFileSync(pidFile, "utf8"));
    assert.ok(await gone(pid), "the child it started ended too");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("Windows: a .cmd launcher out of time leaves no node running (K040)", { skip: process.platform !== "win32" }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-runsync-"));
  try {
    const { script, pidFile } = treeScript(dir);
    const launcher = path.join(dir, "agent.cmd");
    fs.writeFileSync(launcher, `@"${process.execPath}" "${script}" %*\r\n`);
    const r = runSync(launcher, ["auth", "status"], { env: process.env, timeout: 3000 });
    assert.equal(r.timedOut, true);
    const pid = Number(fs.readFileSync(pidFile, "utf8"));
    assert.ok(await gone(pid), "the launcher's node and what it started ended");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
