// Batches of images through the agent's browser, paced by strom (spec 155 story 6, K6.1–K6.5). One image a page at a
// time costs a turn of the agent each — its navigate, its call, ~55 s an image on MZA at a person's pace of 5–7 s.
// A known range in a row of one book goes in batches instead: the agent opens the first image's page once and repeats
// one short call (batchCall); the tree's hook before the browser's JavaScript tool gives each call its batch:
//
//   - strom decides batch or one at a time (batchChoice, K6.2): one at a time for the first image of a book in a session
//     (the trial that saving works there), after any problem of the host (an error, a file held back, an unclear answer,
//     the host slowing down) until three in a row came, for fewer than five images, for Codex (its hook cannot give a call
//     its script) and with --full; the agent never chooses;
//   - the size grows and falls by itself (nextBatchSize, K6.3): 1 → 5 → 10 → the pace's "in a row" (20), back to one at
//     the first problem; never more than the hour has left (the limiter's cap);
//   - the times are strom's (K6.1): the slots of a batch reserved at once in the shared limiter (<shared>/net, every
//     session and research of this computer keeps to them), at a person's pace through the browser and its pause after
//     so many in a row; the script waits for each, never earlier; what it did not use is given back (releaseSlots),
//     what it used late moved to when its page really went (slotsUsedAt: the next plan's pause counts from that);
//   - the script (batchScript) opens each image's page in a frame of the archive's own tab — the browser loads it as a
//     navigate would, the person's session, the page's own scripts and its check whether a person is there —, saves what
//     the page's viewer drew with the same code as one image, and runs in the tab's keeping: each call answers within
//     WAIT_CALL_MS (Claude in Chrome ends a call at 40 s), the next one goes on with it;
//   - after each call the hook keeps every image's answer (K6.4): a refusal, slow down, a check or a login stops all
//     (core/net.ts browserStopped: the host left alone, through the browser too); a file the script saved that never
//     came is held back by the browser (tried again later: core/saveagain.ts); an archive whose pages do not open in a frame
//     goes one at a time from then on, with no error (K6.5); a page that goes to another site in its frame (a login, a
//     check elsewhere — the frames' box lets it show only the archive's pages) is one at a time for now, never that.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { readJsonIfExists, writeJson } from "./json.ts";
import { acquireLock } from "./lock.ts";
import { answerSaid, captureJs, compactJs, findDownload, HELD_AFTER_MS, allSaves, loadSaves, noteSave, storeSaves, VIEWER_WHOLE_PX, WAIT_CALL_MS, type SaveRecord } from "./browser.ts";
import { browserStopped, clockUp, hostState, NetError, releaseSlots, reserveSlots, slotsUsedAt, type Pace } from "./net.ts";
import { samePage } from "./metrics.ts";
import { atArgs, hasMark } from "./imageat.ts";
import type { Session } from "./model.ts";

/** The most images one call of strom media save gives a batch (an hour at a person's pace through the browser). */
export const BATCH_MAX = 120;
/** After a problem of a host: one image at a time until so many in a row came (K6.2). */
export const BATCH_RECOVER = 3;
/** The steps a batch grows by (K6.3), then the pace's "in a row" (BATCH_TOP when it sets none). */
export const BATCH_STEPS = [5, 10] as const;
/** A range shorter than the first step goes one at a time, whole, as ever: a batch would save it no time. */
export const BATCH_MIN = BATCH_STEPS[0];
export const BATCH_TOP = 20;
/** The script stops by itself when no call of the agent's came for this long (it never works on unattended). */
export const BATCH_IDLE_MS = 90_000;
/** How long an image's page may take to load in its frame. */
export const FRAME_LOAD_MS = 30_000;
/** How long the viewer of a page in a frame may take to be there. */
const VIEWER_WAIT_MS = 15_000;
/** A host whose pages did not open in a frame is one at a time for this long (then tried again). */
export const FRAMES_KEEP_MS = 30 * 24 * 3600_000;
/** A batch is forgotten this long after its last call. */
const BATCH_KEEP_MS = 24 * 3600_000;

/** One image of a batch: its number, its page, the name it is saved under. */
export interface BatchItem {
  n: number;
  url: string;
  file: string;
  /** Saved once more (strom media save --again): registered already, its new copy waited for. */
  again?: boolean;
}

/** The batch the tab works on now: its images and their slots. */
export interface BatchPlan {
  key: string;
  /** Each image and its slot (ms); `here`: the page the tab shows (opened by the agent's navigate) — no slot of its own. */
  items: { n: number; at: number; here?: boolean }[];
  /** The images it answered already (counted once). */
  seen: number[];
  /** Calls given it (the first starts it, the rest attach to it). */
  given: number;
  until: number;
  /** When its script began in the tab as strom saw it (batchStarting): the slots moved to when its pages will go. */
  started?: number;
}

export type BatchOver = "done" | "held" | "stop" | "frame" | "failed" | "cap" | "blocked" | "tool";

/** A range strom media save gave in batches (.strom/browser-batches.json), one per task. */
export interface BatchState {
  task: string;
  recordset: string;
  host: string;
  origin: string;
  items: BatchItem[];
  /** --at as given: one address with {n}, else each image's. */
  at: string[];
  /** When strom media save gave it, until when it is at work. */
  given: number;
  until: number;
  /** The size of the last plan (0: none yet). */
  size: number;
  /** Images saved in a row since the last problem. */
  okRun: number;
  /** A problem in this batch: one image a plan until BATCH_RECOVER came in a row. */
  troubled?: boolean;
  /** The image that failed last: given once more, alone; failed again, the batch is over. */
  failed?: number;
  /** Plans lost (the tab reloaded or left meanwhile): the second, the host's pages are taken as not opening in a frame. */
  lost?: number;
  /**
   * The tab keeps the batch's code (window.__stromKit, a plan's whole script ran there and answered): the next plan's
   * script strom media save --next-batch prints is the plan alone (batchScript `light`) — gone with a reload or a navigate.
   */
  kit?: boolean;
  plan?: BatchPlan;
  /** Over: when, why, what next — `told`: said to the agent already (beside an answer, or in a refusal). */
  over?: { at: number; why: BatchOver; said: string; told?: boolean };
  last: number;
}

/** What strom knows of a host's saves (K6.2): its last problem, the images saved since, when its pages did not open in a frame. */
export interface HostLog {
  problem?: number;
  ok: number;
  frames?: number;
}

interface BatchFile {
  batches: BatchState[];
  hosts: Record<string, HostLog>;
  /** Batches in a browser of the agent's that does not give strom a call's answer (the desktop app's built-in): when seen. */
  noTool?: number;
}

