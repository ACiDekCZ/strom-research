// The Strom app's lists of people worked by an agent (spec 190 U1): `strom list ls|show|create|add|remove|note`, and the
// task "a list after the person's request" (`strom list task`, the app's POST /lists/task) — the person says in words
// which people belong on a list, the agent finds them in the research and puts each on the list with why and on what
// source. The list is the app's own record the research keeps (`_STROM_LIST`, core/apprecords.ts, data/app/lists.json):
// written here item by item with a new `_UPD`, it goes back to the app with the next tree.ged (the app takes the later
// one, its merge of 168 U3); nothing of the records of the research is changed.
//
// What the app reads of a list (its PersonList, strom-beta src/types.ts) is kept as it came; this adds only fields the
// app keeps as they are when it does not know them (spec 189 D1):
//   request   {text, at, task?}       the person's words of which people belong on it (W2), the last task of it
//   proposed  [{person, at, sources?, task?}]  people an agent put on the list that no person confirmed yet (W3): a row
//                                     the app marks as the agent's until the person edits or confirms it (then the app
//                                     takes it out of `proposed`)
// and uses the app's own: personIds, removed (taken off by hand — never put back by an agent, K1.2), personNotes
// (why, with its source: at most 300 characters as the app keeps them), origin {by: "agent", at} of a list an agent made.
//
// An agent only adds: a person the person took off the list is refused (list.removed), a row the person put on the list
// or confirmed is never taken off nor its note rewritten (list.by-person); it takes off only its own proposed rows.
// A person at a terminal works the list as in the app: a person taken off is remembered as taken off by hand.
// Lists that keep themselves up to date (an automatic list, the app's ready-made one) are only read; so are the app's
// lists of houses and of the material (spec 191, `of`): no person is ever put on them (list.kind).
//
// A list's description (spec 190 W4, N3): `description {text, at, by: agent|person, task?, images?}` — text with headings
// (`## `), bullets, bold and italics and pictures only of the material of the app's tree, each a line of its own
// `![caption](I0214)` (the research's material); `images` [{id, sha}] says each picture's file by its SHA-256 (the app's
// _STROM_SHA), so the app finds it in its own material with no bridge (a gift, a print). No HTML, no address, no link:
// the app draws the text itself (strom list describe; the task of a description: strom list task <list> --describe).
// An agent never rewrites the person's description.

import crypto from "node:crypto";
import { UsageError } from "./errors.ts";
import { APP_DATA_MAX, APP_LISTS_FILE, APP_LISTS_MAX, LIST_NEVER_SEEN, listOf, readAppLists, type AppItem, type ListOf } from "./apprecords.ts";
import { stringifyCanonical } from "./json.ts";
import { LIST_ORIGIN, type Input, type Person, type Session, type Source, type Task } from "./model.ts";

export { LIST_ORIGIN };
import { normId, create } from "./records.ts";
import { foldText, withoutFormat } from "./text.ts";
import { now, type Tree } from "./tree.ts";
import { actsAsArchive, stateOf } from "./state.ts";
import { phrase } from "./phrases.ts";
import { isMaterial } from "./material.ts";
import { inTree } from "./treemedia.ts";

/** The longest note of a person on a list (user-perceived characters: the app's ALERT_PERSON_NOTE_MAX). */
export const LIST_NOTE_MAX = 300;
/** The longest request (characters, as the app counts them). */
export const LIST_REQUEST_MAX = 2000;
/** The longest name of a list. */
export const LIST_NAME_MAX = 120;
/** The most sources one row names. */
const SOURCES_MAX = 5;
/** A source's title in a note: at most so many characters. */
const TITLE_IN_NOTE = 80;

/** One row an agent put on a list, not confirmed by the person yet. */
export interface ProposedRow {
  person: string;
  at: string;
  sources?: string[];
  task?: string;
}

/** A list's description as kept (spec 190 W4): its text, when and by whom, the task of an agent's, its pictures' files. */
export interface ListDescription {
  text: string;
  at: string;
  by: "agent" | "person";
  task?: string;
  images?: { id: string; sha: string }[];
}

/** A list as strom reads it: the people as the research's IDs (merges followed). */
export interface ListView {
  id: string;
  name: string;
  /** auto: its people come from its rule (an automatic list, the ready-made one): only read. */
  kind: "fixed" | "auto";
  /** What it holds (spec 191): people, houses, files of the material, or a kind of a newer app (other). */
  of: ListOf;
  /** The items of a list of houses or of the material as the app wrote them, in its order (core/listitems.ts); else none. */
  items: Record<string, unknown>[];
  builtin?: string;
  persons: string[];
  removed: string[];
  notes: Map<string, string>;
  proposed: Map<string, ProposedRow>;
  request?: { text: string; at: string; task?: string };
  description?: ListDescription;
  byAgent: boolean;
  alert: boolean;
  upd: string;
}

const XREF = /^@([PF]\d+)@$/u;
const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
/** How many user-perceived characters a text has (as the app counts a note). */
export const graphemes = (s: string): number => [...segmenter.segment(s)].length;
const clip = (s: string, max: number): string => {
  const parts = [...segmenter.segment(s)].map((x) => x.segment);
  return parts.length <= max ? s : `${parts.slice(0, max - 1).join("").trimEnd()}…`;
};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);

/** The person by ID through merges, if the research has them (none retracted). */
export function personNow(tree: Tree, id: string): string | undefined {
  let p = tree.get<Person>(id);
  for (let hops = 0; p?.mergedInto && hops < 16; hops++) p = tree.get<Person>(p.mergedInto);
  return p && p.type === "person" && !p.retracted ? p.id : undefined;
}

/** A kept reference ("@P0001@") as the person now, none if it is no person of the research. */
function refPerson(tree: Tree, v: unknown): string | undefined {
  const m = typeof v === "string" ? XREF.exec(v) : null;
  return m && m[1]!.startsWith("P") ? personNow(tree, m[1]!) : undefined;
}

const ids = (tree: Tree, v: unknown): string[] => [...new Set((Array.isArray(v) ? v : []).map((x) => refPerson(tree, x)).filter((x): x is string => !!x))];

