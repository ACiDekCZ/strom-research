// The bridge watching the folders of the shared inbox that tasks wait on (core/inboxwait.ts), and those of the books
// tasks still need (spec 105 K1.4: images saved there by hand serve all the book's tasks) — only those, never the
// whole inbox: images the person saves there by hand are taken as they come (strom media add --inbox --waiting, a strom
// of the bridge's own writing as the person), and a task they complete comes back to the queue without a command.
//
// A folder is taken once it has settled (no file written for SETTLE_MS, no browser's download running in it, B0408): a
// large scan being copied, a batch half downloaded, is never taken half. What
// cannot be taken (named so its numbers are not known) is tried again only once the folder changes — never again and
// again; a take that failed, after TAKE_AGAIN_MS. The folders are looked at again every STROM_INBOX_POLL_MS (30 s): a
// task set waiting meanwhile, a watch a system lost (a network drive, a folder made again), a change the system did not
// report — the research read for it only once it changed (`commit`: the stamp of its commit) or a folder's quiet time
// may have run out (K063: read whole every 30 s on a quiet computer).
//
// A file the agent's browser saved only after its task was put aside over it (core/saveagain.ts) lies in the downloads
// folder with nobody to take it until the next try, up to a day later: while such a task is there, each look reads the
// names in that folder, and strom's own file of one of its images is taken at once. No such task: never looked into.

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";
import { Tree } from "./tree.ts";
import { bookFolders, folderBusy, folderFiles, inboxWaits, SETTLE_MS } from "./inboxwait.ts";
import { savedImageOf } from "./savednames.ts";
import { loadSaves } from "./browser.ts";
import { zipsIn } from "./inboxzip.ts";
import { dueAfterQuiet, quietMs } from "./inboxsettle.ts";
import { forgetScan, scanCounts, statOf } from "./inboxscan.ts";

/** A take that failed (strom could not be started, it ended with an error) is tried again so late. */
export const TAKE_AGAIN_MS = 5 * 60_000;

export interface InboxWatch {
  /** The folders watched now (for the log and tests). */
  folders(): string[];
  /** Looked at now (tests; a poll does the same). */
  look(): void;
  /**
   * How many times it looked since the last ask and how long that took, the folders scanned and those given again as
   * they were (core/inboxscan.ts) — the bridge's cost line (K071: a whole core went to it, the line did not say so).
   */
  takeTimes(): { count: number; lastMs?: number; maxMs?: number; totalMs: number; scanned: number; kept: number };
  end(): void;
}

export interface InboxWatchOptions {
  root: string;
  env: Env;
  shared: () => string | undefined;
  /** Where the agent's browser saves: looked into only for the images of tasks put aside over them. */
  downloads?: () => string | undefined;
  /** The bridge writes something now: taken a moment later. */
  busy: () => boolean;
  /** Take the folders' files (a strom of the bridge's), `done` with whether it ran. */
  take: (done: (ok: boolean) => void) => void;
  note: (line: string) => void;
  /**
   * What tells the research's commit changed, cheaply (the bridge: the stamps of git's files): the folders wanted and
   * those settled worked out again only then. None: at each look.
   */
  commit?: () => string;
}

/** What lies in a folder: its files with their size and time, so a folder unchanged is not tried twice. */
function signature(files: string[]): string {
  return files
    .map((f) => {
      // (from the folder's scan while it holds: core/inboxscan.ts)
      const st = statOf(f);
      return st ? `${f}\u0000${st.size}\u0000${st.mtimeMs}` : f;
    })
    .join("\n");
}

