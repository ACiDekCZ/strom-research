// Runners start an AI agent CLI on a prompt in a tree folder and report back.
// Adding an agent = one file implementing Runner.

import { spawn, type ChildProcess, type SpawnOptions } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { SessionMetrics } from "../core/model.ts";
import type { Env } from "../core/paths.ts";
import type { AgentPermissions } from "../core/config.ts";
import type { AgentWeb } from "../core/metrics.ts";
import { findAgent } from "../core/which.ts";
import { forClaude, isClaudeCommand } from "../core/claudedir.ts";
import { startOf } from "../core/runsync.ts";
import { keepInside } from "../core/inside.ts";
import { sayable } from "../core/nul.ts";

export interface RunOptions {
  cwd: string;
  /** The whole prompt (the brief). Headless runners send it on stdin — no command-line length limit. */
  prompt: string;
  /** A one-line prompt for interactive runs, where stdin is the user's terminal. */
  kickoff: string;
  env: Env;
  /** Model override (runner-specific name). */
  model?: string;
  /** The reasoning effort the person chose (model.effort), as the agent's own switch; none: the agent's own settings. */
  effort?: string;
  /** Hand the terminal to the agent instead of running headless. */
  interactive?: boolean;
  /** A display name for the agent's session. */
  name?: string;
  /** Extra arguments for the agent CLI (`strom run -- …`). */
  extraArgs?: string[];
  /** Stop the agent after this long. */
  timeoutMs?: number;
  /**
   * Stopped at its time limit, a headless agent that can be resumed gets this
   * much more time and this message: write down what it found, close the
   * session (core/clock.ts). An agent that cannot be resumed is just stopped.
   */
  wrapUp?: { ms: number; prompt: string };
  /**
   * A reader whose agent goes silent after a retry of its service (Claude Code's api_retry, then not one line for this
   * long — found live: 14.5 minutes of nothing, to its time limit): stopped and resumed once with this message, with
   * the time it had left; silent again, it ends at once as halted (RunResult.stalled), never at its time limit.
   */
  stalled?: { ms: number; prompt: string };
  /**
   * The tree's agent settings (permissions), passed explicitly: Claude Code
   * ignores the allow rules of a project's .claude/settings.json until the
   * user has trusted the folder interactively — a new tree never is.
   */
  settingsFile?: string;
  /**
   * The tree's own subagents for a headless run (Claude Code: --agents <file>, its scan reader) — given on the command
   * line as the settings are, whatever the agent makes of the folder's own files.
   */
  agentsFile?: string;
  /** Browser tools (Claude in Chrome): on for connectors that fetch through the user's browser, off otherwise. */
  chrome?: boolean;
  /** Claude Code's Remote Control: a conversation followed and steered from claude.ai or a phone (agent.remote); never working alone. */
  remote?: boolean;
  /**
   * Without the user's personal add-ons — skills, plugins, MCP servers, memory: a session nobody watches (strom run,
   * a reader) while agent.addons is off (the default). Only where the agent has switches for it: Claude Code, Codex
   * (CODEX_CLEAN) and Grok Build (GROK_CLEAN — its own skills, plugins and MCP servers stay); a conversation
   * (interactive) keeps them always.
   */
  clean?: boolean;
  /** A reader (strom read, clips, transcripts): it opens the views it is given and writes its report — nothing else. */
  reader?: boolean;
  /**
   * A reader's files: the views it opens and the report it writes, and `room`, a folder of this reader's own (its
   * caller's, beside its settings). Claude Code (its settings file), OpenCode (its rules) and Grok (its allow rules)
   * are fenced to these files by name. Codex and agy fence by folders only (runners/room.ts): Codex writes its report in
   * the room (its sandbox writes that folder alone besides the folder it works in — found live: it refused the report
   * outside them), agy opens copies of its views in the room. Codex's sandbox still reads the whole disk (Codex has no
   * switch to narrow it): what such a reader reads beyond its views is held only by what it is told.
   */
  readerFiles?: { views: string[]; report: string; room?: string };
  /** What the agent may do without asking (the user's setting agent.permissions). */
  permissions?: AgentPermissions;
  /** The shared folder (inbox, plugins): a workspace folder of the agent besides the tree. */
  shared?: string | undefined;
  /** Raw output of the agent is appended here as it arrives. */
  logFile: string;
  /** One-line progress for the user (tool calls, messages). */
  onProgress?: (line: string) => void;
  /** The limits of the agent's plan as the agent says them while it works (Claude Code only; the latest of each kind). */
  onLimits?: (limits: AgentLimit[]) => void;
  /**
   * The agent's use as it says it while it works (core/metrics.ts): per request, turn or step where its stream says so,
   * else once at the end; and its own id of the session. Never a number the agent did not say.
   */
  onUsage?: (u: UsageSample) => void;
  /**
   * A page the agent fetched or a search it made with its own web tools, heard from its stream after the fact
   * (core/metrics.ts: fetch.jsonl). Claude Code's are counted by its hook, never from its stream (once, not twice).
   */
  onWeb?: (w: AgentWeb) => void;
  /**
   * The agent's connection to its service failed on the way (a passing network error: a TLS handshake, a reset, a name
   * not resolved) and its session is resumed after `waitMs`, the n-th time of at most `max` (jsonl.ts recover). Without
   * it the runner says it in its progress (English).
   */
  onRecover?: (r: { n: number; max: number; waitMs: number; why: string }) => void;
  /**
   * Tools a clean session asked for that the agent did not load (runners/claude.ts missingTools). Without it the runner
   * says it in its progress (English).
   */
  onMissingTools?: (tools: string[]) => void;
  /** Stop the agent when this is aborted (the user pressed Ctrl-C). */
  signal?: AbortSignal;
}

