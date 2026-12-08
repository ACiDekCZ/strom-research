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

// How a shell reads a command line, as far as it matters here: its quotes, its escape, where a command ends, comments.
// The hook cannot know every shell's reading for sure (PowerShell 5.1 and 7, cmd, the desktop app's terminal), so it
// reads a command each way one of them could and refuses when any reading finds strom with words cmd.exe would read as
// its own (B079 N1: a reading that missed PowerShell's backtick let `strom note "a`"; …&…"` through).
type Syntax = {
  /** Characters that open and close a double-quoted (`dq`) or a single-quoted (`sq`) text; any of the kind closes. */
  dq: string;
  sq: string;
  /** The escape character outside single quotes (in double ones too when `escInDq`): the next character is text. */
  esc: string;
  escInDq: boolean;
  /** `;` ends a command (not in cmd). */
  semi: boolean;
  /** A lone & ends a command (PowerShell 7's and sh's background, cmd's command end) — never in `2>&1`. */
  amp: boolean;
  /** # at a word's start is a comment to the line's end. */
  comments: boolean;
  /** ( ) { } end a command (PowerShell's and sh's values and blocks; cmd's only in blocks, never in a command's words). */
  groups: boolean;
  /** Whose values strom gets only when the shell runs (`dynamic`). */
  shell: "ps" | "sh" | "cmd";
};

const SMART_DQ = "“”„";
const SMART_SQ = "‘’‚‛";
const ps = (smart: boolean, comments: boolean, amp: boolean): Syntax => ({ dq: smart ? `"${SMART_DQ}` : '"', sq: smart ? `'${SMART_SQ}` : "'", esc: "`", escInDq: true, semi: true, amp, comments, groups: true, shell: "ps" });
const sh = (comments: boolean, amp: boolean): Syntax => ({ dq: '"', sq: "'", esc: "\\", escInDq: true, semi: true, amp, comments, groups: true, shell: "sh" });
const CMD: Syntax = { dq: '"', sq: "", esc: "^", escInDq: false, semi: false, amp: true, comments: false, groups: false, shell: "cmd" };
const BOTH = [true, false];
/** PowerShell (with and without its typographic quotes, comments, a lone &) and cmd: the shells of strom.cmd. */
const PS_READINGS = [...BOTH.flatMap((smart) => BOTH.flatMap((comments) => BOTH.map((amp) => ps(smart, comments, amp)))), CMD];
const SH_READINGS = BOTH.flatMap((comments) => BOTH.map((amp) => sh(comments, amp)));

/** A command of a command line: its text, of each character whether it is outside quotes (o) or in double (d) or single (s) ones, what ended it, a quote left open. */
type Part = { text: string; kinds: string; end?: string; open: boolean };

function partsOf(command: string, s: Syntax): Part[] {
  const parts: Part[] = [];
  let text = "";
  let kinds = "";
  let quote: "d" | "s" | undefined;
  const push = (end?: string) => {
    const lead = text.length - text.trimStart().length;
    const t = text.trim();
    if (t) parts.push({ text: t, kinds: kinds.slice(lead, lead + t.length), ...(end ? { end } : {}), open: !!quote });
    text = "";
    kinds = "";
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!;
    if (c === s.esc && quote !== "s" && (quote !== "d" || s.escInDq) && i + 1 < command.length) {
      const k = quote ?? "o";
      text += c + command[i + 1];
      kinds += k + k;
      i++;
    } else if (quote) {
      text += c;
      kinds += quote;
      if ((quote === "d" ? s.dq : s.sq).includes(c)) quote = undefined;
    } else if (s.dq.includes(c) || (s.sq && s.sq.includes(c))) {
      quote = s.dq.includes(c) ? "d" : "s";
      text += c;
      kinds += quote;
    } else if (s.comments && c === "#" && (!text.trim() || /\s/u.test(text[text.length - 1]!))) {
      while (i + 1 < command.length && command[i + 1] !== "\n") i++;
    } else if (c === "\n" || (c === ";" && s.semi) || (s.groups && "(){}".includes(c))) push(c);
    else if (c === "|" || (c === "&" && command[i + 1] === "&")) {
      push(c);
      if (command[i + 1] === c) i++;
    } else if (c === "&" && s.amp && text[text.length - 1] !== ">") push(c);
    else {
      text += c;
      kinds += "o";
    }
  }
  push();
  return parts;
}

