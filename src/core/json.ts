// Canonical JSON and atomic file writes.
//
// Every record is written in one canonical form (fixed key order, 2-space
// indent, trailing newline) so that git diffs only ever show real changes.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { appendInto, keepInside, openInto, writeInto } from "./inside.ts";

/** Keys that come first, in this order; everything else is alphabetical. */
const LEADING_KEYS = ["id", "type", "name", "names", "title", "status", "kind"];

function keyRank(key: string): number {
  const i = LEADING_KEYS.indexOf(key);
  return i === -1 ? LEADING_KEYS.length : i;
}

function compareKeys(a: string, b: string): number {
  const ra = keyRank(a);
  const rb = keyRank(b);
  if (ra !== rb) return ra - rb;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Deep copy with canonical key order; drops `undefined` values. */
export function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    const src = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(src).sort(compareKeys)) {
      const v = src[key];
      if (v === undefined) continue;
      out[key] = canonicalize(v);
    }
    return out;
  }
  return value;
}

export function stringifyCanonical(value: unknown): string {
  return JSON.stringify(canonicalize(value), null, 2) + "\n";
}

/** How long a rename on Windows waits in all for a file another program holds (ms), the waits growing. */
export const RENAME_PATIENCE = 1500;
const RENAME_FIRST_WAIT = 25;
/** What another program holding the target (an antivirus, the search indexer, a backup) makes a rename fail with. */
export const HELD = new Set(["EPERM", "EBUSY", "EACCES"]);

/** An error of a file another program held past the waits (cli/main.ts says so in plain words): the file it was about. */
export interface HeldError extends NodeJS.ErrnoException {
  heldFile?: string;
  /** git refused to start in a research (core/git.ts): the research's .git (or folder) it was to work in. */
  gitFolder?: string;
}

/**
 * fn, again for a while on Windows when a file it uses is held: an antivirus, the indexer or a sync tool that has the
 * file open for a moment makes a rename, a read or a removal fail with EPERM, EBUSY or EACCES. The waits grow (25, 50,
 * 100 … ms) up to RENAME_PATIENCE in all, then the last error is thrown, marked with the file another program held.
 * Waiting is synchronous (Atomics.wait: the thread sleeps, no busy loop). Elsewhere a file is not held by an open one:
 * these codes mean a lasting refusal, thrown at once (EBUSY marked all the same: it says the file is in use).
 */
export function retryingHeld<T>(file: string, platform: NodeJS.Platform, fn: () => T): T {
  let wait = RENAME_FIRST_WAIT;
  let left = platform === "win32" ? RENAME_PATIENCE : 0;
  for (;;) {
    try {
      return fn();
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code ?? "";
      if (!HELD.has(code)) throw err;
      if (left <= 0) {
        if (platform === "win32" || code === "EBUSY") (err as HeldError).heldFile = file;
        throw err;
      }
      const ms = Math.min(wait, left);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
      left -= ms;
      wait *= 2;
    }
  }
}

/** fs.renameSync, again for a while on Windows when the target is held (retryingHeld). */
export function renameRetrying(from: string, to: string, platform: NodeJS.Platform = process.platform): void {
  retryingHeld(to, platform, () => fs.renameSync(from, to));
}

/**
 * fs.readFileSync, again for a while on Windows when another program holds the file without letting it be read
 * (found on Windows: _counters.json held, a person added failed at once with Node's bare EBUSY).
 */
export function readFileRetrying(file: string, platform: NodeJS.Platform = process.platform): Buffer {
  return retryingHeld(file, platform, () => fs.readFileSync(file));
}

/** fs.rmSync (force), again for a while on Windows when another program holds the file. */
export function removeRetrying(file: string, platform: NodeJS.Platform = process.platform): void {
  retryingHeld(file, platform, () => fs.rmSync(file, { force: true }));
}

/**
 * Write via a temp file in the same directory and rename: never a half file. `patient: false`: the rename tried once,
 * never waited for a file another program holds (the widget's files: the bridge's tick is never held up by a reader).
 */
export function writeFileAtomic(file: string, content: string, opts: { patient?: boolean } = {}): void {
  putInPlace(file, (tmp) => writeInto(tmp, content, "utf8"), opts);
}

/** How many lines are written at once (writeLinesAtomic): a few megabytes of the longest. */
const LINES_AT_ONCE = 20_000;

/** The same for a text given by its lines, each ended with a line break: never one text of all of them in the memory. */
export function writeLinesAtomic(file: string, lines: readonly string[]): void {
  putInPlace(file, (tmp) => {
    const fd = openInto(tmp, "w");
    try {
      for (let i = 0; i < lines.length; i += LINES_AT_ONCE) fs.writeFileSync(fd, `${lines.slice(i, i + LINES_AT_ONCE).join("\n")}\n`, "utf8");
    } finally {
      fs.closeSync(fd);
    }
  });
}

