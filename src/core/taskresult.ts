// The result of a task handed over (spec 201 U4, K2.1, K3.7): what the small research holds more than, or other than,
// the package it was opened from, as one ZIP file for whoever handed the task over. Always the whole difference: the
// second result holds the first one, so none of them has to come. packResult says what would go (read only),
// writeTaskResult writes it: the file and what the research remembers of it, both or neither.
//
//   strom-task.json      the manifest (TaskResultManifest)
//   records.json         the new and the changed records, whole, in the canonical form
//   media/<sha256>.<ext> the new images and materials a record that goes uses
//   texts/<path>         to the person's own computer alone: the notes kept beside the new sources
//   README.txt           what it is and what to do with it
//
// Compared is what may go out of here, on both sides (core/handfields.ts): the state of the queue, sessions, who did it
// on which device never make a change, nor does how a file is written (CRLF). Both sides stand in the schema of this
// strom; the hashes in `changed` are of the records as they came, in the schema named beside them.
//
// Never in it: sessions, settings, leaves given to archives, the seal's key, logins, a path of the disk, the name or the
// ID of the small research, the new name of a record of whom only the name came (the other research has the right one).
// What raises the format: core/taskpack.ts.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { StromError, UsageError } from "./errors.ts";
import * as git from "./git.ts";
import { ending, OFF, outgoing, ownText, type Audience, type Living } from "./handfields.ts";
import { idOrder } from "./idorder.ts";
import { readFileRetrying, removeRetrying, stringifyCanonical } from "./json.ts";
import { inputPath } from "./media.ts";
import { recordsFrom } from "./migrate.ts";
import { RECORD_TYPES, SCHEMA_VERSION, TASK_PACK_IDS_FROM, type AnyRecord, type Event, type Input, type Media, type Person, type RecordSet, type RecordType, type Session, type Source, type Task } from "./model.ts";
import { isScan } from "./pack.ts";
import { displayName } from "./people.ts";
import { openSessions } from "./session.ts";
import { answersCame, handedIds, handedName } from "./smalltree.ts";
import { byTypeAndNumber, notToPassOn, within, type CutFile } from "./taskcut.ts";
import { foundCommit, handoverToken, type FoundHandover } from "./taskfound.ts";
import { NOBODY } from "./taskopen.ts";
import { fileThere, mediaName, NEEDS_TASKS, notesOf, sha256, TASK_PACK_LIMITS as MAX, TASK_RESULT_FORMATS, TASK_RESULT_KIND, writeZip } from "./taskpack.ts";
import { handedWork, isOver, madeHere, partOf, type HandedWork } from "./taskwork.ts";
import { factIds, VERSION, type Tree } from "./tree.ts";
import { settledRecord, validateRecord } from "./validate.ts";

/** A record or a fact that came with the package, or went in an earlier result, and holds no more here. */
export interface TakenBack {
  id: string;
  /** The person or the family of the fact. */
  of?: string;
  reason: string;
  /** Merged into this one. */
  into?: string;
}

export interface TaskResultManifest {
  kind: typeof TASK_RESULT_KIND;
  format: number;
  minFormat: number;
  needs: string[];
  /** The schema of the records. */
  schema: number;
  strom: string;
  created: string;
  /** The hand-over it is of: its number, the word that proves it, the hash of the package's records, the schema they came in. */
  handover: { id: string; token: string; pack: string; schema: number };
  /** The same work written twice has one id; `seq` grows with each result, a later one holds all of those before. */
  result: { id: string; seq: number; finished: boolean; summary: string; left: string };
  task: string;
  /** The records that came and are different now: the hash of each as it came; `sent`, where it was sent in another shape. */
  changed: Record<string, { base: string; sent?: string }>;
  new: string[];
  removed: TakenBack[];
  /** What the strom here did not take of the package: whoever worked on the task did not see it. */
  leftOut?: string[];
  /**
   * Of several tasks handed over in one file (`needs`: NEEDS_TASKS): those this result is of, each with its own words —
   * `n`: the result that first said them; one that went back before is in every later one. `result` says then only
   * whether all of the hand-over is done. `of`: whose work a record is, where that is known.
   */
  tasks?: { id: string; finished: boolean; summary: string; left: string; n: number }[];
  of?: Record<string, string[]>;
  records: { count: number; sha256: string };
  media: { id: string; file: string; sha256: string; bytes: number; mime: string }[];
  texts?: string[];
}

/** An image that would belong to the result and does not go: its archive's terms, its file not on this computer. */
export interface StaysHere {
  id: string;
  why: "archive" | "missing";
  host?: string;
}

export interface ResultCounts {
  sources: number;
  scans: number;
  people: number;
  factsAdded: number;
  factsChanged: number;
  found: number;
  notFound: number;
  /** Other new records, other changed ones. */
  otherNew: number;
  otherChanged: number;
  removed: number;
}

