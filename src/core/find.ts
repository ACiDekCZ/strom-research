// A full-text search through the research's records (strom find, the bridge's GET /find — spec 165 U3): each
// argument one search, its words all in one record, a text in quotation marks found as written (one run of words in
// one field); each record said with the field it was found in. Nothing searched is kept or logged.

import type { AnyRecord, House, Person, RecordType } from "./model.ts";
import { RECORD_TYPES } from "./model.ts";
import { pieceSaid, theirsBeside } from "./theirs.ts";
import type { Tree } from "./tree.ts";
import { displayName, lifespan } from "./people.ts";
import { normId } from "./records.ts";
import { searchFields } from "./searchtext.ts";
import { foldText, unfoldIndex } from "./text.ts";
import { grepFiles, grepMatcher, grepTargets } from "./grep.ts";
import { FIND_TEXT_MAX } from "./links.ts";
import { isHanded } from "./handover.ts";
import { addAll } from "./longlists.ts";

/** The groups of a search, in this order: the people first, the research's own working records last. */
export const FIND_ORDER: readonly RecordType[] = [
  "person",
  "family",
  "house",
  "source",
  "media",
  "input",
  "hypothesis",
  "conflict",
  "search",
  "task",
  "place",
  "lesson",
  "research",
  "recordset",
  "repository",
  "session",
];

/** One search: its words (folded) and the texts in quotation marks (folded), as an argument gives them. */
export interface FindQuery {
  /** The argument as given. */
  query: string;
  words: string[];
  phrases: string[];
  /** The argument without its quotation marks: what strom grep looks for in the research's files. */
  plain: string;
}

/** Quotation marks that open a text found as written ("…", „…“, “…”) and those that close it. */
const OPEN = new Set(['"', "„", "“", "”"]);
const CLOSE = new Set(['"', "“", "”"]);

/** An argument as a search: a text in quotation marks one run of words, the rest words; an unclosed mark to the end. */
export function parseQuery(query: string): FindQuery {
  const words: string[] = [];
  const phrases: string[] = [];
  const plain: string[] = [];
  let word = "";
  let phrase: string | undefined;
  const flush = () => {
    if (word.trim()) {
      words.push(...foldText(word).split(" ").filter(Boolean));
      plain.push(word.trim());
    }
    word = "";
  };
  for (const ch of query) {
    if (phrase === undefined && OPEN.has(ch)) {
      flush();
      phrase = "";
    } else if (phrase !== undefined && CLOSE.has(ch)) {
      if (foldText(phrase)) phrases.push(foldText(phrase));
      if (phrase.trim()) plain.push(phrase.trim());
      phrase = undefined;
    } else if (phrase !== undefined) phrase += ch;
    else word += ch;
  }
  if (phrase !== undefined) {
    if (foldText(phrase)) phrases.push(foldText(phrase));
    if (phrase.trim()) plain.push(phrase.trim());
  }
  flush();
  return { query, words, phrases, plain: plain.join(" ") };
}

/** A record found. */
export interface FindHit {
  /** The argument it answers (several arguments only). */
  query?: string;
  id: string;
  type: string;
  label: string;
  /** The text round the first word found, of the field it stands in. */
  snippet: string;
  /** Where it was found: name, note, story, transcript, occupation, what… */
  field: string;
}

/** What a search found: the records (in the order of each search: the record itself, those so named, the rest). */
export interface FindResult {
  hits: FindHit[];
  /** The hits of each argument, in its order. */
  byQuery: Map<string, FindHit[]>;
  /** The arguments nothing was found for. */
  missing: string[];
}

/** How a record is named in a listing of found ones. */
export function recordLabel(tree: Tree, r: AnyRecord): string {
  switch (r.type) {
    case "person":
      return `${displayName(r)}${lifespan(r) ? ` (${lifespan(r)})` : ""}`;
    case "family":
      return r.partners.map((p) => tree.get<Person>(p)).filter(Boolean).map((p) => displayName(p!)).join(" & ") || "family";
    case "research":
      return r.name;
    case "source":
    case "recordset":
      return r.title;
    case "repository":
      return r.name;
    case "place":
      return r.names[0]?.name ?? r.id;
    case "search":
      return r.question;
    case "task":
      return r.what;
    case "conflict":
      return r.title;
    case "hypothesis":
      return r.question;
    case "lesson":
      return r.rule;
    case "input":
      return r.name;
    case "session":
      return r.summary ?? `session ${r.state}`;
    case "media":
      return `image ${r.image ?? "?"}${r.recordset ? ` of ${r.recordset}` : ""}${r.from ? ` (${r.from})` : ""}`;
    case "house":
      return `house ${r.house}${r.name ? ` (${r.name})` : ""} at ${r.place}`;
  }
}

