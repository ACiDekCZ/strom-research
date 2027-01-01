// A document read at once for the Strom app, through the bridge (the app's spec ZADANI_VYZKUM_vyfot-a-precti.md and
// the research's answer to it): the app sends the files (PUT /media/<sha256> with X-Strom-Read: 1, an input without an
// intake task), asks for them to be read (POST /read) and follows the reading (/status reads, the event read, GET
// /read/<id> — what its readers wrote so far too). Each reading is strom document read's (core/document.ts): queued
// by a strom of its own as the person's (--queue), then read by another, detached from the bridge — it outlives a
// bridge started again — one at a time in a tree, three more queued at most.
//
// What the app may spend: at most 20 readings an hour and 60 a day (read.app, raised by the person alone); never in an
// archive or a research waiting for its agent (no accepts.read there, every route 404 read.none). Nothing of the tree
// changes: the reading keeps an input and its result (notes/readings) — what goes into the tree the app sends as the
// person's edit (POST /sync).

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import type { Env } from "./paths.ts";
import { newerTree, Tree } from "./tree.ts";
import type { Settings } from "./config.ts";
import { actsAsArchive } from "./state.ts";
import { APP_READ_FROM, alive, backBefore, buildResult, DOC_PAGES, FINAL_STATES, loadState, newReadId, parseRegion, READ_ID, readsDir, reportPath, resultForApp, resultPath, saveState, shownName, statePath, type ReaderState, type ReadResult, type ReadState, type ReadStateName } from "./document.ts";
import { knownOriginal } from "./originals.ts";
import { readableTypes } from "./readable.ts";
import { makeView } from "./views.ts";
import { inputPath, mimeOfContent } from "./media.ts";
import { sandboxOf } from "./sandbox.ts";
import { AGENTS, findAgent } from "./which.ts";
import { hasDesktopApp } from "./apps.ts";
import { CLI_MISSING } from "./agentcli.ts";
import { assetPath } from "./assets.ts";
import { EXIT } from "./errors.ts";
import { errorSaid } from "./errorsaid.ts";
import { errorText, forApp, refusal } from "./receive.ts";
import { stromLauncher } from "./self.ts";
import { normId } from "./records.ts";
import { metricsDir } from "./metrics.ts";
import { readJournal } from "./readstats.ts";
import type { Input, Media, Person, Source } from "./model.ts";
import { unfitBody } from "./nul.ts";
import { checkWith, readChoices, whoForApp, withArgs, type AgentHeld, type ReadChoices } from "./readchoice.ts";
import { notAgain, readingOfSource, sourceReadForApp } from "./sourceread.ts";
import { ofFolder } from "./remembered.ts";
import { writeInto } from "./inside.ts";

/** The readings the app may ask, unless the person set others (read.app). */
export const APP_READ_DEFAULT = { hour: 20, day: 60 } as const;
/** Readings of the app waiting beside the one being read. */
export const READ_QUEUE_MAX = 3;
/** The largest file read (a page is read at 2000 px at most: a larger file adds nothing). */
export const READ_MAX_BYTES = 50 * 1024 * 1024;
/** The longest side of a page's picture for the app. */
const PAGE_PX = 2000;
const DAY_MS = 24 * 3600_000;
/** /status reads: those at work, and those ended in the last days. */
const STATUS_DAYS = 7;
/** GET /reads: the last days, and every reading no source is of yet. */
const LIST_DAYS = 90;
/** A queued reading whose strom was started and has not begun: started again after so long, given up after so many tries. */
const START_WAIT_MS = 30_000;
/**
 * A new reading the app asked for, accepted (202) after this long though its strom has not queued it yet — the bridge
 * busy (its order kept on its thread, the history packed): the app waits 15 s for the answer. Its ID is given to its
 * strom beforehand (--id); until its strom has queued it, it is said as queued; a strom that fails then leaves it failed,
 * said why. Ended sooner: answered as it says, as before.
 */
const ACCEPT_MS = 3_000;
const START_TRIES = 3;
/** How long the agent's limit or login said by a reader keeps the app from asking (unless the agent says when it resets). */
const LIMIT_MS = 3600_000;
const AUTH_MS = 15 * 60_000;

export interface ReadLimits {
  hour: number;
  day: number;
}

/** read.app as it is set ("<hour> <day>"), else the default. */
export function appReadLimits(v: string | undefined): ReadLimits {
  const m = /^\s*(\d+)\s+(\d+)\s*$/u.exec(v ?? "");
  return m ? { hour: Number(m[1]), day: Number(m[2]) } : { ...APP_READ_DEFAULT };
}

/** The languages a reading translates into: those strom speaks (its catalogs and English). */
export function readLangs(): string[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(assetPath("lang"));
  } catch {
    // no catalogs: English alone
  }
  return [...new Set(["en", ...files.filter((f) => /^[a-z]{2,3}\.json$/u.test(f)).map((f) => f.slice(0, -5))])].sort();
}

// ── what was asked ──────────────────────────────────────────────────────────────────────────────────────────────

function askedFile(root: string): string {
  return path.join(readsDir(root), "app-asked.jsonl");
}

/** When the app asked readings (a new one, one again) in the last day. */
function askedTimes(root: string, now = Date.now()): number[] {
  let text = "";
  try {
    text = fs.readFileSync(askedFile(root), "utf8");
  } catch {
    return [];
  }
  const out: number[] = [];
  for (const line of text.split("\n")) {
    try {
      const at = Date.parse(String((JSON.parse(line) as { at?: unknown }).at));
      if (at > now - DAY_MS) out.push(at);
    } catch {
      // a line cut short
    }
  }
  return out.sort((a, b) => a - b);
}

/**
 * A reading the app asked: noted (the file keeps the last day). A sort of its material (core/sort.ts) counts as so many
 * readings (`times`: one for each ten files it begins).
 */
export function noteAsked(root: string, id: string, what: "read" | "again" | "sort", now = Date.now(), times = 1): void {
  const keep = askedTimes(root, now).map((at) => JSON.stringify({ at: new Date(at).toISOString() }));
  fs.mkdirSync(readsDir(root), { recursive: true });
  const tmp = `${askedFile(root)}.${process.pid}.tmp`;
  const asked = Array.from({ length: Math.max(1, times) }, () => JSON.stringify({ at: new Date(now).toISOString(), id, what }));
  writeInto(tmp, [...keep, ...asked].join("\n") + "\n");
  fs.renameSync(tmp, askedFile(root));
}

