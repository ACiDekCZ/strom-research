// B079: on Windows `strom` from PowerShell or cmd is strom.cmd, run through cmd.exe, which reads % ! ^ & | < > in the
// caller's command line as its own — a text an agent copies into an argument could run another program, past the rule
// that allows strom alone. The agent is sent to Git Bash's strom (the tree's and the user's rules, AGENTS.md, the guide),
// texts go through a file (strom --args-file), and the tree's shell hook refuses strom through cmd.exe with such words.
// Payloads here are strings only: nothing is ever run.

import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { CMD_READS, cmdRefusal, gitBash, stromThroughCmd, windowsShellRule } from "../../src/core/winshell.ts";
import { allowRulesFor } from "../../src/agents/global.ts";

const INJ = "X%CMDCMDLINE:~-1%&type nul>INJ079&rem";
const w = path.win32;

test("Git Bash found as Claude Code finds it: its variable, Program Files, the git on PATH — strom's MinGit never (B079)", () => {
  const files = (...f: string[]) => (p: string) => f.map((x) => w.normalize(x).toLowerCase()).includes(w.normalize(p).toLowerCase());
  const pf = { ProgramFiles: "C:\\Program Files", "ProgramFiles(x86)": "C:\\Program Files (x86)", PATH: "" };
  assert.equal(gitBash({ ...pf, CLAUDE_CODE_GIT_BASH_PATH: "D:\\Nástroje\\Git\\bin\\bash.exe" }, files("D:\\Nástroje\\Git\\bin\\bash.exe")), "D:\\Nástroje\\Git\\bin\\bash.exe");
  // a variable naming another program: not Claude Code's either
  assert.equal(gitBash({ ...pf, CLAUDE_CODE_GIT_BASH_PATH: "D:\\x\\cmd.exe" }, files("D:\\x\\cmd.exe")), undefined);
  assert.equal(gitBash(pf, files("C:\\Program Files\\Git\\bin\\bash.exe")), "C:\\Program Files\\Git\\bin\\bash.exe");
  assert.equal(gitBash(pf, files("C:\\Program Files (x86)\\Git\\bin\\bash.exe")), "C:\\Program Files (x86)\\Git\\bin\\bash.exe");
  const user = "C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Git";
  assert.equal(gitBash({ ...pf, PATH: `C:\\Windows;${user}\\cmd` }, files(`${user}\\cmd\\git.exe`, `${user}\\bin\\bash.exe`)), `${user}\\bin\\bash.exe`);
  // strom's own MinGit: not on PATH, no bash in it
  const mingit = "C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\git";
  assert.equal(gitBash(pf, files(`${mingit}\\cmd\\git.exe`)), undefined);
  assert.equal(gitBash({ ...pf, PATH: `${mingit}\\cmd` }, files(`${mingit}\\cmd\\git.exe`)), undefined, "a git without bash beside it");
});

test("strom through cmd.exe with words cmd.exe reads as its own: found in the strom part only, any script (B079)", () => {
  const ps = (c: string) => stromThroughCmd(c, true);
  for (const c of [
    `strom task add "${INJ}"`,
    `strom session note '${INJ}'`,
    `strom note add P0001 'Lhoták&calc'`,
    `strom person add "Anna %PATH%"`,
    `strom note add P0001 "!x! Пётр"`,
    `strom note add P0001 "a ^& b"`,
    `strom note add P0001 "a | b"`,
    `strom note add P0001 "a > b.txt"`,
    `& 'C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\strom.cmd' session note "${INJ}"`,
    `& "C:\\Users\\Lhoták\\.strom\\bin\\strom" session note "50%"`,
    `strom-beta session note "50%"`,
    `& 'C:\\Program Files\\Strom Lhoták\\strom.cmd' session note "50%"`,
    `& "D:\\Výzkum Lhota\\.strom\\bin\\strom.cmd" session note "a&b"`,
    `Set-Location .; strom session note "${INJ}"`,
    `powershell.exe -NoProfile -Command "strom session note '50%'"`,
    `strom session note "李 & Пётр"`,
  ])
    assert.equal(ps(c), true, c);
  for (const c of [
    "strom person list --limit 5",
    "strom person list | Select-Object -First 5",
    "strom --args-file notes/b079.txt",
    'Set-Content notes/x.txt "a&b"; strom --args-file notes/x.txt',
    `strom session note "Lhoták z Lhoty 1890-1900, Пётр, 李"`,
    `echo "strom x & y"`,
    `Write-Output "${INJ}"`,
  ])
    assert.equal(ps(c), false, c);
  // Git Bash: its strom is the sh script — only a .cmd by name, or cmd /c, goes through cmd.exe
  const bash = (c: string) => stromThroughCmd(c, false);
  assert.equal(bash(`strom session note "${INJ}"`), false);
  assert.equal(bash(`strom.cmd session note "${INJ}"`), true);
  assert.equal(bash(`/c/Users/Lhoták/AppData/Local/Programs/Strom/strom.cmd session note "50%"`), true);
  assert.equal(bash(`cmd /c strom session note "50%"`), true);
  assert.equal(bash(`cmd.exe /d /s /c "strom session note 'a&b'"`), true);
  assert.equal(bash("strom.cmd person list"), false, "nothing for cmd.exe to read");
  assert.ok(CMD_READS.test("%") && !CMD_READS.test("„Lhoták“ – Пётр"));
  assert.match(cmdRefusal(), /strom --args-file notes\/<file>\.txt/u);
});

test("the guide's and AGENTS.md's rule for Windows: Git Bash's strom, texts through a file; nothing elsewhere (B079)", () => {
  assert.match(windowsShellRule("`", "win32"), /^On Windows run strom from Bash \(Git Bash: `strom …`\).*strom\.cmd, run through cmd\.exe.*`strom --args-file notes\/<file>\.txt`/u);
  for (const other of ["darwin", "linux"] as const) assert.equal(windowsShellRule("`", other), "");
});

test("the user's rules for Claude Code on Windows: Git Bash's strom, never strom.cmd through a shell that has Git Bash (B079)", () => {
  const dir = "C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom";
  const launchers = [`${dir}\\strom.cmd`, `${dir}\\strom`];
  assert.deepEqual(allowRulesFor("claude", launchers, "win32", true), ["Bash(strom:*)", `Bash(${dir}\\strom:*)`]);
  // no Git Bash: PowerShell is Claude Code's only shell — its rules stay (the tree's hook refuses what cmd.exe would read)
  assert.deepEqual(allowRulesFor("claude", launchers, "win32", false), ["Bash(strom:*)", "PowerShell(strom:*)", `PowerShell(${dir}\\strom.cmd:*)`, `Bash(${dir}\\strom:*)`, `PowerShell(${dir}\\strom:*)`]);
  assert.deepEqual(allowRulesFor("grok", launchers, "win32", false), ["Bash(strom:*)", `Bash(${dir}\\strom:*)`]);
  assert.deepEqual(allowRulesFor("antigravity", launchers, "win32", true), ["command(strom)"]);
  // macOS and Linux: as before
  assert.deepEqual(allowRulesFor("claude", ["/Users/lhotak/.local/bin/strom"], "darwin", false), ["Bash(strom:*)", "PowerShell(strom:*)", "Bash(/Users/lhotak/.local/bin/strom:*)", "PowerShell(/Users/lhotak/.local/bin/strom:*)"]);
});