function oneLine(s: string): string {
  return s.replace(/\s+/gu, " ").trim();
}

/** At most `max` characters (whole characters), an ellipsis where cut. */
function cut(s: string, max: number): string {
  const chars = [...s];
  return chars.length <= max ? s : chars.slice(0, max - 1).join("") + "…";
}

/**
 * The text round the first of the words found in a field: from a word about 30 characters before it, 100 at most,
 * an ellipsis where the field goes on.
 */
function snippetOf(text: string, folded: string, first: string): string {
  // the place in the text itself, not in its folded form (accents, spaces and "ß" change its length)
  const at = unfoldIndex(text, Math.max(0, folded.indexOf(first)));
  let start = Math.max(0, at - 30);
  while (start > 0 && start < at && !/\s/u.test(text[start - 1]!)) start++; // begin at a word
  // never half a character (a surrogate pair at either end)
  if (start > 0 && /[\uDC00-\uDFFF]/u.test(text[start] ?? "")) start--;
  let end = Math.min(text.length, at + 70);
  if (end < text.length && /[\uDC00-\uDFFF]/u.test(text[end] ?? "")) end++;
  while (end < text.length && /\p{M}/u.test(text[end]!)) end++; // nor a letter without its accent
  const body = oneLine(text.slice(start, end));
  return cut(`${start > 0 ? "…" : ""}${body}${end < text.length && oneLine(text.slice(end)) ? "…" : ""}`, 100);
}

/**
 * A record as a search reads it (FindIndex): its folded text, every field apart (FIELD_GAP), as UTF-8 (half the memory
 * of the text the bridge's thread keeps), what names it, and what a search needs of it besides — nothing of the record
 * itself (the bridge's thread keeps the index of a large research while the app searches).
 */
export interface FindEntry {
  id: string;
  type: RecordType;
  text: Buffer;
  /** How the record is named (recordLabel); a family's is made of its partners' names when found. */
  named?: string;
  /** A person's name alone (a family is named by its partners'). */
  name?: string;
  partners?: string[];
  /** A house's place (found by the municipality's name too). */
  place?: string;
  /** A place's first name, folded. */
  placeName?: string;
  retracted?: true;
}

/** Between two fields of a record's folded text: no word and no text in quotation marks spans it. */
const FIELD_GAP = " \u0001 ";

/** The records of a research as a search reads them, by ID and by type (in the order of their files). */
export interface FindIndex {
  entries: Map<string, FindEntry>;
  /** Each type's records in the order of their files (sorted again once one is added: `dirty`). */
  byType: Map<RecordType, FindEntry[]>;
  dirty: Set<RecordType>;
}

export function emptyFindIndex(): FindIndex {
  return { entries: new Map(), byType: new Map(), dirty: new Set() };
}

/** A record's own texts and the field each stands in, a house's municipality besides (its place's name). */
function fieldsOf(tree: Tree, r: AnyRecord): { field: string; text: string }[] {
  const own = searchFields(r);
  // a house is found by its municipality too ("mlýn lhota"): the place's name, which the record holds only as L…
  if (r.type === "house") {
    const place = tree.get(r.place);
    if (place?.type === "place" && place.names[0]?.name) own.push({ field: "place", text: place.names[0].name });
  }
  return own;
}

/** A record as a search reads it. */
export function findEntry(tree: Tree, r: AnyRecord): FindEntry {
  const own = searchFields(r);
  return {
    id: r.id,
    type: r.type,
    text: Buffer.from(own.map((f) => foldText(f.text)).join(FIELD_GAP), "utf8"),
    ...(r.type === "family" ? { partners: [...r.partners] } : { named: recordLabel(tree, r) }),
    ...(r.type === "person" ? { name: displayName(r) } : {}),
    ...(r.type === "house" ? { place: r.place } : {}),
    ...(r.type === "place" && r.names[0]?.name ? { placeName: foldText(r.names[0].name) } : {}),
    ...((r as { retracted?: unknown }).retracted ? { retracted: true as const } : {}),
  };
}

/** A record put into the index (or put again, changed). */
export function indexRecord(index: FindIndex, entry: FindEntry): void {
  const had = index.entries.get(entry.id);
  index.entries.set(entry.id, entry);
  const list = index.byType.get(entry.type) ?? [];
  if (had) list[list.indexOf(had)] = entry;
  else {
    list.push(entry);
    index.dirty.add(entry.type);
  }
  index.byType.set(entry.type, list);
}