/** The limit a new reading would pass (`pending`: asked, not noted yet): none, or which and in how many seconds it frees. */
export function limitReached(root: string, limits: ReadLimits, pending: number, now = Date.now()): { per: "hour" | "day"; retry: number } | undefined {
  const times = askedTimes(root, now);
  for (const [per, ms, most] of [["hour", 3600_000, limits.hour], ["day", DAY_MS, limits.day]] as const) {
    const within = times.filter((t) => t > now - ms);
    if (within.length + pending < most) continue;
    // free once the oldest that keeps it full is older than the window (asked meanwhile: a minute)
    const oldest = within[Math.max(0, within.length + pending - most)];
    return { per, retry: oldest === undefined ? 60 : Math.max(1, Math.ceil((oldest + ms - now) / 1000)) };
  }
  return undefined;
}

// ── what the readings are ───────────────────────────────────────────────────────────────────────────────────────

/**
 * A reading as the bridge shows it: one at work whose process is gone, cancelled — read again, the reading before
 * (strom says so when it is next asked).
 */
function shown(s: ReadState): ReadState {
  if (FINAL_STATES.includes(s.state) || alive(s.pid) || (s.state === "queued" && !s.pid)) return s;
  return backBefore(s) ?? { ...s, state: "cancelled" };
}

export interface AppRead {
  id: string;
  state: ReadStateName;
  version: number;
  at: string;
  since: string;
  /** Its files (pages of one file a PDF's). */
  files: number;
  pages: number;
  readers: number;
  /** Readers that read to an end. */
  done: number;
  /** Entries read so far. */
  entries: number;
  name?: string;
  person?: string;
  /** Who asked it: the app, or the research (its agent, a person in the terminal). */
  from: "app" | "research";
  /** GET /reads: whether a source of the research is of it. */
  inSource?: boolean;
  /** /status reads, a reading at work or queued: the seconds it is expected to take from its start. */
  expectSecs?: number;
  /** Who reads (read): each reader's agent, its name, model and effort — none of a reading before strom kept them. */
  who?: { agent: string; name: string; model?: string; effort?: string; ran?: false; state?: ReaderState; secs?: number }[];
  /** A reading of a source again from its original: the source (S…). */
  source?: string;
}

/** A file's or a folder's stamp: its time, size and inode (strom writes whole, renamed over: a folder's time moves with it). */
function stampOf(file: string): string {
  try {
    const st = fs.statSync(file);
    return `${st.mtimeMs}:${st.size}:${st.ino}`;
  } catch {
    return "-";
  }
}

/** What /status, the event read and GET /reads say of each reading, made again only when one of its files changed. */
export class ReadingsSeen {
  private readonly cache = new Map<string, { key: string; read: AppRead }>();
  readonly root: string;
  private readonly env: Env;
  constructor(root: string, env: Env) {
    this.root = root;
    this.env = env;
  }

  // K063: what the folders and the states said at the last look, and what was made of them — the bridge looks every two
  // seconds: with every reading ended and nothing changed in either folder nor any state, nothing read again
  private states = new Map<string, { stamp: string; s: ReadState | undefined }>();
  private lastAll: { stamp: string; out: { read: AppRead; state?: ReadState }[] } | undefined;
  private idsSeen: { stamp: string; ids: string[] } | undefined;

  /** The readings here (their states, else their results in git), newest first. */
  all(): { read: AppRead; state?: ReadState }[] {
    const dirs = [readsDir(this.root), path.join(this.root, "notes", "readings")];
    const dirStamp = dirs.map(stampOf).join("|");
    if (this.idsSeen?.stamp !== dirStamp) {
      const ids = new Set<string>();
      for (const dir of dirs)
        for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
          const id = f.endsWith(".json") ? f.slice(0, -5) : "";
          if (READ_ID.test(id)) ids.add(id);
        }
      this.idsSeen = { stamp: dirStamp, ids: [...ids] };
    }
    const ids = this.idsSeen.ids;
    // each state read only once its file changed
    const stateOf = (id: string): ReadState | undefined => {
      const stamp = stampOf(statePath(this.root, id));
      const had = this.states.get(id);
      if (had && had.stamp === stamp) return had.s;
      const s = stamp === "-" ? undefined : loadState(this.root, id);
      this.states.set(id, { stamp, s });
      return s;
    };
    const states = ids.map((id) => [id, stateOf(id)] as const);
    for (const id of [...this.states.keys()]) if (!ids.includes(id)) this.states.delete(id);
    const stamp = `${dirStamp}\n${ids.map((id) => this.states.get(id)?.stamp ?? "-").join("|")}`;
    if (this.lastAll && this.lastAll.stamp === stamp) return this.lastAll.out;
    const out: { read: AppRead; state?: ReadState }[] = [];
    let tree: Tree | undefined;
    for (const [id, s] of states) {
      const key = this.keyOf(id, s);
      const had = this.cache.get(id);
      if (had && had.key === key) {
        out.push({ read: had.read, ...(s ? { state: shown(s) } : {}) });
        continue;
      }
      tree ??= Tree.open(this.root, this.env);
      const read = s ? this.ofState(tree, shown(s)) : this.ofResult(id);
      if (!read) continue;
      this.cache.set(id, { key, read });
      out.push({ read, ...(s ? { state: shown(s) } : {}) });
    }
    out.sort((a, b) => b.read.at.localeCompare(a.read.at) || b.read.id.localeCompare(a.read.id));
    // (one at work: its process, its reports grow — looked at each time; all ended: kept until a file changes)
    this.lastAll = states.some(([, s]) => s && !FINAL_STATES.includes(s.state)) ? undefined : { stamp, out };
    return out;
  }

  /** What tells a reading changed: its state (and whether its process is there), its reports and result as they grow. */
  private keyOf(id: string, s: ReadState | undefined): string {
    const stamp = (f: string) => {
      try {
        const st = fs.statSync(f);
        return `${st.mtimeMs}:${st.size}`;
      } catch {
        return "-";
      }
    };
    if (!s) return stamp(resultPath(this.root, id));
    return [stamp(statePath(this.root, id)), shown(s).state, ...s.reports.map((r) => stamp(reportPath(this.root, id, r.n)))].join("|");
  }

  private ofState(tree: Tree, s: ReadState): AppRead {
    let entries = 0;
    let done = 0;
    let who: ReadResult["readers"]["who"];
    try {
      const r = buildResult(tree, s);
      entries = r.entries.length;
      done = r.readers.ran;
      who = r.readers.who;
    } catch {
      // a report being written: counted the next time
    }
    const { source, ...rest } = s;
    return this.summary({ ...rest, who, ...(source ? { source: source.id } : {}) }, entries, done, s.from === APP_READ_FROM);
  }

  private ofResult(id: string): AppRead | undefined {
    try {
      const r = JSON.parse(fs.readFileSync(resultPath(this.root, id), "utf8")) as ReadResult & { from?: string };
      if (r.id !== id || !Array.isArray(r.pages)) return undefined;
      const { source, ...rest } = r;
      return this.summary({ ...rest, readers: r.readers?.asked ?? 1, who: r.readers?.who, ...(source?.id ? { source: source.id } : {}) }, r.entries?.length ?? 0, r.readers?.ran ?? 0, false);
    } catch {
      return undefined;
    }
  }

  private summary(s: { id: string; state: ReadStateName; version: number; at: string; since: string; pages: ReadState["pages"]; readers: number; persons?: string[]; who?: ReadResult["readers"]["who"]; source?: string }, entries: number, done: number, app: boolean): AppRead {
    const who = whoForApp(s.who, false);
    // read to an end: as each reader says where every one does (feature read.readerState) — a reader of a long document
    // read in parts is done once its last part is, so done and the readers' states agree
    if (who?.length && who.length === s.readers && who.every((w) => w.state)) done = who.filter((w) => w.state === "done").length;
    return {
      id: s.id,
      state: s.state,
      version: s.version,
      at: s.at,
      since: s.since,
      files: new Set(s.pages.map((p) => p.file)).size,
      pages: s.pages.length,
      readers: s.readers,
      done,
      entries,
      ...(s.pages[0]?.name ? { name: s.pages[0].name } : {}),
      ...(s.persons?.[0] ? { person: s.persons[0] } : {}),
      from: app ? "app" : "research",
      ...(who ? { who } : {}),
      ...(s.source ? { source: s.source } : {}),
    };
  }
}