/** A fact (or a name: without an id) of a person or a family, new or changed. */
export interface FactSaid {
  of: string;
  id?: string;
  changed?: true;
}

/** One of several tasks handed over in one file, in a result. */
export interface ReturnedTask {
  id: string;
  finished: boolean;
  summary: string;
  left: string;
  /** The result that first says this of it: this one, or an earlier. */
  n: number;
  /** Whether it was in an earlier result: it goes again unasked. */
  before: boolean;
  agentDone: boolean;
  /** What the sessions here said of it, by which its words are the same as before. */
  work: string;
}

/** What would go back, before anything is written. */
export interface TaskResult {
  handover: FoundHandover;
  audience: Audience;
  /** Several tasks handed over together: those that go, and those that stay handed over; `ownersOf`: whose work a record is. */
  tasks?: ReturnedTask[];
  waits?: { id: string; done: boolean }[];
  ownersOf?: Record<string, string[]>;
  finished: boolean;
  summary: string;
  left: string;
  /** Whether the session here ended it as done, whatever the person says. */
  agentDone: boolean;
  changed: TaskResultManifest["changed"];
  new: string[];
  removed: TakenBack[];
  count: number;
  /** The bytes of records.json. */
  records: string;
  /** The schema the package's records came in. */
  schema: number;
  files: CutFile[];
  notes: { name: string; text: string }[];
  stays: StaysHere[];
  /** New images no record uses. */
  unused: string[];
  counts: ResultCounts;
  /** The facts and names added or changed, one by one, of records that came along. */
  facts: FactSaid[];
  /** Its number: that of the last result when nothing came since. */
  seq: number;
  /** The last result said the same. */
  same: boolean;
  /** Its content, by which two results are one. */
  of: string;
  /** Its content without the words done and left: what the work here made. */
  work: string;
  bytes: number;
  /** Nothing differs from the package, nobody worked on it. */
  nothing: boolean;
}

// ------------------------------------------------------------------------------------------------------- what came

interface Came {
  records: Map<string, AnyRecord>;
  /** The hash of each as it came, in the schema of then. */
  hashes: Map<string, string>;
  schema: number;
  notes: Map<string, string>;
}

const RECORD_FILE = new RegExp(`^data/(?:${Object.values(RECORD_TYPES).map((t) => t.dir).join("|")})/[A-Z]+\\d+\\.json$`, "u");
const eol = (text: string): string => text.replace(/\r\n?/gu, "\n");

/** The research as the package was opened into it: its first commit with the task, by the schema of this strom. */
function cameWith(tree: Tree, task: string, since?: string): Came {
  const lost = () =>
    new StromError(`the history of this research does not hold how ${task} came: what was done here cannot be told from it`, {
      hint: "open the package once more on this computer; what was found here stays in this research",
      code: "task.return-base",
      params: { task },
    });
  const rev = since ?? foundCommit(tree);
  if (!rev) throw lost();
  const names = git.listFiles(tree.root, rev, "data").filter((f) => RECORD_FILE.test(f));
  const notes = git.listFiles(tree.root, rev, "notes");
  const got = git.showFiles(tree.root, rev, ["strom.json", ...names, ...notes]);
  let schema: number;
  let raw: AnyRecord[];
  try {
    schema = (JSON.parse(got.get("strom.json")!) as { schema: number }).schema;
    raw = names.map((f) => JSON.parse(got.get(f)!) as AnyRecord);
  } catch {
    throw lost();
  }
  const hashes = new Map(raw.map((r) => [r.id, sha256(stringifyCanonical(settledRecord(r)))]));
  const records = recordsFrom(raw, schema) as AnyRecord[];
  return { records: new Map(records.map((r) => [r.id, r])), hashes, schema, notes: new Map(notes.map((f) => [f.slice("notes/".length).normalize("NFC"), eol(got.get(f) ?? "")])) };
}

/**
 * The research as it stood at the last result, of several tasks, cut to what that result had: what the tasks not in it
 * had written lay here already and did not go — it is new in the one they are in. `first`: the records as they came.
 */
function lastHad(at: Came, first: ReadonlyMap<string, AnyRecord>, h: NonNullable<Tree["config"]["handover"]>, work: HandedWork): void {
  const { new: made, had: brought, byFact } = h.returned!;
  const sent = new Set([...made, ...(brought ?? [])]);
  const never = new Set(h.tasks!.filter((t) => !t.returned).map((t) => t.id));
  for (const [id, r] of [...at.records]) {
    const was = first.get(id);
    if (!was && !sent.has(id)) at.records.delete(id);
    // (a result of an older strom did not say which facts it had)
    else if (byFact && was && !sent.has(id)) at.records.set(id, was);
    else if (byFact && events(r).length) {
      const before = new Map(events(was).map((e) => [e.id, e]));
      const kept = events(r).flatMap((e) => (madeHere(e.id) ? (sent.has(e.id) ? [e] : []) : before.has(e.id) && work.factOnlyOf(id, e.id, never) ? [before.get(e.id)!] : [e]));
      at.records.set(id, { ...r, events: kept } as AnyRecord);
    }
  }
}

