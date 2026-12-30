// What the end of a session of strom run leaves to a thread of its own, beside the next task: the tree for the Strom app
// (output/tree-strom.ged, with the entries' images — a hundred megabytes and more on a long research) and .strom kept in
// order. Both held the next task up for tens of seconds. The standard GEDCOM and the commit stay with the session's end.
//
// The file for the app is at most one task behind while the run goes on: the thread of one session's end is waited for
// before the next one's begins, and before the run ends (stopped too). Owed since before the commit
// (.strom/ged-owed.json) until it is written: what a killed run left is made by the next one's start.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { readJsonIfExists, writeJson } from "../core/json.ts";
import type { UnreadableImage } from "../core/excerpt.ts";
import { acquireLock } from "../core/lock.ts";
import { RECORD_TYPES, type RecordType } from "../core/model.ts";
import type { Env } from "../core/paths.ts";
import { autoTidy, LIMITS } from "../core/tidy.ts";
import { Tree, VERSION } from "../core/tree.ts";
import { AFTER_SESSION_MS, gedFile, unreadableLines, writeTreeGed } from "./output.ts";

export interface AfterJob {
  root: string;
  env: Env;
  /** Write the tree for the app, for this version of it (undefined: not known), said to be of this commit. */
  app?: { version?: string | undefined; head?: string | undefined };
  /** Keep .strom in order (its summary of the reading made already). */
  tidy: boolean;
}

/** What each part took (ms). */
export interface AfterDone {
  app?: number;
  tidy?: number;
  /** The images the tree for the app is without, as they cannot be read. */
  unreadable?: UnreadableImage[];
}

const owedFile = (root: string) => path.join(root, ".strom", "ged-owed.json");

function owedId(root: string): string | undefined {
  try {
    const said = readJsonIfExists<{ id?: unknown } | null>(owedFile(root));
    if (said === undefined) return undefined;
    return typeof said?.id === "string" ? said.id : "";
  } catch {
    return ""; // cut short: owed all the same
  }
}

/** The file for the app is owed from now on (said before the commit it is to follow). */
export function oweAppGed(root: string): void {
  try {
    writeJson(owedFile(root), { id: crypto.randomBytes(8).toString("hex"), at: new Date().toISOString() });
  } catch {
    // a note is no reason to stop a run: the thread writes the file all the same
  }
}

/** Whether a run ended (killed) before it wrote the file for the app. */
export function appGedOwed(root: string): boolean {
  return owedId(root) !== undefined;
}

/** The records' folders as they are: every write puts a file in place of another there, so any of them changes a stamp. */
function stampOf(tree: Tree): string {
  return (Object.keys(RECORD_TYPES) as RecordType[])
    .map((t) => {
      try {
        const st = fs.statSync(path.join(tree.dataDir, RECORD_TYPES[t].dir), { bigint: true });
        return `${st.ino}:${st.mtimeNs}`;
      } catch {
        return "-";
      }
    })
    .join(" ");
}

/** How many times at most the records are read again as something wrote meanwhile (the last reading is taken then). */
const READ_TRIES = 4;

/** The research read whole in one go — not record by record while the images are cut and the next task writes. */
function readWhole(root: string, env: Env): Tree {
  for (let i = 1; ; i++) {
    const tree = Tree.open(root, env);
    const before = stampOf(tree);
    for (const t of Object.keys(RECORD_TYPES) as RecordType[]) tree.list(t);
    if (i === READ_TRIES || stampOf(tree) === before) return tree;
  }
}

/** The halves of the file a killed strom left beside it (core/json.ts writeFileAtomic): gone, unless its process lives. */
function dropHalves(file: string): void {
  const dir = path.dirname(file);
  let names: string[] = [];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return;
  }
  for (const n of names) {
    if (!n.startsWith(`.${path.basename(file)}.`)) continue;
    const pid = Number(/^\.(\d+)\.[0-9a-f]{8}\.tmp$/.exec(n.slice(path.basename(file).length + 1))?.[1]);
    if (!pid) continue;
    try {
      process.kill(pid, 0);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ESRCH") fs.rmSync(path.join(dir, n), { force: true });
    }
  }
}

function writeApp(job: AfterJob, app: NonNullable<AfterJob["app"]>): UnreadableImage[] {
  // one at a time: of two runs of the research the later one reads the later state
  const release = acquireLock(path.join(job.root, ".strom", "ged-app.lock"), { owner: "the tree for the Strom app", waitMs: 120_000, maxAgeMs: 60 * 60_000, machine: true });
  try {
    const owed = owedId(job.root);
    const tree = readWhole(job.root, job.env);
    dropHalves(gedFile(tree, "strom"));
    const ged = writeTreeGed(tree, { for: "strom", stromVersion: app.version, budgetMs: AFTER_SESSION_MS, ...(app.head ? { head: app.head } : {}) });
    // owed again meanwhile (another run's session ended): it stays, that one's thread writes it
    if (owed !== undefined && owedId(job.root) === owed) fs.rmSync(owedFile(job.root), { force: true });
    return ged.images?.unreadable ?? [];
  } finally {
    release();
  }
}