/** /status reads: those at work (with the seconds each is expected to take: expectSecs), and those ended in the last week. */
export function statusReads(seen: ReadingsSeen, agentNow: string, now = Date.now()): AppRead[] {
  return seen
    .all()
    .filter((r) => !FINAL_STATES.includes(r.read.state) || Date.parse(r.read.since) > now - STATUS_DAYS * DAY_MS)
    .map((r) => (r.state && !FINAL_STATES.includes(r.read.state) ? { ...r.read, expectSecs: expectOf(seen.root, r.state, agentNow) } : r.read));
}

/**
 * GET /reads: the last 90 days, and every reading no source of the research is of. inSource: a source of this tree —
 * the only one a reading can be of (its input, state and result are the tree's; the sync takes no other's) — and not
 * retracted (a sync undone, a source merged away): the reading is then to be come back to again.
 */
export function listedReads(tree: Tree, seen: ReadingsSeen, now = Date.now()): AppRead[] {
  const inSources = new Set(tree.list<Source>("source").flatMap((s) => (!s.retracted && typeof s.reading === "string" ? [s.reading] : [])));
  return seen
    .all()
    .map((r) => ({ ...r.read, inSource: inSources.has(r.read.id) }))
    .filter((r) => !r.inSource || Date.parse(r.at) > now - LIST_DAYS * DAY_MS);
}

/** What the readings the app asked this month cost (they run in no session of the agent). */
export function appReadSpend(root: string, month: string): { count: number; amount: number } {
  let count = 0;
  let usd = 0;
  const dir = readsDir(root);
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const id = f.endsWith(".json") ? f.slice(0, -5) : "";
    if (!READ_ID.test(id)) continue;
    const s = loadState(root, id);
    if (!s || s.from !== APP_READ_FROM || s.at.slice(0, 7) !== month) continue;
    // read: a reader began (one cancelled while queued read nothing)
    if (s.reports.length) count++;
    usd += s.reports.reduce((n, r) => n + (r.usd ?? 0), 0);
  }
  return { count, amount: Math.round(usd * 100) / 100 };
}

// ── whether a reading can start here ────────────────────────────────────────────────────────────────────────────

export interface ReadAccepts {
  ready: boolean;
  why: string | null;
  /** why limit: when the agent says its limit resets. */
  resets?: string;
  readers: 2;
  types: string[];
  max: number;
  pages: number;
  langs: string[];
  /** The seconds a reading of one document is expected to take with the agent of the research (expectSecs). */
  expectSecs?: number;
  /** ready: the readers the person may choose — agents, models, efforts — and what each reader reads with by default (spec 059). */
  choices?: ReadChoices;
  /** What a source read again that differs in a matter of fact becomes (read.sourceTask, the tree's): ask, always, never — POST <token>/sourceTask sets it. */
  sourceTask: "ask" | "always" | "never";
}

/**
 * What the app may ask to be read (accepts.read): none in an archive or a research waiting for its agent (it says
 * nothing of an agent); else whether a reader can start now, and why not — a machine's code the app says in its words.
 */
export function readAccepts(tree: Tree, settings: Settings, env: Env, seen?: ReadingsSeen, now = Date.now()): ReadAccepts | undefined {
  if (actsAsArchive(tree)) return undefined;
  const held = heldOf(tree, env, seen, now);
  const not = notReady(tree, settings, env, held);
  return {
    ready: !not,
    why: not?.why ?? null,
    ...(not?.resets ? { resets: not.resets } : {}),
    readers: 2,
    types: readableTypes(env),
    max: READ_MAX_BYTES,
    pages: DOC_PAGES,
    langs: readLangs(),
    ...(not ? {} : { expectSecs: expectSecs(tree.root, settings.agent(tree.config).value), choices: readChoices(tree, settings, env, settings.agent(tree.config).value, held) }),
    sourceTask: settings.readSourceTask(tree.config),
  };
}

/**
 * Why an agent's readers cannot start now, from the readings here: the last one of it that ended failed — out of its
 * limit (until it resets, else an hour) or not signed in (a while) — until another of it reads.
 */
function heldOf(tree: Tree, env: Env, seen: ReadingsSeen | undefined, now: number): AgentHeld {
  const ended = (seen ?? new ReadingsSeen(tree.root, env))
    .all()
    .map((r) => r.state)
    .filter((s): s is ReadState => !!s && FINAL_STATES.includes(s.state));
  const research = (s: ReadState) => s.agent;
  return (agent) => {
    // a reading's readers of this agent (one before strom kept each reader's: its agent; none known: the research's)
    const of = (s: ReadState) => {
      const mine = s.reports.filter((r) => r.version === s.version && (r.agent ?? research(s) ?? agent) === agent);
      return mine.length ? mine : undefined;
    };
    const last = ended.find((s) => of(s));
    if (!last) return undefined;
    const mine = of(last)!;
    if (mine.some((r) => r.outcome === "ok")) return undefined;
    const outcomes = mine.map((r) => r.outcome);
    const at = Date.parse(last.since);
    if (outcomes.includes("limit")) {
      const resets = mine.map((r) => r.resets).find((r): r is string => !!r && Date.parse(r) > 0);
      if (resets ? Date.parse(resets) > now : at + LIMIT_MS > now) return { why: "limit", ...(resets ? { resets } : {}) };
    } else if (outcomes.includes("auth") && at + AUTH_MS > now) return { why: "auth" };
    return undefined;
  };
}