const batchFile = (root: string) => path.join(root, ".strom", "browser-batches.json");

function readFile(root: string): BatchFile {
  let f: BatchFile | undefined;
  try {
    f = readJsonIfExists<BatchFile>(batchFile(root));
  } catch {
    f = undefined;
  }
  const batches = Array.isArray(f?.batches) ? f!.batches.filter((b) => b && typeof b.task === "string" && Array.isArray(b.items)) : [];
  const hosts = f?.hosts && typeof f.hosts === "object" && !Array.isArray(f.hosts) ? f.hosts : {};
  return { batches, hosts, ...(typeof f?.noTool === "number" ? { noTool: f.noTool } : {}) };
}

/** Read, change and write the batches' file under its lock (two sessions of one tree, the hooks of both). */
function change<T>(root: string, f: (file: BatchFile) => T, now = Date.now()): T {
  const file = batchFile(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const release = acquireLock(`${file}.lock`, { owner: "strom browser batch", waitMs: 30_000, staleMs: 60_000 });
  try {
    const all = readFile(root);
    const out = f(all);
    all.batches = all.batches.filter((b) => now - (b.last ?? b.given) < BATCH_KEEP_MS);
    writeJson(file, all);
    return out;
  } finally {
    release();
  }
}

export function loadBatch(root: string, task: string): BatchState | undefined {
  return readFile(root).batches.find((b) => b.task === task);
}

export function hostLog(root: string, host: string): HostLog {
  const h = readFile(root).hosts[host];
  return h && typeof h.ok === "number" ? h : { ok: 0 };
}

/** A save of the host answered (one image or a batch's): a success counts on, anything else is a problem now. */
export function noteHostAnswer(root: string, host: string, saved: boolean, at: number): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  change(root, (f) => {
    const h = f.hosts[host] ?? { ok: 0 };
    f.hosts[host] = saved ? { ...h, ok: (h.ok ?? 0) + 1 } : { ...h, problem: at, ok: 0 };
  });
}

/** The pages of a host did not open in a frame of its tab: one at a time there for FRAMES_KEEP_MS. */
export function noteFramesRefused(root: string, host: string, at: number): void {
  change(root, (f) => {
    f.hosts[host] = { ...(f.hosts[host] ?? { ok: 0 }), frames: at };
  });
}

/** Store the batch of a task (an earlier one of it replaced). */
export function putBatch(root: string, st: BatchState): void {
  change(root, (f) => {
    f.batches = [...f.batches.filter((b) => b.task !== st.task), st];
  });
}

/**
 * The batch of a task given now (strom media save --image a-b) — joined to the one of it still at work, never in its
 * place: strom forgot the plan running in the tab with its answers, the images before saved twice and those not in the
 * second list never given, though strom said "all saved" (the agent's helper repeating its call, found 2026-11-30:
 * images 150 and 151 of 141–151 never came). Joined only while it is the same book and archive, not over, its records
 * there (a task returned to the queue has none) — of its images those the task waits for. Returns the state kept, and
 * of its images those whose record stays as it is (at work in the tab, or answered saved: their file is on its way).
 */
export function giveBatch(root: string, st: BatchState, waits: ReadonlySet<number>): { st: BatchState; joined: boolean; stay: Set<number> } {
  const saves = new Map(loadSaves(root).filter((r) => r.task === st.task && r.recordset === st.recordset).map((r) => [r.n, r]));
  return change(root, (f) => {
    const old = f.batches.find((b) => b.task === st.task);
    const planned = new Set(old?.plan?.items.map((i) => i.n));
    const goes = !!old && !old.over && old.recordset === st.recordset && old.host === st.host && old.origin === st.origin && st.given < old.until && [...planned].every((n) => saves.has(n));
    if (!goes) {
      f.batches = [...f.batches.filter((b) => b.task !== st.task), st];
      return { st, joined: false, stay: new Set<number>() };
    }
    const now = new Map(st.items.map((i) => [i.n, i]));
    const before = old.items.filter((i) => !now.has(i.n) && (planned.has(i.n) || (waits.has(i.n) && saves.has(i.n))));
    const items = [...before, ...st.items].sort((a, b) => a.n - b.n);
    const same = old.at.length === 1 && st.at.length === 1 && old.at[0] === st.at[0];
    const next: BatchState = { ...old, items, at: same ? old.at : items.map((i) => i.url), until: Math.max(old.until, st.until), last: st.last };
    // a new count of the tab's losses: the call may go on in another tab of the agent's (its helper's)
    delete next.lost;
    f.batches = [...f.batches.filter((b) => b.task !== st.task), next];
    const stay = items.filter((i) => {
      const r = saves.get(i.n);
      // (one saved once more now though its earlier save was not: a new copy is what is waited for)
      if (!r || r.taken !== undefined || (i.again && !r.again)) return false;
      return !now.has(i.n) || r.answer?.saved || (planned.has(i.n) && !old.plan!.seen.includes(i.n));
    });
    return { st: next, joined: true, stay: new Set(stay.map((i) => i.n)) };
  });
}

/** The batch of a task not over yet, and its images still to be saved (none: all saved, over, or no batch). */
export function batchLeft(root: string, task: string, registered: (recordset: string) => Set<number>, now = Date.now()): { st: BatchState; left: BatchItem[] } | undefined {
  const st = loadBatch(root, task);
  if (!st || st.over || now >= st.until) return undefined;
  const left = remaining(st, loadSaves(root), registered(st.recordset));
  return left.length ? { st, left } : undefined;
}

/** Why the images go one at a time, or a trial first (K6.2); a batch when none. */
export interface BatchChoice {
  batch: boolean;
  /** One at a time: so many first (a trial), the rest the same command again once they came. */
  trial?: number;
  why?: string;
}

/**
 * Batch or one at a time (K6.2) — strom's alone. One at a time, as ever, with no trial: an agent other than Claude
 * Code (--full changes nothing here: strom media save batches a range in a row with it too, its scripts from
 * --next-batch — 1130), fewer than BATCH_MIN images (a gap between them changes nothing: each page is known), browser.tileWait
 * (a tab drawn slowly), a host whose pages did not open in a frame, a browser of the agent's that gives no answer to
 * strom, no session. A trial first, one at a time: the book's first image in this session (no save of it went
 * through since the session began), the host's problem or its slowing down not yet followed by BATCH_RECOVER in a row.
 */
