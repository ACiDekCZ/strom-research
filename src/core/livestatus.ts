// The bridge's /status (core/live.ts) made on a thread of its own and kept for the state of the research it was made
// for. Working it out reads the whole research — every task for the queue, what waits for the person, the places, the
// lines — half a second on a research of a thousand tasks, seconds on a busy computer: made on the bridge's thread it
// held every other answer meanwhile, and the app, asking now and then with a short patience, said the research does not
// answer (found 2026-11-04 on a research of ~470 tasks in the queue while its agent wrote). Now:
//   - made once for a state (the commit, who is at work, the tree's and this computer's settings, the day, the agents
//     here, the history's rev, strom on disk, the phone, the links) and answered from what was made while that state
//     lasts and the files it was made of beside the commits (`watch`: the sends, the sorts, the batches, the seal's key,
//     a book's folder of the inbox… — stat alone) are as they were: nothing worked out while nothing changes (found
//     2026-12-02, K063: made again at every ask of the app, every 20 s, a research of a large family tree read whole
//     each time on a quiet computer). Made again all the same after STATUS_OLD_MS (what nothing watches: at most so
//     late), waited for as a new state;
//   - made on a thread of its own (livestatus-worker.ts, one for the bridge's life, keeping what it worked out), so the
//     bridge answers everything else meanwhile; one making at a time, the asks for the same state wait for it together;
//   - an ask while the research changes waits for the new state at most STATUS_WAIT_MS, else is answered what was made
//     for the state before (never nothing: the app's patience is short) — the next ask has the new one; but never when
//     who is at work changed: the app asks once after the event `working` and believed the state before — a conversation
//     ended with /exit stayed "at work" in the app, nothing asking again (found 2026-11-06), so that ask waits for the new;
//   - the parts that weigh (what waits, the queue, the work off the lines, the lines) each with its rev: an app that
//     says parts=1 is answered the rest and the revs, and asks a part (GET /status/<part>) only when its rev changed;
//   - an ask with nothing to be answered meanwhile (the first after the start, who is at work changed, a write checked)
//     waits at most STATUS_BUSY_MS, then is answered 503 research.busy with Retry-After (StatusBusy) — the app takes it
//     as busy and asks again; the making goes on, the next ask has it. Found 2026-12-08: the first /status after the
//     start took 327 s, the app said the research does not answer (its patience: 15 s, then "stuck" after three);
//   - the thread's work is queued here, one job at a time, /status before /log (the app's periods of the Diary, each
//     seconds on a large research, asked again after its patience: they stood before /status); a /log nobody waits
//     for any more is dropped before it starts, the same /log asked twice made once;
//   - a /status not begun yet is made once, for the newest state asked: agents that write one commit after another had it
//     made for each state in turn, the ones nobody asks for any more too (1225: made without a pause for hours);
//   - while the person's write is written (`holds`) no /status is begun, at most STATUS_HOLD_MS: the write has the
//     computer, and what would be made is old once it is in;
//   - a job that took longer than STATUS_SLOW_MS says in the bridge's log what it waited for: the thread busy with what
//     (and how long), its steps and the disk's calls and the programs they made (core/timing.ts) — a lock waited for and
//     git are steps of their own; an ask answered busy says what the thread is at that moment.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { Worker } from "node:worker_threads";
import type { Env } from "./paths.ts";
import { gitEnv, unsafeGitSettings } from "./git.ts";
import { ready } from "./inside.ts";

/** The parts of /status that weigh, each with the fields of /status it carries (GET /status/<part>, feature status.parts). */
export const STATUS_PARTS = {
  waiting: ["waiting", "waitingCounts"],
  queue: ["queue", "queueMore", "queueCounts"],
  offLine: ["offLine"],
  researches: ["researches"],
  books: ["books"],
  archives: ["archives"],
  handover: ["handover"],
} as const;
export type StatusPart = keyof typeof STATUS_PARTS;

export function isStatusPart(name: string | undefined): name is StatusPart {
  return !!name && Object.hasOwn(STATUS_PARTS, name);
}

/** /status made for one state: the whole answer, the light one (parts=1) and each part with its rev. */
export interface StatusMade {
  /** The state it was made for (StatusKeeper.keyNow). */
  key: string;
  /** When it was made (ms). */
  at: number;
  full: string;
  lite: string;
  parts: Record<StatusPart, { rev: string; text: string }>;
  /** It tells the runs (spec 126: not an archive, nor a research waiting for its agent) — read at each ask, never kept. */
  runs?: boolean;
  /** The files it was made of beside the commits (stat alone: the sends, the sorts…) and their stamps before it was made. */
  watch?: string[];
  watchStamp?: string;
  /**
   * What it said that moves by itself, which no file of the research tells (the room left for originals, the last 24
   * hours, the phone's server alive, whether the links lead here): set anew at each ask (core/live.ts statusNow).
   */
  said?: { free?: number; recentAt?: string; phone?: string; links?: string };
  /**
   * What GET /archives answers, made with the sum /status says of it (spec 206): its text without a word of a signature
   * that may be given, those keys beside it (said to the person's own browser alone) — never kept on disk (storeKept).
   */
  archives?: ArchivesMade;
  /** When a time in it is over (an archive's pause): made again from then on, though no file changed (ms). */
  until?: number;
}

