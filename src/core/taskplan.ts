// What taking in the result of a task would do to this research (spec 201 U5): the result (core/taskresultin.ts) is laid
// beside what went (core/taskbase.ts), what stands here now and what stood here then, field by field. Nothing is
// overwritten without the person: what is empty here is filled in, what nobody touched here is a change offered with a
// number, what both changed — or what the person gave — is a conflict, what is gone there is only proposed. Read only;
// `hash` says which plan it is, so that one that was looked at is the one that is taken.
//
// From another person's computer never come: what somebody there confirmed or checked, decisions, lessons (their words
// as a note), a story as a finished one; a conclusion without a scan of its source is a lead. Never from anywhere: the
// state of other tasks, sessions, settings.

import { takenResults } from "./handover.ts";
import { FIELDS, type Audience, type Rule, type Table } from "./handfields.ts";
import { SINGLE_KINDS } from "./actions.ts";
import { judge } from "./duplicates.ts";
import { StromError } from "./errors.ts";
import { idOrder } from "./idorder.ts";
import { stringifyCanonical } from "./json.ts";
import type { AnyRecord, Citation, Conflict, Event, Family, Hypothesis, Person, Place, RecordType, Source, Task, ValueOrigin } from "./model.ts";
import { onlyFills, ownerOf, type FactPart } from "./origin.ts";
import { likelyDuplicates } from "./people.ts";
import { personsHand } from "./placeid.ts";
import { twoPeople } from "./quality.ts";
import { userReading } from "./readers.ts";
import { isEndedNote } from "./endednote.ts";
import { sameFamily } from "./surnames.ts";
import { hasCommit } from "./git.ts";
import { takenIn, wentOut } from "./taskbase.ts";
import { knownHere } from "./taskknown.ts";
import { sha256 } from "./taskpack.ts";
import type { TaskResultManifest } from "./taskresult.ts";
import { isTheirs, type HandedOver, type TakenResult } from "./taskresultin.ts";
import { foldText } from "./text.ts";
import { Tree, typeOfId } from "./tree.ts";

type Obj = Record<string, unknown>;

/** One place of one record, and what comes to it. */
export interface PlanEntry {
  /** What it is, the same in every reading of the same content: `left` and `conflicts` of a result taken in name it. */
  key: string;
  /** The record here; a new one: its number there. */
  id: string;
  type: RecordType;
  /** The fact it is in, and its kind. */
  fact?: string;
  kind?: string;
  /** The field, by its names: "sex", "events.date", "names.given", "children". */
  field: string;
  /** Which of a list: the text or the key it is known by. */
  at?: string;
  /** Here now, as it went, there. */
  from?: unknown;
  was?: unknown;
  to?: unknown;
  /** The records the new value rests on. */
  cites?: Citation[];
  /** The conclusion comes along with the value. */
  status?: { from?: unknown; to: unknown };
}

/**
 * What the person says yes or no to. `change`: nobody touched it here since. `both`: changed here and there, `user`: the
 * person gave or confirmed it here — a conflict, nothing rewritten. `gone`: taken back here meanwhile. `back`: proposed
 * to be taken back. `possible`: a new person who may be `like`, one of this research. `task`: work proposed there.
 */
export type PlanSort = "change" | "both" | "user" | "gone" | "back" | "possible" | "task";
export interface PlanItem extends PlanEntry {
  n: number;
  sort: PlanSort;
  reason?: string;
  /** Merged there into this one. */
  into?: string;
  like?: string;
  /** Offered with an earlier result and not taken. */
  before?: true;
}

/** One of several tasks in a result. */
export interface PlanTask {
  id: string;
  finished: boolean;
  summary: string;
  left: string;
  meanwhile?: "done" | "dropped" | "back";
  /** Said by an earlier result taken in already: nothing of it is said or written again. */
  told?: true;
  result?: string;
  notes: unknown[];
  answers: unknown[];
}

/** Whose of several tasks a part of the plan is — a fact's own, else its record's; empty: of none in particular. */
export function tasksOf(p: Pick<TaskPlan, "whose">, x: { id: string; fact?: string | { id: string } }): readonly string[] {
  const fact = typeof x.fact === "string" ? x.fact : x.fact?.id;
  return (fact ? p.whose?.[fact] : undefined) ?? p.whose?.[x.id] ?? [];
}

export interface TaskPlan {
  task: string;
  from: string;
  audience: Audience;
  result: { id: string; seq: number; created: string; finished: boolean; summary: string; left: string };
  /** Of several tasks handed over in one file those the result is of, each with what it brought itself (`work` is empty then). */
  tasks?: PlanTask[];
  /** Whose of them a record of the plan is, by the number it has in it; none: of nobody in particular. */
  whose?: Record<string, string[]>;
  /** What became of the task here meanwhile. */
  meanwhile?: "done" | "dropped" | "back";
  /** This very result was taken in already: only what was left then is here. */
  again?: { at: string };
  /** The last result taken in before this one: only what is new since. */
  since?: { seq: number; at: string };
  /** New records, whole, their links to what is known here put right. */
  fresh: AnyRecord[];
  /** New facts of people and families of this research. */
  facts: { key: string; id: string; fact: Event }[];
  /** What is here already: its number there, the one here. */
  known: { id: string; is: string }[];
  /** Filled in where nothing stood. */
  added: PlanEntry[];
  items: PlanItem[];
  /** Conclusions that come as leads: no scan of their source came. */
  lowered: { id: string; fact?: string; kind?: string; from: string }[];
  /** Never written as a value: words for a note. `short`: it went shortened or not at all; `decision`, `lesson`: of another person; `reading`: another reading of a record known here. */
  notes: (PlanEntry & { why: "short" | "decision" | "lesson" | "reading" })[];
  /** What the task itself brought: its result, its new notes and answers. */
  work: { result?: string; notes: unknown[]; answers: unknown[] };
  /** The notes kept beside the sources (the person's own computer). */
  texts: { name: string; sha256: string }[];
  absent: string[];
  leftOut: string[];
  hash: string;
}