export function watchInbox(o: InboxWatchOptions): InboxWatch {
  const pollMs = Number(o.env.STROM_INBOX_POLL_MS ?? 30_000);
  const settleMs = Number(o.env.STROM_INBOX_SETTLE_MS ?? SETTLE_MS);
  const watchers = new Map<string, fs.FSWatcher>();
  // the folder's content last tried: not tried again until it changes
  const tried = new Map<string, string>();
  let timer: NodeJS.Timeout | undefined;
  let taking = false;
  let ended = false;
  // the last take that failed: none tried again before TAKE_AGAIN_MS
  let failedAt: number | undefined;
  const againMs = Number(o.env.STROM_INBOX_TAKE_AGAIN_MS ?? TAKE_AGAIN_MS);
  let wantedKept: { key: string; dirs: string[] } | undefined;
  // the images tasks were put aside over, by the names their files have; the files of them last tried
  let late: ((name: string) => boolean)[] = [];
  let lateTried = "";
  let settledKept: { key: string; at: number; due: Set<string> } | undefined;

  const schedule = (ms: number) => {
    if (ended) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => measured(() => check()), ms);
    timer.unref?.();
  };
  // what its looks took (the cost line)
  let times = { count: 0, lastMs: 0, maxMs: 0, totalMs: 0, made: scanCounts.made, given: scanCounts.given };
  const measured = (f: () => void) => {
    const t = performance.now();
    try {
      f();
    } finally {
      const ms = Math.round(performance.now() - t);
      times.count++;
      times.lastMs = ms;
      times.maxMs = Math.max(times.maxMs, ms);
      times.totalMs += ms;
    }
  };

  /** The research as it is now, read once for one look (the folders wanted and those settled). */
  const openOnce = (): (() => Tree) => {
    let tree: Tree | undefined;
    return () => (tree ??= Tree.open(o.root, o.env));
  };

  /** The folders tasks wait on now, and those of the books tasks need (only those already made: rewatch). */
  const wanted = (opened: () => Tree): string[] => {
    const shared = o.shared();
    if (!shared) return [];
    const key = o.commit ? `${shared}\n${o.commit()}` : undefined;
    if (key !== undefined && wantedKept?.key === key) return wantedKept.dirs;
    try {
      const tree = opened();
      const waits = inboxWaits(tree);
      const dirs = [...new Set([...waits, ...bookFolders(tree)].map((w) => path.join(shared, "inbox", w.folder)))];
      const put = o.downloads ? waits.filter((w) => w.later) : [];
      const saves = put.length ? loadSaves(tree.root) : [];
      late = put.map((w) => {
        const numberOf = savedImageOf(tree.config.id, w.task, saves);
        return (name) => ((n) => n !== undefined && !!w.want?.includes(n))(numberOf(name));
      });
      wantedKept = key === undefined ? undefined : { key, dirs };
      return dirs;
    } catch {
      return [...watchers.keys()];
    }
  };

  /** strom's own files of those images in the downloads folder now. */
  const cameLate = (): string[] => {
    const dir = late.length ? o.downloads?.() : undefined;
    if (!dir) return [];
    try {
      return fs.readdirSync(dir).filter((name) => late.some((is) => is(name))).sort().map((name) => path.join(dir, name));
    } catch {
      return [];
    }
  };
  /** Files with their size and time now (the downloads folder is no inbox folder: its scan is never kept). */
  const stamps = (files: string[]): string =>
    files
      .map((f) => {
        const st = fs.statSync(f, { throwIfNoEntry: false });
        return st ? `${f}\u0000${st.size}\u0000${st.mtimeMs}` : f;
      })
      .join("\n");

  // (the same commit, the same folders and files, within a quiet time of the last look: what settled is as it was —
  // a folder settles at most a quiet time after its last change, its tasks' wait or its book's last image)
  const settledNow = (opened: () => Tree): Set<string> => {
    const shared = o.shared();
    if (!shared || !watchers.size) return new Set();
    const now = Date.now();
    const dirs = [...watchers.keys()].sort();
    const key = o.commit ? `${shared}\n${o.commit()}\n${dirs.map((d) => `${d}\u0000${signature([d, ...folderFiles(d)])}`).join("\n")}` : undefined;
    if (key !== undefined && settledKept?.key === key && now < settledKept.at + quietMs(o.env)) return settledKept.due;
    try {
      const due = dueAfterQuiet(opened(), shared, now, o.env);
      settledKept = key === undefined ? undefined : { key, at: now, due };
      return due;
    } catch {
      return new Set();
    }
  };

  const rewatch = (opened: () => Tree = openOnce()) => {
    const want = new Set(wanted(opened));
    for (const [dir, w] of watchers)
      if (!want.has(dir)) {
        w.close();
        watchers.delete(dir);
        tried.delete(dir);
      }
    for (const dir of want) {
      if (watchers.has(dir) || !fs.existsSync(dir)) continue;
      try {
        const w = fs.watch(dir, { persistent: false }, () => {
          // what lies there is looked at anew (its scan kept no more)
          forgetScan(dir);
          schedule(settleMs + 250);
        });
        w.on("error", () => {
          w.close();
          watchers.delete(dir);
        });
        watchers.set(dir, w);
      } catch {
        // a folder the system will not watch: the poll looks at it
      }
    }
  };

  function check(opened: () => Tree = openOnce()) {
    timer = undefined;
    if (ended || taking) return;
    if (failedAt !== undefined && Date.now() - failedAt < againMs) return;
    let due = false;
    let wait = 0;
    // a folder that settled with something to do (spec 141: files named not by the images' numbers, a task a part of
    // whose images came): taken once more, though nothing in it changed — once done, never due again
    const settled = settledNow(opened);
    for (const dir of watchers.keys()) {
      if (settled.has(dir)) {
        due = true;
        continue;
      }
      // a whole book's ZIP too (spec 105 K6.3): unpacked when taken
      const files = [...folderFiles(dir), ...zipsIn(dir)];
      if (!files.length) {
        tried.delete(dir);
        continue;
      }
      // still being written (a file, a browser's download of the batch): looked at once it has all settled
      if (folderBusy(dir, files, Date.now())) {
        wait = settleMs;
        continue;
      }
      if (tried.get(dir) === signature(files)) continue;
      due = true;
    }
    const came = cameLate();
    const lateNow = stamps(came);
    if (came.length && lateNow !== lateTried) {
      if (came.some((f) => Math.abs(Date.now() - (fs.statSync(f, { throwIfNoEntry: false })?.mtimeMs ?? 0)) < SETTLE_MS)) wait = settleMs;
      else due = true;
    }
    if (!due) {
      if (wait) schedule(wait + 250);
      return;
    }
    if (o.busy()) return schedule(5_000);
    // what lies there now, tried once (what stays — named so its numbers are not known — waits for a change)
    const before = new Map([...watchers.keys()].map((dir) => [dir, signature([...folderFiles(dir), ...zipsIn(dir)])]));
    taking = true;
    o.take((ok) => {
      taking = false;
      if (ok) {
        failedAt = undefined;
        for (const [dir, sig] of before) tried.set(dir, sig);
        lateTried = lateNow;
      } else {
        // tried again once TAKE_AGAIN_MS went by (the poll), not at each look
        failedAt = Date.now();
        tried.clear();
      }
      settledKept = undefined;
      rewatch();
      if (wait) schedule(wait + 250);
    });
  }

  const look = () =>
    measured(() => {
      const opened = openOnce();
      rewatch(opened);
      check(opened);
    });
  const poll = setInterval(look, pollMs);
  poll.unref?.();
  look();
  if (watchers.size) o.note(`watching ${watchers.size} inbox folder${watchers.size > 1 ? "s" : ""} tasks wait on`);

  return {
    folders: () => [...watchers.keys()],
    look,
    takeTimes() {
      const t = times;
      times = { count: 0, lastMs: 0, maxMs: 0, totalMs: 0, made: scanCounts.made, given: scanCounts.given };
      return { count: t.count, ...(t.count ? { lastMs: t.lastMs, maxMs: t.maxMs } : {}), totalMs: t.totalMs, scanned: scanCounts.made - t.made, kept: scanCounts.given - t.given };
    },
    end() {
      ended = true;
      clearInterval(poll);
      if (timer) clearTimeout(timer);
      for (const w of watchers.values()) w.close();
      watchers.clear();
    },
  };
}
