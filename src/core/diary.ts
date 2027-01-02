// The diary of the research (strom diary, spec 142): what the agent did day by day — its sessions one by one (whose
// task, the line, where it looked, what came of it, the next step) and a short summary of each day of what was found
// and what stays open — made of what the research already holds (the sessions, the searches Q, the operation logs).
// No AI, nothing written, free. Only the days asked for are read: the logs of those days' folders, and the sessions,
// searches and people they name — a research of thousands of sessions reads no more for one day than a small one.

import fs from "node:fs";
import path from "node:path";
import type { Event, Family, House, Person, RecordSet, Repository, Research, Search, Session, Source, Task } from "./model.ts";
import { opsOfFile, type Op, type Tree } from "./tree.ts";
import { cardFact, factRecord, facts, ownerName, who, type CardFact, type Who } from "./overview.ts";
import { costPartial, sessionCost } from "./session.ts";
import { aboutPeople } from "./directions.ts";
import { waitKindOf, type WaitKind } from "./waitkind.ts";
import { waitTarget } from "./books.ts";
import { eventName, humanDate, humanTask } from "../cli/human.ts";
import { ui } from "../cli/ui.ts";
import { diaryHouse, houseFound, houseItemsOfOps, housesOfTaskRecords, houseWrites, type DiaryHouse, type DiaryHouseFact } from "./diaryhouses.ts";
import { isHanded } from "./handover.ts";
import { addAll } from "./longlists.ts";

/** What came of a session: something found, looked for in vain, waiting for scans, or nothing to say (a conversation). */
export type DiaryResult = "found" | "not-found" | "waiting-images" | "none";
/** What became of the session's task: done, put aside, waiting, back in the queue for the next session, still open. */
export type DiaryOutcome = "done" | "parked" | "waiting" | "continued" | "dropped" | "open";

export interface DiarySearch {
  id: string;
  question: string;
  method: string;
  result: string;
  book?: { id: string; title: string };
  archive?: { id: string; name: string };
  /** The images (pages) it went through, as written: "12-30". */
  pages?: string;
  years?: string;
  /** The records it found (S…): for a program, never in the text. */
  findings: string[];
}

/**
 * Where a fact was found (Q1): the record it rests on (S…, as fact.source names it) — its book (B…) and archive (R…) by
 * name, its folio and image as the record gives them. Optional: none when the fact cites no record.
 */
export interface DiaryWhere {
  source: string;
  book?: string;
  bookId?: string;
  archive?: string;
  archiveId?: string;
  folio?: string;
  image?: string;
}

export interface DiaryFact {
  /** The person (P…) or family (F…) whose fact it is now: one merged into another since, the one it was merged into. */
  owner: string;
  name: string;
  fact: CardFact;
  where?: DiaryWhere;
  /** A family's fact: its partners (the people, as links). */
  partners?: Who[];
}

/**
 * What the session's task waits for (Q2), while it still waits: its kind (core/waitkind.ts: images, letter, family,
 * web, check, permission, other; browser: the agent's browser), the book and the images (pages) it waits for, whom.
 */
export interface DiaryAwaits {
  kind: WaitKind | "browser";
  book?: string;
  bookId?: string;
  pages?: string;
  to?: string;
}

/** A source the session added (D2). */
export interface DiarySource {
  id: string;
  title: string;
}

/** A story the session wrote (D2): of a person (P…), a family (F…) or a house (H…); about: whom it tells of. */
export interface DiaryStory {
  id: string;
  title: string;
  status: "draft" | "final";
  about?: Who[];
}

