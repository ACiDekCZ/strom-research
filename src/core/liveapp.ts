// When the Strom app was last heard from by a research's bridge (K083): a window of a browser opened is no connection —
// the browser may keep the page from this computer (its permission), open it in another profile, or never load it. The
// bridge notes here what it heard itself, in .strom/live-app.json: its own start, the first and the last request of the
// app with the bridge's address, the last whole /status (what a window of the app asks first when it begins to follow),
// and how many requests came with an address that no longer works. Never the address, its secret or an IP address: the
// note goes, in short, into strom error's report. Read by strom app, strom live and strom error; nothing else.

import fs from "node:fs";
import path from "node:path";
import type { BrowserKind } from "./chromium.ts";
import { writeInto } from "./inside.ts";

export const LIVE_APP_NOTE = "live-app.json";

/** What a User-Agent tells apart: Chrome, Brave, Vivaldi and Chromium say the same of themselves. */
export type BrowserFamily = "chromium" | "edge" | "opera" | "firefox" | "safari";

/** What one bridge heard of the app. */
interface Heard {
  /** The bridge's start (live.json's). */
  started: string;
  /** The first and the last request of the Strom app with the bridge's address; none: it never came. */
  first?: string;
  last?: string;
  /** Requests with an address that no longer works (an older secret), and the last of them. */
  refused?: number;
  refusedLast?: string;
}

export interface AppHeard extends Heard {
  pid: number;
  /** The last whole /status (never a poll): a window of the app that begins to follow, or finds the bridge again. */
  begun?: string;
  browser?: BrowserFamily;
  version?: string;
  /** The event streams of the app open now. */
  open?: number;
  /** The address is that of a bridge before, which the app may know: its windows come back by themselves. */
  kept?: true;
  /** The bridge before this one. */
  before?: Heard;
}

const fileOf = (root: string) => path.join(root, ".strom", LIVE_APP_NOTE);

/** The note as it lies, whatever bridge it is of (strom error; the bridge at its start). */
export function appHeardNote(root: string): AppHeard | undefined {
  try {
    const j = JSON.parse(fs.readFileSync(fileOf(root), "utf8")) as AppHeard;
    return j && typeof j === "object" && typeof j.started === "string" ? j : undefined;
  } catch {
    return undefined;
  }
}

/** What the running bridge heard of the app — nothing when the note is not its own (a bridge of an older strom writes none). */
export function appHeard(root: string, live: { pid: number; started: string }): AppHeard | undefined {
  const j = appHeardNote(root);
  return j && j.pid === live.pid && j.started === live.started ? j : undefined;
}