/** GET /archives as made with /status: the answer's text, the archives that may be signed for, when a time in it ends. */
export interface ArchivesMade {
  text: string;
  signable: string[];
  until?: number;
}

/** A file's or a folder's stamp (a folder's changes with what is put in it or taken away: strom writes whole, renamed over). */
export function stampOne(file: string): string {
  try {
    const st = fs.statSync(file);
    return `${st.mtimeMs}:${st.size}:${st.ino}`;
  } catch {
    return "-";
  }
}

/** The stamps of the files /status was made of, one line (the same paths, the same order: compared as text). */
export function stampPaths(paths: readonly string[], known?: ReadonlyMap<string, string>): string {
  return paths.map((p) => known?.get(p) ?? stampOne(p)).join("\n");
}

/** The rev of a part: what it says, in short (the same JSON, the same rev). */
function revOf(text: string): string {
  return crypto.createHash("sha256").update(text).digest("hex").slice(0, 16);
}

/** /status as worked out, made into the answers (made where it is worked out: on the thread). */
export function splitStatus(status: Record<string, unknown>, key: string, at = Date.now(), watch?: { paths: string[]; stamp: string }, archives?: ArchivesMade): StatusMade {
  const parts = {} as StatusMade["parts"];
  const lite: Record<string, unknown> = { ...status };
  const revs: Record<string, string> = {};
  for (const [name, fields] of Object.entries(STATUS_PARTS) as [StatusPart, readonly string[]][]) {
    const of: Record<string, unknown> = {};
    for (const f of fields) {
      if (status[f] !== undefined) of[f] = status[f];
      delete lite[f];
    }
    const said = JSON.stringify(of);
    const rev = revOf(said);
    revs[name] = rev;
    parts[name] = { rev, text: JSON.stringify({ part: name, rev, head: status.head, ...of }) };
  }
  const free = ((status.accepts as { media?: { free?: unknown } } | undefined)?.media?.free);
  const recentAt = (status.recent as { at?: unknown } | undefined)?.at;
  const said = {
    ...(typeof free === "number" ? { free } : {}),
    // (none worked out yet: "", so the one made at the ask is said)
    ...(typeof recentAt === "string" ? { recentAt } : typeof status.head === "string" && status.head && !status.locked ? { recentAt: "" } : {}),
    ...(status.phone !== undefined ? { phone: JSON.stringify(status.phone) } : {}),
    ...(status.links !== undefined ? { links: JSON.stringify(status.links) } : {}),
  };
  return {
    key,
    at,
    full: JSON.stringify(status),
    lite: JSON.stringify({ ...lite, parts: revs }),
    parts,
    ...(status.limits !== undefined ? { runs: true } : {}),
    ...(watch ? { watch: watch.paths, watchStamp: watch.stamp } : {}),
    ...(Object.keys(said).length ? { said } : {}),
    ...(archives ? { archives, ...(archives.until ? { until: archives.until } : {}) } : {}),
  };
}

/** The app's request to sign for an archive, as /status archives says it (core/archivesign.ts askSaid). */
export type SignSaid = { req: string; key: string; state: string; at: string; opened?: true; requeued?: number };

/**
 * The part of the archives with the request that waits (reckoned at each ask, never made with /status): a rev of the
 * part of its own, so an app that reads the parts by their revs asks for it again — archives.rev, the print of the list,
 * stays. None waits, or no archives in it: the part as it was made.
 */
export function withSign(made: StatusMade, sign: SignSaid | undefined): { rev: string; text: string } {
  const part = made.parts.archives;
  if (!sign) return part;
  const o = JSON.parse(part.text) as Record<string, unknown>;
  if (!o.archives) return part;
  const archives = { ...(o.archives as object), sign };
  const rev = revOf(JSON.stringify({ archives }));
  return { rev, text: JSON.stringify({ ...o, rev, archives }) };
}

/**
 * The part of handing over with the files being made (core/handjobs.ts), reckoned at each ask as the archives' request
 * is: none at work nor just ended, or no handing over here — the part as it was made.
 */
