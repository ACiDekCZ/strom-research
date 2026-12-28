// strom fixes fact-numbers (K079): until 1.46.0 a fact could get the number (E…) of one there already — the counter
// behind the data after a process killed between its writes, or set back by another's rollback. Since then a number is
// always above every one there; those given twice before are found here. The fact that had the number first keeps it,
// every other one gets a new number, its sources with it. What refers to the number — a story, a task, a conflict, a
// file's place, a sync's list, strom's own files in quality/ — goes to the fact it is certainly of: the only one there
// when it was last written, the only one of the person or family it names. One that could be of either is asked of the
// person, one by one: none answered, the number waits as it is, never told in silence. A text that says the number
// (a note, a task's words) is never rewritten: listed. No undo: it would give two facts one number again. What was
// renumbered is kept (FACT_NUMBERS_FILE): a copy of the Strom app from before the fix still sends the old number.

import { humanDate } from "../cli/human.ts";
import fs from "node:fs";
import path from "node:path";
import { RECORD_TYPES, type AnyRecord, type Family, type Person, type RecordType, type TreeConfig } from "./model.ts";
import { now, type Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/** The strom that sets them right. */
export const FACT_NUMBERS_SINCE = "1.46.0";
/** What was renumbered (sealed like the rest of quality/; travels with the research). */
export const FACT_NUMBERS_FILE = "quality/fact-numbers.json";

/** One of the facts of a number: whose, which of its events (`index`), what it is; when and by whom it was added, where the history tells. */
export interface NumberedFact {
  owner: string;
  /** The person's name, the partners' of a family. */
  name: string;
  index: number;
  kind: string;
  label?: string;
  date?: string;
  /** The date in words of the research's language. */
  when?: string;
  place?: string;
  retracted?: true;
  made?: { by: string; at: string };
}

/** A record that refers to the number where it could be of more than one of its facts (`facts`: which of them): the person tells. */
export interface NumberAsk {
  record: string;
  type: RecordType;
  title: string;
  facts: number[];
}

/** One number of more facts: the first keeps it, the others get a new one. */
export interface FactNumberFix {
  id: string;
  facts: NumberedFact[];
  asks: NumberAsk[];
}

/** What says the number and stays as it is: a text (a note, a task's words), an entry of strom's own files not told apart. */
export interface FactNumberLeft {
  id: string;
  record: string;
  why: "text" | "file";
}

/** A fact renumbered: what it had, whose it is and which one, what it has now. */
export interface Renumbered {
  id: string;
  to: string;
  owner: string;
  kind: string;
  date?: string;
  made?: { by: string; at: string };
  /** Another fact of the number is in the same record. */
  beside?: true;
}

interface FactNumbersFile {
  v: 1;
  runs: { at: string; version: string; items: Renumbered[] }[];
}

/** The person's answers: the fact (its place in `facts`) a record means, by askKey. */
export type NumberAnswers = Record<string, number>;
export const askKey = (id: string, record: string): string => `${id} ${record}`;

// ── where a number is said ──────────────────────────────────────────────────────────────────────────────────────

const EDGE = String.raw`[\p{L}\p{M}\p{N}]`;
const tokenOf = (id: string) => new RegExp(`(?<!${EDGE})${id}(?!${EDGE})`, "gu");
const OWNERS = new RegExp(`(?<!${EDGE})[PF]\\p{N}{4,}(?!${EDGE})`, "gu");
/** A claim of a conflict naming the research's fact as its source (core/sync.ts). */
const CLAIM = /^the research: E\p{N}+$/u;

/** A place that refers to a number: the objects it is in (the record first), and what it says itself. */
interface Ref {
  within: Record<string, unknown>[];
  said: string;
}

/**
 * A value with each reference to the number told by `tell` (undefined: left as it is); `text` is told of a prose that
 * says it. The own numbers of a record's facts (events[].id) are no references. Returns the same value where nothing changed.
 */
function mapRefs(value: unknown, id: string, tell: (r: Ref) => string | undefined, text: () => void): unknown {
  const token = tokenOf(id);
  const says = (s: string) => s.includes(id) && s.search(token) >= 0;
  const walk = (v: unknown, within: Record<string, unknown>[], own: boolean): unknown => {
    if (typeof v === "string") {
      if (!says(v)) return v;
      // values kept as JSON (what a sync changed, before and after)
      if (/^[[{]/u.test(v)) {
        try {
          const was: unknown = JSON.parse(v);
          const is = walk(was, within, false);
          return is === was ? v : JSON.stringify(is);
        } catch {
          // no JSON: a text
        }
      }
      if ((/\s/u.test(v) && !CLAIM.test(v)) || v.includes("://")) {
        text();
        return v;
      }
      const to = tell({ within, said: v });
      return to === undefined || to === id ? v : v.replace(token, to);
    }
    if (Array.isArray(v)) {
      const out = v.map((x) => walk(x, within, own));
      return out.some((x, i) => x !== v[i]) ? out : v;
    }
    if (!v || typeof v !== "object") return v;
    const o = v as Record<string, unknown>;
    const inside = [...within, o];
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(o)) {
      const is = own && k === "id" ? x : walk(x, inside, within.length === 0 && k === "events");
      // a key of strom's own files (what was left aside, by its fact)
      const key = says(k) && !/\s/u.test(k) ? k.replace(token, tell({ within: inside, said: k }) ?? id) : k;
      if (is !== x || key !== k) changed = true;
      out[key] = is;
    }
    return changed ? out : v;
  };
  return walk(value, [], false);
}

/** The people and families an object names itself (not deeper): its fields and their lists. */
function named(o: Record<string, unknown>): Set<string> {
  const out = new Set<string>();
  for (const v of Object.values(o)) for (const s of Array.isArray(v) ? v : [v]) if (typeof s === "string" && /^[PF]\p{N}{4,}$/u.test(s)) out.add(s);
  return out;
}

/** Everyone a fact is of besides its owner: a couple's partners and children, who else the record names at it. */
function relatedTo(tree: Tree, f: NumberedFact): Set<string> {
  const r = tree.get<Person | Family>(f.owner)!;
  const { events: _e, notes: _n, ...rest } = r as unknown as Record<string, unknown>;
  const ids = JSON.stringify([r.type === "family" ? rest : {}, r.events[f.index]]).match(OWNERS) ?? [];
  return new Set(ids.filter((x) => x !== f.owner));
}

/**
 * Which of the facts a reference may be of (`from`: those there when it was written): one told by the owner it names,
 * else by the nearest thing around it that is of one of them alone — a person of the couple may mean either. A story
 * tells of its person's parents and partners too: whose it is says nothing of the fact it leans on.
 */
function mayBe(facts: NumberedFact[], related: Set<string>[], from: number[], r: Ref): number[] {
  if (from.length < 2) return from;
  const only = (ids: Set<string>) => from.filter((i) => ids.has(facts[i]!.owner) || [...related[i]!].some((x) => ids.has(x)));
  const at = r.within[r.within.length - 1];
  for (const k of ["owner", "ref"]) {
    const owner = at?.[k];
    if (typeof owner !== "string") continue;
    const of = from.filter((i) => facts[i]!.owner === owner);
    if (of.length === 1) return of;
  }
  if (Array.isArray(at?.facts) && typeof at.text === "string") return from;
  const levels = [new Set(r.said.match(OWNERS) ?? []), ...[...r.within].reverse().map(named)];
  for (const ids of levels) {
    const of = ids.size ? only(ids) : [];
    if (of.length === 1) return of;
  }
  return from;
}

/** The facts there when something was written: all but those added after it (one whose adding nobody tells: there). */
const thereAt = (facts: NumberedFact[], at: string | undefined): number[] =>
  facts.map((_, i) => i).filter((i) => !at || !facts[i]!.made || facts[i]!.made!.at <= at || i === 0);

/** The strings of strom's own files in quality/, each read once: [path, what is in it]. */
function ownFiles(tree: Tree): [string, string][] {
  const dir = path.join(tree.root, "quality");
  let names: string[] = [];
  try {
    names = fs.readdirSync(dir).filter((n) => n.endsWith(".json"));
  } catch {
    // none
  }
  return names.sort().map((n) => [`quality/${n}`, fs.readFileSync(path.join(dir, n), "utf8")] as [string, string]).filter(([rel]) => rel !== FACT_NUMBERS_FILE);
}

/** What a record is called in a question. */
function titleOf(r: AnyRecord): string {
  const x = r as unknown as { title?: unknown; topic?: unknown; question?: unknown; name?: unknown; names?: { given?: string; surname?: string }[] };
  const name = x.names?.[0];
  if (name) return [name.given, name.surname].filter(Boolean).join(" ");
  for (const v of [x.title, x.topic, x.question, x.name]) if (typeof v === "string" && v) return v;
  return "";
}

/** Whose a fact is, by name. */
function ownerName(tree: Tree, id: string): string {
  const r = tree.get<Person | Family>(id);
  if (r?.type === "person") return titleOf(r);
  return (r?.partners ?? []).map((p) => titleOf(tree.get<Person>(p)!) || p).join(" × ");
}

/** What the operations tell: the adding of each fact of these numbers ("owner number" → who and when), when each record was last written. */
interface Told {
  made: Map<string, { by: string; at: string }>;
  written: Map<string, string>;
}

function told(tree: Tree, ids: Set<string>): Told {
  const out = new Map<string, { by: string; at: string }>();
  const written = new Map<string, string>();
  for (const o of tree.readOps()) {
    for (const f of o.files ?? []) {
      const id = /([\p{L}]\p{N}+)\.json$/u.exec(f.path)?.[1];
      if (id && (written.get(id) ?? "") < o.at) written.set(id, o.at);
    }
    if (o.op !== "event.add" && o.op !== "person.add" && o.op !== "family.add") continue;
    const owner = o.targets[0];
    if (!owner) continue;
    const of = o.op === "event.add" ? o.targets.slice(1) : (o.summary.match(new RegExp(`(?<!${EDGE})E\\p{N}{4,}(?!${EDGE})`, "gu")) ?? []);
    for (const id of of) if (ids.has(id) && !out.has(`${owner} ${id}`)) out.set(`${owner} ${id}`, { by: o.by, at: o.at });
  }
  return { made: out, written };
}

/** The facts of each number given twice: the one that had it first in front. */
function shared(tree: Tree): { numbers: { id: string; facts: NumberedFact[] }[]; written: Map<string, string> } {
  const of = new Map<string, NumberedFact[]>();
  for (const id of tree.sharedFacts()) of.set(id, []);
  if (!of.size) return { numbers: [], written: new Map() };
  const { made, written } = told(tree, new Set(of.keys()));
  for (const [id, facts] of of) {
    for (const owner of [...new Set(tree.factOwners(id))])
      tree.get<Person | Family>(owner)!.events.forEach((e, index) => {
        if (e.id !== id) return;
        // of two in one record nobody tells which was added when
        const at = tree.factOwners(id).filter((o) => o === owner).length === 1 ? made.get(`${owner} ${id}`) : undefined;
        facts.push({ owner, name: ownerName(tree, owner), index, kind: e.kind, ...(e.label ? { label: e.label } : {}), ...(e.date ? { date: e.date, when: humanDate(e.date, tree.lang) } : {}), ...(e.place ? { place: e.place } : {}), ...(e.retracted ? { retracted: true as const } : {}), ...(at ? { made: at } : {}) });
      });
    // one with no adding in the history is of before it (an import, an older research); else the earlier one
    facts.sort((a, b) => (a.made?.at ?? "").localeCompare(b.made?.at ?? "") || Number(a.owner.startsWith("F")) - Number(b.owner.startsWith("F")) || a.owner.localeCompare(b.owner) || a.index - b.index);
  }
  return { numbers: [...of].map(([id, facts]) => ({ id, facts })).sort((a, b) => idOrder(a.id, b.id)), written };
}

const TYPES = Object.keys(RECORD_TYPES) as RecordType[];

/** What the fix finds: the numbers of more facts with what the person has to tell, and what says a number and stays. */
export function factNumberFixes(tree: Tree): { fixes: FactNumberFix[]; left: FactNumberLeft[]; written: Map<string, string> } {
  const { numbers, written } = shared(tree);
  const left: FactNumberLeft[] = [];
  if (!numbers.length) return { fixes: [], left, written };
  const files = ownFiles(tree).map(([rel, s]) => [rel, s, parsed(s)] as const);
  const fixes = numbers.map(({ id, facts }): FactNumberFix => {
    const related = facts.map((f) => relatedTo(tree, f));
    const asks: NumberAsk[] = [];
    for (const type of TYPES)
      for (const r of tree.list<AnyRecord>(type)) {
        const from = thereAt(facts, written.get(r.id));
        const open = new Set<number>();
        let text = false;
        mapRefs(r, id, (ref) => {
          const may = mayBe(facts, related, from, ref);
          if (may.length > 1) for (const i of may) open.add(i);
          return undefined;
        }, () => (text = true));
        if (open.size) asks.push({ record: r.id, type, title: titleOf(r), facts: [...open].sort((a, b) => a - b) });
        if (text) left.push({ id, record: r.id, why: "text" });
      }
    for (const [rel, s, v] of files) {
      if (!s.includes(id)) continue;
      let unsure = false;
      mapRefs(v, id, (ref) => {
        if (mayBe(facts, related, thereAt(facts, undefined), ref).length > 1) unsure = true;
        return undefined;
      }, () => {});
      if (unsure) left.push({ id, record: rel, why: "file" });
    }
    return { id, facts, asks };
  });
  return { fixes, left, written };
}

function parsed(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return undefined;
  }
}

/** Whether every record that could mean either of the facts has the person's answer. */
export const answered = (f: FactNumberFix, answers: NumberAnswers): boolean => f.asks.every((a) => a.facts.includes(answers[askKey(f.id, a.record)] ?? -1));

/**
 * The fix: each number found (`items`) stays its first fact's, the others get new ones, what refers to them with them —
 * one operation. Read again under the lock: a number whose question has no answer is left whole and counted. Inside withTreeLock.
 */
export function applyFactNumbers(tree: Tree, items: FactNumberFix[], version: string, config?: (c: TreeConfig) => void, answers: NumberAnswers = {}): { changed: number; records: number; left: number } {
  const wanted = new Map(items.map((i) => [i.id, i]));
  const same = (a: FactNumberFix, b: FactNumberFix) => JSON.stringify(a.facts) === JSON.stringify(b.facts);
  const { fixes, written } = factNumberFixes(tree);
  const take = fixes.filter((f) => wanted.has(f.id) && same(f, wanted.get(f.id)!) && answered(f, answers));
  const left = items.length - take.length;
  if (!take.length) return { changed: 0, records: 0, left };
  const records = new Map<string, AnyRecord>();
  const of = (r: AnyRecord) => records.get(r.id) ?? r;
  const files = new Map<string, unknown>(ownFiles(tree).map(([rel, s]) => [rel, parsed(s)]));
  const changedFiles = new Set<string>();
  const done: Renumbered[] = [];
  for (const { id, facts } of take) {
    const to = facts.map((_, i) => (i === 0 ? id : tree.allocate("E")));
    const related = facts.map((f) => relatedTo(tree, f));
    for (const type of TYPES)
      for (const r of tree.list<AnyRecord>(type)) {
        const from = thereAt(facts, written.get(r.id));
        const was = of(r);
        const is = mapRefs(was, id, (ref) => {
          const may = mayBe(facts, related, from, ref);
          return to[may.length === 1 ? may[0]! : answers[askKey(id, r.id)]!];
        }, () => {});
        if (is !== was) records.set(r.id, is as AnyRecord);
      }
    for (const [rel, v] of files) {
      const is = mapRefs(v, id, (ref) => {
        const may = mayBe(facts, related, thereAt(facts, undefined), ref);
        return may.length === 1 ? to[may[0]!] : undefined;
      }, () => {});
      if (is === v) continue;
      files.set(rel, is);
      changedFiles.add(rel);
    }
    facts.forEach((f, i) => {
      if (i === 0) return;
      const owner = structuredClone(of(tree.get<Person | Family>(f.owner)!)) as Person | Family;
      owner.events[f.index]!.id = to[i]!;
      records.set(owner.id, owner);
      done.push({ id, to: to[i]!, owner: f.owner, kind: f.kind, ...(f.date ? { date: f.date } : {}), ...(f.made ? { made: f.made } : {}), ...(facts.some((x) => x !== f && x.owner === f.owner) ? { beside: true as const } : {}) });
    });
  }
  const at = now();
  const write = [...records.values()].map((r) => ("updated" in r ? { ...r, updated: at } : r) as AnyRecord);
  const file = readFile(tree);
  file.runs.push({ at, version, items: done });
  tree.putMany(
    write,
    [...[...changedFiles].map((rel) => ({ rel, content: JSON.stringify(files.get(rel), null, 2) + "\n" })), { rel: FACT_NUMBERS_FILE, content: JSON.stringify(file, null, 2) + "\n" }],
    {
      op: "factnumber.fix",
      targets: [...write.map((r) => r.id).sort(idOrder), ...done.map((d) => d.to)],
      summary: `numbers of two facts told apart: ${done.map((d) => `${d.owner} ${d.kind} ${d.id} → ${d.to}`).join(", ")} (fix fact-numbers)`,
      reason: "fix fact-numbers",
    },
    config,
    // a number given in one record and not in the other would leave a reference on the next fact's (K079)
    { whole: true },
  );
  return { changed: done.length, records: write.length, left };
}

function readFile(tree: Tree): FactNumbersFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...FACT_NUMBERS_FILE.split("/")), "utf8")) as Partial<FactNumbersFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [] };
  } catch {
    return { v: 1, runs: [] };
  }
}

