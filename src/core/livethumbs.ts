// The small previews of the photos of the tree for the Strom app (GET <token>/image/<sha>?thumb=<px>, POST
// <token>/images {"thumb": px}; spec 160): made by core/thumbs.ts, kept where every preview is (.strom/thumbs), but on
// threads of the bridge — a phone asks for thousands of them at once, and a strom of its own for each (as
// /media/<sha>?thumb= has) takes longer to start than its preview to make. At most THREADS at a time, the bridge
// answers meanwhile; what the app shows now (one asked alone) goes before what it loads beforehand (several at once).
// Never an error: a photo no preview can be made of here (no converter, a file that cannot be read, a thread that does
// not start), or one no larger than the preview, is given as it is.

import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import type { Env } from "./paths.ts";

/** One preview to make: the photo's file, its hash, the longer side. */
export interface ThumbJob {
  file: string;
  sha: string;
  px: number;
}
/** What the thread did: the preview is made; else the photo itself is given (why: only when it should have one). */
export interface ThumbDone {
  made: boolean;
  why?: string;
}

/** How many previews are made at once: two, one where the computer has few processors. */
export const THREADS = Math.max(1, Math.min(2, os.availableParallelism() - 1));
/** One preview taking longer than this is given up (a converter of the system that hangs). */
const JOB_MS = 90_000;
/** The threads end when nothing was asked for so long. */
const IDLE_MS = 15_000;
/** So many photos without a preview are remembered (not tried again at every ask). */
const NONE_KEPT = 20_000;
/** So many of them are said in the bridge's log one by one (thousands of WebPs where no converter is would fill it). */
const NONE_SAID = 20;

const SLOW = "it took too long";

const WORKER = new URL(`./livethumbs-worker${path.extname(fileURLToPath(import.meta.url))}`, import.meta.url);

interface Waiting extends ThumbJob {
  key: string;
  askers: { gone: () => boolean; done: (made: boolean) => void }[];
}
interface Thread {
  worker: Worker;
  job?: Waiting;
  timer?: NodeJS.Timeout;
}

export class LiveThumbs {
  private readonly o: { root: string; env: Env; note: (line: string) => void };
  private readonly threads = new Set<Thread>();
  /** What the app shows now, and what it loads beforehand. */
  private readonly first: Waiting[] = [];
  private readonly rest: Waiting[] = [];
  private readonly asked = new Map<string, Waiting>();
  private readonly none = new Set<string>();
  private said = 0;
  private idle: NodeJS.Timeout | undefined;
  /** A thread answered once: one that ends later takes only its photo with it. */
  private works = false;
  private broken = false;
  private ended = false;

  constructor(o: { root: string; env: Env; note: (line: string) => void }) {
    this.o = o;
  }

  /**
   * The preview of a photo made: true once it is kept (core/thumbs.ts cachedThumb), false when the photo itself is to be
   * given. `now`: what the app shows, before what it loads beforehand. `gone`: nobody waits for it any more (looked at
   * before it is begun: not made).
   */
  ask(job: ThumbJob, o: { now?: boolean; gone?: () => boolean } = {}): Promise<boolean> {
    const key = `${job.sha}-${job.px}`;
    if (this.broken || this.ended || this.none.has(key)) return Promise.resolve(false);
    return new Promise((resolve) => {
      const asker = { gone: o.gone ?? (() => false), done: resolve };
      const had = this.asked.get(key);
      if (had) {
        had.askers.push(asker);
        const at = o.now ? this.rest.indexOf(had) : -1;
        if (at >= 0) this.first.push(...this.rest.splice(at, 1));
      } else {
        const w: Waiting = { file: job.file, sha: job.sha, px: job.px, key, askers: [asker] };
        this.asked.set(key, w);
        (o.now ? this.first : this.rest).push(w);
      }
      this.next();
    });
  }

  /** How many wait or are being made. */
  get waiting(): number {
    return this.asked.size;
  }

