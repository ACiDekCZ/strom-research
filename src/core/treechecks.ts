// The checks of a tree the Strom app makes too (spec 196): an alternative birth or death of another date (K1.1), two
// siblings of one given name, the elder not dead before the younger's birth (K2.1, K2.2), two children of one mother
// born less than nine months apart (K3.1), a woman of her husband's surname without a father in the tree (K4.1, a lead).
// The same findings as the app's (its src/validation.ts, the cases both repositories test: test/fixtures/quality/
// cases.json): the same rules, read from what the research sends the app — the first birth, death of a person as the
// file writes it (export.ts preferredOrder), a child's own parents as it reads them (no PEDI, or an unknown relation, is
// the app's own child). Dates read as loosely as they are written (core/gdate.ts), to the day where it matters. Each
// person once, each pair by the children of one parent and each couple once: linear in the tree. What the person
// marked "not an error" (quality/dismissed.json, the app's key: kind, people, subject) is not found.

import { addMonths, certainlyBefore, dateDays, dateMonths, dateYears, monthExact } from "./gdate.ts";
import { earliestYear } from "./afterdeath.ts";
import { altRecordOf } from "./labelkind.ts";
import { preferredOrder, primaryName, relationTo, surnameForms } from "./people.ts";
import { ALT_BIRTH_DIFFERS, ALT_DEATH_DIFFERS, dismissedLookup, SAME_NAME_SIBLING, SIBLINGS_TOO_CLOSE, SURNAME_AS_HUSBAND } from "./quality.ts";
import { foldText } from "./text.ts";
import type { Conflict, Event, Family, Person } from "./model.ts";
import type { Tree } from "./tree.ts";

export interface TreeFinding {
  /** The app's kind (its ValidationIssue.type), the kind a mark of "not an error" names. */
  kind: string;
  /** The people of it, sorted (P…). */
  persons: string[];
  /** The year of an alternative birth, death (four digits); none for the others. */
  subject?: string;
  /** Its dates or names as written, the same in every language: "* 12 MAR 1850 / 1849", "Lhotáková ~ Lhoták". */
  detail: string;
}

const written = (e: Event) => !(e.retracted || e.status === "retracted" || e.status === "disproven");
const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** A person as the Strom app gets them: the facts the file writes in its order, the first birth and death of them. */
interface Sent {
  p: Person;
  events: Event[];
  birth?: Event;
  death?: Event;
}

function sent(p: Person): Sent {
  const events = preferredOrder(p.events).filter(written);
  return { p, events, birth: events.find((e) => e.kind === "BIRT"), death: events.find((e) => e.kind === "DEAT") };
}

const isBaptism = (e: Event) => e.kind === "CHR" || e.kind === "BAPM";
/** The first year a date names (as the app's parseYear: "BET 1849 AND 1851" 1849), else undefined. */
const firstYear = (date: string | undefined): number | undefined => (date ? dateYears(date)[0] : undefined);

/** The years a person can have been born in (the app's birthYears): the birth; the baptism (that year or the one before); the death and the age at it. */
interface BirthYears {
  min: number;
  max: number;
  fromBirth: boolean;
  shown: string;
}

/** A GEDCOM age (normalized: "72y", "<1y", "0y 3m", INFANT) as the app reads it for a birth year; undefined: none. */
function ageOf(age: string): { word: "INFANT" | "STILLBORN" | "CHILD" } | { qualifier: "" | "<" | ">"; years: number } | undefined {
  const a = age.trim().toUpperCase();
  if (a === "INFANT" || a === "STILLBORN" || a === "CHILD") return { word: a };
  const bare = /^([<>])?\s*(\d{1,3})$/u.exec(a);
  if (bare) return { qualifier: (bare[1] ?? "") as "" | "<" | ">", years: Number(bare[2]) };
  const m = /^([<>])?\s*(?:(\d+)\s*Y)?\s*(?:(\d+)\s*M)?\s*(?:(\d+)\s*W)?\s*(?:(\d+)\s*D)?$/u.exec(a);
  if (!m || (!m[2] && !m[3] && !m[4] && !m[5])) return undefined;
  return { qualifier: (m[1] ?? "") as "" | "<" | ">", years: Number(m[2] ?? 0) };
}

/** The person's death, else burial or cremation with a date, and the age the record gives with it (the app's deathRecord). */
function deathRecord(s: Sent): { date: string; age?: string } | undefined {
  if (s.death?.date && dateMonths(s.death.date)) {
    const age = s.death.age || s.events.find((e) => e.kind === "BURI" && e.age)?.age;
    return { date: s.death.date, ...(age ? { age } : {}) };
  }
  for (const kind of ["BURI", "CREM"]) {
    const e = s.events.find((x) => x.kind === kind && dateMonths(x.date));
    if (e) {
      const age = e.age || s.death?.age;
      return { date: e.date!, ...(age ? { age } : {}) };
    }
  }
  return undefined;
}