/** Words the task itself brought; one taken in with an earlier result may have more of them since. */
export const hasWords = (w: TaskPlan["work"]): boolean => w.result !== undefined || w.notes.length > 0 || w.answers.length > 0;

/** Nothing would be written. */
export const emptyPlan = (p: TaskPlan): boolean =>
  !p.fresh.length && !p.facts.length && !p.added.length && !p.items.length && !p.notes.length && !p.texts.length && p.work.result === undefined && !p.work.notes.length && !p.work.answers.length && !p.tasks?.some((t) => !t.told || hasWords(t));

// ------------------------------------------------------------------------------------------------- what is the same

/** Whose word it is and when it was written make no other value; what somebody confirmed or checked never comes. */
const NO_VALUE = new Set(["confirmed", "verified", "origin", "created", "updated", "by", "main", "was"]);

const APART = /(?<![\p{L}\p{M}\p{N}/=_.-])([A-Z])-(9\d{5}|\d{7,9})(?![\p{L}\p{M}\p{N}/=_-])/gu;

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const clean = (v: unknown): unknown => {
  // a number of there that names nothing here was written apart (core/tasknumbers.ts): the same words
  if (typeof v === "string") return v.replace(/\r\n?/gu, "\n").normalize("NFC").replace(APART, "$1$2");
  if (Array.isArray(v)) return v.map(clean);
  if (!isObj(v)) return v;
  return Object.fromEntries(Object.entries(v).filter(([k, x]) => !NO_VALUE.has(k) && !empty(x)).map(([k, x]) => [k, clean(x)]));
};
const empty = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length);
const text = (v: unknown): string => {
  const c = clean(v);
  return empty(c) ? "" : stringifyCanonical(c);
};
const same = (a: unknown, b: unknown): boolean => a === b || text(a) === text(b);

// ------------------------------------------------------------------------------------------------- side by side

/** One place on all sides: as it went, there, here now, here then, and each result taken in before: before it, after it. */
type Sides = readonly unknown[];
const [WENT, THERE, NOW, THEN, TOOK] = [0, 1, 2, 3, 4];
const inside = (v: Sides, field: string): Sides => v.map((x) => (isObj(x) ? x[field] : undefined));

/** How an item of a list is known when it is not the very same: by what it is of, or by where it stands. */
const BY: Record<string, (x: Obj) => string> = {
  children: (x) => String(x.person),
  notes: (x) => String(x.at),
  citations: (x) => `${x.source}|${x.locator ?? ""}`,
  participants: (x) => `${x.person ?? x.name}|${x.role ?? ""}`,
  clips: (x) => String(x.media),
  links: (x) => `${x.type}|${x.ref}`,
  refs: (x) => String(x.system),
};
/** A name by its words: two alike are one name, whatever each says of its sources (nothing went to tell them by). */
const nameWords = (x: Obj): string => JSON.stringify([x.given, x.surname, x.prefix, x.suffix, x.kind ?? "birth"].map((v) => (typeof v === "string" ? v.normalize("NFC").trim() : "")));
const IN_ORDER: ReadonlySet<string> = new Set(["names", "variants", "claims"]);
/** Whole or not at all: half of one would say something else. */
const WHOLE: ReadonlySet<string> = new Set(["citations", "claims", "clips", "links", "participants", "refs"]);

/** The same item of a list on every side. */
function rows(lists: Sides, field: string): unknown[][] {
  const out: unknown[][] = [];
  lists.forEach((list, side) => {
    const items = (Array.isArray(list) ? list : []) as unknown[];
    const put = (x: unknown, fits: (row: unknown[]) => boolean): boolean => {
      const row = out.find((r) => r[side] === undefined && fits(r));
      if (row) row[side] = x;
      return !!row;
    };
    const has = (row: unknown[], ok: (y: Obj) => boolean) => row.some((y) => isObj(y) && ok(y));
    let left = items.filter((x) => !put(x, (row) => row.some((y) => y !== undefined && same(x, y))));
    left = left.filter((x) => !isObj(x) || typeof x.id !== "string" || !put(x, (row) => has(row, (y) => y.id === x.id)));
    const by = BY[field];
    if (by) left = left.filter((x) => !isObj(x) || !put(x, (row) => has(row, (y) => by(y) === by(x))));
    if (field === "names") left = left.filter((x) => !isObj(x) || !put(x, (row) => has(row, (y) => nameWords(y) === nameWords(x))));
    // the names, the variants: what is left stands where the one it was changed from stood
    if (IN_ORDER.has(field)) left = left.filter((x) => !put(x, (row) => row[WENT] !== undefined));
    for (const x of left) {
      const row: unknown[] = lists.map(() => undefined);
      row[side] = x;
      out.push(row);
    }
  });
  return out;
}

// --------------------------------------------------------------------------------------------------------- the plan

/** Not looked at: whose record it is, when, and what the caller deals with. */
const SKIP: ReadonlySet<string> = new Set([...NO_VALUE, "id", "type", "retracted", "retractedNotes", "retractedNames", "retractedStories", "mergedInto", "uncited", "noteEdits", "edits", "sexOrigin", "sexWas"]);
/** How strom here saw a file. */
const OF_FILE: ReadonlySet<string> = new Set(["sha", "mime", "size", "file", "width", "height"]);
export const DECISION: Partial<Record<RecordType, readonly string[]>> = {
  conflict: ["state", "decidedAt", "decidedBy", "resolution", "reasoning", "primary"],
  hypothesis: ["state", "chosen", "decision", "decidedAt", "decidedBy"],
};
const STORY = ["title", "text", "note", "facts", "sources"] as const;
const VALUES: ReadonlySet<string> = new Set(["date", "place", "value", "given", "surname"]);
const TAKEN: ReadonlySet<RecordType> = new Set(["person", "family", "source", "recordset", "repository", "place", "house", "search", "conflict", "hypothesis", "input", "media", "lesson"]);

