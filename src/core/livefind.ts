// The bridge's GET /find (spec 165 U3) on a thread of its own (livefind-worker.ts), so the bridge answers /status, a
// sync and everything else while it searches. Searching read the whole research at every ask — every record of it and
// every file of inputs/ and notes/ — seconds on a large research (1 445 people, data/ 330 MB: 4–25 s), the bridge held
// meanwhile, and the app asking again at every pause in typing (found 2026-12-04 by the verification of 1.41.0-beta.2).
// Now:
//   - the thread keeps the research's records as a search reads them (core/find.ts FindIndex: folded text, names),
//     made once and kept for the commit it was made at; a new commit puts in again only the records git says changed;
//   - it keeps the files of inputs/ and notes/ folded (as UTF-8, at most FIND_FILES_KEPT bytes), each while its stamp
//     is as it was (size, time, inode): folded again only once changed;
//   - an ask the app no longer waits for (it closed the connection: a newer one is typed) is stopped where it is (the
//     thread looks now and then; the index is made to the end all the same: the next ask needs it);
//   - nothing kept once the app stopped searching: the thread ends after FIND_IDLE_MS without an ask;
//   - what is searched for is never written (no log of it, no file).

import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import type { Env } from "./paths.ts";
import type { House, Place, RecordType } from "./model.ts";
import { RECORD_TYPES } from "./model.ts";
import { Tree } from "./tree.ts";
import { runGit } from "./git.ts";
import { FIND_ORDER, FindStopped, findEntry, findForApp, findIndex, indexRecord, unindexRecord, type FindIndex } from "./find.ts";
import { GREP_MAX_FILE, GREP_MAX_HITS, grepCandidates, grepTargets, isTextFile, readTextFile } from "./grep.ts";
import { foldText } from "./text.ts";
import { houseIndex, type HouseIndex } from "./houses.ts";
import { houseRowKey } from "./streets.ts";

/** What the thread is asked: one search of the app's (findAsk), at the commit the bridge knows. */
export interface FindJob {
  id: number;
  q: string;
  types: RecordType[];
  limit: number;
  archive: boolean;
  head: string;
}
/** What it says back: the answer's JSON text, or that it was stopped, or why it failed. */
export type FindDone = { id: number; ok: true; text: string } | { id: number; ok: true; stopped: true } | { id: number; ok: false; message: string; stack?: string };

/** Bytes of folded files kept at most (beyond: folded at each ask). */
export const FIND_FILES_KEPT = 64 * 1024 * 1024;
/** The thread ends after so long without an ask (what it kept is let go with it). */
export const FIND_IDLE_MS = 10 * 60_000;
/** Places for the asks stopped (an ask's id at id % STOP_SLOTS). */
const STOP_SLOTS = 1024;

/** Where the thread's code is: next to this file, the same kind (the sources run as .ts, the package as .js). */
const WORKER = new URL(`./livefind-worker${path.extname(fileURLToPath(import.meta.url))}`, import.meta.url);

/** Line breaks of a file before it is folded: kept as a character folding leaves (a line is where a text is found). */
const LINE = "\u0001";
const LINE_BYTE = 1;

/**
 * The files of inputs/ and notes/ folded, kept while each is as it was: how many have a text and in how many lines —
 * the same count as strom grep (core/find.ts findInFiles), at most GREP_MAX_HITS lines.
 */
export class FoldedFiles {
  private kept = new Map<string, { stamp: string; folded: Buffer }>();
  private bytes = 0;
  private readonly max: number;
  /** Files folded since it was made (the tests: a file as it was is never folded again). */
  foldings = 0;

  constructor(max = FIND_FILES_KEPT) {
    this.max = max;
  }

  /** A file folded as one text, its lines apart (LINE): the whole file at once, never line by line (several times faster). */
  private static fold(file: string): Buffer | undefined {
    let text: string;
    try {
      text = readTextFile(file);
    } catch {
      return undefined;
    }
    return Buffer.from(foldText(text.replace(/^﻿/u, "").replace(/\r\n|\n|\r/gu, LINE)), "utf8");
  }