/** A record taken out of the index (its file is gone). */
export function unindexRecord(index: FindIndex, id: string): void {
  const had = index.entries.get(id);
  if (!had) return;
  index.entries.delete(id);
  const list = index.byType.get(had.type);
  if (list) list.splice(list.indexOf(had), 1);
}

/** The index of the records of those types (and of the places, a house found by its municipality). */
export function findIndex(tree: Tree, types: readonly RecordType[] = FIND_ORDER): FindIndex {
  const index = emptyFindIndex();
  const all = new Set(types);
  if (all.has("house")) all.add("place");
  // a family is named by its partners
  if (all.has("family")) all.add("person");
  for (const t of FIND_ORDER) if (all.has(t)) for (const r of tree.list(t)) indexRecord(index, findEntry(tree, r));
  return index;
}

/** The records of a type in the order of their files (readdir sorted: `${id}.json`). */
function inOrder(index: FindIndex, t: RecordType): FindEntry[] {
  const list = index.byType.get(t) ?? [];
  if (index.dirty.delete(t)) list.sort((a, b) => (`${a.id}.json` < `${b.id}.json` ? -1 : `${a.id}.json` > `${b.id}.json` ? 1 : 0));
  return list;
}

/** How a record is named, from the index (a family by its partners' names, as recordLabel names it). */
function namedOf(index: FindIndex, e: FindEntry): string {
  if (e.named !== undefined) return e.named;
  return (e.partners ?? []).map((p) => index.entries.get(p)?.name).filter((n): n is string => !!n).join(" & ") || "family";
}

/** Stop a search that nobody waits for any more: thrown by `stop`, caught by who asked. */
export class FindStopped extends Error {}

/** A record found by a search, before it is said (its field and the text round it: findHit). */
export interface FindMatch {
  entry: FindEntry;
  label: string;
  rank: number;
}

/**
 * The records of the types given that one argument finds: every word and every text in quotation marks in one record
 * (a text in quotation marks within one field) — the record itself first (its ID), then those named so (title, name),
 * then a word in their text (K14); in each the order of the files. `live`: what was taken back left out (the app's
 * search). `stop` is asked now and then (the bridge's thread: the app no longer waits) and may throw.
 */
export function matchQuery(index: FindIndex, q: string, types: readonly RecordType[], opts: { live?: boolean; stop?: () => void } = {}): FindMatch[] {
  const { words, phrases } = parseQuery(q);
  const tokens = [...phrases, ...words];
  if (!tokens.length) return [];
  const needles = tokens.map((t) => Buffer.from(t, "utf8"));
  const id = normId(q);
  const out: FindMatch[] = [];
  let n = 0;
  for (const t of types)
    for (const e of inOrder(index, t)) {
      if (++n % 2000 === 0) opts.stop?.();
      if (opts.live && e.retracted) continue;
      // a house: its municipality too, a field of its own
      const place = e.place ? index.entries.get(e.place)?.placeName : undefined;
      if (!needles.every((b, i) => e.text.includes(b) || (place !== undefined && place.includes(tokens[i]!)))) continue;
      const named = namedOf(index, e);
      const foldedName = foldText(named);
      const rank = e.id === id ? 0 : tokens.every((t) => foldedName.includes(t)) ? 1 : 2;
      out.push({ entry: e, label: cut(oneLine(named), 50), rank });
    }
  return out.sort((a, b) => a.rank - b.rank);
}

/** The field of a record a search found, and the word of it to show. */
function foundIn(all: { field: string; text: string }[], q: string): { field: { field: string; text: string; folded: string }; at: string } {
  const { words, phrases } = parseQuery(q);
  const tokens = [...phrases, ...words];
  const fields = all.map((f) => ({ ...f, folded: foldText(f.text) }));
  const first = tokens.find((t) => fields.some((f) => f.folded.includes(t))) ?? tokens[0]!;
  const field = fields.find((f) => tokens.every((t) => f.folded.includes(t))) ?? fields.find((f) => f.folded.includes(first)) ?? fields[0] ?? { field: "", text: "", folded: "" };
  return { field, at: tokens.find((t) => field.folded.includes(t)) ?? first };
}

/** A record found, said: the field it was found in (one with every word, else the first with the first) and the text round it. */
export function findHit(tree: Tree, r: AnyRecord, q: string, label: string, multiple: boolean): FindHit {
  const { field, at } = foundIn(fieldsOf(tree, r), q);
  return {
    ...(multiple ? { query: q } : {}),
    id: r.id,
    type: r.type,
    label,
    snippet: snippetOf(field.text, field.folded, at),
    field: field.field,
  };
}