/** Where a value stands in the record of today: its fields and its places in their lists, -1 one to be added at the end. */
export type Path = readonly (string | number)[];
type Found = Omit<PlanItem, "n" | "sort"> & { sort: PlanSort | "added" | "note"; why?: TaskPlan["notes"][number]["why"]; path?: Path; later?: Later };
/** The key an entry will have once what is new has its numbers here. */
type Later = (ids: ReadonlyMap<string, string>) => string;
/** Where a value stands. */
interface At {
  id: string;
  /** Its record as the file numbers it. */
  key: string;
  type: RecordType;
  field: string;
  at?: string;
  fact?: string;
  kind?: string;
  path: Path;
  /** What went is surely known. */
  sure: boolean;
  /** What is there comes only to what is empty here; nothing missing there says anything (a record, a fact found twice). */
  fill?: "known" | "twin";
  /** Whether a value here is the person's. */
  user?: (field: string, to: unknown) => boolean;
  /** Whether what it belongs to came from an import: a value filled in there says whose it is from then on. */
  imported?: (field: string) => boolean;
}

const events = (r: unknown): Event[] => ((r as { events?: Event[] } | undefined)?.events ?? []);
const off = (e: Event): boolean => !!e.retracted || e.status === "retracted";
const last = (field: string): string => field.slice(field.lastIndexOf(".") + 1);
const pick = (x: unknown, fields: readonly string[]): Obj | undefined => (isObj(x) ? Object.fromEntries(fields.filter((f) => !empty(x[f])).map((f) => [f, x[f]])) : undefined);

/** The key of one place: its record as the file numbers it, the fact, the field, which of a list, and the value there. */
function keyOf(at: { key: string; fact?: string; field: string; at?: string }, value: unknown): string {
  return `${[at.key, at.fact, at.field, at.at].filter((x) => x !== undefined).join("/")}=${sha256(text(value)).slice(0, 8)}`;
}
/** The same key when the result is read again: the value names what is new by its numbers here then. */
const laterKey = (at: { key: string; fact?: string; field: string; at?: string }, value: unknown): Later => (ids) =>
  keyOf({ ...at, ...(at.at === undefined ? {} : { at: renumbered(at.at, ids) }) }, renumbered(value, ids));

/** A number of there in a text, not a part of a word or of a link. */
const THEIRS = /(?<![\p{L}\p{M}\p{N}/=_.-])[A-Z]\d{6,9}(?![\p{L}\p{M}\p{N}/=_-])/gu;

/** Every number of there written as the one it has here, in the texts too. */
function renumbered<T>(v: T, ids: ReadonlyMap<string, string>): T {
  if (!ids.size) return v;
  if (typeof v === "string") return (ids.get(v) ?? v.replace(THEIRS, (id) => ids.get(id) ?? id)) as T;
  if (Array.isArray(v)) return v.map((x) => renumbered(x, ids)) as T;
  if (!isObj(v)) return v;
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [ids.get(k) ?? k, renumbered(x, ids)])) as T;
}

/** The record as it is now, a merged one as the one it was merged into. */
export function nowOf(tree: Tree, id: string): AnyRecord | undefined {
  let r = tree.get<AnyRecord>(id);
  for (let i = 0; r?.mergedInto && r.mergedInto !== r.id && i < 50; i++) r = tree.get<AnyRecord>(r.mergedInto);
  return r && !r.retracted ? r : undefined;
}

class Comparison {
  readonly found: Found[] = [];
  readonly facts: TaskPlan["facts"] = [];
  /** The new facts that are here already: their number there, the one here. */
  readonly twins = new Map<string, string>();
  readonly audience: Audience;
  /** Fields whoever worked on the task did not see: missing says nothing of them. */
  readonly unseen: ReadonlySet<string>;
  readonly view: Tree;
  /** A link to a record of there that was not taken: nothing to write. */
  readonly nowhere: (v: unknown) => boolean;

  constructor(audience: Audience, unseen: ReadonlySet<string>, view: Tree, nowhere: (v: unknown) => boolean) {
    this.nowhere = nowhere;
    this.audience = audience;
    this.unseen = unseen;
    this.view = view;
  }

  private say(sort: Found["sort"], v: Sides, at: At, more: Partial<Found> = {}): void {
    const value = v[THERE];
    this.found.push({
      sort, key: keyOf(at, value), later: laterKey(at, value), path: at.path, id: at.id, type: at.type, field: at.field, ...(at.fact ? { fact: at.fact } : {}), ...(at.kind ? { kind: at.kind } : {}), ...(at.at === undefined ? {} : { at: at.at }),
      ...(empty(v[NOW]) ? {} : { from: v[NOW] }), ...(empty(v[WENT]) ? {} : { was: v[WENT] }), ...(empty(value) ? {} : { to: value }), ...more,
    });
  }

  /** One value: what is to become of it. */
  leaf(sides: Sides, at: At): void {
    const v = [...sides];
    let wrote = false;
    // what an earlier result wrote is what this one is compared with
    for (let i = TOOK; i < v.length; i += 2)
      if (!same(v[i], v[i + 1])) {
        v[WENT] = v[THEN] = v[i + 1];
        wrote = true;
      }
    const [went, there, now, then] = v;
    if (same(there, went) || same(there, now) || this.nowhere(there)) return;
    const status = last(at.field) === "status";
    if (empty(there)) {
      if (at.fill || empty(now) || this.unseen.has(`${at.type}.${at.field}`)) return;
      return this.say("back", v, at);
    }
    if (at.fill === "known" && !empty(now) && !wrote) return void (["transcript", "translation"].includes(at.field) && this.say("note", v, at, { why: "reading" }));
    if (at.fill === "twin" && status) return;
    if (!same(then, went) && !status) return this.say("note", v, at, { why: "short" });
    if (at.user?.(at.field, there)) return this.say("user", v, at);
    if (empty(now) && empty(went)) return this.say(at.imported?.(at.field) ? "change" : "added", v, at);
    this.say(at.sure && same(now, then) ? "change" : "both", v, at);
  }