export interface RunResult {
  exitCode: number;
  outcome: "ok" | "limit" | "auth" | "timeout" | "stopped" | "error";
  text: string;
  metrics: SessionMetrics;
  /** When the subscription limit resets, if the agent said so. */
  resumeAt?: string;
  /** Tool calls the permissions refused, e.g. "Bash: strom input show I0001". */
  denied?: string[];
  /**
   * Which of `denied` (their places in it) the agent refused whole before any of it ran — Codex's policy, said on its
   * stderr alone (runners/codex.ts codexPolicyRejected): strom counts refused there in any part of the command
   * (deniedStrom's `whole`).
   */
  deniedWhole?: number[];
  /**
   * Tool calls strom's own hook refused (core/web.ts: a web fetch past WEB_PER_HOST to one server in a run, or while
   * the server is left alone, its limit used up or its hour full), e.g. "WebFetch: https://…" — not the permissions.
   */
  refused?: string[];
  /** The agent refused the model it was started with (one it does not know, or no longer serves). */
  modelRejected?: true;
  /** The limits of the agent's plan as it said them last (Claude Code's rate_limit_event); none from other agents. */
  limits?: AgentLimit[];
  /** How many times the agent went silent after a retry of its service (RunOptions.stalled): resumed after the first. */
  stalls?: number;
  /** It ended so (outcome "error"): its service failed, nothing of the work — never a time limit reached. */
  stalled?: true;
  /**
   * It failed by its exit code alone (exactly 1): its last step ended normally, and nothing else said an error — no
   * error event, no signal, no refusal, no model refused, no error text. Its caller decides what that is (strom run: a
   * session the agent closed itself goes on as done, the exit code kept in its log); never set for a reader.
   */
  exitOnly?: true;
  /** How many times its session was resumed after a passing network error (RunOptions.onRecover). */
  recovered?: number;
}

/**
 * How much of one limit of the agent's plan is used, as the agent itself said it — strom knows no agent's limits
 * beyond this: a window (Claude Code's five-hour and week), its use 0–1, when it resets, when it was said.
 */
export interface AgentLimit {
  kind: "five_hour" | "seven_day";
  used: number;
  resetsAt?: string;
  at: string;
}

