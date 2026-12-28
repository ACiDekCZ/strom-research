// What waits for a decision in the result of a task, decided (spec 201 U5b): `chosen` reads the numbers the person said
// yes to against the plan they looked at, and the rest writes what they come to — a change where nobody touched the
// value since, a fact taken back here put in again as a new one, a proposal or a conflict where the value is the
// person's or both sides changed it, a note where there is no value to stand against another. Nothing is deleted: what
// is proposed to be taken back is said in a note of its record, and the person takes it back with the usual command.
// The words on both sides stay; an earlier value is kept as the usual functions of core/origin.ts keep it.

import { makeNotes } from "./actions.ts";
import { StromError, UsageError } from "./errors.ts";
import { recordLabel } from "./find.ts";
import { alignCopies, copiesOf } from "./household.ts";
import type { AnyRecord, Citation, Clip, Conflict, Event, Family, Hypothesis, Name, Person, Place, RecordType, Sex, Status, Story } from "./model.ts";
import { changedName, changedPerson, proposeFact, proposeName, proposeSex, researchChangedFact, type FactPart, type Proposed } from "./origin.ts";
import { closesCircle, isBirthFamily, primaryName } from "./people.ts";
import { phrase } from "./phrases.ts";
import { create } from "./records.ts";
import { factHere, valueHere, type Taking } from "./tasknumbers.ts";
import type { ProposedChoice } from "./resultreview.ts";
import type { HeldWhy } from "./taskhold.ts";
import { DECISION, isUsers, skippable, type Path, type PlanEntry, type PlanItem, type PlanSort, type PlanWork, type TaskPlan } from "./taskplan.ts";
import { isTheirs, type HandedOver } from "./taskresultin.ts";
import type { Tree } from "./tree.ts";
import { validateRecord } from "./validate.ts";
import { ui, UI, type UIKey } from "../cli/ui.ts";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const nothing = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length);
const last = (field: string): string => field.slice(field.lastIndexOf(".") + 1);

// --------------------------------------------------------------------------------------------- what the person said

/** What the person said of the numbers of the plan they looked at; no `take`: nothing of it. */
export interface Choice {
  take?: "all" | "none" | readonly number[];
  /** The numbers of new people who are the ones of this research they may be. */
  same?: readonly number[];
  /** The numbers of new people who are somebody else than the ones they are beside: two people, nothing is asked. */
  other?: readonly number[];
  /** Of every other such pair it is asked from now on, whoever sent the result (`same`, `other` in the app: not known now). */
  ask?: true;
  /** The new details left out, by their keys in the plan (core/taskplan.ts skippable); every other one comes. */
  skip?: readonly string[];
  /** What an agent that looked at it proposed and still holds, by the keys of the plan: said beside what the person decided. */
  proposed?: ReadonlyMap<string, AgentSaid>;
  /** Nobody looked at the plan (the app, a result of the person's own computer): a conflict waits for them, unwritten. */
  unseen?: true;
  /** Decided by the agent, as the person chose before (core/handoverdecide.ts): said with every decision of it. */
  by?: "agent";
  /** What nobody decided, by the keys of the plan (a new record by its number there): held back with all that stands on it (core/taskhold.ts), offered again. */
  hold?: ReadonlyMap<string, HeldWhy>;
}

/** What an agent proposed of one item (core/resultreview.ts): its choice, why, and the source it leans on. */
export interface AgentSaid {
  choice: ProposedChoice;
  reason: string;
  source?: { title: string; page?: string };
  /** Which agent. */
  by: string;
}

export interface Chosen {
  /** Said yes to, said no to, seen at all: by the keys of the plan. */
  yes: ReadonlySet<PlanItem>;
  no: ReadonlySet<PlanItem>;
  /** New people who are ones of this research: their number there → the one here. */
  same: ReadonlyMap<string, string>;
  /** Pairs that may be one person, a question of the research from now on. */
  ask: ReadonlySet<PlanItem>;
  /** Those shown to the person: the conflicts among them are written. */
  seen: ReadonlySet<PlanItem>;
  /** What of it the person said: what is taken, and that they do not know now; the rest comes of itself. `unseen`: they said nothing. */
  said: { take: boolean; ask: boolean; unseen: boolean };
  /** The new details left out, and those taken an agent spoke of. */
  skip: ReadonlySet<string>;
  /** The agent's proposals by the keys of the plan; and how many of them the person went by, how many they changed. */
  agent: ReadonlyMap<string, AgentSaid>;
  review?: { agent: number; human: number };
  by?: "agent";
  hold?: ReadonlyMap<string, HeldWhy>;
  /** What a new person who is one of here came with, by the keys of the plan: added to that one, nothing new by itself. */
  came?: ReadonlySet<string>;
}