/** The job done here: on its thread (afterrun-worker.ts), or on the run's own where no thread works. */
export function doAfter(job: AfterJob): AfterDone {
  const done: AfterDone = {};
  const timed = (what: "app" | "tidy", f: () => void) => {
    const t = performance.now();
    f();
    done[what] = performance.now() - t;
  };
  try {
    if (job.app) timed("app", () => {
      const unreadable = writeApp(job, job.app!);
      if (unreadable.length) done.unreadable = unreadable;
    });
  } finally {
    // opened afresh: sessions begun since are not taken for gone
    if (job.tidy) timed("tidy", () => autoTidy(Tree.open(job.root, job.env), LIMITS.shrink, true));
  }
  return done;
}

/** The thread's side of a run: one job at a time, each waited for before the next one and before the run's end. */
export class AfterRun {
  private at: Promise<void> = Promise.resolve();
  /** The job a thread could not do: done here, by the next that waits. */
  private undone: { job: AfterJob; said: (line: string) => void } | undefined;
  private threads = true;
  /**
   * Why the tree for the app is not as the research is (a full disk, a folder that cannot be written): the run says it
   * at its end, as an error. Written after all by a later session's end: nothing to say.
   */
  failed: unknown;
  /** The images the last tree for the app written is without, as they cannot be read: the run says them at its end. */
  unreadable: UnreadableImage[] = [];

  /** Begin a job, the one before done (settled). `said`: told how it went, once it is over. */
  async begin(job: AfterJob, said: (line: string) => void): Promise<void> {
    await this.settled();
    if (!job.app && !job.tidy) return;
    const from = performance.now();
    const ok = (d: AfterDone) => said(`beside the next task: ${secs(performance.now() - from)}${(["app", "tidy"] as const).filter((k) => d[k] !== undefined).map((k) => ` · ${k === "app" ? "gedcom for the app" : k} ${secs(d[k]!)}`).join("")}`);
    if (!this.threads) {
      this.undone = { job, said };
      return this.settled();
    }
    this.at = new Promise((resolve) => {
      let over = false;
      const end = (d?: AfterDone, why?: string) => {
        if (over) return;
        over = true;
        if (d) {
          if (job.app) this.wrote(d, said);
          ok(d);
        } else {
          said(`its thread did not do what follows a session (${why ?? "?"}): done by the run itself`);
          this.threads = false;
          this.undone = { job, said };
        }
        resolve();
      };
      try {
        const env = Object.fromEntries(Object.entries(job.env).filter((e): e is [string, string] => typeof e[1] === "string"));
        // (a test, the sources only: a thread that does not start)
        const name = env.STROM_TEST_NO_AFTER_THREAD && import.meta.url.endsWith(".ts") ? "none" : "afterrun-worker";
        const w = new Worker(new URL(`./${name}${path.extname(fileURLToPath(import.meta.url))}`, import.meta.url), { workerData: { job: { ...job, env }, version: VERSION }, env, argv: process.argv.slice(2) });
        w.once("message", (m: { done?: AfterDone; why?: string }) => {
          end(m.done, m.why);
          void w.terminate();
        });
        w.once("error", (e) => end(undefined, e instanceof Error ? e.message : String(e)));
        w.once("exit", (code) => end(undefined, `it ended, exit ${code}`));
      } catch (e) {
        end(undefined, (e as Error).message);
      }
    });
  }

  /** The tree for the app is written: what it is without, for the session's log and the run's end. */
  private wrote(done: AfterDone, said: (line: string) => void): void {
    this.failed = undefined;
    this.unreadable = done.unreadable ?? [];
    if (this.unreadable.length) said(unreadableLines(this.unreadable)!);
  }

  /** Until what was begun is done; what its thread could not do is done now. Never fails itself: `failed` says it. */
  async settled(): Promise<void> {
    await this.at;
    const left = this.undone;
    this.undone = undefined;
    if (!left) return;
    const { app, ...rest } = left.job;
    try {
      if (app) {
        this.wrote(doAfter({ ...rest, app, tidy: false }), left.said);
      }
    } catch (e) {
      // the file for the app stays owed (oweAppGed): the next run's start makes it
      this.failed = e;
      left.said(`the tree for the app not written: ${(e as Error).message}`);
    }
    try {
      doAfter(rest);
    } catch {
      // order is never a reason to fail
    }
  }
}

const secs = (ms: number) => `${(ms / 1000).toFixed(2)} s`;