/** Whether the list keeps itself up to date (its people come from its rule). */
function autoOf(d: Record<string, unknown>): boolean {
  if (d.builtin !== undefined) return true;
  if (d.dynamic === true) return true;
  const custom = isObj(d.custom) ? d.custom : isObj(d.customUnknown) ? d.customUnknown : undefined;
  return custom?.auto === true;
}

/** A kept list as strom reads it (a deletion or one without its JSON: none). */
export function viewOf(tree: Tree, it: AppItem): ListView | undefined {
  const d = it.data;
  if (it.del || !d) return undefined;
  const notes = new Map<string, string>();
  for (const n of Array.isArray(d.personNotes) ? d.personNotes : []) {
    const p = isObj(n) ? refPerson(tree, n.person) : undefined;
    const text = isObj(n) ? str(n.note)?.trim() : undefined;
    if (p && text && !notes.has(p)) notes.set(p, text);
  }
  const proposed = new Map<string, ProposedRow>();
  for (const r of Array.isArray(d.proposed) ? d.proposed : []) {
    const p = isObj(r) ? refPerson(tree, r.person) : undefined;
    if (!p || proposed.has(p) || !isObj(r)) continue;
    const sources = Array.isArray(r.sources) ? r.sources.filter((s): s is string => typeof s === "string") : [];
    proposed.set(p, { person: p, at: str(r.at) ?? "", ...(sources.length ? { sources } : {}), ...(str(r.task) ? { task: str(r.task) } : {}) });
  }
  const req = isObj(d.request) && str(d.request.text)?.trim() ? d.request : undefined;
  const origin = isObj(d.origin) ? d.origin : undefined;
  const persons = ids(tree, d.personIds);
  const of = listOf(d);
  const items = of === "houses" ? d.houses : of === "media" ? d.media : undefined;
  const desc = isObj(d.description) && str(d.description.text)?.trim() ? d.description : undefined;
  return {
    id: it.id,
    name: str(d.name)?.trim() ?? "",
    kind: autoOf(d) ? "auto" : "fixed",
    of,
    items: Array.isArray(items) ? items.filter(isObj) : [],
    ...(str(d.builtin) ? { builtin: str(d.builtin) } : {}),
    persons,
    removed: ids(tree, d.removed),
    notes,
    // only the rows still on the list
    proposed: new Map([...proposed].filter(([p]) => persons.includes(p))),
    ...(req ? { request: { text: str(req.text)!.trim(), at: str(req.at) ?? "", ...(str(req.task) ? { task: str(req.task) } : {}) } } : {}),
    ...(desc ? { description: descriptionOf(desc) } : {}),
    byAgent: origin?.by === "agent",
    alert: isObj(d.alert) && d.alert.on === true,
    upd: it.upd,
  };
}

/** A kept description as read (the app's own as it wrote it: any `by` but agent is the person's). */
function descriptionOf(d: Record<string, unknown>): ListDescription {
  const images = (Array.isArray(d.images) ? d.images : []).filter(isObj).map((x) => ({ id: str(x.id) ?? "", sha: str(x.sha) ?? "" })).filter((x) => x.id && x.sha);
  return {
    text: str(d.text)!,
    at: str(d.at) ?? "",
    by: d.by === "agent" ? "agent" : "person",
    ...(str(d.task) ? { task: str(d.task) } : {}),
    ...(images.length ? { images } : {}),
  };
}

/** The lists of the research (deleted ones not), in the order the research first had each. */
export function listViews(tree: Tree): ListView[] {
  return readAppLists(tree).items.map((it) => viewOf(tree, it)).filter((v): v is ListView => !!v);
}

/** The name a list is shown by (the app's ready-made one has none of its own). */
export const listName = (v: Pick<ListView, "name" | "builtin">): string => v.name || (v.builtin ? `(${v.builtin})` : "");

/** A list by its id, or by its whole name (any case, any accent); refused with the lists there are. */
export function findList(tree: Tree, ref: string): { item: AppItem; view: ListView } {
  const r = ref.normalize("NFC").trim();
  const items = readAppLists(tree).items;
  const views = items.map((it) => ({ item: it, view: viewOf(tree, it) })).filter((x): x is { item: AppItem; view: ListView } => !!x.view);
  const byId = views.find((x) => x.item.id === r);
  if (byId) return byId;
  const named = views.filter((x) => x.view.name && foldText(x.view.name) === foldText(r));
  if (named.length === 1) return named[0]!;
  const hint = views.length ? `strom list ls — the lists (${views.slice(0, 5).map((x) => x.item.id).join(", ")}${views.length > 5 ? ", …" : ""})` : 'strom list create "<name>" — no list in this research yet';
  throw new UsageError(named.length > 1 ? `${named.length} lists are named "${r}": name it by its id` : `no list "${r}" in this research`, { code: "list.unknown", params: { list: r }, hint });
}

/** A person given on the command line, as the research has them now (merges followed). */
export function personArg(tree: Tree, raw: string): string {
  const id = normId(raw, "person");
  const here = /^P\d+$/u.test(id) ? personNow(tree, id) : undefined;
  if (!here) throw new UsageError(`no person ${raw.trim()} in this research`, { code: "list.person", params: { person: raw.trim() }, hint: "strom person list <name> — the people and their IDs" });
  return here;
}

/** The sources given (S…), each a source of the research; their titles for the note. */
function sourcesArg(tree: Tree, raw: readonly string[]): { ids: string[]; titles: string[] } {
  const ids: string[] = [];
  const titles: string[] = [];
  for (const r of raw.flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean)) {
    const id = normId(r, "source");
    const s = tree.get<Source>(id);
    if (!s || s.type !== "source" || s.retracted) throw new UsageError(`no source ${r} in this research`, { code: "list.source", params: { source: r }, hint: "strom source list — the sources and their IDs" });
    if (ids.includes(id)) continue;
    ids.push(id);
    titles.push(clip(s.title.normalize("NFC").replace(/\s+/gu, " ").trim(), TITLE_IN_NOTE));
  }
  if (ids.length > SOURCES_MAX) throw new UsageError(`at most ${SOURCES_MAX} sources to one person on a list`, { code: "list.source", params: { most: String(SOURCES_MAX) } });
  return { ids, titles };
}

