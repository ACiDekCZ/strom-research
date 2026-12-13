// Suggestions of new lines (spec 183): where a line would make sense now, worked out by rules from the tree as it is —
// no agent, nothing written but the person's closing of a suggestion. Two kinds:
//   ends   (S-A-P…) — the open ends of the ancestors of the main person and their partners (up to MAX_GEN generations):
//          ancestors with no birth family of two parents whom no active line reaches and no branch the person chose
//          not to research (never). Grouped by the part of the pedigree no line covers: the suggestion's person is the
//          one nearest the root on the way to the end whom no active line reaches, nor any of their ancestors (no line at
//          all: the root itself; a line of the father: the mother). Suggested only with two ends at least, or two tasks
//          a line of its ancestors would get at once (core/frontier.ts for an imagined line, nothing written).
//   branch (S-B-P…) — a branch off the lines that grows (core/offline.ts grows, the item W-B-P… of What waits): the
//          same proposal, one rule on both places.
// One suggestion where both point to the same person and direction (the branch). Ordered by family steps from the main
// person, then the size of the gap, then the ID; at most SUGGEST_PER_TYPE of a type and SUGGEST_MAX in all.
// Closed by the person: an end in <tree>/quality/suggest.json (a sealed operation of the tree like quality/offline.json:
// guard, history, strom history back), a branch as the answer keep in quality/offline.json. A closed one comes back
// once on its own, no sooner than queue.suggestAgainDays days after, and only when it really changed (twice the ends,
// a higher generation of them; a branch twice the tasks or the people) — with `back`. queue.suggestLines no turns both off.

import crypto from "node:crypto";
import path from "node:path";
import type { Person, Research } from "./model.ts";
import type { Tree } from "./tree.ts";
import type { Settings } from "./config.ts";
import { mainPerson } from "./kin.ts";
import { frontier, linePeople } from "./frontier.ts";
import { displayName, familiesAsChild, familiesAsPartner, isBirthFamily, parentsOf } from "./people.ts";
import { answerBranch, daysSince, neverPeople, offLineView, readOffline, writeOffline, type BranchView } from "./offline.ts";
import { personNow } from "./quality.ts";
import { readJsonIfExists, stringifyCanonical } from "./json.ts";
import { ui } from "../cli/ui.ts";

export const SUGGEST_FILE = "quality/suggest.json";
/** How far up the open ends are looked for (the root = 1, its parents = 2). */
export const SUGGEST_MAX_GEN = 10;
export const SUGGEST_PER_TYPE = 3;
export const SUGGEST_MAX = 5;
/** The ends a suggestion names (people). */
export const SUGGEST_PEOPLE = 5;

export type SuggestType = "ends" | "branch";

export interface SuggestItem {
  id: string;
  type: SuggestType;
  person: string;
  direction: "ancestors" | "descendants";
  name: string;
  /** ends: the ends and their generations from the main person; branch: its tasks, people and the line it hangs on. */
  why: { ends: number; gens: [number, number] } | { tasks: number; persons: number; nearest?: string };
  people?: string[];
  estimate?: { tasks: number };
  branch?: string;
  waiting?: string;
  back?: { at: string; by: "ends" | "gen" | "tasks" | "persons"; was: number; now: number };
}

export interface SuggestNow {
  at: string;
  head: string;
  rev: string;
  items: SuggestItem[];
  closed: number;
  againDays: number;
}

export interface ClosedSuggestion {
  id: string;
  type: SuggestType;
  person: string;
  direction: "ancestors" | "descendants";
  name: string;
  at: string;
  why: { ends: number; gens: [number, number] } | { tasks: number; persons: number };
}

/** An end of the ancestors closed by the person: when, and how big it was then. */
interface ClosedEnds {
  at: string;
  ends: number;
  gens: [number, number];
  maxGen: number;
  tasks: number;
}

interface SuggestFile {
  closed: Record<string, ClosedEnds>;
}

const PERSON_ID = /^P\d{1,9}$/u;
const idNumber = (id: string) => Number(id.replace(/^\D+/u, "")) || 0;
const byId = (a: string, b: string) => idNumber(a) - idNumber(b) || a.localeCompare(b);

/** A suggestion's key as the research writes it (s-a-p12 → S-A-P0012); undefined when it is none. */
export function suggestKey(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const m = /^S-([AB])-(P\d{1,9})$/iu.exec(raw.trim());
  if (!m) return undefined;
  const id = m[2]!.toUpperCase();
  return `S-${m[1]!.toUpperCase()}-${id.length < 5 ? `P${id.slice(1).padStart(4, "0")}` : id}`;
}