export interface DiaryEntry {
  id: string;
  started: string;
  ended?: string;
  state: Session["state"];
  /** Nobody of here worked in it: a result of a task handed over, taken in — whose. */
  from?: Session["from"];
  /** The line of the research it worked on; null: none (an older research, a conversation of the whole tree). */
  line: { id: string; name: string } | null;
  task?: { id: string; what: string; outcome: DiaryOutcome; awaits?: DiaryAwaits };
  /** Whom its task was about. */
  about: Who[];
  searches: DiarySearch[];
  persons: Who[];
  facts: DiaryFact[];
  /** The sources it added and the stories it wrote (D2). */
  sources: DiarySource[];
  stories: DiaryStory[];
  /**
   * The houses it was about (its task's, a municipality's skeleton) and those it wrote to (spec 145 T11), and the items
   * of a house it wrote.
   */
  houses: DiaryHouse[];
  houseFacts: DiaryHouseFact[];
  result: DiaryResult;
  /** Closed with no summary: its agent stopped (strom session close --interrupted, a run ended). */
  interrupted: boolean;
  summary?: string;
  next?: string;
  costUsd?: number;
  costPartial?: true;
  readersUsd?: number;
  agent?: string;
  model?: string;
}

export interface DiaryDay {
  /** The day on this computer's clock: YYYY-MM-DD. */
  day: string;
  sessions: number;
  tasksDone: number;
  tasksParked: number;
  persons: number;
  facts: number;
  sources: number;
  stories: number;
  /** The houses of the day's sessions, and the items of a house they wrote (spec 145 T11). */
  houses: number;
  houseFacts: number;
  costUsd?: number;
  costPartial?: true;
  readersUsd?: number;
  /** The day in a few sentences: whom it was about, what was found, what was looked for in vain, what stays open. */
  summary: string[];
  /** Whom the day's work was about: its people, then its houses (A…, years ""). */
  about: Who[];
  entries: DiaryEntry[];
}

export interface Diary {
  /** The days asked for, the newest first: those with work only. */
  days: DiaryDay[];
  from: string;
  to: string;
  line?: { id: string; name: string };
  /** The last day with work before the days asked for, when none of them had any. */
  last?: string;
  /** Asked brief (D1, ?brief=1): no sentences of the days, no session's summary or next step, no search's findings. */
  brief?: true;
}

/** A day on this computer's clock (YYYY-MM-DD) of a moment. */
export function localDay(at: string | number | Date): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The moment a local day starts (ms). */
function dayStart(day: string): number {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d).getTime();
}

/** The local day `n` days before this one. */
export function dayBefore(day: string, n = 1): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return localDay(new Date(y, m - 1, d - n, 12));
}

/** A day as written (YYYY-MM-DD, a real date), else undefined. */
export function parseDay(text: string): string | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(text.trim());
  if (!m) return undefined;
  const day = `${m[1]}-${m[2]}-${m[3]}`;
  return localDay(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12)) === day ? day : undefined;
}

/** The folders of the operation logs (ops/<yyyy-mm>/<dd>, UTC as they are written) a span of time falls in. */
function utcFolders(from: number, to: number): string[] {
  const out: string[] = [];
  const d = new Date(from);
  let at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  for (; at < to; at += 86_400_000) {
    const iso = new Date(at).toISOString();
    out.push(path.join(iso.slice(0, 7), iso.slice(8, 10)));
  }
  return out;
}

/** The operation logs read so far, folder by folder (one diary reads a folder once). */
class OpsReader {
  private read = new Set<string>();
  readonly ops: Op[] = [];
  private dataDir: string;
  constructor(dataDir: string) {
    this.dataDir = dataDir;
    // the logs of an older strom (one per month or session, ops/<name>.jsonl): no day in their path — read whole
    const top = path.join(dataDir, "ops");
    let names: string[] = [];
    try {
      names = fs.readdirSync(top);
    } catch {
      return;
    }
    for (const n of names.sort()) if (n.endsWith(".jsonl")) addAll(this.ops, opsOfFile(path.join(top, n)));
  }

  span(from: number, to: number): void {
    for (const rel of utcFolders(from, to)) {
      if (this.read.has(rel)) continue;
      this.read.add(rel);
      const dir = path.join(this.dataDir, "ops", rel);
      let files: string[] = [];
      try {
        files = fs.readdirSync(dir);
      } catch {
        continue;
      }
      for (const f of files.sort()) if (f.endsWith(".jsonl")) addAll(this.ops, opsOfFile(path.join(dir, f)));
    }
  }
}

