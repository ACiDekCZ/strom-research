// Is a git at work in a research? Asked only when a lock of git's index has been left long enough to be taken away
// (core/git.ts freeLeftIndexLock, K072): a git still at work keeps its lock. Only read: the system's table of processes
// (POSIX: ps, the working folder of each git from /proc on Linux, lsof on macOS; Windows: tasklist), nothing ended.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { utf8Env } from "./utf8env.ts";

/** What runs a command and gives its output (tests stand in for it); status null: it could not be run. */
export type Run = (cmd: string, args: string[], timeoutMs: number) => { status: number | null; stdout: string };

const run: Run = (cmd, args, timeoutMs) => {
  const r = spawnSync(cmd, args, {
    encoding: "utf8", timeout: timeoutMs, windowsHide: true, maxBuffer: 16 * 1024 * 1024, ...(cmd === "lsof" ? { env: utf8Env() } : {}),
  });
  return { status: r.error ? null : r.status, stdout: r.stdout ?? "" };
};

/**
 * `ps -A -o pid= -o uid= -o stat= -o comm=` read into the PIDs of git of user `uid` (any user when undefined). A zombie
 * (state Z: a git that has ended, its parent not yet told) is none: it holds no lock and works nowhere (found on Linux
 * under load: the ended gits of other programs, their folder no longer readable, taken as at work in the research).
 */
export function parsePsGits(text: string, uid?: number): number[] {
  const out: number[] = [];
  for (const line of text.split(/\r?\n/u)) {
    const m = /^\s*(\d+)\s+(\d+)\s+(\S+)\s+(.+?)\s*$/u.exec(line);
    if (!m) continue;
    if (uid !== undefined && Number(m[2]) !== uid) continue;
    if (m[3]!.startsWith("Z")) continue;
    // macOS names the program by its path, Linux by its name
    const name = m[4]!.split("/").at(-1)!;
    if (name === "git") out.push(Number(m[1]));
  }
  return out;
}

/** tasklist /FO CSV /NH of git.exe: does it name one? (Nothing running: a line of its own words, no quoted image name.) */
export function tasklistNamesGit(text: string): boolean {
  return /^"git\.exe"/imu.test(text);
}

/** The working folders of these processes: Linux /proc, macOS one lsof. A process not said is left out. */
function cwdsOf(pids: number[], platform: NodeJS.Platform, exec: Run): Map<number, string> {
  const out = new Map<number, string>();
  if (platform === "linux") {
    for (const pid of pids) {
      try {
        out.set(pid, fs.readlinkSync(`/proc/${pid}/cwd`).replace(/ \(deleted\)$/u, ""));
      } catch {
        // ended since, or not ours to read
      }
    }
    return out;
  }
  const r = exec("lsof", ["-a", "-p", pids.join(","), "-d", "cwd", "-Fpn"], 5000);
  let pid: number | undefined;
  for (const line of r.stdout.split(/\r?\n/u)) {
    if (line.startsWith("p")) pid = Number(line.slice(1));
    else if (line.startsWith("n") && pid !== undefined) out.set(pid, line.slice(1));
  }
  return out;
}

/**
 * Does this process still run? (POSIX; a process of another user runs too: EPERM.) A zombie answers the signal too, so it
 * is asked of its state: Linux /proc, elsewhere one ps of that process (only for a git whose folder was not said).
 */
function alive(pid: number, platform: NodeJS.Platform, exec: Run): boolean {
  try {
    process.kill(pid, 0);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EPERM") return false;
  }
  if (platform === "linux") {
    try {
      // "pid (comm) S …": the state after the last parenthesis (a program's name may hold one)
      const stat = fs.readFileSync(`/proc/${pid}/stat`, "utf8");
      const state = stat.slice(stat.lastIndexOf(")") + 1).trim()[0];
      return state !== "Z" && state !== "X";
    } catch {
      return false;
    }
  }
  const r = exec("ps", ["-o", "stat=", "-p", String(pid)], 5000);
  if (r.status === null) return true;
  const state = r.stdout.trim();
  return state !== "" && !state.startsWith("Z");
}

function real(p: string): string {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
}

/** Is `dir` the research's folder or one inside it? */
function within(root: string, dir: string): boolean {
  const rel = path.relative(root, dir);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/**
 * Is a git at work in the research at `root`? true: one is — or may be: Windows, where the folder of a process cannot be
 * asked, says any git.exe running; a git whose folder cannot be read is taken as one in the research. false: none.
 * undefined: the table of processes cannot be read (no ps, no tasklist) — not told.
 */
export function gitAtWork(root: string, platform: NodeJS.Platform = process.platform, exec: Run = run): boolean | undefined {
  try {
    if (platform === "win32") {
      const r = exec("tasklist", ["/FI", "IMAGENAME eq git.exe", "/FO", "CSV", "/NH"], 10_000);
      if (r.status !== 0) return undefined;
      return tasklistNamesGit(r.stdout);
    }
    const r = exec("ps", ["-A", "-o", "pid=", "-o", "uid=", "-o", "stat=", "-o", "comm="], 5000);
    if (r.status !== 0 || !r.stdout.trim()) return undefined;
    const pids = parsePsGits(r.stdout, typeof process.getuid === "function" ? process.getuid() : undefined);
    if (!pids.length) return false;
    const cwds = cwdsOf(pids, platform, exec);
    const here = real(root);
    // a git whose folder is not said: one still running is taken as at work in the research; one ended between the two
    // looks (lsof says only those running — found under load: short gits of other folders), a zombie included, is none
    return pids.some((pid) => {
      const dir = cwds.get(pid);
      return dir === undefined ? alive(pid, platform, exec) : within(here, real(dir));
    });
  } catch {
    return undefined;
  }
}