// ----------------------------------------------------------------------------------------------------- what differs

/** Kinds that never go back: the sessions here, and the research the task was put into here. */
const STAY: ReadonlySet<RecordType> = new Set(["session", "research"]);
/** Over with here: nobody there is to be offered it as work. */
const over = (r: AnyRecord): boolean => r.type === "task" && (r.state === "done" || r.state === "dropped");
type WithEvents = AnyRecord & { events?: Event[] };
const events = (r: AnyRecord | undefined): Event[] => (r as WithEvents | undefined)?.events ?? [];
const eventOff = (e: Event): boolean => !!e.retracted || e.status === "retracted";

/** What makes a record another one: not when it was written, nor how strom here saw its file. */
function gist(r: AnyRecord): string {
  const { created: _c, updated: _u, ...rest } = r;
  if (r.type === "media" || r.type === "input") {
    const { file: _f, mime: _m, size: _s, ...own } = rest as Partial<Media>;
    return stringifyCanonical(own);
  }
  return stringifyCanonical(rest);
}

/** The images and the materials something names. */
function filesIn(v: unknown, out: Set<string>): void {
  if (typeof v === "string") return void (/^[MI]\d{4,}$/u.test(v) && out.add(v));
  if (Array.isArray(v)) return v.forEach((x) => filesIn(x, out));
  if (v && typeof v === "object") for (const x of Object.values(v)) filesIn(x, out);
}

const count = <T>(of: Iterable<T>, ok: (x: T) => boolean): number => [...of].filter(ok).length;

function factsOf(was: AnyRecord, now: AnyRecord): FactSaid[] {
  const before = new Map(events(was).map((e) => [e.id, stringifyCanonical(e)]));
  const facts = events(now).flatMap((e): FactSaid[] => (!before.has(e.id) ? [{ of: now.id, id: e.id }] : before.get(e.id) !== stringifyCanonical(e) ? [{ of: now.id, id: e.id, changed: true }] : []));
  const names = (r: AnyRecord) => (r.type === "person" ? r.names.map((n) => stringifyCanonical(n)) : []);
  const [a, b] = [names(was), names(now)];
  const more = Math.max(0, b.length - a.length);
  const other = Math.max(0, count(b, (n) => !a.includes(n)) - more);
  return [...facts, ...Array.from({ length: more }, (): FactSaid => ({ of: now.id })), ...Array.from({ length: other }, (): FactSaid => ({ of: now.id, changed: true }))];
}

/** What the person says of the task as they return it: done, or what is left. */
export interface ReturnSaid {
  done: boolean;
  left?: string;
}

/** Which of several tasks goes back, with what the person says of it (none: as the last session ended it). */
export interface ReturnTask {
  id: string;
  said?: ReturnSaid;
}

/**
 * The tasks that go back of those handed over in one file: the ones asked for, else those done here — and always those
 * an earlier result had, a later one holds all of those before.
 */
function goingBack(tree: Tree, h: FoundHandover, asked: readonly ReturnTask[] | undefined): ReturnTask[] {
  const all = h.tasks!;
  const none = asked?.find((a) => !all.some((t) => t.id === a.id));
  if (none)
    throw new UsageError(`${none.id} is none of the tasks handed over here`, {
      hint: `they are ${all.slice(0, 20).map((t) => t.id).join(" ")}${all.length > 20 ? ` +${all.length - 20}` : ""}`,
      code: "task.return-task",
      params: { task: none.id },
    });
  return all.flatMap((t): ReturnTask[] => {
    const a = asked?.find((x) => x.id === t.id);
    return a || t.returned || (!asked && isOver(tree.get<Task>(t.id))) ? [a ?? { id: t.id }] : [];
  });
}

/** The most characters of what is left, as the person writes it. */
export const LEFT_MAX = 2000;

/**
 * What of the small research goes back, as it goes: read only. A session at work in it: refused. Whether the task is
 * done is the person's to say (`said`); unsaid, it is what they said of the same work before, else what the last session
 * here ended with. `since`: told from that commit instead of from what came (what is new since the last result).
 * `tasks`: of several handed over in one file, the ones that go back now (goingBack) — with them goes their own work and
 * nobody's in particular (core/taskwork.ts), the rest stays handed over.
 */
