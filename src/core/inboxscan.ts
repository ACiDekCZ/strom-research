// What lies in a folder of the shared inbox, looked at once (K071): the bridge looks at the folders tasks wait on every
// 30 s and works out /status from them, and each look went through every file five times (its list, whether it
// settled, its signature twice, its time) — a whole book saved by hand in a folder (spec 105 K1.4: its files stay there
// for the book's tasks) is hundreds of files, forty such folders 140,000 stats a look. On a Mac that is a moment; on
// Windows each stat opens the file (and an antivirus looks at it): found 2026-12-11, a bridge with no work held a whole
// core, most of it the system's time.
//
// A folder's scan is kept (only where the bridge turned it on: keepScans) and given again while the folder and the
// folders in it are as they were (their times, one stat each) and nothing in it changed for QUIET_MS before it was
// scanned — a file being written, copied or downloaded changes the folder or is recent, and the folder is scanned
// again at each look as before. A scan is given again for at most STROM_INBOX_SCAN_KEEP_MS (10 min), then made anew
// (a file rewritten in place, its folder's time unchanged, is seen then at the latest; the bridge's watch of the
// folder forgets its scan at once). Nothing else changes: the same files, sizes and times as stat would say.

import fs from "node:fs";
import { BroadcastChannel } from "node:worker_threads";
import path from "node:path";
import { ofFolder } from "./remembered.ts";

/** What stat says of a file or folder, as the inbox's tests read it. */
export interface Stat {
  size: number;
  mtimeMs: number;
  ctimeMs: number;
  file: boolean;
  dir: boolean;
}

interface Scan {
  /** When it was made (Date.now()) and last found as it is (performance.now()). */
  at: number;
  checked: number;
  /** The folder and the folders in it, with their stats. */
  dirs: Map<string, Stat>;
  /** Every file and folder in it (the folder too) by its path. */
  stats: Map<string, Stat>;
  /** The files, in the order collectFiles gives them. */
  files: string[];
  /** The names at the top of the folder (readdir, unsorted as the system gives them). */
  top: string[];
  /** Nothing in it changed for QUIET_MS before it was made: it may be given again. */
  quiet: boolean;
  /** What was worked out of it alone (its images in order, its signature), kept with it. */
  memo?: Map<string, unknown>;
}

/** Nothing in a folder changed for so long before its scan: a scan that may be given again (STROM_INBOX_SCAN_QUIET_MS). */
export const QUIET_MS = 60_000;
/** A scan found as it is a moment ago is not looked at again within so long (one look of the bridge's). */
const CHECKED_MS = 1_000;

let keep = false;
let keepMs = 10 * 60_000;
let quietMs = QUIET_MS;
const scans = ofFolder(new Map<string, Scan>());

/** How many scans were made and given again (tests, the bridge's cost). */
export const scanCounts = { made: 0, given: 0 };

/** Scans kept and given again from now on (the bridge and its threads; a command looks at the disk each time). */
export function keepScans(env: Record<string, string | undefined> = process.env): void {
  keep = true;
  const ms = (name: string, was: number) => {
    const v = env[name];
    const n = Number(v);
    return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? n : was;
  };
  keepMs = ms("STROM_INBOX_SCAN_KEEP_MS", keepMs);
  quietMs = ms("STROM_INBOX_SCAN_QUIET_MS", quietMs);
  // what the bridge's watch saw told to its threads too (their scans are their own): a file written over in place
  // changes no folder's time
  if (!told) {
    told = new BroadcastChannel(CHANNEL);
    told.onmessage = (e) => drop((e as MessageEvent).data ?? undefined);
    told.unref();
  }
}

const CHANNEL = "strom-inbox-scans";
let told: BroadcastChannel | undefined;

/** The scans of a folder dropped here: its own, those of the folders in it and of the folders it is in. */
function drop(dir: string | undefined): void {
  if (dir === undefined) return scans.clear();
  for (const k of [...scans.keys()]) if (k === dir || dir.startsWith(k + path.sep) || k.startsWith(dir + path.sep)) scans.delete(k);
}

/** A folder's scan forgotten (its watch saw a change), or every one — in each thread of the process that keeps them. */
export function forgetScan(dir?: string): void {
  drop(dir);
  told?.postMessage(dir ?? null);
}