/** The ends closed by the person (keys of people merged since: the one that stayed; the newest closing wins). */
export function readSuggest(tree: Tree): SuggestFile {
  let raw: Partial<SuggestFile> | undefined;
  try {
    raw = readJsonIfExists<Partial<SuggestFile>>(path.join(tree.root, ...SUGGEST_FILE.split("/")));
  } catch {
    raw = undefined;
  }
  const out: SuggestFile = { closed: {} };
  for (const [k, v] of Object.entries(raw?.closed ?? {})) {
    const key = suggestKey(k);
    if (!key || !key.startsWith("S-A-") || !v || typeof v !== "object") continue;
    const p = PERSON_ID.test(key.slice(4)) ? personNow(tree, key.slice(4)) : undefined;
    if (!p) continue;
    const id = `S-A-${p}`;
    const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
    const gens = Array.isArray(v.gens) && v.gens.length === 2 ? ([num(v.gens[0]), num(v.gens[1])] as [number, number]) : ([0, 0] as [number, number]);
    const entry: ClosedEnds = { at: String(v.at ?? ""), ends: num(v.ends), gens, maxGen: num(v.maxGen) || gens[1], tasks: num(v.tasks) };
    if (!out.closed[id] || entry.at > out.closed[id]!.at) out.closed[id] = entry;
  }
  return out;
}

function writeSuggest(tree: Tree, next: SuggestFile, op: { op: string; targets: string[]; summary: string }): void {
  const closed = Object.fromEntries(Object.keys(next.closed).sort((a, b) => byId(a.slice(4), b.slice(4))).map((k) => [k, next.closed[k]!]));
  tree.withTreeLock(() => tree.putFile(SUGGEST_FILE, stringifyCanonical({ closed }), { ...op, summary: op.summary.normalize("NFC") }));
}

/** The default name of a line of a person (as strom research new gives it without --name). */
function lineName(tree: Tree, person: string, direction: "ancestors" | "descendants"): string {
  const p = tree.get<Person>(person);
  return ui(tree.lang, direction === "ancestors" ? "ui.research.title.ancestors" : "ui.research.title.descendants", { name: p ? displayName(p) : person });
}

const alive = (tree: Tree, id: string) => {
  const p = tree.get<Person>(id);
  return p?.type === "person" && !p.retracted;
};

/** Family steps from a person to everyone reachable (parents, children, partners). */
function familySteps(tree: Tree, from: string | undefined): Map<string, number> {
  const out = new Map<string, number>();
  if (!from) return out;
  out.set(from, 0);
  let at = [from];
  for (let step = 1; at.length; step++) {
    const next: string[] = [];
    const reach = (id: string) => {
      if (out.has(id) || !alive(tree, id)) return;
      out.set(id, step);
      next.push(id);
    };
    for (const id of at) {
      for (const f of familiesAsChild(tree, id)) for (const p of f.partners) reach(p);
      for (const f of familiesAsPartner(tree, id)) {
        for (const p of f.partners) reach(p);
        for (const c of f.children) reach(c.person);
      }
    }
    at = next;
  }
  return out;
}

/** An open end of the ancestors as found now (the closing ignored). */
interface EndsGroup {
  person: string;
  ends: string[];
  gens: [number, number];
  estimate: number;
}

/** The people of the active lines (paused and done lines cover nobody). */
function coveredPeople(tree: Tree): Set<string> {
  const out = new Set<string>();
  for (const r of tree.list<Research>("research")) if (r.state === "active" && !r.retracted) for (const p of linePeople(tree, r).keys()) out.add(p);
  return out;
}