/** A note as the app keeps it: one text, its line breaks \n, trimmed; refused over LIST_NOTE_MAX characters. */
function noteText(why: string, titles: readonly string[]): string {
  const base = withoutFormat(why.normalize("NFC").replace(/\r\n?/gu, "\n").replace(/[^\P{Cc}\n]/gu, " ")).trim();
  const text = titles.length ? `${base}${base ? " " : ""}(${titles.join("; ")})` : base;
  const n = graphemes(text);
  if (n > LIST_NOTE_MAX)
    throw new UsageError(`a person's note on a list holds at most ${LIST_NOTE_MAX} characters, its sources' titles included (this one ${n})`, {
      code: "list.note-long",
      params: { max: String(LIST_NOTE_MAX), length: String(n) },
      hint: "a shorter --why: one sentence of what the source says of them",
    });
  return text;
}

/** Who writes: an agent (a session, or an agent's shell outside one) — its rows proposed — or the person. */
export const writtenByAgent = (tree: Tree): boolean => tree.actor !== "user";

/** The session's task, when a session of an agent writes (its rows name it). */
function sessionTask(tree: Tree): string | undefined {
  if (!/^N\d+$/u.test(tree.actor)) return undefined;
  const s = tree.get<Session>(tree.actor);
  return s?.task;
}

/** The list's data with one change, written as one logged operation (its _UPD now: the app takes it as later). */
function writeList(tree: Tree, item: AppItem, data: Record<string, unknown>, summary: string, records: Task[] = []): AppItem {
  const lists = readAppLists(tree);
  const upd = laterThan(item.upd);
  // the app's version this write started from (kept until the app's next one is taken): a version of the app later
  // than it is merged row by row with what strom wrote since (core/apprecords.ts mergeListRows), never lost to it
  const base = item.base ?? (item.upd || LIST_NEVER_SEEN);
  const next: AppItem = { id: item.id, upd, base, data: { ...data, id: item.id, updated: upd } };
  const size = Buffer.byteLength(JSON.stringify(next.data), "utf8");
  if (size > APP_DATA_MAX)
    throw new UsageError(`the list would be larger than the app takes (${size} of at most ${APP_DATA_MAX} bytes): nothing written`, { code: "list.large", params: { max: String(APP_DATA_MAX) }, hint: "shorter notes, or another list" });
  const at = lists.items.findIndex((x) => x.id === item.id);
  if (at < 0) {
    if (lists.items.length >= APP_LISTS_MAX) throw new UsageError(`a research keeps at most ${APP_LISTS_MAX} lists (deleted ones counted)`, { code: "list.large", params: { max: String(APP_LISTS_MAX) } });
    lists.items.push(next);
  } else lists.items[at] = next;
  tree.putMany(records, [{ rel: APP_LISTS_FILE, content: stringifyCanonical(lists) }], { op: "list.edit", targets: [], summary: `list ${item.id}: ${summary}` });
  return next;
}

/** Now, later than the list's last change by at least a millisecond (the app takes only a later _UPD). */
function laterThan(upd: string): string {
  const t = Date.parse(now());
  const was = Date.parse(upd);
  return new Date(Number.isFinite(was) && was >= t ? was + 1 : t).toISOString();
}

const asRef = (p: string) => `@${p}@`;

/** The list's data with its rows set: people, notes, proposed (each kept in the app's form, other fields as they came). */
function withRows(tree: Tree, item: AppItem, f: { persons?: string[]; removed?: string[]; notes?: Map<string, string>; proposed?: Map<string, ProposedRow> }): Record<string, unknown> {
  const d: Record<string, unknown> = { ...item.data };
  if (f.persons) d.personIds = f.persons.map(asRef);
  if (f.removed) {
    if (f.removed.length) d.removed = f.removed.map(asRef);
    else delete d.removed;
  }
  if (f.notes) {
    const on = new Set(f.persons ?? ids(tree, d.personIds));
    const notes = [...f.notes].filter(([p, n]) => on.has(p) && n).map(([p, n]) => ({ person: asRef(p), note: n }));
    if (notes.length) d.personNotes = notes;
    else delete d.personNotes;
  }
  if (f.proposed) {
    const rows = [...f.proposed.values()].map((r) => ({ person: asRef(r.person), at: r.at, ...(r.sources?.length ? { sources: r.sources } : {}), ...(r.task ? { task: r.task } : {}) }));
    if (rows.length) d.proposed = rows;
    else delete d.proposed;
  }
  // done (a checklist's ticks) only of its people
  if (f.persons && Array.isArray(d.done)) {
    const on = new Set(f.persons);
    d.done = ids(tree, d.done).filter((p) => on.has(p)).map(asRef);
  }
  return d;
}

/** What a list holds, in words (an error's, the brief's). */
export const listHolds = (v: Pick<ListView, "of">): string =>
  v.of === "houses" ? "a list of houses" : v.of === "media" ? "a list of materials" : v.of === "other" ? "a list of a kind this strom does not know (a newer Strom app's)" : "a list of people";

/**
 * The one check before anything of a list is written or a task of it asked: a list of houses or of the material (list.kind)
 * and one that keeps itself up to date (list.auto) are only read.
 */
function refuseReadOnly(v: ListView): void {
  if (v.of !== "people")
    throw new UsageError(`'${listName(v) || v.id}' is ${listHolds(v)}; people cannot be added to it. Lists of houses and materials are edited in the Strom app.`, { code: "list.kind", params: { list: v.id, of: v.of }, hint: `strom list show ${v.id} — what is on it` });
  if (v.kind === "auto")
    throw new UsageError(`the list ${v.id} keeps itself up to date (its people come from its rule): only read`, { code: "list.auto", params: { list: v.id }, hint: 'strom list create "<name>" — a fixed list of its own' });
}

export interface AddAsk {
  why?: string;
  sources?: string[];
}