function birthYears(s: Sent): BirthYears | undefined {
  const year = firstYear(s.birth?.date);
  if (year !== undefined) return { min: year, max: year, fromBirth: true, shown: `* ${year}` };
  const baptism = s.events.find((e) => isBaptism(e) && firstYear(e.date) !== undefined);
  if (baptism) {
    const y = firstYear(baptism.date)!;
    return { min: y - 1, max: y, fromBirth: false, shown: `~ ${y}` };
  }
  const death = deathRecord(s);
  const age = death?.age ? ageOf(death.age) : undefined;
  const d = death ? firstYear(death.date) : undefined;
  if (!death || !age || d === undefined) return undefined;
  const shown = `† ${d}, ${death.age!.trim()}`;
  if ("word" in age) return age.word === "CHILD" ? undefined : { min: d - 1, max: d, fromBirth: false, shown };
  if (age.qualifier === ">") return undefined;
  if (age.qualifier === "<") return { min: d - Math.max(age.years, 1) - 1, max: d, fromBirth: false, shown };
  return { min: d - age.years - 1, max: d - age.years, fromBirth: false, shown };
}

/** The earliest the person can have been born: the birth, else the baptism (a date that can be read). */
function bornDate(s: Sent): string | undefined {
  if (s.birth?.date && dateMonths(s.birth.date)) return s.birth.date;
  return s.events.find((e) => isBaptism(e) && dateMonths(e.date))?.date;
}

/** How far apart two stand-in birth years may be and still be one person (the app's possible duplicate). */
const STAND_IN_YEARS_SLACK = 2;
/** Nine calendar months: the least time between two births of one mother, but for twins. */
const SIBLING_MIN_MONTHS = 9;
/** Births up to two days apart are twins. */
const TWIN_DAYS = 2;

const sexesFit = (a: Person, b: Person) => a.sex === b.sex || a.sex === "U" || b.sex === "U";

/**
 * K1.1: an alternative birth (death) — a further birth (death) written, or an event of its own the app names so — whose
 * date is certainly another than the first one's: their days do not overlap. One for each earliest year of them. No
 * first date, an alternative without a date, or an open conflict of the fact: none (the conflict says it already).
 */
function altRecords(s: Sent, open: Set<string>, out: TreeFinding[]): void {
  for (const [kind, finding, mark] of [["BIRT", ALT_BIRTH_DIFFERS, "*"], ["DEAT", ALT_DEATH_DIFFERS, "†"]] as const) {
    const main = kind === "BIRT" ? s.birth : s.death;
    const days = dateDays(main?.date);
    if (!main || !days || open.has(`${s.p.id} ${kind}`)) continue;
    const years = new Set<string>();
    for (const e of s.events) {
      if (e === main || (e.kind !== kind && altRecordOf(e) !== kind)) continue;
      const alt = dateDays(e.date);
      if (!alt || (alt.last >= days.first && alt.first <= days.last)) continue;
      const year = earliestYear(e.date)!;
      if (years.has(year)) continue;
      years.add(year);
      out.push({ kind: finding, persons: [s.p.id], subject: year, detail: `${mark} ${main.date} / ${e.date}` });
    }
  }
}

/**
 * K2.1, K2.2: two siblings of one whole given name, one certainly the elder (by their birth years, with the slack of the
 * app's possible duplicate: a pair that can be one never is this), the elder without a death or dead certainly only
 * after the younger's birth.
 */
function sameNameSiblings(x: Sent, y: Sent, out: TreeFinding[]): void {
  if (!sexesFit(x.p, y.p)) return;
  const [yx, yy] = [birthYears(x), birthYears(y)];
  if (!yx || !yy) return;
  const slack = yx.fromBirth && yy.fromBirth ? 0 : STAND_IN_YEARS_SLACK;
  let pair: [Sent, Sent, BirthYears, BirthYears];
  if (yy.min - yx.max > slack) pair = [x, y, yx, yy];
  else if (yx.min - yy.max > slack) pair = [y, x, yy, yx];
  else return;
  const [older, younger, yo, yn] = pair;
  const death = deathRecord(older);
  if (death && !certainlyBefore(bornDate(younger), death.date)) return;
  out.push({ kind: SAME_NAME_SIBLING, persons: [older.p.id, younger.p.id].sort(byCodePoint), detail: `${yo.shown} / ${yn.shown}` });
}

/**
 * K3.1: two children of one mother whose births, each exact at least to the month (no ABT, BEF, AFT, EST, CAL, no
 * range), are certainly less than nine calendar months apart and more than two days (twins). Every pair: twins of one
 * date have no order.
 */
function siblingsTooClose(children: Sent[], seen: Set<string>, out: TreeFinding[]): void {
  const dated: { s: Sent; first: number; last: number }[] = [];
  for (const c of children) {
    const d = monthExact(c.birth?.date) ? dateDays(c.birth!.date) : undefined;
    if (d) dated.push({ s: c, ...d });
  }
  for (let i = 0; i < dated.length; i++)
    for (let j = i + 1; j < dated.length; j++) {
      const [a, b] = dated[i]!.first <= dated[j]!.first ? [dated[i]!, dated[j]!] : [dated[j]!, dated[i]!];
      const key = [a.s.p.id, b.s.p.id].sort(byCodePoint).join(" ");
      if (seen.has(key)) continue;
      seen.add(key);
      if (b.last >= addMonths(a.first, SIBLING_MIN_MONTHS) || Math.max(0, b.first - a.last) <= TWIN_DAYS) continue;
      out.push({ kind: SIBLINGS_TOO_CLOSE, persons: [a.s.p.id, b.s.p.id].sort(byCodePoint), detail: `* ${a.s.birth!.date} / * ${b.s.birth!.date}` });
    }
}

