// The result of a task as this research writes it (spec 201 U5b): the numbers given there (from 900001) become the ones
// here, whatever names them — a field, a key of a map, a word in a note — and what somebody was merged into since is
// named instead of them. A link to what does not come (a task not taken, a record taken back there) goes; in a note its
// number stays as a word that names nothing here (`P-900007`). Who wrote it there means nothing here: it is the session
// that took the result in, and of another person's computer nothing is "the user". No number of there is left: `theirsIn`
// says so before anything is written. Pure: the numbers and the records are the caller's (core/taskaccept.ts).

import { FIELDS, ruleIn, type Audience, type Rule, type Table } from "./handfields.ts";
import type { AnyRecord, Event, RecordType } from "./model.ts";
import { within, writtenElsewhere } from "./taskcut.ts";
import type { Path, PlanWork } from "./taskplan.ts";
import { isTheirs } from "./taskresultin.ts";
import { factIds, prefixOf, typeOfId } from "./tree.ts";

type Obj = Record<string, unknown>;
type Rules = Rule | Table | undefined;

/** Another program's numbers, an archive's: never ours. */
const FOREIGN: ReadonlySet<string> = new Set(["refs", "fetched", "sha", "callNumber", "url", "file"]);
const ID = /^[A-Z]\d{4,9}$/u;
/** A number of there in a text, not a part of a word or of a link. */
const MENTION = /(?<![\p{L}\p{M}\p{N}/=_.-])([A-Z])(\d{6,9})(?![\p{L}\p{M}\p{N}/=_-])/gu;

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const ours = (id: string): boolean => id.startsWith("E") || typeOfId(id) !== undefined;
const isId = (v: unknown): v is string => typeof v === "string" && ID.test(v) && ours(v);
const text = (rule: Rules): boolean => typeof rule === "string" && "TWNU".includes(rule);

/** What the numbers are given by. */
export interface Numbers {
  /** The next number of a kind (Tree.allocate). */
  next(prefix: string): string;
  /** The record a number stands for today: the one it was merged into. */
  now(id: string): string;
  /** New people who are ones of this research, by the person's word: their number there → the one here. */
  same?: ReadonlyMap<string, string>;
}

/** Every number there with the one it has here: known already, by the person's word, or given now — records in their order, then the new facts. */
export function numbered(w: Pick<PlanWork, "ids"> & { plan: Pick<PlanWork["plan"], "fresh" | "facts"> }, n: Numbers): Map<string, string> {
  const ids = new Map([...w.ids].map(([id, is]) => [id, n.now(is)]));
  for (const [id, is] of n.same ?? []) ids.set(id, n.now(is));
  const fresh = w.plan.fresh.filter((r) => !n.same?.has(r.id));
  for (const r of fresh) ids.set(r.id, n.next(prefixOf(r.id)!));
  for (const id of [...fresh.flatMap(factIds), ...w.plan.facts.map((f) => f.fact.id)]) if (!ids.has(id)) ids.set(id, n.next("E"));
  return ids;
}

/** How what came is written here. */
export interface Taking {
  ids: ReadonlyMap<string, string>;
  now(id: string): string;
  audience: Audience;
  /** The session that takes it in. */
  by: string;
  at: string;
}

/** What names one thing twice once two became one. */
function once(list: unknown[], key: string): unknown[] {
  const seen = new Set<unknown>();
  return list.filter((x) => {
    const id = key === "children" && isObj(x) ? x.person : isId(x) ? x : undefined;
    if (id === undefined) return true;
    return !seen.has(id) && !!seen.add(id);
  });
}