export function batchChoice(root: string, o: { host: string; recordset: string; ns: number[]; session?: Pick<Session, "started">; claude: boolean; tileWait?: boolean; netDir?: string; now?: number }): BatchChoice {
  const now = o.now ?? Date.now();
  if (!o.claude) return { batch: false, why: "tool" };
  // a range, or ranges with gaps between them (1-5,62-66): each image's page is known (given, or from one address with
  // a mark), so a gap changes nothing for a batch (1130) — only fewer than the first step go one at a time
  if (o.ns.length < BATCH_MIN) return { batch: false, why: "few" };
  if (o.tileWait) return { batch: false, why: "tileWait" };
  const f = readFile(root);
  if (f.noTool !== undefined && now - f.noTool < FRAMES_KEEP_MS) return { batch: false, why: "tool" };
  const h = f.hosts[o.host] ?? { ok: 0 };
  if (h.frames !== undefined && now - h.frames < FRAMES_KEEP_MS) return { batch: false, why: "frames" };
  const since = o.session ? Date.parse(o.session.started) : NaN;
  if (!Number.isFinite(since)) return { batch: false, why: "no session" };
  const went = loadSaves(root).some((r) => r.recordset === o.recordset && r.host === o.host && r.answer?.saved && r.answer.at >= since);
  if (!went) return { batch: false, trial: 1, why: "first" };
  let slowed = false;
  try {
    slowed = !!o.netDir && (hostState(o.netDir, o.host, now).slowdown ?? 1) > 1;
  } catch {
    slowed = false;
  }
  if ((h.problem !== undefined || slowed) && (h.ok ?? 0) < BATCH_RECOVER) return { batch: false, trial: BATCH_RECOVER - (h.ok ?? 0), why: slowed ? "slowed" : "problem" };
  return { batch: true };
}

/** The size of the next plan (K6.3): 1 → 5 → 10 → the pace's "in a row"; one while a problem is not followed by BATCH_RECOVER in a row. */
export function nextBatchSize(st: Pick<BatchState, "size" | "okRun" | "troubled">, pace: Pick<Pace, "burst">): number {
  const top = Math.max(1, pace.burst && pace.burst > 0 ? pace.burst : BATCH_TOP);
  if (st.troubled && st.okRun < BATCH_RECOVER) return 1;
  return Math.min(top, [...BATCH_STEPS, top].find((x) => x > st.size) ?? top);
}

const BATCH_CALL = /^\s*\/\*\s*strom-batch\s+(T\d{1,9})\s*\*\/\s*(?:"[^"\\]*"\s*;?\s*)?$/u;
/** The mark of a batch's call and of the script the hook gave for it: its first line. */
const BATCH_MARK = /^\s*\/\*\s*strom-batch\s+(T\d{1,9})\s*\*\//u;

/** The short call of a task's batch: the same every time, the hook gives each its part. Run without the hook, it says so. */
export function batchCall(task: string): string {
  return `/* strom-batch ${task} */ "strom: nothing ran — the tree's hook gives this call its batch; without it, strom media save ${task} --next-batch prints the batch's script: run that as it is in this tab, and so for each call"`;
}

/** The task of a batch's short call, the call as strom gave it and nothing more; else undefined. */
export function parseBatchCall(text: string): { task: string } | undefined {
  const m = BATCH_CALL.exec(text);
  return m ? { task: m[1]! } : undefined;
}

/** The task a batch's call or script names on its first line (the hook after the tool sees either). */
export function batchMarkOf(text: string | undefined): string | undefined {
  return text ? BATCH_MARK.exec(text)?.[1] : undefined;
}

/** What a batch's script said of one image. */
export interface BatchResult {
  n: number;
  status?: number;
  bytes?: number;
  stop?: "check" | "login";
  frame?: boolean;
  /** Its page went to another site (a login, a check elsewhere): never taken as frames refused. */
  away?: boolean;
  failed?: boolean;
  /** Seconds since it was saved, as the answer was given. */
  age?: number;
}

