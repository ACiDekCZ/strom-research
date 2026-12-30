// Order in .strom: what strom keeps beside a research for itself — logs of the agents' sessions, views of scans,
// excerpts, work folders of downloads, the Strom app's sends kept to look at — grows with every session and every
// send (found 2026-10-04: 8.4 GB in a tree whose research is 60 MB). What is a cache or a log is kept within limits;
// what a person or an agent made (data/, .git, inputs/, notes/, output/, the shared images) is never touched, nor a
// send taken back that the app may still send again (/again) or the research must recognize (takenBack).
//
// What strom makes again by itself goes in every tree, asked or not, after each session and once a day by the bridge
// (2026-10-27: 8 GB of views in a tree whose person once said no): views of scans (their record only shortened),
// work folders of downloads cut short, pictures converted for reading, previews for the app, the briefs of closed
// sessions — and a closed session's log is made smaller (its images left out, compressed: its text whole), never
// removed. Everything else (a log removed, measurements, the record of the gates, excerpts, the app's sends, pointers)
// goes only on the person's yes: `strom tidy` shows what would go (what, how much, why); from then on (and in a tree
// made by a strom that tidies) all of it is kept in order by itself, logged in .strom/tidy.log. A tree with nothing to
// tidy is kept in order from the first look. Said no and grown far beyond its research since: asked once more (menu).
//
// Every path is checked before it goes: inside the tree's .strom, in a folder of its kind, of its kind of name,
// never a symbolic link — anything else stays.

import { compactSoon } from "./history.ts";
import { ImageCut } from "./logimages.ts";
import { acquireLock, sleepSync } from "./lock.ts";
import { StringDecoder } from "node:string_decoder";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import type { Session } from "./model.ts";
import type { Tree } from "./tree.ts";
import { liveWorkers } from "./workers.ts";
import { writeJson } from "./json.ts";
import { RUN_ENDS_KEPT } from "./runstate.ts";
import { lookForLeft } from "./deletions.ts";
import { notLookedThrough, receivedAll, resent, SYNC_INBOX } from "./sync.ts";
import { refreshRollup } from "./readstats.ts";
import { selfTune } from "./tune.ts";
import { listSorts, shownSort, SORT_FINAL } from "./sort.ts";
import { configDir, type Env } from "./paths.ts";
import { Settings } from "./config.ts";
import { isAppVersion } from "./stromapp.ts";
import { compareVersions } from "./update.ts";
import { devicesOn } from "./devices.ts";
import { deviceAppFiles, deviceAppRoot, deviceAppState } from "./deviceapp.ts";
import { DEVICE_VIA_ID } from "./devicevia.ts";
import { appendInto, openInto, writeInto } from "./inside.ts";

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const MB = 1024 * 1024;

/** The limits (each kind's): how long, how many, how much. */
export const LIMITS = {
  logs: { days: 30, count: 50, bytes: 300 * MB },
  views: { days: 14, bytes: 500 * MB, journal: 10 * MB },
  /**
   * While somebody is at work (runs one after another never leave a quiet moment: 17.4 GB of views in a research, found
   * 2026-12-25): the views kept up to `bytes`, the longest unused going first; and never a view or a picture converted
   * for reading used within `unused` — an agent may have it open. Of 3 397 sessions measured one was longer than 3 h
   * (99 % under 51 min); a view used again renews its time (core/views.ts), one gone is made again.
   */
  atWork: { unused: 3 * HOUR, bytes: 2 * 1024 * MB },
  /**
   * The excerpts for the Strom app (core/excerpt.ts): one used within `days` never goes, whatever they take — an export
   * uses them all, and those tidied away it would only make again (25. 12.: a large research's file needs 353 MB of
   * them, each at the quality asked for and at the lower one that fits); the others beyond `bytes`, the longest unused first.
   */
  excerpts: { days: 14, bytes: 1024 * MB },
  fetch: { days: 1 },
  /** HEIC photos and PDF pages converted to JPEG for reading (core/readable.ts): made again when needed. */
  converted: { days: 30, bytes: 500 * MB },
  /** Small previews of the material for the Strom app (core/thumbs.ts): made again when asked. */
  thumbs: { days: 60, bytes: 200 * MB },
  /** The sorts of the material that ended (core/sort.ts): what the person took of one is the research's already. Beyond
   * a month, so what the app's sorts cost this month (/status spend.sorts) stays whole. */
  sorts: { days: 60 },
  kept: { written: 5, days: 7, undoneDays: 30, refused: 5 },
  /** The measurements (core/metrics.ts): each journal and the use of the sessions together — never a summary. */
  metrics: { days: 90, bytes: 20 * MB },
  /** The record of the gates asked by runs (.strom/gate.log, core/gate.ts): its old lines go, its newest part stays. */
  gate: { days: 90, bytes: 2 * MB },
  /**
   * The logs made smaller in one tidy by itself (after a session, by the bridge once a day — neither may stand for
   * minutes): about 1 GB of them, or 20 s, whichever comes first; the rest next time. Measured 2026-10-27: ~700 MB/s on
   * a recent Mac, so 1 GB is a second or two there and still about 20 s on a slow laptop's disk (50 MB/s). The newest
   * first: they stay longest (the oldest are the first a person's yes removes) and the summary reads the last 30 days.
   * A log already begun is finished. The person's strom tidy: everything at once.
   * And what one tidy by itself removes: as much as goes in `removeMs` (30 000 views take 2–3 s on a recent Mac; a slow
   * disk, or one watched by an antivirus, many times that), the rest next time.
   */
  shrink: { bytes: 1024 * MB, ms: 20_000, removeMs: 5_000 },
} as const;

/** The record of the gates' answers (core/gate.ts GATE_LOG), directly in .strom. */
const GATE_LOG = "gate.log";

/** So much to free is worth saying (status, the menu, the orientation). */
export const TIDY_SAID = 100 * MB;

/** A closed log bigger than this is made smaller (its images out, compressed). */
const SHRINK_FROM = 64 * 1024;

/** A file (or a work folder) only touched this long ago is left: something may still write it. */
const QUIET_MS = 10 * 60_000;

/** The tidy by itself ends within minutes (its budgets, the summary of the reading): a lock held longer is a dead one's. */
const TIDY_LOCK_MAX_MS = 3 * HOUR;

export type TidyKind = "logs" | "briefs" | "views" | "excerpts" | "fetch" | "converted" | "thumbs" | "sorts" | "kept" | "inbox" | "pointers" | "metrics" | "gate";

export interface TidyItem {
  kind: TidyKind;
  /** Relative to the tree. */
  path: string;
  bytes: number;
  /** remove: goes; shrink: a log kept without the images in it, compressed. */
  do: "remove" | "shrink";
  why: string;
  /** Its time when the plan was made (a view, a converted picture): used since, it stays. */
  mtime?: number;
}