/**
 * K4.1 (a lead): a woman whose birth surname is her husband's, or its feminine form (Lhotáková of Lhoták: the forms of
 * people.ts surnameForms), in a family that is or was a marriage (no partners or separated couple, as married.ts
 * marriagesOf reads it), who has no father in the tree (no own parent who is a man) to tell it by.
 */
function surnameAsHusband(f: Family, people: Map<string, Sent>, fathered: Set<string>, out: TreeFinding[]): void {
  if (f.union === "partners" || f.union === "separated" || f.partners.length !== 2) return;
  // two parents the app keeps as no couple (its _STROM_NO_COUPLE: nothing of a couple with them) are no marriage
  if (f.noCouple && !f.union && !f.events.some(written)) return;
  const [a, b] = f.partners.map((id) => people.get(id));
  if (!a || !b) return;
  const [wife, husband] = a.p.sex === "F" && b.p.sex === "M" ? [a, b] : b.p.sex === "F" && a.p.sex === "M" ? [b, a] : [];
  if (!wife || !husband || fathered.has(wife.p.id)) return;
  const own = primaryName(wife.p).surname;
  const his = foldText(primaryName(husband.p).surname);
  if (!foldText(own) || !his || !surnameForms(own).has(his)) return;
  out.push({ kind: SURNAME_AS_HUSBAND, persons: [wife.p.id, husband.p.id].sort(byCodePoint), detail: `${own.trim()} ~ ${primaryName(husband.p).surname.trim()}` });
}

/** Every finding of these checks in the tree; `marked`: also those the person marked "not an error". */
export function treeChecks(tree: Tree, marked = false): TreeFinding[] {
  const people = new Map<string, Sent>();
  for (const p of tree.list<Person>("person")) if (!p.retracted && !p.mergedInto) people.set(p.id, sent(p));
  const open = new Set<string>();
  for (const c of tree.list<Conflict>("conflict"))
    if (c.state === "open" && !c.retracted && c.fact) for (const id of c.subject) open.add(`${id} ${c.fact.toUpperCase()}`);

  const out: TreeFinding[] = [];
  for (const s of people.values()) altRecords(s, open, out);

  // a parent's own children (no PEDI, or an unknown relation, is the app's own child: adopted, step, foster are not)
  const families = tree.list<Family>("family").filter((f) => !f.retracted);
  const children = new Map<string, Set<string>>();
  const fathered = new Set<string>();
  for (const f of families)
    for (const link of f.children) {
      if (!people.has(link.person)) continue;
      for (const parent of f.partners) {
        const rel = relationTo(link, parent);
        if ((rel !== "birth" && rel !== "unknown") || !people.has(parent)) continue;
        (children.get(parent) ?? children.set(parent, new Set()).get(parent)!).add(link.person);
        if (people.get(parent)!.p.sex === "M") fathered.add(link.person);
      }
    }
  const sameName = new Set<string>();
  const tooClose = new Set<string>();
  for (const [parent, ids] of children) {
    if (ids.size < 2) continue;
    const kids = [...ids].map((id) => people.get(id)!);
    const byName = new Map<string, Sent[]>();
    for (const k of kids) {
      const key = foldText(primaryName(k.p).given);
      if (key) (byName.get(key) ?? byName.set(key, []).get(key)!).push(k);
    }
    for (const group of byName.values())
      for (let i = 0; i < group.length; i++)
        for (let j = i + 1; j < group.length; j++) {
          const key = [group[i]!.p.id, group[j]!.p.id].sort(byCodePoint).join(" ");
          if (sameName.has(key)) continue;
          sameName.add(key);
          sameNameSiblings(group[i]!, group[j]!, out);
        }
    if (people.get(parent)!.p.sex === "F") siblingsTooClose(kids, tooClose, out);
  }

  const couples = new Set<string>();
  for (const f of families) {
    const before = out.length;
    surnameAsHusband(f, people, fathered, out);
    // one finding of a couple of two families (the app keeps one partnership of them)
    if (out.length > before) {
      const key = out.at(-1)!.persons.join(" ");
      if (couples.has(key)) out.pop();
      else couples.add(key);
    }
  }

  const lookup = marked ? undefined : dismissedLookup(tree);
  const order = (f: TreeFinding) => `${f.kind} ${f.persons.join(" ")} ${f.subject ?? ""}`;
  return out.filter((f) => !lookup?.(f.kind, f.persons, f.subject)).sort((a, b) => byCodePoint(order(a), order(b)));
}