export function packResult(tree: Tree, o: { shared?: string; said?: ReturnSaid; since?: string; tasks?: readonly ReturnTask[] }): TaskResult {
  const h = tree.config.handover;
  if (!h) throw notSmall();
  const open = openSessions(tree)[0];
  if (open)
    throw new UsageError(`${(h.tasks && open.task) || h.task} is being worked on now (${open.id}): its result is written once the session is closed`, {
      hint: `strom session close ${open.id} --done "<what came of it>" --next "<what is left>"`,
      code: "task.return-session",
      params: { task: (h.tasks && open.task) || h.task, session: open.id },
    });
  const handed = new Set(handedIds(tree));
  const going = h.tasks ? goingBack(tree, h, o.tasks) : undefined;
  const others = new Set(going ? [...handed].filter((id) => !going.some((g) => g.id === id)) : []);
  const work = going && handedWork(tree);
  const came = cameWith(tree, h.task, o.since);
  if (o.since !== undefined && work) lastHad(came, cameWith(tree, h.task).records, h, work);
  const audience: Audience = h.for === "own" ? "own" : "other";
  const living: Living = { ...NOBODY, ...(tree.config.id ? { tree: tree.config.id } : {}) };
  const onlyName = new Set([...h.stubs, ...h.hidden]);
  // the answers that came with the task are the other research's
  const own = (r: AnyRecord): AnyRecord => {
    if (!handed.has(r.id)) return r;
    const { answers: all, ...rest } = r as Task;
    const here = (all ?? []).slice(answersCame(tree, r.id));
    return here.length ? { ...rest, answers: here } : rest;
  };
  // a version written here after its story was approved waits beside it (Story.draft): what goes back is these last words
  const told = (r: AnyRecord): AnyRecord => {
    const story = (r as Person).story;
    if (!story?.draft || story.draft.text === (came.records.get(r.id) as Person | undefined)?.story?.draft?.text) return r;
    return { ...r, story: { ...story.draft, status: "draft" } } as AnyRecord;
  };
  const out = (r: AnyRecord): AnyRecord | undefined => outgoing(told(r), audience, living).record;

  // ---- everything here as it would go, what is new only when something uses it
  const raw = new Map<string, AnyRecord>();
  const now = new Map<string, AnyRecord>();
  for (const type of Object.keys(RECORD_TYPES) as RecordType[]) {
    if (STAY.has(type)) continue;
    for (const r of tree.list<AnyRecord>(type)) {
      raw.set(r.id, r);
      if (OFF(r) || (!came.records.has(r.id) && over(r))) continue;
      const x = out(own(r));
      if (x) now.set(r.id, x);
    }
  }
  // of several tasks only some go: what the others alone wrote stays here, as if it were not written yet — a fact of
  // theirs in a record that goes too: one made here is not in it, one that came is as it came
  const without = (r: AnyRecord, apart: ReadonlySet<string>): AnyRecord => {
    const was = new Map(events(came.records.get(r.id)).map((e) => [e.id, e]));
    return { ...r, events: events(r).flatMap((e) => (!apart.has(e.id) ? [e] : !madeHere(e.id) && was.has(e.id) ? [was.get(e.id)!] : [])) } as AnyRecord;
  };
  // (what an earlier result had is in this one as well; one that did not tell the facts apart had the whole record)
  const sent = new Set((h.returned?.had ?? []).filter((id) => /^E/u.test(id) || !h.returned!.byFact));
  const part = work && partOf(work, raw, new Set(going!.map((g) => g.id)), others, { sent, without });
  const goes = part?.goes;
  if (part)
    for (const id of new Set([...raw.values()].flatMap((r) => (factIds(r).some((f) => part.apart.has(f)) ? [r.id] : [])))) {
      const r = without(raw.get(id)!, part.apart);
      raw.set(id, r);
      const x = now.has(id) ? out(own(r)) : undefined;
      if (x) now.set(id, x);
      const was = came.records.get(id);
      if (was) came.records.set(id, without(was, part.apart));
    }
  if (goes) {
    // what an earlier result had is in this one as well
    for (const id of h.returned?.new ?? []) goes.add(id);
    for (const id of [...now.keys()]) if (!going!.length || !goes.has(id)) now.delete(id);
  }
  const files = new Map<string, CutFile>();
  const stays: StaysHere[] = [];
  const unused: string[] = [];
  const used = new Set<string>();
  for (const [id, x] of now) if (came.records.has(id) || (x.type !== "media" && x.type !== "input")) filesIn({ ...x, id: "" }, used);
  const ofSource = new Map<string, Source[]>();
  for (const x of now.values()) if (x.type === "source") for (const id of [...(x.media ?? []), ...(x.clips ?? []).map((c) => c.media)]) ofSource.set(id, [...(ofSource.get(id) ?? []), x]);
  for (const [id, x] of [...now].sort(([a], [b]) => idOrder(a, b))) {
    if (came.records.has(id) || (x.type !== "media" && x.type !== "input")) continue;
    const r = raw.get(id) as Media | Input;
    // a material says itself whom it is of
    if (!used.has(id) && !(r.type === "input" && (r.source || r.persons?.length || r.families?.length || r.links?.length))) {
      now.delete(id);
      if (r.type === "media") unused.push(id);
      continue;
    }
    const at = r.type === "input" ? inputPath(tree, r) : o.shared ? path.join(o.shared, ...r.file.split("/")) : undefined;
    const st = at ? fs.statSync(at, { throwIfNoEntry: false }) : undefined;
    const host = r.type === "media" && audience === "other" ? restricted(tree, r, ofSource.get(id) ?? [], o.shared) : undefined;
    if (host || !at || !st?.isFile()) {
      if (r.type === "input" && !r.file) continue; // it never had one
      stays.push({ id, why: host ? "archive" : "missing", ...(host ? { host } : {}) });
      if (r.type === "media") now.delete(id);
      else delete (x as Input).file;
      continue;
    }
    const sha = r.sha || sha256(readFileRetrying(at));
    const f: CutFile = { id, file: at, sha, ext: ending(at), bytes: st.size, mime: r.mime ?? "application/octet-stream", of: (ofSource.get(id) ?? []).map((s) => s.id) };
    files.set(id, f);
    if (x.type === "input") Object.assign(x, { sha, file: `media:media/${sha.slice(0, 2)}/${sha.slice(2, 4)}/${sha}${f.ext}` });
  }

  // ---- the two sides, each naming only what whoever reads it has
  const there = new Map<string, AnyRecord>([...came.records, ...now]);
  const nameOf = (id: string): string | undefined => {
    const p = raw.get(id);
    return p?.type === "person" ? displayName(p) : undefined;
  };
  const whole = (x: AnyRecord, of: AnyRecord): AnyRecord => {
    // what a table of fields leaves to the caller: whose work it was, the research of the task
    if (x.type === "search" && of.type === "search" && of.task) x = { ...x, task: of.task };
    if (x.type === "task" && of.type === "task" && of.research && came.records.has(of.research)) x = { ...x, research: of.research };
    return within(x, there, nameOf);
  };
  const changed: TaskResult["changed"] = {};
  const made: string[] = [];
  const removed: TakenBack[] = [];
  const records: AnyRecord[] = [];
  const facts: FactSaid[] = [];
  let otherChanged = 0;
  // (told from the last result itself: what stood then is what it came with)
  const had = new Set(o.since === undefined ? (h.returned?.had ?? []) : []);
  // a fact taken back here: said with its reason, never only missing — one an earlier result brought too
  const factsBack = (id: string, was: AnyRecord | undefined): void => {
    for (const e of events(raw.get(id)))
      if (eventOff(e) && (had.has(e.id) || events(was).some((w) => w.id === e.id && !eventOff(w)))) removed.push({ id: e.id, of: id, reason: ownText(e.retracted?.reason ?? "", living, audience) });
  };
  for (const [id, x] of now) {
    const was = came.records.get(id);
    const is = whole(x, raw.get(id)!);
    if (!was) {
      made.push(id);
      records.push(is);
      factsBack(id, undefined);
      continue;
    }
    const before = whole(out(own(was)) ?? was, was);
    if (is.type === "person" && before.type === "person" && onlyName.has(id)) is.names = before.names;
    if ((is.type === "media" || is.type === "input") && "file" in before) is.file = before.file;
    factsBack(id, was);
    // (one an earlier result changed and that is as it came again: the reader of both learns it is so)
    if (gist(is) === gist(before) && !had.has(id)) continue;
    const sent = h.sent?.[id];
    changed[id] = { base: came.hashes.get(id)!, ...(sent ? { sent } : {}) };
    records.push(is);
    const f = factsOf(before, is);
    facts.push(...f);
    if (!f.length && !handed.has(id)) otherChanged++;
  }
  const gone = (id: string): void => {
    const r = raw.get(id) as (AnyRecord & { retracted?: { reason?: string }; mergedInto?: string }) | undefined;
    const reason = r?.retracted?.reason ?? (r && over(r) ? (r as Task).state : "");
    removed.push({ id, reason: ownText(reason, living, audience), ...(r?.mergedInto ? { into: r.mergedInto } : {}) });
  };
  for (const [id, r] of came.records) if (!STAY.has(r.type) && !now.has(id) && (!goes || (going!.length && goes.has(id)))) gone(id);
  // an earlier result had it, this one does not: the reader of both learns why
  if (o.since === undefined) for (const id of h.returned?.new ?? []) if (!now.has(id)) gone(id);

  records.sort(byTypeAndNumber);
  for (const r of records) {
    const wrong = validateRecord(r)[0];
    if (wrong && !validateRecord(raw.get(r.id)!).length)
      throw new UsageError(`${r.id} cannot go with the result of ${h.task}: ${wrong.path} ${wrong.message}`, { hint: "strom check", code: "task.return-record", params: { task: h.task, id: r.id } });
  }

  // ---- its words: those of the last session that ended here
  const last = tree.list<Session>("session").filter((s) => s.state === "closed").sort((a, b) => ((a.ended ?? "") < (b.ended ?? "") ? -1 : (a.ended ?? "") > (b.ended ?? "") ? 1 : idOrder(a.id, b.id))).at(-1);
  const task = raw.get(h.task) as Task | undefined;
  const agentDone = task?.state === "done";
  const words = (s: string | undefined) => ownText((s ?? "").trim(), living, audience);
  const seqNow = (h.returned?.seq ?? 0) + 1;
  const tasks = going?.map((g) => wordsOf(g, { task: raw.get(g.id) as Task | undefined, last: work!.sessions(g.id).at(-1), was: h.tasks!.find((t) => t.id === g.id)!.returned, seq: seqNow, words }));
  const summary = tasks ? "" : words(last?.summary || (agentDone ? task.result : undefined));
  // of a finished task too: what the session saw to be done next is a find of its own
  const next = tasks ? "" : words(last?.next);

  const newSources = made.filter((id) => now.get(id)!.type === "source");
  const cut = [...files.values()];
  const notes = audience === "own"
    ? notesOf(tree, { images: new Set([...there.values()].filter((r) => r.type === "media").map((r) => r.id)), named: new Set([...(going?.map((g) => g.id) ?? [h.task]), ...[...there.values()].filter((r) => r.type === "source").map((r) => r.id)]), living })
        .filter((n) => came.notes.get(n.name) !== n.text)
    : [];
  const text = stringifyCanonical(records);
  made.sort(idOrder);
  removed.sort((a, b) => idOrder(a.of ?? a.id, b.of ?? b.id) || idOrder(a.id, b.id));
  const content = { records: text, changed, new: made, removed, summary, notes, files: cut.map((f) => f.sha) };
  const did = sha256(stringifyCanonical({ ...content, next, agentDone, ...(tasks ? { tasks: tasks.map((t) => [t.id, t.work]) } : {}) }));
  const before = h.returned?.work === did && h.returned.finished !== undefined ? h.returned : undefined;
  // of several: the whole of the hand-over is done
  const finished = tasks ? tasks.length === handed.size && tasks.every((t) => t.finished) : o.said ? o.said.done : (before?.finished ?? agentDone);
  // what a session that did not finish it left to do is not left once the person says it is done
  const left = tasks ? "" : o.said ? (o.said.done ? (agentDone ? next : "") : words(o.said.left)) : (before?.left ?? next);
  const of = sha256(stringifyCanonical({ ...content, finished, left, ...(tasks ? { tasks: tasks.map(({ id, finished, summary, left }) => ({ id, finished, summary, left })) } : {}) }));
  const same = h.returned?.of === of;
  if (same) for (const t of tasks ?? []) t.n = Math.min(t.n, h.returned!.seq);
  const newOf = (type: RecordType) => made.map((id) => now.get(id)!).filter((r) => r.type === type);
  const searches = newOf("search") as Extract<AnyRecord, { type: "search" }>[];
  const notFound = count(searches, (s) => s.result === "negative");
  const counted: ReadonlySet<RecordType> = new Set(["source", "person", "search", "media"]);
  const bytes = new Map(cut.map((f) => [f.sha, f.bytes]));
  return {
    handover: h, audience,
    ...(tasks
      ? {
          tasks, waits: [...others].map((id) => ({ id, done: isOver(tree.get<Task>(id)) })),
          ownersOf: Object.fromEntries([...new Set([...records.flatMap((r) => [r.id, ...factIds(r)]), ...removed.flatMap((x) => [x.id, ...(x.of ? [x.of] : [])])])].map((id) => [id, work!.of(id).filter((t) => !others.has(t))] as const).filter(([, t]) => t.length)),
        }
      : {}),
    finished, summary, left, agentDone, changed, new: made, removed, count: records.length, records: text, schema: came.schema,
    files: cut, notes, stays, unused,
    counts: {
      sources: newSources.length, scans: files.size, people: newOf("person").length, factsAdded: count(facts, (f) => !f.changed), factsChanged: count(facts, (f) => !!f.changed),
      found: searches.length - notFound, notFound,
      otherNew: count(made, (id) => !counted.has(now.get(id)!.type)), otherChanged, removed: removed.length,
    },
    facts, seq: (h.returned?.seq ?? 0) + (same ? 0 : 1), same, of, work: did,
    bytes: Buffer.byteLength(text) + notes.reduce((n, x) => n + Buffer.byteLength(x.text), 0) + [...bytes.values()].reduce((n, x) => n + x, 0),
    nothing: tasks ? !tasks.length : !records.length && !removed.length && !notes.length && !finished && !summary && !left,
  };
}