  fields(v: Sides, table: Table, at: At): void {
    const names = new Set([...Object.keys((v[WENT] as Obj) ?? {}), ...Object.keys((v[THERE] as Obj) ?? {})]);
    for (const name of [...names].sort()) {
      const rule: Rule | Table | undefined = Object.hasOwn(table, name) ? table[name] : undefined;
      if (rule === undefined || rule === "-" || SKIP.has(name) || (rule === "V" && this.audience === "other") || (typeof rule === "string" && rule.startsWith("R:"))) continue;
      const field = at.field ? `${at.field}.${name}` : name;
      this.value(inside(v, name), name, rule, { ...at, field, path: [...at.path, name] });
    }
  }

  private value(v: Sides, name: string, rule: Rule | Table, at: At): void {
    if (same(v[WENT], v[THERE]) && !(name === "events" || v.length > TOOK)) return;
    const list = v.find((x) => Array.isArray(x)) as unknown[] | undefined;
    // the partners of a couple: another set is another couple
    if (!list || at.field === "partners" || at.field === "marriageOrder.families") return this.leaf(name === "partners" ? v.map((x) => (Array.isArray(x) ? [...x].sort() : x)) : v, at);
    for (const row of rows(v, name)) {
      const item = row[WENT] ?? row[THERE];
      if (row[THERE] === undefined && row[WENT] === undefined) continue;
      const known = isObj(item) ? (typeof item.id === "string" ? item.id : (BY[name]?.(item) ?? (IN_ORDER.has(name) && Array.isArray(v[WENT]) && row[WENT] !== undefined ? String((v[WENT] as unknown[]).indexOf(row[WENT])) : sha256(text(item)).slice(0, 8)))) : String(item);
      const here: At = { ...at, at: at.at === undefined ? known : `${at.at}/${known}`, path: [...at.path, row[NOW] === undefined ? -1 : (v[NOW] as unknown[]).indexOf(row[NOW])] };
      const deep = isObj(item) && typeof rule === "object" && !WHOLE.has(name) && row[THERE] !== undefined && (row[WENT] !== undefined || row[NOW] !== undefined);
      if (!deep) this.leaf(row, here);
      else if (name === "names") this.together(() => this.fields(row, rule, { ...here, user: (f) => isUsers(row[NOW], last(f)), imported: (f) => isImported(row[NOW], last(f)) }));
      else this.fields(row, rule, here);
    }
  }

  /** What was found of one fact, one name: its sources and its conclusion belong to the value they came with. */
  private together(look: () => void): void {
    const from = this.found.length;
    look();
    const all = this.found.splice(from);
    const values = all.filter((x) => VALUES.has(last(x.field)));
    const cites = all.filter((x) => x.sort === "added" && x.field.endsWith(".citations"));
    const status = all.find((x) => last(x.field) === "status");
    if (!values.length) return void this.found.push(...all);
    for (const x of values) {
      if (cites.length) x.cites = cites.map((c) => c.to as Citation);
      if (status) x.status = { ...(status.from === undefined ? {} : { from: status.from }), to: status.to };
    }
    const asked = values.some((x) => x.sort !== "added");
    this.found.push(...all.filter((x) => x !== status && !(asked && cites.includes(x))));
  }

  /** The facts of a person or a couple. */
  events(v: Sides, table: Table, at: At, bad: (what: string) => Error): void {
    const sides = v.map(events);
    const now = v[NOW] as Person | Family;
    const of = (id: string) => sides.map((list) => list.find((e) => e.id === id));
    for (const e of sides[THERE]!) {
      if (off(e)) continue;
      const row = of(e.id);
      const kept = row[WENT] ?? row.filter((_, i) => i > TOOK && i % 2 === 1).findLast((x) => x);
      const here: At = { ...at, field: "events", fact: e.id, kind: e.kind };
      const fact = (r: Sides, x: At) => {
        const today = r[NOW] as Event;
        const user = (field: string, to: unknown): boolean => {
          const part = last(field) as FactPart;
          if (!isUsers(today, part)) return false;
          return !!today[part] || !onlyFills(this.view, now, today, { [part]: String(to) }, e.citations ?? []);
        };
        this.together(() => this.fields(r, table, { ...x, fact: today.id, path: ["events", now.events.findIndex((y) => y.id === today.id)], user, imported: (f) => isImported(today, last(f)) }));
      };
      if (kept) {
        if (!row[NOW] || off(row[NOW])) {
          if (!same(kept, e)) this.say("gone", [kept, e, undefined, undefined], here);
        } else fact(row, here);
        continue;
      }
      if (!isTheirs(e.id)) throw bad(`the fact ${e.id} of ${at.key} did not go with the task`);
      // a fact a person has once, or the very same one: what is new in it belongs to the one here
      const alive = sides[NOW]!.filter((x) => x.kind === e.kind && !off(x) && x.status !== "disproven");
      const twin = alive.find((x) => same([x.date, x.place, x.value], [e.date, e.place, e.value])) ?? (SINGLE_KINDS.has(e.kind) ? alive[0] : undefined);
      if (twin) {
        this.twins.set(e.id, twin.id);
        const then = sides[THEN]!.find((x) => x.id === twin.id);
        fact([then, e, twin, then], { ...here, fill: "twin" });
      } else this.facts.push({ key: `${at.key}/${e.id}=${sha256(text(e)).slice(0, 8)}`, id: at.id, fact: e });
    }
  }