export function withJobs(made: StatusMade, jobs: readonly object[]): { rev: string; text: string } {
  const part = made.parts.handover;
  if (!jobs.length) return part;
  const o = JSON.parse(part.text) as Record<string, unknown>;
  if (!o.handover) return part;
  const handover = { ...(o.handover as object), jobs };
  const rev = revOf(JSON.stringify({ handover }));
  return { rev, text: JSON.stringify({ ...o, rev, handover }) };
}

/** The items that wait with how the agent's look at a result stands, on each task handed over it is of; undefined: none is of any. */
export function reviewedItems(items: unknown, reviews: ReadonlyMap<string, object>): object[] | undefined {
  if (!reviews.size || !Array.isArray(items)) return undefined;
  let any = false;
  const out = (items as { handed?: { handover?: string } }[]).map((w) => {
    const review = w.handed?.handover === undefined ? undefined : reviews.get(w.handed.handover);
    if (!review) return w;
    any = true;
    return { ...w, handed: { ...w.handed, review } };
  });
  return any ? out : undefined;
}

/** The part of what waits with those looks (core/handleft.ts handedReviews), reckoned at each ask as the files being made are. */
export function withReviews(made: StatusMade, reviews: ReadonlyMap<string, object>): { rev: string; text: string } {
  const part = made.parts.waiting;
  if (!reviews.size) return part;
  const o = JSON.parse(part.text) as Record<string, unknown>;
  const waiting = reviewedItems(o.waiting, reviews);
  if (!waiting) return part;
  const rev = revOf(`${part.rev}${JSON.stringify([...reviews])}`);
  return { rev, text: JSON.stringify({ ...o, rev, waiting }) };
}

/** What the thread is asked: /status for the app of that version, for the state key. */
export interface StatusJob {
  id: number;
  version: string | undefined;
  key: string;
  /** What the bridge's thread knows of the history's rev (core/live.ts historyRevKnown). */
  known?: { at: number; head: string; rev: string };
}
/**
 * Or /log at a commit: git asked about the commits the thread does not know yet, and each as the app reads it — what
 * depends on the research now (names, tasks, directions; every session read): a second on a large research.
 */
export interface LogJob {
  id: number;
  log: string;
  /** /log of a period (?since=&until=, feature log.since): the commits of it alone, at most LOG_MAX, cut when more. */
  period?: LogPeriod;
}
/** A period of /log: ISO moments, both ends in it. */
export interface LogPeriod {
  since?: string;
  until?: string;
}
/** What it says back (/log: its JSON text); `took`: its steps as measured (core/timing.ts timingLine). */
export type StatusDone = ({ id: number; ok: true; made: StatusMade | string } | { id: number; ok: false; message: string; stack?: string }) & { took?: string };

/** The longest line of the thread's steps kept in the shared memory (UTF-8 bytes; longer: cut). */
const STEPS_BYTES = 236;

/**
 * What the thread is at, in memory the bridge's thread reads while the thread works or waits (a lock, git: it can say
 * nothing then): the steps running now, outermost first, since when, and since when the job runs.
 */
export class ThreadSteps {
  readonly buffer: SharedArrayBuffer;
  private readonly times: Float64Array;
  private readonly length: Int32Array;
  private readonly bytes: Uint8Array;

  constructor(buffer: SharedArrayBuffer = new SharedArrayBuffer(16 + 4 + STEPS_BYTES)) {
    this.buffer = buffer;
    this.times = new Float64Array(buffer, 0, 2);
    this.length = new Int32Array(buffer, 16, 1);
    this.bytes = new Uint8Array(buffer, 20, STEPS_BYTES);
  }

  /** A job begun (its steps from now on). */
  job(): void {
    this.times[1] = Date.now();
    this.steps([]);
  }

  /** The steps running now (the thread's). */
  steps(steps: readonly string[]): void {
    const text = new TextEncoder().encode(steps.join(" › "));
    const n = Math.min(text.length, STEPS_BYTES);
    this.bytes.set(text.subarray(0, n));
    this.times[0] = Date.now();
    Atomics.store(this.length, 0, n);
  }

  /** What the thread is at now (read on the bridge's thread): its steps, for how long, how long the job runs. */
  read(now = Date.now()): { steps: string; forMs: number; jobMs: number } {
    const n = Atomics.load(this.length, 0);
    // a character cut at the end of the bytes is dropped
    const steps = new TextDecoder().decode(this.bytes.slice(0, n)).replace(/\uFFFD+$/u, "");
    return { steps, forMs: Math.max(0, now - this.times[0]!), jobMs: Math.max(0, now - this.times[1]!) };
  }
}

/** Where the thread's code is: next to this file, the same kind (the sources run as .ts, the package as .js). */
const WORKER = new URL(`./livestatus-worker${path.extname(fileURLToPath(import.meta.url))}`, import.meta.url);

