// The research's history kept small (Milan, 2026-10-04: "ať jim zůstanou data a ideálně se zmenší automaticky"): git
// keeps each commit's new objects loose, a directory of many records stored whole at each change (a tree of 2 200
// people: ~100 kB a send of the Strom app); packed, the same history is a few kB a send. Packed when the loose objects
// pass COMPACT_MB and nobody is at work: by `strom compact`, started in the background after a session, a run, a send
// of the app, and once a day by the bridge. Git's own `gc` — nothing of the research removed, git's own grace for
// what nothing names (never --prune=now: a write cut short keeps its objects), checked by git fsck before and after;
// what it finds wrong is only said (strom doctor), never put right here.

import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import * as git from "./git.ts";
import { gitAtWork } from "./gitprocs.ts";
import { sleepSync, wantedFile } from "./lock.ts";
import type { Env } from "./paths.ts";
import { stromLauncher } from "./self.ts";
import { liveWorkers, runsAtWork } from "./workers.ts";
import type { Tree } from "./tree.ts";
import { appendInto, writeInto } from "./inside.ts";

const MB = 1024 * 1024;
/** A size for the log: MB, below one kB. */
const size_ = (bytes: number) => (bytes >= MB ? `${(bytes / MB).toFixed(1)} MB` : `${Math.round(bytes / 1024)} kB`);

/** Loose objects past this pack the history (STROM_COMPACT_MB for tests). */
export const COMPACT_MB = 50;

const threshold = (env: Env) => {
  const n = Number(env.STROM_COMPACT_MB);
  return (Number.isFinite(n) && env.STROM_COMPACT_MB !== undefined && env.STROM_COMPACT_MB !== "" ? n : COMPACT_MB) * MB;
};

/** How much the history takes: its loose objects and its packs (bytes). */
export function gitSize(root: string): { loose: number; packed: number } | undefined {
  try {
    const r = git.runGit(root, ["count-objects", "-v"]);
    if (r.status !== 0) return undefined;
    const kib = (k: string) => Number(new RegExp(`^${k}: (\\d+)$`, "m").exec(r.stdout)?.[1] ?? 0) * 1024;
    return { loose: kib("size"), packed: kib("size-pack") + kib("size-garbage") };
  } catch {
    return undefined;
  }
}

/** The last packing of a tree and how it went (.strom/compact.json): a check that failed is said by strom doctor. */
export interface Compacted {
  at: string;
  ok: boolean;
  before: number;
  after?: number;
  /** What git fsck said, before packing (nothing packed) or after. */
  error?: string;
  stage?: "before" | "after" | "gc";
}

const stateFile = (root: string) => path.join(root, ".strom", "compact.json");

export function lastCompacted(root: string): Compacted | undefined {
  try {
    const last = JSON.parse(fs.readFileSync(stateFile(root), "utf8")) as Compacted;
    return !last.ok && last.stage === "gc" && gcAtWork(last.error ?? "") ? undefined : last; // (written so by a strom of before)
  } catch {
    return undefined;
  }
}

/** What git says when its own packing (gc --auto, started by a commit) is under way: nothing is wrong, it does the same work. */
const gcAtWork = (said: string) => /gc is already running/u.test(said);

const atWork = (root: string) => liveWorkers(root).length > 0 || runsAtWork(root).length > 0;

/**
 * The history packed in the background when it has grown (loose objects past COMPACT_MB) and nobody is at work: a
 * strom of its own (`strom compact`), so nothing waits for it. Whether it was started.
 */
