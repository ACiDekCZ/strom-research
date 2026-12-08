// strom from an agent's shell on Windows (B079). The installer gives two commands: `strom`, a sh script for Git Bash, and
// `strom.cmd` for PowerShell and cmd. strom.cmd runs through cmd.exe, which reads the caller's command line before the
// batch file starts: a %…% in it is expanded, and & | < > ^ outside its quotes end the command and start another — a text
// from a web page an agent copies into an argument (`--note "…%CMDCMDLINE:~-1%&…"`) could so run any program, past the
// rule that allows the agent strom alone. Nothing inside a .cmd can undo that. So an agent calls strom from Bash (Git
// Bash), where strom gets each word as it is, and a text goes through a file (strom --args-file, strom batch --file);
// where Claude Code has no Git Bash (PowerShell is its only shell then) the tree's shell hook refuses a strom command
// whose words cmd.exe would read as its own, and says the way through a file.

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";

/**
 * The Git Bash Claude Code would use on this computer, in its own order (code.claude.com, troubleshoot-install and
 * env-vars, checked 2026-12-08): CLAUDE_CODE_GIT_BASH_PATH (a bash.exe, sh.exe, bash or sh), Git for Windows in Program
 * Files, then the Git whose git.exe is on PATH. Undefined: none — Claude Code's only shell is PowerShell there. strom's
 * own MinGit (not on PATH, no bash) never counts.
 */
export function gitBash(env: Env, exists: (file: string) => boolean = fs.existsSync): string | undefined {
  const w = path.win32;
  const set = env.CLAUDE_CODE_GIT_BASH_PATH?.trim();
  if (set && /^(?:bash|sh)(?:\.exe)?$/iu.test(w.basename(set)) && exists(set)) return set;
  const roots = [env.ProgramFiles ?? env.PROGRAMFILES ?? "C:\\Program Files", env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)"];
  for (const root of roots) {
    const bash = w.join(root, "Git", "bin", "bash.exe");
    if (exists(bash)) return bash;
  }
  for (const dir of (env.PATH ?? env.Path ?? "").split(";").map((d) => d.trim()).filter(Boolean)) {
    if (!exists(w.join(dir, "git.exe"))) continue;
    // <Git>\cmd\git.exe, <Git>\bin\git.exe, <Git>\mingw64\bin\git.exe: bash.exe in <Git>\bin
    for (const up of [w.join(dir, "..", "bin", "bash.exe"), w.join(dir, "bash.exe"), w.join(dir, "..", "..", "bin", "bash.exe")]) if (exists(w.normalize(up))) return w.normalize(up);
  }
  return undefined;
}

/** What cmd.exe reads as its own in a command line: a variable (%…%, !…!), an escape, a command's end or a redirection. */
export const CMD_READS = /[%!^&|<>]/u;

/** strom (`ext`: what may follow its name) by its name or path first in a part of a command, a quoted path with spaces too. */
const stromFirst = (ext: string) => {
  const name = String.raw`strom(?:-[\p{L}\p{N}_.-]+?)?${ext}`;
  return new RegExp(String.raw`^(?:'(?:[^']*[\\/])?${name}'|"(?:[^"]*[\\/])?${name}"|(?:[^\s'"]*[\\/])?${name})(?:\s|$)`, "iu");
};
/** strom by its name or path, as PowerShell or cmd starts it (strom.cmd for `strom`). */
const STROM_FIRST = stromFirst(String.raw`(?:\.cmd|\.exe|\.bat)?`);
/** strom by a batch file's name (strom.cmd, strom-beta.bat): through cmd.exe from any shell, Git Bash's too. */
const STROM_BATCH = stromFirst(String.raw`\.(?:cmd|bat)`);

