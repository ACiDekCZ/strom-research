// Search in the whole research's diary (spec 142 K6.5, D3; strom diary --search, GET <token>/diary/search): the people,
// facts, searches and tasks whose words hold what is asked — names, places, archives, books, the text of a fact or a
// task — each with the session and the day it came of, so the day can be opened. No AI, nothing written, free.
//
// What session added a record is said by the operation logs alone: read once into an index (only the operations that
// add a record or work on a task; a file read again only when it changed — kept for a bridge's life), the records read
// as /status reads them. Only what a session of an agent added or worked on is found (an import, the user's edits: no
// day of the diary holds them). Any script, any accent: the words compared through foldText.

import fs from "node:fs";
import path from "node:path";
import type { Family, House, Person, Place, RecordSet, Repository, Search, Session, Source, Task } from "./model.ts";
import type { Op, Tree } from "./tree.ts";
import { facts, ownerName, who, type Who } from "./overview.ts";
import { formatName } from "./people.ts";
import { foldText } from "./text.ts";
import { localDay, partnersOf, whereOf } from "./diary.ts";
import { eventName, humanDate, humanTask } from "../cli/human.ts";
import { diaryHouse, diaryHouseName, housesOfTaskRecords, type DiaryHouse } from "./diaryhouses.ts";
import { idOrder } from "./idorder.ts";
import { ofFolder } from "./remembered.ts";

/** The most matches one search gives, the newest first. */
export const DIARY_SEARCH_MAX = 50;
/** The longest text searched for. */
export const DIARY_SEARCH_LONGEST = 200;

export type DiaryMatchKind = "person" | "fact" | "search" | "task" | "house";

export interface DiaryMatch {
  /** The day of the diary that holds it (the day its session started, on this computer's clock). */
  day: string;
  /** The session (N…) whose entry of that day it is. */
  entry: string;
  /** When the session added it, or last worked on the task. */
  at: string;
  kind: DiaryMatchKind;
  /** The record: P…, E…, Q…, T…, A… (a house, spec 145 T11). */
  id: string;
  /** What matched, as a person reads it, in the language asked (no record's ID in it). */
  text: string;
  /** Whose: the person found, a person's fact. */
  who?: Who;
  /** A family's fact: its partners. */
  partners?: Who[];
  /** A house found: its name as the diary gives it. */
  house?: DiaryHouse;
}

export interface DiarySearchResult {
  q: string;
  matches: DiaryMatch[];
  /** More matched than are given (the oldest left out). */
  more?: true;
}

interface Mark {
  session: string;
  at: string;
}

/** What the logs say of sessions: the session that added each record, the one that last worked on each task. */
interface Index {
  added: Map<string, Mark>;
  worked: Map<string, Mark>;
}

const SESSION_ID = /^N\d{4,}$/u;
const EVENT_ID = /^E\d{4,}$/u;
const NAMED_EVENT = /(?<![\p{L}\p{M}\p{N}])E\d{4,}(?![\p{L}\p{M}\p{N}])/gu;
const ADDS = new Set(["person.add", "family.add", "event.add", "search.add", "task.add"]);

/** One log file's part of the index, with the file's size and time it was read at. */
interface FilePart {
  size: number;
  mtimeMs: number;
  added: [string, Mark][];
  worked: [string, Mark][];
}

/** The index of each data folder, file by file: a bridge's later searches read only the files new or changed. */
const kept = ofFolder(new Map<string, Map<string, FilePart>>());

/** The operations of a log that the index takes: a line of another is never parsed. */
const TAKEN = /"op":\s*"(?:person\.add|family\.add|event\.add|search\.add|task\.[a-z.-]+|session\.start|house\.[a-z.-]+|story\.set)"/u;

/** A log's operations the index takes (read here: the logs' own cache, kept for a process, would hold every operation of a research). */
function opsTaken(file: string): Op[] {
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return [];
  }
  const out: Op[] = [];
  for (const line of text.split("\n")) {
    if (!TAKEN.test(line)) continue;
    try {
      out.push(JSON.parse(line) as Op);
    } catch {
      // a damaged line is reported by `strom verify`
    }
  }
  return out;
}