/** Put people on a fixed list (one already on it: as it is). An agent's rows are proposed, each with why (and sources). */
export function addToList(tree: Tree, ref: string, people: readonly string[], ask: AddAsk): { list: string; added: string[]; already: string[]; upd?: string } {
  const { item, view } = findList(tree, ref);
  refuseReadOnly(view);
  const agent = writtenByAgent(tree);
  const why = ask.why?.trim() ?? "";
  if (agent && !why)
    throw new UsageError("an agent puts a person on a list with why they belong on it: --why \"<what the source says of them>\" (and --source S…)", { code: "list.why", hint: `strom list add ${view.id} P0001 --why "<why>" --source S0001` });
  const src = sourcesArg(tree, ask.sources ?? []);
  const note = why || src.titles.length ? noteText(why, src.titles) : "";
  const persons = [...view.persons];
  const removed = [...view.removed];
  const notes = new Map(view.notes);
  const proposed = new Map(view.proposed);
  const added: string[] = [];
  const already: string[] = [];
  const task = sessionTask(tree);
  const at = now();
  for (const raw of people) {
    const p = personArg(tree, raw);
    if (persons.includes(p)) {
      if (!already.includes(p)) already.push(p);
      continue;
    }
    if (removed.includes(p)) {
      // taken off by hand: an agent never puts them back (K1.2); the person may
      if (agent)
        throw new UsageError(`${p} was taken off the list ${view.id} by the person: never put back`, { code: "list.removed", params: { list: view.id, person: p }, hint: `strom list show ${view.id} — who is on it and who was taken off` });
      removed.splice(removed.indexOf(p), 1);
    }
    persons.push(p);
    added.push(p);
    if (note) notes.set(p, note);
    if (agent) proposed.set(p, { person: p, at, ...(src.ids.length ? { sources: src.ids } : {}), ...(task ? { task } : {}) });
  }
  if (!added.length) return { list: view.id, added, already };
  // the people a task of this list put on, kept on the task (GET /tasks: added, review — spec 190, its done tasks)
  const t = task ? tree.get<Task>(task) : undefined;
  const tally = t && listOfTask(t) === view.id && t.listWork !== "describe" ? { ...t, listAdded: [...new Set([...(t.listAdded ?? []), ...added])] } : undefined;
  const { upd } = writeList(tree, item, withRows(tree, item, { persons, removed, notes, proposed }), `${added.length} added${agent ? " (proposed)" : ""}`, tally ? [tally] : []);
  return { list: view.id, added, already, upd };
}

/** Take people off a fixed list. The person's: remembered as taken off by hand. An agent: only its own proposed rows. */
export function removeFromList(tree: Tree, ref: string, people: readonly string[]): { list: string; removed: string[]; absent: string[]; upd?: string } {
  const { item, view } = findList(tree, ref);
  refuseReadOnly(view);
  const agent = writtenByAgent(tree);
  const persons = [...view.persons];
  const off = [...view.removed];
  const notes = new Map(view.notes);
  const proposed = new Map(view.proposed);
  const taken: string[] = [];
  const absent: string[] = [];
  for (const raw of people) {
    const p = personArg(tree, raw);
    if (!persons.includes(p)) {
      if (!absent.includes(p)) absent.push(p);
      continue;
    }
    if (agent && !proposed.has(p))
      throw new UsageError(`${p} is on the list ${view.id} by the person (put on or confirmed by them): only they take them off`, { code: "list.by-person", params: { list: view.id, person: p }, hint: "say it in the close of the session (strom session close --done …): the person decides" });
    persons.splice(persons.indexOf(p), 1);
    notes.delete(p);
    proposed.delete(p);
    if (!agent && !off.includes(p)) off.push(p);
    taken.push(p);
  }
  if (!taken.length) return { list: view.id, removed: taken, absent };
  const { upd } = writeList(tree, item, withRows(tree, item, { persons, removed: off, notes, proposed }), `${taken.length} taken off`);
  return { list: view.id, removed: taken, absent, upd };
}

/** A person's note on a list set (empty: taken off). An agent: on its own proposed rows, or where there is none yet. */
export function noteOnList(tree: Tree, ref: string, person: string, text: string, sources: readonly string[] = []): { list: string; person: string; note: string | null; upd: string } {
  const { item, view } = findList(tree, ref);
  refuseReadOnly(view);
  const p = personArg(tree, person);
  if (!view.persons.includes(p)) throw new UsageError(`${p} is not on the list ${view.id}`, { code: "list.not-on", params: { list: view.id, person: p }, hint: `strom list add ${view.id} ${p} --why "…"` });
  const agent = writtenByAgent(tree);
  if (agent && !view.proposed.has(p) && view.notes.has(p))
    throw new UsageError(`the note of ${p} on the list ${view.id} is the person's: not rewritten`, { code: "list.by-person", params: { list: view.id, person: p }, hint: "say it in the close of the session: the person decides" });
  const src = sourcesArg(tree, sources);
  const note = noteText(text, src.titles);
  const notes = new Map(view.notes);
  if (note) notes.set(p, note);
  else notes.delete(p);
  const proposed = new Map(view.proposed);
  const row = proposed.get(p);
  if (row && src.ids.length) proposed.set(p, { ...row, sources: src.ids });
  const { upd } = writeList(tree, item, withRows(tree, item, { notes, proposed }), note ? "a note set" : "a note taken off");
  return { list: view.id, person: p, note: note || null, upd };
}

/** A new list's id, in the app's way (`pl-` and random letters and digits), none of the research's lists. */
function newListId(tree: Tree): string {
  const taken = new Set(readAppLists(tree).items.map((x) => x.id));
  for (;;) {
    const id = `pl-${crypto.randomBytes(6).toString("base64url").replace(/[^A-Za-z0-9]/gu, "").toLowerCase().slice(0, 8)}`;
    if (id.length >= 7 && !taken.has(id)) return id;
  }
}

/** A list's name as taken: one line, NFC, of some characters; refused when another list has it (any case, any accent). */
function nameArg(tree: Tree, raw: string): string {
  const name = withoutFormat(raw.normalize("NFC").replace(/[\p{Cc}]/gu, " ")).replace(/\s+/gu, " ").trim();
  if (!name) throw new UsageError("a list needs its name", { code: "list.name", hint: 'strom list create "<name>"' });
  if ([...name].length > LIST_NAME_MAX) throw new UsageError(`a list's name holds at most ${LIST_NAME_MAX} characters`, { code: "list.name", params: { max: String(LIST_NAME_MAX) } });
  const same = listViews(tree).find((v) => v.name && foldText(v.name) === foldText(name));
  if (same) throw new UsageError(`a list named "${same.name}" is there already: ${same.id}`, { code: "list.exists", params: { list: same.id }, hint: `strom list show ${same.id}` });
  return name;
}

