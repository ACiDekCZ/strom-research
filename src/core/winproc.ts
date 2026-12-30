// What Windows says of one process (K076): the number a bridge's note (live.json, live-last.json, live-owner.json) names
// may since be another program's — a bridge that ended with the computer leaves its number, and after the next start of
// Windows a program of the system gets it (found: Explorer). A live process of that number is then no proof of a bridge:
// strom asks the system once what runs under it (one CIM query: its program, its command line, when it started). Only
// read, nothing ended. A system not to be asked is said as such (undefined): what strom did before goes on.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { writeInto } from "./inside.ts";

/** A process as Windows says it: its program (node.exe), its command line where it may be read, when it started (ms). */
export interface WinProcess {
  name: string;
  command?: string;
  created?: number;
}

/** What runs a command and gives its output (tests stand in for it). */
export type WinRun = (cmd: string, args: string[], timeoutMs: number) => { status: number | null; stdout: string };

const run: WinRun = (cmd, args, timeoutMs) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: timeoutMs, windowsHide: true });
  return { status: r.error ? null : r.status, stdout: r.stdout ?? "" };
};

/** A process may have started that much later than its bridge's note says the bridge did (the two clocks read apart). */
export const START_SLACK_MS = 5000;

/**
 * The query of one process: JSON {name, command, created} — `null` when no process has that number. What a restricted
 * PowerShell refuses (its output's encoding, the start's conversion) is left out, never the whole answer.
 */
export function winProcessQuery(pid: number): string {
  return (
    "try { [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new() } catch {}; " +
    `$p = Get-CimInstance Win32_Process -Filter 'ProcessId=${Math.trunc(pid)}' -ErrorAction Stop; ` +
    "if ($p) { $t = $null; try { if ($p.CreationDate) { $t = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds() } } catch {}; " +
    "[Console]::Out.Write((ConvertTo-Json -Compress @{ name = $p.Name; command = $p.CommandLine; created = $t })) } " +
    "else { [Console]::Out.Write('null') }"
  );
}

/** The query's answer read: the process, null when there is none of that number, undefined when the answer says nothing. */
export function parseWinProcess(text: string): WinProcess | null | undefined {
  let got: unknown;
  try {
    got = JSON.parse(text.trim());
  } catch {
    return undefined;
  }
  if (got === null) return null;
  if (!got || typeof got !== "object") return undefined;
  const p = got as Record<string, unknown>;
  if (typeof p.name !== "string" || !p.name) return undefined;
  const created = typeof p.created === "number" && Number.isFinite(p.created) ? p.created : undefined;
  return { name: p.name, ...(typeof p.command === "string" && p.command.trim() ? { command: p.command } : {}), ...(created !== undefined ? { created } : {}) };
}

/** What Windows says of process `pid`: undefined when the system cannot be asked (no answer, not in time). */
export function askWindows(pid: number, exec: WinRun = run): WinProcess | null | undefined {
  if (!Number.isInteger(pid) || pid <= 0) return undefined;
  try {
    const r = exec("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", winProcessQuery(pid)], 8000);
    return r.status === 0 ? parseWinProcess(r.stdout) : undefined;
  } catch {
    return undefined;
  }
}

