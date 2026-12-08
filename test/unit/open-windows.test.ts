// Opening a folder, a file or the handover window on Windows (B079): never through cmd.exe /c start with the path in
// its line — cmd.exe expands %…% there (a research folder named Lho%PATH%tákovi opens something else, %CMDCMDLINE:~-1%
// ends the quotes and runs what follows) and reads & ^ | < > as its own. PowerShell has the shell open it, the path in
// the child's environment alone. Nothing is started here: the payloads are only strings.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";
import { OPEN_PATH_VAR, openCommand, windowsOpen } from "../../src/core/open.ts";
import { handoverCommand, openInNewTerminal } from "../../src/core/shortcut.ts";

const NFD = "Lhota\u0301kovi"; // á decomposed
const PAYLOADS = [
  "C:\\Users\\Lhoták\\Lho%CMDCMDLINE:~-1%&type nul>INJ&rem\\.strom\\open\\strom-x.cmd",
  "C:\\Výzkumy\\Lho%PATH%tákovi",
  "C:\\Výzkumy\\Lhota !x! & spol, [1]",
  `C:\\Výzkumy\\${NFD}`,
  "C:\\Výzkumy\\Лхота 河北 Ὀδυσσεύς",
  "C:\\a^b|c<d>e;f=g\"h",
  "D:\\Lhota%%USERNAME%%\\x.ged",
];

/** The pieces of a payload that must never reach a command's text. */
const pieces = (p: string) => p.split("\\").filter((s) => s.length > 2);

function assertNoCmd(c: { command: string; args: string[]; env: NodeJS.ProcessEnv }, p: string, comSpec: string): void {
  const program = path.win32.basename(c.command).toLowerCase();
  assert.notEqual(program, "cmd.exe", "not cmd.exe");
  assert.notEqual(program, "cmd");
  assert.notEqual(c.command, comSpec, "not ComSpec");
  assert.equal(c.command, "powershell.exe");
  assert.deepEqual(c.args.slice(0, 3), ["-NoProfile", "-NonInteractive", "-Command"]);
  const text = [c.command, ...c.args].join("\n");
  for (const piece of pieces(p)) assert.ok(!text.includes(piece), `${JSON.stringify(piece)} not in the command: ${text}`);
  for (const bad of ["%PATH%", "CMDCMDLINE", "!x!", "Лхота", "河北", NFD, "INJ", "start"]) assert.ok(!text.includes(bad), `${bad} not in the command`);
  assert.ok(!c.args[3]!.includes('"'), "no double quote in PowerShell's text (powershell.exe's own line parsing)");
  // read from the child's environment: by PowerShell, or by cmd.exe in the new console window
  assert.ok(c.args[3]!.includes(`$env:${OPEN_PATH_VAR}`) || c.args[3]!.includes(`%${OPEN_PATH_VAR}%`), "the path read from the child's environment");
  // exactly as given: no normalization (NFD stays NFD), nothing quoted or escaped
  assert.equal(c.env[OPEN_PATH_VAR], p);
  assert.equal(Buffer.compare(Buffer.from(c.env[OPEN_PATH_VAR]!, "utf8"), Buffer.from(p, "utf8")), 0);
}

test("B079: a folder or a file on Windows opens without cmd.exe, its path only in the child's environment", () => {
  const comSpec = "C:\\Windows\\system32\\cmd.exe";
  for (const p of PAYLOADS) {
    const c = openCommand(p, { ComSpec: comSpec, SystemRoot: "C:\\Windows", STROM_LANG: "cs" }, "win32")!;
    assertNoCmd(c, p, comSpec);
    assert.match(c.args[3]!, /UseShellExecute=\$true/u, "as a double-click: the shell opens it");
    assert.match(c.args[3]!, new RegExp(`\\$env:${OPEN_PATH_VAR}=\\$null`, "u"), "cleared before, nothing opened inherits it");
    assert.equal(c.env.STROM_LANG, "cs", "the rest of the environment as it was");
    assert.equal(c.env.ComSpec, comSpec);
  }
  // the program and its text the same for every path
  const one = openCommand(PAYLOADS[0]!, {}, "win32")!;
  for (const p of PAYLOADS) assert.deepEqual(openCommand(p, {}, "win32")!.args, one.args);
});