/** The facts the fix gave a new number. */
export const renumbered = (tree: Tree): Renumbered[] => readFile(tree).runs.flatMap((r) => r.items);

/**
 * The facts of a person or a family as something from before the fix has them (the research at an earlier commit, a copy
 * of the Strom app), the renumbered ones under their number now. `key`: where the number is. Facts already numbered so stay.
 */
export function renumber<K extends "id" | "eid">(items: Renumbered[], owner: string, facts: ({ kind: string; date?: string } & { [k in K]?: string })[], key: K): void {
  for (const it of items) {
    if (it.owner !== owner || facts.some((f) => f[key] === it.to)) continue;
    const had = facts.filter((f) => f[key] === it.id);
    // the only one of its number there; of two in one record the one of its kind and date (one of them gone: not told apart)
    const f = !it.beside ? had[0] : had.length > 1 ? (had.find((x) => x.kind === it.kind && (x.date ?? "") === (it.date ?? "")) ?? had.find((x) => x.kind === it.kind)) : undefined;
    if (f) (f as { [k in K]?: string })[key] = it.to;
  }
}

/** Who added each renumbered fact: the history knows it under the number it had. */
export const renumberedMade = (tree: Tree): [string, { by: string; at: string }][] => renumbered(tree).flatMap((r) => (r.made ? [[r.to, r.made] as [string, { by: string; at: string }]] : []));
