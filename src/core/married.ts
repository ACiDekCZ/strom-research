// The names of a person after a marriage in order, the one now last (spec 010 K4.1, K4.2): one rule with the Strom app
// (its married-suggestion.ts lastMarriageSurnameIndex and marriage-order.ts marriagesInOrder).

import type { Family, Name, Person } from "./model.ts";
import type { GedNode } from "../gedcom/parse.ts";
import { birthEvent, preferred, primaryName, sameFamilyName } from "./people.ts";

const MONTH = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

/**
 * A date's place in time as the Strom app puts weddings in order: year, month and day of its first date ("ABT 1850"
 * 1850, "BET 1811 AND 1812" 1811), a "BEF" just before it; undefined for a date it cannot read.
 */
export function dateOrderKey(date: string | undefined): number | undefined {
  const s = date?.trim().toUpperCase().replace(/\s+/g, " ");
  if (!s) return undefined;
  const m = /^(?:(ABT|CAL|EST|BEF|AFT|BET|FROM|TO|INT) )?(?:(\d{1,2}) )?(?:([A-Z]{3}) )?(\d{3,4})(?!\d)/u.exec(s);
  if (!m) return undefined;
  const month = m[3] ? MONTH.indexOf(m[3]) + 1 : 0;
  if (m[3] && !month) return undefined;
  const key = Number(m[4]) * 10000 + month * 100 + (m[2] ? Number(m[2]) : 0);
  return m[1] === "BEF" ? key - 0.5 : key;
}

/**
 * The families of a person as a partner in their order (spec 152): those the person's marriage order names first, in
 * its order, then the others in the order given (the research's) — the order of their FAMS and of their marriages.
 */
export function familiesInOrder<F extends { id: string }>(p: Pick<Person, "marriageOrder"> | undefined, families: readonly F[]): F[] {
  const order = p?.marriageOrder?.families;
  if (!order?.length) return [...families];
  const at = new Map(order.map((id, i) => [id, i]));
  const named = families.filter((f) => at.has(f.id)).sort((a, b) => at.get(a.id)! - at.get(b.id)!);
  return [...named, ...families.filter((f) => !at.has(f.id))];
}

/** One marriage of a person: the spouse's surname, its wedding (none: undefined) and its place in time. */
export interface MarriageOf {
  surname: string;
  wedding?: number;
  /** The wedding, else just before the earliest of its divorce and its children's births; Infinity with none. */
  key: number;
  index: number;
  /** The user's order by hand (spec 152): `index` alone tells the order, the dates nothing. */
  manual?: true;
}

/**
 * The marriages of a person (a family of two partners not only partners or separated — the Strom app's married or
 * divorced, its default), in the order of `families` (their FAMS): each spouse's surname, the name of their identity.
 * `manual` (the person's order by hand, spec 152): that order holds, the dates tell nothing.
 */
export function marriagesOf(id: string, families: Family[], person: (id: string) => Person | undefined, manual = false): MarriageOf[] {
  const out: MarriageOf[] = [];
  families.forEach((f, index) => {
    if (f.union === "partners" || f.union === "separated") return;
    const spouse = f.partners.find((x) => x !== id);
    const sp = spouse ? person(spouse) : undefined;
    if (!sp || sp.retracted) return;
    const wedding = dateOrderKey(preferred(f.events, "MARR")?.date);
    let key = wedding ?? Infinity;
    if (wedding === undefined) {
      const bounds = [preferred(f.events, "DIV")?.date, ...f.children.map((c) => { const k = person(c.person); return k ? birthEvent(k)?.date : undefined; })];
      for (const d of bounds) {
        const k = dateOrderKey(d);
        if (k !== undefined) key = Math.min(key, k - 0.5);
      }
    }
    out.push({ surname: primaryName(sp).surname, ...(wedding !== undefined ? { wedding } : {}), key, index, ...(manual ? { manual: true as const } : {}) });
  });
  return out;
}

/**
 * The spouses' surnames a name after a marriage comes from, the one now first: the marriages with a wedding date from
 * the latest back, then the others from the last in order (the order of the Strom app's marriagesInOrder); of a
 * person ordered by hand (spec 152) that order from its last back.
 */
function surnamesLatestFirst(marriages: MarriageOf[]): string[] {
  // the user's order by hand (the app's marriagesLatestFirst of a person ordered so): the last in it is the latest
  if (marriages.some((m) => m.manual)) return [...marriages].sort((a, b) => b.index - a.index).map((m) => m.surname);
  const all = [...marriages].sort((a, b) => (a.key !== b.key ? (a.key < b.key ? -1 : 1) : a.index - b.index));
  const dated = all.filter((m) => m.wedding !== undefined).reverse();
  const undated = all.filter((m) => m.wedding === undefined).reverse();
  return [...dated, ...undated].map((m) => m.surname);
}

/**
 * The names after a marriage `names` (in the order they were written) in the order the files give them, the one now
 * last: the one the person is shown by (Name.primary), else the one the user chose (Name.marriedNow, spec 010 K4.2),
 * else the name of the spouse of the latest marriage (K4.1: a wife's form of his surname too — Novák, Nováková). The
 * others from the oldest marriage on, a name of no spouse before them all; between equals the order they were written.
 */
