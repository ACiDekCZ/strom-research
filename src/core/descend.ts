// What a line of descendants looks for next (core/frontier.ts does it for the ancestors): of each of its people the
// marriage nobody has recorded, the further children of a couple it knows, the death nobody has recorded — a search in
// a known book (link), else where the books are (locate) — asked once for a place and its years. The person's choice of the line and its limits hold as for
// ancestors; the nearer generation first, a few at a time (DESCEND_OPEN_MAX): each finished one opens the next.
//
// Never of anybody who may be alive: the same rule as what leaves the research (gedcom/privacy.ts livingOf: no death
// and born less than 110 years ago, or nothing known of when). And never for the years an archive still keeps closed:
// strom has no archive's own terms of access, so the longest usual ones hold everywhere (CLOSED_YEARS) — a narrower
// search is right, one that asks for a closed book is not. A child who died marries nobody and has no children.

import { dateYears } from "./gdate.ts";
import { birthEstimate, recordsetsCovering, linePeople, FRONTIER_LEVELS, RECORD_KINDS, type FrontierItem } from "./frontier.ts";
import type { Event, Family, Person, RecordSet, Research, Task } from "./model.ts";
import { neverPeople } from "./offline.ts";
import { birthEvent, displayName, familiesAsPartner } from "./people.ts";
import { phrase, type PhraseKey } from "./phrases.ts";
import { livingOfTree } from "./taskcut.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";
import { parseYears } from "./years.ts";

export const DESCEND_KINDS = ["marriage", "children", "death"] as const;
export type DescendKind = (typeof DESCEND_KINDS)[number];
/** The origin of a task of a line of descendants: "descend:marriage". */
export const descendOrigin = (kind: DescendKind): string => `descend:${kind}`;

/** So many of its tasks open at once in one line: further ones once some are finished. */
export const DESCEND_OPEN_MAX = 10;
/**
 * The records of so many last years are not looked for: the longest time the registers are usually kept closed (births
 * 100 years in Czechia, 110 in Germany; marriages 75–80; deaths 30–80).
 */
export const CLOSED_YEARS: Record<DescendKind, number> = { marriage: 80, children: 110, death: 80 };
/** Lived to be an adult: a fact or a death at this age, or a family of their own. */
const ADULT_AGE = 18;
/** Nobody is looked for in the marriages after this age, among the mothers after that one, among the dead after 100. */
const MARRIAGE_AGE_MAX = 45;
const MOTHER_AGE_MAX = 50;
const AGE_MAX = 100;
/** A mother whose birth is not known: children so many years from the marriage on. */
const CHILDREN_YEARS = 25;

const OPEN = new Set(["open", "doing", "parked", "waiting"]);
const FINISHED = new Set(["done", "dropped"]);
const DEATHS = new Set(["DEAT", "BURI", "CREM"]);
const MARRIAGES = new Set(["MARR", "MARB"]);
const PARTED = new Set(["DIV", "ANUL"]);
const BOOKS: Record<DescendKind, string[]> = { marriage: RECORD_KINDS.MARR!, children: RECORD_KINDS.BIRT!, death: RECORD_KINDS.DEAT! };

export interface DescendItem extends FrontierItem {
  kind: DescendKind;
}

const holds = (e: Event) => !e.retracted && e.status !== "disproven" && e.status !== "retracted";
const yearOf = (e: Event | undefined): number | undefined => (e?.date ? dateYears(e.date)[0] : undefined);
/** A task a book of this kind was searched by: its own, the review's of the same, or anybody's that is not the search for a birth. */
const searched = (t: Task, kind: DescendKind): boolean =>
  /^(descend|review):/u.test(t.origin) ? t.origin === descendOrigin(kind) || t.origin === `review:${kind}` : t.origin !== "frontier";

/**
 * What the line's people lack, nearer generations first: each with the task that would look for it, the open one that
 * covers it already, or the finished ones after which strom has nothing more. Only of a line of descendants.
 */