/** What a yes writes; the rest is a conflict whatever is said, or a person (--same). */
export const TICKED: ReadonlySet<PlanSort> = new Set(["change", "gone", "back", "task"]);
/** Of one's own computer without a word: taken as work done here. */
const OWN: ReadonlySet<PlanSort> = new Set(["change", "task"]);

/** The numbers read against the plan: one that is none, or of another kind, refuses the whole of it. */
export function chosen(plan: TaskPlan, { take, same, other, ask, unseen, skip, proposed, by, hold }: Choice): Chosen {
  const refuse = (n: number, text: string, hint: string): never => {
    throw new UsageError(text, { hint, code: "task.accept-number", params: { n: String(n) } });
  };
  const item = (n: number): PlanItem => plan.items.find((x) => x.n === n) ?? refuse(n, `there is no [${n}] in the plan of this result`, "the numbers: the same command without --yes");
  const pairs = new Map<string, string>();
  for (const n of same ?? []) {
    const x = item(n);
    if (x.sort !== "possible") refuse(n, `[${n}] is no person who may be here already: --same takes only those`, "what is to be written: --take <numbers>");
    if (!isTheirs(x.id)) refuse(n, `both people of [${n}] are in this research already`, `strom person merge ${x.like} ${x.id} --reason "…"`);
    if (isTheirs(x.like!)) refuse(n, `both people of [${n}] are new: neither is in this research yet`, "take the result in first; the same file offers them again");
    if (pairs.has(x.id) || [...pairs.values()].includes(x.like!)) refuse(n, `[${n}] joins a person another number of --same joins already`, "one number for one person");
    pairs.set(x.id, x.like!);
  }
  const numbers = Array.isArray(take) ? new Set((take as readonly number[]).map(item)) : undefined;
  for (const x of numbers ?? []) if (x.sort === "possible") refuse(x.n, `[${x.n}] is a new person who may be here already: a yes to it is --same ${x.n}`, `--same ${x.n}`);
  const yes = new Set<PlanItem>();
  const no = new Set<PlanItem>();
  for (const x of plan.items) {
    if (!TICKED.has(x.sort) || hold?.has(x.key)) continue;
    if (take === undefined ? plan.audience === "own" && OWN.has(x.sort) : take === "all" || numbers?.has(x)) yes.add(x);
    else if (take !== undefined) no.add(x);
  }
  for (const n of other ?? []) {
    const x = item(n);
    if (x.sort !== "possible" || same?.includes(n)) refuse(n, `[${n}] is no person who may be here already, or is said to be one of here`, "the numbers of such pairs, each said once");
    no.add(x);
  }
  const single = skippable(plan);
  for (const k of skip ?? []) if (!single.has(k)) throw new UsageError(`${k} is no single new detail of this result: only a fact or a value can be left out, never a source, a person or what something else stands on`, { hint: "the keys: the same command without --yes", code: "task.accept-skip", params: { key: k } });
  const out = new Set(skip ?? []);
  const agent = proposed ?? new Map<string, AgentSaid>();
  const pair = (x: PlanItem): boolean => x.sort === "possible" && !no.has(x) && !hold?.has(x.key) && !(same ?? []).includes(x.n);
  return {
    yes, no, same: pairs,
    ask: new Set(plan.audience === "own" || ask ? plan.items.filter(pair) : []),
    seen: new Set(unseen ? plan.items.filter((x) => x.sort !== "user" && x.sort !== "both") : plan.items),
    said: { take: take !== undefined, ask: ask === true, unseen: unseen === true },
    skip: out, agent, ...(by ? { by } : {}), ...(hold ? { hold } : {}), ...(agent.size ? { review: tally(plan, hold ? new Map([...agent].filter(([k]) => !hold.has(k))) : agent, { yes, no, same: new Set(same ?? []), skip: out }) } : {}),
  };
}