export function marriedInOrder(names: Name[], marriages: MarriageOf[]): Name[] {
  const spouses = surnamesLatestFirst(marriages);
  const ranked = names.map((n, i) => {
    const at = spouses.findIndex((s) => sameFamilyName(n.surname, s));
    return { n, i, rank: at < 0 ? Infinity : at };
  });
  ranked.sort((a, b) => (a.rank !== b.rank ? (a.rank > b.rank ? -1 : 1) : a.i - b.i));
  const order = ranked.map((r) => r.n);
  const chosen = names.find((n) => n.primary) ?? names.find((n) => n.marriedNow);
  return chosen ? [...order.filter((n) => n !== chosen), chosen] : order;
}

/** The names of a person in a Strom file's order: the name of their identity first, the names after a marriage last, the one now the very last. */
export function namesInOrder(p: Person, marriages: MarriageOf[]): Name[] {
  const primary = primaryName(p);
  const married = p.names.filter((n) => n !== primary && n.kind === "married");
  return [primary, ...p.names.filter((n) => n !== primary && n.kind !== "married"), ...marriedInOrder(married, marriages)];
}

/** The mark of the name a person is shown by under a GEDCOM NAME (2 _STROM_PRIMARY): Y (yes), BOTH (both surnames, spec 192), else none. */
export function primaryMarkOf(name: GedNode): "Y" | "BOTH" | undefined {
  const v = name.children.find((c) => c.tag === "_STROM_PRIMARY")?.value.trim() ?? "";
  return /^y(es)?$/i.test(v) ? "Y" : /^both$/i.test(v) ? "BOTH" : undefined;
}

/** The kind a NAME's TYPE says (GEDCOM's words, any case): "birth" (birth, maiden), "married", else none. */
function nameTypeOf(name: GedNode): "birth" | "married" | undefined {
  const t = name.children.find((c) => c.tag === "TYPE")?.value.trim().toLowerCase();
  return t === "birth" || t === "maiden" ? "birth" : t === "married" ? "married" : undefined;
}

/**
 * A person (INDI) of a file for other programs the Strom app writes for both surnames (spec 192 K1.7: the official name
 * of two first, "1 NAME Jana /Nováková Dvořáková/" with 2 _STROM_PRIMARY BOTH, the birth name beside it with TYPE birth
 * and the one after the marriage with TYPE married) read as the Strom file has it: the name of two left out (made up of
 * the two, never a name of its own), the birth name first with what the first NAME said of the person's name (its
 * status, origin, confirmation, titles, nickname, sources), the mark BOTH under the last name after a marriage. Any
 * other person as it is — a first NAME of two surnames with no birth name beside it stays one surname (another
 * program's "Nováková Dvořáková", a Spanish pair of birth surnames, is never both).
 */
export function bothNamesRead(r: GedNode): GedNode {
  const names = r.children.filter((c) => c.tag === "NAME");
  const first = names[0];
  if (!first || primaryMarkOf(first) !== "BOTH") return r;
  const birth = names.find((n, i) => i > 0 && nameTypeOf(n) === "birth");
  if (!birth) return r;
  const marriedAt = names.findLastIndex((n, i) => i > 0 && nameTypeOf(n) === "married");
  const said = first.children.filter((c) => !["TYPE", "_STROM_PRIMARY", "GIVN", "SURN"].includes(c.tag) && !birth.children.some((b) => b.tag === c.tag && (c.tag === "NPFX" || c.tag === "NSFX")));
  const born: GedNode = { ...birth, children: [...birth.children.filter((c) => c.tag !== "_STROM_PRIMARY"), ...said] };
  const married = marriedAt > 0 ? names[marriedAt]! : undefined;
  const rest = r.children.filter((c) => c !== first).map((c) => {
    if (c === birth) return born;
    if (c === married) return { ...c, children: [...c.children.filter((x) => x.tag !== "_STROM_PRIMARY"), { level: c.level + 1, tag: "_STROM_PRIMARY", value: "BOTH", line: first.line, children: [] }] };
    if (c.tag === "NAME") return { ...c, children: c.children.filter((x) => x.tag !== "_STROM_PRIMARY") };
    return c;
  });
  // the birth name in the first NAME's place
  const at = r.children.indexOf(first);
  const out = rest.filter((c) => c !== born);
  out.splice(at, 0, born);
  return { ...r, children: out };
}

/**
 * The names of a person read with their marks (Name.primary, Name.both) settled as the Strom app settles them (spec
 * 192): both surnames under a name other than one after a marriage (the birth name, a NAME of another kind) go to the
 * last name after a marriage; none, no choice at all. Both on a name after a marriage stays there.
 */
export function settleBoth(names: Name[]): Name[] {
  const marked = names.find((n) => n.primary);
  if (!marked?.both || marked.kind === "married") return names;
  const married = names.findLast((n) => n.kind === "married" && n !== marked);
  const { primary: _p, both: _b, ...plain } = marked;
  return names.map((n) => (n === marked ? plain : n === married ? { ...n, primary: true as const, both: true as const } : n));
}