/**
 * How old what was made may be answered while its state and its files are as they were: what /status says beside them
 * that nothing watches (a Codex's hooks confirmed, the terms strom keeps of an archive) is at most that late. Older: made
 * again, waited for as a new state (STROM_LIVE_STATUS_OLD_MS of the tests).
 */
export const STATUS_OLD_MS = 60 * 60_000;
/** How long an ask waits for the new state when what was made is of another state (then: what was made). */
export const STATUS_WAIT_MS = 1_500;
/**
 * How long an ask waits when nothing made can be answered meanwhile (the first, who is at work changed, a write
 * checked): then 503 research.busy (StatusBusy) — well under the app's patience (15 s, strom-beta bridge-ask.ts
 * BRIDGE_ANSWER_MS), so it is told busy, never left to say the research does not answer (STROM_LIVE_STATUS_BUSY_MS).
 * 13 s, not less: an app that takes 503 as a research not running (3.37.0 drops the state it had) is told busy only
 * where it would have given up anyway — a /status that took 10–13 s on a large research is answered as before.
 */
export const STATUS_BUSY_MS = 13_000;
/** In how many seconds the app is to ask again when told busy (Retry-After). */
export const STATUS_RETRY_S = 5;
/** A job of the thread that took longer (from asked to made): the bridge's log says what it waited for (STROM_LIVE_STATUS_SLOW_MS). */
export const STATUS_SLOW_MS = 15_000;

/**
 * How long at most a /status waits, not begun, for the person's write to be in (KeeperOpts.holds): well under
 * STATUS_BUSY_MS, so that a long write leaves the time to make it (STROM_LIVE_STATUS_HOLD_MS).
 */
export const STATUS_HOLD_MS = 4_000;
/** How often it is looked whether the write is in. */
const HOLD_LOOK_MS = 100;

/** /status not made in time (STATUS_BUSY_MS): answered 503 research.busy with Retry-After, the making goes on. */
export class StatusBusy extends Error {
  readonly retry: number;
  constructor(retry = STATUS_RETRY_S) {
    super("the research's state is being worked out: ask again in a while");
    this.retry = retry;
  }
}

export interface KeeperOpts {
  root: string;
  env: Env;
  /** The state now, besides the commit and who is at work (the settings' files, the day): cheap, read at each ask. */
  stateNow: () => string;
  /**
   * Who is at work now (.strom/workers), as text: part of the state, read at each ask. An ask after it changed waits for
   * the new state, never answered the one before (the app would show a conversation that ended).
   */
  atWork?: () => string;
  /** Whether the person's write is being written now: no /status begun meanwhile, at most STATUS_HOLD_MS. */
  holds?: () => boolean;
  /** /status worked out here, when no thread can be had (the same answer, on the bridge's thread). */
  inline: (version: string | undefined, key: string) => StatusMade;
  /** /log at a commit worked out here (no thread): its JSON text. */
  logHere?: (head: string, period?: LogPeriod) => string;
  /** Something to be written into the bridge's log. */
  note: (text: string) => void;
  /** What the bridge's thread found that the thread would find again later (the history's rev): told with each ask. */
  known?: () => StatusJob["known"];
  git?: string;
  /** The commit now, as the bridge follows it (core/headwatch.ts: git only once its files changed); else git asked. */
  head?: () => Promise<string>;
  /**
   * Where what was made last is kept for the next bridge (.strom/live-status.json, the bridge's own file as live.json:
   * written in a research a newer strom keeps untouched too), and what it must have been made by (this strom, this
   * research's folder): a bridge started again answers its first ask with it at once while the research is exactly as
   * it was (K071); none: not kept.
   */
  kept?: { file: string; stamp: string; more?: { give: () => unknown; take: (stored: unknown) => void } };
}

/** How long /status took to be made, for the bridge's log (K063: the next report has numbers without asking). */
export interface MadeTimes {
  count: number;
  lastMs?: number;
  maxMs?: number;
}