/** The words of one of several tasks: the person's, else theirs of the same work before, else its last session's. */
function wordsOf(
  g: ReturnTask,
  o: { task: Task | undefined; last: Session | undefined; was: NonNullable<FoundHandover["tasks"]>[number]["returned"]; seq: number; words: (s: string | undefined) => string },
): ReturnedTask {
  const { task, last, was, words } = o;
  const agentDone = task?.state === "done";
  const summary = words(last?.summary || (agentDone ? task.result : undefined));
  const next = words(last?.next);
  const work = sha256(stringifyCanonical({ summary, next, agentDone, ...(last ? { session: last.id } : {}) }));
  const same = was?.work === work ? was : undefined;
  const finished = g.said ? g.said.done : (same?.finished ?? agentDone);
  const left = g.said ? (g.said.done ? (agentDone ? next : "") : words(g.said.left)) : same ? (same.left ?? "") : next;
  const again = !!same && same.finished === finished && (same.left ?? "") === left;
  return { id: g.id, finished, summary, left, n: again ? same.seq : o.seq, before: !!was, agentDone, work };
}

/** The archive whose terms do not let a new image be passed on unasked. */
function restricted(tree: Tree, m: Media, sources: Source[], shared: string | undefined): string | undefined {
  if (!isScan(m)) return undefined;
  const url = [m.url, ...sources.map((s) => s.url), m.recordset ? tree.get<RecordSet>(m.recordset)?.url : undefined].find((u) => u && URL.canParse(u));
  return url && notToPassOn(tree, url, shared) ? new URL(url).host : undefined;
}