/** How many of the proposals the person went by, and how many they decided otherwise: a conflict and an "I cannot tell" are neither. */
function tally(plan: TaskPlan, agent: ReadonlyMap<string, AgentSaid>, c: { yes: ReadonlySet<PlanItem>; no: ReadonlySet<PlanItem>; same: ReadonlySet<number>; skip: ReadonlySet<string> }): { agent: number; human: number } {
  const items = new Map(plan.items.map((x) => [x.key, x]));
  const out = { agent: 0, human: 0 };
  for (const [key, p] of agent) {
    const x = items.get(key);
    if (p.choice === "later" || x?.sort === "both" || x?.sort === "user") continue;
    const is = !x ? (c.skip.has(key) ? "skip" : "take") : x.sort === "possible" ? (c.same.has(x.n) ? "same" : c.no.has(x) ? "other" : "later") : c.yes.has(x) ? "take" : "skip";
    out[is === p.choice ? "agent" : "human"]++;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------- what comes of it

/** What the taking in lends to the writing of it (core/taskaccept.ts Taker). */
export interface Desk {
  readonly tree: Tree;
  readonly h: HandedOver;
  readonly w: PlanWork;
  readonly t: Taking;
  readonly at: string;
  put(r: AnyRecord): void;
  /** What an agent proposed of it before the person decided (spec 201 U18). */
  agent(x: PlanEntry): AgentSaid | undefined;
  /** The record a value rests on; false: the person took it off. */
  cite(e: (Event | Name) & Obj, c: Citation): boolean;
  citable(e: (Event | Name) & Obj, c: Citation): boolean;
  carries(e: (Event | Name) & Obj, status: Status): boolean;
  /** Not written: offered again. */
  later(x: PlanEntry): void;
  /** Written over what stood in its place. */
  over(x: PlanEntry): void;
  /** Decided by this taking in: never offered again. */
  settle(x: PlanEntry): void;
  /** The task it came with, as it is said; of several handed over together those it is of. */
  of(x: PlanEntry): string;
}

/** The items of one fact or one name are one change; any other stands by itself. */
function groups<T extends PlanEntry>(d: Desk, items: readonly T[]): T[][] {
  const out = new Map<string, T[]>();
  for (const x of items) {
    const p = d.w.paths.get(x);
    const key = `${x.id}/${p && inOne(p) ? `${p[0]}/${p[1]}` : x.key}`;
    out.set(key, [...(out.get(key) ?? []), x]);
  }
  return [...out.values()];
}
const inOne = (p: Path): boolean => (p[0] === "events" || p[0] === "names") && typeof p[1] === "number" && p[1] >= 0 && p.length > 2;

const valueOf = (d: Desk, x: PlanEntry, p: Path): unknown => valueHere(x.type, p, x.to, d.t);

/** The records the values of a fact or a name came with, each once. */
function citesOf(d: Desk, items: readonly PlanEntry[], list: string): Citation[] {
  const out: Citation[] = [];
  for (const c of items.flatMap((x) => x.cites ?? [])) {
    const is = valueHere(items[0]!.type, [list, 0, "citations", 0], c, d.t) as Citation | undefined;
    if (is && !out.some((y) => y.source === is.source && (y.locator ?? "") === (is.locator ?? ""))) out.push(is);
  }
  return out;
}

const PARTS = ["date", "place", "value"] as const;

/**
 * Whether a fact of a household may not be written: its copies are one event, and the person gave one of these fields on
 * one of them — or another value of it than the one here, which making the copies alike would write over.
 */
export function heldByCopy(tree: Tree, e: Event, fields: readonly string[]): boolean {
  if (!e.share) return false;
  const others = copiesOf(tree, e.id).map((c) => c.event);
  // the status, the age and the role are each copy's own
  return !!others.length && PARTS.some((k) => (fields.includes(k) && [e, ...others].some((c) => isUsers(c, k))) || others.some((c) => !!c[k] && c[k] !== e[k] && isUsers(c, k)));
}

/**
 * What the person said yes to, written; how many values. What cannot be written as it stands (somebody their own
 * ancestor, a conclusion nothing carries) stays to be decided; a fact of a household another copy of which the person
 * gave is handed back: a conflict.
 */
export function changesHere(d: Desk, items: readonly PlanItem[]): { written: number; contested: PlanItem[] } {
  let written = 0;
  const contested: PlanItem[] = [];
  for (const group of groups(d, items)) {
    const id = group[0]!.id;
    const r = structuredClone(d.tree.get<AnyRecord>(id)!) as AnyRecord & Obj;
    try {
      const p = d.w.paths.get(group[0]!);
      if (p?.[0] === "events" && inOne(p)) {
        const e = (r as Person | Family).events[p[1] as number]!;
        if (heldByCopy(d.tree, e, group.map((x) => last(x.field)))) {
          contested.push(...group);
          continue;
        }
      }
      if (!p || !changed(d, r, group, p) || validateRecord({ ...r, updated: d.at } as AnyRecord).length) {
        group.forEach((x) => d.later(x));
        continue;
      }
    } catch (e) {
      // the usual functions refuse it: a conclusion its sources do not carry
      if (!(e instanceof StromError)) throw e;
      group.forEach((x) => d.later(x));
      continue;
    }
    d.put({ ...r, updated: d.at } as AnyRecord);
    group.forEach((x) => d.over(x));
    const fact = group[0]!.fact;
    if (r.type === "person" && fact) alignCopies(d.tree, fact);
    // it waits beside the approved one: a later result says it no more
    if (group[0]!.field === "story" && (r.story as Story).draft) group.forEach((x) => d.settle(x));
    written += group.length;
  }
  return { written, contested };
}

/** The changes of one place put into a record; false: they cannot be. */
function changed(d: Desk, r: AnyRecord & Obj, items: readonly PlanItem[], p: Path): boolean {
  const x = items[0]!;
  if (inOne(p)) return p[0] === "events" ? factOf(d, r as (Person | Family) & Obj, items, p[1] as number) : nameOf(d, r as Person & Obj, items, p[1] as number);
  const value = valueOf(d, x, p);
  if (x.field === "decision") return decided(r, value);
  if (nothing(value)) return false;
  if (x.field === "sex" && r.type === "person") return !!Object.assign(r, changedPerson(d.tree, r, { ...r, sex: value as Sex }, "research"));
  if (x.field === "story") return told(d, r, value as Obj);
  if (x.field === "partners" && r.type === "family") return partners(d, r, value as string[]);
  if (!set(r, p, value)) return false;
  if (r.type === "family" && p[0] === "children") return holds(d.tree, r);
  return r.type !== "place" || !within(d.tree, r);
}

function factOf(d: Desk, r: (Person | Family) & Obj, items: readonly PlanItem[], i: number): boolean {
  const before = r.events[i]! as Event & Obj;
  const next = structuredClone(before);
  if (!parts(d, next, items)) return false;
  const all = citesOf(d, items, "events");
  const cites = all.filter((c) => d.citable(before, c));
  // it rests only on a record the person took off this fact
  if (all.length && !cites.length) return false;
  const out = researchChangedFact(d.tree, before, next, cites[0]) as Event & Obj;
  for (const c of cites.slice(1)) d.cite(out, c);
  if (!concluded(d, out, items)) return false;
  r.events = r.events.map((e, j) => (j === i ? out : e)) as Event[];
  return true;
}

function nameOf(d: Desk, r: Person & Obj, items: readonly PlanItem[], i: number): boolean {
  const before = r.names[i]! as Name & Obj;
  const next = structuredClone(before);
  if (!parts(d, next, items)) return false;
  const cites = citesOf(d, items, "names");
  const out = changedName(d.tree, before, next, "research", cites[0]) as Name & Obj;
  for (const c of cites.slice(1)) d.cite(out, c);
  if (!concluded(d, out, items)) return false;
  r.names = r.names.map((n, j) => (j === i ? out : n));
  return true;
}

const parts = (d: Desk, next: Obj, items: readonly PlanItem[]): boolean =>
  items.every((x) => {
    const p = d.w.paths.get(x)!;
    const value = valueOf(d, x, p);
    return !nothing(value) && set(next, p.slice(2), value);
  });

/** The conclusion that came with the values, or is what changed; false: what it rests on does not carry it. */
function concluded(d: Desk, e: (Event | Name) & Obj, items: readonly PlanItem[]): boolean {
  if (items.some((x) => last(x.field) === "status")) return d.carries(e, e.status as Status);
  const to = items.find((x) => x.status)?.status?.to as Status | undefined;
  if (to && to !== e.status && !e.confirmed && d.carries(e, to)) e.status = to;
  return true;
}

/** A decision whole: what it does not say any more goes with it. */
function decided(r: AnyRecord & Obj, value: unknown): boolean {
  if (!isObj(value) || typeof value.state !== "string") return false;
  for (const f of DECISION[r.type] ?? []) if (nothing(value[f])) delete (r as Obj)[f];
  else (r as Obj)[f] = value[f];
  return true;
}

/** Another version of a story: an approved one stays, this one waits beside it — never over one that waits already. */
function told(d: Desk, r: AnyRecord & Obj, value: Obj): boolean {
  if (!value.text) return false;
  const was = (r as Obj).story as Story | undefined;
  const version = { facts: [], ...value, at: d.at, by: d.t.by };
  if (was?.status === "final") {
    if (was.draft) return false;
    (r as Obj).story = { ...was, draft: version };
  } else (r as Obj).story = { ...version, status: "draft" };
  return true;
}

/** Another set of partners: whoever stays, stays in their place. */
function partners(d: Desk, f: Family, to: string[]): boolean {
  if (to.length > 2) return false;
  const fresh = to.filter((id) => !f.partners.includes(id));
  f.partners = [...f.partners.map((id) => (to.includes(id) ? id : fresh.shift())), ...fresh].filter((id): id is string => !!id);
  return holds(d.tree, f);
}

/** A couple whose children are nobody's ancestors in a circle and no other couple's by birth. */
const holds = (tree: Tree, f: Family): boolean =>
  f.children.every((c) => !closesCircle(tree, f.partners, c.person) && !(isBirthFamily(f, c.person) && tree.list<Family>("family").some((x) => x.id !== f.id && !x.retracted && isBirthFamily(x, c.person))));

/** Whether a place would be a part of itself. */
export function within(tree: Tree, p: Place): boolean {
  const seen = new Set([p.id]);
  for (let at = p.parent; at; at = tree.get<Place>(at)?.parent) if (seen.has(at)) return true;
  else seen.add(at);
  return false;
}

/** Puts a value in its place, whatever stands there; false: there is no such place. */
function set(r: Obj, p: Path, value: unknown): boolean {
  let at: unknown = r;
  for (const [i, k] of p.slice(0, -1).entries()) {
    if (k === -1 || (!isObj(at) && !Array.isArray(at))) return false;
    const held = at as Record<string | number, unknown>;
    if (held[k] === undefined) {
      if (typeof k === "number") return false;
      held[k] = typeof p[i + 1] === "number" ? [] : {};
    }
    at = held[k];
  }
  const k = p.at(-1);
  if (k === undefined || (!isObj(at) && !Array.isArray(at))) return false;
  if (k === -1) {
    if (!Array.isArray(at)) return false;
    if (!at.some((x) => JSON.stringify(x) === JSON.stringify(value))) at.push(value);
  } else (at as Record<string | number, unknown>)[k] = value;
  return true;
}

/** A fact taken back here and changed there, said yes to: a new fact, the one taken back stays as it is. False: nothing to write. */
export function factAgain(d: Desk, x: PlanItem): boolean {
  const r = d.tree.get<Person | Family>(x.id);
  const came = x.fact && isObj(x.to) && r && (r.type === "person" || r.type === "family") ? factHere(x.type, x.to as unknown as Event, d.t) : undefined;
  if (!came) return false;
  const { confirmed: _c, verified: _v, origin: _o, was: _w, ...fact } = came as Event & Obj;
  const e = { ...fact, id: d.tree.allocate("E"), citations: came.citations ?? [] } as Event & Obj;
  if (!d.carries(e, e.status)) e.status = "lead";
  d.put({ ...r!, events: [...(r as Person).events, e], updated: d.at } as AnyRecord);
  return true;
}

// ------------------------------------------------------------------------------------------- where two values stand

const SUBJECT: ReadonlySet<RecordType> = new Set(["person", "family", "place", "recordset", "repository", "source", "input", "house"]);
/** Longer than this it is no value to stand beside another one, but words. */
const VALUE = 300;

/**
 * What the result says otherwise than the person, or than what was changed here since: the conflicts, by their numbers,
 * and how many notes. The copies of a household's fact are one event: one conflict of all of them.
 */
export function conflictsHere(d: Desk, items: readonly (PlanEntry & { sort?: PlanSort })[]): { conflicts: string[]; notes: number } {
  const conflicts: string[] = [];
  let notes = 0;
  const asked = new Set<string>();
  for (const group of groups(d, items)) {
    const said = phrase(d.tree.lang, "handed.proposal", { n: d.w.plan.result.seq, task: d.of(group[0]!) });
    const p = d.w.paths.get(group[0]!) ?? [];
    let rest: readonly PlanEntry[] = group;
    const open = (of: readonly PlanEntry[], make: () => { conflict: Conflict; again: boolean }): void => {
      const x = make();
      if (!x.again) conflicts.push(x.conflict.id);
      const agent = of.map((y) => d.agent(y)).find((y) => y);
      if (agent) d.put({ ...d.tree.get<Conflict>(x.conflict.id)!, weighed: { ...agent, at: d.at }, updated: d.at } as Conflict);
      rest = rest.filter((y) => !of.includes(y));
    };
    const as = (of: typeof group): "user" | "import" => (of.some((x) => x.sort === "user") ? "user" : "import");
    const by = (cites: Citation[]): Proposed => ({ cite: cites[0], reason: said, more: { handover: d.h.handover.id, cites: cites.slice(1) } });
    const r = d.tree.get<AnyRecord>(group[0]!.id)!;
    const texts = (of: readonly PlanEntry[]): Partial<Record<string, string>> => Object.fromEntries(of.map((x) => [last(x.field), String(valueOf(d, x, d.w.paths.get(x)!))]));
    if (inOne(p) && p[0] === "events") {
      const of = group.filter((x) => PARTS.some((k) => x.field === `events.${k}`));
      const e = (r as Person | Family).events[p[1] as number]!;
      const one = e.share ? JSON.stringify([e.share.id, Object.entries(texts(of)).sort()]) : "";
      if (of.length && one && asked.has(one)) rest = rest.filter((x) => !of.includes(x));
      else if (of.length) open(of, () => proposeFact(d.tree, e.id, texts(of) as Partial<Record<FactPart, string>>, heldByCopy(d.tree, e, of.map((x) => last(x.field))) ? "user" : as(of), by(citesOf(d, of, "events"))));
      if (one && of.length) asked.add(one);
      // the records the values rest on are in the conflict
      if (of.length) rest = rest.filter((x) => x.field !== "events.citations");
    } else if (inOne(p) && r.type === "person" && r.names[p[1] as number] === primaryName(r)) {
      const of = group.filter((x) => ["given", "surname"].includes(last(x.field)));
      const name = primaryName(r);
      if (of.length) open(of, () => proposeName(d.tree, r, { given: name.given ?? "", surname: name.surname ?? "", ...texts(of) }, as(of), by(citesOf(d, of, "names"))));
    } else if (r.type === "person" && group[0]!.field === "sex") open(group, () => proposeSex(d.tree, r, valueOf(d, group[0]!, p) as Sex, as(group), by([])));
    else {
      const [ours, theirs] = [group[0]!.from, valueOf(d, group[0]!, p)].map((v) => shortValue(d.tree, v));
      if (SUBJECT.has(r.type) && p.length === 1 && ours && theirs) open(group, () => plainConflict(d, r, group[0]!.field, ours, theirs, said));
    }
    for (const x of rest) if (noteHere(d, x, phrase(d.tree.lang, "handed.other", { task: d.of(x), field: fieldWord(d.tree.lang, x.field), value: words(d.tree, valueOf(d, x, d.w.paths.get(x) ?? [])) || "–" }))) notes++;
    group.forEach((x) => d.settle(x));
  }
  return { conflicts, notes };
}

/** Two values with no proposal of their kind: which one holds is said by whoever decides the conflict. */
function plainConflict(d: Desk, r: AnyRecord, field: string, ours: string, theirs: string, said: string): { conflict: Conflict; again: boolean } {
  const title = [...ui(d.tree.lang, "ui.conflict.title", { who: recordLabel(d.tree, r), what: fieldWord(d.tree.lang, field), ours, theirs })].slice(0, 200).join("");
  const same = d.tree.list<Conflict>("conflict").find((c) => c.state === "open" && !c.retracted && c.subject[0] === r.id && c.title === title);
  if (same) return { conflict: same, again: true };
  const conflict = create<Conflict>(d.tree, "conflict", { title, subject: [r.id], claims: [{ value: ours }, { value: theirs, note: said }], state: "open" }, (id) => `+${id} conflict: the result of ${d.h.task.id} says otherwise`, [r.id]);
  return { conflict, again: false };
}

export function fieldWord(lang: string, field: string): string {
  const key = `ui.task.accept.field.${last(field)}`;
  return key in UI ? ui(lang, key as UIKey) : ui(lang, "ui.task.accept.field", { field: last(field) });
}

/** A value on one line, a record by its name; undefined: it is none that stands beside another. */
function shortValue(tree: Tree, v: unknown): string | undefined {
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v !== "string" || !v.trim() || v.length > VALUE || v.includes("\n")) return undefined;
  const r = /^[A-Z]\d{4,9}$/u.test(v) ? tree.get<AnyRecord>(v) : undefined;
  return r ? `${recordLabel(tree, r)} (${v})` : v;
}

/** Where an entry is on a scan: the numbers of its region say nothing to a person. */
export const isClip = (v: unknown): v is Clip => isObj(v) && typeof v.media === "string" && isObj(v.region);

/** Any value in words: of a list or a thing of more parts, what they say. */
function words(tree: Tree, v: unknown): string {
  if (typeof v === "string" && (v.includes("\n") || v.length > VALUE)) return v;
  if (Array.isArray(v)) return v.map((x) => words(tree, x)).filter(Boolean).join(", ");
  if (isClip(v)) return ui(tree.lang, "ui.task.accept.clip", { scan: words(tree, v.media) });
  if (isObj(v)) return Object.values(v).map((x) => words(tree, x)).filter(Boolean).join(", ");
  return shortValue(tree, v) ?? "";
}

/** What a decision, a lesson or a reading says, without when and by whom. */
export function saidWords(tree: Tree, v: unknown): string {
  return words(tree, isObj(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => !["decidedAt", "decidedBy", "primary"].includes(k))) : v);
}

