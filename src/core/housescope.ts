// What a house's history is looked for in (spec 210 K5.2–K5.5): each source of the house's list and how it stands with
// the house — read, read in part, not opened, left, on the list since its research, or gone through with nobody saying how
// much of it (unknown: never taken by itself) — and from that the scope of the task asked for: what is new, else what is
// left, the sources chosen, everything again. A source is named by its ID on the list: one strom ships alone (wolny), one of a
// region's own list with the region's key (cz-moravia:s3). Nothing is written here. In doubt it is unknown.

import { UsageError } from "./errors.ts";
import { housesOfTask, houseWork, townOrigin, townRecord, type HouseRow } from "./houses.ts";
import { sourceSaid, sourcesFor, sourceRefOf, words, type SourcePart } from "./housesources.ts";
import type { House, HouseScope, Place, RegionSourceKind, Task } from "./model.ts";
import { hostOfUrl } from "./archivesview.ts";
import type { Way } from "./sourceroute.ts";
import { sessionsShort } from "./sessionshort.ts";
import { regionLists, sameUrl, type RegionList } from "./regionsources.ts";
import { plainAddress } from "./regionsourcesview.ts";
import type { Tree } from "./tree.ts";

export type SourceState = "read" | "part" | "unavailable" | "left" | "new" | "unknown";
type Said = Exclude<SourceState, "new">;

/** A source of a house's list and how it stands with the house. */
export interface HouseSourceState {
  /** How it is named: strom house request --source, house add passed --of. */
  ref: string;
  /** The municipality's, the house's, a special house's besides. */
  part: Exclude<SourcePart, "look">;
  region?: string;
  what: string;
  where?: string;
  kind?: RegionSourceKind;
  /** Who goes through it now, as its site is (core/sourceroute.ts): by hand is the person's, in no task of the agent. */
  by: "agent" | "hand" | "strom";
  way: Way;
  state: SourceState;
  /** With read and part: what was read of it, as said. */
  years?: string;
  pages?: string;
  /** The day it was gone through, or did not open. */
  at?: string;
}

/** What is asked for: nothing said — by the state of the house. */
export interface HouseScopeAsk {
  /** new, rest: one of the two alone; unpassed: both at once (spec 210 K5.1), what nothing said takes too (K5.4); all: every one again. */
  kind?: "new" | "rest" | "unpassed" | "all";
  sources?: string[];
  people?: boolean;
}

export type HouseScopePlan =
  /** The scope of the task; none: all of a house not researched yet, it and its people — as ever. */
  | { scope?: HouseScope; none?: undefined }
  /** Nothing to go through: nothing left at all, or nothing new; unknown: how many sources were gone through with nobody saying how much. */
  | { none: "complete" | "new"; unknown: number; scope?: undefined };

type Row = Pick<HouseRow, "id" | "key"> & { place: { id?: string } };

const PARTS = ["town", "house", "special"] as const;
/** One of the municipality's and of the house's both (its field names, its register) is the house's: what the skeleton says of it does not tell of the house. */
const TAKEN = ["house", "town", "special"] as const;
const RANK: Record<Said, number> = { read: 4, part: 3, unavailable: 2, left: 1, unknown: 0 };

/** When a look of a house, or of a municipality's skeleton, began (its brief given) and ended. */
interface Look {
  from: string;
  to: string;
}

const doneTasks = (tree: Tree, mine: (t: Task) => boolean): Task[] => tree.list<Task>("task").filter((t) => !t.retracted && t.state === "done" && mine(t));

/** The last session of these done tasks. */
function lastOf(tree: Tree, done: Task[]): Look | undefined {
  if (!done.length) return undefined;
  const ids = new Set(done.map((t) => t.id));
  const sessions = sessionsShort(tree).filter((s) => !!s.task && ids.has(s.task) && !s.from);
  if (!sessions.length) {
    const from = done.map((t) => t.updated).sort().at(-1)!;
    return { from, to: from };
  }
  const last = sessions.reduce((a, b) => (b.started > a.started ? b : a));
  return { from: last.started, to: last.ended ?? last.started };
}

const lastSession = (tree: Tree, mine: (t: Task) => boolean): Look | undefined => lastOf(tree, doneTasks(tree, mine));

/**
 * The last session of these tasks that had a source in its hands: one of some sources alone looked at no other (spec 210
 * K5.4) — what came onto the list before it and was not among them is as new as it was.
 */