  record(v: Sides, at: At, bad: (what: string) => Error): void {
    const { events: facts, ...table } = FIELDS[at.type] as Table;
    const file = at.type === "media" || at.type === "input";
    const side = v.map((x) => (isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "events" && k !== "story" && !(file && OF_FILE.has(k)))) : x));
    const today = v[NOW] as AnyRecord;
    // the name it was known by, in another writing of its letters, is no other name
    if (at.fill === "known" && today.type === "place") {
      const names = new Set(today.names.map((n) => foldText(n.name)));
      side[THERE] = { ...(side[THERE] as Obj), names: (v[THERE] as Place).names.filter((n) => !names.has(foldText(n.name))) };
    }
    const user = (field: string): boolean => {
      if (today.type === "person" && field === "sex") return ownerOf(today.sexOrigin as ValueOrigin<string> | undefined) === "user";
      if (today.type === "source" && field === "transcript") return !!userReading(today as Source);
      return today.type === "place" && field === "coords" && personsHand(today as Place);
    };
    // a decision is one thing, not its five fields
    const decided = DECISION[at.type];
    if (decided) {
      this.leaf(v.map((x) => pick(x, decided)), { ...at, field: "decision", path: [] });
      const there = { ...(side[THERE] as Obj) };
      for (const f of decided) if ((side[WENT] as Obj | undefined)?.[f] === undefined) delete there[f];
      else there[f] = (side[WENT] as Obj)[f];
      side[THERE] = there;
    }
    this.fields(side, table, { ...at, user, imported: (field) => field === "sex" && !!(today as Person).sexOrigin });
    // a story comes as a draft whatever it was there, and only where the task was about it
    if (isObj(v[THERE]) && v[THERE].story) this.leaf(v.map((x) => pick((x as Obj | undefined)?.story, STORY)), { ...at, field: "story", path: ["story"] });
    if (facts) this.events(v, facts as Table, at, bad);
  }
}

/** Whether a part of a fact or of a name is the person's: given or confirmed by them. */
export function isUsers(x: unknown, part: string): boolean {
  if (!isObj(x)) return false;
  if (part !== "status" && !VALUES.has(part)) return false;
  return !!x.confirmed || (part !== "status" && ownerOf(x.origin as ValueOrigin<string> | undefined, part) === "user");
}

/** Whether a part of a fact or of a name came from an import of a family tree. */
const isImported = (x: unknown, part: string): boolean => isObj(x) && VALUES.has(part) && ownerOf(x.origin as ValueOrigin<string> | undefined, part) === "import";

/** This research with the new people, couples and sources in it: to ask who is alike. Never written, nothing of it kept. */
function viewWith(tree: Tree, fresh: readonly AnyRecord[]): Tree {
  const view = Tree.open(tree.root, tree.env);
  for (const type of ["person", "family", "source"] as const) view.hold(type, [...tree.list<AnyRecord>(type), ...fresh.filter((r) => r.type === type)]);
  return view;
}

/** Whether a fact or a name says another value than the one that went: how sure that one was says nothing of it. */
const otherValue = (went: Obj, there: Obj): boolean => [...VALUES].some((f) => !empty(went[f]) && !empty(there[f]) && !same(went[f], there[f]));

/** What a computer of another person, or any other, says that is never taken as it stands. */
function asTaken(r: AnyRecord, went: AnyRecord | undefined, audience: Audience, hasScan: (source: string) => boolean, lowered: TaskPlan["lowered"]): AnyRecord {
  const x = structuredClone(r) as AnyRecord & Obj;
  const was = (list: string, i: number, id?: unknown): Obj | undefined => {
    const of = ((went as Obj | undefined)?.[list] ?? []) as Obj[];
    return id === undefined ? of[i] : of.find((y) => y.id === id);
  };
  for (const list of ["events", "names"])
    for (const [i, e] of ((x[list] as Obj[] | undefined) ?? []).entries()) {
      const before = was(list, i, e.id);
      if (!before) for (const f of ["confirmed", "verified", "chosen", "origin", "was"]) delete e[f];
      if (audience === "own" || (e.status !== "proven" && e.status !== "probable") || (before?.status === e.status && !otherValue(before, e))) continue;
      if (((e.citations as Citation[] | undefined) ?? []).some((c) => hasScan(c.source))) continue;
      lowered.push({ id: r.id, ...(typeof e.id === "string" ? { fact: e.id } : {}), ...(typeof e.kind === "string" && typeof e.id === "string" ? { kind: e.kind } : {}), from: String(e.status) });
      e.status = "lead";
    }
  if (isObj(x.story)) x.story.status = "draft";
  return x;
}

/** A file of notes, by its name and its words: taken in once. */
export const textKey = (n: { name: string; text: string }): string => `notes/${n.name}=${sha256(n.text).slice(0, 8)}`;

/** What the person's decisions are kept by when the task itself brought it. */
export const workKey = (task: string, field: "result" | "answers", value: unknown): string => keyOf({ key: task, field }, value);
/** A new person who may be another one: both by the numbers of the reading that found it. */
const PAIR = /^(P\d{4,9})~(P\d{4,9})$/u;

/** The scans the sources among these are of: each is said with its source, never as one thing more. */
export const scansOf = (records: readonly AnyRecord[]): ReadonlySet<string> =>
  new Set(records.flatMap((x) => (x.type === "source" ? [...(x.media ?? []), ...(x.clips ?? []).map((c) => c.media)] : [])));

/**
 * The new details one of which may be left out by itself (spec 201 U18), by their keys: a fact, a value of a person or a
 * family. Not a record, and not what something else of the result stands on: the tie to a person who only comes with it,
 * a fact another record or value is about.
 */