/** The person's request as taken: NFC, its line breaks \n, never empty nor over LIST_REQUEST_MAX. */
export function requestText(raw: string): string {
  const text = raw.normalize("NFC").replace(/\r\n?/gu, "\n").trim();
  if (!text) throw new UsageError("a request needs its words: which people belong on the list", { code: "list.request", params: { max: String(LIST_REQUEST_MAX) } });
  if ([...text].length > LIST_REQUEST_MAX) throw new UsageError(`a request holds at most ${LIST_REQUEST_MAX} characters (this one ${[...text].length})`, { code: "list.request", params: { max: String(LIST_REQUEST_MAX) } });
  return text;
}

/** The longest note of a list's highlight (user-perceived characters: the app's ALERT_NOTE_MAX). */
export const ALERT_NOTE_MAX = 500;
/** The ready-made symbols of a highlight (the app's ALERT_PRESETS). */
const ALERT_PRESETS = ["story", "soldier", "document", "photo", "house", "verify", "memory"];

/** A refusal of a highlight given with a new list's request. */
const alertRefused = (why: string): UsageError => new UsageError(`--alert-json: ${why}`, { code: "list.body", hint: "strom help list task" });

/** A highlight's symbol as the app keeps it (its sanitizeAlertSymbol): null, an emoji (one picture) or 1–3 letters or digits. */
function alertSymbol(raw: unknown): { t: "emoji" | "text"; v: string } | null {
  if (raw === null) return null;
  if (!isObj(raw) || Object.keys(raw).some((k) => k !== "t" && k !== "v") || typeof raw.v !== "string") throw alertRefused('"symbol": null, {"t": "emoji", "v": "<one emoji>"} or {"t": "text", "v": "<1-3 letters or digits>"}');
  const v = raw.v.normalize("NFC").trim();
  if (raw.t === "text") {
    if (!/^[\p{L}\p{N}]{1,3}$/u.test(v)) throw alertRefused('a text symbol is 1-3 letters or digits');
    return { t: "text", v };
  }
  if (raw.t === "emoji") {
    // one picture: no letter, digit nor a flag's letters (the app's cleanEmoji), the text form shown as a picture
    if (!v || v.length > 32 || graphemes(v) !== 1 || /[\u{1F1E6}-\u{1F1FF}]/u.test(v) || !/\p{Extended_Pictographic}|\p{Emoji_Presentation}/u.test(v) || (/[\p{L}\p{N}]/u.test(v) && !/\p{Extended_Pictographic}/u.test(v)))
      throw alertRefused("an emoji symbol is one picture");
    return { t: "emoji", v: [...v].length === 1 && !/\p{Emoji_Presentation}/u.test(v) ? `${v}\uFE0F` : v };
  }
  throw alertRefused('a symbol\'s "t" is "emoji" or "text"');
}

/**
 * A new list's highlight as the person set it in the Strom app (spec 189 W6), taken only in the app's own shape: on,
 * symbol, where {card, table}, gift, preset, note (plain text, at most ALERT_NOTE_MAX). A value of another type or form is
 * refused (list.body); a key the app does not know (a newer app's) is left out — nothing else is kept.
 */
export function alertArg(raw: unknown): Record<string, unknown> {
  if (!isObj(raw)) throw alertRefused("the highlight as a JSON object");
  const flag = (k: string): boolean | undefined => {
    const v = raw[k];
    if (v === undefined) return undefined;
    if (typeof v !== "boolean") throw alertRefused(`"${k}": true or false`);
    return v;
  };
  const out: Record<string, unknown> = { on: flag("on") ?? false };
  if (raw.symbol !== undefined) out.symbol = alertSymbol(raw.symbol);
  if (raw.where !== undefined) {
    const w = raw.where;
    if (!isObj(w) || Object.entries(w).some(([k, v]) => (k !== "card" && k !== "table") || typeof v !== "boolean")) throw alertRefused('"where": {"card": true|false, "table": true|false}');
    out.where = { ...(w.card !== undefined ? { card: w.card } : {}), ...(w.table !== undefined ? { table: w.table } : {}) };
  }
  const gift = flag("gift");
  if (gift !== undefined) out.gift = gift;
  if (raw.preset !== undefined) {
    if (typeof raw.preset !== "string" || !ALERT_PRESETS.includes(raw.preset)) throw alertRefused(`"preset": one of ${ALERT_PRESETS.join(", ")}`);
    out.preset = raw.preset;
  }
  if (raw.note !== undefined) {
    if (typeof raw.note !== "string") throw alertRefused('"note": plain text');
    const note = withoutFormat(raw.note.normalize("NFC").replace(/\r\n?/gu, "\n").replace(/[^\P{Cc}\n]/gu, " ")).trim();
    // (a character of many marks is one grapheme: the code units bounded too)
    if (graphemes(note) > ALERT_NOTE_MAX || note.length > ALERT_NOTE_MAX * 16) throw alertRefused(`"note": at most ${ALERT_NOTE_MAX} characters`);
    if (note) out.note = note;
  }
  return out;
}

/**
 * A list's request is the person's own words (the brief quotes them as what the task is): never set by an agent — its
 * session nor its shell (spec 190 U1, found by the check of 17 Dec: an agent's shell asked a task of its own words).
 */
export function refuseAgentRequest(tree: Tree, agent = false): void {
  if (agent || writtenByAgent(tree))
    throw taskRefused("list.session", "a list's request is the person's own (the Strom app, the person's terminal) — never an agent's, in a session or its shell", {}, 'strom list create "<name>" and strom list add — an agent works a list itself');
}