export function descendants(tree: Tree, research: Research): DescendItem[] {
  if (research.direction !== "descendants") return [];
  const people = linePeople(tree, research);
  if (!people.size) return [];
  const lang = tree.lang;
  const today = new Date().getFullYear();
  // seconds on a large tree: asked only once there is something to look for in years already open
  let known: ReadonlySet<string> | undefined;
  const living = (id: string): boolean => (known ??= livingOfTree(tree, today).ids).has(id);
  const never = neverPeople(tree).people;
  const tasks = tree.list<Task>("task").filter((t) => !t.retracted);
  const out: DescendItem[] = [];
  // the books of a place asked where once, for all who are looked for there
  const asked: { kind: DescendKind; place: string; from: number; to: number; task?: Task }[] = [];
  for (const t of tasks) {
    const kind = DESCEND_KINDS.find((k) => t.origin === descendOrigin(k));
    const years = kind && t.level === "locate" ? dateYears(t.where[0] ?? "") : [];
    if (kind && years.length) asked.push({ kind, place: foldText(t.where[0]!), from: Math.min(...years), to: Math.max(...years), task: t });
  }

  const look = (kind: DescendKind, person: Person, generation: number, about: { family?: Family; partner?: Person }, place: string | undefined, from: number | undefined, last: number | undefined) => {
    const to = Math.min(last ?? Infinity, today - CLOSED_YEARS[kind]);
    if (!place || from === undefined || from > to || living(person.id) || (about.partner && living(about.partner.id))) return;
    const subject = [person.id, ...(about.partner ? [about.partner.id] : []), ...(about.family ? [about.family.id] : [])];
    const books = recordsetsCovering(tree, place, undefined, BOOKS[kind]).filter((b) => {
      const span = parseYears(b.years);
      return !span || (span.from <= to && span.to >= from);
    });
    const ids = new Set(books.map((b) => b.id));
    const mine = tasks.filter((t) => t.subject.some((s) => subject.includes(s)));
    // open work on them covers it, whatever line it is of, as for ancestors: the next is proposed once it is finished
    const covered =
      mine.find((t) => FRONTIER_LEVELS.has(t.level) && OPEN.has(t.state)) ??
      mine.find((t) => (t.level === "enrich" || t.level === "verify") && OPEN.has(t.state) && (t.origin === `review:${kind}` || t.where.some((w) => ids.has(w) && specific(tree, w, kind))));
    const item: DescendItem = { person, generation, kind, reason: REASONS[kind], ...(covered ? { coveredBy: covered.id } : {}) };
    out.push(item);
    if (covered) return;
    // the children of another couple of theirs were looked for in other years: not a search for these
    const other = (t: Task) => kind === "children" && t.origin === descendOrigin(kind) && !t.subject.includes(about.family!.id);
    const finished = mine.filter((t) => FINISHED.has(t.state) && FRONTIER_LEVELS.has(t.level) && searched(t, kind) && !other(t));
    const tried = new Set(finished.filter((t) => t.level === "link").flatMap((t) => t.where));
    const fresh = books.filter((b) => !tried.has(b.id));
    const years = from === to ? `${from}` : `${from}–${to}`;
    const name = displayName(person);
    const who = about.partner ? phrase(lang, "descend.couple", { name, partner: displayName(about.partner) }) : name;
    const v = { who, place, at: phrase(lang, "link.place", { place }), years, generation, research: research.name };
    const say = (key: string) => phrase(lang, `descend.${kind}.${key}` as PhraseKey, v);
    const base = { priority: 3 as const, subject, research: research.id };
    if (fresh.length) {
      item.proposal = { ...base, level: "link", what: say("what"), where: fresh.map((b) => b.id), why: say("why"), doneWhen: say("done") };
      return;
    }
    const at = foldText(phrase(lang, "locate.where", { place }));
    const before = asked.find((a) => a.kind === kind && a.place.startsWith(at) && a.from <= from && a.to >= to);
    // where the books are was asked: for them, or of the same place and years for another of the line
    if (before && !before.task) out.pop(); // the same search as one proposed here already
    else if (before?.task && OPEN.has(before.task.state)) item.coveredBy = before.task.id;
    else if (before?.task || finished.some((t) => t.level === "locate")) item.exhausted = [...new Set([...finished.map((t) => t.id), ...(before?.task ? [before.task.id] : [])])];
    if (item.coveredBy || item.exhausted || before) return;
    const where = phrase(lang, "locate.where", { place }) + phrase(lang, "locate.years", { from, to });
    item.proposal = { ...base, level: "locate", what: say("locate"), where: [where], why: phrase(lang, "review.locate.why", v), doneWhen: phrase(lang, "locate.done") };
    asked.push({ kind, place: foldText(where), from, to });
  };

  /** A couple's further children are looked for once: a finished search of a book ends it, whatever it found. */
  const sought = (f: Family): boolean =>
    tasks.some((t) => t.origin === descendOrigin("children") && t.level === "link" && t.state === "done" && t.subject.includes(f.id) && t.where.some((w) => tree.get(w)?.type === "recordset"));

  const couples = new Set<string>();
  for (const [id, generation] of people) {
    const p = tree.get<Person>(id);
    if (p?.type !== "person" || p.retracted || never.has(id)) continue;
    const est = birthEstimate(tree, p, lang);
    const born = est.year;
    if (research.limits?.before && born && born < research.limits.before) continue;
    const families = familiesAsPartner(tree, id).filter((f) => !f.retracted);
    const died = yearOf(p.events.find((e) => DEATHS.has(e.kind) && holds(e)));
    const dead = p.events.some((e) => DEATHS.has(e.kind) && holds(e));
    /** The facts of their life with a year, in time: their own, their couples', their children's births. */
    const life = [...p.events, ...families.flatMap((f) => [...f.events, ...f.children.map((c) => birthOf(tree, c.person))])]
      .filter((e): e is Event => !!e && holds(e) && !DEATHS.has(e.kind))
      .map((e) => ({ year: yearOf(e), place: e.place }))
      .filter((e): e is { year: number; place: string | undefined } => e.year !== undefined)
      .sort((a, b) => a.year - b.year);
    /** Where they were in a year: the last place before it, else the first after. */
    const placeAt = (year: number): string | undefined => {
      const at = life.filter((e) => e.place);
      return (at.filter((e) => e.year <= year).at(-1) ?? at[0])?.place ?? est.place;
    };
    const adult = families.length > 0 || (born !== undefined && [died, life.at(-1)?.year].some((y) => y !== undefined && y - born >= ADULT_AGE));
    // nothing known after the baptism: a death as a child is looked for first (not in the books of a hundred years), and
    // one searched for without it leaves them for grown up
    const grown = adult || (!dead && tasks.some((t) => t.origin === descendOrigin("death") && t.level === "link" && t.state === "done" && t.subject[0] === id));

    const known = families.filter((f) => f.partners.length > 1);
    if (grown && !known.length && born !== undefined) {
      const from = born + ADULT_AGE;
      look("marriage", p, generation, {}, placeAt(from), from, Math.min(born + MARRIAGE_AGE_MAX, died ?? Infinity));
    }
    for (const f of known) {
      const partner = tree.get<Person>(f.partners.find((x) => x !== id)!);
      if (couples.has(f.id) || partner?.type !== "person") continue;
      couples.add(f.id);
      const births = f.children.map((c) => birthOf(tree, c.person)).filter((e): e is Event => !!e && yearOf(e) !== undefined).sort((a, b) => yearOf(a)! - yearOf(b)!);
      const eldest = births[0];
      const wed = f.events.find((e) => MARRIAGES.has(e.kind) && holds(e));
      const end = (x: Person) => yearOf(x.events.find((e) => DEATHS.has(e.kind) && holds(e)));
      if (!wed) {
        const first = yearOf(eldest);
        const from = first !== undefined ? first - 8 : born !== undefined ? born + ADULT_AGE : undefined;
        const to = first ?? (born !== undefined ? Math.min(born + MARRIAGE_AGE_MAX, died ?? Infinity, end(partner) ?? Infinity) : undefined);
        look("marriage", p, generation, { family: f, partner }, eldest?.place ?? (from !== undefined ? placeAt(from) : undefined), from, to);
      }
      // the children would be of the generation after
      if (research.limits?.generations && generation >= research.limits.generations) continue;
      const from = yearOf(wed) ?? yearOf(eldest);
      if (from === undefined || sought(f)) continue;
      const mother = [p, partner].find((x) => x.sex === "F") ?? [p, partner].find((x) => x.sex !== "M");
      const father = [p, partner].find((x) => x !== mother);
      const motherBorn = mother ? yearOf(birthEvent(mother)) : undefined;
      const parted = yearOf(f.events.find((e) => PARTED.has(e.kind) && holds(e)));
      // a child is born up to a year after its father's death or the parting
      const after = [father ? end(father) : undefined, parted].map((y) => (y === undefined ? Infinity : y + 1));
      const to = Math.min(motherBorn !== undefined ? motherBorn + MOTHER_AGE_MAX : from + CHILDREN_YEARS, mother ? (end(mother) ?? Infinity) : Infinity, ...after);
      look("children", p, generation, { family: f, partner }, births.at(-1)?.place ?? eldest?.place ?? wed?.place ?? placeAt(from), from, to);
    }
    if (!dead && born !== undefined) {
      const last = life.at(-1)?.year ?? born;
      look("death", p, generation, {}, placeAt(last), last, born + (grown ? AGE_MAX : ADULT_AGE));
    }
  }
  return out.sort((a, b) => a.generation - b.generation);
}