/** A command line of strom's bridge (`… live serve`, as the POSIX ps look tells one). */
const LIVE_SERVE = /(?:^|[\s"'])live\s+serve(?:[\s"']|$)/u;

/**
 * Whether the process is the bridge a note names: its command line says `live serve` (one not to be read — another
 * user's, the system's — its program is node.exe), and it started no later than the note says the bridge did
 * (`startedMs`; none known: not asked). A process of another program, or one started after the bridge, is another one
 * that got its number.
 */
export function provesBridge(p: WinProcess, startedMs?: number): boolean {
  if (startedMs !== undefined && Number.isFinite(startedMs) && p.created !== undefined && p.created > startedMs + START_SLACK_MS) return false;
  if (p.command !== undefined) return LIVE_SERVE.test(p.command);
  return p.name.toLowerCase() === "node.exe";
}

/**
 * STROM_TEST_WIN_PROCESS (the sources only): a JSON file standing for Windows' answers — {"<pid>": {name, command?,
 * created?} | null, …, "fail"?: true} — a number not in it is one the system cannot be asked of. With it, the question
 * is asked on any system (a test of Windows' way on macOS and Linux). Read from this process's environment, as the
 * bridge's notes are read without one passed (a test running strom in its own process sets it there).
 */
function standIn(env: NodeJS.ProcessEnv): ((pid: number) => WinProcess | null | undefined) | undefined {
  const file = env.STROM_TEST_WIN_PROCESS;
  if (!file || !import.meta.url.endsWith(".ts")) return undefined;
  return (pid) => {
    try {
      const t = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
      if (t.fail === true || !(String(pid) in t)) return undefined;
      const p = t[String(pid)];
      return p === null ? null : parseWinProcess(JSON.stringify(p));
    } catch {
      return undefined;
    }
  };
}

/**
 * A bridge on Windows says it is alive (its beat): its number, its folder, when it started, written every BEAT_MS into
 * the computer's temporary folder (never the research's: a cloud's folder would send it again and again). A beat of a
 * moment ago, of that number, folder and start, is the bridge itself — told without asking Windows, which takes it two
 * seconds (found on Windows: strom live, the menu, a session's start). A beat no longer fresh (the bridge ended with the
 * computer: its number another program's since) proves nothing: Windows is asked as before (K076).
 */
export interface Beat {
  pid: number;
  root: string;
  started: string;
  at: number;
}

export const BEAT_MS = 5000;
/** How long a beat holds: three of them missed (a bridge busy a moment) — far less than any start of Windows. */
export const BEAT_FRESH_MS = 15_000;

/**
 * Where the beats are: Windows' temporary folder; STROM_TEST_BEAT_DIR (the sources only) a test's own — on any system.
 * A test of Windows' answers (STROM_TEST_WIN_PROCESS) without it: no beats, Windows asked as the test says.
 */
export function beatDir(env: NodeJS.ProcessEnv = process.env, platform: NodeJS.Platform = process.platform): string | undefined {
  const sources = import.meta.url.endsWith(".ts");
  if (sources && env.STROM_TEST_BEAT_DIR) return env.STROM_TEST_BEAT_DIR;
  if (sources && env.STROM_TEST_WIN_PROCESS) return undefined;
  return platform === "win32" ? path.join(os.tmpdir(), "strom-live") : undefined;
}

/** How often the bridge beats: BEAT_MS; STROM_TEST_BEAT_MS (the sources only) a test's own. */
export function beatEvery(env: NodeJS.ProcessEnv = process.env): number {
  const every = import.meta.url.endsWith(".ts") ? Number(env.STROM_TEST_BEAT_MS) : NaN;
  return Number.isFinite(every) && every > 0 ? every : BEAT_MS;
}

function beatFile(dir: string, pid: number): string {
  return path.join(dir, `${Math.trunc(pid)}.json`);
}

/** The bridge's beat written (whole, never half read); none where there are no beats. Never fails the bridge. */
export function writeBeat(beat: Omit<Beat, "at">, env: NodeJS.ProcessEnv, now = Date.now()): void {
  const dir = beatDir(env);
  if (!dir) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
    const file = beatFile(dir, beat.pid);
    writeInto(`${file}.tmp`, JSON.stringify({ ...beat, at: now }));
    fs.renameSync(`${file}.tmp`, file);
  } catch {
    // no beat: Windows asked, as before
  }
}

/** The bridge's beat taken away as it ends. */
export function dropBeat(pid: number, env: NodeJS.ProcessEnv): void {
  const dir = beatDir(env);
  if (dir) fs.rmSync(beatFile(dir, pid), { force: true });
}

/** The beat of process `pid` when it is fresh (written in the last BEAT_FRESH_MS), else undefined. */
export function freshBeat(pid: number, env: NodeJS.ProcessEnv = process.env, now = Date.now()): Beat | undefined {
  const dir = beatDir(env);
  if (!dir || !Number.isInteger(pid) || pid <= 0) return undefined;
  try {
    const b = JSON.parse(fs.readFileSync(beatFile(dir, pid), "utf8")) as Partial<Beat>;
    if (b.pid !== pid || typeof b.root !== "string" || typeof b.started !== "string" || typeof b.at !== "number") return undefined;
    // (a beat from the future: a clock set back — no proof)
    return b.at <= now + START_SLACK_MS && now - b.at <= BEAT_FRESH_MS ? (b as Beat) : undefined;
  } catch {
    return undefined;
  }
}

/** Answers kept a moment (liveRunning is asked often — K063): a query takes Windows a good part of a second. */
const KEEP_MS = 10_000;
const kept = new Map<number, { at: number; p: WinProcess | null | undefined }>();

/**
 * Whether process `pid` is the bridge a note names (started at `startedMs`): true, false (another program, or one that
 * started later), undefined when it cannot be told — not on Windows, or the system not to be asked. `fresh`: asked now,
 * never an answer kept (what decides a process is ended).
 */
export function bridgeOnWindows(pid: number, startedMs: number | undefined, o: { platform?: NodeJS.Platform; env?: NodeJS.ProcessEnv; fresh?: boolean; exec?: WinRun } = {}): boolean | undefined {
  const env = o.env ?? process.env;
  const stand = o.exec ? undefined : standIn(env);
  if (!stand && (o.platform ?? process.platform) !== "win32") return undefined;
  let p: WinProcess | null | undefined;
  // (a stand-in is read each time: a test changes what it says between two commands of one process)
  if (stand) p = stand(pid);
  else {
    const now = Date.now();
    const had = kept.get(pid);
    if (!o.fresh && had && now - had.at < KEEP_MS) p = had.p;
    else {
      p = askWindows(pid, o.exec);
      kept.set(pid, { at: now, p });
    }
  }
  if (p === undefined) return undefined;
  return p !== null && provesBridge(p, startedMs);
}
