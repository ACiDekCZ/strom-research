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

test("PowerShell's escapes and values put in when it runs: refused next to strom, never past it (B079 N1)", () => {
  const ps = (c: string) => stromThroughCmd(c, true);
  const deny = [
    // the backtick escapes a quote, or goes on to the next line: one command strom whose argument has %…%&…>
    `strom session note "a\`"; ${INJ}"`,
    `strom session note \`\n"${INJ}"`,
    `strom session note "a""; ${INJ}"`,
    `strom session note @"\n${INJ}\n"@`,
    // values PowerShell puts in only when it runs: the hook never sees what they hold
    "strom session note $t",
    "$t = Get-Content notes\\x.txt -Raw; strom session note $t",
    "strom session note $env:T",
    "strom session note (Get-Content notes\\x.txt -Raw)",
    `strom session note "a$([char]38)calc"`,
    `strom session note "Lhoták $t"`,
    "strom session note @a",
    "strom session note @{ a = 1 }",
    "if ($x) { strom person list }",
    "str`om session note x; strom person list `& calc",
    // a backtick anywhere beside strom, single quotes too: no reading here follows it for sure
    "strom session note 'Lhoták `x`'",
    // typographic quotes are PowerShell's quotes too
    `Write-Output „x; strom session note “${INJ}“`,
    `strom session note „x; ${INJ}“`,
    `& ‘C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\strom.cmd’ session note "${INJ}"`,
    // a # starts a comment only at a word's start: a quote in one never hides the next line
    `Write-Output 1 # "\nstrom session note "${INJ}"`,
    `Write-Output 1 #"\nstrom session note x"${INJ}`,
    // here-string or block comment before strom
    `Write-Output @"\n"\n"@; strom session note "${INJ}"`,
    `Write-Output <# " #> 1; strom session note "${INJ}"`,
    // PowerShell 7's background &, cmd's command end, cmd's ' that quotes nothing and its ^ escape
    `Write-Output 1 & strom session note "${INJ}"`,
    `echo ' & strom session note "${INJ}" '`,
    `echo ^" & strom session note "${INJ}"`,
    // a redirection that is not one: mid-command, or a value as its target
    "strom > notes\\out.txt session note x",
    `strom person list > "$(calc)"`,
    "strom person list 2>&1 & calc",
    // a quote never closed
    `strom session note "Lhoták`,
    // cmd /c and powershell -c around it, from PowerShell
    `cmd /c "strom session note $t"`,
    `cmd /c call strom session note "${INJ}"`,
    `call strom session note "${INJ}"`,
    `powershell -NoProfile -Command "Write-Output 1; strom session note '50%'"`,
    `pwsh -c "strom session note 'a' 2>&1 | Out-Null; strom session note (Get-Date)"`,
  ];
  for (const c of deny) assert.equal(ps(c), true, c);
  const pass = [
    // B079 N2: PowerShell redirects strom's output itself — cmd.exe never gets 2>&1 or > file
    "strom person list 2>&1",
    "strom person list > notes\\out.txt",
    "strom person list 2>&1 > notes\\lhoták.txt",
    "strom person list >> 'notes\\Lhoták 李.txt' 2>$null",
    "strom person list *> notes/out.txt",
    "strom --args-file notes\\x.txt 2>&1",
    "strom person list 2>&1 | Select-Object -First 5",
    "Get-Content notes\\x.txt | strom --args-file -",
    // PowerShell elsewhere in the command, quotes and brackets inside strom's quotes: as typed
    'strom person list | Where-Object { $_ -match "Lhoták" }',
    'strom person list --json | ConvertFrom-Json | ForEach-Object { $_.id }',
    `strom session note "Anna (1890) – „Lhoták“ {Пётр} [李] @Lhota"`,
    `strom session note „Lhoták z Lhoty“`,
    "strom session note 'Lhoták $5 @ (1890) {x}'",
    "cd C:\\Users\\Lhoták\\Documents\\Strom\\Lhota; $x = Get-ChildItem notes; $x.Count",
    `Get-ChildItem "C:\\Users\\Lhoták\\Documents\\Strom" | ForEach-Object { $_.Name }`,
  ];
  for (const c of pass) assert.equal(ps(c), false, c);
});