/** What one tidy by itself may take (LIMITS.shrink): logs made smaller, and the time spent removing. */
export interface TidyBudget {
  bytes: number;
  ms: number;
  removeMs?: number;
}

export interface TidyPlan {
  items: TidyItem[];
  /** .strom as it is now, and the research itself (data/, .git, inputs/). */
  size: { strom: number; research: number };
  /** What would go (a log shrunk: about nine tenths of it). */
  frees: number;
  /** What is kept beside it and never tidied: quarantined files of strom check (a person's to decide). */
  quarantine: number;
}

/** Whether this tree is kept in order by itself (`.strom/tidy.json`): after the first strom tidy, or made so. */
export function tidyOn(root: string): boolean {
  try {
    return (JSON.parse(fs.readFileSync(path.join(root, ".strom", "tidy.json"), "utf8")) as { auto?: unknown }).auto === true;
  } catch {
    return false;
  }
}

/**
 * The first tidy of an old tree offered to the person once (the menu): asked already, whatever the answer — the menu
 * and the settings go on saying what can be freed.
 */
export function tidyAsked(root: string): boolean {
  try {
    return typeof (JSON.parse(fs.readFileSync(path.join(root, ".strom", "tidy.json"), "utf8")) as { asked?: unknown }).asked === "string";
  } catch {
    return false;
  }
}