function notReady(tree: Tree, settings: Settings, env: Env, held: AgentHeld): { why: string; resets?: string } | undefined {
  // started inside a sandbox no agent starts from (a bridge an agent of Codex started)
  if (sandboxOf(env)) return { why: "agent.sandbox" };
  if (!settings.shared()?.value) return { why: "shared.none" };
  const agent = settings.agent(tree.config).value;
  // (the agents' table of core, not the runners': a runner's module reaches the bridge, and so would come round to itself)
  const known = AGENTS.find((a) => a.id === agent);
  // its CLI missing where its desktop app is here (Claude without Claude Code in the terminal): the conversation goes on
  // in the app, the readers start only the CLI (core/agentcli.ts)
  if (agent !== "script" && (!known || !findAgent(known.command, env))) return { why: known && hasDesktopApp(agent, env) ? CLI_MISSING : "agent.none" };
  // the last reading of its readers that ended: the agent out of its limit, or not signed in — until another reads
  return held(agent);
}

// ── how long a reading takes ────────────────────────────────────────────────────────────────────────────────────

/** A reading's seconds before any of this agent's readers ended here (measured 2026-10-20 and 21): Grok's take minutes. */
export const READ_EXPECT_DEFAULT: Readonly<Record<string, number>> = { grok: 240 };
export const READ_EXPECT_OTHERS = 60;
/** The seconds a reading is expected to take with this agent before any of its readers ended here (any name: its own key only). */
export const readExpectDefault = (agent: string): number => (Object.hasOwn(READ_EXPECT_DEFAULT, agent) ? READ_EXPECT_DEFAULT[agent]! : READ_EXPECT_OTHERS);
/** A reader's time past this is no reader's (a journal written by hand, a clock gone wrong): never learned from. */
export const READER_MS_MAX = DAY_MS;
/** The readers of documents a reading's time is learned from: the last so many of the agent that read to an end. */
const EXPECT_LAST = 9;
const expectSeen = ofFolder(new Map<string, { key: string; secs: Map<string, number[]> }>());

/** How long this agent's readers of documents took here (.strom/metrics/readers.jsonl, nothing of the tree), oldest first. */
function readerSecs(root: string, agent: string): number[] {
  const file = path.join(metricsDir(root), "readers.jsonl");
  let key = "-";
  try {
    const st = fs.statSync(file);
    key = `${st.mtimeMs}:${st.size}`;
  } catch {
    return [];
  }
  let had = expectSeen.get(file);
  if (had?.key !== key) {
    const secs = new Map<string, number[]>();
    for (const r of readJournal(file)) {
      const ms = typeof r.wallMs === "number" ? r.wallMs : typeof r.ms === "number" ? r.ms : NaN;
      if (r.kind !== "document" || r.outcome !== "ok" || typeof r.agent !== "string" || !(ms >= 0 && ms <= READER_MS_MAX)) continue;
      secs.set(r.agent, [...(secs.get(r.agent) ?? []), ms / 1000].slice(-EXPECT_LAST));
    }
    had = { key, secs };
    expectSeen.set(file, had);
  }
  return had.secs.get(agent) ?? [];
}

/**
 * The seconds one reading is expected to take with this agent (`rounds`: its readers one after another, a long
 * document's parts beyond the readers at work at once): the median of its last readers of documents here, else what
 * the agent's readers took when measured — for the app to say a reading takes minutes, never a promise.
 */
export function expectSecs(root: string, agent: string, rounds = 1): number {
  const secs = readerSecs(root, agent).sort((a, b) => a - b);
  const mid = secs.length >> 1;
  const one = secs.length ? (secs.length % 2 ? secs[mid]! : (secs[mid - 1]! + secs[mid]!) / 2) : readExpectDefault(agent);
  return Math.max(1, Math.round(one * Math.max(1, rounds)));
}

/** A reading at work or queued: how long it is expected to take from its start (since, when it is reading). */
function expectOf(root: string, s: ReadState, agentNow: string): number {
  // each part of the document read by the first reader and the blind one, as many at once as the readers asked, three at least
  const jobs = Math.max(1, s.groups.length) * ((s.only === "blind" ? 0 : 1) + (s.readers > 1 ? 1 : 0));
  return expectSecs(root, s.agent ?? agentNow, Math.ceil(jobs / Math.max(3, s.readers)));
}

// ── the routes ──────────────────────────────────────────────────────────────────────────────────────────────────

/** What the bridge gives the readings (live.ts). */
export interface ReadBridge {
  root: string;
  env: Env;
  settings(): Settings;
  note(text: string): void;
  safely(req: http.IncomingMessage, res: http.ServerResponse, fn: () => void): void;
}

type Refusal = ReturnType<typeof refusal>;
const BODY_MAX = 16 * 1024;
/** The names of files sent to be read kept until they are asked (the last ones). */
const NAMES_KEPT = 200;

/**
 * The readings of the app: POST /read, /read/<id>/again, /read/<id>/cancel; GET /read/<id>, /read/<id>/page/<n>.jpg,
 * /reads; the queue read one at a time (tick, each tick of the bridge); what changed, for the event read.
 */
export class AppReadings {
  readonly seen: ReadingsSeen;
  /** Asked, its strom still queuing it (counted against the limits and the queue meanwhile). */
  private pending = 0;
  /** The strom started to read a queued one: when, how many times. */
  private readonly starting = new Map<string, { at: number; tries: number }>();
  private readonly told = new Map<string, string>();
  private primed = false;
  /** The name each file to read came under (X-Strom-Name of its last PUT): a file the research had already keeps its own. */
  private readonly names = new Map<string, string>();

  private readonly b: ReadBridge;
  constructor(b: ReadBridge) {
    this.b = b;
    this.seen = new ReadingsSeen(b.root, b.env);
  }

  /** A file sent to be read (PUT /media with X-Strom-Read) under its name in the app: the reading of it shown so (sent with no name: its record's own). */
  named(sha: string, name: string | undefined): void {
    this.names.delete(sha);
    // cleaned as strom document read --name cleans it: nothing left (only slashes, control characters) = no name
    const shown = name && shownName(name);
    if (shown) this.names.set(sha, shown);
    for (const old of this.names.keys()) {
      if (this.names.size <= NAMES_KEPT) break;
      this.names.delete(old);
    }
  }

  /** A reading of the app at work or queued (the bridge does not end idle meanwhile). */
  active(): boolean {
    return this.pending > 0 || this.appStates().some((s) => !FINAL_STATES.includes(s.state));
  }

  private appStates(): ReadState[] {
    return this.seen
      .all()
      .map((r) => r.state)
      .filter((s): s is ReadState => !!s && s.from === APP_READ_FROM);
  }