test("PowerShell: a # or a control character beside strom is refused, whatever a reading finds (B079 round 2)", () => {
  const ps = (c: string) => stromThroughCmd(c, true);
  const deny = [
    // a lone CR ends a line and a # comment in PowerShell: the pipe goes on to the next line, strom.cmd gets %…%&…
    `strom person list | #c\rstrom session note "${INJ}"`,
    `strom person list && #c\rstrom session note "${INJ}"`,
    `#c\rstrom session note "${INJ}"`,
    `#c\r.\\strom.cmd session note "${INJ}"`,
    `strom person list | #c\rstrom session note "${INJ}" 2>&1`,
    `strom person list\rstrom session note "${INJ}"`,
    // block comments: PowerShell drops them, the next word is the command
    `<# #> strom session note "${INJ}"`,
    `<#\n#>strom session note "${INJ}"`,
    `strom<# #> session note "${INJ}"`,
    `strom.cmd<# x #> session note "Lhoták"`,
    // any #, any other control character, the Unicode line and paragraph ends — quoted ones too
    "strom person list # Lhoták, Пётр",
    `strom session note "fol. #12"`,
    "strom person list\t| Select-Object -First 5",
    "strom session note \u0000x",
    "strom session note x\u0085strom session note y",
    `strom person list\u2028strom session note "${INJ}"`,
    `strom person list\u2029strom session note "${INJ}"`,
    "strom session note x\u001b[2J",
    `Write-Output 1 #\rSTROM-beta session note "${INJ}"`,
    `C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\strom.cmd person list # x`,
    // a shell around it reads the same
    `powershell -c "strom person list | #c\rstrom session note '50%'"`,
  ];
  for (const c of deny) assert.equal(ps(c), true, JSON.stringify(c));
  const pass = [
    // a line feed, CRLF too, ends a line as every reading here knows
    "cd C:\\Users\\Lhoták\\Documents\\Strom\\Lhota\r\nstrom person list",
    "strom status --json\nstrom person list 2>&1",
    // a # or a tab where strom is not
    "Get-ChildItem notes # Lhoták, Пётр",
    "Write-Output 'a\tb' <# x #>",
    "Get-Content stromy.txt # stromy is another word",
    // strom's own words, no # and no control character: as before
    `strom session note "Anna (1890) – „Lhoták“ {Пётр} [李]"`,
  ];
  for (const c of pass) assert.equal(ps(c), false, JSON.stringify(c));
  // Git Bash's own strom: a CR or a # is text or bash's comment there, as before
  assert.equal(stromThroughCmd("strom person list # Lhoták", false), false);
  assert.match(cmdRefusal(), /a # \(a comment\) or a control character/u);
});

test("Git Bash: strom.cmd or cmd /c through cmd.exe — its escapes, values and globs too; its own strom as typed (B079 N1)", () => {
  const bash = (c: string) => stromThroughCmd(c, false);
  for (const c of [
    `strom.cmd session note "a\\"; ${INJ}"`,
    "strom.cmd session note $T",
    `strom.cmd session note "$(cat notes/x.txt)"`,
    "strom.cmd session note *",
    "strom.cmd session note a{b,c}",
    `echo $'\\'' ; strom.cmd session note "${INJ}"`,
    `cat <<EOF\n"\nEOF\nstrom.cmd session note "${INJ}"`,
    `echo 1 # "\nstrom.cmd session note "${INJ}"`,
    `cmd //c "strom session note '50%'"`,
    `powershell -c "strom session note $t"`,
  ])
    assert.equal(bash(c), true, c);
  for (const c of [
    "strom session note $T",
    `strom session note "$(cat notes/x.txt)" 2>&1`,
    `strom session note "Lhoták & 李 100%"`,
    "strom.cmd person list 2>&1 | head -5",
    "strom.cmd person list > /dev/null",
  ])
    assert.equal(bash(c), false, c);
  assert.match(cmdRefusal(), /\$x, \$\(…\), \(…\), @x/u);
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