/** A record found as an agent is told it: the words of somebody else quoted (core/theirs.ts; `view` its research read so). */
export function hitSaid(tree: Tree, view: Tree, h: FindHit, q: string): FindHit {
  const r = tree.get<AnyRecord>(h.id);
  const v = view.get<AnyRecord>(h.id);
  if (view === tree || !r || !v) return h;
  const said = recordLabel(view, v);
  const label = recordLabel(tree, r) === said ? h.label : said;
  if (r === v) return { ...h, label };
  const own = fieldsOf(tree, r);
  const shown = fieldsOf(view, v);
  // the field it was found in, by its place in the record
  const { field } = foundIn(own, q);
  const at = own.findIndex((f) => f.field === field.field && f.text === field.text);
  return { ...h, label, snippet: at < 0 ? h.snippet : pieceSaid(h.snippet, own[at]!.text, shown[at]?.text ?? "") };
}

/** Does one of a person's names (the main one or another: a variant, a name at marriage) hold every word and text of the argument? */
function namedSo(r: AnyRecord, q: string): boolean {
  if (r.type !== "person") return false;
  const { words, phrases } = parseQuery(q);
  const tokens = [...phrases, ...words];
  return searchFields(r).some((f) => f.field === "name" && tokens.every((t) => foldText(f.text).includes(t)));
}

/**
 * strom find's order of the people found (the bridge's GET /find keeps matchQuery's): the person itself (its ID), then
 * those so named in any of their names (a variant too), then those with it only in their text (a story, a note) — the
 * people's places in the list kept, the other types untouched.
 */
function peopleNamedFirst(tree: Tree, q: string, found: FindMatch[]): FindMatch[] {
  const at: number[] = [];
  const people: { m: FindMatch; rank: number }[] = [];
  found.forEach((m, i) => {
    if (m.entry.type !== "person") return;
    at.push(i);
    const r = m.rank === 2 ? tree.get(m.entry.id) : undefined;
    people.push({ m, rank: r && namedSo(r, q) ? 1 : m.rank });
  });
  people.sort((a, b) => a.rank - b.rank);
  const out = [...found];
  at.forEach((i, k) => (out[i] = people[k]!.m));
  return out;
}

/**
 * Searches the records of the types given (all, by default) for each argument: every word and every text in quotation
 * marks in one record (a text in quotation marks within one field). People so named (any of their names) come before
 * those with it only in their text.
 */
export function findRecords(tree: Tree, queries: readonly string[], types: readonly RecordType[] = FIND_ORDER, opts: { live?: boolean } = {}): FindResult {
  const index = findIndex(tree, types);
  const hits: FindHit[] = [];
  const byQuery = new Map<string, FindHit[]>();
  const missing: string[] = [];
  for (const q of queries) {
    const sorted = peopleNamedFirst(tree, q, matchQuery(index, q, types, opts)).map((m) => findHit(tree, tree.get(m.entry.id)!, q, m.label, queries.length > 1));
    byQuery.set(q, sorted);
    addAll(hits, sorted);
    if (!sorted.length) missing.push(q);
  }
  return { hits, byQuery, missing };
}

/** The groups of hits by type, in FIND_ORDER: each type with its count. */
export function findGroups(hits: readonly { type: string }[]): { type: string; total: number }[] {
  const n = new Map<string, number>();
  for (const h of hits) n.set(h.type, (n.get(h.type) ?? 0) + 1);
  return FIND_ORDER.filter((t) => n.has(t)).map((t) => ({ type: t, total: n.get(t)! }));
}

/** The record types by their names: the known ones and those not known. */
export function findTypes(names: readonly string[]): { types: RecordType[]; unknown: string[] } {
  const unknown = names.filter((t) => !(t in RECORD_TYPES));
  const asked = new Set(names);
  return { types: FIND_ORDER.filter((t) => asked.has(t)), unknown };
}

/**
 * How often an argument stands in the research's own files (inputs/ and notes/, as strom grep searches them by
 * default): the files and the lines. Nothing listed — the line only points to strom grep.
 */
export function findInFiles(root: string, plain: string): { count: number; lines: number } {
  if (!foldText(plain)) return { count: 0, lines: 0 };
  const { targets, error } = grepTargets(root, []);
  if (error) return { count: 0, lines: 0 };
  const found = grepFiles(root, targets, grepMatcher([plain], false));
  return { count: found.counts.size, lines: found.hits.length };
}