const SESSION_ID = /^N\d{4,}$/u;
/** The longest a session's own logs are read past its day (a session the agent left open for days says no more). */
const AFTER_MS = 2 * 86_400_000;

/** The last day with work (a session's logs) before a moment: the newest day's folder that holds a session's log. */
function lastWorkDay(tree: Tree, before: number, line: string | undefined): string | undefined {
  const top = path.join(tree.dataDir, "ops");
  const list = (dir: string) => {
    try {
      return fs.readdirSync(dir).sort().reverse();
    } catch {
      return [];
    }
  };
  const newest = new Date(before + 86_400_000).toISOString().slice(0, 10);
  for (const month of list(top).filter((n) => /^\d{4}-\d{2}$/u.test(n) && n <= newest.slice(0, 7)))
    for (const day of list(path.join(top, month)).filter((n) => /^\d{2}$/u.test(n))) {
      // the folders after it: never read (an old day asked for in a research of years)
      if (`${month}-${day}` > newest) continue;
      const ids = new Set(list(path.join(top, month, day)).map((f) => f.split(".")[0]!).filter((n) => SESSION_ID.test(n)));
      const started = [...ids]
        .map((id) => tree.get<Session>(id))
        .filter((s): s is Session => s?.type === "session" && Date.parse(s.started) < before && (!line || s.research === line))
        .map((s) => s.started)
        .sort()
        .at(-1);
      if (started) return localDay(started);
    }
  return undefined;
}

/**
 * The diary of these days (local, YYYY-MM-DD, any order): the days with work, the newest first; of one line only when
 * given. `lang`: the language of the texts (the task, the summary of the day).
 */
export function diary(tree: Tree, days: string[], lang: string, opts: { line?: string; brief?: boolean } = {}): Diary {
  const wanted = [...new Set(days)].sort().reverse();
  const reader = new OpsReader(tree.dataDir);
  for (const day of wanted) reader.span(dayStart(day), dayStart(dayBefore(day, -1)));
  const inDays = (at: string) => wanted.includes(localDay(at));
  // the sessions of these days: those started in them (a session over midnight is its first day's)
  const ids = new Set<string>();
  for (const o of reader.ops) {
    if (!inDays(o.at)) continue;
    if (o.op === "session.start" && o.targets[0] && SESSION_ID.test(o.targets[0])) ids.add(o.targets[0]);
    if (SESSION_ID.test(o.by)) ids.add(o.by);
  }
  const sessions = [...ids]
    .map((id) => tree.get<Session>(id))
    .filter((s): s is Session => s?.type === "session" && inDays(s.started) && (!opts.line || lineOf(tree, s) === opts.line));
  // a session that went on past its day: its own logs of the days after too (at most AFTER_MS)
  for (const s of sessions) {
    const end = Date.parse(s.ended ?? s.updated ?? s.started);
    const dayEnd = dayStart(dayBefore(localDay(s.started), -1));
    if (end > dayEnd) reader.span(dayEnd, Math.min(end, dayEnd + AFTER_MS) + 1);
  }
  const bySession = new Map<string, Op[]>();
  for (const o of reader.ops) if (ids.has(o.by)) bySession.set(o.by, [...(bySession.get(o.by) ?? []), o]);
  const items = houseItemsOfOps(tree, reader.ops);
  const entries = sessions.map((s) => entryOf(tree, s, (bySession.get(s.id) ?? []).sort((a, b) => a.at.localeCompare(b.at)), lang, items));
  const out: DiaryDay[] = [];
  for (const day of wanted) {
    const of = entries.filter((e) => localDay(e.started) === day);
    if (!of.length) continue;
    // parallel lines (spec 126): by the line, then the time
    of.sort((a, b) => (a.line?.id ?? "~").localeCompare(b.line?.id ?? "~") || a.started.localeCompare(b.started));
    out.push(dayOf(day, of, (id) => bySession.get(id), lang));
  }
  const lineRec = opts.line ? tree.get<Research>(opts.line) : undefined;
  const from = wanted.at(-1) ?? "";
  return {
    days: opts.brief ? out.map(briefDay) : out,
    from,
    to: wanted[0] ?? "",
    ...(lineRec ? { line: { id: lineRec.id, name: lineRec.name } } : {}),
    ...(!out.length && from ? ((last) => (last ? { last } : {}))(lastWorkDay(tree, dayStart(from), opts.line)) : {}),
    ...(opts.brief ? { brief: true as const } : {}),
  };
}