/**
 * One thing an agent said of its use: tokens of a request (or a turn, a step) — new input, output, cache read and
 * written, the whole context of the request — its cost when it says one, the model it says it ran on; its own id of
 * the session (Claude Code's UUID, Codex's thread, OpenCode's sessionID, Grok's session, Antigravity's conversation),
 * a subagent's (sub). `total`: the whole session at once (an agent that says its use only at the end).
 */
export interface UsageSample {
  agentSession?: string;
  sub?: string;
  model?: string;
  in?: number;
  out?: number;
  cr?: number;
  cw?: number;
  /** Cache written for an hour / for five minutes (Claude Code). */
  cw1h?: number;
  cw5m?: number;
  ctx?: number;
  usd?: number;
  turns?: number;
  total?: true;
  /** A turn that ended without saying its use (Codex's turn.failed): more was used than the samples say. */
  partial?: true;
}

/** A number the agent said, else nothing. */
export function usageNumber(n: unknown): number | undefined {
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
}

/** The sample without what was not said; nothing when nothing was. */
export function sample(u: UsageSample): UsageSample | undefined {
  const out = Object.fromEntries(Object.entries(u).filter(([, v]) => v !== undefined)) as UsageSample;
  return Object.keys(out).length ? out : undefined;
}

/** Tell the caller of a sample, never failing the run because of it. */
export function tellUsage(opts: Pick<RunOptions, "onUsage">, u: UsageSample): void {
  const s = sample(u);
  if (!s || !opts.onUsage) return;
  try {
    opts.onUsage(s);
  } catch {
    // a measurement is no reason to fail
  }
}

/** A use of the agent's own web tool passed on (a page with its address, a search); a failure is left out. */
export function tellWeb(opts: Pick<RunOptions, "onWeb">, w: AgentWeb): void {
  if (!opts.onWeb || (w.via === "web" && !w.url)) return;
  try {
    opts.onWeb(w);
  } catch {
    // a measurement is no reason to fail
  }
}

/** The latest of each kind: what came later replaces what was said before. */
export function mergeLimits(had: AgentLimit[] | undefined, now: AgentLimit[] | undefined): AgentLimit[] | undefined {
  if (!now?.length) return had;
  const byKind = new Map((had ?? []).map((l) => [l.kind, l]));
  for (const l of now) byKind.set(l.kind, l);
  return [...byKind.values()];
}

export interface Runner {
  id: string;
  /** Executable to find on PATH. */
  command: string;
  run(opts: RunOptions): Promise<RunResult>;
}

/**
 * A tool call refused by strom's own hook, as the agent tells it: every reason core/web.ts gives begins with "strom: ",
 * and the agent puts its own words before it — Claude Code "PreToolUse:WebFetch hook error: strom: …", Grok "Hook
 * denied: strom: …". A hook of the person's own (another reason) is no such thing.
 */
export function refusedByStrom(text: string): boolean {
  return /\bhook (?:error|denied): strom: /i.test(text);
}

/**
 * The command an agent's shell ran, without the shell around it: `bash -lc '…'` (Codex on macOS and Linux) and on
 * Windows `powershell.exe -NoProfile -Command "…"`, `pwsh -c …`, `cmd.exe /c "…"` and PowerShell's call operator
 * (`& 'C:\…\strom.cmd' …`) — the way Codex runs a command there (GitHub #8: strom refused by Codex's sandbox, said
 * through PowerShell, was not seen as strom refused, and the run went on session after session).
 */