export function compactSoon(root: string, env: Env): boolean {
  try {
    if (env.STROM_COMPACT === "off") return false;
    const size = gitSize(root);
    if (!size || size.loose < threshold(env) || atWork(root)) return false;
    const { command, args } = stromLauncher();
    const child = spawn(command, [...args, "compact"], {
      cwd: root,
      env: { ...(env as NodeJS.ProcessEnv), STROM_TREE: root, STROM_SPAWNED: "1" },
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export type CompactResult =
  | { done: true; before: number; after: number; checked?: false }
  | { done: false; why: "small" | "busy" | "fsck" | "gc" | "yielded"; size?: number; error?: string };

/**
 * What runs a step of the packing (node -e, CommonJS): git, its output passed on; when the file a writer asks through
 * appears (lock.ts wantedFile), git and all it started ended — Windows: taskkill of the whole tree, elsewhere its own
 * process group — waited for (at most half a second), and exit 125. Git ended so leaves at most its temporary files
 * (removed by takeTemporary; git's own gc only after two weeks): every pack and ref it wrote is whole or not there.
 */
const YIELDING = `
const cp = require("node:child_process");
const fs = require("node:fs");
const o = JSON.parse(process.argv[1]);
const win = process.platform === "win32";
let ending = false;
const c = cp.spawn(o.file, o.args, { cwd: o.cwd, env: o.env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true, detached: !win });
c.stdout.pipe(process.stdout);
c.stderr.pipe(process.stderr);
const t = setInterval(() => {
  if (!fs.existsSync(o.wanted)) return;
  clearInterval(t);
  ending = true;
  if (win) cp.spawnSync("taskkill", ["/pid", String(c.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  else { try { process.kill(-c.pid, "SIGTERM"); } catch { try { c.kill("SIGTERM"); } catch {} } }
  const gone = () => {
    if (win) return c.exitCode !== null || c.signalCode !== null;
    try { process.kill(-c.pid, 0); return false; } catch { return true; }
  };
  const until = Date.now() + 500;
  const w = setInterval(() => {
    if (!gone() && Date.now() < until) return;
    clearInterval(w);
    if (!win) { try { process.kill(-c.pid, "SIGKILL"); } catch {} }
    process.exit(125);
  }, 20);
}, o.every);
c.on("error", () => { clearInterval(t); process.exit(127); });
c.on("close", (code) => { if (ending) return; clearInterval(t); process.exitCode = code === null ? 1 : code; });
`;

/** The exit of a step ended because a writer asked for the tree. */
const YIELDED = 125;

/** A step of the packing that gives way to a writer asking for the tree (`wanted`): its result, or "yielded". */
function gitYielding(root: string, args: string[], wanted: string): { status: number | null; stdout: string; stderr: string } | "yielded" {
  if (fs.existsSync(wanted)) return "yielded";
  git.refuseUnsafeGit(root);
  const env = Object.fromEntries(Object.entries(git.gitEnv()).filter((e): e is [string, string] => typeof e[1] === "string"));
  const r = spawnSync(process.execPath, ["--input-type=commonjs", "-e", YIELDING, JSON.stringify({ file: git.gitProgram() ?? "git", args, cwd: root, env, wanted, every: 200 })], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
    windowsHide: true,
  });
  if (r.status === YIELDED) return "yielded";
  return { status: r.status, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/**
 * The temporary files of a packing in .git/objects (pack, info, info/commit-graphs): git's tmp_* (tmp_pack_*, tmp_idx_*,
 * tmp_rev_*, tmp_graph_*…) and a whole pack not yet under its name (.tmp-<pid>-pack-*.pack). Never a pack, its index or
 * anything else beside it; the folders of loose objects are not looked into (a packing writes none there).
 */
function temporaryFiles(objects: string): string[] {
  const out: string[] = [];
  for (const dir of [path.join(objects, "pack"), path.join(objects, "info"), path.join(objects, "info", "commit-graphs")]) {
    try {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isFile() && (/^tmp_/.test(e.name) || /^\.tmp-\d+-pack-.*\.pack$/.test(e.name))) out.push(path.join(dir, e.name));
      }
    } catch {
      // no such folder
    }
  }
  return out;
}

/** How long a temporary file still held (Windows: by the git just ended) is tried again: a writer waits for the tree. */
const TAKE_MS = 400;

/**
 * The temporary files a packing that did not finish left (not there `before` it) removed, still under the tree's lock:
 * on a large research tens of MB each time (found on Windows 2026-12-22). How many could not be: left to git.
 */
function takeTemporary(objects: string, before: ReadonlySet<string>): number {
  const until = Date.now() + TAKE_MS;
  for (;;) {
    let left = 0;
    for (const file of temporaryFiles(objects)) {
      if (before.has(file)) continue;
      try {
        fs.unlinkSync(file);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") left++;
      }
    }
    if (!left || Date.now() >= until) return left;
    sleepSync(50);
  }
}

/** How old a pack with no index must be: one that a git writes right now gets its index within a moment. */
const ORPHAN_AGE_MS = 60 * 60 * 1000;

/**
 * A pack left with no index (1222: git ended between giving a new pack its name and giving it its index — .pack, .rev,
 * .idx last; its gc never removes one: +331 MB on a large research) removed, and its .rev. Only what is surely left:
 * asked after a git fsck that found nothing wrong — git reads no pack without its index, so all that any ref, reflog
 * or the index names is whole without it (and a gc takes the packs before away only once the new one has its index);
 * under the tree's lock, no git at work in the research (or none can be told: nothing removed), written over an hour
 * ago, no .keep, .promisor, .mtimes or .bitmap beside it, no multi-pack-index. How many bytes went.
 */
function takeOrphanPacks(root: string, objects: string): number {
  const dir = path.join(objects, "pack");
  let freed = 0;
  try {
    const names = new Set(fs.readdirSync(dir));
    if ([...names].some((n) => n.startsWith("multi-pack-index"))) return 0;
    const orphans = [...names]
      .map((n) => /^(pack-(?:[0-9a-f]{40}|[0-9a-f]{64}))\.pack$/.exec(n)?.[1])
      .filter((b): b is string => !!b && ![".idx", ".keep", ".promisor", ".mtimes", ".bitmap"].some((x) => names.has(b + x)))
      .filter((b) => {
        const st = fs.lstatSync(path.join(dir, `${b}.pack`));
        return st.isFile() && Date.now() - st.mtimeMs > ORPHAN_AGE_MS;
      });
    if (!orphans.length || gitAtWork(root) !== false) return 0;
    for (const b of orphans) {
      const file = path.join(dir, `${b}.pack`);
      if (fs.existsSync(path.join(dir, `${b}.idx`))) continue;
      const bytes = fs.lstatSync(file).size;
      fs.unlinkSync(file);
      freed += bytes;
      fs.rmSync(path.join(dir, `${b}.rev`), { force: true });
    }
  } catch {
    // held, or not ours to remove: another time
  }
  return freed;
}

/**
 * Pack the history now (`now`: whatever its size) — under the tree's lock (nothing written meanwhile), never while
 * somebody is at work, git fsck before (anything wrong: nothing packed) and after. Logged in .strom/tidy.log with the
 * size of .git before and after. The lock gives way to a writer (1219: a person's answers to places waited minutes for
 * it): one that asks for the tree ends the step at work and gets it within a second — nothing packed ("yielded", tried
 * again at the next packing), or, the gc done, the check after left for the next packing's check before (checked: false).
 */
export function compactHistory(tree: Tree, env: Env, opts: { now?: boolean } = {}): CompactResult {
  const root = tree.root;
  if (atWork(root)) return { done: false, why: "busy" };
  const wanted = wantedFile(tree.treeLockFile);
  return tree.withTreeLock((): CompactResult => {
    // a writer's ask left by a packing before (it let go, the writer took the tree): not this one's
    fs.rmSync(wanted, { force: true });
    try {
      const size = gitSize(root);
      const total = size ? size.loose + size.packed : 0;
      if (!size || (!opts.now && size.loose < threshold(env))) return { done: false, why: "small", size: total };
      if (atWork(root)) return { done: false, why: "busy" };
      const at = new Date().toISOString();
      const said = (line: string) => {
        try {
          fs.mkdirSync(path.join(root, ".strom"), { recursive: true });
          appendInto(path.join(root, ".strom", "tidy.log"), `${new Date().toISOString()} ${line}\n`);
        } catch {
          // the log is no reason to fail
        }
      };
      const say = (state: Compacted, line: string) => {
        try {
          fs.mkdirSync(path.join(root, ".strom"), { recursive: true });
          writeInto(stateFile(root), JSON.stringify(state, null, 2));
        } catch {
          // the state is no reason to fail
        }
        said(line);
      };
      const putOff = (when: string): CompactResult => {
        said(`history not packed: a write asked for the research ${when} — nothing changed, packed another time`);
        return { done: false, why: "yielded" };
      };
      const fsck = () => {
        const r = gitYielding(root, ["fsck", "--no-progress", "--no-dangling"], wanted);
        if (r === "yielded") return r;
        return r.status === 0 ? undefined : (r.stderr || r.stdout).trim().split("\n").slice(0, 3).join(" · ") || `git fsck: ${r.status}`;
      };
      const wrong = fsck();
      if (wrong === "yielded") return putOff("before the check");
      if (wrong) {
        say({ at, ok: false, before: total, error: wrong, stage: "before" }, `history not packed: git fsck found something wrong (${wrong}) — nothing changed`);
        return { done: false, why: "fsck", error: wrong };
      }
      // git's own grace for what nothing names (gc.pruneExpire, two weeks): never --prune=now
      const objects = path.join(root, ".git", "objects");
      const orphaned = takeOrphanPacks(root, objects);
      if (orphaned) said(`a pack left without its index by a git ended before removed (${size_(orphaned)}): git fsck ok without it`);
      const others = new Set(temporaryFiles(objects));
      const gc = gitYielding(root, ["gc", "--quiet"], wanted);
      const left = gc === "yielded" || gc.status !== 0 ? takeTemporary(objects, others) : 0;
      if (gc === "yielded") return putOff(`while git gc packed (${left ? `temporary files left for git's own gc: ${left}` : "its temporary files removed"})`);
      const now = gitSize(root);
      const after = now ? now.loose + now.packed : total;
      if (gc.status !== 0) {
        const error = (gc.stderr || gc.stdout).trim().split("\n").slice(0, 3).join(" · ") || `git gc: ${gc.status}`;
        if (gcAtWork(error)) {
          said("history not packed: git is packing it by itself — nothing wrong, packed another time");
          return { done: false, why: "busy" };
        }
        say({ at, ok: false, before: total, after, error, stage: "gc" }, `history not packed: ${error}`);
        return { done: false, why: "gc", error };
      }
      const wrongAfter = fsck();
      if (wrongAfter === "yielded") {
        say({ at, ok: true, before: total, after }, `history packed: .git ${size_(total)} → ${size_(after)} (loose ${size_(size.loose)}), git fsck ok before; the check after left to the next packing (a write asked for the research)`);
        return { done: true, before: total, after, checked: false };
      }
      if (wrongAfter) {
        say({ at, ok: false, before: total, after, error: wrongAfter, stage: "after" }, `history packed, then git fsck found something wrong (${wrongAfter}) — nothing put right`);
        return { done: false, why: "fsck", error: wrongAfter };
      }
      say({ at, ok: true, before: total, after }, `history packed: .git ${size_(total)} → ${size_(after)} (loose ${size_(size.loose)}), git fsck ok before and after`);
      return { done: true, before: total, after };
    } finally {
      // asked or not, the writer gets the tree now
      fs.rmSync(wanted, { force: true });
    }
  }, { yields: true });
}