function statNow(p: string): Stat | undefined {
  try {
    const st = fs.statSync(p);
    return { size: st.size, mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs, file: st.isFile(), dir: st.isDirectory() };
  } catch {
    return undefined;
  }
}

const changedAt = (s: Stat) => Math.max(s.mtimeMs, s.ctimeMs);

/** A folder walked as collectFiles walks it (a name with a dot, Thumbs.db, desktop.ini inside it left out). */
function scanNow(dir: string): Scan | undefined {
  const at = Date.now();
  const own = statNow(dir);
  if (!own?.dir) return undefined;
  const dirs = new Map<string, Stat>([[dir, own]]);
  const stats = new Map<string, Stat>([[dir, own]]);
  const files: string[] = [];
  let top: string[] = [];
  const walk = (p: string, first: boolean) => {
    let names: string[];
    try {
      names = fs.readdirSync(p);
    } catch {
      return;
    }
    if (first) top = names;
    for (const e of [...names].sort()) {
      if (e.startsWith(".") || e === "Thumbs.db" || e === "desktop.ini") continue;
      const q = path.join(p, e);
      const s = statNow(q);
      if (!s) continue;
      stats.set(q, s);
      if (s.dir) {
        dirs.set(q, s);
        walk(q, false);
      } else if (s.file) files.push(q);
    }
  };
  walk(dir, true);
  let last = 0;
  for (const s of stats.values()) last = Math.max(last, changedAt(s));
  scanCounts.made++;
  return { at, checked: performance.now(), dirs, stats, files, top, quiet: last <= at - quietMs };
}

/** The scan of a folder of the inbox: the one kept while it holds, else made now (none: no such folder). */
function scanOf(dir: string): Scan | undefined {
  const kept = scans.get(dir);
  if (kept) {
    if (performance.now() - kept.checked < CHECKED_MS) return kept;
    if (kept.quiet && Date.now() - kept.at < keepMs && [...kept.dirs].every(([d, s]) => {
      const now = statNow(d);
      return !!now?.dir && now.mtimeMs === s.mtimeMs && now.ctimeMs === s.ctimeMs;
    })) {
      kept.checked = performance.now();
      scanCounts.given++;
      return kept;
    }
    scans.delete(dir);
  }
  const made = scanNow(dir);
  if (made) {
    // the folders of the inbox tasks wait on (tens): one no look asked of for a while goes
    if (scans.size > 500) for (const [d, s] of scans) if (Date.now() - s.at > keepMs) scans.delete(d);
    scans.set(dir, made);
  }
  return made;
}

/**
 * The files in a folder (and the folders in it) in collectFiles' order — from its scan where scans are kept; undefined:
 * not kept here (the caller walks the folder itself). A folder that is not there: no files.
 */
export function scannedFiles(dir: string): string[] | undefined {
  if (!keep) return undefined;
  return scanOf(dir)?.files ?? [];
}

/** The names at the top of a folder (readdir), from its scan where scans are kept; undefined: read the folder itself. */
export function scannedNames(dir: string): string[] | undefined {
  if (!keep) return undefined;
  const s = scanOf(dir);
  return s ? s.top : [];
}

/**
 * What is worked out of a folder's files alone (their order, their signature), kept with its scan while it holds; not
 * kept here (a command): worked out each time.
 */
export function scanMemo<T>(dir: string, name: string, make: () => T): T {
  if (!keep) return make();
  const s = scanOf(dir);
  if (!s) return make();
  const memo = (s.memo ??= new Map());
  if (memo.has(name)) return memo.get(name) as T;
  const v = make();
  memo.set(name, v);
  return v;
}

/** The scan a path lies in (the folder of the inbox it is in, or that folder itself), found as it is now. */
function scanHolding(p: string): Scan | undefined {
  for (let d = p, i = 0; i < 4; i++) {
    if (scans.has(d)) {
      const s = scanOf(d);
      return s && s.stats.has(p) ? s : undefined;
    }
    const up = path.dirname(d);
    if (up === d) break;
    d = up;
  }
  return undefined;
}

/** What stat says of a file or folder now: from the scan of its folder where scans are kept, else asked. None: not there. */
export function statOf(p: string): Stat | undefined {
  if (keep) {
    const s = scanHolding(p);
    if (s) return s.stats.get(p);
  }
  return statNow(p);
}