/** A day brief (D1): its counts, people, facts, searches and waits — no sentences, no session's summary, next step or a search's findings. */
function briefDay(d: DiaryDay): DiaryDay {
  return {
    ...d,
    summary: [],
    entries: d.entries.map(({ summary: _s, next: _n, ...e }) => ({ ...e, searches: e.searches.map((q) => ({ ...q, findings: [] })) })),
  };
}

/** The record a merged one lives on in (Q3): followed through each merge since; none, when that one was taken back. */
export function liveOwner(tree: Tree, id: string): Person | Family | undefined {
  let r = tree.get<Person | Family>(id);
  for (let i = 0; r?.mergedInto && i < 16; i++) r = tree.get<Person | Family>(r.mergedInto);
  return r && !r.retracted && (r.type === "person" || r.type === "family") ? r : undefined;
}

/** A family's partners as links (Q4). */
export function partnersOf(tree: Tree, f: Family): Who[] {
  return f.partners.flatMap((id) => ((p) => (p?.type === "person" && !p.retracted ? [who(p)] : []))(tree.get<Person>(id)));
}

/** Where a fact was found (Q1): the record it rests on, its book and archive, folio and image. */
export function whereOf(tree: Tree, e: Event): DiaryWhere | undefined {
  const src = factRecord(tree, e);
  if (!src) return undefined;
  return whereOfSource(tree, src);
}

export function whereOfSource(tree: Tree, src: Source): DiaryWhere {
  const book = src.recordset ? tree.get<RecordSet>(src.recordset) : undefined;
  const repoId = src.repository ?? (book?.type === "recordset" ? book.repository : undefined);
  const archive = repoId ? tree.get<Repository>(repoId) : undefined;
  return {
    source: src.id,
    ...(book?.type === "recordset" ? { book: book.title.normalize("NFC"), bookId: book.id } : src.callNumber ? { book: src.callNumber.normalize("NFC") } : {}),
    ...(archive?.type === "repository" ? { archive: archive.name.normalize("NFC"), archiveId: archive.id } : {}),
    ...(src.folio ? { folio: src.folio } : {}),
    ...(src.image ? { image: src.image } : {}),
  };
}

/** What a task waits for (Q2), while it waits. */
function awaitsOf(tree: Tree, t: Task): DiaryAwaits | undefined {
  if (t.state !== "waiting") return undefined;
  if (t.awaitsBrowser && !t.awaits) return { kind: "browser" };
  const kind = waitKindOf(t);
  const set = t.awaits ? tree.get<RecordSet>(t.awaits.recordset) : waitTarget(tree, t);
  const book = set?.type === "recordset" ? set : undefined;
  return {
    kind,
    ...(book ? { book: book.title.normalize("NFC"), bookId: book.id } : {}),
    ...(t.awaits?.images ? { pages: t.awaits.images } : {}),
    ...(t.wait?.to ? { to: t.wait.to.normalize("NFC") } : {}),
  };
}

/** A story's title: its own, else whose it is. */
function storyOf(tree: Tree, id: string): DiaryStory | undefined {
  const r = tree.get<Person | Family | House>(id);
  if (!r || r.retracted || !r.story) return undefined;
  if (r.type === "house") return { id, title: (r.story.title ?? r.name ?? r.house).normalize("NFC"), status: r.story.status };
  if (r.type !== "person" && r.type !== "family") return undefined;
  return {
    id,
    title: (r.story.title ?? ownerName(tree, id)).normalize("NFC"),
    status: r.story.status,
    about: r.type === "person" ? [who(r)] : partnersOf(tree, r),
  };
}