/** When the person was asked (again: the second time), kept so neither question is ever repeated. */
export function setTidyAsked(root: string, again = false): void {
  if (tidyOn(root)) return;
  const file = path.join(root, ".strom", "tidy.json");
  const now = new Date().toISOString();
  let asked = now;
  try {
    const was = (JSON.parse(fs.readFileSync(file, "utf8")) as { asked?: unknown }).asked;
    if (typeof was === "string") asked = was;
  } catch {
    // never asked
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeInto(file, JSON.stringify({ auto: false, asked, ...(again ? { askedAgain: now } : {}) }) + "\n");
}

/**
 * When .strom has grown too big beside its research to stay silent after a no: 20 times the research, at least 1 GB
 * (a small research's few hundred MB of logs are no reason to ask again), at most 5 GB (a big one's 20 times would be
 * tens of GB on a laptop's disk).
 */
export const ASK_AGAIN = { times: 20, least: 1024 * MB, most: 5 * 1024 * MB } as const;

/**
 * The person said no (or was asked and did not answer) and .strom has grown beyond ASK_AGAIN since: asked once more
 * (the menu) — once, never again after (tidy.json "askedAgain").
 */
export function tidyAskAgain(root: string, plan: Pick<TidyPlan, "size">): boolean {
  let j: { auto?: unknown; asked?: unknown; askedAgain?: unknown };
  try {
    j = JSON.parse(fs.readFileSync(path.join(root, ".strom", "tidy.json"), "utf8")) as typeof j;
  } catch {
    return false;
  }
  if (j.auto === true || typeof j.asked !== "string" || j.askedAgain !== undefined) return false;
  const limit = Math.min(ASK_AGAIN.most, Math.max(ASK_AGAIN.least, ASK_AGAIN.times * plan.size.research));
  return plan.size.strom > limit;
}

/** The menu says what can go once in so long; sooner only when so much more can go since, and half as much again. */
export const SAY_AGAIN = { days: 7, least: 500 * MB, times: 1.5 } as const;

const saidFile = (root: string) => path.join(root, ".strom", "tidy-said.json");

/** Whether the menu is to say what can go: not within the week since it did, unless much more can go now. */
export function tidyToSay(root: string, frees: number, at = Date.now()): boolean {
  let said: { at?: unknown; frees?: unknown };
  try {
    said = JSON.parse(fs.readFileSync(saidFile(root), "utf8")) as typeof said;
  } catch {
    return true;
  }
  const since = at - Date.parse(String(said?.at));
  // (a time to come: the computer's clock was set back)
  if (!(since >= 0 && since < SAY_AGAIN.days * DAY) || typeof said.frees !== "number") return true;
  return frees >= said.frees + SAY_AGAIN.least && frees >= said.frees * SAY_AGAIN.times;
}

/** The person was told in the menu how much can go (or offered to free it). */
export function setTidySaid(root: string, frees: number, at = Date.now()): void {
  try {
    writeJson(saidFile(root), { at: new Date(at).toISOString(), frees });
  } catch {
    // nowhere to write it: said again at the next opening
  }
}

export function setTidyOn(root: string): void {
  const file = path.join(root, ".strom", "tidy.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  writeInto(file, JSON.stringify({ auto: true, since: new Date().toISOString() }) + "\n");
}

interface Entry {
  rel: string;
  abs: string;
  bytes: number;
  mtime: number;
  dir: boolean;
}

/** A file or folder of .strom/<kind>, only when it truly is one there: no link, nothing outside. */
function entries(root: string, sub: string, dirs = false): Entry[] {
  const base = path.join(root, ".strom", sub);
  let st: fs.Stats;
  try {
    st = fs.lstatSync(base);
  } catch {
    return [];
  }
  if (!st.isDirectory()) return [];
  const real = fs.realpathSync(path.join(root, ".strom"));
  if (path.relative(real, fs.realpathSync(base)).startsWith("..")) return [];
  const out: Entry[] = [];
  for (const name of fs.readdirSync(base)) {
    const abs = path.join(base, name);
    let s: fs.Stats;
    try {
      s = fs.lstatSync(abs);
    } catch {
      continue;
    }
    if (s.isSymbolicLink()) continue;
    if (dirs ? !s.isDirectory() : !s.isFile()) continue;
    out.push({ rel: path.join(".strom", sub, name), abs, bytes: dirs ? sizeOf(abs) : s.size, mtime: s.mtimeMs, dir: dirs });
  }
  return out;
}

/** A folder's size, links not followed. */
export function sizeOf(p: string): number {
  let s: fs.Stats;
  try {
    s = fs.lstatSync(p);
  } catch {
    return 0;
  }
  if (s.isSymbolicLink()) return 0;
  if (!s.isDirectory()) return s.size;
  let n = 0;
  for (const e of fs.readdirSync(p)) n += sizeOf(path.join(p, e));
  return n;
}

/** What would be tidied in this tree now (nothing is touched). */
export function tidyPlan(tree: Tree, at = Date.now()): TidyPlan {
  const root = tree.root;
  const items: TidyItem[] = [];
  const quiet = (e: Entry) => at - e.mtime > QUIET_MS;
  const open = new Set(tree.list<Session>("session").filter((s) => s.state === "open").map((s) => s.id));
  const atWork = liveWorkers(root).length > 0 || open.size > 0;

  // the logs of the agents' sessions and readers: the newest kept (a closed session's shrunk), the rest go
  const logs = entries(root, "runs").filter((e) => /\.(log|log\.gz|prompt\.md)$/.test(e.rel));
  const sessionOf = (e: Entry) => /^(N\d+)\./.exec(path.basename(e.rel))?.[1];
  const running = (e: Entry) => !quiet(e) || (sessionOf(e) !== undefined && open.has(sessionOf(e)!));
  const done = logs.filter((e) => !running(e)).sort((a, b) => b.mtime - a.mtime);
  let kept = 0;
  let keptBytes = 0;
  const goneSessions = new Set<string>();
  for (const e of done) {
    const old = at - e.mtime > LIMITS.logs.days * DAY;
    const plain = e.rel.endsWith(".log");
    const after = plain ? Math.round(e.bytes / 10) : e.bytes;
    if (old || kept >= LIMITS.logs.count || keptBytes + after > LIMITS.logs.bytes) {
      items.push({ kind: "logs", path: e.rel, bytes: e.bytes, do: "remove", why: old ? `older than ${LIMITS.logs.days} days` : `beyond the newest ${LIMITS.logs.count} logs (${LIMITS.logs.bytes / MB} MB)` });
      const s = sessionOf(e);
      if (s) goneSessions.add(s);
      continue;
    }
    if (!e.rel.endsWith(".prompt.md")) kept++;
    keptBytes += after;
    if (plain && e.bytes > SHRINK_FROM) items.push({ kind: "logs", path: e.rel, bytes: e.bytes, do: "shrink", why: "a closed session's log: the images in it left out, compressed" });
  }
  // the commands refused in a session, kept for strom error (K031): with their session's log, or as old
  for (const e of entries(root, "runs").filter((x) => x.rel.endsWith(".denied.json"))) {
    const s = sessionOf(e);
    if (running(e)) continue;
    if ((s && goneSessions.has(s)) || at - e.mtime > LIMITS.logs.days * DAY) items.push({ kind: "logs", path: e.rel, bytes: e.bytes, do: "remove", why: "a closed session's refused commands, with its log" });
  }
  // the ends of runs (core/runstate.ts recordRunEnd): the newest RUN_ENDS_KEPT always, the others once old
  const ends = entries(root, "runs").filter((x) => x.rel.endsWith(".end.json")).sort((a, b) => b.mtime - a.mtime);
  for (const e of ends.slice(RUN_ENDS_KEPT))
    if (at - e.mtime > LIMITS.logs.days * DAY) items.push({ kind: "logs", path: e.rel, bytes: e.bytes, do: "remove", why: `a run's end older than ${LIMITS.logs.days} days (the newest ${RUN_ENDS_KEPT} kept)` });
  // the briefs: with their session's log, or as old
  for (const e of entries(root, "briefs").filter((x) => x.rel.endsWith(".md"))) {
    const s = /^(N\d+)\.md$/.exec(path.basename(e.rel))?.[1];
    if (s && open.has(s)) continue;
    if ((s && goneSessions.has(s)) || at - e.mtime > LIMITS.logs.days * DAY) items.push({ kind: "briefs", path: e.rel, bytes: e.bytes, do: "remove", why: "a closed session's brief" });
  }

  // views of the scans: made again whenever needed — while somebody is at work only those unused for hours (an agent may
  // have one open), and only beyond a larger limit
  const inUse = (e: Entry) => atWork && at - e.mtime <= LIMITS.atWork.unused;
  {
    const views = entries(root, "views").filter((e) => /\.(jpe?g|png)$/i.test(e.rel)).sort((a, b) => b.mtime - a.mtime);
    const limit = atWork ? LIMITS.atWork.bytes : LIMITS.views.bytes;
    const go: TidyItem[] = [];
    let bytes = 0;
    for (const e of views) {
      const old = !atWork && at - e.mtime > LIMITS.views.days * DAY;
      if (!inUse(e) && (old || bytes + e.bytes > limit)) go.push({ kind: "views", path: e.rel, bytes: e.bytes, do: "remove", why: old ? `a view not looked at for ${LIMITS.views.days} days (made again when needed)` : `beyond ${limit / MB} MB of views`, mtime: e.mtime });
      else bytes += e.bytes;
    }
    // the longest unused first: a tidy cut short by its time leaves the newer ones
    items.push(...go.reverse());
  }
  // what the agents at work append to: beyond its size shortened while they are too (shortenJournal loses no line written
  // meanwhile; runs one after another never leave a quiet moment), by its age only while nobody is
  {
    const journal = entries(root, "views").find((e) => path.basename(e.rel) === "views.jsonl");
    if (journal && journal.bytes > LIMITS.views.journal) items.push({ kind: "views", path: journal.rel, bytes: journal.bytes - LIMITS.views.journal / 2, do: "shrink", why: "the record of views looked at: its newest part kept" });

    // the measurements of the reading of scans and of the load on the archives: what is older than their days, or
    // beyond their size, goes (a journal keeps its newest lines)
    for (const e of entries(root, "metrics").filter((x) => /\.jsonl$/.test(x.rel))) {
      const first = firstAt(e.abs);
      const cutoff = at - LIMITS.metrics.days * DAY;
      const old = !atWork && first < cutoff;
      // how much of it is old: by the time its lines span (nothing read but its first line)
      const oldBytes = old && e.mtime > first ? Math.round((e.bytes * Math.min(1, (cutoff - first) / (e.mtime - first))) || 0) : old ? e.bytes : 0;
      if (e.bytes > LIMITS.metrics.bytes || old)
        items.push({ kind: "metrics", path: e.rel, bytes: Math.max(oldBytes, e.bytes > LIMITS.metrics.bytes ? e.bytes - LIMITS.metrics.bytes / 2 : 0), do: "shrink", why: old ? `measurements older than ${LIMITS.metrics.days} days left out` : `the measurements: their newest ${LIMITS.metrics.bytes / 2 / MB} MB kept` });
    }
    // (the use of a session goes whole: only while nobody is at work)
    const usage = (atWork ? [] : entries(root, path.join("metrics", "usage"))).filter((e) => /\.jsonl$/.test(e.rel) && quiet(e)).sort((a, b) => b.mtime - a.mtime);
    let usageBytes = 0;
    for (const e of usage) {
      const old = at - e.mtime > LIMITS.metrics.days * DAY;
      if (old || usageBytes + e.bytes > LIMITS.metrics.bytes) items.push({ kind: "metrics", path: e.rel, bytes: e.bytes, do: "remove", why: old ? `the use of a session over ${LIMITS.metrics.days} days ago` : `beyond ${LIMITS.metrics.bytes / MB} MB of the use of sessions` });
      else usageBytes += e.bytes;
    }

    // the record of the gates' answers: its lines older than its days, or beyond its size, go (a run appends to it)
    const gateLog = entries(root, "").find((e) => path.basename(e.rel) === GATE_LOG);
    if (gateLog) {
      const first = firstAt(gateLog.abs);
      const cutoff = at - LIMITS.gate.days * DAY;
      const old = !atWork && first < cutoff;
      const big = gateLog.bytes > LIMITS.gate.bytes;
      const oldBytes = old && gateLog.mtime > first ? Math.round(gateLog.bytes * Math.min(1, (cutoff - first) / (gateLog.mtime - first)) || 0) : old ? gateLog.bytes : 0;
      if (old || big) items.push({ kind: "gate", path: gateLog.rel, bytes: Math.max(oldBytes, big ? gateLog.bytes - LIMITS.gate.bytes / 2 : 0), do: "shrink", why: old ? `answers of the gate older than ${LIMITS.gate.days} days left out` : `the answers of the gate: their newest ${LIMITS.gate.bytes / 2 / MB} MB kept` });
    }
  }

  // excerpts: made again from the scans — never those the last exports used (their time is renewed: core/excerpt.ts)
  {
    const ex = entries(root, "excerpts").filter((e) => /\.(jpe?g|png)$/i.test(e.rel) && quiet(e)).sort((a, b) => b.mtime - a.mtime);
    let bytes = 0;
    for (const e of ex) {
      if (at - e.mtime > LIMITS.excerpts.days * DAY && bytes + e.bytes > LIMITS.excerpts.bytes) items.push({ kind: "excerpts", path: e.rel, bytes: e.bytes, do: "remove", why: `beyond ${LIMITS.excerpts.bytes / MB} MB of excerpts, not used for ${LIMITS.excerpts.days} days (made again when needed)`, mtime: e.mtime });
      else bytes += e.bytes;
    }
  }

  // the pictures converted for reading (a folder per document): made again when needed — while somebody is at work never
  // one used within hours (strom reads them and makes views of them: no agent opens one itself)
  {
    const conv = entries(root, "converted", true).sort((a, b) => b.mtime - a.mtime);
    let bytes = 0;
    for (const e of conv) {
      const old = at - e.mtime > LIMITS.converted.days * DAY;
      if (!inUse(e) && (old || bytes + e.bytes > LIMITS.converted.bytes)) items.push({ kind: "converted", path: e.rel, bytes: e.bytes, do: "remove", why: old ? `converted for reading, not used for ${LIMITS.converted.days} days (made again when needed)` : `beyond ${LIMITS.converted.bytes / MB} MB converted for reading`, mtime: e.mtime });
      else bytes += e.bytes;
    }
  }

  // the previews of the material for the app: made again when asked, the newest kept
  {
    const th = entries(root, "thumbs").filter((e) => /\.jpg$/i.test(e.rel) && quiet(e)).sort((a, b) => b.mtime - a.mtime);
    let bytes = 0;
    for (const e of th) {
      const old = at - e.mtime > LIMITS.thumbs.days * DAY;
      if (old || bytes + e.bytes > LIMITS.thumbs.bytes) items.push({ kind: "thumbs", path: e.rel, bytes: e.bytes, do: "remove", why: old ? `a preview not asked for ${LIMITS.thumbs.days} days (made again when asked)` : `beyond ${LIMITS.thumbs.bytes / MB} MB of previews` });
      else bytes += e.bytes;
    }
  }

  // the sorts of the material that ended long ago: each one's state, its cancel mark and its readers' reports — never
  // one queued or at work (a mark or reports whose sort is gone: by their own age)
  {
    const sorts = new Map(listSorts(root).map((x) => [x.id, shownSort(x)]));
    for (const e of [...entries(root, "sorts"), ...entries(root, "sorts", true)]) {
      const id = /^(sort-\d{14}-[0-9a-f]{4})(?:\.json|\.cancel)?$/u.exec(path.basename(e.rel))?.[1];
      if (!id || !quiet(e)) continue;
      const sort = sorts.get(id);
      const ended = !sort ? e.mtime : SORT_FINAL.includes(sort.state) ? Date.parse(sort.since) : undefined;
      if (ended !== undefined && Number.isFinite(ended) && at - ended > LIMITS.sorts.days * DAY) items.push({ kind: "sorts", path: e.rel, bytes: e.bytes, do: "remove", why: `a sort of the material that ended over ${LIMITS.sorts.days} days ago` });
    }
  }

  // work folders of downloads left by one cut short
  for (const e of entries(root, "fetch", true)) {
    const stamp = Number(/-(\d{12,})$/.exec(path.basename(e.rel))?.[1] ?? NaN);
    const since = Number.isFinite(stamp) ? Math.max(stamp, e.mtime) : e.mtime;
    if (at - since > LIMITS.fetch.days * DAY) items.push({ kind: "fetch", path: e.rel, bytes: e.bytes, do: "remove", why: "the work folder of a download cut short" });
  }

  // the Strom app's sends kept: one taken back while it may be sent again; the last few others, to look at. Those of
  // an older strom are looked through first; none goes while that could not be kept (core/deletions.ts lookForLeft)
  if (notLookedThrough(root).length) lookForLeft(tree);
  // (a dry run keeps nothing and takes nothing away: it shows what would go)
  const looked = tree.dryRun || !notLookedThrough(root).length;
  if (looked) {
    const keptDir = path.join(SYNC_INBOX, "kept");
    const files = entries(root, path.relative(".strom", keptDir)).sort((a, b) => b.mtime - a.mtime);
    const all = receivedAll(root);
    const of = new Map(all.filter((r) => r.keptAs).map((r) => [path.basename(r.keptAs!), r]));
    let written = 0;
    let refused = 0;
    // the last send of each tree of the app the research wrote: what its next copy may stand on (_STROM_SINCE)
    const bases = new Set<string>();
    const seenTrees = new Set<string>();
    for (const r of [...all].sort((a, b) => Date.parse(b.decided ?? b.at) - Date.parse(a.decided ?? a.at)))
      if (r.keptAs && r.tree && (r.state === "written" || r.state === "undone") && !seenTrees.has(r.tree)) {
        seenTrees.add(r.tree);
        bases.add(path.basename(r.keptAs));
      }
    for (const e of files) {
      const name = path.basename(e.rel);
      if (bases.has(name)) continue;
      const r = of.get(name);
      if (r?.state === "undone" && !resent(all, r)) {
        if (at - Date.parse(r.decided ?? r.at) <= LIMITS.kept.undoneDays * DAY) continue;
        items.push({ kind: "kept", path: e.rel, bytes: e.bytes, do: "remove", why: `a send taken back over ${LIMITS.kept.undoneDays} days ago` });
        continue;
      }
      const isRefused = name.startsWith("refused-");
      const n = isRefused ? refused++ : written++;
      const old = at - e.mtime > LIMITS.kept.days * DAY;
      if (n >= (isRefused ? LIMITS.kept.refused : LIMITS.kept.written) || old)
        items.push({ kind: "kept", path: e.rel, bytes: e.bytes, do: "remove", why: isRefused ? "a send refused, older than the last few" : "a send written (its changes are in the research's history)" });
    }
  }

  // the inbox itself: a send no record waits on (an older strom kept every send there), notes of what came to nothing
  if (looked) {
    const waiting = new Set(receivedAll(root).filter((r) => r.state === "pending").map((r) => r.file));
    for (const e of entries(root, "sync")) {
      const name = path.basename(e.rel);
      const old = at - e.mtime > LIMITS.kept.days * DAY;
      if (!old) continue;
      if (/^strom-app-.+\.(ged|json)$/.test(name) && !waiting.has(name)) items.push({ kind: "inbox", path: e.rel, bytes: e.bytes, do: "remove", why: "a send of an older strom left in the inbox (written or thrown away then)" });
      else if (/^(nothing|adopt-failed)-\d+\.json$/.test(name)) items.push({ kind: "inbox", path: e.rel, bytes: e.bytes, do: "remove", why: "a note of a send long ago" });
    }
  }

  // which session an agent was in, left by one that ended without closing it
  for (const e of entries(root, "")) {
    const m = /^session-(.+)\.json$/.exec(path.basename(e.rel));
    if (!m || !quiet(e)) continue;
    const alive = liveWorkers(root).some((w) => w.id === m[1]);
    let id: string | undefined;
    try {
      id = (JSON.parse(fs.readFileSync(e.abs, "utf8")) as { id?: string }).id;
    } catch {
      // unreadable: nobody's
    }
    if (!alive && !(id && open.has(id))) items.push({ kind: "pointers", path: e.rel, bytes: e.bytes, do: "remove", why: "an agent's pointer to a session that ended" });
  }

  // the pointer of an agent's session in one research, left when it ended without closing it
  for (const e of entries(root, "sessions")) {
    if (!/~.+\.json$/.test(path.basename(e.rel)) || !quiet(e)) continue;
    let id: string | undefined;
    try {
      id = (JSON.parse(fs.readFileSync(e.abs, "utf8")) as { id?: string }).id;
    } catch {
      // unreadable: nobody's
    }
    if (!(id && open.has(id))) items.push({ kind: "pointers", path: e.rel, bytes: e.bytes, do: "remove", why: "an agent's pointer to a session that ended" });
  }

  const frees = items.reduce((n, i) => n + (i.do === "remove" ? i.bytes : i.kind === "logs" ? Math.round(i.bytes * 0.9) : i.bytes), 0);
  // the sizes measured only when asked for: walking the whole research (.git, data/, inputs/) is what a menu that only
  // says what can go never needs — found on Windows, a research on OneDrive: each file a call over the network
  let size: TidyPlan["size"] | undefined;
  let quarantine: number | undefined;
  return {
    items,
    get size() {
      return (size ??= { strom: sizeOf(path.join(root, ".strom")), research: ["data", ".git", "inputs", "notes", "output", "strom.json"].reduce((n, d) => n + sizeOf(path.join(root, d)), 0) });
    },
    frees,
    get quarantine() {
      return (quarantine ??= sizeOf(path.join(root, ".strom", "quarantine")));
    },
  };
}

/** When the first line of a journal was written (its "at"); unknown: now (nothing is old). */
function firstAt(file: string): number {
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const b = Buffer.alloc(512);
    const head = b.subarray(0, fs.readSync(fd, b, 0, b.length, 0)).toString("utf8");
    const t = Date.parse(/"at":"([^"]+)"/.exec(head)?.[1] ?? "");
    return Number.isFinite(t) ? t : Date.now();
  } catch {
    return Date.now();
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** A journal of measurements without its lines older than `since`, and at most its newest `keep` bytes. */
export function trimJournal(text: string, since: number, keep: number): string {
  let out = text;
  if (out.length > keep) out = out.slice(out.indexOf("\n", out.length - keep) + 1);
  const lines = out.split("\n");
  let i = 0;
  for (; i < lines.length; i++) {
    const t = Date.parse(/"at":"([^"]+)"/.exec(lines[i]!)?.[1] ?? "");
    if (!Number.isFinite(t) || t >= since) break;
  }
  return lines.slice(i).join("\n");
}

/** How long an append begun as the journal was put in its place may take to end (one short write). */
const APPEND_MS = 50;

/**
 * A journal others may be appending to made shorter (`cut`: what of its text stays, its end): written beside it, what was
 * appended meanwhile added, then put in its place in one step — a reader finds the one or the other, whole — and a line
 * that still went to the file before it (its writer had it open just then) added too: none lost. The bytes cut out.
 */
export function shortenJournal(file: string, cut: (text: string) => string, hooks: { beforeRename?: () => void; afterRename?: () => void } = {}): number {
  let fd: number | undefined = fs.openSync(file, "r");
  const tmp = `${file}.${process.pid}.tmp`;
  let pos = 0;
  /** What of the file was not read yet. */
  const rest = (): Buffer => {
    const parts: Buffer[] = [];
    for (;;) {
      const buf = Buffer.alloc(1 << 20);
      const n = fs.readSync(fd!, buf, 0, buf.length, pos);
      if (!(n > 0)) return Buffer.concat(parts);
      parts.push(buf.subarray(0, n));
      pos += n;
    }
  };
  try {
    const all = rest();
    // whole lines only: one being written now comes with the rest
    const end = all.lastIndexOf(10) + 1;
    pos = end;
    const text = all.toString("utf8", 0, end);
    const kept = cut(text);
    if (kept.length >= text.length) return 0;
    writeInto(tmp, kept);
    hooks.beforeRename?.();
    for (let more = rest(); more.length; more = rest()) appendInto(tmp, more);
    try {
      fs.renameSync(tmp, file);
    } catch (e) {
      // Windows puts no file in the place of one this process has open: closed first
      if (process.platform !== "win32") throw e;
      fs.closeSync(fd);
      fd = undefined;
      fs.renameSync(tmp, file);
    }
    hooks.afterRename?.();
    if (fd !== undefined) {
      sleepSync(APPEND_MS);
      const late = rest();
      if (late.length) appendInto(file, late);
    }
    return end - Buffer.byteLength(kept);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** What a process that ended in the middle left beside a lock or a journal of .strom: never a file's own name. */
const LEFT_ASIDE = /^(?:.+\.lock\.(?:\d+\.[a-z0-9]+\.tmp|dead\.\d+\.[a-z0-9]+)|(?:gate\.log|.+\.jsonl)\.\d+\.tmp)$/;

/**
 * The files written aside for a lock (core/lock.ts) or a shortened journal whose process was ended before it took them
 * away: gone after a day (nobody waits for a lock so long). Said nowhere: they are strom's own and hold nothing.
 */
function dropLeftAside(root: string, at = Date.now()): void {
  for (const dir of ["", "metrics", "views"])
    for (const e of entries(root, dir)) {
      if (!LEFT_ASIDE.test(path.basename(e.rel)) || at - e.mtime <= DAY) continue;
      try {
        fs.rmSync(e.abs, { force: true });
      } catch {
        // tried again next time
      }
    }
}

/** Text compressed at a time into the shrunk log: each a gzip member of its own (core/lines.ts reads them as one). */
const GZ_BLOCK = 8 * MB;

/**
 * A closed log made smaller: its images left out (core/logimages.ts), compressed — read a piece at a time, memory fixed
 * whatever its size (one was 692 MB), its text whole. Written beside it first, then put in its place (`dest`).
 */
export function shrinkLog(src: string, dest: string, o: { chunk?: number; block?: number } = {}): void {
  const chunk = o.chunk ?? 1 << 20;
  const block = o.block ?? GZ_BLOCK;
  const tmp = `${dest}.${process.pid}`;
  const inFd = fs.openSync(src, "r");
  let outFd: number | undefined;
  try {
    outFd = openInto(tmp, "w");
    const text = new StringDecoder("utf8");
    const cut = new ImageCut();
    const buf = Buffer.alloc(chunk);
    let pending: string[] = [];
    let size = 0;
    let members = 0;
    const write = () => {
      fs.writeSync(outFd!, zlib.gzipSync(pending.join("")));
      members++;
      pending = [];
      size = 0;
    };
    const put = (s: string) => {
      if (!s) return;
      pending.push(s);
      size += s.length;
      if (size >= block) write();
    };
    for (;;) {
      const n = fs.readSync(inFd, buf, 0, buf.length, null);
      if (!(n > 0)) break;
      put(cut.push(text.write(buf.subarray(0, n))));
    }
    put(cut.push(text.end()));
    put(cut.end());
    if (size || !members) write();
    fs.closeSync(outFd);
    outFd = undefined;
    fs.renameSync(tmp, dest);
  } catch (e) {
    if (outFd !== undefined) fs.closeSync(outFd);
    fs.rmSync(tmp, { force: true });
    throw e;
  } finally {
    fs.closeSync(inFd);
  }
}

/** The path checked again as it goes: in the tree's .strom, of its kind, no link. */
function safe(root: string, item: TidyItem): string | undefined {
  const dirs: Record<TidyKind, string> = { logs: "runs", briefs: "briefs", views: "views", excerpts: "excerpts", fetch: "fetch", converted: "converted", thumbs: "thumbs", sorts: "sorts", kept: path.join("sync", "kept"), inbox: "sync", pointers: "", metrics: "metrics", gate: "" };
  const abs = path.resolve(root, item.path);
  const expected = path.resolve(root, ".strom", dirs[item.kind]);
  // the measurements: a journal in .strom/metrics, the use of a session in its usage folder — nothing else
  const fits =
    item.kind === "metrics"
      ? /\.jsonl$/.test(abs) && (path.dirname(abs) === expected || (item.do === "remove" && path.dirname(abs) === path.join(expected, "usage")))
      : item.kind === "gate"
        ? item.do === "shrink" && path.basename(abs) === GATE_LOG && path.dirname(abs) === expected
        : path.dirname(abs) === expected;
  if (!fits) return undefined;
  try {
    const st = fs.lstatSync(abs);
    if (st.isSymbolicLink() || (item.kind === "sorts" ? !st.isDirectory() && !st.isFile() : item.kind === "fetch" || item.kind === "converted" ? !st.isDirectory() : !st.isFile())) return undefined;
    const strom = fs.realpathSync(path.join(root, ".strom"));
    if (path.relative(strom, fs.realpathSync(abs)).startsWith("..")) return undefined;
  } catch {
    return undefined;
  }
  return abs;
}

/** The plan carried out; what went is logged in .strom/tidy.log. What fails is left as it is. */
export function tidy(tree: Tree, plan: TidyPlan, how: "person" | "auto", budget: TidyBudget = LIMITS.shrink, summed = false): { removed: number; shrunk: number; freed: number; left: number } {
  let removed = 0;
  let shrunk = 0;
  let freed = 0;
  let shrinking = 0;
  let left = 0;
  // the measurements summed up before a journal is shortened or a log of a session goes (what older sessions left is
  // read from their logs while they are here): the figures outlive them (core/readstats.ts) — not again when the caller
  // has just done it (summed): on a large research it takes many seconds
  if (!summed && plan.items.some((i) => i.kind === "metrics" || i.kind === "logs" || (i.kind === "views" && i.do === "shrink")))
    try {
      refreshRollup(tree);
    } catch {
      // a summary is no reason to keep everything
    }
  // by itself: the logs made smaller within its budget, the newest first (the plan's order), the rest next time — its
  // time from here on: the summary above never takes it from the logs
  const started = Date.now();
  // the time spent removing alone, apart from the logs': tens of thousands of views never hold up a session's end
  const removeMs = budget.removeMs ?? LIMITS.shrink.removeMs;
  let removing = 0;
  for (const item of plan.items) {
    if (item.do === "remove" && how === "auto" && removing >= removeMs) {
      left++;
      continue;
    }
    const began = performance.now();
    const abs = safe(tree.root, item);
    if (!abs) continue;
    try {
      if (item.do === "remove") {
        // used since the plan was made: it stays
        if (item.mtime !== undefined && fs.statSync(abs).mtimeMs !== item.mtime) continue;
        let gone = abs;
        if (item.kind === "converted") {
          // out of its place in one step: never a folder with half of its pages found by a reader
          gone = path.join(path.dirname(abs), `.gone-${process.pid}-${path.basename(abs)}`);
          fs.renameSync(abs, gone);
        }
        fs.rmSync(gone, { recursive: item.kind === "fetch" || item.kind === "converted" || item.kind === "sorts", force: true });
        removed++;
        freed += item.bytes;
      } else if (item.kind === "logs") {
        const before = fs.statSync(abs).size;
        if (how === "auto" && (shrinking >= budget.bytes || Date.now() - started >= budget.ms)) {
          left++;
          continue;
        }
        shrinking += before;
        const out = `${abs}.gz`;
        shrinkLog(abs, out);
        fs.utimesSync(out, new Date(), fs.statSync(abs).mtime);
        fs.rmSync(abs, { force: true });
        shrunk++;
        freed += before - fs.statSync(out).size;
      } else if (item.kind === "views") {
        // the record of views: its newest half
        const cut = shortenJournal(abs, (text) => trimJournal(text, 0, LIMITS.views.journal / 2));
        if (cut) shrunk++;
        freed += cut;
      } else if (item.kind === "metrics" || item.kind === "gate") {
        // a journal of measurements, the record of the gates: its old lines out, its newest part kept
        const limit = LIMITS[item.kind];
        const cut = shortenJournal(abs, (text) => trimJournal(text, Date.now() - limit.days * DAY, limit.bytes / 2));
        if (cut) shrunk++;
        freed += cut;
      }
    } catch {
      // left as it is: tried again next time
    } finally {
      if (item.do === "remove") removing += performance.now() - began;
    }
  }
  if (removed || shrunk) {
    const line = `${new Date().toISOString()} ${how === "person" ? "strom tidy" : "kept in order"}: ${removed} removed, ${shrunk} shrunk, ${(freed / MB).toFixed(1)} MB freed${left ? `, ${left} left for next time` : ""}\n`;
    try {
      appendInto(path.join(tree.root, ".strom", "tidy.log"), line);
    } catch {
      // the log is no reason to fail
    }
  }
  return { removed, shrunk, freed, left };
}

/**
 * What of an item is done in a tree whose person never said yes: what strom makes again goes (UNASKED); a closed log is
 * made smaller, also one only the person's yes removes (never removed unasked); nothing else.
 */
export function unasked(item: TidyItem): TidyItem | undefined {
  if ((UNASKED as readonly string[]).includes(item.kind)) return item;
  if (item.kind !== "logs" || !item.path.endsWith(".log") || item.bytes <= SHRINK_FROM) return undefined;
  return item.do === "shrink" ? item : { ...item, do: "shrink", why: "a closed session's log: the images in it left out, compressed (removed only on the person's yes)" };
}

/** The kinds strom makes again by itself when needed: tidied in every tree (their limits and guards as ever). */
export const UNASKED = ["views", "fetch", "converted", "thumbs", "briefs"] as const satisfies readonly TidyKind[];

/**
 * Kept in order by itself (after a session, by the bridge once a day): in every tree what strom makes again (UNASKED)
 * and a closed log made smaller (never removed); all the rest only in a tree the person tidied once (or made by a strom
 * that tidies, or with nothing to tidy at its first look) — nothing else of what an older strom left goes unasked.
 * All of it within a budget each time (LIMITS.shrink: neither a session's end nor the bridge stands for minutes), and
 * by one at a time: where another session's end or the bridge is at it now, nothing is done twice. Never fails.
 * `summed`: the caller summed the reading of scans up already (sumUp).
 */
export function autoTidy(tree: Tree, budget: TidyBudget = LIMITS.shrink, summed = false): void {
  slowTidyOfTest(tree.env);
  // the history too: packed in the background when it has grown (nothing of the research removed: core/history.ts)
  if (!tree.dryRun) compactSoon(tree.root, tree.env);
  let release: (() => void) | undefined;
  try {
    if (tree.dryRun) return;
    if (!summed) summed = sumUp(tree);
    // another at it now: it throws, and the order is that one's
    // (one held for hours is of a process that ended, its number given to another one by the system)
    release = acquireLock(path.join(tree.root, ".strom", "tidy.lock"), { owner: "keeping order", waitMs: 0, maxAgeMs: TIDY_LOCK_MAX_MS, machine: true });
    dropLeftAside(tree.root);
    const plan = tidyPlan(tree);
    if (tidyOn(tree.root)) {
      tidy(tree, plan, "auto", budget, summed);
      return;
    }
    // nothing gathered: in order from now on
    if (plan.items.length === 0) {
      setTidyOn(tree.root);
      return;
    }
    const items = plan.items.map(unasked).filter((i) => i !== undefined);
    if (items.length) tidy(tree, { ...plan, items }, "auto", budget, summed);
  } catch {
    // order is never a reason to fail
  } finally {
    release?.();
    if (!tree.dryRun) tidyComputer(tree);
  }
}

/**
 * The reading of scans summed up after each session and once a day (core/readstats.ts): free, local — and what only adds
 * accuracy or saves requests to an archive set by itself from it (core/tune.ts; never .strom/tune tidied). The next
 * task's brief stands on both. Whether it was summed up.
 */
export function sumUp(tree: Tree): boolean {
  if (tree.dryRun) return false;
  let summed = false;
  try {
    const rollup = refreshRollup(tree);
    summed = true;
    if (rollup) selfTune(tree, { rollup });
  } catch {
    // a summary is no reason to fail
  }
  return summed;
}

/**
 * A test's tidy as slow as a large research's (the sources only, 1216): STROM_TEST_TIDY_NOTE gets a line of the strom
 * command tidying ("<pid> <command words>") as it begins, STROM_TEST_TIDY_MS it lasts so long — a write of the Strom
 * app's beside it shows whether the tree was let go meanwhile.
 */
function slowTidyOfTest(env: Env): void {
  if (!import.meta.url.endsWith(".ts")) return;
  const note = env.STROM_TEST_TIDY_NOTE;
  if (note) appendInto(note, `${process.pid} ${process.argv.slice(2).filter((a) => !a.startsWith("-")).slice(0, 2).join(" ")}\n`);
  const ms = Number(env.STROM_TEST_TIDY_MS);
  if (Number.isFinite(ms) && ms > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Math.min(ms, 60_000));
}

/** A device's upload left unfinished this long goes (the device sends it again from the start). */
export const DEVICE_UPLOAD_KEEP_MS = DAY;

/** How many copies of the app for the devices are kept (deviceapp.ts keeps as many: the one served and the one before). */
const DEVICE_APP_KEPT = 2;

/** Whether a process of this id runs on this computer now. */
function running(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** A file or folder of its folder, no link (none: gone, or a link). */
function plain(p: string): fs.Stats | undefined {
  try {
    const st = fs.lstatSync(p);
    return st.isSymbolicLink() ? undefined : st;
  } catch {
    return undefined;
  }
}

/**
 * What strom keeps beside the researches for the other devices of the home network (spec 094), this computer's, kept in
 * order unasked (autoTidy, strom tidy) — never anything else in their folders, never a link, nothing said of it:
 * - what a device was sending and did not finish (<shared>/device-uploads/<device>/<sha>.part and its <sha>.json, the
 *   bytes as they came, no longer sealed): untouched for a day — each of a pair by the newer of the two, one without
 *   its pair by itself — removed whatever devices.mode is (the device sends it again from the start); a device's folder
 *   left empty, untouched for a while, too;
 * - the app served to them (<shared>/device-app/<version>/, deviceapp.ts — a cache, downloaded again when gone): only
 *   while devices.mode is on, never while it is being downloaded — the copies beyond the one served and the newest
 *   other, and what a download that ended left behind (.tmp-<pid>-…, .old-<pid>-…).
 * Never fails; how many went, how much.
 */
export function tidyDevices(env: Env, at = Date.now()): { removed: number; freed: number } {
  let removed = 0;
  let freed = 0;
  const gone = (p: string) => {
    const bytes = sizeOf(p);
    try {
      fs.rmSync(p, { recursive: true, force: true });
      removed++;
      freed += bytes;
    } catch {
      // left as it is: tried again next time
    }
  };
  let base: string;
  try {
    base = new Settings(env, {}).shared()?.value ?? configDir(env);
  } catch {
    base = configDir(env);
  }
  // unfinished uploads of the devices
  const uploads = path.join(base, "device-uploads");
  if (plain(uploads)?.isDirectory()) {
    let devices: string[] = [];
    try {
      devices = fs.readdirSync(uploads).filter((n) => DEVICE_VIA_ID.test(n));
    } catch {
      devices = [];
    }
    for (const d of devices) {
      const dir = path.join(uploads, d);
      const st = plain(dir);
      if (!st?.isDirectory()) continue;
      let names: string[] = [];
      try {
        names = fs.readdirSync(dir);
      } catch {
        continue;
      }
      // each upload by its newer half: a pair goes together
      const newest = new Map<string, number>();
      for (const n of names) {
        const m = /^([0-9a-f]{64})\.(part|json)$/.exec(n);
        const f = m ? plain(path.join(dir, n)) : undefined;
        if (m && f?.isFile()) newest.set(m[1]!, Math.max(newest.get(m[1]!) ?? 0, f.mtimeMs));
      }
      for (const n of names) {
        const m = /^([0-9a-f]{64})\.(part|json)$/.exec(n);
        if (!m || at - (newest.get(m[1]!) ?? at) <= DEVICE_UPLOAD_KEEP_MS) continue;
        const f = path.join(dir, n);
        if (plain(f)?.isFile()) gone(f);
      }
      // a device's folder nothing came into for a while, empty now
      try {
        if (at - st.mtimeMs > QUIET_MS && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
      } catch {
        // something came meanwhile
      }
    }
  }
  // the app's copies: only while the devices are on (off: kept as they are, for the next time it is on)
  if (!devicesOn(env)) return { removed, freed };
  let apps: string;
  try {
    apps = deviceAppRoot(env);
    if (!plain(apps)?.isDirectory() || deviceAppState(env).app === "fetching") return { removed, freed };
  } catch {
    return { removed, freed };
  }
  let names: string[] = [];
  try {
    names = fs.readdirSync(apps);
  } catch {
    return { removed, freed };
  }
  const served = deviceAppFiles(env)?.version;
  const versions = names.filter((n) => isAppVersion(n) && n !== served && plain(path.join(apps, n))?.isDirectory()).sort((a, b) => compareVersions(b, a));
  for (const n of versions.slice(served ? DEVICE_APP_KEPT - 1 : DEVICE_APP_KEPT)) gone(path.join(apps, n));
  for (const n of names) {
    const m = /^\.(tmp|old)-(\d+)-[0-9a-f]+$/.exec(n);
    const st = m ? plain(path.join(apps, n)) : undefined;
    if (!m || !st?.isDirectory() || running(Number(m[2])) || at - st.mtimeMs <= QUIET_MS) continue;
    gone(path.join(apps, n));
  }
  return { removed, freed };
}

/** This computer's caches of the devices kept in order (tidyDevices), the count in the tree's tidy.log in plain words. */
export function tidyComputer(tree: Tree): void {
  try {
    const r = tidyDevices(tree.env);
    if (r.removed) appendInto(path.join(tree.root, ".strom", "tidy.log"), `${new Date().toISOString()} kept in order (this computer's caches): ${r.removed} removed, ${(r.freed / MB).toFixed(1)} MB freed\n`);
  } catch {
    // order is never a reason to fail
  }
}

/** How much, for a person in their language (1,2 MB). */
export function mb(bytes: number, lang = "en"): string {
  const n = (v: number, digits: number) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
  const m = bytes / MB;
  if (m >= 1024) return `${n(m / 1024, 1)} GB`;
  if (m >= 10) return `${n(m, 0)} MB`;
  if (m >= 1) return `${n(m, 1)} MB`;
  return `${n(bytes > 0 ? Math.max(1, Math.round(bytes / 1024)) : 0, 0)} kB`;
}

/**
 * The shared store of scans and material (media/ab/cd/<sha>.<ext>): each content once by its address, so a copy can
 * only be the same content under another extension; and files no research on this computer names (a material taken
 * back, a tree taken off). Only said — the store is the research's, nothing in it is tidied. Counted until `until` (a
 * time, ms) at most: on a slow drive (a network's, a cloud's) each file is a call over the network — what was counted
 * by then said as the least (`partial`).
 */
export function sharedMedia(
  shared: string,
  named: Set<string>,
  until = Infinity,
): { files: number; bytes: number; twice: { n: number; bytes: number }; unnamed: { n: number; bytes: number }; partial?: true } {
  const out: ReturnType<typeof sharedMedia> = { files: 0, bytes: 0, twice: { n: 0, bytes: 0 }, unnamed: { n: 0, bytes: 0 } };
  const seen = new Set<string>();
  const walk = (dir: string, depth: number) => {
    let names: string[];
    try {
      names = fs.readdirSync(dir);
    } catch {
      return;
    }
    for (const name of names) {
      if (out.partial || Date.now() > until) {
        out.partial = true;
        return;
      }
      const p = path.join(dir, name);
      let st: fs.Stats;
      try {
        st = fs.lstatSync(p);
      } catch {
        continue;
      }
      if (st.isSymbolicLink()) continue;
      if (st.isDirectory()) {
        if (depth < 2 && !name.startsWith(".")) walk(p, depth + 1);
        continue;
      }
      const sha = /^([0-9a-f]{64})(\.[^.]+)?$/i.exec(name)?.[1]?.toLowerCase();
      if (!st.isFile() || !sha) continue;
      out.files++;
      out.bytes += st.size;
      if (seen.has(sha)) {
        out.twice.n++;
        out.twice.bytes += st.size;
      }
      seen.add(sha);
      if (!named.has(sha)) {
        out.unnamed.n++;
        out.unnamed.bytes += st.size;
      }
    }
  };
  walk(path.join(shared, "media"), 0);
  return out;
}