// ------------------------------------------------------------------------------------------------------- the refusals

export function notSmall(): UsageError {
  return new UsageError("this research did not come as a task handed over: there is nothing to return from it", {
    hint: "the research of the task: strom trees, then strom trees use <name>",
    code: "task.return-no-task",
  });
}

/** The word that proves a result is of the hand-over is on the computer the package was opened on, nowhere else. */
function tokenOf(tree: Tree, h: FoundHandover): string {
  const token = handoverToken(tree.env, h.id);
  if (token === undefined)
    throw new StromError(`the package of ${h.task} was not opened on this computer: what proves the result is of it stayed where it was`, {
      hint: "return it from the computer the package was opened on, or open the package once more here: strom unpack <file.zip>",
      code: "task.return-token",
      params: { task: h.task },
    });
  return token;
}

/** The newest format both know: the reader said what it reads when it handed the task over. */
export function resultFormat(h: Pick<FoundHandover, "task" | "accepts">, known: readonly [number, number] = TASK_RESULT_FORMATS): number {
  const format = Math.min(known[1], h.accepts.format[1]);
  if (format < h.accepts.format[0] || format < known[0])
    throw new StromError(`the research ${h.task} came from reads results of another version of strom (formats ${h.accepts.format.join("–")}, this one writes ${known.join("–")})`, {
      hint: "strom update here, and where the task came from",
      code: "task.return-version",
      params: { task: h.task },
    });
  return format;
}