/** Words of the result at its record, by the session that takes it in, once; false: they are there. */
export function noteHere(d: Desk, x: PlanEntry, text: string): boolean {
  const r = d.tree.get<AnyRecord>(x.id);
  if (!r) return false;
  const notes = makeNotes(d.tree, text).filter((n) => !(r.notes ?? []).some((y) => y.text === n.text));
  if (!notes.length) return false;
  d.put({ ...r, notes: [...(r.notes ?? []), ...notes], updated: d.at } as AnyRecord);
  return true;
}

/** What is proposed to be taken back, said yes to: words at its record; taken back by the person with the usual command. */
export function backHere(d: Desk, x: PlanItem): boolean {
  const lang = d.tree.lang;
  const what = [x.fact ?? (x.field ? fieldWord(lang, x.field) : x.id), x.into ? ui(lang, "ui.task.accept.into", { who: x.into }) : "", x.fact || !x.field ? "" : words(d.tree, x.from)].filter(Boolean).join(", ");
  return noteHere(d, x, phrase(lang, x.reason ? "handed.back.why" : "handed.back", { task: d.of(x), what, reason: x.reason ?? "" }));
}

/** Of one's own computer, or not known now: whether two people are one is a question of the research, open from now on. Its number; none: asked before. */
export function askSame(d: Desk, a: string, b: string): string | undefined {
  const lang = d.tree.lang;
  const [x, y] = [a, b].map((id) => `${recordLabel(d.tree, d.tree.get<Person>(id)!)} (${id})`) as [string, string];
  const persons = [a, b];
  if (d.tree.list<Hypothesis>("hypothesis").some((h) => !h.retracted && h.variants.some((v) => v.links?.some((l) => l.kind === "same" && persons.every((p) => l.persons.includes(p)))))) return undefined;
  const cut = (s: string, max: number): string => [...s].slice(0, max).join("");
  return create<Hypothesis>(
    d.tree,
    "hypothesis",
    {
      question: cut(phrase(lang, "handed.same", { a: x, b: y }), 300), subject: persons, state: "open",
      variants: [
        { label: "A", claim: phrase(lang, "handed.same.one"), support: [], against: [], links: [{ kind: "same", persons }] },
        { label: "B", claim: phrase(lang, "handed.same.two"), support: [], against: [] },
      ],
    },
    (id) => `+${id} hypothesis: ${a} and ${b} may be one person`,
    persons,
  ).id;
}