  end(): void {
    this.ended = true;
    this.release();
  }

  private next(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = undefined;
    while (!this.broken && !this.ended) {
      const thread = [...this.threads].find((t) => !t.job) ?? (this.threads.size < THREADS && (this.first.length || this.rest.length) ? this.start() : undefined);
      if (!thread) break;
      const w = this.first.shift() ?? this.rest.shift();
      if (!w) break;
      if (w.askers.every((a) => a.gone())) {
        this.settle(w, false);
        continue;
      }
      thread.job = w;
      thread.timer = setTimeout(() => this.gone(thread, SLOW), JOB_MS);
      thread.timer.unref();
      thread.worker.postMessage({ file: w.file, sha: w.sha, px: w.px } satisfies ThumbJob);
    }
    if (!this.asked.size && this.threads.size) {
      this.idle = setTimeout(() => this.release(), IDLE_MS);
      this.idle.unref();
    }
  }

  private settle(w: Waiting, made: boolean): void {
    this.asked.delete(w.key);
    for (const a of w.askers) a.done(made);
  }

  private start(): Thread | undefined {
    const env = Object.fromEntries(Object.entries(this.o.env).filter((e): e is [string, string] => typeof e[1] === "string"));
    let worker: Worker;
    try {
      // (a test, the sources only: a thread that does not start)
      const at = env.STROM_TEST_NO_THUMB_THREAD && import.meta.url.endsWith(".ts") ? new URL("./none.ts", import.meta.url) : WORKER;
      worker = new Worker(at, { workerData: { root: this.o.root, env }, env });
    } catch (e) {
      this.fail((e as Error).message);
      return undefined;
    }
    worker.unref();
    const thread: Thread = { worker };
    this.threads.add(thread);
    worker.on("message", (done: ThumbDone) => {
      this.works = true;
      const w = thread.job;
      if (!w || !this.threads.has(thread)) return;
      clearTimeout(thread.timer);
      thread.job = undefined;
      if (!done.made) this.without(w, done.why);
      this.settle(w, done.made);
      this.next();
    });
    worker.on("error", (e) => this.gone(thread, e.message));
    worker.on("exit", (code) => this.gone(thread, `exit ${code}`));
    return thread;
  }

  /** A photo given as it is from now on (until the bridge starts again). */
  private without(w: Waiting, why?: string): void {
    if (this.none.size >= NONE_KEPT) this.none.clear();
    this.none.add(w.key);
    if (!why || ++this.said > NONE_SAID) return;
    this.o.note(`no preview of the image ${w.sha.slice(0, 12)}…, given whole: ${why}${this.said === NONE_SAID ? " (further ones are not said)" : ""}`);
  }

  /** A thread ended under its photo: that one is given as it is, the others go on — unless no thread ever answers here. */
  private gone(thread: Thread, why: string): void {
    if (!this.threads.delete(thread)) return; // let go: nothing waits for it
    clearTimeout(thread.timer);
    void thread.worker.terminate();
    if (!this.works && why !== SLOW) return this.fail(why, thread.job);
    if (thread.job) {
      this.without(thread.job, why);
      this.settle(thread.job, false);
    }
    this.next();
  }

  /** No thread starts here: every photo given as it is (once said). */
  private fail(why: string, running?: Waiting): void {
    if (!this.broken && !this.ended) this.o.note(`the threads of the previews do not start (${why}): the photos given whole`);
    this.broken = true;
    if (running) this.settle(running, false);
    this.release();
  }

  private release(): void {
    if (this.idle) clearTimeout(this.idle);
    this.idle = undefined;
    for (const t of [...this.threads]) {
      this.threads.delete(t);
      clearTimeout(t.timer);
      void t.worker.terminate();
      if (t.job) this.settle(t.job, false);
    }
    for (const w of [...this.first.splice(0), ...this.rest.splice(0)]) this.settle(w, false);
  }
}
