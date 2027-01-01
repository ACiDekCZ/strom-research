// A large write under way (strom sync --apply, the app's tree taken in, a send of the Strom app): what it is, kept beside
// the research from before its first record until its commit. A strom ended by force has no rollback of its own (kill -9,
// the computer switched off): whoever takes the tree next puts back what it wrote, as its own rollback would have — half
// of its people left there would be written once more by the same file again (found: 38 169 people instead of 28 529).

import fs from "node:fs";
import path from "node:path";
import * as git from "./git.ts";
import { gitAtWork } from "./gitprocs.ts";
import { removeRetrying, writeFileAtomic } from "./json.ts";
import { appendInto, writeInto } from "./inside.ts";
import { liveHolder, sleepSync } from "./lock.ts";
import { fingerprint, sha256, verifyOp } from "./seal.ts";
import { ofFolder } from "./remembered.ts";
import type { Op } from "./tree.ts";

/** .strom/unfinished.jsonl: a line each, added to as the write goes on — what it is, its logs, what was unsaved before it. */
interface Head {
  v: 1;
  at: string;
  pid: number;
  /** The file it writes, as it was given. */
  file: string;
  /** The research's last commit before it. */
  head: string;
}
type Line = Head | { log: string } | { was: string; content: string | null } | { whole: true };

interface Unfinished extends Head {
  logs: string[];
  was: Map<string, string | null>;
  /** Every record of it written: only its commit was to come. */
  whole: boolean;
}

/** What became of a write that ended on the way: taken back, or (`back` false) left as it is — later work stands on it. */
export interface TakenBack {
  file: string;
  at: string;
  back: boolean;
}

/** What this process took back, by the research: whichever part of a command took its tree first, the command says it once. */
const tookBack = ofFolder(new Map<string, TakenBack>());

/** One research by whatever way its path is written (a link above it). */
const folder = (root: string): string => {
  try {
    return fs.realpathSync(root);
  } catch {
    return path.resolve(root);
  }
};

/** What was taken back in a research since this was asked last. */
export function takenBackHere(root: string): TakenBack | undefined {
  const was = tookBack.get(folder(root));
  tookBack.delete(folder(root));
  return was;
}

export const unfinishedFile = (root: string): string => path.join(root, ".strom", "unfinished.jsonl");

const at = (root: string, rel: string) => path.join(root, ...rel.split("/"));

export function beginUnfinished(root: string, file: string): void {
  const head: Head = { v: 1, at: new Date().toISOString(), pid: process.pid, file, head: git.head(root) ?? "" };
  fs.mkdirSync(path.join(root, ".strom"), { recursive: true });
  writeInto(unfinishedFile(root), `${JSON.stringify(head)}\n`);
}

export function noteUnfinished(root: string, line: Exclude<Line, Head>): void {
  appendInto(unfinishedFile(root), `${JSON.stringify(line)}\n`);
}