function lastWith(tree: Tree, done: Task[]): (names: string[]) => Look | undefined {
  const some = done.some((t) => t.scope?.sources);
  const known = new Map<string, Look | undefined>();
  return (names) => {
    const its = some ? done.filter((t) => !t.scope?.sources || t.scope.sources.some((s) => names.includes(s))) : done;
    const key = its.map((t) => t.id).join(" ");
    if (!known.has(key)) known.set(key, lastOf(tree, its));
    return known.get(key);
  };
}

const ofRow = (row: Row, asked = false) => (t: Task) => (!asked || !!t.asked) && houseWork(t) === "house" && housesOfTask(t).some((h) => h === row.id || h === row.key);

/** Whether the sources of a house's list were gone through once: a task of its history done (a material taken over is none). */
export const sourcesGoneThrough = (tree: Tree, row: Row): boolean => !!lastSession(tree, ofRow(row));

/** The sources of a house's list (what a task of its history may go through), each as it stands. */
export function houseSourceStates(tree: Tree, row: Row): HouseSourceState[] {
  const place = row.place.id ? tree.get<Place>(row.place.id) : undefined;
  const h = row.id ? tree.get<House>(row.id) : undefined;
  const town = place ? townRecord(tree, place.id) : undefined;
  const lists = regionLists(tree);
  const items = new Map<string, { s: HouseSourceState; added?: string; at?: string; research: boolean; marks?: string[]; names: string[]; ofHouse?: true; wasHand?: true; url?: string }>();
  for (const part of TAKEN)
    for (const g of sourcesFor(place, part, undefined, tree))
      for (const x of g.items) {
        const ref = sourceRefOf(g, x);
        const there = items.get(ref);
        if (there) {
          if (there.s.part === "house") there.ofHouse = true;
          continue;
        }
        const own = g.own?.sources.find((s) => s.id === x.id);
        items.set(ref, {
          s: { ref, part, ...(g.region ? { region: g.region } : {}), what: x.what, ...(x.where ? { where: x.where } : {}), ...(x.kind ? { kind: x.kind } : {}), by: x.by, way: x.way!, state: "unknown" },
          ...(x.wasHand ? { wasHand: true as const } : {}),
          ...(x.url ? { url: x.url } : {}),
          ...(own?.added ? { added: own.added } : x.added ? { at: x.added } : own?.at ? { at: own.at } : {}),
          research: own?.origin === "research",
          ...(x.marks ? { marks: x.marks } : {}),
          names: [ref, ...(own?.ids ?? []), ...(own ? [] : shippedNames(lists, x.id))],
        });
      }
  const passed = [...(h?.passed ?? []).map((p) => ({ p, town: false })), ...(town?.passed ?? []).map((p) => ({ p, town: true }))];
  const named = (ref: string) => [...items.values()].filter((i) => i.names.includes(ref)).length;
  const lastHouse = lastWith(tree, doneTasks(tree, ofRow(row)));
  // a skeleton done with no task of it left: by its day
  const skeleton = (place ? lastSession(tree, (t) => t.origin === townOrigin(place.id)) : undefined) ?? (town?.done ? { from: `${town.done.slice(0, 10)}T23:59:59.999Z`, to: town.done } : undefined);
  const lastAsked = lastWith(tree, doneTasks(tree, ofRow(row, true)));
  const said = [h, town].map((r) => sourceSaid(r));
  const inOrder = PARTS.flatMap((part) => [...items.values()].filter((i) => i.s.part === part));
  return inOrder.map((i) => {
    // what a line of its own says of it, and the last line that only names it among what was gone through
    let own: { state: Said; p: House["passed"][number]; n: number } | undefined;
    let listed: { p: House["passed"][number]; n: number } | undefined;
    const take = (state: Said, p: House["passed"][number], n: number) => {
      if (!own || RANK[own.state] <= RANK[state]) own = { state, p, n };
    };
    for (const [n, { p, town: ofTown }] of passed.entries()) {
      if (ofTown && i.ofHouse) continue;
      const of = p.of?.find((r) => i.names.includes(r));
      // a number two lists of one region gave to two sources: which one was meant is not known
      if (of && named(of) === 1 && p.checklist && !p.unavailable) listed = { p, n };
      else if (of) take(named(of) > 1 ? "unknown" : p.unavailable ? "unavailable" : p.range?.extent === "part" ? "part" : p.range ? "read" : "unknown", p, n);
      else if (p.left?.some((r) => i.names.includes(r) && named(r) === 1)) take("left", p, n);
      // written before the sources had names: by its address alone
      else if (!p.of && p.url && i.s.where && sameUrl(p.url) === sameUrl(i.s.where)) take(p.range?.extent === "part" ? "part" : p.range ? "read" : "unknown", p, n);
    }
    const best = listed && (!own || own.state === "unknown" || (own.state !== "read" && laterTask(listed, own))) ? { state: "read" as const, p: listed.p } : own;
    if (best) {
      const { state, p } = best;
      return { ...i.s, state, ...(p.range?.years ? { years: p.range.years } : {}), ...(p.range?.pages ? { pages: p.range.pages } : {}), ...(p.at ? { at: p.at } : {}) };
    }
    if (i.marks && said.some((t) => i.marks!.some((m) => t.includes(words(m))))) return i.s;
    const last = i.s.part === "town" ? later(skeleton, lastAsked(i.names)) : lastHouse(i.names);
    return { ...i.s, state: !last || since(i, last) ? "new" : leftToPerson(i, last, [h, town]) ? "left" : "unknown" };
  });
}