const MB = 1024 * 1024;
function tooBig(r: TaskResult): void {
  const names = new Set(r.files.map(mediaName));
  const is: [keyof typeof MAX, number][] = [
    ["count", r.count], ["records", Buffer.byteLength(r.records)], ["images", names.size], ["image", r.files.reduce((n, f) => Math.max(n, f.bytes), 0)],
    ["files", names.size + r.notes.length + 3], ["total", r.bytes + MAX.manifest],
    // the words of many tasks
    ...(r.tasks ? [["manifest", 2000 + 300 * r.files.length + Buffer.byteLength(JSON.stringify([r.tasks, r.ownersOf, r.changed, r.new, r.removed]))] satisfies [keyof typeof MAX, number]] : []),
  ];
  const [what, n] = is.find(([w, x]) => x > MAX[w]) ?? [];
  if (!what) return;
  const size = (x: number) => (what === "count" || what === "images" || what === "files" ? String(x) : `${Math.ceil(x / MB)} MB`);
  throw new UsageError(`the result of ${handedName(r.handover)} would be over what one may hold (${what}: ${size(n!)}, at most ${size(MAX[what])})`, {
    code: "task.return-big",
    params: { task: r.handover.task, is: size(n!), max: size(MAX[what]) },
  });
}

/** What keeps a result from being written, said before anybody is told it can be. */
export function assertReturnable(tree: Tree, r: TaskResult): { token: string; format: number } {
  tooBig(r);
  return { token: tokenOf(tree, r.handover), format: resultFormat(r.handover) };
}