function readUnfinished(root: string): Unfinished | undefined {
  let text: string;
  try {
    text = fs.readFileSync(unfinishedFile(root), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
  let out: Unfinished | undefined;
  for (const l of text.split("\n")) {
    let line: Partial<Head & { log: string; was: string; content: string | null; whole: boolean }>;
    try {
      line = JSON.parse(l) as typeof line;
    } catch {
      continue; // the line its strom ended in: what it names was not written yet
    }
    if (!line || typeof line !== "object") continue;
    if (!out) {
      if (line.v !== 1 || typeof line.file !== "string") return undefined;
      out = { v: 1, at: String(line.at), pid: Number(line.pid), file: line.file, head: String(line.head ?? ""), logs: [], was: new Map(), whole: false };
    } else if (typeof line.log === "string") out.logs.push(line.log);
    else if (typeof line.was === "string" && (line.content === null || typeof line.content === "string")) out.was.set(line.was, line.content);
    else if (line.whole === true) out.whole = true;
  }
  return out;
}

/** The write under way in a research, for strom status and strom doctor: at work, or ended before its commit and not taken back yet. */
export function unfinishedState(root: string): { state: "writing" | "ended"; file: string; at: string } | undefined {
  try {
    const u = readUnfinished(root);
    return u && { state: liveHolder(path.join(root, ".strom", "tree.lock"))?.pid === u.pid ? "writing" : "ended", file: u.file, at: u.at };
  } catch {
    return undefined;
  }
}

/** A git its ended strom started goes on by itself: its commit may yet be made, so it is waited for before anything is judged. */
function waitForGit(root: string): void {
  const from = Date.now();
  while (Date.now() - from < 60_000 && gitAtWork(root) !== false) {
    // (at work on something else — the history's packing holds no index)
    if (Date.now() - from > 1500 && !fs.existsSync(git.indexLock(root))) return;
    sleepSync(100);
  }
}

const read = (file: string): string | null => {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (e) {
    if (["ENOENT", "ENOTDIR"].includes((e as NodeJS.ErrnoException).code ?? "")) return null;
    throw e;
  }
};

const opsIn = (text: string): Op[] =>
  text.split("\n").flatMap((l) => {
    try {
      return l.trim() ? [JSON.parse(l) as Op] : [];
    } catch {
      return []; // the line its strom ended in: its file was not written yet
    }
  });

const LOG = /^data\/ops\/(?:[^/\\]+\/)*[^/\\]+\.jsonl$/u;

/**
 * Put back what a write that ended on the way left (the caller holds the tree's lock and has the key). .strom is no
 * sealed place: of the note only the names of its logs are gone by, what is put back is what the operations in them
 * signed — a log not in the history yet, a file holding exactly the content it signed — and what it is put back to is
 * the last commit's, or what another sealed operation signed. A file anybody changed since stays as they left it; work
 * of theirs that names a record of the write keeps the whole write (never a record taken from under somebody's work).
 */
export function takeBack(root: string, key: Buffer): TakenBack | undefined {
  const u = readUnfinished(root);
  const over = () => removeRetrying(unfinishedFile(root));
  if (!u) {
    over();
    return undefined;
  }
  const done = (back: boolean): TakenBack => {
    over();
    const was = { file: u.file, at: u.at, back };
    tookBack.set(folder(root), was);
    return was;
  };
  waitForGit(root);
  git.resetCache(root);
  const logs = [...new Set(u.logs)].filter((l) => LOG.test(l) && !l.includes("/../") && fs.lstatSync(at(root, l), { throwIfNoEntry: false })?.isFile());
  if (!logs.length) {
    // nothing logged, nothing written — or all of it back already, but for this note
    over();
    return undefined;
  }
  if ([...git.showFiles(root, "HEAD", logs).values()].some((x) => x !== undefined)) {
    // saved: whole, its strom ended just after — or what an older strom found left and saved as it was
    if (!u.whole) return done(false);
    over();
    return undefined;
  }
  const sealed = (op: Op) => op.k === fingerprint(key) && verifyOp(op as unknown as Record<string, unknown>, key);
  const mine = logs.flatMap((l) => opsIn(read(at(root, l)) ?? ""));
  if (!mine.every(sealed)) return done(false);
  const wrote = new Map<string, Map<string, string>>();
  for (const op of mine) for (const f of op.files ?? []) (wrote.get(f.path) ?? wrote.set(f.path, new Map()).get(f.path)!).set(f.sha, op.at);
  const dirty = git.changes(root, ["data/", "strom.json", "history/", "quality/"]).map((c) => c.path);
  // the last word of anybody else's on each file, not saved yet: before the write, and since
  const before = new Map<string, string>();
  const since = new Map<string, string>();
  for (const op of dirty.filter((p) => LOG.test(p) && !logs.includes(p)).flatMap((p) => opsIn(read(at(root, p)) ?? "")).filter(sealed).sort((a, b) => (a.at < b.at ? -1 : 1)))
    for (const f of op.files ?? []) (op.at < u.at ? before : since).set(f.path, f.sha);
  const saved = git.showFiles(root, "HEAD", [...wrote.keys(), "data/_counters.json"]);
  const plan = new Map<string, string | null>();
  for (const [rel, shas] of wrote) {
    const there = read(at(root, rel));
    const sha = there === null ? undefined : sha256(there);
    // not written yet, back already, or somebody's since
    if (sha === undefined || !shas.has(sha) || since.get(rel) === sha) continue;
    const was = u.was.get(rel) ?? undefined;
    if (before.get(rel) !== (was === undefined ? undefined : sha256(was))) return done(false);
    const to = was ?? saved.get(rel) ?? null;
    // saved with somebody's commit, its log not: part of the history now
    if (to !== null && sha256(to) === sha && was === undefined) return done(false);
    plan.set(rel, to);
  }
  const made = new Set([...plan].filter(([, to]) => to === null).map(([rel]) => path.posix.basename(rel, ".json")));
  if (made.size) {
    const others = new Set(dirty.filter((p) => !plan.has(p)));
    if (u.head && git.head(root) !== u.head) for (const p of git.changedBetween(root, u.head, "HEAD", ["data/", "strom.json"])) others.add(p);
    for (const p of others) {
      if (!p.endsWith(".json") || p === "data/_counters.json" || plan.has(p)) continue;
      for (const m of (read(at(root, p)) ?? "").matchAll(/"([A-Z]+\d+)"/gu)) if (made.has(m[1]!) && path.posix.basename(p, ".json") !== m[1]) return done(false);
    }
  }
  const touched = new Set(logs);
  const dirs = new Set<string>();
  const put = (rel: string, to: string | null) => {
    if (to === null) removeRetrying(at(root, rel));
    else writeFileAtomic(at(root, rel), to);
    touched.add(rel);
  };
  for (const rel of wrote.keys()) dirs.add(path.dirname(at(root, rel)));
  for (const [rel, to] of plan) {
    // the file a new input of it kept in inputs/, under that input's own number
    const id = path.posix.basename(rel, ".json");
    const kept = to === null && rel.startsWith("data/inputs/") ? (JSON.parse(read(at(root, rel))!) as { file?: string }).file : undefined;
    if (kept && path.posix.dirname(kept) === "inputs" && path.posix.basename(kept).startsWith(`${id}-`) && git.showFiles(root, "HEAD", [kept]).get(kept) === undefined) put(kept, null);
    put(rel, to);
  }
  // its numbers were given to nobody: nobody wrote since
  const counters = saved.get("data/_counters.json");
  if (counters !== undefined && git.head(root) === u.head && !before.size && !since.size) put("data/_counters.json", counters);
  for (const dir of dirs)
    for (const n of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (/^\..+\.\d+\.[0-9a-f]{8}\.tmp$/u.test(n) && n.split(".").at(-3) === String(u.pid)) removeRetrying(path.join(dir, n));
  if (git.hasStaged(root)) git.unstage(root, [...touched]);
  // the logs last: a strom ended here too leaves the next one what to go by
  for (const l of logs) removeRetrying(at(root, l));
  return done(true);
}