/**
 * Whether the last look left a source to the person, none of its lines naming it: by hand then, the agent's now (its
 * site decides, or the person opened it since — spec 211 K4.4). One of a special house only where its step by hand is
 * written: any other house has nothing to do with it.
 */
function leftToPerson(i: { s: HouseSourceState; wasHand?: true; url?: string }, last: Look, recs: (House | undefined)[]): boolean {
  if (i.s.by === "hand" || !(i.wasHand || (i.s.way.since && i.s.way.since > last.from))) return false;
  if (i.s.part !== "special") return true;
  const host = (url: string | undefined) => hostOfUrl(url ?? "")?.replace(/^www\./, "");
  const its = host(i.url ?? plainAddress(i.s.where));
  return !!its && recs.some((r) => r?.manual.some((m) => host(m.url) === its));
}

/**
 * Whether the line that names a source among what was gone through is of a later task than what a line of its own says: at
 * the end of the same task it names them all, the one that did not open too — what was said of that one alone holds.
 */
const laterTask = (listed: { p: House["passed"][number]; n: number }, own: { p: House["passed"][number]; n: number }): boolean =>
  !!listed.p.task && !!own.p.task && listed.p.task !== own.p.task && listed.n > own.n;

const later = <T extends { from: string }>(a: T | undefined, b: T | undefined): T | undefined => (a && b ? (a.from > b.from ? a : b) : (a ?? b));

/** The names a shipped source was written under in a region's list since joined to another. */
const shippedNames = (lists: RegionList[], id: string): string[] => lists.flatMap((l) => l.sources.flatMap((s) => (s.of === id ? (s.ids ?? []) : [])));

/** Whether a source surely came after the last look: by its time; by its day alone only after the day the look ended. */
function since(i: { added?: string; at?: string; research: boolean }, last: { from: string; to: string }): boolean {
  // one the research itself wrote during the look was in its hands
  if (i.added) return i.added > (i.research ? last.to : last.from);
  return !!i.at && i.at > last.to.slice(0, 10);
}

/**
 * Whether a task of the agent goes through a source of itself: not one by hand, nor one of a special house only — unless
 * it was begun with there, or left to the person.
 */
const ofAgent = (s: HouseSourceState): boolean => s.by !== "hand" && (s.part !== "special" || UNFINISHED.includes(s.state));

/**
 * The sources of a house its task may take of itself, by how they stand: those of the agent, but a municipality's with no
 * skeleton yet not — they are gone through by the skeleton's own task, made with the house's.
 */
export function takenOf(tree: Tree, row: Row, states: HouseSourceState[] = houseSourceStates(tree, row)): HouseSourceState[] {
  const skeleton = !!row.place.id && !!townRecord(tree, row.place.id)?.done;
  return states.filter((s) => ofAgent(s) && (s.part !== "town" || skeleton));
}

/** Left of a house: what came onto the list since its research, and what was left, read in part or did not open. */
export const isUnpassed = (s: Pick<HouseSourceState, "state">): boolean => s.state === "new" || UNFINISHED.includes(s.state);
const UNFINISHED: SourceState[] = ["part", "unavailable", "left"];

/** What a session of a house takes before its first source, as a part of all of it (how the rest is shared out: each source the same). */
export const SCOPE_BASE = 1 / 3;

/** How much of a whole session of these houses a task of this scope takes (none: all of it): shared out, never measured. */
export function scopeShare(tree: Tree, rows: Row[], scope: HouseScope | undefined): number {
  if (!scope || scope.kind === "all") return 1;
  // those of a special house too: the person may choose one, and what the app adds up of all of them is the whole
  const n = once(rows.flatMap((r) => houseSourceStates(tree, r))).filter((s) => s.by !== "hand").length;
  return n ? SCOPE_BASE + (1 - SCOPE_BASE) * ((scope.sources?.length ?? 0) / n) : 1;
}