/** A redirection at a command's end, which the shell itself does and cmd.exe never gets: 2>&1, > file, 2>$null (B079 N2). */
const REDIRECT_END = /\s(?:[1-6*]?>&[1-6]|[1-6*]?>>?[ \t]*(?:\$null|"[^"`$\n]*"|'[^'\n]*'|[^\s"'`$@(){}<>&|;%!^,]+))\s*$/iu;

/** strom (or cmd, powershell) at a place a command starts, by any reading — what lets the readings below count. */
const AT_START = String.raw`(?:^|[;|&(){}\n])\s*(?:&\s*|\.\s+)?(?:['"${SMART_DQ}${SMART_SQ}][^'"${SMART_DQ}${SMART_SQ}\n]*?[\\/]|['"${SMART_DQ}${SMART_SQ}]|[^\s'"${SMART_DQ}${SMART_SQ};|&]*[\\/])?`;
const STROM_AT_START = new RegExp(String.raw`(?:${AT_START}|\s\/\/?[ck]\s+['"]?|\s-c(?:ommand)?\s+['"]?)strom(?:-[\p{L}\p{N}_.-]+?)?(?:\.(?:cmd|exe|bat))?(?:['"${SMART_DQ}${SMART_SQ}\s]|$)`, "iu");
const CMD_AT_START = new RegExp(String.raw`${AT_START}(?:strom(?:-[\p{L}\p{N}_.-]+?)?\.(?:cmd|bat)|cmd|powershell|pwsh)(?:\.exe)?(?:['"\s]|$)`, "iu");
/** What no reading here follows for sure — an escape, a value put in only when the command runs, a here-string, a block comment. */
const PS_UNSURE = /`|\$\(|@["'“”„‘’‚‛]|<#/u;
const SH_UNSURE = /`|\$\(|\$'|<<|<\(|>\(/u;

/** One level of a shell around a command: `cmd /c …`, `powershell -Command …` (the text, its quotes off). */
function shellAround(part: string): { shell: "cmd" | "ps"; text: string } | undefined {
  const c = part.replace(/^(?:&\s*|\.\s+)/u, "");
  const cmd = /^(?:"[^"]*?cmd(?:\.exe)?"|\S*?(?<![\p{L}\p{N}])cmd(?:\.exe)?)\s+(?:\/\/?[a-z](?::\S*)?\s+)*?\/\/?[ck]\s+(.*)$/isu.exec(c);
  const pws = /^(?:"[^"]*?(?:powershell|pwsh)(?:\.exe)?"|\S*?(?:powershell|pwsh)(?:\.exe)?)\s(?:.*?\s)??-(?:command|c)\s+(.*)$/isu.exec(c);
  const inner = cmd ? cmd[1]! : pws ? pws[1]! : undefined;
  if (inner === undefined) return undefined;
  const t = inner.trim();
  const quoted = /^(['"])(.*)\1$/su.exec(t);
  return { shell: cmd ? "cmd" : "ps", text: quoted ? quoted[2]!.trim() : t };
}

/** The words a shell gives strom only when it runs, or as other words (a glob, `~`), by the kind of quote they are in. */
function dynamic(c: string, kind: string, shell: Syntax["shell"]): boolean {
  if (kind === "s" || shell === "cmd") return false;
  if (kind === "d") return c === "$" || c === "`";
  return shell === "ps" ? "$`@".includes(c) : "$`*?[~".includes(c);
}

function partThrough(p: Part, shell: "ps" | "sh", s: Syntax, depth: number): boolean {
  const around = shellAround(p.text);
  if (around) return around.shell === "cmd" ? cmdThrough(around.text, depth + 1) : through(around.text, "ps", depth + 1);
  const call = /^(?:&\s*|\.\s+|call\s+)/iu.exec(p.text)?.[0].length ?? 0;
  let text = p.text.slice(call);
  let kinds = p.kinds.slice(call);
  // typographic quotes around strom's path as plain ones (one UTF-16 unit each: the kinds stay in place)
  const name = (shell === "sh" ? STROM_BATCH : STROM_FIRST).exec(text.replace(/[“”„]/gu, '"').replace(/[‘’‚‛]/gu, "'"));
  if (!name) return false;
  // a quote left open, a value (…) or a block { } around or after it: refused
  if (p.open || (p.end !== undefined && "(){}".includes(p.end))) return true;
  for (let m = REDIRECT_END.exec(text); m; m = REDIRECT_END.exec(text)) {
    if (m.index < name[0].length - 1 || kinds[m.index + m[0].indexOf(">")] !== "o") break;
    text = text.slice(0, m.index).trimEnd();
    kinds = kinds.slice(0, text.length);
  }
  const rest = text.slice(name[0].length);
  const restKinds = kinds.slice(name[0].length);
  return CMD_READS.test(rest) || [...rest].some((c, i) => dynamic(c, restKinds[i]!, s.shell));
}

/** strom named anywhere in a command, as a word (strom, strom.cmd, strom-beta, a path ending in it). */
const STROM_WORD = /(?<![\p{L}\p{M}\p{N}_])strom(?![\p{L}\p{M}\p{N}_])/iu;
/**
 * What PowerShell or cmd could read as a line's end, a comment's or a block comment's edge: any control character but a
 * line feed (a lone CR ends a line and a # comment in PowerShell, B079 round 2; a tab, NUL), U+0085, U+2028, U+2029, and
 * any # (a comment, <# #>, strom<# #>). Beside strom, refused whatever a reading finds: no more readings to follow.
 */
const PS_NEVER = /[\p{Cc}\u2028\u2029#]/u;

function through(command: string, shell: "ps" | "sh", depth: number): boolean {
  if (depth > 3) return true;
  if (shell === "ps" && STROM_WORD.test(command) && PS_NEVER.test(command.replace(/\r?\n/gu, ""))) return true;
  if (shell === "ps" ? STROM_AT_START.test(command) && PS_UNSURE.test(command) : CMD_AT_START.test(command) && SH_UNSURE.test(command)) return true;
  return (shell === "ps" ? PS_READINGS : SH_READINGS).some((s) => partsOf(command, s).some((p) => partThrough(p, shell, s, depth)));
}

/** The command cmd /c runs: strom first with anything cmd.exe or the shell before it reads as its own, or a command of it so. */
function cmdThrough(command: string, depth: number): boolean {
  const t = command.replace(/^(?:&\s*|call\s+)/iu, "");
  const name = STROM_FIRST.exec(t);
  if (name && /[%!^&|<>`$@(){}]/u.test(t.slice(name[0].length))) return true;
  return through(command, "ps", depth);
}

/**
 * Whether a shell command runs strom through cmd.exe with words cmd.exe reads as its own (CMD_READS) or with words the
 * shell puts in only when it runs (PowerShell's $x, $(…), (…), @x, `; Git Bash's $x, globs) — the strom part of it,
 * never another part (`strom person list | Select-Object -First 5` is fine), and never a redirection at its end, which
 * the shell does itself (`strom person list 2>&1`). `viaCmd`: the shell itself starts strom so (PowerShell, cmd, the
 * terminal of Claude's desktop app on Windows); else only strom.cmd / cmd /c strom by name count (Git Bash runs the sh
 * script `strom`, but a .cmd through cmd.exe). Read every way the shell could (see Syntax): refused when any way finds it.
 */
export function stromThroughCmd(command: string, viaCmd: boolean): boolean {
  return through(command, viaCmd ? "ps" : "sh", 0);
}

/** The shell tools whose `strom` is strom.cmd on Windows: all but Bash (Claude Code's and Grok's — Git Bash there). */
export function shellRunsCmd(tool: string): boolean {
  return tool !== "Bash" && tool !== "bash";
}

/** The refusal the agent reads (its words, English: for the agent). */
export function cmdRefusal(): string {
  return (
    "strom: on Windows this strom runs through cmd.exe (strom.cmd), which reads % ! ^ & | < > in a command line as its own — " +
    "a text with them could run another program, past what you are allowed; a value the shell puts in only when it runs " +
    "($x, $(…), (…), @x, a backtick) could hold them, so it is refused too, and so is a # (a comment) or a control character (a lone CR, a tab) beside strom. Run strom from Bash (Git Bash) where you have it; " +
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