/** At most so many characters of what GET /find searches for. */
export const FIND_QUERY_MAX = FIND_TEXT_MAX;
/** Rows of each type GET /find answers at most (limit=), and by default. */
export const FIND_LIMIT_MAX = 50;
export const FIND_LIMIT = 20;
/** What an archive's /find leaves out: it says nothing of an agent (its sessions, lessons) and has no queue (tasks). */
export const FIND_NOT_IN_ARCHIVE: readonly RecordType[] = ["session", "lesson", "task"];

/** The question of GET /find read: the text (one search, as one argument of strom find), the types, the rows of each. */
export type FindAsk = { q: string; types: RecordType[]; limit: number } | { bad: string; code: "find.query" | "find.type"; params?: Record<string, string> };

/** GET /find?q=&type=&limit= read, or why it is refused (400). */
export function findAsk(params: URLSearchParams): FindAsk {
  const q = (params.get("q") ?? "").normalize("NFC").trim();
  if (!q || !foldText(q)) return { bad: "what to find? ?q=<1…200 characters>", code: "find.query" };
  if ([...q].length > FIND_QUERY_MAX) return { bad: `at most ${FIND_QUERY_MAX} characters to find`, code: "find.query" };
  if (/[\u0000-\u001f\u007f]/u.test(q)) return { bad: "what to find: a text with no control characters", code: "find.query" };
  const names = (params.get("type") ?? "")
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  const { types, unknown } = findTypes(names);
  if (unknown.length) return { bad: `unknown type "${unknown[0]}": ${FIND_ORDER.join(", ")}`, code: "find.type", params: { types: FIND_ORDER.join(", ") } };
  const l = params.get("limit");
  const limit = l === null || l === "" ? FIND_LIMIT : /^\d{1,3}$/u.test(l) ? Number(l) : NaN;
  if (!(limit >= 1 && limit <= FIND_LIMIT_MAX)) return { bad: `limit: rows of each type, 1–${FIND_LIMIT_MAX} (default ${FIND_LIMIT})`, code: "find.query" };
  return { q, types: names.length ? types : [...FIND_ORDER], limit };
}

/** A record found for the app: a house with its key (GET /houses/<key>), a task waiting for the person said so. */
export type FindAppHit = FindHit & { house?: string; waiting?: true };

/** The answer of GET /find. */
export interface FindAnswer {
  total: number;
  hits: FindAppHit[];
  groups: { type: string; total: number }[];
  /** Whose words are in the hits that hold somebody else's (theirsBeside; none: nobody's). */
  theirs?: { ids: string[]; from: string; task?: string }[];
  files?: { count: number; lines: number };
}

/**
 * The answer of GET /find (the shape of strom find --json, one search): the hits in the order of the groups, at most
 * `limit` of each type (groups[].total the whole count); records taken back left out; `files` only when the
 * research's files have the text. `houseKey` gives a house's key as GET /houses does. The bridge's thread
 * (core/livefind.ts) gives the index it keeps, the files' count it keeps and a `stop` (the app no longer waits).
 */
export function findForApp(
  tree: Tree,
  ask: { q: string; types: readonly RecordType[]; limit: number },
  opts: {
    archive?: boolean;
    houseKey?: (h: House) => string | undefined;
    index?: FindIndex;
    files?: (plain: string) => { count: number; lines: number };
    stop?: () => void;
  } = {},
): FindAnswer {
  const types = opts.archive ? ask.types.filter((t) => !FIND_NOT_IN_ARCHIVE.includes(t)) : ask.types;
  const index = opts.index ?? findIndex(tree, types);
  const found = matchQuery(index, ask.q, types, { live: true, ...(opts.stop ? { stop: opts.stop } : {}) });
  const groups = findGroups(found.map((m) => ({ type: m.entry.type })));
  const hits: FindAppHit[] = [];
  for (const g of groups)
    for (const m of found.filter((x) => x.entry.type === g.type).slice(0, ask.limit)) {
      const r = tree.get(m.entry.id);
      if (!r) continue; // its file gone meanwhile
      const h = findHit(tree, r, ask.q, m.label, false);
      const house = r.type === "house" ? opts.houseKey?.(r) : undefined;
      const waiting = r.type === "task" && r.state === "waiting" && !isHanded(r);
      // a house's history, its holders and residents: one part of the house's page (timeline)
      const field = r.type === "house" && (h.field === "holder" || h.field === "resident") ? "timeline" : h.field;
      hits.push({ ...h, field, ...(house ? { house } : {}), ...(waiting ? { waiting: true as const } : {}) });
    }
  opts.stop?.();
  const plain = parseQuery(ask.q).plain;
  const files = opts.files ? opts.files(plain) : findInFiles(tree.root, plain);
  return { total: found.length, hits, groups, ...(files.count ? { files } : {}), ...theirsBeside(tree, hits) };
}