/** The line a session worked on: its own, else its task's; none in an older research. */
function lineOf(tree: Tree, s: Session): string | undefined {
  return s.research ?? (s.task ? tree.get<Task>(s.task)?.research : undefined);
}

const OUTCOME_OPS: Record<string, DiaryOutcome> = { "task.done": "done", "task.park": "parked", "task.wait": "waiting", "task.continue": "continued", "task.drop": "dropped" };

function entryOf(tree: Tree, s: Session, ops: Op[], lang: string, items: ReturnType<typeof houseItemsOfOps>): DiaryEntry {
  const task = s.task ? tree.get<Task>(s.task) : undefined;
  const lineId = lineOf(tree, s);
  const line = lineId ? tree.get<Research>(lineId) : undefined;
  // what became of its task: the last word of the session on it, else what the task is now
  const said = ops.filter((o) => OUTCOME_OPS[o.op] && o.targets[0] === task?.id).at(-1);
  const outcome: DiaryOutcome | undefined = task
    ? said
      ? OUTCOME_OPS[said.op]!
      : task.state === "done" ? "done" : task.state === "parked" ? "parked" : task.state === "waiting" && !isHanded(task) ? "waiting" : task.state === "dropped" ? "dropped" : s.state === "open" ? "open" : "continued"
    : undefined;
  const searches: DiarySearch[] = [];
  const persons: Who[] = [];
  const found: DiaryFact[] = [];
  const sources: DiarySource[] = [];
  const stories: DiaryStory[] = [];
  const seen = new Set<string>();
  // the facts of a record merged into another since (Q3): that one's now, the same facts (a merge keeps their IDs)
  const addFacts = (id: string, events: string[] | undefined) => {
    const owner = liveOwner(tree, id);
    if (!owner) return;
    for (const e of facts(owner.events)) {
      if (events && !events.includes(e.id)) continue;
      const key = `${owner.id} ${e.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const where = whereOf(tree, e);
      found.push({
        owner: owner.id,
        name: ownerName(tree, owner.id),
        fact: cardFact(tree, e),
        ...(where ? { where } : {}),
        ...(owner.type === "family" ? { partners: partnersOf(tree, owner) } : {}),
      });
    }
  };
  for (const o of ops) {
    const [first, ...rest] = o.targets;
    if (!first) continue;
    if (o.op === "search.add") {
      const q = tree.get<Search>(first);
      if (q?.type === "search" && !q.retracted && !searches.some((x) => x.id === q.id)) searches.push(searchOf(tree, q));
    } else if (o.op === "person.add" || o.op === "family.add") {
      const r = tree.get<Person | Family>(first);
      if (!r || (r.type !== "person" && r.type !== "family")) continue;
      if (r.type === "person" && !r.retracted && !r.mergedInto && !persons.some((p) => p.id === r.id)) persons.push(who(r));
      // the facts it came in with, as its operation names them ("+P0001 Jan /Novák/ · E0001 BIRT …"): not those added later
      const named = o.summary.match(/(?<![\p{L}\p{M}\p{N}])E\d{4,}(?![\p{L}\p{M}\p{N}])/gu);
      addFacts(r.id, named ?? []);
    } else if (o.op === "event.add") {
      addFacts(first, rest.filter((x) => /^E\d+$/u.test(x)));
    } else if (o.op === "source.add") {
      const src = tree.get<Source>(first);
      if (src?.type === "source" && !src.retracted && !sources.some((x) => x.id === src.id)) sources.push({ id: src.id, title: src.title.normalize("NFC") });
    } else if (o.op === "story.set" && !stories.some((x) => x.id === first)) {
      const story = storyOf(tree, first);
      if (story) stories.push(story);
    }
  }
  // the houses: its task's first, then those it wrote to (spec 145 T11)
  const wrote = houseWrites(tree, ops, items);
  const houses = [...new Set([...(task ? housesOfTaskRecords(tree, task) : []), ...wrote.houses])].flatMap((id) => diaryHouse(tree, id) ?? []);
  const waitsImages = outcome === "waiting" && !!task?.awaits;
  // what was found: its searches say it where it wrote them (a session continued later adds people whatever it searched
  // in vain — those are shown apart, added to the tree), else what it added; a house's items found always
  const searched = searches.some((q) => q.result === "found" || q.result === "partial");
  const result: DiaryResult =
    searched || wrote.facts.some(houseFound) || (!searches.length && (found.length || persons.length))
      ? "found"
      : waitsImages
        ? "waiting-images"
        : searches.length || wrote.facts.length
          ? "not-found"
          : "none";
  const cost = sessionCost(s.metrics);
  const human = (text: string) => humanTask(tree, text, lang).normalize("NFC");
  return {
    id: s.id,
    started: s.started,
    ...(s.ended ? { ended: s.ended } : {}),
    state: s.state,
    ...(s.from ? { from: s.from } : {}),
    line: line ? { id: line.id, name: line.name } : null,
    ...(task ? { task: { id: task.id, what: human(task.what), outcome: outcome!, ...(outcome === "waiting" ? ((a) => (a ? { awaits: a } : {}))(awaitsOf(tree, task)) : {}) } } : {}),
    // whom it was about: its task's people; a session without a task, its line's person (the line's focus)
    about: aboutPeople(tree, task ? task.subject : line?.focus ? [line.focus] : []).flatMap((id) => ((p) => (p?.type === "person" && !p.retracted ? [who(p)] : []))(tree.get<Person>(id))),
    searches,
    persons,
    facts: found,
    sources,
    stories,
    houses,
    houseFacts: wrote.facts,
    result,
    interrupted: s.state === "interrupted" || (s.state === "closed" && !s.summary && s.endedBy !== undefined),
    ...(s.summary ? { summary: human(s.summary) } : {}),
    ...(s.next ? { next: human(s.next) } : {}),
    ...(cost !== undefined ? { costUsd: cost } : {}),
    ...(costPartial(s.metrics) ? { costPartial: true as const } : {}),
    ...(s.metrics?.readersUsd !== undefined ? { readersUsd: s.metrics.readersUsd } : {}),
    ...(s.agent ? { agent: s.agent } : {}),
    ...(s.model ? { model: s.model } : {}),
  };
}

function searchOf(tree: Tree, q: Search): DiarySearch {
  const book = q.recordsets.map((id) => tree.get<RecordSet>(id)).find((b): b is RecordSet => b?.type === "recordset");
  const archive = book?.repository ? tree.get<Repository>(book.repository) : undefined;
  return {
    id: q.id,
    question: q.question.normalize("NFC"),
    method: q.method,
    result: q.result,
    ...(book ? { book: { id: book.id, title: book.title } } : {}),
    ...(archive?.type === "repository" ? { archive: { id: archive.id, name: archive.name } } : {}),
    ...(q.scope.pages ? { pages: q.scope.pages } : {}),
    ...(q.scope.years ? { years: q.scope.years } : {}),
    findings: q.findings,
  };
}

const cents = (usd: number) => Math.round(usd * 100) / 100;

/** How many names a sentence of the day's summary lists; the rest is counted. */
const NAMES = 3;

function dayOf(day: string, entries: DiaryEntry[], opsOf: (id: string) => Op[] | undefined, lang: string): DiaryDay {
  const ops = entries.flatMap((e) => opsOf(e.id) ?? []);
  const count = (op: string) => new Set(ops.filter((o) => o.op === op).map((o) => o.targets[0])).size;
  const persons = new Map(entries.flatMap((e) => e.persons).map((p) => [p.id, p]));
  const allFacts = new Map(entries.flatMap((e) => e.facts).map((f) => [`${f.owner} ${f.fact.id}`, f]));
  const costs = entries.filter((e) => e.costUsd !== undefined);
  const readers = entries.reduce((sum, e) => sum + (e.readersUsd ?? 0), 0);
  const about = new Map(entries.flatMap((e) => e.about).map((p) => [p.id, p]));
  const houses = new Map(entries.flatMap((e) => e.houses).map((h) => [h.id, h]));
  const houseFacts = new Map(entries.flatMap((e) => e.houseFacts).map((f) => [`${f.house} ${f.item ?? f.kind}`, f]));
  const d: Omit<DiaryDay, "summary"> = {
    day,
    sessions: entries.length,
    tasksDone: count("task.done"),
    tasksParked: count("task.park"),
    persons: persons.size,
    facts: allFacts.size,
    sources: new Set(entries.flatMap((e) => e.sources.map((x) => x.id))).size,
    stories: new Set(entries.flatMap((e) => e.stories.map((x) => x.id))).size,
    houses: houses.size,
    houseFacts: houseFacts.size,
    ...(costs.length ? { costUsd: cents(costs.reduce((sum, e) => sum + e.costUsd!, 0)) } : {}),
    ...(entries.some((e) => e.costPartial) ? { costPartial: true as const } : {}),
    ...(readers > 0 ? { readersUsd: cents(readers) } : {}),
    about: [...about.values(), ...[...houses.values()].map((h) => ({ id: h.id, name: h.name, years: "" }))],
    entries,
  };
  return { ...d, summary: daySummary(d, [...persons.values()], [...allFacts.values()], [...houseFacts.values()], lang) };
}

/** Names in a sentence: the first few, the rest counted. */
function someNames(names: string[], lang: string): string {
  const shown = names.slice(0, NAMES).join(", ");
  return names.length > NAMES ? ui(lang, "ui.diary.sum.andmore", { names: shown, n: names.length - NAMES }) : shown;
}

/** A fact in a few words: "Jan Novák – narození 25. 6. 1905". */
function factWords(f: DiaryFact, lang: string): string {
  const what = [eventName(f.fact.kind, lang, f.fact.label), f.fact.value, humanDate(f.fact.date, lang)].filter(Boolean).join(" ");
  return `${f.name} – ${what}`;
}

/** A text cut short for a sentence, without its own full stop (the sentence ends it). */
const cut = (text: string, max: number) => {
  const one = text.replace(/\s+/gu, " ").trim().replace(/[.。!]+$/u, "");
  return [...one].length <= max ? one : `${[...one].slice(0, max - 1).join("").trimEnd()}…`;
};

/**
 * The day in two to four sentences, put together from what the day recorded (K3.1, no AI): whom the work was
 * about, what was found (the new people, a few facts), what was looked for in vain, what stays open (the next step of
 * each line's last session, the scans waited for).
 */
function daySummary(d: Omit<DiaryDay, "summary">, persons: Who[], found: DiaryFact[], houseFacts: DiaryHouseFact[], lang: string): string[] {
  const out: string[] = [];
  // whom and what it was about: its people first, then its houses (spec 145 T11)
  if (d.about.length) out.push(ui(lang, "ui.diary.sum.about", { names: someNames(d.about.map((p) => p.name), lang) }));
  else out.push(ui(lang, "ui.diary.sum.sessions", { n: d.sessions }));
  const ofHouses = houseFacts.filter(houseFound);
  if (persons.length || found.length || ofHouses.length) {
    const parts: string[] = [];
    if (persons.length) parts.push(ui(lang, "ui.diary.sum.persons", { n: persons.length, names: someNames(persons.map((p) => p.name), lang) }));
    if (found.length) parts.push(ui(lang, "ui.diary.sum.facts", { n: found.length, list: found.slice(0, NAMES).map((f) => factWords(f, lang)).join("; ") }));
    if (ofHouses.length) parts.push(ui(lang, "ui.diary.sum.houses", { n: ofHouses.length, names: someNames([...new Set(ofHouses.map((f) => f.name))], lang) }));
    out.push(ui(lang, "ui.diary.sum.found", { what: parts.join("; ") }));
  } else out.push(ui(lang, "ui.diary.sum.nothing"));
  const vain = [...new Set(d.entries.flatMap((e) => e.searches).filter((q) => q.result === "negative").map((q) => q.question))];
  if (vain.length) out.push(ui(lang, "ui.diary.sum.vain", { list: someNames(vain.map((q) => cut(q, 80)), lang) }));
  // what stays open: the next step of each line's last session of the day, the scans waited for
  const lastOfLine = new Map<string, DiaryEntry>();
  for (const e of d.entries) lastOfLine.set(e.line?.id ?? "", e);
  const next = [...new Set([...lastOfLine.values()].filter((e) => e.next && e.task?.outcome !== "done").map((e) => cut(e.next!, 140)))];
  const images = d.entries.filter((e) => e.result === "waiting-images").length;
  const open: string[] = [];
  if (next.length) open.push(next.slice(0, 2).join("; "));
  if (images) open.push(ui(lang, "ui.diary.sum.images", { n: images }));
  if (open.length) out.push(ui(lang, "ui.diary.sum.open", { what: open.join("; ") }));
  return out.map((s) => s.normalize("NFC"));
}

/** The most days the bridge's GET diary gives at once by ?days=. */
export const DIARY_DAYS_MAX = 31;
/** The longest period ?from=&to= asks for (D1): a quarter. */
export const DIARY_RANGE_MAX = 92;

/** The local days from `from` to `to` (YYYY-MM-DD), the newest first; [] when `to` is before `from`. */
export function daysBetween(from: string, to: string, max = Infinity): string[] {
  const out: string[] = [];
  for (let d = to; d >= from && out.length <= max; d = dayBefore(d)) out.push(d);
  return out;
}

/**
 * The diary as the Strom app asks the bridge for it (GET <token>/diary, feature diary): ?day=YYYY-MM-DD (else today on
 * this computer), ?days=1…31 (else 1), or ?from=YYYY-MM-DD (&to=, else ?day=, else today) a period of at most
 * DIARY_RANGE_MAX days; ?line=G…, ?brief=1, ?lang= (else the research language) — the same as strom diary --json.
 * An archive, a research waiting for its agent: no days (nothing of an agent's work is said there).
 */
export function diaryAsked(tree: Tree, q: URLSearchParams, archive: boolean, now = Date.now()): { code: number; body: unknown } {
  const bad = (error: string, code: string) => ({ code: 400, body: { error, code } });
  const today = localDay(now);
  const day = q.get("day") === null ? today : parseDay(q.get("day")!);
  if (!day) return bad("?day=YYYY-MM-DD (today when not given)", "diary.day");
  let days: string[];
  if (q.get("from") !== null || q.get("to") !== null) {
    const from = q.get("from") === null ? undefined : parseDay(q.get("from")!);
    const to = q.get("to") === null ? day : parseDay(q.get("to")!);
    if (!from || !to) return bad("?from=YYYY-MM-DD&to=YYYY-MM-DD (to: ?day=, else today)", "diary.range");
    if (q.get("days") !== null) return bad("?days= or ?from=&to=, not both", "diary.range");
    if (q.get("day") !== null && q.get("to") !== null && day !== to) return bad("?day= or ?to=, not both", "diary.range");
    days = daysBetween(from, to, DIARY_RANGE_MAX);
    if (!days.length || days.length > DIARY_RANGE_MAX) return bad(`?from= on or before ?to=, at most ${DIARY_RANGE_MAX} days`, "diary.range");
  } else {
    const said = q.get("days");
    const n = said === null ? 1 : /^\d{1,2}$/u.test(said) ? Number(said) : NaN;
    if (!(n >= 1 && n <= DIARY_DAYS_MAX)) return bad(`?days=1…${DIARY_DAYS_MAX} (1 when not given)`, "diary.days");
    days = Array.from({ length: n }, (_, i) => dayBefore(day, i));
  }
  const brief = q.get("brief") === "1";
  const line = q.get("line") ?? undefined;
  if (line !== undefined && tree.get<Research>(line)?.type !== "research") return { code: 404, body: { error: `no line ${line}`, code: "diary.line" } };
  if (archive) return { code: 200, body: { days: [], from: days.at(-1)!, to: days[0]!, ...(brief ? { brief: true } : {}) } };
  return { code: 200, body: diary(tree, days, q.get("lang") ?? tree.lang, { ...(line ? { line } : {}), ...(brief ? { brief } : {}) }) };
}