export function shellUnwrapped(command: string): string {
  let c = command.trim();
  for (let i = 0; i < 3; i++) {
    const sh = /^\S*sh(?:\.exe)? -l?c (['"])(.*)\1$/su.exec(c);
    const ps = /^(?:"[^"]*?(?:powershell|pwsh)(?:\.exe)?"|\S*?(?:powershell|pwsh)(?:\.exe)?)\s(?:.*?\s)??-(?:command|c)\s+(.*)$/isu.exec(c);
    const cmd = /^(?:"[^"]*?cmd(?:\.exe)?"|\S*?\bcmd(?:\.exe)?)\s+\/[ck]\s+(.*)$/isu.exec(c);
    const inner = sh ? sh[2]! : ps ? ps[1]! : cmd ? cmd[1]! : undefined;
    if (inner === undefined) break;
    c = inner.trim();
    const quoted = /^(['"])(.*)\1$/su.exec(c);
    if (quoted) c = quoted[2]!.trim();
  }
  // PowerShell's call operator before a program given by its path
  return c.replace(/^&\s*/u, "");
}

/**
 * How many refused commands of a session are kept for strom error, and how long each in the report (K031: the report
 * stays small) — and how long each as the run keeps it (masked whole before it is cut for the report).
 */
export const DENIED_KEPT = 10;
export const DENIED_CHARS = 200;
export const DENIED_KEPT_CHARS = 2000;

/**
 * A refused command cut to `max` characters, "…" where it was cut: whole characters, never part of a word (a name cut
 * in half would no longer be known to the masker) nor of a masked word's code (‹3fa9c›) — any script.
 */
export function cutDenied(command: string, max = DENIED_CHARS): string {
  const chars = [...command];
  if (chars.length <= max) return command;
  const head = chars.slice(0, max - 1).join("");
  // (alternatives, not a class: Node 26's V8 misses a class of properties before $ when the last character is astral)
  const inWord = /(?:\p{L}|\p{M}|\p{N})$/u.test(head) && /^(?:\p{L}|\p{M}|\p{N})/u.test(chars[max - 1]!);
  return (inWord ? head.replace(/(?:\p{L}|\p{M}|\p{N})+$/u, "") : head).replace(/‹[0-9a-f]{0,5}$/u, "") + "…";
}

/**
 * A refused tool call as a runner keeps it: "Bash: …", "WebFetch: …" — what was refused up to DENIED_KEPT_CHARS whole
 * characters, so strom error masks a quote and a path whole before it cuts the command for its report (K031 N1: a
 * runner cut at 120 cut "strom session note …" to "strom s", and a quote open).
 */
export function deniedCall(tool: string, what: string): string {
  return what ? `${tool}: ${cutDenied(what, DENIED_KEPT_CHARS)}` : tool;
}

/**
 * Whether a refused tool call ("Bash: …", "PowerShell: …", as a run collects them) ran strom itself: strom, strom.cmd,
 * strom.exe, strom.ps1 or a second installation's strom-<suffix>, by its name or its path, first in the command — never
 * inside quotes (`echo "x; strom brief"`) or as another program's argument. `whole`: the command was refused whole
 * before any of it ran (Codex's policy, RunResult.deniedWhole): there strom counts first in any part of it too — after
 * `;`, `&&`, `||`, a pipe or a new line (`Set-Location .; strom.cmd …`: found on Windows, #8). A command refused while
 * it ran (a sandbox) is strom's only with strom first: in `touch ../x && strom …` the sandbox refused touch, and strom
 * never ran.
 */
export function deniedStrom(denied: string, whole = false): boolean {
  const command = shellUnwrapped(denied.replace(/^[\p{L}\p{N}_]+: /u, ""));
  return (whole ? commandParts(command) : [command]).some((part) => STROM_FIRST.test(part.replace(/^&\s*/u, "")));
}

/** strom by its name or path first in a command (its own quotes around it, the same at both ends). */
const STROM_FIRST = /^(['"]?)(?:[^\s'"]*[\\/])?strom(?:-[\p{L}\p{N}_.-]+?)?(?:\.cmd|\.exe|\.ps1|\.bat)?\1(?:\s|$)/iu;

/** The parts of a command line between `;`, `&&`, `||`, `|` and new lines outside quotes, each trimmed. */
function commandParts(command: string): string[] {
  const parts: string[] = [];
  let part = "";
  let quote: string | undefined;
  for (let i = 0; i < command.length; i++) {
    const c = command[i]!;
    if (quote) {
      part += c;
      if (c === "\\" && quote === '"' && i + 1 < command.length) part += command[++i];
      else if (c === quote) quote = undefined;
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

/** A command as a run's progress shows it: "$ " and its first line, cut at 140 characters — a cut ends in "…". */
export function commandLine(command: string): string {
  const lines = command.split("\n");
  const first = [...lines[0]!];
  const cut = first.length > 140 || lines.slice(1).some((l) => l.trim());
  return `$ ${first.slice(0, cut ? 139 : 140).join("")}${cut ? "…" : ""}`;
}

/** Recognise a subscription/usage limit in an agent's message (Claude Code: "You've hit your limit · resets 3pm"). */
export function looksLikeLimit(text: string): { limit: boolean; resumeAt?: string } {
  if (!/(usage|rate|session|weekly|5-hour|daily)\s+limit|limit (reached|exceeded)|quota|too many requests|out of (credits|usage)|hit your (?:[\p{L}\p{N}-]+\s+)?limit/iu.test(text)) return { limit: false };
  // (Codex: "… or try again at Oct 12th, 2026 3:05 PM." — its time has dots and commas of its own)
  const at = /resets?\s+(?:at\s+)?([^.\n]+)/i.exec(text)?.[1]?.trim() ?? /try again (?:at\s+)?((?:in\s+)?[^\n]+?)\.?[ \t]*$/im.exec(text)?.[1]?.trim();
  return at ? { limit: true, resumeAt: at } : { limit: true };
}

/**
 * Whether an agent that failed said it does not take its model (Claude Code: "There's an issue with the selected model
 * (…). It may not exist or you may not have access to it.", Codex: HTTP 400 "the model is not supported", OpenCode:
 * 410 "model … no longer available", "Model not found: …", ProviderModelNotFoundError, "unknown model", model_not_found)
 * — any agent's words, never a guess on a failure that names no model.
 */
export function looksLikeModelRejected(text: string): boolean {
  return /\bmodels?\b[^\n]{0,80}?\b(?:not supported|unsupported|not available|no longer (?:available|supported|served)|not found|(?:does|may) not exist|doesn't exist|not valid|invalid|deprecated|retired|gone)\b|\b(?:unsupported|unknown|invalid) model\b|issue with the selected model\b|model_not_found|ModelNotFound|model[_ ]not[_ ]supported/i.test(text);
}

/** The error codes of a connection that failed on the way and may well work again a few seconds later. */
const NETWORK_CODES = [
  "EPROTO",
  "ECONNRESET",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ENOTFOUND",
  "ECONNREFUSED",
  "ECONNABORTED",
  "ENETUNREACH",
  "ENETDOWN",
  "EHOSTUNREACH",
  "EPIPE",
  "UND_ERR_SOCKET",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
] as const;

/**
 * A passing network error in what a failed agent said (its error, its stderr): what to call it ("ECONNRESET", "TLS
 * handshake"), else nothing. Never one that would fail again the same way: a cancellation, a login or a key, a limit of
 * the plan, a certificate (not passing: the same certificate next time), a model refused, a permission refused.
 */
export function transientNetworkError(text: string): string | undefined {
  if (!text.trim() || looksLikeLimit(text).limit || looksLikeModelRejected(text)) return undefined;
  if (/certificate|CERT_|SELF_SIGNED|UNABLE_TO_VERIFY|unable to get (?:local )?issuer/i.test(text)) return undefined;
  if (/abort|cancel|interrupt/i.test(text)) return undefined;
  if (/authenticat|unauthori[sz]ed|forbidden|AuthError|api[ _-]?key|log ?in|(?<!\d)(?:401|403)(?!\d)/i.test(text)) return undefined;
  if (/permission (?:denied|rejected|refused)|rejected permission|not allowed/i.test(text)) return undefined;
  const code = new RegExp(`(?<![A-Z0-9_])(${NETWORK_CODES.join("|")})(?![A-Z0-9_])`).exec(text)?.[1];
  if (code) return code;
  return /TLS handshake|socket hang up|network connection (?:was )?lost/i.exec(text)?.[0];
}

/**
 * How long to wait before each resume of a session whose connection failed on the way: 5 s, then 15 s — the waits
 * count against the session's time (STROM_AGENT_RETRY_MS, comma-separated, only for tests).
 */
export function recoverDelays(env: Env): number[] {
  const given = (env.STROM_AGENT_RETRY_MS ?? "")
    .split(",")
    .filter((x) => x.trim() !== "")
    .map(Number);
  return given.length && given.every((n) => Number.isFinite(n) && n >= 0) ? given : [5_000, 15_000];
}

export function appendLog(file: string, chunk: string): void {
  keepInside(file); // nor through a link in place of its folder
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // never through a link at its name: the log is in the research, which an agent's sandbox writes, and the strom
  // writing it may run outside that sandbox (a reader's, by the relay: 1212) — a link there is taken away first
  const c = fs.constants;
  const nofollow = c.O_NOFOLLOW ?? 0;
  if (!nofollow) {
    try {
      if (fs.lstatSync(file).isSymbolicLink()) fs.rmSync(file, { force: true });
    } catch {
      // none yet
    }
  }
  let fd: number;
  try {
    fd = fs.openSync(file, c.O_WRONLY | c.O_APPEND | c.O_CREAT | nofollow, 0o644);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ELOOP") throw e;
    fs.rmSync(file, { force: true });
    fd = fs.openSync(file, c.O_WRONLY | c.O_APPEND | c.O_CREAT | c.O_EXCL | nofollow, 0o644);
  }
  try {
    fs.writeSync(fd, chunk);
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * The environment with `dir` first on PATH. On Windows the variable is
 * usually spelled "Path"; adding a second "PATH" beside it leaves the child
 * with two, and which one wins is undefined — so the existing key is reused.
 */
export function prependPath(env: Env, dir: string): Env {
  const key = Object.keys(env).find((k) => k.toUpperCase() === "PATH") ?? "PATH";
  const out: Env = {};
  for (const [k, v] of Object.entries(env)) if (k.toUpperCase() !== "PATH" || k === key) out[k] = v;
  out[key] = `${dir}${path.delimiter}${env[key] ?? ""}`;
  return out;
}

/**
 * Start an agent CLI found on PATH. npm installs agents on Windows as .cmd
 * launchers, which Node can only start through cmd.exe. Claude Code gets its folder (agent.claudeConfigDir) when the
 * environment says none, and none when it says the default one (forClaude): every `claude` strom starts goes through here.
 */
export function spawnAgent(command: string, args: string[], given: SpawnOptions & { env: Env }): ChildProcess {
  const opts = isClaudeCommand(command) ? { ...given, env: forClaude(given.env) } : given;
  const found = findAgent(command, opts.env) ?? command;
  // (words of the research may hold a NUL, no argument can: said with its picture)
  const start = startOf(found, args.map(sayable), opts.env);
  return spawn(start.file, start.args, { ...opts, ...(start.verbatim ? { windowsVerbatimArguments: true } : {}), env: opts.env as NodeJS.ProcessEnv });
}

/**
 * The prompt on a headless child's stdin. A child that ends before it read it all (an agent that fails at once, a
 * script that reads nothing) closes the pipe: the rest of the write fails with EPIPE, an error on the stream that
 * nobody handled would end strom itself (found 2026-10-07 in npm test: write EPIPE). How the child ended says the rest.
 */
export function feedStdin(child: ChildProcess, input: string): void {
  if (!child.stdin) return;
  child.stdin.on("error", () => undefined);
  child.stdin.end(input);
}

/**
 * A headless agent in a process group of its own (not on Windows, whose console sends Ctrl-C to every process of
 * it): Ctrl-C in the terminal reaches strom alone, which asks the session to finish first (strom run).
 */
export const OWN_GROUP = process.platform !== "win32";

/**
 * What ends an agent whose strom is gone (node -e, CommonJS), a process of its own beside the two: its input is a pipe
 * the strom holds, and it closes however that strom ends — killed too, when nothing of it could still do it. "over" on
 * it: the agent ended by itself. Else the agent and all it started is ended — Windows: taskkill of the tree, of each it
 * left behind when it ended with its strom itself (a .cmd launcher does); elsewhere its own process group.
 */
const ENDER = `
const cp = require("node:child_process");
const pid = Number(process.argv[1]);
let said = "";
process.stdin.on("error", () => {});
process.stdin.on("data", (d) => { said += d; });
process.stdin.on("close", () => {
  if (said.includes("over")) return;
  if (process.platform === "win32") {
    const tree = (p) => cp.spawnSync("taskkill", ["/pid", String(p), "/T", "/F"], { stdio: "ignore", windowsHide: true }).status === 0;
    if (tree(pid)) return;
    const left = cp.spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Process -Filter 'ParentProcessId=" + pid + "' | ForEach-Object { $_.ProcessId }"], { encoding: "utf8", windowsHide: true, timeout: 20000 });
    for (const p of (left.stdout || "").split(/\\s+/).filter(Boolean)) tree(p);
    return;
  }
  const kill = (sig) => { try { process.kill(-pid, sig); return true; } catch { return false; } };
  if (!kill("SIGTERM")) return;
  const until = Date.now() + 5000;
  const t = setInterval(() => {
    if (kill(0) && Date.now() < until) return;
    clearInterval(t);
    kill("SIGKILL");
  }, 100);
});
`;

/**
 * A headless agent never outlives the strom that follows it: only that strom knows its time limit and hears that the
 * person wants it stopped, and an agent left alone goes on being paid for (found 28 Dec 2026: a look at a result whose
 * strom was ended or killed left its agent running). For an agent in a group of its own (OWN_GROUP; Windows: any).
 */
export function endsWithStrom(child: ChildProcess): void {
  if (child.pid === undefined) return;
  const ender = spawn(process.execPath, ["--input-type=commonjs", "-e", ENDER, String(child.pid)], {
    // (never the research's folder: Windows would not let it be moved)
    cwd: path.dirname(process.execPath), stdio: ["pipe", "ignore", "ignore"], detached: true, windowsHide: true,
  });
  ender.on("error", () => undefined);
  ender.stdin!.on("error", () => undefined);
  ender.unref();
  (ender.stdin as unknown as { unref?: () => void }).unref?.();
  // (at its end, not at the close of its output: its number may be another process's by then)
  child.once("exit", () => ender.stdin!.end("over"));
}

/**
 * After a stop, how long strom waits for the stopped agent's output to close before it stops waiting: a process the agent
 * started outside its own group (a background helper of its own, in a session of its own) keeps the pipe open for as long
 * as it lives, and strom — the agent that ran `strom read` with it — would wait on it (found live: a reader stopped at
 * its limit, the agent waiting minutes more).
 */
export const STOP_RELEASE_MS = 8000;

/** Stop a child and everything it started (Windows: the whole process tree; elsewhere its own group, when it has one). */
export function stopTree(child: ChildProcess): void {
  if (child.pid === undefined) return;
  // its pipes let go of (what strom read of them is kept): its end ('close') comes once it has exited — at once when
  // it has, only something it left behind holding them
  const release = () => {
    for (const s of [child.stdin, child.stdout, child.stderr]) if (s && !s.destroyed) s.destroy();
  };
  if (child.exitCode !== null || child.signalCode !== null) return void setTimeout(release, 1000).unref();
  setTimeout(release, STOP_RELEASE_MS).unref();
  if (process.platform === "win32") spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  else {
    const kill = (sig: NodeJS.Signals) => {
      try {
        process.kill(-child.pid!, sig); // its group: what it started too
      } catch {
        child.kill(sig); // no group of its own
      }
    };
    kill("SIGTERM");
    setTimeout(() => {
      if (child.exitCode === null) kill("SIGKILL");
    }, 5000).unref();
  }
}