/** A new fixed list (empty). An agent's: origin agent. With a request (the person's alone), it is kept on the list. */
export function createList(tree: Tree, rawName: string, o: { request?: string; alert?: Record<string, unknown> } = {}): { item: AppItem; view: ListView } {
  const name = nameArg(tree, rawName);
  if (o.request !== undefined) refuseAgentRequest(tree);
  const request = o.request !== undefined ? requestText(o.request) : undefined;
  const id = newListId(tree);
  const at = now();
  const data: Record<string, unknown> = {
    id,
    name,
    dynamic: false,
    personIds: [],
    sort: "old",
    updated: at,
    ...(writtenByAgent(tree) ? { origin: { by: "agent", at } } : {}),
    ...(request ? { request: { text: request, at } } : {}),
    ...(o.alert ? { alert: o.alert } : {}),
  };
  const item: AppItem = { id, upd: "", data };
  const made = writeList(tree, item, data, "made");
  return { item: made, view: viewOf(tree, made)! };
}

/** The list a task works (origin list:<id>), else none. */
export const listOfTask = (t: Pick<Task, "origin"> | undefined): string | undefined =>
  t && typeof t.origin === "string" && t.origin.startsWith(LIST_ORIGIN) && t.origin.length > LIST_ORIGIN.length ? t.origin.slice(LIST_ORIGIN.length) : undefined;

/** A task of a list after the person's request. */
export const isListTask = (t: Pick<Task, "origin"> | undefined): boolean => listOfTask(t) !== undefined;

/** What a task of a list does: fill it in after its request, or write its description (spec 190 W4). */
export const listWorkOf = (t: Pick<Task, "listWork">): "fill" | "describe" => (t.listWork === "describe" ? "describe" : "fill");

/** The open task of a list (not done nor dropped) of that work, if there is one. */
export function openListTask(tree: Tree, list: string, work: "fill" | "describe" = "fill"): Task | undefined {
  return tree.list<Task>("task").find((t) => !t.retracted && listOfTask(t) === list && listWorkOf(t) === work && t.state !== "done" && t.state !== "dropped");
}

export interface ListTaskAsk {
  /** An existing list (its id or name); none: a new list of `name`. */
  list?: string;
  name?: string;
  /** The person's words (a new list: required; an existing one: its kept request, else required). */
  request?: string;
  /** A new list's highlight, as the app keeps it (spec 189 W6): only kept. */
  alert?: Record<string, unknown>;
  /** The task of the list's description (spec 190 W4) instead of filling it in: an existing list, nothing else asked. */
  describe?: boolean;
}

/** A refusal of a list's task with its stable code. */
function taskRefused(code: string, message: string, params: Record<string, string> = {}, hint?: string): UsageError {
  return new UsageError(message, { code, params, hint: hint ?? "strom help list task" });
}

/**
 * The task "a list after the person's request" (W2): the list made (a new one) or its request set (an existing one), the
 * task first in the queue (the person asked). One open task a list: asked again, its request set and the same task
 * given (again: true). Refused to an agent, its session or its shell (the request is the person's: list.session) and in an archive
 * or a research waiting for its agent (nobody would do it: list.agent).
 */
export function askList(tree: Tree, ask: ListTaskAsk): { list: string; task: Task; again: boolean; made: boolean } {
  refuseAgentRequest(tree);
  if (actsAsArchive(tree))
    throw taskRefused("list.agent", `no agent works in this research now (${stateOf(tree)}): a list's request waits for nobody to do it`, { state: stateOf(tree) }, "work with an agent switched on first (strom mode research), then the request");
  if (ask.describe) return askDescription(tree, ask);
  let found: { item: AppItem; view: ListView };
  let made = false;
  if (ask.list !== undefined) {
    if (ask.name !== undefined || ask.alert !== undefined) throw taskRefused("list.body", "an existing list (--list) takes no name nor highlight: those are set in the app");
    found = findList(tree, ask.list);
    refuseReadOnly(found.view);
    if (ask.request === undefined && !found.view.request) throw taskRefused("list.request", `the list ${found.view.id} has no request yet: say which people belong on it`, { list: found.view.id }, `strom list task ${found.view.id} --request "<which people>"`);
  } else {
    if (ask.name === undefined) throw taskRefused("list.body", "a new list needs its name (or an existing list: its id)", {}, 'strom list task --new "<name>" --request "<which people>"');
    if (ask.request === undefined) throw taskRefused("list.request", "a new list's request: which people belong on it", {}, 'strom list task --new "<name>" --request "<which people>"');
    found = createList(tree, ask.name, { request: ask.request, ...(ask.alert ? { alert: ask.alert } : {}) });
    made = true;
  }
  const { view } = found;
  const text = ask.request !== undefined ? requestText(ask.request) : view.request!.text;
  const open = openListTask(tree, view.id);
  const at = now();
  const lang = tree.lang;
  const task =
    open ??
    create<Task>(
      tree,
      "task",
      {
        level: "enrich",
        priority: 5,
        what: phrase(lang, "task.list.what", { name: clip(listName(view), 80) }),
        where: [phrase(lang, "task.list.where")],
        why: phrase(lang, "task.list.why"),
        doneWhen: phrase(lang, "task.list.done"),
        subject: [],
        state: "open",
        origin: `${LIST_ORIGIN}${view.id}`,
        asked: at,
        queueAt: { do: "next", at },
      },
      (id) => `+${id} task of the list ${view.id} after the person's request`,
    );
  // the request kept on the list with its task (the app shows it, "Fill in by the request" asks the same again)
  // (the item as written above, not read again: a dry run keeps nothing)
  const kept = found.item;
  const req = isObj(kept.data?.request) ? kept.data!.request : undefined;
  if (!req || str(req.text) !== text || str(req.task) !== task.id)
    writeList(tree, kept, { ...kept.data, request: { text, at: str(req?.text) === text && str(req?.at) ? str(req!.at)! : at, task: task.id } }, "its request set");
  return { list: view.id, task, again: !!open, made };
}

/**
 * The task of a list's description (spec 190 W4, the app's "Write the description by the agent": POST /lists/task {list,
 * describe: true}): an existing list, first in the queue; one open such task a list (asked again: the same, again).
 * The person's alone, as a list's request; refused while the person's own description is there (the agent never
 * rewrites it: list.by-person).
 */