  answer(req: http.IncomingMessage, res: http.ServerResponse, origin: string | undefined, what: string, sub: string | undefined, act: string | undefined, rest: string | undefined): boolean {
    const id = sub ?? "";
    if (req.method === "POST" && what === "read" && !sub) this.post(req, res, origin, (body, tree) => this.asked(tree, body));
    else if (req.method === "POST" && what === "read" && act === "again" && !rest) this.post(req, res, origin, (body, tree) => this.again(tree, id, body));
    else if (req.method === "POST" && what === "read" && act === "cancel" && !rest) this.post(req, res, origin, (_body, tree) => this.cancel(tree, id), true);
    else if (req.method === "GET" && what === "read" && sub && !act) this.result(res, id);
    else if (req.method === "GET" && what === "read" && act === "page" && rest) this.page(res, id, rest);
    else if (req.method === "GET" && what === "reads" && !sub) this.list(res);
    else if (req.method === "POST" && what === "sources" && sub === "read" && !act) this.post(req, res, origin, (body, tree) => this.sourceAsked(tree, body));
    else return false;
    return true;
  }

  // ── reading ──

  private json(res: http.ServerResponse, code: number, body: unknown): void {
    if (res.headersSent) return;
    const retry = code === 429 || code === 503 ? (body as { retry?: number }).retry : undefined;
    res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...(retry ? { "Retry-After": String(retry) } : {}) }).end(JSON.stringify(body));
  }

  private none(id: string): { code: number; body: Refusal } {
    return { code: 404, body: refusal(`no reading ${id.slice(0, 40)} of the Strom app here`, "read.none", { id: id.slice(0, 40) }) };
  }

  private open(id: string): { tree: Tree; result: ReadResult } | undefined {
    if (!READ_ID.test(id)) return undefined;
    const tree = Tree.open(this.b.root, this.b.env);
    if (actsAsArchive(tree)) return undefined;
    const s = loadState(this.b.root, id) ?? this.waiting.get(id);
    if (s) return { tree, result: buildResult(tree, shown(s)) };
    try {
      const r = JSON.parse(fs.readFileSync(resultPath(this.b.root, id), "utf8")) as ReadResult;
      return r.id === id ? { tree, result: r } : undefined;
    } catch {
      return undefined;
    }
  }

  /** GET /read/<id>: its result, or what its readers wrote so far; each page's picture for the app. */
  private result(res: http.ServerResponse, id: string): void {
    const got = this.open(id);
    if (!got) {
      const n = this.none(id);
      return this.json(res, n.code, n.body);
    }
    const kept = resultForApp(got.result);
    const app = kept.source && FINAL_STATES.includes(kept.state) ? { ...kept, source: sourceReadForApp(got.tree, kept.source, id, this.b.settings().readSourceTask(got.tree.config)) } : kept;
    const who = whoForApp(app.readers.who, true);
    const r = { ...app, readers: { ...app.readers, ...(who ? { who } : {}) } };
    // at work or queued: how long it is expected to take from its start
    const s = FINAL_STATES.includes(got.result.state) ? undefined : loadState(this.b.root, id);
    const expect = s ? { expectSecs: expectOf(this.b.root, s, this.b.settings().agent(got.tree.config).value) } : {};
    this.json(res, 200, { ...r, ...expect, pages: r.pages.map((p) => ({ ...p, image: `read/${id}/page/${p.n}.jpg` })) });
  }

  /** GET /read/<id>/page/<n>.jpg: the page upright as a JPEG of 2000 px at most (a picture's of another format, a PDF's page too). */
  private page(res: http.ServerResponse, id: string, rest: string): void {
    const m = /^(\d{1,3})\.jpg$/u.exec(rest);
    const got = this.open(id);
    const p = m && got ? got.result.pages.find((x) => x.n === Number(m[1])) : undefined;
    if (!got || !p) {
      const n = got ? { code: 404, body: refusal(`no page ${rest.slice(0, 20)} of ${id}`, "read.no-page", { id, page: rest.slice(0, 20) }) } : this.none(id);
      return this.json(res, n.code, n.body);
    }
    const file = this.fileOf(got.tree, p.file);
    if (!file || !fs.existsSync(file)) return this.json(res, 410, refusal("the file of that page is not on this computer", "read.page-gone", { id, page: String(p.n) }));
    const view = makeView(got.tree, file, p.file, { max: PAGE_PX, ...(p.page > 1 ? { page: p.page } : {}) }, { kind: "whole" });
    const size = fs.statSync(view.file).size;
    res.writeHead(200, { "Content-Type": "image/jpeg", "Content-Length": String(size), "Cache-Control": "no-store" });
    fs.createReadStream(view.file)
      .on("error", () => res.destroy())
      .pipe(res);
  }

  private fileOf(tree: Tree, record: string): string | undefined {
    const shared = this.b.settings().shared()?.value;
    if (record.startsWith("M")) {
      const m = tree.get<Media>(record);
      return m && shared ? path.join(shared, m.file) : undefined;
    }
    const i = tree.get<Input>(record);
    return i ? inputPath(tree, i) : undefined;
  }

  /** GET /reads: the readings of the last 90 days and those no source is of yet, newest first. */
  private list(res: http.ServerResponse): void {
    const tree = Tree.open(this.b.root, this.b.env);
    if (actsAsArchive(tree)) return this.json(res, 404, refusal("this research reads no documents", "read.none"));
    this.json(res, 200, { reads: listedReads(tree, this.seen) });
  }

  // ── asking ──

  /**
   * A POST: from the app's pages alone, a research no newer strom wrote, no archive; its body a JSON object; then what
   * `ask` says — a command to run as the person's (its --json data made the answer), or the answer itself.
   */
  private post(req: http.IncomingMessage, res: http.ServerResponse, origin: string | undefined, ask: (body: Record<string, unknown>, tree: Tree) => Ask, anyState = false): void {
    if (!origin) {
      req.resume();
      return this.json(res, 403, refusal("only the Strom app may ask for a reading", "app.only"));
    }
    let text = "";
    let over = false;
    req.setEncoding("utf8"); // a letter cut between two chunks stays whole
    req.on("data", (c: string) => {
      if (text.length + c.length > BODY_MAX) over = true;
      else text += c;
    });
    req.on("end", () =>
      this.b.safely(req, res, () => {
        const newer = newerTree(this.b.root, this.b.env);
        if (newer) return this.json(res, 423, { ...refusal(newer.message, "locked"), reasonCode: newer.code, ...(newer.params ? { reasonParams: newer.params } : {}) });
        const tree = Tree.open(this.b.root, this.b.env);
        if (actsAsArchive(tree)) return this.json(res, 404, refusal("this research reads no documents", "read.none"));
        if (!anyState) {
          const accepts = readAccepts(tree, this.b.settings(), this.b.env, this.seen);
          if (accepts && !accepts.ready) return this.json(res, 503, { ...refusal(`no reader can start now (${accepts.why})`, "read.not-ready", { why: String(accepts.why) }), ...(accepts.resets ? { resets: accepts.resets } : {}), retry: 60 });
        }
        let body: Record<string, unknown> = {};
        try {
          const parsed: unknown = text.trim() ? JSON.parse(text) : {};
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
          body = parsed as Record<string, unknown>;
        } catch {
          over = true;
        }
        if (over) return this.json(res, 400, refusal(`the body: a JSON object of at most ${BODY_MAX / 1024} KB`, "read.bad-body"));
        const unfit = unfitBody(body);
        if (unfit) return this.json(res, 400, refusal(unfit, "read.bad-body"));
        const asked = ask(body, tree);
        if ("code" in asked) return this.json(res, asked.code, asked.body);
        this.run(asked, (code, out) => this.json(res, code, out));
      }),
    );
  }

  /** The queue full, a limit reached: refused (429 read.limit, with when to ask again). */
  private limited(): { code: number; body: Record<string, unknown> } | undefined {
    const waiting = this.appStates().filter((s) => !FINAL_STATES.includes(s.state)).length + this.pending;
    if (waiting >= 1 + READ_QUEUE_MAX) return { code: 429, body: { ...refusal(`${READ_QUEUE_MAX} readings wait already beside the one being read`, "read.limit", { per: "queue" }), retry: 60 } };
    const limits = appReadLimits(this.b.settings().readApp());
    const reached = limitReached(this.b.root, limits, this.pending);
    if (reached) return { code: 429, body: { ...refusal(`the Strom app asked ${reached.per === "hour" ? `${limits.hour} readings this hour` : `${limits.day} readings today`} (read.app)`, "read.limit", { per: reached.per, most: String(reached.per === "hour" ? limits.hour : limits.day) }), retry: reached.retry } };
    return undefined;
  }

  /** POST /read {files, readers, lang, person, note, region}: checked, queued as the person's. */
  private asked(tree: Tree, body: Record<string, unknown>): Ask {
    const bad = (why: string): Ask => ({ code: 400, body: refusal(`the body: ${why}`, "read.bad-body") });
    const files = body.files;
    if (!Array.isArray(files) || !files.length || !files.every((f) => typeof f === "string" && /^[0-9a-fA-F]{64}$/u.test(f))) return bad(`"files": the SHA-256 of each page's file, in order`);
    if (files.length > DOC_PAGES) return { code: 413, body: refusal(`at most ${DOC_PAGES} pages are read at once`, "read.pages", { pages: String(DOC_PAGES) }) };
    const readers = body.readers === undefined ? 1 : body.readers;
    if (readers !== 1 && readers !== 2) return bad(`"readers": 1 or 2`);
    const langs = readLangs();
    const lang = body.lang === undefined ? tree.lang : body.lang;
    if (typeof lang !== "string" || !langs.includes(lang)) return { code: 400, body: refusal(`"lang": one of ${langs.join(", ")}`, "read.lang", { lang: String(lang).slice(0, 12) }) };
    let person: string | undefined;
    if (body.person !== undefined && body.person !== null) {
      if (typeof body.person !== "string" || !/^[Pp]\d{1,9}$/u.test(body.person)) return bad(`"person": a person of the research, P…`);
      person = normId(body.person, "person");
      const p = tree.get<Person>(person);
      if (!p || p.type !== "person" || p.retracted) return { code: 404, body: refusal(`no person ${person} in this research`, "read.no-person", { person }) };
    }
    if (body.note !== undefined && body.note !== null && typeof body.note !== "string") return bad(`"note": text`);
    const note = typeof body.note === "string" ? body.note.replace(/[\p{Cc}]/gu, " ").trim().slice(0, 500) : "";
    let region: string | undefined;
    if (body.region !== undefined && body.region !== null) {
      const r = Array.isArray(body.region) && body.region.length === 4 && body.region.every((x) => typeof x === "number") ? parseRegion(body.region.join(",")) : undefined;
      if (!r || files.length > 1) return { code: 400, body: refusal(`"region": [x, y, w, h], fractions of the page from its top left — for a document of one file`, "read.region") };
      region = r.join(",");
    }
    const shared = this.b.settings().shared()?.value;
    const records: string[] = [];
    // each file under the name the app sent it with last, else its record's own (never its hash)
    const names: string[] = [];
    const types = readableTypes(this.b.env);
    for (const f of files as string[]) {
      const sha = f.toLowerCase();
      const known = knownOriginal(tree, shared, sha);
      if (!known) return { code: 404, body: refusal(`the research has no file ${sha} (PUT /media/${sha} first)`, "read.no-file", { sha }) };
      if (!known.file || !fs.existsSync(known.file)) return { code: 410, body: refusal(`the file ${sha} is not on this computer`, "read.no-file", { sha }) };
      // by what it is, whatever its name says; one of no known content by what it is kept as
      const mime = mimeOfContent(known.file) ?? known.mime;
      if (!types.includes(mime)) return { code: 415, body: refusal(`a reader reads no ${mime} here`, "read.type", { sha, mime }) };
      if (known.bytes > READ_MAX_BYTES) return { code: 413, body: refusal(`larger than a reading takes (${READ_MAX_BYTES / 1024 / 1024} MB)`, "read.large", { sha, mb: String(READ_MAX_BYTES / 1024 / 1024) }) };
      records.push(known.id);
      const name = this.names.get(sha);
      if (name) names.push(`--name=${records.length}:${name}`);
    }
    const w = this.withOf(tree, body.with, readers);
    if ("code" in w) return w;
    const limited = this.limited();
    if (limited) return limited;
    return {
      what: "a reading",
      args: ["document", "read", ...records, "--queue", "--readers", String(readers), "--into", lang, ...(person ? ["--person", person] : []), ...(note ? [`--note=${note}`] : []), ...(region ? [`--region=${region}`] : []), ...names, ...w.args],
      asked: "read",
      early: { readers, lang },
    };
  }

  /**
   * The readers the app chose (`with`: one item per reader, each field left out as by default), checked against what
   * /status offers: as options of strom document read / again, or why not (400 read.with, 409 read.agent).
   */
  private withOf(tree: Tree, raw: unknown, readers: number): { args: string[] } | { code: number; body: Record<string, unknown> } {
    if (raw === undefined || raw === null) return { args: [] };
    const settings = this.b.settings();
    const choices = readChoices(tree, settings, this.b.env, settings.agent(tree.config).value, heldOf(tree, this.b.env, this.seen, Date.now()));
    const c = checkWith(choices, raw, readers);
    if ("refused" in c) return { code: c.refused.code, body: { ...refusal(c.refused.why, c.refused.reason, c.refused.params), ...c.refused.params } };
    return { args: withArgs(c.with) };
  }

  /**
   * POST /sources/read {source, clip, readers, lang, with, taskChoice}: the record of a source read again from its
   * original here — its readers never shown its transcript — queued as the person's; the new reading kept beside the
   * source, held against its transcript when it ends. Where it differs in a matter of fact: taskChoice true (an app that
   * offers the person the choice, feature read.sourceTask) as read.sourceTask says (ask: the person decides, POST
   * /sources/<S…>/read/<D…>/task); without it (an older app) a task at once, as before. Nothing of the source changes.
   */
  private sourceAsked(tree: Tree, body: Record<string, unknown>): Ask {
    const bad = (why: string): Ask => ({ code: 400, body: refusal(`the body: ${why}`, "read.bad-body") });
    if (typeof body.source !== "string" || !/^[Ss]\d{1,9}$/u.test(body.source.trim())) return bad(`"source": a source of the research, S…`);
    const source = normId(body.source.trim(), "source");
    if (body.clip !== undefined && body.clip !== null && (typeof body.clip !== "string" || !/^(?:c[0-9a-f]{10}|input)$/u.test(body.clip))) return bad(`"clip": an excerpt's mark (_STROM_CLIP)`);
    const clip = typeof body.clip === "string" ? body.clip : undefined;
    const readers = body.readers === undefined ? 1 : body.readers;
    if (readers !== 1 && readers !== 2) return bad(`"readers": 1 or 2`);
    const langs = readLangs();
    const lang = body.lang === undefined ? tree.lang : body.lang;
    if (typeof lang !== "string" || !langs.includes(lang)) return { code: 400, body: refusal(`"lang": one of ${langs.join(", ")}`, "read.lang", { lang: String(lang).slice(0, 12) }) };
    const no = notAgain(tree, this.b.settings().shared()?.value, source, clip);
    if (no === "none") return { code: 404, body: refusal(`no source ${source} in this research`, "read.source.none", { source }) };
    if (no === "notext") return { code: 409, body: refusal(`${source} has no transcript to hold a new reading against`, "read.source.notext", { source }) };
    if (no === "noscan") return { code: 409, body: refusal(`${source} has no original here to read${clip ? ` (excerpt ${clip})` : ""}`, "read.source.noscan", { source, ...(clip ? { clip } : {}) }) };
    const running = readingOfSource(this.b.root, source) ?? [...this.waiting.values()].find((s) => s.source?.id === source)?.id;
    if (running) return { code: 409, body: { ...refusal(`${source} is being read again now (${running})`, "read.source.running", { source, read: running }), read: running } };
    const w = this.withOf(tree, body.with, readers);
    if ("code" in w) return w;
    const limited = this.limited();
    if (limited) return limited;
    return { what: `${source} read again`, args: ["document", "read", "--source", source, ...(clip ? [`--clip=${clip}`] : []), "--queue", "--readers", String(readers), "--into", lang, ...(body.taskChoice === true ? [] : ["--source-task", "always"]), ...w.args], asked: "read", early: { readers, lang, source } };
  }

  /** POST /read/<id>/again {readers}: the app's reading read again (after one reader: the blind second alone). */
  private again(tree: Tree, id: string, body: Record<string, unknown>): Ask {
    const s = READ_ID.test(id) ? loadState(this.b.root, id) : undefined;
    if (!s || s.from !== APP_READ_FROM) return this.none(id);
    if (!FINAL_STATES.includes(shown(s).state)) return { code: 409, body: refusal(`${id} is being read now`, "read.busy", { id }) };
    const readers = body.readers === undefined ? s.readers : body.readers;
    if (readers !== 1 && readers !== 2) return { code: 400, body: refusal(`the body: "readers": 1 or 2`, "read.bad-body") };
    const w = this.withOf(tree, body.with, readers);
    if ("code" in w) return w;
    const limited = this.limited();
    if (limited) return limited;
    return { what: `${id} again`, args: ["document", "again", id, "--queue", "--readers", String(readers), ...w.args], asked: "again" };
  }

  /** POST /read/<id>/cancel: its readers stopped (what they wrote stays), or a queued one cancelled. */
  private cancel(_tree: Tree, id: string): Ask {
    const s = READ_ID.test(id) ? loadState(this.b.root, id) : undefined;
    if (!s || s.from !== APP_READ_FROM) return this.none(id);
    return { what: `${id} cancelled`, args: ["document", "cancel", id] };
  }

  /**
   * The command run as the person's (forApp), its --json said as the answer. A new reading whose strom has not queued
   * it within ACCEPT_MS: accepted at once with the ID given to it (202), said as queued until it is; what its strom says
   * then is written to it (failed, why).
   */
  private run(asked: Command, answer: (code: number, body: Record<string, unknown>) => void): void {
    const { command, args } = stromLauncher();
    if (asked.asked) this.pending++;
    let counted = !!asked.asked;
    const uncount = () => {
      if (counted) this.pending--;
      counted = false;
    };
    const early = asked.early ? this.accepting(asked.early) : undefined;
    let replied = false;
    let timer: NodeJS.Timeout | undefined;
    const reply = (code: number, body: Record<string, unknown>) => {
      if (timer) clearTimeout(timer);
      if (replied) {
        // answered already: what its strom said is the reading's
        if (early) this.settled(early, code, body);
        return;
      }
      replied = true;
      if (early) this.waiting.delete(early.id);
      answer(code, body);
    };
    if (early) {
      timer = setTimeout(() => {
        if (replied) return;
        replied = true;
        this.b.note(`${asked.what} accepted, still being queued: ${early.id}`);
        answer(202, { read: early.id, state: "queued", version: 1, ...(early.source ? { source: early.source.id } : {}) });
      }, Number(this.b.env.STROM_READ_ACCEPT_MS ?? ACCEPT_MS));
      timer.unref?.();
    }
    const child: ChildProcess = spawn(command, [...args, ...asked.args, ...(early ? ["--id", early.id] : []), "--json"], { cwd: this.b.root, env: forApp(this.b.env, this.b.root), stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    let out = "";
    let err = "";
    child.stdout!.setEncoding("utf8"); // a letter cut between two chunks stays whole
    child.stdout!.on("data", (d: string) => (out += d));
    child.stderr!.setEncoding("utf8");
    child.stderr!.on("data", (d: string) => (err += d));
    child.on("error", (e) => {
      uncount();
      this.b.note(`${asked.what} not asked: ${errorText(e)}`);
      reply(500, refusal(errorSaid(e), "read.failed"));
    });
    child.on("close", (code) => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(out) as Record<string, unknown>;
      } catch {
        // said by the exit code
      }
      if (code === 0) {
        const id = String(data.id ?? "");
        try {
          if (asked.asked && READ_ID.test(id)) noteAsked(this.b.root, id, asked.asked);
        } finally {
          uncount();
        }
        if (asked.asked) {
          this.b.note(`${asked.what} queued: ${id}${data.version && Number(data.version) > 1 ? ` (version ${String(data.version)})` : ""}`);
          const source = (data.source as { id?: unknown } | undefined)?.id;
          reply(202, { read: id, state: String(data.state ?? "queued"), version: Number(data.version ?? 1), ...(typeof source === "string" ? { source } : {}) });
          this.dispatch();
        } else reply(200, { read: String(data.id ?? ""), state: String(data.state ?? ""), cancelled: data.cancelled === true });
        return;
      }
      uncount();
      const why = String(data.message ?? err.trim().split("\n").find((l) => l.startsWith("error:"))?.slice(6).trim() ?? `exit ${code}`);
      this.b.note(`${asked.what} not asked (exit ${code}): ${why}`);
      if (code === EXIT.locked) return reply(503, { ...refusal(why, "research.busy"), retry: 5 });
      const said = typeof data.code === "string" ? data.code : "";
      const params = data.params && typeof data.params === "object" ? Object.fromEntries(Object.entries(data.params as Record<string, unknown>).map(([k, v]) => [k, String(v)])) : {};
      // what the reading cannot read (a type, a PDF no system here draws, a picture not converted), too many pages
      if (/^read\.(type|pdf-render|heic|convert|page)/u.test(said)) return reply(415, refusal(why, said, params));
      if (said === "read.pages") return reply(413, refusal(why, said, params));
      // a source read again that cannot be (it went, its original, read again meanwhile), a reader the CLI has none of
      if (said === "read.source.none") return reply(404, refusal(why, said, params));
      if (/^read\.source\.(noscan|notext|running)$/u.test(said)) return reply(409, { ...refusal(why, said, params), ...(params.read ? { read: params.read } : {}) });
      if (said === "read.with") return reply(400, { ...refusal(why, said, params), ...params });
      reply(500, { ...refusal(why, "read.failed"), ...(said ? { reasonCode: said } : {}) });
    });
  }

  /** New readings accepted before their strom has queued them: said as queued meanwhile (GET /read/<id>). */
  private readonly waiting = new Map<string, ReadState>();

  /** A new reading's ID given beforehand, and what it is said as until its strom has queued it. */
  private accepting(e: NonNullable<Command["early"]>): ReadState {
    const at = new Date().toISOString();
    const s: ReadState = { id: newReadId(), state: "queued", version: 1, readers: e.readers, lang: e.lang, pages: [], groups: [], reports: [], ...(e.source ? { source: { id: e.source } } : {}), at, since: at, from: APP_READ_FROM };
    this.waiting.set(s.id, s);
    return s;
  }

  /** What the strom of a reading accepted early said: queued (its own state now), or not — written failed, why. */
  private settled(s: ReadState, code: number, body: Record<string, unknown>): void {
    this.waiting.delete(s.id);
    if (code === 202 || loadState(this.b.root, s.id)) return;
    const why = String(body.error ?? body.text ?? body.reason ?? "its strom did not queue it");
    try {
      saveState(this.b.root, { ...s, state: "failed", since: new Date().toISOString(), error: why });
    } catch (e) {
      this.b.note(`${s.id}: not written as failed: ${(e as Error).message}`);
    }
  }

  // ── the queue ──

  /**
   * Each tick of the bridge: no reading of the app at work, the oldest queued one read — by a strom of its own detached
   * from the bridge (it outlives a bridge started again). One whose strom did not begin is started again, three times
   * at most, then failed. What changed since the last tick: for the event read.
   */
  tick(): AppRead[] {
    const all = this.dispatch();
    const changed: AppRead[] = [];
    for (const { read } of all) {
      const key = JSON.stringify(read);
      if (this.told.get(read.id) === key) continue;
      this.told.set(read.id, key);
      // as they were when this bridge began: in its first /status already, never said again
      if (this.primed) changed.push(read);
    }
    this.primed = true;
    return changed;
  }

  /** No reading of the app at work: the oldest queued one read. The readings as they are now. */
  dispatch(): { read: AppRead; state?: ReadState }[] {
    const all = this.seen.all();
    const app = all.map((r) => r.state).filter((s): s is ReadState => !!s && s.from === APP_READ_FROM);
    const now = Date.now();
    for (const [id, st] of this.starting) if (!app.some((s) => s.id === id && s.state === "queued" && !s.pid) && now - st.at > START_WAIT_MS) this.starting.delete(id);
    const atWork = app.some((s) => !FINAL_STATES.includes(s.state) && (s.pid ? alive(s.pid) : this.startedLately(s.id, now)));
    if (!atWork) {
      const next = app.filter((s) => s.state === "queued" && !s.pid).sort((a, b) => a.since.localeCompare(b.since) || a.id.localeCompare(b.id))[0];
      if (next) this.start(next, now);
    }
    return all;
  }

  private startedLately(id: string, now: number): boolean {
    const st = this.starting.get(id);
    return !!st && now - st.at < START_WAIT_MS;
  }

  private start(s: ReadState, now: number): void {
    const was = this.starting.get(s.id);
    if (was && now - was.at < START_WAIT_MS) return;
    const tries = (was?.tries ?? 0) + 1;
    if (tries > START_TRIES) {
      // never begun: failed, said why (the bridge reads the next)
      saveState(this.b.root, { ...s, state: "failed", since: new Date().toISOString(), error: "its reader could not start" });
      this.starting.delete(s.id);
      this.b.note(`${s.id}: its reader did not start (${START_TRIES} tries): failed`);
      return;
    }
    this.starting.set(s.id, { at: now, tries });
    const { command, args } = stromLauncher();
    const child = spawn(command, [...args, "document", "read", s.id, "--json"], { cwd: this.b.root, env: forApp(this.b.env, this.b.root), stdio: "ignore", detached: true, windowsHide: true });
    child.on("error", (e) => this.b.note(`${s.id}: its reader not started: ${e.message}`));
    child.unref();
    this.b.note(`${s.id}: read now${tries > 1 ? ` (try ${tries})` : ""}`);
  }
}

interface Command {
  what: string;
  args: string[];
  /** A new reading, one again: counted against the limits. */
  asked?: "read" | "again";
  /** A new reading: what it is said with when it is accepted before its strom has queued it (ACCEPT_MS). */
  early?: { readers: number; lang: string; source?: string };
}
type Ask = Command | { code: number; body: Record<string, unknown> };