/** Whoever handed the task over has an older strom than the records here: it reads them once it is updated. */
export const readerIsOlder = (h: Pick<FoundHandover, "accepts">): boolean => h.accepts.schema < SCHEMA_VERSION;

// --------------------------------------------------------------------------------------------------------- the file

/** The manifest of a result: its number and its day are given, all else is what was packed. */
export function resultManifest(tree: Tree, r: TaskResult, id: string, at: string): TaskResultManifest {
  const h = r.handover;
  const { token, format } = assertReturnable(tree, r);
  return {
    kind: TASK_RESULT_KIND, format, minFormat: format, needs: r.tasks ? [NEEDS_TASKS] : [], schema: SCHEMA_VERSION, strom: VERSION, created: at,
    handover: { id: h.id, token, pack: h.pack, schema: r.schema },
    result: { id, seq: r.seq, finished: r.finished, summary: r.summary, left: r.left },
    task: h.task, changed: r.changed, new: r.new, removed: r.removed,
    ...(r.tasks ? { tasks: r.tasks.map(({ id, finished, summary, left, n }) => ({ id, finished, summary, left, n })), of: r.ownersOf! } : {}),
    ...(h.leftOut?.length ? { leftOut: h.leftOut } : {}),
    records: { count: r.count, sha256: sha256(r.records) },
    media: r.files.map((f) => ({ id: f.id, file: mediaName(f), sha256: f.sha, bytes: f.bytes, mime: f.mime })),
    ...(r.notes.length ? { texts: r.notes.map((n) => `texts/${n.name}`) } : {}),
  };
}

/** The number of a result: that of the last one when it says the same. */
export const resultId = (r: TaskResult): string => (r.same ? r.handover.returned!.id : crypto.randomUUID());

export const damagedResult = (task: string) => (f: CutFile): Error =>
  new StromError(`${f.id} on the disk is not the image its record says: nothing was written`, { hint: "strom check", code: "task.return-image", params: { task, id: f.id } });

/** What the research remembers of a result written, under its lock; the same one again: nothing. */
export function rememberResult(tree: Tree, r: TaskResult, m: TaskResultManifest): void {
  if (r.same) return;
  const h = r.handover;
  const made = [...new Set([...(h.returned?.new ?? []), ...r.new])].sort(idOrder);
  // the facts it brought and the records it changed: taken back since, the next one says so
  const had = [...new Set([...(h.returned?.had ?? []), ...Object.keys(r.changed), ...(JSON.parse(r.records) as AnyRecord[]).flatMap((x) => events(x).map((e) => e.id).filter((id) => Number(id.slice(1)) >= TASK_PACK_IDS_FROM))])].sort(idOrder);
  const head = git.head(tree.root);
  tree.updateConfig(
    (c) => {
      for (const t of r.tasks ?? []) {
        // what an earlier result said of it as well stays of that one
        const kept = c.handover!.tasks!.find((x) => x.id === t.id)!;
        if (t.n === r.seq) kept.returned = { seq: r.seq, at: m.created, work: t.work, finished: t.finished, ...(t.left ? { left: t.left } : {}) };
      }
      c.handover!.returned = { id: m.result.id, seq: r.seq, at: m.created, of: r.of, new: made, work: r.work, finished: r.finished, left: r.left, ...(had.length ? { had } : {}), ...(r.tasks && (!h.returned || h.returned.byFact) ? { byFact: true as const } : {}), ...(head ? { head } : {}) };
    },
    { op: "task.return", summary: `${r.tasks ? r.tasks.map((t) => t.id).join(" ") : h.task}: result ${r.seq}` },
  );
}

/**
 * Write the result to `out`, which must not be there, and remember its number: both or neither. `commit` saves the
 * research (cli/commit.ts) and throws when it cannot. The same content again is the same result, nothing is remembered.
 */
export function writeTaskResult(tree: Tree, r: TaskResult, out: string, o: { readme: string; commit: () => void }): { file: string; bytes: number; manifest: TaskResultManifest } {
  return tree.withTreeLock(() => {
    const manifest = resultManifest(tree, r, resultId(r), new Date().toISOString());
    if (fs.existsSync(out)) throw fileThere(out);
    writeZip(out, { readme: o.readme, manifest, records: r.records, notes: r.notes, files: r.files }, damagedResult(r.handover.task));
    try {
      rememberResult(tree, r, manifest);
      if (!r.same) o.commit();
      return { file: out, bytes: fs.statSync(out).size, manifest };
    } catch (e) {
      try {
        removeRetrying(out);
      } catch {
        // held by another program: what is said is why it was not saved
      }
      throw e;
    }
  });
}