function askDescription(tree: Tree, ask: ListTaskAsk): { list: string; task: Task; again: boolean; made: boolean } {
  if (ask.list === undefined) throw taskRefused("list.body", "a list's description is asked of an existing list: its id", {}, "strom list task <list> --describe");
  if (ask.name !== undefined || ask.alert !== undefined || ask.request !== undefined) throw taskRefused("list.body", "the description's task takes the list alone (no name, request nor highlight)", {}, "strom list task <list> --describe");
  const { view } = findList(tree, ask.list);
  refuseReadOnly(view);
  if (view.description?.by === "person")
    throw taskRefused("list.by-person", `the list ${view.id} has the person's own description: an agent does not rewrite it`, { list: view.id }, "the person changes it in the Strom app");
  const open = openListTask(tree, view.id, "describe");
  if (open) return { list: view.id, task: open, again: true, made: false };
  const lang = tree.lang;
  const at = now();
  const task = create<Task>(
    tree,
    "task",
    {
      level: "enrich",
      priority: 5,
      what: phrase(lang, "task.list.describe.what", { name: clip(listName(view), 80) }),
      where: [phrase(lang, "task.list.where")],
      why: phrase(lang, "task.list.describe.why"),
      doneWhen: phrase(lang, "task.list.describe.done"),
      subject: [],
      state: "open",
      origin: `${LIST_ORIGIN}${view.id}`,
      listWork: "describe",
      asked: at,
      queueAt: { do: "next", at },
    },
    (id) => `+${id} task of the description of the list ${view.id}`,
  );
  return { list: view.id, task, again: false, made: false };
}

// ── the description (spec 190 W4, N3) ─────────────────────────────────────────────────────────────────────────────

/** The longest description (characters, as the app counts them). */
export const DESCRIPTION_MAX = 20000;
/** The most pictures one description shows. */
export const DESCRIPTION_IMAGES_MAX = 50;
/** The longest caption of a picture. */
const CAPTION_MAX = 200;

const descRefused = (why: string, params: Record<string, string> = {}): UsageError =>
  new UsageError(`a list's description: ${why}`, {
    code: "list.description",
    params,
    hint: "text with ## headings, - bullets, **bold**, *italics* and pictures of the tree's material as a line of their own: ![caption](I…) — strom help list describe",
  });

/** A file of the material the app's tree shows as a picture (a description may show it): its SHA-256, else why not. */
function pictureOf(tree: Tree, ref: string): { id: string; sha: string } | string {
  const id = /^I\d{1,9}$/iu.test(ref) ? normId(ref, "input") : "";
  const i = id ? tree.get<Input & { sync?: unknown }>(id) : undefined;
  if (!i || i.type !== "input" || !isMaterial(i) || i.state === "skipped" || i.hidden) return `${ref} is no file of the material (strom input list — the files and their IDs)`;
  if (!inTree(i)) return `${id} is not in the Strom app's tree (only its files are shown in the app)`;
  const mime = i.working?.mime ?? i.mime ?? "";
  if (!mime.startsWith("image/")) return `${id} is no picture (${mime || "unknown kind"})`;
  return { id, sha: i.sha! };
}

/**
 * A description as taken (spec 190 W4): NFC, its line breaks \n, no control nor format characters (but the joiners),
 * never empty nor over DESCRIPTION_MAX; headings only `## `; no HTML, no address of the web or of a file, no link; a
 * picture only a line of its own `![caption](I…)` of a picture of the app's tree. Its pictures' files (images) found
 * here, never taken from a caller.
 */
export function descriptionText(tree: Tree, raw: string): { text: string; images: { id: string; sha: string }[] } {
  const text = raw
    .normalize("NFC")
    .replace(/\r\n?/gu, "\n")
    .replace(/\t/gu, " ")
    .replace(/[^\P{Cc}\n]/gu, "")
    // format characters (Cf) too, as every text of a list (withoutFormat: 17. 12. N1)
    .replace(/(?![\u200c\u200d])\p{Cf}/gu, "")
    .replace(/[ \u00A0]+$/gmu, "")
    .replace(/\n{3,}/gu, "\n\n")
    .trim();
  if (!text) throw descRefused("no text (to take it off: --clear)");
  const length = [...text].length;
  if (length > DESCRIPTION_MAX) throw descRefused(`at most ${DESCRIPTION_MAX} characters (this one ${length})`, { max: String(DESCRIPTION_MAX), length: String(length) });
  if (/<[\p{L}\/!?]/u.test(text)) throw descRefused("no HTML: the app draws the text itself (## headings, - bullets, **bold**, *italics*)", { reason: "html" });
  if (/[\p{L}\p{N}+.-]+:\/\//u.test(text) || /(^|[^\p{L}\p{N}\p{M}])www\./iu.test(text) || /(^|[^\p{L}\p{N}\p{M}])(?:mailto|javascript|vbscript):/iu.test(text) || /(^|[^\p{L}\p{N}\p{M}])data:[\p{L}]+\//iu.test(text))
    throw descRefused("no address of the web or of a file: what the tree holds, pictures only of its material", { reason: "address" });
  if (/(^|[^!])\[[^\]\n]*\]\([^)\n]*\)/u.test(text)) throw descRefused("no link: a picture is ![caption](I…) of the tree's material", { reason: "link" });
  const images: { id: string; sha: string }[] = [];
  for (const line of text.split("\n")) {
    const l = line.trim();
    if (/^#{1,6}(\s|$)/u.test(l) && !/^## \S/u.test(l)) throw descRefused(`a heading is a line "## <heading>" (not "${l.slice(0, 20)}")`, { reason: "heading" });
    if (!l.includes("![")) continue;
    const m = /^!\[([^\]\n]*)\]\(\s*([^)\s]*)\s*\)$/u.exec(l);
    if (!m || (l.match(/!\[/gu) ?? []).length > 1) throw descRefused("a picture is a line of its own: ![caption](I…)", { reason: "picture" });
    if ([...m[1]!].length > CAPTION_MAX) throw descRefused(`a picture's caption holds at most ${CAPTION_MAX} characters`, { reason: "picture" });
    const pic = pictureOf(tree, m[2]!);
    if (typeof pic === "string") throw descRefused(pic, { reason: "picture", id: m[2]!.slice(0, 20) });
    if (!images.some((x) => x.id === pic.id)) images.push(pic);
  }
  if (images.length > DESCRIPTION_IMAGES_MAX) throw descRefused(`at most ${DESCRIPTION_IMAGES_MAX} pictures`, { reason: "picture", max: String(DESCRIPTION_IMAGES_MAX) });
  return { text, images };
}