export function skippable(plan: TaskPlan): Map<string, PlanEntry> {
  const come = new Set(plan.fresh.filter((r) => r.type === "person" || r.type === "family").map((r) => r.id));
  const named = (v: unknown, ids: { has(id: string): boolean }): boolean => (typeof v === "string" ? ids.has(v) : Array.isArray(v) ? v.some((x) => named(x, ids)) : isObj(v) && Object.values(v).some((x) => named(x, ids)));
  const facts = plan.facts.map((f): PlanEntry => ({ key: f.key, id: f.id, type: f.id.startsWith("F") ? "family" : "person", fact: f.fact.id, kind: f.fact.kind, field: "events", to: f.fact, cites: f.fact.citations }));
  const others = [...plan.fresh, ...plan.added.map((x) => x.to), ...plan.items.map((x) => [x.to, x.into])];
  return new Map([
    ...plan.added.filter((x) => (x.type === "person" || x.type === "family") && !named(x.to, come)),
    ...facts.filter((f) => !named({ ...(f.to as Event), id: undefined }, come) && !others.some((x) => named(x, new Set([f.fact!])))),
  ].map((x) => [x.key, x]));
}

/** A plan with what its writing needs besides (core/taskaccept.ts); nothing of it is in the plan's hash. */
export interface PlanWork {
  plan: TaskPlan;
  /** Where each value of `added` and `items` stands, by the entry itself. */
  paths: Map<PlanEntry, Path>;
  /** The key of an entry left for later, as the next reading will have it (`ids`: the numbers its new records got). */
  later(entry: PlanEntry, ids: ReadonlyMap<string, string>): string;
  /** The key of a new fact not taken, as the next reading will have it. */
  laterFact(of: TaskPlan["facts"][number], ids: ReadonlyMap<string, string>): string;
  /** The key of the conclusion an added value came with, as the next reading will have it. */
  laterStatus(entry: PlanEntry): string;
  /** The key of a child a family did not get, as the next reading will have it. */
  laterChild(family: string, child: unknown, ids: ReadonlyMap<string, string>): string;
  /** The numbers there that have one here: of earlier results, of what is here already, of facts known here. */
  ids: Map<string, string>;
}

/** The plan of taking a result in: `h` whose it is (handedOver), `r` what it brought (its `take`). */
export const planResult = (tree: Tree, h: HandedOver, m: TaskResultManifest, r: TakenResult, base = wentOut(tree, h, m)): TaskPlan => planWork(tree, h, m, r, base).plan;