/** The open ends of the ancestors of the main person and their partners, grouped by the part of the pedigree no line covers. */
function endsGroups(tree: Tree): EndsGroup[] {
  const main = mainPerson(tree);
  if (!main || !alive(tree, main)) return [];
  const roots = [main, ...familiesAsPartner(tree, main).flatMap((f) => f.partners)].filter((p, i, all) => all.indexOf(p) === i && alive(tree, p));
  const covered = coveredPeople(tree);
  const never = neverPeople(tree).people;
  // reached by a line: the person, or one of their ancestors (memoized; a loop of the records counts as reached)
  const reached = new Map<string, boolean>();
  const isReached = (id: string, depth = 0): boolean => {
    const known = reached.get(id);
    if (known !== undefined) return known;
    reached.set(id, true);
    const r = covered.has(id) || (depth < 60 && parentsOf(tree, id).some((p) => isReached(p.id, depth + 1)));
    reached.set(id, r);
    return r;
  };
  const twoParents = (id: string) => familiesAsChild(tree, id).some((f) => isBirthFamily(f, id) && f.partners.length === 2);
  const groups = new Map<string, { ends: Map<string, number> }>();
  const taken = new Set<string>();
  for (const root of roots) {
    // the ancestors to MAX_GEN by the shortest way: each with the child it is reached through
    const gen = new Map<string, number>([[root, 1]]);
    const child = new Map<string, string>();
    let at = [root];
    for (let g = 2; g <= SUGGEST_MAX_GEN && at.length; g++) {
      const next: string[] = [];
      for (const id of at)
        for (const p of parentsOf(tree, id))
          if (!gen.has(p.id)) {
            gen.set(p.id, g);
            child.set(p.id, id);
            next.push(p.id);
          }
      at = next;
    }
    for (const [id, g] of gen) {
      if (taken.has(id) || covered.has(id) || never.has(id) || twoParents(id)) continue;
      taken.add(id);
      // up from the end towards the root while nobody of a line is reached: the last such is the suggestion's person
      let head = id;
      for (let x = child.get(id); x !== undefined && !isReached(x); x = child.get(x)) head = x;
      const group = groups.get(head) ?? { ends: new Map<string, number>() };
      group.ends.set(id, g);
      groups.set(head, group);
    }
  }
  const out: EndsGroup[] = [];
  for (const [person, { ends }] of groups) {
    const gs = [...ends.values()];
    const sorted = [...ends.keys()].sort((a, b) => ends.get(a)! - ends.get(b)! || byId(a, b));
    out.push({ person, ends: sorted, gens: [Math.min(...gs), Math.max(...gs)], estimate: estimateTasks(tree, person) });
  }
  return out.filter((g) => g.ends.length >= 2 || g.estimate >= 2);
}

/** The tasks a line of the ancestors of a person would get at once (frontier for an imagined line; nothing written). */
function estimateTasks(tree: Tree, person: string): number {
  const at = new Date().toISOString();
  const imagined: Research = { id: "G0000", type: "research", name: "", focus: person, direction: "ancestors", state: "active", priority: 0, notes: [], created: at, updated: at };
  return frontier(tree, imagined).filter((i) => i.proposal).length;
}

interface Worked {
  items: SuggestItem[];
  closed: ClosedSuggestion[];
  branches: Map<string, BranchView>;
}

/** Everything worked out once: the suggestions now, the closed ones still valid. */
function work(tree: Tree, settings: Settings): Worked {
  const s = settings.suggestLines(tree.config);
  const file = readSuggest(tree);
  const main = mainPerson(tree);
  const steps = familySteps(tree, main);
  const near = (p: string) => steps.get(p) ?? Number.MAX_SAFE_INTEGER;
  const ends: SuggestItem[] = [];
  const closed: ClosedSuggestion[] = [];
  for (const g of endsGroups(tree)) {
    const id = `S-A-${g.person}`;
    const item: SuggestItem = {
      id,
      type: "ends",
      person: g.person,
      direction: "ancestors",
      name: lineName(tree, g.person, "ancestors"),
      why: { ends: g.ends.length, gens: g.gens },
      people: g.ends.slice(0, SUGGEST_PEOPLE),
      estimate: { tasks: g.estimate },
    };
    const c = file.closed[id];
    if (c) {
      const later = daysSince(c.at) >= s.againDays;
      const more = g.ends.length >= 2 * Math.max(1, c.ends);
      const higher = g.gens[1] > c.maxGen;
      if (later && (more || higher)) item.back = { at: c.at, ...(more ? { by: "ends" as const, was: c.ends, now: g.ends.length } : { by: "gen" as const, was: c.maxGen, now: g.gens[1] }) };
      else {
        closed.push({ id, type: "ends", person: g.person, direction: "ancestors", name: item.name, at: c.at, why: { ends: c.ends, gens: c.gens } });
        continue;
      }
    }
    ends.push(item);
  }
  const view = s.on ? offLineView(tree, settings) : undefined;
  const offline = readOffline(tree);
  const branches = new Map<string, BranchView>();
  const grown: SuggestItem[] = [];
  // the people of the branches suggested or closed as a line of their ancestors: their ends are that suggestion
  const both = new Set<string>();
  for (const b of view?.branches ?? []) {
    branches.set(b.person, b);
    const direction = b.via.rel === "partner" ? "ancestors" : "descendants";
    const id = `S-B-${b.person}`;
    const a = offline.answers[b.person];
    if ((b.kept || b.grows) && direction === "ancestors") both.add(b.person);
    if (b.kept && a) {
      closed.push({ id, type: "branch", person: b.person, direction, name: lineName(tree, b.person, direction), at: a.at, why: { tasks: a.tasks, persons: a.persons } });
      continue;
    }
    if (!b.grows) continue;
    const tasks = b.tasks.length;
    const persons = b.persons.length;
    grown.push({
      id,
      type: "branch",
      person: b.person,
      direction,
      name: lineName(tree, b.person, direction),
      branch: b.id,
      waiting: `W-${b.id}`,
      why: { tasks, persons, ...(b.nearest ? { nearest: b.nearest } : {}) },
      ...(a?.do === "keep" ? { back: tasks >= 2 * a.tasks ? { at: a.at, by: "tasks" as const, was: a.tasks, now: tasks } : { at: a.at, by: "persons" as const, was: a.persons, now: persons } } : {}),
    });
  }
  // one suggestion where a branch and the ends lead to the same person and direction: the branch (also a closed one)
  const size = (i: SuggestItem) => ("ends" in i.why ? i.why.ends : i.why.tasks);
  const order = (a: SuggestItem, b: SuggestItem) => near(a.person) - near(b.person) || size(b) - size(a) || byId(a.person, b.person) || a.id.localeCompare(b.id);
  const endsNow = ends.filter((e) => !both.has(e.person)).sort(order);
  grown.sort(order);
  const items = [...endsNow.slice(0, SUGGEST_PER_TYPE), ...grown.slice(0, SUGGEST_PER_TYPE)].sort(order).slice(0, SUGGEST_MAX);
  const closedNow = closed.filter((c) => c.type === "branch" || !both.has(c.person));
  closedNow.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : byId(a.person, b.person)));
  return { items, closed: closedNow, branches };
}