test("B079: the handover window on Windows: a new console without cmd.exe /c start, the script's path only in the environment", () => {
  for (const p of PAYLOADS) {
    const c = handoverCommand(p);
    assertNoCmd(c, p, process.env.ComSpec ?? "cmd.exe");
    // cmd.exe runs the .cmd in its new window with a fixed line: the path through its variable, expanded once, in quotes
    assert.match(c.args[3]!, /\$i\.Arguments='\/d \/v:off \/s \/c '\+\$q\+\$q\+'%STROM_OPEN_PATH%'\+\$q\+\$q;/u);
    assert.match(c.args[3]!, /UseShellExecute=\$true/u, "a console window of its own");
    assert.doesNotMatch(c.args[3]!, /\$env:STROM_OPEN_PATH=\$null/u, "the window needs it; the script clears it");
  }
  assert.deepEqual(handoverCommand(PAYLOADS[1]!).args, windowsOpen("C:\\x.cmd", {}, "console").args);
});

test("B079: links on Windows still go to their scheme's handler; macOS and Linux as they were", () => {
  const url = "https://example.org/a?b=1&c=%41";
  assert.deepEqual(openCommand(url, {}, "win32"), { command: "rundll32.exe", args: ["url.dll,FileProtocolHandler", url], env: {} });
  const p = `/Users/lhota/Výzkumy/Lho%PATH%tákovi & ${NFD}`;
  assert.deepEqual(openCommand(p, { HOME: "/x" }, "darwin"), { command: "open", args: [p], env: { HOME: "/x" } });
  assert.deepEqual(openCommand(p, { DISPLAY: ":0" }, "linux"), { command: "xdg-open", args: [p], env: { DISPLAY: ":0" } });
  assert.equal(openCommand(p, { DISPLAY: "", WAYLAND_DISPLAY: "" }, "linux"), undefined, "no desktop");
});

test("B079: the handover .cmd in a folder with %, &, !, a comma, NFD and another script: its variables cleared, % doubled", () => {
  const w = new World();
  const cwd = path.join(w.dir, `Lho%PATH%tákovi & !x!, ${NFD} Лхота`);
  fs.mkdirSync(cwd, { recursive: true });
  const env = { ...w.env, STROM_ISOLATED: "1", STROM_TERMINAL_TEST: "script", STROM_CONFIG_DIR: path.join(cwd, "config"), CLAUDECODE: "1" };
  assert.equal(openInNewTerminal(["chat", "--agent", "claude"], cwd, env, "win32"), true);
  const dir = path.join(cwd, ".strom", "open");
  const file = fs.readdirSync(dir).find((f) => f.endsWith(".cmd"))!;
  const lines = fs.readFileSync(path.join(dir, file), "utf8").split("\r\n");
  assert.ok(lines.includes(`set "${OPEN_PATH_VAR}="`), "the variable that brought the path is not passed on");
  assert.ok(lines.includes('set "CLAUDECODE="'));
  const cleared = lines.indexOf(`set "${OPEN_PATH_VAR}="`);
  const runs = lines.findIndex((l) => l.includes('"chat" "--agent" "claude"'));
  assert.ok(cleared >= 0 && cleared < runs, "cleared before strom starts");
  const doubled = (s: string) => s.replace(/%/g, "%%");
  assert.ok(lines.includes(`cd /d "${doubled(cwd)}"`), lines.join("\n"));
  assert.ok(lines.includes(`set "STROM_CONFIG_DIR=${doubled(path.join(cwd, "config"))}"`), "a setting's % doubled too");
  assert.ok(!lines.some((l) => /(?<!%)%PATH%(?!%)/u.test(l)), "no single %PATH% left for cmd.exe to expand");
  assert.ok(!lines.some((l) => l.startsWith(`set "${OPEN_PATH_VAR}=`) && l !== `set "${OPEN_PATH_VAR}="`), "its value never written");
  w.cleanup();
});