/** The browser a User-Agent says, told apart only as far as it can be. */
export function browserFamily(userAgent: string | undefined): BrowserFamily | undefined {
  const ua = userAgent ?? "";
  if (/\bEdg(?:e|A|iOS)?\//.test(ua)) return "edge";
  if (/\bOPR\//.test(ua)) return "opera";
  if (/\bFirefox\//.test(ua)) return "firefox";
  if (/\bChrom(?:e|ium)\//.test(ua)) return "chromium";
  if (/\bSafari\//.test(ua)) return "safari";
  return undefined;
}

/** The family of a browser strom opens. */
export function familyOf(kind: BrowserKind | undefined): BrowserFamily | undefined {
  if (kind === undefined || kind === "mobile") return undefined;
  return kind === "edge" || kind === "opera" || kind === "firefox" || kind === "safari" ? kind : "chromium";
}

/** How often the note is written again for requests that only go on. */
const WRITE_MS = 30_000;

/** The bridge's own keeping of the note. */
export class AppListener {
  private readonly root: string;
  private readonly say: (text: string) => void;
  private note: AppHeard | undefined;
  private written = 0;
  /** Refused ones counted and not written yet: written at the next tick. */
  private counted = false;

  constructor(root: string, say: (text: string) => void) {
    this.root = root;
    this.say = say;
  }

  /** The bridge listens: its note begins, that of the bridge before kept in short (`kept`: at that one's address). */
  begin(live: { pid: number; started: string }, o: { kept: boolean; foreign: boolean }): void {
    const was = o.foreign ? undefined : appHeardNote(this.root);
    // with no note of the bridge before (an older strom's) the app may know its address: never said otherwise
    const known = o.kept && (!was || was.first !== undefined || was.kept === true);
    this.note = {
      pid: live.pid,
      started: live.started,
      ...(known ? { kept: true as const } : {}),
      ...(was ? { before: { started: was.started, ...(was.first ? { first: was.first } : {}), ...(was.last ? { last: was.last } : {}), ...(was.refused ? { refused: was.refused, refusedLast: was.refusedLast } : {}) } } : {}),
    };
    this.write(true);
  }

  /** A request of the app with the bridge's address; `begins`: a whole /status. */
  heard(o: { begins: boolean; userAgent?: string; version?: string }): void {
    const n = this.note;
    if (!n) return;
    const at = new Date().toISOString();
    const first = !n.first;
    n.first ??= at;
    n.last = at;
    if (o.begins) {
      n.begun = at;
      n.browser = browserFamily(o.userAgent);
    }
    if (o.version) n.version = o.version.slice(0, 40);
    if (first) this.say(`the Strom app connected${n.version ? ` (${n.version})` : ""}`);
    if (first || o.begins || Date.now() - this.written >= WRITE_MS) this.write();
  }

  /** A request with an address that no longer works (never which: the first one said in the log, the others counted). */
  refusedOne(): void {
    const n = this.note;
    if (!n) return;
    const first = !n.refused;
    n.refused = (n.refused ?? 0) + 1;
    n.refusedLast = new Date().toISOString();
    if (first) this.say("a request came with an old address of the bridge: answered with nothing (a window of the Strom app opened before — strom app opens the research there again)");
    if (first) this.write();
    else this.counted = true;
  }

  /** Now and then: the app is there while a stream of it is open; the refused ones counted since written down. */
  tick(open: number): void {
    if (open && Date.now() - this.written >= WRITE_MS) this.streams(open);
    else if (this.counted) this.write();
  }

  /** The app's event streams open now: one opened, closed, or still open. */
  streams(open: number): void {
    const n = this.note;
    if (!n) return;
    n.last = new Date().toISOString();
    n.first ??= n.last;
    if (open) n.open = open;
    else delete n.open;
    this.write();
  }

  /** The bridge's address changed while it runs (it got out): no window of the app knows the new one. */
  newAddress(): void {
    if (!this.note) return;
    delete this.note.kept;
    delete this.note.open;
    this.write();
  }

  /** What was only counted written down (the bridge ends). */
  end(): void {
    if (this.note) {
      delete this.note.open;
      this.write();
    }
  }

  private write(begins = false): void {
    this.written = Date.now();
    this.counted = false;
    try {
      const file = fileOf(this.root);
      // the bridge that took over from this one has its own there already
      const there = begins ? undefined : appHeardNote(this.root);
      if (there && there.pid !== process.pid) return;
      writeInto(`${file}.${process.pid}`, JSON.stringify(this.note, null, 2));
      fs.renameSync(`${file}.${process.pid}`, file);
    } catch {
      // its research gone, or not to be written: the bridge goes on without the note
    }
  }
}

/** How long strom app waits for the app at a person's terminal (STROM_APP_WAIT_MS; 0: not at all). */
export function appWaitMs(env: Record<string, string | undefined>): number {
  const n = Number(env.STROM_APP_WAIT_MS ?? 15_000);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 15_000) : 15_000;
}

/**
 * What came of a window just opened:
 * connected — a window of the app in that browser began to follow after it was opened, and nothing else explains it;
 * unclear — one did, but an older window coming back would look the same;
 * none — none did (`last`: the app was heard from at that time, by another window);
 * unasked — not waited for, or the bridge keeps no note.
 */
export interface Connection {
  state: "connected" | "unclear" | "none" | "unasked";
  last?: string;
}

/** An older window without a stream asks for the whole /status again and again, this often at most. */
const PROBES_MS = 30_000;
/** A bridge started again at its address: its windows find it again within this time. */
const RETURNS_MS = 60_000;

/**
 * Waits until the app begins to follow after `since` (the browser was opened then), at most `waitMs`. `was`: what the
 * bridge had heard just before.
 */
export async function awaitApp(root: string, live: { pid: number; started: string }, o: { since: number; was: AppHeard | undefined; browser?: BrowserFamily; waitMs: number }): Promise<Connection> {
  if (!o.waitMs || !o.was) return { state: "unasked" };
  const { since, was } = o;
  // an older window that would come by itself just now: of a bridge started again at the address it knows, or one
  // that asks without a stream
  const older = (was.kept === true && since - Date.parse(was.started) < RETURNS_MS) || (was.begun !== undefined && !was.open && since - Date.parse(was.begun) < PROBES_MS);
  let now: AppHeard | undefined = was;
  for (const end = Date.now() + o.waitMs; ; ) {
    now = appHeard(root, live) ?? now;
    if (now?.begun && Date.parse(now.begun) >= since && now.browser !== undefined && (!o.browser || now.browser === o.browser)) return { state: older ? "unclear" : "connected", last: now.last };
    if (Date.now() >= end) break;
    await new Promise((r) => setTimeout(r, 150));
  }
  // something began to follow, in a browser that is not the one opened (or says nothing of itself)
  if (now?.begun && Date.parse(now.begun) >= since) return { state: "unclear", last: now.last };
  return { state: "none", ...(now?.last ? { last: now.last } : {}) };
}