/**
 * A list's description written (text) or taken off (null). The person's: theirs (by person). An agent's: by agent, with
 * its session's task — never over the person's (list.by-person); it takes off only its own.
 */
export function describeList(tree: Tree, ref: string, raw: string | null): { list: string; description: ListDescription | null; upd?: string } {
  const { item, view } = findList(tree, ref);
  refuseReadOnly(view);
  const agent = writtenByAgent(tree);
  const was = view.description;
  if (agent && was?.by === "person")
    throw new UsageError(`the description of the list ${view.id} is the person's: not rewritten`, { code: "list.by-person", params: { list: view.id }, hint: "say it in the close of the session: the person decides" });
  if (raw === null) {
    if (!was) return { list: view.id, description: null };
    const data = { ...item.data };
    delete data.description;
    const { upd } = writeList(tree, item, data, "its description taken off");
    return { list: view.id, description: null, upd };
  }
  const { text, images } = descriptionText(tree, raw);
  const task = agent ? sessionTask(tree) : undefined;
  const d: ListDescription = { text, at: now(), by: agent ? "agent" : "person", ...(task ? { task } : {}), ...(images.length ? { images } : {}) };
  if (was && was.text === d.text && was.by === d.by) return { list: view.id, description: was };
  const { upd } = writeList(tree, item, { ...item.data, description: d }, "its description set");
  return { list: view.id, description: d, upd };
}

// ── the estimate (spec 190 W5, N1) ────────────────────────────────────────────────────────────────────────────────

/** So many of the last tasks of a list measured make the estimate. */
const ESTIMATE_TASKS = 10;

/**
 * How long a task filling in a list takes here (the app's dialog before it is given, spec 190 W5): the minutes the
 * last tasks of a list done in this research took (their sessions from start to end, together), each grown by how
 * many more people the tree has now than when it began (never shrunk) — the shortest and the longest, and how many
 * tasks it rests on. None measured: none (never guessed).
 */
export function listEstimate(tree: Tree): { min: number; max: number; tasks: number } | undefined {
  const done = tree.list<Task>("task").filter((t) => !t.retracted && t.state === "done" && listOfTask(t) !== undefined && listWorkOf(t) === "fill");
  if (!done.length) return undefined;
  const byTask = new Map<string, Session[]>();
  for (const s of tree.list<Session>("session"))
    if (s.task && s.state !== "open" && s.ended && Number.isFinite(Date.parse(s.ended)) && Number.isFinite(Date.parse(s.started))) byTask.set(s.task, [...(byTask.get(s.task) ?? []), s]);
  const people = tree.list<Person>("person").filter((p) => !p.retracted && !p.mergedInto);
  const measured = done
    .map((t) => {
      const ss = byTask.get(t.id) ?? [];
      if (!ss.length) return undefined;
      const ms = ss.reduce((a, s) => a + Math.max(0, Date.parse(s.ended!) - Date.parse(s.started)), 0);
      const began = ss.map((s) => s.started).sort()[0]!;
      const then = people.filter((p) => p.created <= began).length;
      return { ended: ss.map((s) => s.ended!).sort().at(-1)!, minutes: (ms / 60_000) * Math.max(1, then ? people.length / then : 1) };
    })
    .filter((x): x is { ended: string; minutes: number } => !!x && x.minutes > 0)
    .sort((a, b) => b.ended.localeCompare(a.ended))
    .slice(0, ESTIMATE_TASKS);
  if (!measured.length) return undefined;
  const min = Math.max(1, Math.floor(Math.min(...measured.map((x) => x.minutes))));
  const max = Math.max(min, Math.ceil(Math.max(...measured.map((x) => x.minutes))));
  return { min, max, tasks: measured.length };
}

// ── a task of a list as the bridge shows it (GET /tasks, spec 190) ─────────────────────────────────────────────────

/** How long a task of a list done or dropped is still listed (the days of an instruction's). */
export function listTaskListed(t: Task, nowIso: string, days: number): boolean {
  if (t.retracted || listOfTask(t) === undefined) return false;
  if (t.state !== "done" && t.state !== "dropped") return true;
  return t.updated >= new Date(Date.parse(nowIso) - days * 86_400_000).toISOString();
}

/** The longest reason of a done task that put nobody on (its close). */
const REASON_MAX = 500;

/**
 * What a task of a list did, for GET /tasks: its list and work; done — filling in: added (the people it put on, merges
 * followed, still in the research), review (of them, those still proposed on the list), reason (it put nobody on: its
 * close); a description: described (the list has the description it wrote).
 */
export function listTaskPart(tree: Tree, t: Task, sessions: readonly Session[]): Record<string, unknown> {
  const list = listOfTask(t)!;
  const work = listWorkOf(t);
  let view: ListView | undefined;
  try {
    view = findList(tree, list).view;
  } catch {
    view = undefined;
  }
  const out: Record<string, unknown> = { list, work, ...(view ? { name: listName(view) } : { gone: true }) };
  if (work === "fill" && view?.request) out.request = view.request.text;
  if (t.state !== "done") return out;
  if (work === "describe") return { ...out, described: !!view?.description && view.description.by === "agent" && view.description.task === t.id };
  const added = [...new Set((t.listAdded ?? []).map((p) => personNow(tree, p)).filter((p): p is string => !!p))];
  const review = view ? added.filter((p) => view!.proposed.has(p)).length : 0;
  out.added = added.length;
  out.review = review;
  if (!added.length) {
    const close = [...sessions].filter((s) => s.summary?.trim()).sort((a, b) => (b.ended ?? b.started).localeCompare(a.ended ?? a.started))[0]?.summary?.trim();
    if (close) out.reason = clip(close.replace(/\s+/gu, " "), REASON_MAX);
  }
  return out;
}