function putInPlace(file: string, write: (tmp: string) => void, opts: { patient?: boolean } = {}): void {
  const dir = path.dirname(file);
  keepInside(file); // before a folder is made there: never through a link out of the research
  fs.mkdirSync(dir, { recursive: true });
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`);
  try {
    write(tmp);
    if (opts.patient === false) fs.renameSync(tmp, file);
    else renameRetrying(tmp, file);
  } catch (err) {
    fs.rmSync(tmp, { force: true });
    throw err;
  }
}

export function writeJson(file: string, value: unknown): void {
  writeFileAtomic(file, stringifyCanonical(value));
}

/**
 * The files readJson read, kept by what their stat says (inode, modification and change time, size): a thread of the
 * bridge that reads the whole research again and again (the tree for the app after each commit, /status) reads only
 * the files that changed since — reading tens of thousands of small records took seconds each time even from the
 * disk's cache, a stat of each a tenth of a second (K071: the tree for the app after a commit 31–37 s on a long
 * research). Off unless a thread turns it on (keepReads); each read is parsed anew (no object shared between reads).
 */
interface ReadKept {
  key: string;
  bytes: Buffer;
  /** The stamp of its folder when the file itself was looked at last, and when that was (folderStamp). */
  folder?: string | undefined;
  looked: number;
}
let readsKept: Map<string, ReadKept> | undefined;
let readsKeptBytes = 0;
let readsKeptMax = 0;
/** A file changed this recently may change again within the same tick of its clock: read again, not kept. */
const READ_STABLE_MS = 2000;

/**
 * How long at most a file is taken as it was by its folder's stamp alone (keepReads `byFolder`). Every strom, git and
 * iCloud put a file in place of the one before: the folder's stamp is another at once. Only something that writes into
 * the file where it lies leaves it as it was: that is seen by the file's own stat, never later than this.
 */
export const FOLDER_TRUST_MS = 60_000;
let readsByFolder = false;

/**
 * The stamp of a folder of records for the reads of one look (Tree: asked once for each folder it reads): a file of it
 * looked at under this very stamp is as it was, without a stat of its own — twenty thousand of them after every commit
 * were a third of a /status on a busy computer (1225). None unless the thread asked for it (keepReads), or while the
 * folder changed a moment ago: each file is looked at then.
 */
export function folderStamp(dir: string): string | undefined {
  if (!readsByFolder) return undefined;
  try {
    const st = fs.statSync(dir, { bigint: true });
    return Date.now() - Number(st.mtimeNs / 1_000_000n) < READ_STABLE_MS ? undefined : keyOf(st);
  } catch {
    return undefined;
  }
}

/**
 * Turn on keeping the files readJson reads (at most maxBytes of them, the least used go first); byFolder: those of a
 * folder that did not change are not looked at one by one (folderStamp).
 */
export function keepReads(maxBytes = 160 * 1024 * 1024, opts: { byFolder?: boolean } = {}): void {
  readsKept ??= new Map();
  readsByFolder = !!opts.byFolder;
  readsKeptMax = maxBytes;
}

/** How many reads were answered from what was kept (by their folder alone: unlooked), and how many read from the disk (tests). */
export const readsCount = { kept: 0, read: 0, unlooked: 0 };

function keyOf(st: fs.BigIntStats): string {
  return `${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`;
}

function readKept(kept: Map<string, ReadKept>, file: string, folder: string | undefined): Buffer {
  const had = kept.get(file);
  if (had && folder !== undefined && had.folder === folder && Math.abs(Date.now() - had.looked) < FOLDER_TRUST_MS) {
    kept.delete(file);
    kept.set(file, had);
    readsCount.kept++;
    readsCount.unlooked++;
    return had.bytes;
  }
  const looked = Date.now();
  let st: fs.BigIntStats | undefined;
  try {
    st = fs.statSync(file, { bigint: true });
  } catch {
    st = undefined;
  }
  if (had) {
    kept.delete(file);
    if (st && had.key === keyOf(st)) {
      // the most recently used last: the first ones go when there is no more room
      had.folder = folder;
      had.looked = looked;
      kept.set(file, had);
      readsCount.kept++;
      return had.bytes;
    }
    readsKeptBytes -= had.bytes.length;
  }
  readsCount.read++;
  const bytes = readFileRetrying(file);
  // kept by what it was before the read: a file written meanwhile (renamed over, or in place) is another the next time
  // (its inode or its times; one written in the same tick of the clock as before is never kept: READ_STABLE_MS)
  if (!st || bytes.length !== Number(st.size) || bytes.length > readsKeptMax / 8 || Date.now() - Number(st.mtimeNs / 1_000_000n) < READ_STABLE_MS) return bytes;
  kept.set(file, { key: keyOf(st), bytes, folder, looked });
  readsKeptBytes += bytes.length;
  for (const [f, k] of kept) {
    if (readsKeptBytes <= readsKeptMax) break;
    kept.delete(f);
    readsKeptBytes -= k.bytes.length;
  }
  return bytes;
}

/**
 * `seen`: told of the very bytes the value was read of (which version of the file it is: core/tree.ts blobOf);
 * `folder`: the stamp of its folder in this look (folderStamp).
 */
export function readJson<T = unknown>(file: string, seen?: (bytes: Buffer) => void, folder?: string): T {
  const bytes = readsKept ? readKept(readsKept, file, folder) : readFileRetrying(file);
  const text = bytes.toString("utf8");
  try {
    const value = JSON.parse(text) as T;
    seen?.(bytes);
    return value;
  } catch (err) {
    throw new Error(`invalid JSON in ${file}: ${(err as Error).message}`);
  }
}

export function readJsonIfExists<T = unknown>(file: string): T | undefined {
  if (!fs.existsSync(file)) return undefined;
  return readJson<T>(file);
}

/** Append one JSON line (append-only logs). */
export function appendJsonLine(file: string, value: unknown): void {
  keepInside(file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  appendInto(file, JSON.stringify(canonicalize(value)) + "\n", "utf8");
}

export function readJsonLines<T = unknown>(file: string): T[] {
  if (!fs.existsSync(file)) return [];
  const out: T[] = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (line.trim() === "") continue;
    out.push(JSON.parse(line) as T);
  }
  return out;
}