/** The numbers of there, and whose word it is. */
function told(v: unknown, rule: Rules, key: string, t: Taking): unknown {
  if (typeof v === "string") {
    if (rule === "R:by") return v === "user" && t.audience === "own" ? v : t.by;
    if (rule === "R:searcher" && t.audience === "other") return v === "user" ? "main" : v;
    // a session of there comes nowhere: here it is the one that takes its work in
    if (key === "by" && isId(v) && isTheirs(v) && typeOfId(v) === "session") return t.by;
    const is = t.ids.get(v);
    if (is !== undefined) return is;
    if (!text(rule)) return isId(v) && !isTheirs(v) ? t.now(v) : v;
    return v.replace(MENTION, (id, p: string, n: string) => (!ours(id) || !isTheirs(id) ? id : (t.ids.get(id) ?? (rule === "T" ? `${p}-${n}` : id))));
  }
  if (Array.isArray(v)) return once(v.map((x) => told(x, rule, key, t)), key);
  if (!isObj(v)) return v;
  const out: Obj = {};
  for (const [k, x] of Object.entries(v)) {
    // what only a person says, said on a computer of somebody else
    if (t.audience === "other" && ((k === "main" && isObj(x)) || ((k === "sexOrigin" || k === "origin") && isObj(x) && x.by === "user"))) continue;
    if (t.audience === "other" && k === "origin" && x === "user") out[k] = "research";
    else if (FOREIGN.has(k) || writtenElsewhere(key, k)) out[k] = x;
    else out[isId(k) ? (t.ids.get(k) ?? (isTheirs(k) ? k : t.now(k))) : k] = told(x, ruleIn(rule, k, x), k, t);
  }
  return out;
}

/** A fact that does not come: named by nothing. */
function noLostFacts(v: unknown, rule: Rules, key = ""): unknown {
  const lost = (x: unknown): boolean => typeof x === "string" && !text(rule) && x.startsWith("E") && isId(x) && isTheirs(x);
  if (Array.isArray(v)) return v.filter((x) => !lost(x)).map((x) => noLostFacts(x, rule, key));
  if (!isObj(v)) return v;
  return Object.fromEntries(Object.entries(v).flatMap(([k, x]) => (typeof x === "string" && !writtenElsewhere(key, k) && !text(ruleIn(rule, k, x)) && x.startsWith("E") && isId(x) && isTheirs(x) ? [] : [[k, noLostFacts(x, ruleIn(rule, k, x), k)]])));
}

/** A record as it is written here; undefined: nothing of it is left without what does not come. */
export function recordHere<T extends AnyRecord>(r: T, t: Taking, part = false): T {
  const rule = FIELDS[r.type] as Table;
  const x = within(noLostFacts(told(r, rule, "", t), rule) as AnyRecord, { has: (id: string) => !isTheirs(id) } as ReadonlyMap<string, AnyRecord>, () => undefined, part);
  // when a search was made is what it says; of anything else, when it came to be here
  return { ...x, ...(r.type === "search" ? {} : { created: t.at }), updated: t.at } as T;
}

/** A value of a record of `type`, at `path` in it, as it is written here; undefined: it is nothing without what does not come. */
export function valueHere(type: RecordType, path: Path, value: unknown, t: Taking): unknown {
  // in the record it belongs to, so that each part of it is read by its own rule
  const wrapped = [...path].reverse().reduce<unknown>((v, k) => (typeof k === "number" ? [v] : { [k]: v }), value);
  // a value inside a fact comes without the rest of it: what the fact rests on stands here
  const x = recordHere({ ...(wrapped as Obj), id: "", type } as unknown as AnyRecord, t, path[0] === "events" && path.length > 2) as unknown;
  return path.reduce<unknown>((v, k) => (v as Obj | undefined)?.[typeof k === "number" ? 0 : k], x);
}

/** Words of the task itself, or a file of notes: the numbers of there as the ones here. */
export const wordsHere = (words: string, t: Taking): string => told(words, "T", "", t) as string;

/** A new fact of a person or a couple of this research, as it is written here. */
export const factHere = (type: RecordType, e: Event, t: Taking): Event => valueHere(type, ["events", 0], e, t) as Event;

/** Every number of there something still names, but for the words of a record: none may be written. */
export function theirsIn(r: AnyRecord): string[] {
  const out = new Set<string>();
  const walk = (v: unknown, rule: Rules, key = ""): void => {
    if (typeof v === "string") {
      if (isId(v) && isTheirs(v) && (!text(rule) || rule === "T")) out.add(v);
      else if (rule === "T") for (const [id] of v.matchAll(MENTION)) if (ours(id) && isTheirs(id)) out.add(id);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, rule, key));
    else if (isObj(v))
      for (const [k, x] of Object.entries(v)) {
        if (isId(k) && isTheirs(k)) out.add(k);
        if (!FOREIGN.has(k) && !writtenElsewhere(key, k)) walk(x, ruleIn(rule, k, x), k);
      }
  };
  walk(r, FIELDS[r.type]);
  return [...out].sort();
}