function partOf(file: string, st: fs.Stats): FilePart {
  const part: FilePart = { size: st.size, mtimeMs: st.mtimeMs, added: [], worked: [] };
  for (const o of opsTaken(file)) {
    if (!SESSION_ID.test(o.by) && o.op !== "session.start") continue;
    const [first, second] = o.targets;
    if (!first) continue;
    if (o.op === "session.start") {
      if (SESSION_ID.test(first) && second?.startsWith("T")) part.worked.push([second, { session: first, at: o.at }]);
      continue;
    }
    const mark = { session: o.by, at: o.at };
    if (ADDS.has(o.op)) {
      // a fact added: its own ID (the first target is whose it is)
      if (o.op !== "event.add") part.added.push([first, mark]);
      if (o.op === "event.add") for (const e of o.targets.slice(1)) if (EVENT_ID.test(e)) part.added.push([e, mark]);
      // the facts a person or a family came in with, as the operation names them
      if (o.op === "person.add" || o.op === "family.add") for (const e of o.summary.match(NAMED_EVENT) ?? []) part.added.push([e, mark]);
    }
    if (first.startsWith("T") && (o.op.startsWith("task.") || o.op === "search.add")) part.worked.push([first, mark]);
    // a house written to (spec 145 T11): the last session that did
    if (/^A\d{4,}$/u.test(first) && (o.op.startsWith("house.") || o.op === "story.set")) part.worked.push([first, mark]);
    if (o.op === "search.add") {
      const task = o.targets.find((t) => /^T\d{4,}$/u.test(t));
      if (task) part.worked.push([task, mark]);
    }
  }
  return part;
}

/** Every log file of the research (ops/<yyyy-mm>/<dd>/*.jsonl, and an older strom's ops/*.jsonl). */
function logFiles(dataDir: string): string[] {
  const top = path.join(dataDir, "ops");
  const list = (dir: string) => {
    try {
      return fs.readdirSync(dir).sort();
    } catch {
      return [];
    }
  };
  const out: string[] = [];
  for (const n of list(top)) {
    if (n.endsWith(".jsonl")) out.push(path.join(top, n));
    else if (/^\d{4}-\d{2}$/u.test(n)) for (const d of list(path.join(top, n))) for (const f of list(path.join(top, n, d))) if (f.endsWith(".jsonl")) out.push(path.join(top, n, d, f));
  }
  return out;
}

function indexOf(tree: Tree): Index {
  const files = kept.get(tree.dataDir) ?? new Map<string, FilePart>();
  const now = new Set<string>();
  for (const file of logFiles(tree.dataDir)) {
    now.add(file);
    let st: fs.Stats;
    try {
      st = fs.statSync(file);
    } catch {
      continue;
    }
    const had = files.get(file);
    if (had && had.size === st.size && had.mtimeMs === st.mtimeMs) continue;
    files.set(file, partOf(file, st));
  }
  for (const f of [...files.keys()]) if (!now.has(f)) files.delete(f);
  kept.set(tree.dataDir, files);
  const index: Index = { added: new Map(), worked: new Map() };
  for (const part of files.values()) {
    // the first session that added a record; the last that worked on a task
    for (const [id, m] of part.added) if (!index.added.has(id) || index.added.get(id)!.at > m.at) index.added.set(id, m);
    for (const [id, m] of part.worked) if (!index.worked.has(id) || index.worked.get(id)!.at < m.at) index.worked.set(id, m);
  }
  return index;
}