  count(root: string, plain: string, stop?: () => void): { count: number; lines: number } {
    const q = foldText(plain);
    if (!q) return { count: 0, lines: 0 };
    const { targets, error } = grepTargets(root, []);
    if (error) return { count: 0, lines: 0 };
    const needle = Buffer.from(q, "utf8");
    const seen = new Set<string>();
    let count = 0;
    let lines = 0;
    let i = 0;
    for (const f of grepCandidates(targets)) {
      // stopped: what was folded so far stays kept (the next ask, typed further, needs it)
      if (++i % 50 === 0) stop?.();
      if (f.size > GREP_MAX_FILE) continue;
      seen.add(f.file);
      const had = this.kept.get(f.file);
      let folded: Buffer | undefined;
      if (had && had.stamp === f.stamp) folded = had.folded;
      else {
        if (had) {
          this.kept.delete(f.file);
          this.bytes -= had.folded.length;
        }
        folded = isTextFile(f.file) ? FoldedFiles.fold(f.file) : undefined;
        if (folded) this.foldings++;
        if (folded && this.bytes + folded.length <= this.max) {
          this.kept.set(f.file, { stamp: f.stamp, folded });
          this.bytes += folded.length;
        }
      }
      if (!folded || lines >= GREP_MAX_HITS) continue;
      // each line with the text once
      let n = 0;
      let at = folded.indexOf(needle);
      while (at >= 0 && lines + n < GREP_MAX_HITS) {
        n++;
        const end = folded.indexOf(LINE_BYTE, at + needle.length);
        if (end < 0) break;
        at = folded.indexOf(needle, end + 1);
      }
      if (n) {
        count++;
        lines += n;
      }
    }
    // what is gone let go
    for (const [file, k] of this.kept)
      if (!seen.has(file)) {
        this.kept.delete(file);
        this.bytes -= k.folded.length;
      }
    return { count, lines };
  }

  /** Bytes kept (the tests). */
  get size(): number {
    return this.bytes;
  }
}

/** The data/ folder of each type searched. */
const TYPE_OF_DIR = new Map<string, RecordType>(FIND_ORDER.map((t) => [RECORD_TYPES[t].dir, t]));

/** The records changed between two commits (data/<type>/<id>.json), or undefined when git cannot say. */
function changedRecords(root: string, from: string, to: string): { type: RecordType; id: string }[] | undefined {
  try {
    const r = runGit(root, ["diff", "--name-only", "-z", "--no-renames", from, to, "--", "data"]);
    if (r.status !== 0) return undefined;
    const out: { type: RecordType; id: string }[] = [];
    for (const name of r.stdout.split("\0")) {
      const m = /^data\/([^/]+)\/([^/]+)\.json$/u.exec(name);
      const type = m ? TYPE_OF_DIR.get(m[1]!) : undefined;
      if (type) out.push({ type, id: m![2]! });
    }
    return out;
  } catch {
    return undefined;
  }
}

/** What the thread keeps between asks: the index and the houses' at a commit, the folded files. */
export class FindHeld {
  private index: { head: string; index: FindIndex } | undefined;
  private houses: { head: string; index: HouseIndex } | undefined;
  readonly files = new FoldedFiles();
  /** How the index was had last (the tests): made whole, put in changed, or as it was. */
  lastIndex: "made" | "changed" | "kept" | undefined;

  /** The index at that commit: as it was, with the records changed since put in again, or made whole. */
  indexAt(tree: Tree, head: string): FindIndex {
    const had = this.index;
    if (had && head && had.head === head) {
      this.lastIndex = "kept";
      return had.index;
    }
    const changed = had?.head && head ? changedRecords(tree.root, had.head, head) : undefined;
    if (had && changed) {
      for (const { type, id } of changed) {
        const r = tree.get(id);
        if (r && r.type === type) indexRecord(had.index, findEntry(tree, r));
        else unindexRecord(had.index, id);
      }
      had.head = head;
      this.lastIndex = "changed";
      return had.index;
    }
    const index = findIndex(tree);
    // a research with no commit to name it: made again at the next ask
    this.index = head ? { head, index } : undefined;
    this.lastIndex = "made";
    return index;
  }

  /** A house's key as GET /houses gives it (its municipality as the facts write it). */
  houseKey(tree: Tree, head: string): (h: House) => string | undefined {
    return (h: House) => {
      if (h.town) return undefined;
      if (!this.houses || !head || this.houses.head !== head) this.houses = { head, index: houseIndex(tree) };
      const p = tree.get<Place>(h.place);
      return houseRowKey(p ? this.houses.index.townOf(p) : h.place, h.house);
    };
  }

  /** One search of the app's: its JSON text. */
  answer(root: string, env: Env, job: Omit<FindJob, "id">, stop?: () => void): string {
    const tree = Tree.open(root, env);
    const index = this.indexAt(tree, job.head);
    stop?.();
    const made = findForApp(tree, job, {
      archive: job.archive,
      houseKey: this.houseKey(tree, job.head),
      index,
      files: (plain) => this.files.count(root, plain, stop),
      ...(stop ? { stop } : {}),
    });
    return JSON.stringify(made);
  }
}