/** A batch's answer: "strom-batch working|over|lost 40:200:412918:12 41:429 — why" (a saved image's age in seconds last). */
export function parseBatchAnswer(s: string): { kind?: "working" | "over" | "lost" | "done"; results: BatchResult[]; why?: string } {
  // its first line alone (the browser tool adds its own lines after it: the tab it ran in)
  const m = /^\s*["']?\s*strom-batch\s+(working|over|lost|done)\b([^—\n]*)(?:—[ \t]*([^\n]*))?/u.exec(s);
  if (!m) return { results: [] };
  const results: BatchResult[] = [];
  for (const tok of m[2]!.split(/[\s,"']+/u)) {
    const t = /^(\d{1,6}):(\d{3}|check|login|failed|frame|away)(?::(\d+))?(?::(\d{1,5}))?$/u.exec(tok);
    if (!t) continue;
    const n = Number(t[1]);
    if (t[2] === "check" || t[2] === "login") results.push({ n, stop: t[2] });
    else if (t[2] === "failed") results.push({ n, failed: true });
    else if (t[2] === "frame") results.push({ n, frame: true });
    else if (t[2] === "away") results.push({ n, away: true });
    else results.push({ n, status: Number(t[2]), ...(t[3] ? { bytes: Number(t[3]) } : {}), ...(t[4] ? { age: Number(t[4]) } : {}) });
  }
  const why = m[3]?.trim().replace(/["']\s*$/u, "");
  return { kind: m[1] as "working" | "over" | "lost" | "done", results, ...(why ? { why } : {}) };
}

/** An answer that stops everything at the host (K6.4): its refusal, slow down, busy, its check, a login. */
export function stopOf(r: BatchResult): number | "check" | "login" | undefined {
  if (r.stop) return r.stop;
  return r.status !== undefined && [401, 403, 429, 451, 503].includes(r.status) ? r.status : undefined;
}

/**
 * The archive stopped the agent's browser at an image (stopOf), in a batch or saved alone: the host left alone,
 * `stopped` told (the one question for the person), and what the agent is told.
 */
export function hostStopped(c: { netDir: string | undefined; now: number; stopped?: (host: string, what: number | "check" | "login") => void }, host: string, n: number, what: number | "check" | "login", why: string): string {
  const said = c.netDir ? browserStopped(c.netDir, host, what, () => c.now) : undefined;
  c.stopped?.(host, what);
  return `${host} stopped your browser at image ${n} (${why}) — ${said ? `${said}; ` : ""}nothing goes there meanwhile, through your browser either. strom media add --inbox --waiting takes what came; then tell the user, and go on with other work — never try another way`;
}

/**
 * The script of one plan (top-level await, marked with the batch's call): in the archive's tab, each image at its slot —
 * the page the tab shows from the tab itself, every other in a frame of the tab (the archive's own page, loaded by the
 * browser as a navigate would) —, what its viewer drew saved under the image's name. Run in the tab's keeping
 * (window.__stromBatch): a call answers "strom-batch working …" within WAIT_CALL_MS, the same call again attaches to it.
 * `resume`: a later call of the same plan — the plan not at work in the tab (reloaded, left) is lost, never begun again.
 * It stops at the first image that does not come, at the agent's absence for BATCH_IDLE_MS, at strom's word (cancel).
 */
export function batchScript(o: { task: string; key: string; origin: string; until: number; gap: number; resume: boolean; light?: boolean; items: { n: number; url: string; file: string; at: number; here?: boolean; pause?: number }[] }): string {
  const items = o.items.map((i) => ({ n: i.n, url: i.url, file: i.file, at: i.at, ...(i.here ? { here: true } : {}), ...(i.pause ? { pause: i.pause } : {}) }));
  const plan = { key: o.key, origin: o.origin, until: o.until, gap: o.gap, resume: o.resume, items };
  // each image's answer, a saved one with its age in seconds as it is said (strom knows when its file was due); a call
  // waits for the plan at work in the tab up to WAIT_CALL_MS and says where it is
  const answering = `const said = (l) => l.out.map((t) => (l.when && l.when[t] ? t + ":" + Math.round((Date.now() - l.when[t]) / 1000) : t)).join(" ");
  const answer = async (live) => {
    live.seen = Date.now();
    const t0 = Date.now();
    while (!live.done && Date.now() - t0 < ${WAIT_CALL_MS}) await new Promise((r) => setTimeout(r, 200));
    live.seen = Date.now();
    if (!live.done) return "strom-batch working " + said(live) + " — " + live.out.length + " of " + plan.items.length + " so far" + (live.next ? ", the next at " + live.next : "") + ": the same call again in this tab";
    if (window.__stromBatch === live) delete window.__stromBatch;
    if (live.error) return "strom-batch over " + said(live) + " — the script failed: " + String((live.error && live.error.message) || live.error).slice(0, 160);
    return "strom-batch over " + said(live) + (live.result ? " — " + live.result : "");
  };
  const was = window.__stromBatch;
  if (was && was.key === plan.key) return answer(was);`;
  // a later call of the same plan: it only attaches to the plan at work in the tab — no capture code (in Claude Code's
  // auto mode the agent writes each call's script out itself)
  if (o.resume)
    return `/* strom-batch ${o.task} */ ${compactJs(`await (async () => {
  const plan = ${JSON.stringify({ key: o.key, origin: o.origin, items: items.map((i) => ({ n: i.n })) })};
  if (location.origin !== plan.origin) return "strom: this tab is not on " + plan.origin + " — navigate it to the page of image " + plan.items[0].n + " as strom media save gave it, then the same call again";
  ${answering}
  return "strom-batch lost — this batch is no longer at work in this tab (the tab was reloaded or left): the same call again";
})()`)}`;
  // the batch's code (each plan the same, the tab keeps it: window.__stromKit) — a plan's whole script leaves it there.
  // The tab's page could change it as it can change anything its scripts run on: no more than it could do to a whole
  // script; what its answer says is checked by the hook after it as any answer
  const body = `${answering}
  for (const it of plan.items) {
    const u = new URL(it.url);
    it.path = u.pathname;
    it.search = u.search;
    it.hash = u.hash;
  }
  if (Date.now() > plan.until) return "strom-batch lost — this batch's time is over: the same call again";
  // another script of strom at work in this tab: it stops first, the viewer as it was
  for (const other of [was, window.__stromRange, window.__stromCapture]) {
    if (other && !other.done) {
      other.cancel = true;
      try {
        await other.promise;
      } catch (e) {}
    }
  }
  const live = (window.__stromBatch = { key: plan.key, cancel: false, done: false, out: [], when: {}, seen: Date.now() });
  // the capture code bound to a window and its document: the tab's, or a frame's
  const kit = (window, document) => {
    const requestAnimationFrame = (f) => window.requestAnimationFrame(f);
    ${captureJs()}
    return { sleep, until, findViewer, capture, save };
  };
  const top = kit(window, document);
  const keys = (q) => [...new URLSearchParams(q)].map((kv) => kv.join("=")).sort().join("&");
  const bare = (h) => (h === "#" ? "" : h);
  const on = (l, it) => l.pathname === it.path && keys(l.search || "") === keys(it.search) && bare(l.hash || "") === bare(it.hash);
  const shown = (d, sel) => {
    try {
      const el = d.querySelector(sel);
      return !!el && (!el.getBoundingClientRect || el.getBoundingClientRect().width > 0 || el.tagName === "ALTCHA-WIDGET");
    } catch (e) {
      return false;
    }
  };
  const person = (d) => (!d ? undefined : shown(d, "altcha-widget, .g-recaptcha, .h-captcha, #anubis_challenge, iframe[src*='captcha'], iframe[src*='challenges.cloudflare.com']") ? "check" : shown(d, "input[type=password]") ? "login" : undefined);
  const hhmm = (t) => {
    const d = new Date(t);
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  };
  const over = (why) => why;
  const stopWhy = (n, what) => "image " + n + ": " + (what === "check" ? "the archive's check whether a person is there" : what === "login" ? "the archive asks for a login" : "the archive answered HTTP " + what);
  live.promise = (async () => {
    // the frames' box: a blank page of the archive's own (its origin, its rules) that lets its frame show only the
    // archive's pages — a page that goes to another site (a login, a check elsewhere) is not shown there and said: away
    let box, frame, away;
    const boxed = () => {
      box = document.createElement("iframe");
      box.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;margin:0;padding:0;z-index:2147483647;background:#fff";
      document.body.appendChild(box);
      const bd = box.contentDocument;
      try {
        const m = bd.createElement("meta");
        m.httpEquiv = "Content-Security-Policy";
        m.content = "frame-src 'self'";
        bd.head.appendChild(m);
        bd.documentElement.style.cssText = "margin:0;padding:0;height:100%";
        bd.body.style.cssText = "margin:0;padding:0;height:100%;background:#fff";
        bd.addEventListener("securitypolicyviolation", (e) => {
          if ((e.effectiveDirective || e.violatedDirective) !== "frame-src") return;
          let o = "";
          try {
            o = new URL(e.blockedURI).origin;
          } catch (x) {}
          if (o !== plan.origin) away = o && o !== "null" ? o : "another site";
        });
      } catch (e) {}
      return bd;
    };
    const awayWhy = (n) => "image " + n + ": its page went to " + away + " — not the archive's page (a login or a check there?)";
    let cur;
    try {
      let last = 0;
      for (const it of plan.items) {
        cur = it.n;
        const here = !!it.here && on(location, it);
        if (!here) {
          // its slot, strom's: never earlier, and never closer to the one before than the plan's pause between them (the
          // pace's, a pause after so many in a row too) — a script run late (auto mode: its plan given by a command
          // before the call) keeps each pause, only later
          for (;;) {
            const due = Math.max(it.at, last + (it.pause || plan.gap));
            live.next = hhmm(due);
            if (due <= Date.now()) break;
            await top.sleep(Math.min(due - Date.now(), 1000));
            if (live.cancel) return over("stopped: strom stopped it");
            if (Date.now() - live.seen > ${BATCH_IDLE_MS}) return over("idle: no call of the agent's for ${BATCH_IDLE_MS / 1000} s, stopped");
          }
          delete live.next;
        }
        if (live.cancel) return over("stopped: strom stopped it");
        last = Date.now();
        let k = top;
        let d = document;
        if (!here) {
          if (frame) frame.remove();
          const bd = box ? box.contentDocument : boxed();
          away = undefined;
          frame = bd.createElement("iframe");
          // the archive's page as it is, its scripts and the person's session; never its tab taken elsewhere
          frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
          frame.style.cssText = "display:block;width:100%;height:100%;border:0;margin:0;padding:0;background:#fff";
          const loaded = new Promise((r) => {
            frame.addEventListener("load", () => r(true), { once: true });
            setTimeout(() => r(false), ${FRAME_LOAD_MS});
          });
          frame.src = it.url;
          bd.body.appendChild(frame);
          const ok = await loaded;
          let fl;
          try {
            d = frame.contentDocument;
            fl = d && d.location;
          } catch (e) {
            d = undefined;
          }
          if (!d || !fl || fl.origin !== plan.origin) {
            // the browser says a page went elsewhere after its load event, a moment later: waited for, never taken as a frame refused
            for (let w = 0; w < 15 && !away; w++) await top.sleep(100);
            if (away) {
              live.out.push(it.n + ":away");
              return over(awayWhy(it.n));
            }
            live.out.push(it.n + ":frame");
            return over("image " + it.n + ": the archive's page does not open in a frame of its own tab");
          }
          let status;
          try {
            const nav = frame.contentWindow.performance.getEntriesByType("navigation")[0];
            status = nav && nav.responseStatus;
          } catch (e) {}
          if (status && status >= 400) {
            live.out.push(it.n + ":" + status);
            return over(stopWhy(it.n, status));
          }
          const p = person(d);
          if (p) {
            live.out.push(it.n + ":" + p);
            return over(stopWhy(it.n, p));
          }
          if (!ok) {
            live.out.push(it.n + ":failed");
            return over("image " + it.n + ": its page did not load in ${FRAME_LOAD_MS / 1000} s");
          }
          if (!on(fl, it)) {
            live.out.push(it.n + ":failed");
            return over("image " + it.n + ": the archive showed another page than the image's");
          }
          k = kit(frame.contentWindow, d);
        }
        let v;
        await k.until(() => !!(v = k.findViewer()), ${VIEWER_WAIT_MS});
        if (!v) {
          const p = person(d);
          if (!p && away) {
            live.out.push(it.n + ":away");
            return over(awayWhy(it.n));
          }
          live.out.push(it.n + ":" + (p || "failed"));
          return over(p ? stopWhy(it.n, p) : "image " + it.n + ": no image viewer on its page");
        }
        const got = await k.capture(v, -1, undefined, ${VIEWER_WHOLE_PX});
        if (!got.blob) {
          if (away && !person(d)) {
            live.out.push(it.n + ":away");
            return over(awayWhy(it.n));
          }
          const p = person(d) || (got.check ? "check" : "");
          live.out.push(it.n + ":" + (p || "failed"));
          return over((p ? stopWhy(it.n, p) + "; " : "image " + it.n + ": ") + got.why);
        }
        top.save(got.blob, it.file + ".jpg");
        const tok = it.n + ":200:" + got.blob.size;
        live.when[tok] = Date.now();
        live.out.push(tok);
      }
      return over("");
    } catch (e) {
      // its page went elsewhere while the viewer was looked for (another site's window is not the script's to read)
      if (away && cur !== undefined) {
        live.out.push(cur + ":away");
        return over(awayWhy(cur));
      }
      throw e;
    } finally {
      if (box) box.remove();
    }
  })().then((r) => ((live.result = r), (live.done = true)), (e) => ((live.error = e), (live.done = true)));
  return answer(live);`;
  const v = kitVersion(body);
  const head = `const plan = ${JSON.stringify(plan)};
  if (location.origin !== plan.origin) return "strom: this tab is not on " + plan.origin + " — navigate it to the page of image " + plan.items[0].n + " as strom media save gave it, then the same call again";`;
  // the next plan where the tab keeps the code (Claude Code's auto and dontAsk modes, where the agent writes each call's
  // script out itself): the plan alone, run by the code the plan before left in the tab — none there, said so
  if (o.light)
    return `/* strom-batch ${o.task} */ ${compactJs(`await (async () => {
  ${head}
  const k = window.__stromKit;
  if (!k || k.v !== "${v}") return "${KIT_GONE}";
  return k.run(plan);
})()`)}`;
  return `/* strom-batch ${o.task} */ ${compactJs(`await (async () => {
  ${head}
  window.__stromKit = { v: "${v}", run: async (plan) => {
  ${body}
  } };
  return window.__stromKit.run(plan);
})()`)}`;
}

/** The answer of a plan alone where the tab keeps no code of strom's (reloaded, left): the whole script next. */
export const KIT_GONE = "strom-batch nokit — this tab keeps no batch code of strom's (reloaded or left)";

/** The version of the batch's code the tab keeps: a plan alone runs only on the code of this strom. */
function kitVersion(body: string): string {
  return crypto.createHash("sha256").update(body).digest("hex").slice(0, 12);
}

/**
 * A script that stops the batch at work in the tab (strom's word) and answers what it saved until then — never more:
 * what next strom says beside its answer (the hook after it), an answer with an address or a command in it the
 * browser tool might hold back.
 */
function stopScript(task: string): string {
  return `/* strom-batch ${task} */ await (async () => { const l = window.__stromBatch; if (l && !l.done) { l.cancel = true; try { await l.promise; } catch (e) {} delete window.__stromBatch; return "strom-batch over " + l.out.map((t) => (l.when && l.when[t] ? t + ":" + Math.round((Date.now() - l.when[t]) / 1000) : t)).join(" ") + " — stopped: strom stopped it, what next is said beside this answer"; } return "strom-batch done — strom stopped it, what next is said beside this answer"; })()`;
}

/** A call strom gives no script: the batch over, what next said in the refusal's words (strom's, no browser tool between). */
function overAnswer(said: string): { decision: "deny"; reason: string } {
  return { decision: "deny", reason: `strom: this batch is over — ${said}` };
}

/** The images of a batch still to save: not answered saved, not registered (one saved once more: its new copy not taken). */
function remaining(st: BatchState, saves: SaveRecord[], registered: Set<number>): BatchItem[] {
  return st.items.filter((i) => {
    const r = saves.find((x) => x.task === st.task && x.n === i.n);
    if (r?.answer?.saved || r?.taken !== undefined) return false;
    return i.again || !registered.has(i.n);
  });
}

/** The command for the rest one at a time: the same strom media save, the images left. */
export function restCommand(st: BatchState, rest: number[], runsArg: (n: number[]) => string): string {
  const at = st.at.length === 1 && hasMark(st.at[0]!) ? `--at "${st.at[0]}"` : atArgs(rest.map((n) => ({ n, url: st.items.find((i) => i.n === n)?.url ?? "" })));
  return `strom media save ${st.task} --image ${runsArg(rest)} --recordset ${st.recordset} ${at}`;
}

export interface BatchHookContext {
  /** The archive stopped the browser (a refusal, its check, a login): kept as its one question for the person. */
  stopped?: (host: string, what: number | "check" | "login") => void;
  root: string;
  /** The tab's page as the hook last let it go (the image the tab shows itself). */
  tabUrl?: string;
  input: Record<string, unknown>;
  netDir: string;
  pace: Pace;
  downloads: string;
  registered: (recordset: string) => Set<number>;
  runsArg: (n: number[]) => string;
  runs: (n: number[]) => string;
  now: number;
  /** The desktop app's built-in browser: strom sees no call's answer there — no batches. */
  app?: boolean;
  /**
   * The script the agent writes out itself (strom media save --next-batch: the hook changes no call there): a new plan
   * is the plan alone where the tab keeps the batch's code (BatchState kit).
   */
  light?: boolean;
}

/**
 * The hook before the browser's JavaScript tool, a batch's call (K6.1–K6.3): the plan at work given again (the call
 * attaches to it), else the next plan — its size, its slots reserved now — or what is over said. Never anything but
 * strom's script and the tab's own input: the agent's permissions decide as for any call.
 */
export function batchCallAnswer(call: { task: string }, c: BatchHookContext): { input?: Record<string, unknown>; decision?: "deny"; reason?: string } {
  const st = loadBatch(c.root, call.task);
  if (!st) return { decision: "deny", reason: `strom: no batch of ${call.task} was given to your browser (or that was long ago) — strom media save ${call.task} --image <a-b> --at <their pages> first, then what it prints.` };
  const give = (text: string) => ({ input: { ...c.input, text } });
  if (st.over) return st.plan ? give(stopScript(st.task)) : overAnswer(st.over.said);
  const keep = (s: BatchState) => putBatch(c.root, { ...s, last: c.now });
  if (c.app) {
    const said = `batches go only in Claude in Chrome (strom sees each call's answer there): one image at a time — ${restCommand(st, remaining(st, loadSaves(c.root), c.registered(st.recordset)).map((i) => i.n), c.runsArg)}`;
    change(c.root, (f) => void (f.noTool = c.now));
    keep({ ...st, over: { at: c.now, why: "tool", said } });
    return overAnswer(said);
  }
  const saves = loadSaves(c.root);
  const registered = c.registered(st.recordset);
  // a file the script said it saved that never came, a while after: held back by the browser (K6.4) — the batch stops
  const held = heldBack(st, saves, registered, c);
  if (held.length) {
    const said = heldSaid(st, held, c);
    noteHostAnswer(c.root, st.host, false, c.now);
    keep({ ...st, over: { at: c.now, why: "held", said } });
    if (st.plan) return give(stopScript(st.task));
    return overAnswer(said);
  }
  if (st.plan) {
    keep({ ...st, plan: { ...st.plan, given: st.plan.given + 1 } });
    return give(planScript(st, st.plan, true));
  }
  const left = remaining(st, saves, registered);
  if (!left.length) {
    const said = `all ${st.items.length} images saved — now strom media add --inbox --waiting (once)`;
    keep({ ...st, over: { at: c.now, why: "done", said } });
    return overAnswer(said);
  }
  const size = nextBatchSize(st, c.pace);
  let take = left.slice(0, size);
  const here = !!c.tabUrl && samePage(c.tabUrl, take[0]!.url);
  const count = take.length - (here ? 1 : 0);
  let times: number[] = [];
  if (count > 0) {
    try {
      times = reserveSlots(c.netDir, st.host, { minIntervalMs: c.pace.minIntervalMs, perHour: c.pace.perHour, source: "a person's pace (a batch of strom media save)" }, count, { human: c.pace, now: () => c.now });
    } catch (e) {
      if (!(e instanceof NetError)) throw e;
      const rest = left.map((i) => i.n);
      const cap = e.failure === "cap";
      const said = cap
        ? `${st.host}: ${e.message} — go on with other work; the rest, images ${c.runs(rest)}, then: ${restCommand(st, rest, c.runsArg)}`
        : `${e.message} — nothing goes to ${st.host} meanwhile, through your browser either; strom media add --inbox --waiting takes what came, then go on with other work`;
      keep({ ...st, over: { at: c.now, why: cap ? "cap" : "blocked", said } });
      return overAnswer(said);
    }
    take = take.slice(0, times.length + (here ? 1 : 0));
  }
  const slots = here ? [c.now, ...times] : times;
  const plan: BatchPlan = { key: crypto.randomBytes(6).toString("hex"), items: take.map((i, x) => ({ n: i.n, at: slots[x]!, ...(here && x === 0 ? { here: true } : {}) })), seen: [], given: 1, until: Math.max(...slots) + 3 * 60_000 };
  // each image's record from its slot: what strom media add --inbox --waiting looks for, held back only once answered
  for (const [order, i] of take.entries()) noteSave(c.root, { task: st.task, n: i.n, recordset: st.recordset, host: st.host, url: i.url, file: i.file, at: plan.items[order]!.at, until: plan.until, batch: true, order, ...(i.again ? { again: true } : {}) });
  keep({ ...st, plan, size: take.length, failed: st.failed });
  return give(planScript(st, plan, false, !!c.light && !!st.kit));
}

/** Each image's pause after the one before it, as a plan's script keeps it (undefined: the plan's gap), and that gap. */
function planPauses(plan: BatchPlan): { pause: (x: number) => number | undefined; gap: number } {
  // each reserved slot's pause after the one before it (the pace's, a pause after so many in a row): a slot passed while
  // the script waited for its call is no reason to go faster. Never the time from the page the tab shows (`here`, its
  // slot the plan's moment, its request the navigate before it): that one is no pause of the pace
  const pause = (x: number): number | undefined => (x > 0 && !plan.items[x - 1]!.here ? Math.max(1, plan.items[x]!.at - plan.items[x - 1]!.at) : undefined);
  const pauses = plan.items.map((_, x) => pause(x)).filter((p): p is number => p !== undefined);
  // the floor where an image has no pause of its own (the first reserved slot): the plan's shortest
  return { pause, gap: pauses.length ? Math.min(...pauses) : 1 };
}

/**
 * A plan's script begins in the tab later than strom reserved its slots (Claude Code's auto and dontAsk modes: strom
 * media save --next-batch printed it, the agent's turn came between): it keeps each pause, so every page goes later
 * than its slot — the limiter's slots moved now to when they will go, as the script keeps its times (the first at once
 * or at its slot, each next its pause after the one before), never earlier. Else what the plan's answers would have
 * moved only after them is unknown meanwhile: a browser gone mid-batch, its script still at work in the tab, and the
 * next request of another session reserved too close to its pages (1130). Once a plan; the hook before its call.
 */
export function batchStarting(root: string, netDir: string, task: string, now: number): void {
  const st = loadBatch(root, task);
  const plan = st?.plan;
  if (!st || !plan || plan.started !== undefined || plan.seen.length) return;
  const { pause, gap } = planPauses(plan);
  let last = 0;
  let t = now;
  const used: { slot: number; at: number }[] = [];
  for (const [x, i] of plan.items.entries()) {
    if (i.here) {
      last = t;
      continue;
    }
    t = Math.max(t, i.at, last + (pause(x) ?? gap));
    last = t;
    used.push({ slot: i.at, at: t });
  }
  slotsUsedAt(netDir, st.host, used, { now: () => now });
  const moved = new Map(used.map((u) => [u.slot, u.at]));
  putBatch(root, { ...st, plan: { ...plan, started: now, items: plan.items.map((i) => (i.here ? i : { ...i, at: moved.get(i.at) ?? i.at })) } });
}

function planScript(st: BatchState, plan: BatchPlan, resume: boolean, light = false): string {
  const { pause, gap } = planPauses(plan);
  return batchScript({
    task: st.task,
    key: plan.key,
    origin: st.origin,
    until: plan.until,
    gap,
    resume,
    light,
    items: plan.items.map((p, x) => {
      const i = st.items.find((y) => y.n === p.n)!;
      const after = pause(x);
      return { n: p.n, url: i.url, file: i.file, at: p.at, ...(p.here ? { here: true } : {}), ...(after ? { pause: after } : {}) };
    }),
  });
}

/**
 * The hook's refusal of a batch's call (the host left alone, its archive held by another session, a refusal): the batch
 * at work in the tab stopped, never left to go on (K6.4), and over — said to the agent.
 */
export function batchRefused(call: { task: string }, c: Pick<BatchHookContext, "root" | "input" | "now">, reason: string): { input: Record<string, unknown> } | undefined {
  const st = loadBatch(c.root, call.task);
  if (!st) return undefined;
  const said = reason.replace(/^strom:\s*/u, "");
  putBatch(c.root, { ...st, over: st.over && st.plan ? st.over : { at: c.now, why: "blocked", said }, last: c.now });
  // the plan at work in the tab stopped; its answer kept after it (the hook after the tool), the slots it left given back
  return st.plan ? { input: { ...c.input, text: stopScript(st.task) } } : undefined;
}

/** The page of a batch's next image (its record of strom media save): the checks of a tab the hook knows nothing of go by it. */
export function batchPage(root: string, call: { task: string }): { url: string; host: string } | undefined {
  const st = loadBatch(root, call.task);
  const url = st?.items[0]?.url;
  return url && URL.canParse(url) ? { url, host: st!.host } : undefined;
}

/**
 * The hook after a batch's call ran (K6.1, K6.4): each image's answer kept on its record (once), the host's log, the
 * slots it did not use given back once its plan is over; what stopped it acted on — a refusal or a check stops all
 * (browserStopped), a page not opening in a frame takes the host one at a time, a page that went to another site (a
 * login, a check elsewhere) ends the batch for one at a time now (the host's problem, never its frames), an image that
 * failed is given once more, alone. What the agent does next, said beside the tool's answer (none: the script's own answer says it).
 */
export function batchAfter(task: string, answer: string, c: Pick<BatchHookContext, "root" | "netDir" | "registered" | "runs" | "runsArg" | "now" | "downloads" | "stopped"> & { /** Claude Code's auto mode: each call's script from strom media save --next-batch */ auto?: boolean }): string | undefined {
  const st = loadBatch(c.root, task);
  if (!st) return undefined;
  const same = c.auto ? `strom media save ${task} --next-batch, then the script it prints, in this tab` : "the same call again in this tab";
  // over with no plan at work: strom's word said once beside the answer
  if (!st.plan) {
    if (!st.over || st.over.told) return undefined;
    putBatch(c.root, { ...st, over: { ...st.over, told: true }, last: c.now });
    return `strom: ${st.over.said}`;
  }
  const plan = st.plan;
  const a = parseBatchAnswer(answer);
  const saves = allSaves(c.root);
  const fresh = a.results.filter((r) => plan.items.some((i) => i.n === r.n) && !plan.seen.includes(r.n));
  // the tab keeps the batch's code once a plan answered there; a reload, a navigate elsewhere: gone
  const gone = a.kind === "lost" || answer.includes(KIT_GONE) || /^\s*["']?strom: this tab is not on /u.test(answer);
  let next: BatchState = { ...st, plan: { ...plan, seen: [...plan.seen, ...fresh.map((r) => r.n)] }, last: c.now, ...(a.kind && !gone ? { kit: true } : {}) };
  if (gone) delete next.kit;
  if (fresh.length) {
    storeSaves(
      c.root,
      saves.map((r) => {
        const got = r.task === task ? fresh.find((x) => x.n === r.n) : undefined;
        if (!got) return r;
        const saved = got.status === 200;
        // when it was saved, as the script said it (its age): its file is due from then
        return { ...r, answer: { at: c.now - (got.age ?? 0) * 1000, saved, ...(saved ? {} : { said: answerSaid(answer) || "(no answer)" }) } };
      }),
    );
    // the limiter's slots of what it answered moved to when each page really went (a script run late: auto mode's from
    // a command before its call): the next plan's pause — after so many in a row too — counts from them, never from a
    // slot already passed. Its save's time said in whole seconds (a page goes before its image is saved): the latest it
    // can be, never earlier than it was; no time said, the answer's own
    slotsUsedAt(
      c.netDir,
      st.host,
      fresh.flatMap((r) => {
        const item = plan.items.find((i) => i.n === r.n)!;
        return item.here ? [] : [{ slot: item.at, at: r.age !== undefined ? Math.min(c.now, c.now - r.age * 1000 + 500) : c.now }];
      }),
      { now: () => c.now },
    );
    for (const r of fresh) {
      noteHostAnswer(c.root, st.host, r.status === 200, c.now);
      next = r.status === 200 ? { ...next, okRun: next.okRun + 1, ...(next.failed === r.n ? { failed: undefined } : {}) } : { ...next, okRun: 0, troubled: true };
    }
  }
  const giveBack = () => releaseSlots(c.netDir, st.host, plan.items.filter((i) => !next.plan!.seen.includes(i.n)).map((i) => i.at), { now: () => c.now });
  const left = () => remaining(next, loadSaves(c.root), c.registered(st.recordset)).map((i) => i.n);
  const done = (why: BatchOver, said: string) => {
    giveBack();
    putBatch(c.root, { ...next, plan: undefined, over: { at: c.now, why, said, told: true } });
    return `strom: ${said}`;
  };
  if (a.kind === "working") {
    putBatch(c.root, next);
    // the script's own answer says "the same call again": in auto mode that is strom's command and its script
    return c.auto ? `strom: still at work — ${same} (it goes on with the batch at work)` : undefined;
  }
  // what stopped it at the archive, first of all (K6.4): a refusal, slow down, busy, its check, a login stop everything
  const stop = fresh.map((r) => ({ r, what: stopOf(r) })).find((x) => x.what !== undefined);
  if (stop) {
    return done("stop", hostStopped(c, st.host, stop.r.n, stop.what!, a.why ?? "its answer"));
  }
  // strom's word came before the call (held back, refused): the plan stopped in the tab — what it saved kept, the rest said
  if (st.over && (a.kind === "over" || a.kind === "done")) return done(st.over.why, st.over.said);
  // the script never began (the tab elsewhere), or the plan is no longer at work in the tab: planned anew next call
  if (!a.kind || a.kind === "lost" || a.kind === "done") {
    const nokit = answer.includes(KIT_GONE);
    const never = nokit || /^\s*["']?strom: this tab is not on /u.test(answer);
    if (!never && a.kind !== "lost") {
      if (a.kind === "done") {
        putBatch(c.root, next);
        return undefined;
      }
      // an answer strom cannot read (held back by the browser tool, an error): the plan may still be at work — the next call attaches
      putBatch(c.root, { ...next, okRun: 0, troubled: true });
      noteHostAnswer(c.root, st.host, false, c.now);
      return `strom: that answer is not one strom can read — ${same} (strom gives one image at a time for a while)`;
    }
    giveBack();
    const lost = (st.lost ?? 0) + (a.kind === "lost" ? 1 : 0);
    if (lost >= 2) {
      noteFramesRefused(c.root, st.host, c.now);
      return done("frame", `the batch was lost twice in this tab — ${st.host} one image at a time from now: ${restCommand(next, left(), c.runsArg)}`);
    }
    putBatch(c.root, { ...next, plan: undefined, lost });
    if (nokit) return `strom: nothing ran — ${same}: strom gives the batch's whole script this time`;
    return a.kind === "lost" ? `strom: ${same} — strom plans the batch anew` : undefined;
  }
  // over: what stopped it, if anything — a page that went to another site first: its login or its check, never a
  // frame the archive refuses (the host stays as it was; one at a time for now, each page by navigate shows what it asks)
  const away = fresh.find((r) => r.away);
  if (away) return done("failed", `${a.why ?? `image ${away.n}: its page went to another site`} — one image at a time for now (batches again once three came): ${restCommand(next, left(), c.runsArg)} (then each page by navigate and its call, as it prints; a login or a check there is the user's to pass, never yours)`);
  const frame = fresh.find((r) => r.frame);
  if (frame) {
    noteFramesRefused(c.root, st.host, c.now);
    return done("frame", `${st.host} does not open its pages in a frame of its tab — its images one at a time from now: ${restCommand(next, left(), c.runsArg)} (then each page by navigate and its call, as it prints)`);
  }
  const failed = fresh.find((r) => r.failed || (r.status !== undefined && r.status !== 200));
  if (failed) {
    if (st.failed === failed.n) return done("failed", `image ${failed.n} did not save twice (${a.why ?? "no reason given"}) — strom media add --inbox --waiting takes what came; then tell the user which image and why`);
    giveBack();
    putBatch(c.root, { ...next, plan: undefined, failed: failed.n });
    return `strom: image ${failed.n} did not save (${a.why ?? "no reason given"}) — ${same}: strom gives it once more, alone`;
  }
  // what it said it saved that never came (the person's permission for several files): over, never the next batch
  const held = heldBack(st, loadSaves(c.root), c.registered(st.recordset), c);
  if (held.length) {
    noteHostAnswer(c.root, st.host, false, c.now);
    return done("held", heldSaid(st, held, c));
  }
  giveBack();
  const rest = left();
  if (!rest.length) return done("done", `all ${st.items.length} images saved — now strom media add --inbox --waiting (once)`);
  putBatch(c.root, { ...next, plan: undefined });
  // stopped by the agent's absence (or a plan cut short): the next call plans anew
  if (a.why && /^(stopped|idle):/u.test(a.why)) return `strom: ${same} — strom plans the batch anew`;
  return `strom: ${next.plan!.seen.length} saved in this batch, ${rest.length} left — ${same}: strom gives the next batch and keeps the pace (its pauses too)`;
}

/**
 * The images of a batch its script said it saved whose file never came, a while after (HELD_AFTER_MS): Chrome held them
 * back — it saves one file of a page by itself, the next only once the person allows the site several (K6.4).
 */
function heldBack(st: BatchState, saves: SaveRecord[], registered: Set<number>, c: Pick<BatchHookContext, "now" | "downloads">): SaveRecord[] {
  return saves.filter((r) => {
    if (r.task !== st.task || !r.batch || !r.answer?.saved || r.taken !== undefined || c.now - r.answer.at < HELD_AFTER_MS || (registered.has(r.n) && !r.again)) return false;
    const dl = findDownload(c.downloads, r.file);
    return !dl.file && !dl.unfinished;
  });
}

const heldSaid = (st: BatchState, held: SaveRecord[], c: Pick<BatchHookContext, "runs">) =>
  `Chrome held back the files of images ${c.runs(held.map((r) => r.n))} — strom media add --inbox --waiting says how they are tried once more; then go on with other work, strom tries them again by itself`;

/** When a batch's slots end: said to the agent in clock time. */
export function batchUntil(st: BatchState): string {
  return clockUp(st.plan ? Math.max(...st.plan.items.map((i) => i.at)) : st.until);
}