/** The parts of a command line between ; && || | and new lines outside quotes, each trimmed. */
export function commandParts(command: string): string[] {
  const parts: string[] = [];
  let part = "";
  let quote: string | undefined;
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!;
    if (quote) {
      part += c;
      if (c === quote) quote = undefined;
    } else if (c === "'" || c === '"') {
      quote = c;
      part += c;
    } else if (c === ";" || c === "\n" || c === "|" || (c === "&" && command[i + 1] === "&")) {
      parts.push(part.trim());
      part = "";
      if (command[i + 1] === c) i++;
    } else part += c;
  }
  parts.push(part.trim());
  return parts.filter(Boolean);
}

/** A part without the shell around it: PowerShell's call operator, `cmd /c`, `powershell -Command` (one level each). */
function bare(part: string): { text: string; viaCmd: boolean } {
  let c = part.trim();
  let viaCmd = false;
  for (let i = 0; i < 3; i++) {
    const cmd = /^(?:"[^"]*?cmd(?:\.exe)?"|\S*?(?<![\p{L}\p{N}])cmd(?:\.exe)?)\s+(?:\/[a-z](?::\S*)?\s+)*?\/[ck]\s+(.*)$/isu.exec(c);
    const ps = /^(?:"[^"]*?(?:powershell|pwsh)(?:\.exe)?"|\S*?(?:powershell|pwsh)(?:\.exe)?)\s(?:.*?\s)??-(?:command|c)\s+(.*)$/isu.exec(c);
    const inner = cmd ? cmd[1]! : ps ? ps[1]! : undefined;
    if (inner === undefined) break;
    if (cmd) viaCmd = true;
    c = inner.trim();
    const quoted = /^(['"])(.*)\1$/su.exec(c);
    if (quoted) c = quoted[2]!.trim();
  }
  return { text: c.replace(/^&\s*/u, ""), viaCmd };
}

/**
 * Whether a shell command runs strom through cmd.exe with words cmd.exe reads as its own (CMD_READS) — the strom part
 * of it, never another part (`strom person list | Select-Object -First 5` is fine). `viaCmd`: the shell itself starts
 * strom so (PowerShell, cmd, the terminal of Claude's desktop app on Windows); else only strom.cmd / cmd /c strom by name
 * count (Git Bash runs the sh script `strom`, but a .cmd through cmd.exe).
 */
export function stromThroughCmd(command: string, viaCmd: boolean): boolean {
  return commandParts(command).some((part) => {
    const b = bare(part);
    const strom = (viaCmd || b.viaCmd ? STROM_FIRST : STROM_BATCH).exec(b.text);
    return !!strom && CMD_READS.test(b.text.slice(strom[0].length));
  });
}

/** The shell tools whose `strom` is strom.cmd on Windows: all but Bash (Claude Code's and Grok's — Git Bash there). */
export function shellRunsCmd(tool: string): boolean {
  return tool !== "Bash" && tool !== "bash";
}

/** The refusal the agent reads (its words, English: for the agent). */
export function cmdRefusal(): string {
  return (
    "strom: on Windows this strom runs through cmd.exe (strom.cmd), which reads % ! ^ & | < > in a command line as its own — " +
    "a text with them could run another program, past what you are allowed. Run strom from Bash (Git Bash) where you have it; " +
    "else write the command line as you would type it (without the word strom) into a file of notes/ with your file tool, " +
    "and run: strom --args-file notes/<file>.txt (several writing commands at once: strom batch --file notes/<file>.txt)."
  );
}

/** The agent's guide and AGENTS.md on Windows: how to call strom (`q`: the quote around code). Empty on another system. */
export function windowsShellRule(q: string, platform: NodeJS.Platform = process.platform): string {
  return platform === "win32"
    ? `On Windows run strom from Bash (Git Bash: ${q}strom …${q}) where you have it: strom gets each word as typed there. From PowerShell or cmd, ${q}strom${q} is strom.cmd, run through cmd.exe, which reads % ! ^ & | < > in a command line as its own — a text (a note, a reason, a summary, a quote) goes into a file: the command line as typed, without the word strom, in a file of notes/ written with your file tool, run by ${q}strom --args-file notes/<file>.txt${q} (several writing commands, a line each: ${q}strom batch --file notes/<file>.txt${q}).`
    : "";
}