/** The sources every one of which a task of this scope says how it went (its houses' lists as they are now). */
export function scopeSources(tree: Tree, rows: Row[], scope: HouseScope): HouseSourceState[] {
  const all = once(rows.flatMap((r) => houseSourceStates(tree, r)));
  if (scope.kind === "all") return all.filter(ofAgent);
  const names = new Set(scope.sources ?? []);
  const lists = regionLists(tree);
  return all.filter((s) => names.has(s.ref) || lists.some((l) => l.sources.some((x) => `${l.key}:${x.id}` === s.ref && x.ids?.some((i) => names.has(i)))));
}

const once = (all: HouseSourceState[]): HouseSourceState[] => all.filter((s, i) => all.findIndex((x) => x.ref === s.ref) === i);

function onList(all: { ref: string }[], ref: string): { ref: string }[] {
  const is = all.filter((s) => s.ref === ref);
  return is.length ? is : all.filter((s) => s.ref.endsWith(`:${ref}`));
}

/** A source named by the person or an agent, as its list names it: its own ID (s3) where one list has it. */
export function sourceRef(all: { ref: string }[], said: string, where: string): string {
  const ref = said.normalize("NFC").trim();
  const own = onList(all, ref);
  if (own.length !== 1)
    throw new UsageError(own.length ? `${ref} is on more lists: ${own.map((s) => s.ref).join(", ")}` : `no source ${ref} on the list of ${where}`, { code: "house.sources.unknown", hint: `strom house sources ${where} (their IDs in brackets)`, ...(own.length ? {} : { details: { sources: [said] } }) });
  return own[0]!.ref;
}

/**
 * The scope of a task of the history of houses asked for together (spec 210 K5.4, K5.5). Nothing said: a house not
 * researched yet — all of it, the house and its people; one researched — what came onto the list since and what was
 * left, read in part or did not open, both at once, else nothing. Everything again is only ever the person's own choice.
 */
export function planScope(tree: Tree, rows: Row[], ask: HouseScopeAsk = {}): HouseScopePlan {
  const first = rows.some((r) => !sourcesGoneThrough(tree, r));
  const people = ask.people ?? first;
  const whole = (): HouseScopePlan => (first && people ? {} : { scope: { kind: "all", ...(people ? { people } : {}) } });
  if (ask.sources?.length) {
    const all = once(rows.flatMap((r) => houseSourceStates(tree, r)));
    const where = rows[0]!.id ?? rows[0]!.key;
    // each one that is not on the list, never the first alone (the Strom app takes them all off)
    const gone = ask.sources.filter((s) => !onList(all, s.normalize("NFC").trim()).length);
    if (gone.length > 1) throw new UsageError(`no sources ${gone.join(", ")} on the list of ${where}`, { code: "house.sources.unknown", hint: `strom house sources ${where} (their IDs in brackets)`, details: { sources: gone } });
    const refs = [...new Set(ask.sources.map((s) => sourceRef(all, s, where)))];
    const hand = refs.filter((r) => all.find((s) => s.ref === r)!.by === "hand");
    if (hand.length) throw new UsageError(`by hand only, the person's own: ${hand.join(", ")} — the agent goes through none of them`, { code: "house.sources.hand", hint: `strom house sources ${where}`, details: { sources: hand } });
    return { scope: { kind: "chosen", sources: refs, ...(people ? { people } : {}) } };
  }
  if (ask.kind === "all" || first) return whole();
  const all = rows.flatMap((r) => takenOf(tree, r));
  const refs = (...states: SourceState[]) => [...new Set(all.filter((s) => states.includes(s.state)).map((s) => s.ref))];
  const scope = (kind: "new" | "rest" | "chosen", sources: string[]): HouseScopePlan => ({ scope: { kind, sources, ...(people ? { people } : {}) } });
  const fresh = refs("new");
  if ((ask.kind ?? "unpassed") === "unpassed" && fresh.length) {
    const both = refs("new", ...UNFINISHED);
    return scope(both.length > fresh.length ? "chosen" : "new", both);
  }
  if (fresh.length && ask.kind !== "rest") return scope("new", fresh);
  const rest = ask.kind === "new" ? [] : refs(...UNFINISHED);
  if (rest.length) return scope("rest", rest);
  return { none: ask.kind === "new" ? "new" : "complete", unknown: refs("unknown").length };
}