/** The suggestions of new lines now (the bridge's /status.suggest, strom research suggest). */
export function suggestNow(tree: Tree, settings: Settings, head = ""): SuggestNow {
  const w = work(tree, settings);
  const rev = crypto.createHash("sha1").update(JSON.stringify(w.items)).digest("hex").slice(0, 12);
  return { at: new Date().toISOString(), head, rev, items: w.items, closed: w.closed.length, againDays: settings.suggestLines(tree.config).againDays };
}

/** The suggestions the person closed that would be valid now, the newest first (GET /directions/suggest?closed=1). */
export function closedSuggestions(tree: Tree, settings: Settings): ClosedSuggestion[] {
  return work(tree, settings).closed;
}

export class SuggestNone extends Error {
  constructor(key: string, what: "close" | "reopen") {
    super(what === "close" ? `${key} is not suggested now` : `${key} is not closed (or not valid now)`);
  }
}

/**
 * Closes a suggestion that is suggested now (ends: its numbers into quality/suggest.json; branch: the answer keep to
 * its line proposed) or opens a closed one again (the closing forgotten). Throws SuggestNone when there is none such.
 */
export function closeSuggestion(tree: Tree, settings: Settings, raw: string, what: "close" | "reopen"): string {
  const key = suggestKey(raw);
  if (!key) throw new SuggestNone(String(raw), what);
  const person = personNow(tree, key.slice(4));
  const id = `${key.slice(0, 4)}${person}`;
  tree.withTreeLock(() => {
    const w = work(tree, settings);
    if (what === "close") {
      const item = w.items.find((i) => i.id === id);
      if (!item) throw new SuggestNone(id, what);
      if (item.type === "branch") {
        answerBranch(tree, w.branches.get(person)!, "keep");
        return;
      }
      const why = item.why as { ends: number; gens: [number, number] };
      const file = readSuggest(tree);
      file.closed[id] = { at: new Date().toISOString(), ends: why.ends, gens: why.gens, maxGen: why.gens[1], tasks: item.estimate?.tasks ?? 0 };
      writeSuggest(tree, file, { op: "suggest.close", targets: [person], summary: `${id} closed: ${why.ends} end(s), generations ${why.gens[0]}-${why.gens[1]}` });
      return;
    }
    const closedNow = w.closed.some((c) => c.id === id) || w.items.some((i) => i.id === id && i.back);
    if (!closedNow) throw new SuggestNone(id, what);
    if (id.startsWith("S-B-")) {
      const offline = readOffline(tree);
      if (offline.answers[person]?.do !== "keep") throw new SuggestNone(id, what);
      delete offline.answers[person];
      writeOffline(tree, offline, { op: "suggest.reopen", targets: [person], summary: `${id} opened again (B-${person} answer keep taken back)` });
      return;
    }
    const file = readSuggest(tree);
    delete file.closed[id];
    writeSuggest(tree, file, { op: "suggest.reopen", targets: [person], summary: `${id} opened again` });
  });
  return id;
}