/** The commit the research is at: asked of git without holding the bridge (another process). */
function headAsync(root: string, git: string): Promise<string> {
  return new Promise((resolve) => {
    if (unsafeGitSettings(root)) return resolve("");
    execFile(git, ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8", env: gitEnv(), windowsHide: true, timeout: 10_000 }, (err, out) => resolve(err ? "" : String(out).trim()));
  });
}

/** Seconds as the bridge's log says them. */
export function secs(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}

/** One job of the thread, queued here (one at a time on the thread, /status first). */
interface ThreadJob {
  kind: "status" | "log";
  /** How the bridge's log names it (/status for app 3.37.0, /log of a period). */
  what: string;
  /** What is posted to the thread (made when it is sent: what the bridge knows then). */
  message: (id: number) => StatusJob | LogJob;
  /** The same /log asked again while queued: one job for them all. */
  same?: string;
  /** A /status: the app's version and the state it is made for — a newer one while it is queued. */
  status?: { version: string | undefined; key: string };
  /** Whether those who asked are gone (a /log nobody waits for: dropped before it starts); none: never gone. */
  gone?: (() => boolean)[];
  queued: number;
  /** What the thread worked on while it waited (for the log of a slow one). */
  behind: ThreadJob["what"][];
  promise: Promise<unknown>;
  resolve: (v: any) => void;
  reject: (e: Error) => void;
}

/** A part of the state written into its key on a line of its own. */
function oneLine(text: string): string {
  return text.replace(/[\r\n]+/g, " ");
}

/** Who is at work in a state's key (keyNow: its second line). */
function atWorkOf(key: string): string {
  return key.split("\n")[1] ?? "";
}

/** How many versions of the app what was made is kept on disk for (the newest). */
const KEPT_VERSIONS = 3;

/** /status of one bridge: made on a thread, kept for its state, answered at once while that state lasts. */
export class StatusKeeper {
  private readonly o: KeeperOpts;
  private worker: Worker | undefined;
  private broken = false;
  private seq = 0;
  /** The jobs waiting for the thread, and the one it works on. */
  private readonly queue: ThreadJob[] = [];
  private running: (ThreadJob & { id: number; sent: number }) | undefined;
  /** What the thread is at (shared with it). */
  private readonly steps = new ThreadSteps();
  /** The makings an ask was answered busy for, said once in the log. */
  private readonly saidBusy = new WeakSet<Promise<StatusMade>>();
  /** What was made last, for each version of the app. */
  private readonly made = new Map<string, StatusMade>();
  /** What is being made, for each version and state. */
  private readonly making = new Map<string, Promise<StatusMade>>();
  /** Made again at the next ask whatever the state says (a write of the app's, written by the bridge). */
  private stale = false;
  /** The next ask waits for the new state (forget with wait) — until one is made after it. */
  private mustWait = false;
  private waitRound = 0;
  private times: MadeTimes = { count: 0 };
  /** A look whether the person's write is in (held). */
  private holding: ReturnType<typeof setTimeout> | undefined;
  ended = false;

  /**
   * What the bridge before this one made last (KeeperOpts.kept), taken at the first ask for its version while the
   * research is exactly as it was then: a bridge started again was answered busy (503) twice and 34.6 s later on a long
   * research, its thread reading the whole research again to say what the one before had said (K071).
   */
  private readonly before = new WeakSet<StatusMade>();
  private storing = false;
  private storeAgain = false;

  constructor(o: KeeperOpts) {
    this.o = o;
    this.loadKept();
  }

  /** What the bridge before this one kept on disk, made by this strom for this research: what was made last. */
  private loadKept(): void {
    const k = this.o.kept;
    if (!k) return;
    let stored: { stamp?: unknown; made?: Record<string, StatusMade>; more?: unknown };
    try {
      stored = JSON.parse(fs.readFileSync(k.file, "utf8")) as typeof stored;
    } catch {
      return; // none yet, or not whole: made as for a first bridge
    }
    if (stored.stamp !== k.stamp || !stored.made || typeof stored.made !== "object") return;
    // what the bridge keeps beside (the last 24 hours): its own to check
    if (k.more && "more" in stored) k.more.take((stored as { more?: unknown }).more);
    for (const [v, m] of Object.entries(stored.made)) {
      if (!m || typeof m.key !== "string" || typeof m.at !== "number" || typeof m.full !== "string" || typeof m.lite !== "string" || !m.parts || typeof m.parts !== "object") continue;
      this.made.set(v, m);
      this.before.add(m);
    }
  }

  /** What the bridge keeps beside changed (KeeperOpts.kept.more): written again with what was made last. */
  keepAgain(): void {
    if (this.made.size) this.storeKept();
  }

  /** What was made last kept on disk for the next bridge (written whole; one write at a time, the last one wins). */
  private storeKept(): void {
    const k = this.o.kept;
    if (!k || this.ended) return;
    if (this.storing) {
      this.storeAgain = true;
      return;
    }
    this.storing = true;
    const made = Object.fromEntries([...this.made].sort((a, b) => b[1].at - a[1].at).slice(0, KEPT_VERSIONS).map(([v, { archives: _a, ...m }]) => [v, m]));
    const part = `${k.file}.${process.pid}.part`;
    void fs.promises
      .mkdir(path.dirname(k.file), { recursive: true })
      .then(() => ready(part))
      .then(() => fs.promises.writeFile(part, JSON.stringify({ stamp: k.stamp, made, ...(k.more ? { more: k.more.give() ?? null } : {}) })))
      .then(() => fs.promises.rename(part, k.file))
      .catch(() => fs.promises.rm(part, { force: true }).catch(() => undefined))
      .finally(() => {
        this.storing = false;
        if (!this.storeAgain) return;
        this.storeAgain = false;
        this.storeKept();
      });
  }

  /** The state of the research now: its commit, who is at work and what changes beside it (one line each). */
  async keyNow(): Promise<string> {
    const h = await (this.o.head ? this.o.head() : headAsync(this.o.root, this.o.git ?? "git"));
    return `${h}\n${oneLine(this.o.atWork?.() ?? "")}\n${this.o.stateNow()}`;
  }

  /**
   * What changed beside the state (the app wrote through the bridge): made again at the next ask. wait: a write the app
   * checks at once in /status (the whole book's switch, its tasks set right — spec 105 U7): what was being made before
   * it is not taken, and the next ask waits for the new state, never answered what was made before.
   */
  forget(wait = false): void {
    this.stale = true;
    if (!wait) return;
    this.making.clear();
    this.mustWait = true;
    this.waitRound++;
  }

  /** How many times /status was made since the last ask of it, how long the last and the longest took (and from now on anew). */
  takeTimes(): MadeTimes {
    const t = this.times;
    this.times = { count: 0 };
    return t;
  }

  /**
   * /status for the app of that version: what was made for the state now while the files it was made of are as they
   * were (and it is younger than STATUS_OLD_MS), else made now — waited for at most STATUS_WAIT_MS when something was
   * made before, else at most STATUS_BUSY_MS (then StatusBusy: 503, the making goes on). patient: waited for whatever
   * it takes (the events' hello, nothing to say meanwhile).
   */
  async get(version: string | undefined, opts: { patient?: boolean } = {}): Promise<StatusMade> {
    const asked = Date.now();
    const v = version ?? "";
    const key = await this.keyNow();
    let had = this.made.get(v);
    const oldMs = Number(this.o.env.STROM_LIVE_STATUS_OLD_MS ?? STATUS_OLD_MS);
    if (had && this.before.has(had)) {
      // what the bridge before this one made: taken as this one's own while it is of the state now exactly (the same
      // commit, who is at work and settings, its files as they were, younger than STATUS_OLD_MS); else as if none were
      // made — never an older state said for the one now
      this.before.delete(had);
      if (had.key !== key || Date.now() - had.at > oldMs || (had.until && Date.now() >= had.until) || (had.watch && stampPaths(had.watch) !== had.watchStamp)) {
        this.made.delete(v);
        had = undefined;
      }
    }
    const age = had ? Date.now() - had.at : Infinity;
    if (had && had.key === key && !this.stale && age <= oldMs && !(had.until && Date.now() >= had.until) && (!had.watch || stampPaths(had.watch) === had.watchStamp)) return had;
    this.stale = false;
    const fresh = this.make(version, key);
    if (this.mustWait) {
      // waited for until one is made (an ask told busy meanwhile leaves the next one waiting too)
      const round = this.waitRound;
      const over = () => {
        if (this.waitRound === round) this.mustWait = false;
      };
      fresh.then(over, over);
      return opts.patient ? fresh : this.bounded(fresh, version, asked, "a write checked");
    }
    // who is at work changed (a conversation began or ended): the state before would say what is no more
    if (!had || atWorkOf(had.key) !== atWorkOf(key)) return opts.patient ? fresh : this.bounded(fresh, version, asked, had ? "who is at work changed" : "the first since the start");
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<StatusMade>((resolve) => {
      timer = setTimeout(() => resolve(had), Number(this.o.env.STROM_LIVE_STATUS_WAIT_MS ?? STATUS_WAIT_MS));
    });
    try {
      return await Promise.race([fresh, late]);
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * The making waited for at most STATUS_BUSY_MS from the ask (else StatusBusy; nothing made before can stand for it):
   * the log says once for each making what the thread was at.
   */
  private bounded(fresh: Promise<StatusMade>, version: string | undefined, asked: number, why: string): Promise<StatusMade> {
    const ms = Math.max(0, Number(this.o.env.STROM_LIVE_STATUS_BUSY_MS ?? STATUS_BUSY_MS) - (Date.now() - asked));
    return new Promise<StatusMade>((resolve, reject) => {
      const timer = setTimeout(() => {
        if (!this.saidBusy.has(fresh)) {
          this.saidBusy.add(fresh);
          this.o.note(`/status${version ? ` for app ${version}` : ""} (${why}) not made in ${secs(Date.now() - asked)}: answered busy (503, again in ${STATUS_RETRY_S} s), still made — ${this.threadNow()}`);
        }
        reject(new StatusBusy());
      }, ms);
      fresh.then(
        (m) => {
          clearTimeout(timer);
          resolve(m);
        },
        (e) => {
          clearTimeout(timer);
          reject(e);
        },
      );
    });
  }

  /** What the thread is at now and what waits for it, for the bridge's log. */
  private threadNow(): string {
    const r = this.running;
    if (!r) return this.queue.length ? `${this.queue.length} waiting for the thread` : "the thread idle";
    const at = this.steps.read();
    const doing = `the thread on ${r.what} for ${secs(Date.now() - r.sent)}${at.steps ? `, at ${at.steps} for ${secs(at.forMs)}` : ""}`;
    // in the order they go: /status first
    const then = [...this.queue.filter((j) => j.kind === "status"), ...this.queue.filter((j) => j.kind !== "status")];
    return then.length ? `${doing}; then: ${summary(then)}` : doing;
  }

  /** Made before the app asks (a new commit heard): ready when it asks. */
  warm(version: string | undefined): void {
    if (this.ended) return;
    this.keyNow()
      .then((key) => (this.made.get(version ?? "")?.key === key ? undefined : this.make(version, key)))
      .catch(() => undefined);
  }

  /** /status made for the state now before the bridge answers (it takes over from another): waited for at most ms. */
  ready(version: string | undefined, ms: number): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    return Promise.race([
      this.get(version).then(() => undefined, () => undefined),
      new Promise<void>((resolve) => (timer = setTimeout(resolve, ms))),
    ]).finally(() => clearTimeout(timer));
  }

  /** The thread ended with the bridge. */
  end(): void {
    this.ended = true;
    clearTimeout(this.holding);
    const w = this.worker;
    this.worker = undefined;
    if (w) void w.terminate();
  }

  private make(version: string | undefined, key: string): Promise<StatusMade> {
    const v = version ?? "";
    const id = `${v}\n${key}`;
    const had = this.making.get(id);
    if (had) return had;
    const started = Date.now();
    const p = this.onThread(version, key)
      .catch((e: Error) => {
        // the bridge ends (its thread ended under the making): nothing worked out any more
        if (this.ended) throw e;
        // a thread that fails: worked out here, as before threads (the answer matters more than the bridge's time)
        this.o.note(`/status not made on its thread (${e.message}): made on the bridge's`);
        return this.o.inline(version, key);
      })
      .then((m) => {
        const ms = Date.now() - started;
        this.times = { count: this.times.count + 1, lastMs: ms, maxMs: Math.max(this.times.maxMs ?? 0, ms) };
        const before = this.made.get(v);
        if (!before || before.at <= m.at) {
          this.made.set(v, m);
          this.storeKept();
        }
        return m;
      })
      .finally(() => this.making.delete(id));
    this.making.set(id, p);
    return p;
  }

  /**
   * /log at a commit (its JSON text): on the thread, in turn after /status; here when it cannot be. gone: whether the
   * one who asked left (nobody waits for it any more: undefined, never worked out).
   */
  log(head: string, period?: LogPeriod, gone?: () => boolean): Promise<string | undefined> {
    const here = () => this.o.logHere!(head, period);
    const failed = (e: Error) => {
      // the bridge ends (its thread ended under the making): nothing worked out any more — two git logs of a large
      // research held the end for seconds, for nobody (found 2026-12-24)
      if (this.ended) throw e;
      return here();
    };
    if (this.broken || this.o.env.STROM_LIVE_STATUS_THREAD === "0") return Promise.resolve().then(here);
    const same = `${head}\n${period?.since ?? ""}\n${period?.until ?? ""}`;
    const queued = this.queue.find((j) => j.same === same);
    if (queued) {
      if (queued.gone) {
        if (gone) queued.gone.push(gone);
        else delete queued.gone;
      }
      return (queued.promise as Promise<string | undefined>).catch(failed);
    }
    return this.enqueue<string | undefined>({ kind: "log", what: period ? "/log of a period" : "/log", same, ...(gone ? { gone: [gone] } : {}), message: (id) => ({ id, log: head, ...(period ? { period } : {}) }) }).catch(failed);
  }

  private onThread(version: string | undefined, key: string): Promise<StatusMade> {
    if (this.broken || this.o.env.STROM_LIVE_STATUS_THREAD === "0") return Promise.resolve(this.o.inline(version, key));
    // one for that version not begun yet: made for the state now (it reads the research once it begins) — whoever asked
    // for the state before is answered the newer one
    const queued = this.queue.find((j) => j.status && j.status.version === version);
    if (queued) {
      queued.status!.key = key;
      return queued.promise as Promise<StatusMade>;
    }
    const status = { version, key };
    return this.enqueue<StatusMade>({ kind: "status", what: `/status${version ? ` for app ${version}` : ""}`, status, message: (id) => ({ id, version, key: status.key, known: this.o.known?.() }) });
  }

  /** A job for the thread, queued: sent when the thread is free, /status before /log. */
  private enqueue<T>(o: Pick<ThreadJob, "kind" | "what" | "message" | "same" | "status" | "gone">): Promise<T> {
    let resolve!: (v: T) => void;
    let reject!: (e: Error) => void;
    const promise = new Promise<T>((ok, no) => {
      resolve = ok;
      reject = no;
    });
    this.queue.push({ ...o, queued: Date.now(), behind: [], promise, resolve, reject });
    this.pump();
    return promise;
  }

  /** The next job sent to the thread when it is free: /status first; a /log nobody waits for dropped. */
  private pump(): void {
    while (!this.running && this.queue.length && !this.ended) {
      let first = this.queue.findIndex((j) => j.kind === "status");
      // one that waits for the person's write lets a /log go before it
      if (first >= 0 && this.held(this.queue[first]!)) {
        first = this.queue.findIndex((j) => j.kind !== "status");
        if (first < 0) return;
      }
      const [job] = this.queue.splice(first >= 0 ? first : 0, 1);
      if (!job) return;
      if (job.gone?.length && job.gone.every((g) => g())) {
        job.resolve(undefined);
        continue;
      }
      let w: Worker;
      try {
        w = this.thread();
      } catch (e) {
        job.reject(e as Error);
        continue;
      }
      const id = ++this.seq;
      this.running = { ...job, id, sent: Date.now() };
      w.postMessage(job.message(id));
    }
  }

  /** Whether the /status waits for the person's write to be in (looked at again in a moment), at most STATUS_HOLD_MS. */
  private held(job: ThreadJob): boolean {
    if (!this.o.holds?.() || Date.now() - job.queued >= Number(this.o.env.STROM_LIVE_STATUS_HOLD_MS ?? STATUS_HOLD_MS)) return false;
    this.holding ??= setTimeout(() => {
      this.holding = undefined;
      this.pump();
    }, HOLD_LOOK_MS);
    this.holding.unref?.();
    return true;
  }

  /** The thread's answer to the job it works on; the next one sent. */
  private done(done: StatusDone): void {
    const r = this.running;
    if (!r || r.id !== done.id) return;
    this.running = undefined;
    for (const j of this.queue) j.behind.push(r.what);
    const now = Date.now();
    const slow = Number(this.o.env.STROM_LIVE_STATUS_SLOW_MS ?? STATUS_SLOW_MS);
    if (now - r.queued > slow) {
      const waited = r.sent - r.queued;
      const behind = r.behind.length ? ` (on ${summary(r.behind.map((what) => ({ what })))})` : "";
      this.o.note(`${r.what} took ${secs(now - r.queued)}: ${waited >= 1000 ? `waited ${secs(waited)} for the thread${behind}, ` : ""}made in ${secs(now - r.sent)}${done.took ? ` (${done.took})` : ""}`);
    }
    if (done.ok) r.resolve(done.made);
    else r.reject(Object.assign(new Error(done.message), done.stack ? { stack: done.stack } : {}));
    this.pump();
  }

  private thread(): Worker {
    if (this.worker) return this.worker;
    const env = Object.fromEntries(Object.entries(this.o.env).filter((e): e is [string, string] => typeof e[1] === "string"));
    const w = new Worker(WORKER, { workerData: { root: this.o.root, env, steps: this.steps.buffer }, env });
    // nothing to wait for once the bridge ends
    w.unref();
    w.on("message", (done: StatusDone) => this.done(done));
    const gone = (why: string) => {
      if (this.worker === w) this.worker = undefined;
      // a thread that cannot start or dies: the next ones made here (once said)
      if (!this.ended && !this.broken) {
        this.broken = true;
        this.o.note(`the thread of /status ended (${why}): /status made on the bridge's thread`);
      }
      const left = [...(this.running ? [this.running] : []), ...this.queue.splice(0)];
      this.running = undefined;
      for (const job of left) job.reject(new Error(why));
    };
    w.on("error", (e) => gone(e.message));
    w.on("exit", (code) => gone(`exit ${code}`));
    this.worker = w;
    return w;
  }
}

/** The jobs of the thread in short, for the bridge's log: "/log of a period ×3, /status for app 3.37.0". */
function summary(jobs: readonly Pick<ThreadJob, "what">[]): string {
  const count = new Map<string, number>();
  for (const j of jobs) count.set(j.what, (count.get(j.what) ?? 0) + 1);
  return [...count].map(([what, n]) => (n > 1 ? `${what} ×${n}` : what)).join(", ");
}