export interface FinderOpts {
  root: string;
  env: Env;
  /** Something to be written into the bridge's log (never what is searched for). */
  note: (text: string) => void;
  /** How long the thread stays without an ask (the tests); FIND_IDLE_MS. */
  idleMs?: number;
}

/** GET /find of one bridge: on its thread, an ask the app left stopped. */
export class Finder {
  private readonly o: FinderOpts;
  private worker: Worker | undefined;
  private stops: Int32Array | undefined;
  private broken = false;
  private seq = 0;
  private readonly waiting = new Map<number, (d: FindDone) => void>();
  private idle: ReturnType<typeof setTimeout> | undefined;
  /** Here when no thread can be had (the same answer, on the bridge's thread; nothing kept). */
  private here: FindHeld | undefined;
  ended = false;

  constructor(o: FinderOpts) {
    this.o = o;
  }

  /**
   * One search: its JSON text (undefined: stopped — nobody waits for it). `stop()` once the app no longer waits (its
   * connection closed): the thread leaves it where it is.
   */
  find(job: Omit<FindJob, "id">): { answer: Promise<string | undefined>; stop: () => void } {
    if (this.broken || this.o.env.STROM_LIVE_FIND_THREAD === "0") {
      this.here ??= new FindHeld();
      const held = this.here;
      return { answer: Promise.resolve().then(() => held.answer(this.o.root, this.o.env, job)), stop: () => undefined };
    }
    const w = this.thread();
    const id = ++this.seq;
    const stops = this.stops!;
    const answer = new Promise<string | undefined>((resolve, reject) => {
      this.waiting.set(id, (d) => {
        this.waiting.delete(id);
        this.rest();
        if (!d.ok) reject(Object.assign(new Error(d.message), d.stack ? { stack: d.stack } : {}));
        else resolve("stopped" in d ? undefined : d.text);
      });
      w.postMessage({ id, ...job } satisfies FindJob);
    }).catch((e: Error) => {
      // the thread failed or ended: worked out here (the answer matters more than the bridge's time) — not an ask
      // stopped meanwhile: nobody waits for it (found on Windows, win142b6: a stopped ask answered all the same)
      if (Atomics.load(stops, id % STOP_SLOTS) === id) return undefined;
      this.o.note(`/find not made on its thread (${e.message}): made on the bridge's`);
      this.here ??= new FindHeld();
      return this.here.answer(this.o.root, this.o.env, job);
    });
    return { answer, stop: () => void Atomics.store(stops, id % STOP_SLOTS, id) };
  }

  /** The thread ended with the bridge. */
  end(): void {
    this.ended = true;
    this.letGo();
  }

  /** Nothing asked for a while: the thread ends, what it kept with it. */
  private rest(): void {
    if (this.idle) clearTimeout(this.idle);
    if (this.waiting.size) return;
    this.idle = setTimeout(() => this.letGo(), this.o.idleMs ?? Number(this.o.env.STROM_LIVE_FIND_IDLE_MS ?? FIND_IDLE_MS));
    this.idle.unref?.();
  }

  private letGo(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = undefined;
    const w = this.worker;
    this.worker = undefined;
    this.here = undefined;
    if (w) void w.terminate();
  }

  /** Whether the thread runs now (the tests). */
  get running(): boolean {
    return !!this.worker;
  }

  private thread(): Worker {
    if (this.idle) clearTimeout(this.idle);
    if (this.worker) return this.worker;
    const env = Object.fromEntries(Object.entries(this.o.env).filter((e): e is [string, string] => typeof e[1] === "string"));
    const stops = new Int32Array(new SharedArrayBuffer(STOP_SLOTS * 4));
    const w = new Worker(WORKER, { workerData: { root: this.o.root, env, stops }, env });
    w.unref();
    w.on("message", (d: FindDone) => this.waiting.get(d.id)?.(d));
    const gone = (why: string) => {
      if (this.worker !== w) return; // let go: nothing waits for it
      this.worker = undefined;
      if (!this.ended && !this.broken) {
        this.broken = true;
        this.o.note(`the thread of /find ended (${why}): /find made on the bridge's thread`);
      }
      for (const [id, done] of [...this.waiting]) done({ id, ok: false, message: why });
    };
    w.on("error", (e) => gone(e.message));
    w.on("exit", (code) => gone(`exit ${code}`));
    this.worker = w;
    this.stops = stops;
    return w;
  }
}

/** Whether an ask was stopped (on the thread: the id the bridge set at its place). */
export function stopper(stops: Int32Array, id: number): () => void {
  return () => {
    if (Atomics.load(stops, id % STOP_SLOTS) === id) throw new FindStopped("stopped");
  };
}