/** The reasons as `strom frontier` says them (the agent's English). */
const REASONS: Record<DescendKind, string> = { marriage: "no marriage recorded", children: "further children not sought", death: "no death recorded" };

const birthOf = (tree: Tree, id: string): Event | undefined => {
  const c = tree.get<Person>(id);
  return c?.type === "person" && !c.retracted ? birthEvent(c) : undefined;
};

/** Whether a book holds this kind of records by its own kinds (not one of everything, where other work may read other entries). */
function specific(tree: Tree, id: string, kind: DescendKind): boolean {
  const b = tree.get<RecordSet>(id);
  return b?.type === "recordset" && b.kinds.some((k) => BOOKS[kind].includes(k));
}

/** How many of its tasks a line of descendants has open now, of the DESCEND_OPEN_MAX it may. */
export const descendOpen = (tree: Tree, research: Research): number =>
  tree.list<Task>("task").filter((t) => !t.retracted && t.research === research.id && t.origin.startsWith("descend:") && OPEN.has(t.state)).length;

/** The tasks to make now: the nearest first, as many as the line may have open beside those it has. */
export function descendProposals(tree: Tree, research: Research): (NonNullable<FrontierItem["proposal"]> & { origin: string })[] {
  if (research.direction !== "descendants" || research.state !== "active") return [];
  const free = DESCEND_OPEN_MAX - descendOpen(tree, research);
  if (free <= 0) return [];
  const out: (NonNullable<FrontierItem["proposal"]> & { origin: string })[] = [];
  // one search of a person at a time, as for ancestors: what it finds decides the next
  const busy = new Set<string>();
  for (const i of descendants(tree, research)) {
    if (!i.proposal || i.proposal.subject.some((s) => busy.has(s))) continue;
    i.proposal.subject.forEach((s) => busy.add(s));
    out.push({ ...i.proposal, origin: descendOrigin(i.kind) });
    if (out.length >= free) break;
  }
  return out;
}