/** The words asked for, folded: each must be in a record's words. None: nothing to look for. */
export function searchWords(q: string): string[] {
  return foldText(q.normalize("NFC"))
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

const noIds = (text: string) => text.replace(/ ?\[[PFSBNTQ]\d{4,}\]/gu, "").normalize("NFC");

/** The research searched for these words: the newest matches first, at most DIARY_SEARCH_MAX. */
export function diarySearch(tree: Tree, q: string, lang: string): DiarySearchResult {
  const words = searchWords(q);
  const asked = q.normalize("NFC").trim();
  if (!words.length) return { q: asked, matches: [] };
  const folded = (...texts: (string | undefined)[]) => foldText(texts.filter(Boolean).join(" \u0001 "));
  const has = (...texts: (string | undefined)[]) => ((all) => words.every((w) => all.includes(w)))(folded(...texts));
  // a fact's own words as its text reads them, folded once: its kind in the language asked and in the research's, its date as written
  const research = tree.lang;
  const kindWords = new Map<string, string>();
  const kindOf = (kind: string, label?: string) => {
    const key = `${kind}\u0001${label ?? ""}`;
    let w = kindWords.get(key);
    if (w === undefined) kindWords.set(key, (w = folded(...new Set([eventName(kind, lang, label), eventName(kind, research, label)]))));
    return w;
  };
  const dateWords = new Map<string, string>();
  const dateOf = (date: string | undefined) => {
    if (!date) return undefined;
    let w = dateWords.get(date);
    if (w === undefined) dateWords.set(date, (w = folded(date, humanDate(date, lang))));
    return w;
  };
  const index = indexOf(tree);
  type Hit = Omit<DiaryMatch, "day" | "text"> & { text: () => string };
  const hits: Hit[] = [];
  const hit = (mark: Mark | undefined, kind: DiaryMatchKind, id: string, text: () => string, extra: Pick<DiaryMatch, "who" | "partners" | "house"> = {}) => {
    if (mark) hits.push({ entry: mark.session, at: mark.at, kind, id, text, ...extra });
  };
  // the books and archives by name: a search in one, a fact whose record is in one
  const archives = new Map(tree.list<Repository>("repository").filter((r) => !r.retracted).map((r) => [r.id, r]));
  const books = new Map(tree.list<RecordSet>("recordset").filter((b) => !b.retracted).map((b) => [b.id, b]));
  const bookWords = (id: string) => ((b) => (b ? [b.title, b.callNumber, b.repository ? archives.get(b.repository)?.name : undefined] : []))(books.get(id));
  const people = tree.list<Person>("person").filter((p) => !p.retracted && !p.mergedInto);
  for (const p of people) {
    if (has(...p.names.map(formatName))) hit(index.added.get(p.id), "person", p.id, () => ((w) => (w.years ? `${w.name} (${w.years})` : w.name))(who(p)), { who: who(p) });
  }
  const sources = new Map(tree.list<Source>("source").map((s) => [s.id, s]));
  const families = tree.list<Family>("family").filter((f) => !f.retracted && !f.mergedInto);
  for (const owner of [...people, ...families]) {
    // whose a fact is (the name its text starts with): read only with a word of the fact itself — a name alone finds the person
    let whose: string | undefined;
    for (const e of facts(owner.events)) {
      const cited = e.citations.flatMap((c) => ((s) => (s ? [s.title, s.callNumber, ...(s.recordset ? bookWords(s.recordset) : []), s.repository ? archives.get(s.repository)?.name : undefined] : []))(sources.get(c.source)));
      const own = `${kindOf(e.kind, e.label)} \u0001 ${dateOf(e.date) ?? ""} \u0001 ${folded(e.value, e.place, e.house, e.label, e.cause, ...cited)}`;
      if (!words.every((w) => own.includes(w))) {
        if (!words.some((w) => own.includes(w))) continue;
        whose ??= foldText(ownerName(tree, owner.id));
        const all = `${own} \u0001 ${whose}`;
        if (!words.every((w) => all.includes(w))) continue;
      }
      hit(index.added.get(e.id), "fact", e.id, () => {
        const where = whereOf(tree, e);
        const what = [eventName(e.kind, lang, e.label), e.value, humanDate(e.date, lang), e.place].filter(Boolean).join(" ");
        return `${ownerName(tree, owner.id)} – ${what}${where?.book ? ` · ${where.book}` : ""}`;
      }, owner.type === "person" ? { who: who(owner) } : { partners: partnersOf(tree, owner) });
    }
  }
  for (const s of tree.list<Search>("search")) {
    if (s.retracted || s.mergedInto) continue;
    if (!has(s.question, ...s.recordsets.flatMap(bookWords), ...(s.scope.places ?? []), ...(s.scope.surnames ?? []))) continue;
    hit(index.added.get(s.id), "search", s.id, () => {
      const book = s.recordsets.map((id) => books.get(id)).find(Boolean);
      const archive = book?.repository ? archives.get(book.repository) : undefined;
      return `${s.question}${book ? ` – ${book.title}${archive ? ` (${archive.name})` : ""}` : ""}`.normalize("NFC");
    });
  }
  for (const t of tree.list<Task>("task")) {
    if (t.retracted) continue;
    const mark = index.worked.get(t.id) ?? index.added.get(t.id);
    // a task no session worked on or added holds no day of the diary: its words are not read
    if (!mark) continue;
    const text = noIds(humanTask(tree, t.what, lang));
    if (has(text, t.what, ...t.where.flatMap((id) => (books.has(id) ? bookWords(id) : [id])))) hit(mark, "task", t.id, () => text);
  }
  // the houses (spec 145 T11): the last session that wrote to one or worked on its task; its name, municipality,
  // numbers (also the older ones) and the words of its items
  const houseMarks = new Map<string, Mark>();
  const later = (id: string, m: Mark | undefined) => {
    if (m && !((houseMarks.get(id)?.at ?? "") >= m.at)) houseMarks.set(id, m);
  };
  for (const t of tree.list<Task>("task")) if (!t.retracted) for (const id of housesOfTaskRecords(tree, t)) later(id, index.worked.get(t.id));
  for (const h of tree.list<House>("house")) {
    if (h.retracted) continue;
    later(h.id, index.worked.get(h.id));
    const mark = houseMarks.get(h.id);
    if (!mark) continue;
    const place = tree.get<Place>(h.place);
    const words = [
      h.name,
      h.house,
      ...(place?.names.map((n) => n.name) ?? []),
      ...h.numbers.filter((n) => !n.notSame).map((n) => n.number),
      h.look?.text,
      h.text,
      ...h.timeline.map((e) => e.text),
      ...h.holders.map((x) => x.name),
      ...h.residents.map((x) => x.name),
      ...h.unknown.map((u) => u.text),
      ...h.passed.map((p) => p.what),
      ...h.manual.map((m) => m.what),
      ...h.archiveOnly.flatMap((a) => [a.archive, a.fond, a.signature, a.what]),
      ...h.maps.map((m) => m.label),
      ...(h.pictures ?? []).map((p) => p.shows),
      ...(h.fieldNames ?? []).map((f) => f.name),
      ...(h.streets ?? []).flatMap((s) => [s.name, s.was, s.renumbered, s.text]),
    ];
    if (!has(...words)) continue;
    const found = diaryHouse(tree, h.id);
    if (!found) continue;
    hit(mark, "house", h.id, () => {
      const at = `${place?.names[0]?.name ?? ""} ${h.house}`.trim();
      const name = diaryHouseName(tree, h);
      return !h.town && h.name && h.name !== at ? `${name} – ${at}` : name;
    }, { house: found });
  }
  hits.sort((a, b) => b.at.localeCompare(a.at) || idOrder(a.id, b.id));
  const matches: DiaryMatch[] = [];
  for (const h of hits) {
    if (matches.length >= DIARY_SEARCH_MAX) break;
    const s = tree.get<Session>(h.entry);
    if (s?.type !== "session") continue;
    const { text, ...rest } = h;
    matches.push({ day: localDay(s.started), ...rest, text: noIds(text()) });
  }
  return { q: asked, matches, ...(hits.length > matches.length ? { more: true as const } : {}) };
}

/**
 * The search as the Strom app asks the bridge for it (GET <token>/diary/search, feature diary.search): ?q= (1–200
 * characters with a letter or a digit), ?lang= (else the research language) — the same as strom diary --search --json.
 * An archive, a research waiting for its agent: no matches.
 */
export function diarySearchAsked(tree: Tree, q: URLSearchParams, archive: boolean): { code: number; body: unknown } {
  const text = (q.get("q") ?? "").trim();
  if (!searchWords(text).length || [...text].length > DIARY_SEARCH_LONGEST) return { code: 400, body: { error: `?q= 1–${DIARY_SEARCH_LONGEST} characters, a letter or a digit among them`, code: "diary.q" } };
  if (archive) return { code: 200, body: { q: text.normalize("NFC"), matches: [] } };
  return { code: 200, body: diarySearch(tree, text, q.get("lang") ?? tree.lang) };
}
