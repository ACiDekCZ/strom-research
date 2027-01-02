// The edge of the tree: the people above whom it does not go on — no parents, one of them, or parents no record
// proves — and what the research knows there. Why it ends (what the records say so far: the known books of the
// birth, the years searched in vain, the records that begin later or are lost), what comes next (the work on it and
// where it stands in the queue, or that the user decides), and the hypotheses that would join a family nothing
// links to the tree yet. Read only, computed from the research: what the Strom app shows on the card where the
// tree ends (_STROM_EDGE, _STROM_ISLAND) and what `strom edge` says.

import type { Conflict, Family, Hypothesis, Person, RecordSet, Research, Search, Session, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { now } from "./tree.ts";
import { aboutPeople, effectiveDirection, hypothesisPeople, joiningVariants, namesId, scopes, type Scope } from "./directions.ts";
import { birthEstimate, birthRecordProven, birthWindow, frontier, FRONTIER_LEVELS, RECORD_KINDS, recordsetsCovering, type FrontierItem } from "./frontier.ts";
import { kinship, offTree } from "./kin.ts";
import { familiesAsChild, familiesAsPartner, parentsOf, primaryName } from "./people.ts";
import { livingBorn } from "./review.ts";
import { effectiveState, runOrder } from "./queue.ts";
import { subjectPeople } from "./records.ts";
import { foldText } from "./text.ts";
import { parseYears } from "./years.ts";
import { weakScans } from "./mediaindex.ts";
import { costPartial, sessionCost } from "./session.ts";
import { idOrder } from "./idorder.ts";

/** What is missing above the person: both parents, one of them, or a record that proves the parents recorded. */
export const EDGE_MISSING = ["parents", "father", "mother", "proof"] as const;
/**
 * Whether the research reaches them: a direction of it does (in), would but stops at its limit (limit), is paused
 * or ended (paused, done); none does — they are most likely alive (living), family of the tree no direction goes
 * through (outside), or a family nothing links to the tree yet (off-tree).
 */
export const EDGE_SCOPES = ["in", "limit", "paused", "done", "living", "outside", "off-tree"] as const;
/**
 * What the records say so far, from the most final: the baptism names no father (born out of wedlock); a variant of an
 * open hypothesis names the parents, nobody linked them (strom hypothesis link --child: the user decides); every year of the
 * birth is searched in vain or has no records — lost, before the known records begin, a gap in them; searched in
 * vain everywhere strom knew to look; the books left are only in the archive; searched in part; not searched yet;
 * no book of the birthplace known; the birthplace unknown; nothing to go on (no year, no place).
 */
export const EDGE_ENDS = ["unnamed", "named", "lost", "before-records", "gap", "not-found", "offline", "partly", "unsearched", "no-books", "no-place", "no-clue"] as const;
/**
 * What comes next: an agent works on it now, it waits for the user, it is in the queue, it waits out of the queue
 * (a direction paused, people off the tree, put aside), strom proposes it with the next session, everything strom
 * could propose was tried (the user decides), nothing — also where the baptism names no father and nothing is at work
 * on it or open about them (a closed end, never the user's decision).
 */
export const EDGE_NEXT = ["working", "waiting", "queued", "held", "proposed", "decide", "none"] as const;

export interface EdgeTask {
  id: string;
  level: Task["level"];
  state: Task["state"];
  what: string;
  /** Its place in the agent's queue (1: the next one). */
  position?: number;
  /** Why it waits out of the queue: its direction paused or ended, about people off the tree, put aside. */
  held?: "paused" | "done" | "off-tree" | "parked";
  /** Put aside until. */
  until?: string;
  /** What it waits for from the user, or why it was put aside. */
  on?: string;
}

export interface EdgeHypothesis {
  id: string;
  question: string;
  /**
   * It names people on the tree and off it — it would join a family nothing links to the tree: the people it names
   * on the other side (of the tree, the people off it; off it, the people of the tree it would join them to).
   */
  joins: string[];
  /** The family off the tree it would join (an edge on the tree): how many people, how many tasks about them wait for it — that of the first join. */
  island?: { people: number; held: number };
  /**
   * Each join on its own, in the order of `joins`: the variants that name the person, and (an edge on the tree) the
   * family off the tree the person belongs to. A variant may name several of them (both parents), several variants one.
   */
  each?: { person: string; variants?: string[]; island?: { people: number; held: number } }[];
  /** The variants that would make the join: their links, or their claims by ID, name the people off the tree. */
  variants?: string[];
  /** The open tasks that test it. */
  tests: string[];
}

export interface Edge {
  person: string;
  missing: (typeof EDGE_MISSING)[number];
  scope: (typeof EDGE_SCOPES)[number];
  /** The direction that reaches them (the narrowest), and their generation in it. */
  research?: string;
  generation?: number;
  end: (typeof EDGE_ENDS)[number];
  next: (typeof EDGE_NEXT)[number];
  /** When and where they were born, if only roughly: estimated from their marriage or eldest child (basis). */
  estimate?: { year?: number; place?: string; basis?: { kind: "MARR" | "child"; year: number } };
  /** The years their baptism is sought in. */
  window?: { from: number; to: number };
  /** The known birth records of the place begin (before-records). */
  recordsFrom?: number;
  /** The known books of the birth in those years; weak: the long side of their scans when they are weak (core/mediaindex.ts WEAK_SCAN_PX) — what was searched in vain on them may be there. */
  books: { id: string; title: string; years?: string; access: RecordSet["access"]; weak?: number }[];
  /** Years of the window searched in vain in every known book of them. */
  covered: { from: number; to: number }[];
  /** Years of the window no book is known for (before the records begin, a gap). */
  noRecords: { from: number; to: number }[];
  /** The work on the parents not finished yet. */
  tasks: EdgeTask[];
  /** …and finished (done, dropped). */
  tried: string[];
  hypotheses: EdgeHypothesis[];
  /** Open conflicts about their birth or parents. */
  conflicts: string[];
  /** Searches for the parents recorded. */
  searches: number;
  /** Sessions spent on the parents, what they cost (partial: some did not say), the last day of work on it. */
  sessions: number;
  cost?: number;
  costPartial?: boolean;
  last?: string;
}

/** A family nothing links to the tree: its people, the hypotheses that would join it (with the tree's people they name), tasks waiting for it. */
export interface Island {
  people: string[];
  hypotheses: { id: string; joins: string[]; variants?: string[] }[];
  held: number;
}

// read when asked, not as the module loads: core/frontier.ts comes here again through what a line serves (core/linework.ts)
const birthKinds = (): string[] => RECORD_KINDS.BIRT!;
const LIVE = new Set<Task["state"]>(["open", "doing", "waiting", "parked"]);
const FINISHED = new Set<Task["state"]>(["done", "dropped"]);
const EDGE_FACTS = new Set(["BIRT", "CHR", "BAPM", "FAMC"]);

type Years = { from: number; to: number };

function yearsOf(text: string | undefined): Years | undefined {
  const span = parseYears(text);
  return span && { from: span.from, to: span.to };
}

/** Single years as ranges ([1780, 1781, 1782, 1790] → 1780–1782, 1790). */
function ranges(years: number[]): Years[] {
  const out: Years[] = [];
  for (const y of [...years].sort((a, b) => a - b)) {
    const last = out[out.length - 1];
    if (last && y === last.to + 1) last.to = y;
    else out.push({ from: y, to: y });
  }
  return out;
}

const within = (y: number, r: Years | undefined) => !r || (y >= r.from && y <= r.to);

/** The families nothing links to the tree, person by person (none when the tree has nobody it is for). */
function islands(tree: Tree, kin: Map<string, unknown>, tasks: Task[], hypotheses: Hypothesis[]): Map<string, Island> {
  const out = new Map<string, Island>();
  if (!kin.size) return out;
  const off = offTree(tree);
  for (const p of tree.list<Person>("person")) {
    if (p.retracted || kin.has(p.id) || out.has(p.id)) continue;
    const people = new Set<string>();
    const queue = [p.id];
    while (queue.length) {
      const id = queue.shift()!;
      if (people.has(id) || kin.has(id)) continue;
      people.add(id);
      queue.push(...familiesAsPartner(tree, id).flatMap((f) => [...f.partners, ...f.children.map((c) => c.person)]), ...familiesAsChild(tree, id).flatMap((f) => f.partners));
    }
    const island: Island = {
      people: [...people],
      hypotheses: hypotheses
        .map((h) => ({ h, about: hypothesisPeople(tree, h) }))
        .filter(({ about }) => about.some((x) => people.has(x)) && about.some((x) => kin.has(x)))
        .map(({ h, about }) => {
          // the variants that would join this family: they name its people
          const variants = joiningVariants(tree, h, people);
          return { id: h.id, joins: about.filter((x) => kin.has(x)), ...(variants.length ? { variants } : {}) };
        }),
      held: tasks.filter((t) => LIVE.has(t.state) && off(t) && aboutPeople(tree, t.subject).some((x) => people.has(x))).length,
    };
    for (const id of people) out.set(id, island);
  }
  return out;
}

/**
 * Whether a variant of the hypothesis would make the person a child of parents of the tree (strom hypothesis link
 * --child): a family there, or parents there — not already (as the Strom file says it: core/gedcom export).
 */
function namesParents(tree: Tree, h: Hypothesis, person: string): boolean {
  const there = (id: string) => {
    const p = tree.get<Person>(id);
    return !!p && !p.retracted;
  };
  return h.variants.some((v) =>
    (v.links ?? []).some((l) => {
      if (l.kind !== "child" || l.person !== person) return false;
      const parents = [...new Set(l.parents ?? [])];
      // parents of no family together — none since, with the child in it
      if (!l.family)
        return (
          parents.length > 0 &&
          parents.every(there) &&
          !familiesAsChild(tree, person).some((f) => !f.retracted && f.partners.length === parents.length && parents.every((x) => f.partners.includes(x)))
        );
      const f = tree.get<Family>(l.family);
      return !!f && !f.retracted && !f.children.some((c) => c.person === person);
    }),
  );
}

/** What is missing above a person and whether the research reaches them: the first part of their edge (treeEdges). */
export interface EdgeReach {
  missing: Edge["missing"];
  scope: Edge["scope"];
  /** The direction that reaches them (the narrowest): their generation in it is `through.people.get(person)`. */
  through?: Scope;
  /** Their birth record proves their parents. */
  proven: boolean;
  est: ReturnType<typeof birthEstimate>;
  window: ReturnType<typeof birthWindow>;
}

/**
 * What is missing above a person (both parents, one of them, a record that proves them) and whether the research
 * reaches them — none when nothing is missing. The first part of every edge, cheap: a caller that needs only this of a
 * few people (the gain of what waits, core/waitgain.ts) asks it of them alone, never the whole edge of the tree.
 * `all`: the directions not taken back (scopes), `kin`: kinship — each worked out once by the caller.
 */
export function edgeReach(tree: Tree, all: Scope[], kin: Map<string, unknown>): (p: Person) => EdgeReach | undefined {
  const lang = tree.lang;
  return (p) => {
    const parents = parentsOf(tree, p.id);
    const proven = birthRecordProven(p);
    let missing: Edge["missing"];
    if (parents.length === 0) missing = "parents";
    else if (parents.length === 1) missing = parents[0]!.sex === "F" ? "father" : parents[0]!.sex === "M" ? "mother" : "parents";
    else if (!proven) missing = "proof";
    else return undefined;

    // ── whether the research reaches them ──
    const est = birthEstimate(tree, p, lang);
    const window = birthWindow(est);
    const reach = all.filter((s) => (s.people.get(p.id) ?? 0) >= 1).sort((a, b) => a.people.size - b.people.size || idOrder(a.research.id, b.research.id));
    const limited = (s: Scope) => {
      const l = s.research.limits;
      return !!((l?.generations && s.people.get(p.id)! >= l.generations) || (l?.before && est.year && est.year < l.before));
    };
    const active = reach.filter((s) => s.research.state === "active");
    const through = active.find((s) => !limited(s)) ?? active[0] ?? reach.find((s) => s.research.state === "paused") ?? reach[0];
    const scope: Edge["scope"] = active.some((s) => !limited(s))
      ? "in"
      : active.length
        ? "limit"
        : through
          ? (through.research.state as "paused" | "done")
          : livingBorn(tree, p) !== undefined
            ? "living"
            : kin.size && !kin.has(p.id)
              ? "off-tree"
              : "outside";
    return { missing, scope, ...(through ? { through } : {}), proven, est, window };
  };
}

function push<K, V>(to: Map<K, V[]>, key: K, value: V): void {
  const had = to.get(key);
  if (had) had.push(value);
  else to.set(key, [value]);
}

/**
 * Every edge of the tree with something the research knows of it, and the families nothing links to the tree.
 * `named`: an edge whose parents a variant names (the end named) — off for a Strom app that does not know it yet.
 */
export function treeEdges(tree: Tree, opts: { named?: boolean } = {}): { edges: Map<string, Edge>; islands: Map<string, Island> } {
  const named = opts.named ?? true;
  const today = now().slice(0, 10);
  const kin = kinship(tree);
  const all = scopes(tree).filter((s) => !s.research.retracted);
  const tasks = tree.list<Task>("task").filter((t) => !t.retracted);
  const hypotheses = tree.list<Hypothesis>("hypothesis").filter((h) => !h.retracted && h.state === "open");
  const conflicts = tree.list<Conflict>("conflict").filter((c) => !c.retracted && c.state === "open");
  const searches = tree.list<Search>("search").filter((q) => !q.retracted);
  const sessions = tree.list<Session>("session");
  const researches = new Map(tree.list<Research>("research").map((r) => [r.id, r]));
  const ranked = runOrder(tree, tasks).map((r) => r.task.id);
  const position = new Map(ranked.map((id, i) => [id, i + 1]));
  const off = offTree(tree);
  const isles = islands(tree, kin, tasks, hypotheses);
  const frontiers = new Map<string, Map<string, FrontierItem>>();
  const frontierOf = (r: Research) => {
    if (!frontiers.has(r.id)) frontiers.set(r.id, new Map(frontier(tree, r).map((i) => [i.person.id, i])));
    return frontiers.get(r.id)!;
  };
  // what is about each person, found once: every person beside every task, search, session and conflict took seconds of a
  // long research after each of its commits (1225) — each list in the order of its records, as a filter gives them
  const hypsOf = new Map<string, { h: Hypothesis; about: string[] }[]>();
  for (const h of hypotheses) {
    const about = hypothesisPeople(tree, h);
    for (const id of new Set(about)) push(hypsOf, id, { h, about });
  }
  const tasksOf = new Map<string, number[]>();
  tasks.forEach((t, i) => new Set(t.subject).forEach((id) => push(tasksOf, id, i)));
  const searchesOfTask = new Map<string, number[]>();
  const searchesOfSurname = new Map<string, number[]>();
  searches.forEach((q, i) => {
    if (q.task) push(searchesOfTask, q.task, i);
    else for (const name of new Set((q.scope.surnames ?? []).map((x) => foldText(x)))) push(searchesOfSurname, name, i);
  });
  const sessionsOf = new Map<string, number[]>();
  sessions.forEach((x, i) => {
    if (x.task) push(sessionsOf, x.task, i);
  });
  const conflictsOf = new Map<string, string[]>();
  for (const c of conflicts) if (!c.fact || EDGE_FACTS.has(c.fact)) for (const id of new Set(subjectPeople(tree, c.subject))) push(conflictsOf, id, c.id);
  const inOrder = <T>(of: readonly T[], at: Iterable<number>): T[] => [...new Set(at)].sort((a, b) => a - b).map((i) => of[i]!);
  // the tasks at work about each hypothesis, or whose words name it
  const testsOf = new Map<string, string[]>();
  const testsAbout = (id: string): string[] => {
    let had = testsOf.get(id);
    if (!had) testsOf.set(id, (had = tasks.filter((t) => LIVE.has(t.state) && (t.subject.includes(id) || namesId(t.what, id))).map((t) => t.id)));
    return had;
  };

  const edges = new Map<string, Edge>();
  const reachOf = edgeReach(tree, all, kin);
  for (const p of tree.list<Person>("person")) {
    if (p.retracted) continue;
    const reached = reachOf(p);
    if (!reached) continue;
    const { missing, proven, est, window, through, scope } = reached;

    // ── the books of the birth, and the work on the parents ──
    const placeBooks = est.place ? recordsetsCovering(tree, est.place, undefined, birthKinds()).filter((b) => !b.retracted) : [];
    const books = placeBooks.filter((b) => !window || !b.years || (() => {
      const y = yearsOf(b.years);
      return !y || (y.from <= window.to && y.to >= window.from);
    })());
    const bookIds = new Set(books.map((b) => b.id));
    const hyps = hypsOf.get(p.id) ?? [];
    const onParents = (t: Task) => FRONTIER_LEVELS.has(t.level) || ((t.level === "verify" || t.level === "enrich") && t.where.some((w) => bookIds.has(w)));
    const mine = inOrder(tasks, [...(tasksOf.get(p.id) ?? []).filter((i) => onParents(tasks[i]!)), ...hyps.flatMap(({ h }) => tasksOf.get(h.id) ?? [])]);
    const mineIds = new Set(mine.map((t) => t.id));
    const surname = foldText(primaryName(p).surname);
    const sought = inOrder(searches, [
      ...mine.flatMap((t) => searchesOfTask.get(t.id) ?? []),
      ...(surname ? (searchesOfSurname.get(surname) ?? []).filter((i) => searches[i]!.recordsets.some((b) => bookIds.has(b))) : []),
    ]);

    const edgeTasks: EdgeTask[] = mine
      .filter((t) => LIVE.has(effectiveState(t, today)))
      .map((t) => {
        const state = effectiveState(t, today);
        const at = position.get(t.id);
        const dir = effectiveDirection(tree, t, all);
        const dirState = dir ? researches.get(dir)?.state : undefined;
        const held: EdgeTask["held"] =
          state === "parked" ? "parked" : state !== "open" || at ? undefined : dirState === "paused" || dirState === "done" ? dirState : off(t) ? "off-tree" : undefined;
        const on = state === "waiting" ? t.waitingOn : state === "parked" ? t.parkedReason : undefined;
        return {
          id: t.id,
          level: t.level,
          state,
          what: t.what,
          ...(at && state === "open" ? { position: at } : {}),
          ...(held ? { held } : {}),
          ...(state === "parked" && t.parkedUntil ? { until: t.parkedUntil } : {}),
          ...(on ? { on } : {}),
        };
      })
      .sort((a, b) => (a.position ?? 1e9) - (b.position ?? 1e9) || idOrder(a.id, b.id));
    const tried = mine.filter((t) => FINISHED.has(t.state)).map((t) => t.id);
    const item = through && through.research.state === "active" ? frontierOf(through.research).get(p.id) : undefined;

    const next: Edge["next"] = edgeTasks.some((t) => t.state === "doing")
      ? "working"
      : edgeTasks.some((t) => t.state === "waiting")
        ? "waiting"
        : edgeTasks.some((t) => t.position)
          ? "queued"
          : edgeTasks.length
            ? "held"
            : scope === "in" && item?.proposal
              ? "proposed"
              : tried.length || item?.exhausted
                ? "decide"
                : "none";

    // ── what the records say so far: each year of the window searched in vain, without records, or open ──
    const covered: number[] = [];
    const noRecords: number[] = [];
    const lostYears: number[] = [];
    const open: { year: number; online: boolean }[] = [];
    if (window && placeBooks.length)
      for (let y = window.from; y <= window.to; y++) {
        const of = books.filter((b) => within(y, yearsOf(b.years)));
        const kept = of.filter((b) => b.access !== "lost");
        if (!of.length) noRecords.push(y);
        else if (!kept.length) lostYears.push(y);
        else if (
          kept.every((b) =>
            // a negative of an index is the index's (a copy, written by another hand, maybe incomplete): never the book searched in vain
            sought.some((q) => q.result === "negative" && q.method !== "index" && q.recordsets.includes(b.id) && within(y, yearsOf(q.scope.years) ?? (q.scope.pages ? { from: 0, to: -1 } : yearsOf(b.years)))),
          )
        )
          covered.push(y);
        else open.push({ year: y, online: kept.some((b) => b.access === "online-free" || b.access === "online-login") });
      }
    const earliest = Math.min(...placeBooks.map((b) => yearsOf(b.years)?.from ?? Infinity));
    // the parents a variant of an open hypothesis names, not linked: the user decides it (the hypothesis, its tests)
    const naming = named && missing !== "proof" ? hyps.filter(({ h }) => namesParents(tree, h, p.id)).map(({ h }) => h.id) : [];
    let end: Edge["end"];
    // the baptism is read and names the mother alone (a child born out of wedlock); a mother missing is one not recorded yet
    if (missing === "father" && proven) end = "unnamed";
    else if (naming.length) end = "named";
    else if (!est.place) end = est.year ? "no-place" : "no-clue";
    else if (!placeBooks.length) end = "no-books";
    else if (window && !open.length)
      end = lostYears.length
        ? "lost"
        : noRecords.length === window.to - window.from + 1 && earliest > window.to
          ? "before-records"
          : noRecords.length
            ? noRecords.every((y) => y < earliest)
              ? "before-records"
              : "gap"
            : "not-found";
    else if (item?.exhausted) end = "not-found";
    else if (window && open.every((o) => !o.online)) end = "offline";
    else end = sought.length || tried.length ? "partly" : "unsearched";

    // ── the hypotheses, conflicts, and what the work cost ──
    // a hypothesis that names people on and off the tree would join them: the people on the other side of it
    const onTree = kin.has(p.id);
    const edgeHyps: EdgeHypothesis[] = hyps.map(({ h, about }) => {
      const joining = kin.size > 0 && about.some((x) => kin.has(x)) && about.some((x) => !kin.has(x));
      const joins = joining ? about.filter((x) => kin.has(x) !== onTree) : [];
      const isle = joins.length && onTree ? isles.get(joins[0]!) : undefined;
      // the variants that would make the join: those that name the people off the tree
      const variants = joins.length ? joiningVariants(tree, h, onTree ? joins : (isles.get(p.id)?.people ?? [p.id])) : [];
      const each = joins.map((j) => {
        const named = joiningVariants(tree, h, [j]);
        const own = onTree ? isles.get(j) : undefined;
        return { person: j, ...(named.length ? { variants: named } : {}), ...(own ? { island: { people: own.people.length, held: own.held } } : {}) };
      });
      return {
        id: h.id,
        question: h.question,
        joins,
        ...(isle ? { island: { people: isle.people.length, held: isle.held } } : {}),
        ...(variants.length ? { variants } : {}),
        ...(each.length ? { each } : {}),
        // a task about it, or one whose words name it ("the baptism … (H0007 B)")
        tests: [...testsAbout(h.id)],
      };
    });
    // named, and no task tests the hypotheses that name them: what comes next is the user's decision
    const untested = naming.length > 0 && edgeHyps.filter((h) => naming.includes(h.id)).every((h) => !h.tests.length);
    // the baptism read names no father: an end the records close — nothing for the user to decide once its work is done
    // (no task at work, waiting or put aside on it, no open hypothesis about them)
    const closed = end === "unnamed" && !edgeTasks.length && !edgeHyps.length;
    const nextNow: Edge["next"] = closed ? "none" : end === "named" && untested && (next === "none" || next === "proposed") ? "decide" : next;
    const edgeConflicts = [...(conflictsOf.get(p.id) ?? [])];
    const spent = inOrder(sessions, mine.flatMap((t) => sessionsOf.get(t.id) ?? []));
    // what the sessions cost, the readers they started included
    const cost = spent.reduce((n, s) => n + (sessionCost(s.metrics) ?? 0), 0);
    const partial = spent.some((s) => s.state !== "open" && (costPartial(s.metrics) || s.metrics?.costUsd === undefined));
    const last = [...spent.map((s) => s.ended ?? s.started), ...sought.map((q) => q.created)].sort().pop()?.slice(0, 10);

    const known = scope === "in" || scope === "limit" || scope === "paused" || scope === "done" || edgeTasks.length || tried.length || edgeHyps.length || sought.length || edgeConflicts.length;
    if (!known) continue;
    edges.set(p.id, {
      person: p.id,
      missing,
      scope,
      ...(through ? { research: through.research.id, generation: through.people.get(p.id)! } : {}),
      end,
      next: nextNow,
      ...(est.year || est.place ? { estimate: { ...(est.year ? { year: est.year } : {}), ...(est.place ? { place: est.place } : {}), ...(est.basis ? { basis: est.basis } : {}) } } : {}),
      ...(window ? { window } : {}),
      ...(Number.isFinite(earliest) && (end === "before-records" || noRecords.some((y) => y < earliest)) ? { recordsFrom: earliest } : {}),
      books: books.map((b) => {
        const weak = weakScans(tree, b.id);
        return { id: b.id, title: b.title, ...(b.years ? { years: b.years } : {}), access: b.access, ...(weak ? { weak } : {}) };
      }),
      covered: ranges(covered),
      noRecords: ranges(noRecords),
      tasks: edgeTasks,
      tried,
      hypotheses: edgeHyps,
      conflicts: edgeConflicts,
      searches: sought.length,
      sessions: spent.length,
      ...(spent.length ? { cost: Math.round(cost * 100) / 100, ...(partial ? { costPartial: true } : {}) } : {}),
      ...(last ? { last } : {}),
    });
  }
  return { edges, islands: isles };
}