/** `pairs`: new people who are ones of this research by the person's word, their number there → the one here (--same). */
export function planWork(tree: Tree, h: HandedOver, m: TaskResultManifest, r: TakenResult, base = wentOut(tree, h, m), pairs: ReadonlyMap<string, string> = new Map()): PlanWork {
  const { task, handover, audience } = h;
  const bad = (detail: string) => new StromError(`the file is damaged or not one strom made (${detail}) — nothing of it was taken`, { hint: "ask for the file again, sent as a file as it is", code: "task.accept-bad", params: { what: task.id }, details: { detail } });

  // ---- the results taken in before
  const accepted = takenResults(handover).sort((a, b) => a.seq - b.seq);
  const again = accepted.find((x) => x.id === m.result.id);
  const latest = accepted.at(-1);
  if (latest && latest.seq > m.result.seq)
    throw new StromError(`result ${latest.seq} of ${task.id} is accepted already; it holds all of result ${m.result.seq}`, { hint: `strom task show ${task.id}`, code: "task.accept-older", params: { task: task.id, last: String(latest.seq), seq: String(m.result.seq) } });
  // two packages opened on two computers number what they found alike: only what this very one brought before is known
  const mine = accepted.filter((x) => x.id === m.result.id || x.seq < m.result.seq);
  const ids = new Map(mine.flatMap((x) => Object.entries(x.ids ?? {})));
  const each = mine.map((x) => takenIn(tree, task.id, x));
  const took = each.flat();
  // written whole and never saved: an ended strom (core/taskaccept.ts finishAccept)
  if (mine.some((x, i) => !each[i]!.length && x.head && hasCommit(tree.root, x.head)))
    throw new StromError(`the taking in of a result of ${task.id} ended before it was saved in the history`, { hint: "to bring it to its end: the same command with --yes", code: "task.accept-cut", params: { task: task.id } });
  const settled = new Set(mine.flatMap((x) => x.conflicts ?? []));
  const left = new Set(mine.flatMap((x) => x.left ?? []));
  const refused = new Set(mine.flatMap((x) => x.refused ?? []));

  // ---- the new ones: known here, or not
  const own = audience === "own";
  const incoming = [...r.records.values()].filter((x) => TAKEN.has(x.type));
  const joined = new Map([...pairs].filter(([id]) => !ids.has(id)));
  const known = new Map([...joined, ...knownHere(tree, incoming.filter((x) => isTheirs(x.id) && !ids.has(x.id) && !joined.has(x.id)), new Map([...ids, ...joined]))]);
  const all = new Map([...ids, ...known]);
  // joined with an earlier result: it stood here before that one was taken in
  const stood = (id: string): boolean => id.startsWith("P") && isTheirs(id) && ids.has(id) && !!took.find((t) => t.after(ids.get(id)!))?.before(ids.get(id)!);
  const lowered: TaskPlan["lowered"] = [];
  const sourceOf = (id: string) => (r.records.get(id) ?? tree.get<AnyRecord>(all.get(id) ?? id)) as Source | undefined;
  const hasScan = (id: string) => {
    const s = sourceOf(id);
    return s?.type === "source" && (!!s.media?.length || !!s.clips?.length);
  };
  const taken = new Map([...r.records.values()].map((x) => [x.id, asTaken(x, base.records.get(x.id), audience, hasScan, lowered)]));
  const here = new Map([...taken].map(([id, x]) => [id, renumbered(x, all)]));

  const notes: TaskPlan["notes"] = [];
  const fresh: AnyRecord[] = [];
  const found: Found[] = [];
  const word = (x: AnyRecord, field: string, to: unknown, why: "decision" | "lesson") =>
    void notes.push({ key: `${x.id}/${field}=${sha256(text(to)).slice(0, 8)}`, id: all.get(x.id) ?? x.id, type: x.type, field, to, why });
  for (const [id, x] of here) {
    if (!isTheirs(id) || all.has(id)) continue;
    if (x.type === "task") {
      const key: Later = (now) => `${id}=${sha256(text(renumbered(x, now))).slice(0, 8)}`;
      found.push({ sort: "task", key: key(new Map()), later: key, id, type: "task", field: "", to: x });
      continue;
    }
    if (!TAKEN.has(x.type)) continue;
    if (!own && x.type === "lesson") {
      word(x, "lesson", pick(x, ["rule", "detail"]), "lesson");
      continue;
    }
    const decided = !own && DECISION[x.type];
    if (decided && (x as Conflict | Hypothesis).state !== "open") {
      word(x, "decision", pick(x, decided), "decision");
      const open = { ...x, state: "open" } as AnyRecord & Obj;
      for (const f of decided) if (f !== "state") delete open[f];
      fresh.push(open);
      continue;
    }
    fresh.push(x);
  }
  fresh.sort((a, b) => idOrder(a.id, b.id));

  // ---- the ones that went, or are known here: field by field
  const view = viewWith(tree, fresh);
  const come = new Set(fresh.map((x) => x.id));
  const nowhere = (v: unknown): boolean => typeof v === "string" && /^[A-Z]\d{6,9}$/u.test(v) && !v.startsWith("E") && !!typeOfId(v) && isTheirs(v) && !come.has(v);
  const c = new Comparison(audience, new Set(m.leftOut ?? []), view, nowhere);
  for (const [id, there] of here) {
    if (!TAKEN.has(there.type) || (isTheirs(id) && !all.has(id))) continue;
    const at = all.get(id) ?? id;
    const now = nowOf(tree, at);
    const went = base.records.get(at);
    const sides: unknown[] = [isTheirs(id) ? undefined : went, there, now, isTheirs(id) && !known.has(id) ? undefined : (base.here.get(at) ?? undefined)];
    for (const t of took) sides.push(t.before(at), t.after(at));
    const place: At = { id: now?.id ?? at, key: id, type: there.type, field: "", path: [], sure: isTheirs(id) || base.sure(id), ...(known.has(id) || stood(id) ? { fill: "known" as const } : {}) };
    if (!now) {
      if (!known.has(id)) c.found.push({ sort: "gone", key: keyOf({ key: id, field: "" }, there), later: laterKey({ key: id, field: "" }, there), id: at, type: there.type, field: "" });
      continue;
    }
    if (!own && there.type === "lesson") {
      if (!["rule", "detail"].every((f) => same((there as unknown as Obj)[f], (went as Obj | undefined)?.[f]))) word({ ...there, id }, "lesson", pick(there, ["rule", "detail"]), "lesson");
      continue;
    }
    c.record(sides, place, bad);
  }
  for (const x of c.found) {
    if (x.field === "decision" && !own) notes.push({ ...plain(x), why: "decision" });
    else if (x.sort === "note") notes.push({ ...plain(x), why: x.why! });
    else found.push(x);
  }

  // ---- what was taken back there
  for (const x of m.removed) {
    const id = all.get(x.of ?? x.id) ?? x.of ?? x.id;
    const type = typeOfId(id);
    const now = isTheirs(id) || !type || !TAKEN.has(type) || (type === "lesson" && !own) ? undefined : nowOf(tree, id);
    if (!now || (!isTheirs(x.of ?? x.id) && !base.records.has(id))) continue;
    const fact = x.of ? events(now).find((e) => e.id === (all.get(x.id) ?? x.id) && !off(e)) : undefined;
    const into = x.into && (all.get(x.into) ?? x.into);
    if (x.of ? !fact : into && nowOf(tree, into)?.id === now.id) continue;
    found.push({
      sort: "back", key: `${x.of ? `${x.of}/${x.id}` : x.id}/back`, id: now.id, type: now.type, field: x.of ? "events" : "", ...(fact ? { fact: fact.id, kind: fact.kind, from: fact } : {}),
      ...(x.reason ? { reason: x.reason } : {}), ...(into ? { into } : {}),
    });
  }

  // ---- new people who may be here
  const people = fresh.filter((x) => x.type === "person").map((x) => x.id);
  if (people.length) {
    const verdict = judge(view);
    for (const d of likelyDuplicates(view, people, sameFamily(tree), twoPeople(tree)))
      if (verdict([d.person.id, d.same.id]).verdict !== "different") found.push({ sort: "possible", key: `${d.person.id}~${d.same.id}`, id: d.person.id, type: "person", field: "", like: d.same.id });
  }

  // one found with an earlier result, nothing said of it since: both are here now
  const verdict = left.size ? judge(tree) : undefined;
  for (const key of left) {
    const [, a, b] = PAIR.exec(key) ?? [];
    const [x, y] = [a, b].map((id) => (id === undefined ? undefined : nowOf(tree, all.get(id) ?? id)));
    if (x && y && x.id !== y.id && verdict!([x.id, y.id]).verdict !== "different") found.push({ sort: "possible", key, id: x.id, type: "person", field: "", like: y.id });
  }

  // ---- the task itself
  const workOf = (task: Task): TaskPlan["work"] => {
    const work: TaskPlan["work"] = { notes: [], answers: [] };
    const back = here.get(task.id) as Task | undefined;
    if (!back) return work;
    const went = base.records.get(task.id) as Task | undefined;
    const fresher = (list: "notes" | "answers"): unknown[] => ((back[list] ?? []) as unknown[]).filter((x) => ![...((went?.[list] ?? []) as unknown[]), ...((task[list] ?? []) as unknown[])].some((y) => same(x, y)));
    if (back.result && !settled.has(workKey(task.id, "result", back.result)) && !same(back.result, went?.result) && !same(back.result, task.result)) work.result = back.result;
    work.notes = fresher("notes").filter((x) => !isEndedNote(x));
    work.answers = fresher("answers").filter((x) => !settled.has(workKey(task.id, "answers", x)));
    return work;
  };

  // ---- numbered, what was settled with an earlier result apart
  // (what was said no to the same file offers again; two people said to be two it asks of never more)
  const open = <T extends { key: string; sort?: string }>(list: T[]): T[] => list.filter((x) => !settled.has(x.key) && !(refused.has(x.key) && (!again || x.sort === "possible")) && (!again || left.has(x.key)));
  const SORTS: PlanSort[] = ["change", "both", "user", "gone", "back", "possible", "task"];
  const order = (a: PlanEntry, b: PlanEntry) => idOrder(a.id, b.id) || idOrder(a.fact ?? "", b.fact ?? "") || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
  const asked = open(found.filter((x) => x.sort !== "added")).sort((a, b) => SORTS.indexOf(a.sort as PlanSort) - SORTS.indexOf(b.sort as PlanSort) || order(a, b));
  const since = (task: Task, back: boolean) => (task.state === "done" || task.state === "dropped" ? task.state : back ? "back" as const : undefined);
  const meanwhile = h.tasks ? undefined : since(task, !!handover.back);
  const tasks = h.tasks?.map((t): PlanTask => {
    const { finished, summary, left, n } = m.tasks!.find((x) => x.id === t.id)!;
    // (`n`: the result that first said so) — one that was in none taken in is said whole, whatever its number
    const told = mine.some((x) => x.tasks?.includes(t.id) && x.seq >= n);
    const now = since(t, !!t.handovers?.find((x) => x.id === handover.id)?.back);
    return { id: t.id, finished, summary, left, ...(now && !told ? { meanwhile: now } : {}), ...(told ? { told: true as const } : {}), ...(again ? { notes: [], answers: [] } : workOf(t)) };
  });
  const whose: Record<string, string[]> = {};
  for (const [id, of] of Object.entries(m.tasks ? (m.of ?? {}) : {})) {
    const at = all.get(id) ?? id;
    for (const k of new Set([id, at, nowOf(tree, at)?.id ?? at])) whose[k] = [...new Set([...(whose[k] ?? []), ...of])].sort(idOrder);
  }
  const paths = new Map<PlanEntry, Path>();
  const keys = new Map<PlanEntry, Later>();
  const placed = <T extends PlanEntry>(x: Found, entry: T): T => {
    if (x.path) paths.set(entry, x.path);
    if (x.later) keys.set(entry, x.later);
    return entry;
  };
  const plan: Omit<TaskPlan, "hash"> = {
    task: task.id, from: handover.to, audience,
    result: { id: m.result.id, seq: m.result.seq, created: m.created, finished: tasks ? tasks.length === handover.tasks!.length && tasks.every((t) => t.finished) : m.result.finished, summary: tasks ? "" : m.result.summary, left: tasks ? "" : m.result.left },
    ...(tasks ? { tasks, whose } : {}),
    ...(meanwhile ? { meanwhile } : {}), ...(again ? { again: { at: again.at } } : latest ? { since: { seq: latest.seq, at: latest.at } } : {}),
    fresh: again ? fresh.filter((x) => left.has(x.id)) : fresh,
    facts: open(c.facts).sort((a, b) => idOrder(a.id, b.id) || idOrder(a.fact.id, b.fact.id)),
    known: [...known].map(([id, is]) => ({ id, is })).sort((a, b) => idOrder(a.id, b.id)),
    added: open(found.filter((x) => x.sort === "added")).map((x) => placed(x, plain(x))).sort(order),
    items: asked.map((x, i) => placed(x, { n: i + 1, sort: x.sort as PlanSort, ...plain(x), ...(x.reason ? { reason: x.reason } : {}), ...(x.into ? { into: x.into } : {}), ...(x.like ? { like: x.like } : {}), ...(left.has(x.key) ? { before: true as const } : {}) })),
    lowered: again ? [] : lowered.filter((x) => (!all.has(x.id) || (joined.has(x.id) && c.facts.some((f) => f.fact.id === x.fact))) && !(x.fact && all.has(x.fact))),
    notes: open(notes).sort(order), work: again || tasks ? { notes: [], answers: [] } : workOf(task),
    texts: again ? [] : r.notes.filter((n) => !settled.has(textKey(n))).map((n) => ({ name: n.name, sha256: sha256(n.text) })), absent: again ? [] : r.absent, leftOut: r.leftOut,
  };
  return { plan: { ...plan, hash: sha256(stringifyCanonical(plan)).slice(0, 8) }, paths, ids: new Map([...all, ...c.twins]),
    later: (entry, numbers) => keys.get(entry)?.(numbers) ?? entry.key,
    laterFact: (f, numbers) => `${f.key.slice(0, f.key.lastIndexOf("="))}=${sha256(text(renumbered(f.fact, numbers))).slice(0, 8)}`,
    laterStatus: (x) => keyOf({ key: x.key.split(/[/=]/u)[0]!, ...(x.fact ? { fact: x.fact } : {}), field: x.field.replace(/[^.]+$/u, "status"), ...(x.at === undefined ? {} : { at: x.at }) }, x.status?.to),
    laterChild: (family, child, numbers) => laterKey({ key: family, field: "children", at: String((child as Obj).person) }, child)(numbers),
  };
}

/** An entry without what only the sorting needed. */
function plain(x: Found): PlanEntry {
  const { sort: _s, why: _w, reason: _r, into: _i, like: _l, path: _p, later: _t, ...rest } = x;
  return rest;
}
