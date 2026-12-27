// What a person reads about their family: dates, facts and how sure they are,
// in the research language — for the views of the tree (strom stats, pedigree,
// person card, recent). The GEDCOM forms stay in the data; these are only how
// they are shown.

import { MONTHS } from "../core/gdate.ts";
import { ui, type UIKey } from "./ui.ts";
import { currentName, displayName } from "../core/people.ts";
import { foldText } from "../core/text.ts";
import { houseHasWord } from "../core/house.ts";
import type { Tree } from "../core/tree.ts";
import type { Family, Person, RecordSet, Session, Source } from "../core/model.ts";

/**
 * Polish month names by the case a preposition asks for, as the Strom app writes them (`formatFlexDate`, 3.21.1):
 * the nominative alone ("maj 1880"), the genitive after ok./od/do ("ok. maja 1880"), the instrumental after
 * przed/między ("przed majem 1880"), the locative after po ("po maju 1880").
 */
type PlCase = "nom" | "gen" | "ins" | "loc";
const MONTH_PL: Record<PlCase, readonly string[]> = {
  nom: ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"],
  gen: ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"],
  ins: ["styczniem", "lutym", "marcem", "kwietniem", "majem", "czerwcem", "lipcem", "sierpniem", "wrześniem", "październikiem", "listopadem", "grudniem"],
  loc: ["styczniu", "lutym", "marcu", "kwietniu", "maju", "czerwcu", "lipcu", "sierpniu", "wrześniu", "październiku", "listopadzie", "grudniu"],
};

const isPolish = (lang: string) => lang === "pl" || lang.startsWith("pl-");

/**
 * English reads "31 Aug 1830"; the others their own numeric form ("31. 8. 1830", "31.8.1830"). A month and
 * year alone are named ("srpen 1830") — after a word ("před 3/1853") in numbers, which no grammatical case bends.
 * Polish writes the numbers without leading zeros ("3.11", "5.8.1830", which Intl would pad to "5.08.1830") and
 * names a month also after a word, in the case the word asks for ("przed majem 1853"), as the Strom app does.
 */
function format(lang: string, date: Date, parts: "day" | "month" | "monthafter" | "daymonth", plCase: PlCase = "nom"): string {
  if (isPolish(lang)) {
    const [d, m, y] = [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()];
    return parts === "daymonth" ? `${d}.${m}` : parts === "day" ? `${d}.${m}.${y}` : `${MONTH_PL[plCase][m - 1]} ${y}`;
  }
  const en = lang === "en";
  const day = "numeric";
  const month = en ? "short" : "numeric";
  const opts: Intl.DateTimeFormatOptions =
    parts === "month"
      ? { month: "long", year: "numeric" }
      : parts === "monthafter"
        ? { month: en ? "short" : "numeric", year: "numeric" }
        : parts === "daymonth"
        ? { day, month }
        : { day, month, year: "numeric" };
  const key = `${lang}\u0001${parts}`;
  let f = formatters.get(key);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat(en ? "en-GB" : lang, { ...opts, timeZone: "UTC" });
    } catch {
      f = new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" });
    }
    formatters.set(key, f);
  }
  return f.format(date);
}

/** One formatter for each language and form: making one costs far more than formatting a date (the diary's search formats thousands). */
const formatters = new Map<string, Intl.DateTimeFormat>();

/** One date without a qualifier: "31 AUG 1830", "AUG 1830", "1830" — `after` a word ("before", "between"). */
function simple(s: string, lang: string, after = true, plCase: PlCase = "nom"): string {
  const m = /^(?:(\d{1,2}) )?(?:([A-Z]{3}) )?(\d{3,4})$/.exec(s.trim());
  if (!m) return s;
  const month = m[2] ? MONTHS.indexOf(m[2] as (typeof MONTHS)[number]) : -1;
  if (month < 0) return m[3]!;
  const date = new Date(Date.UTC(2000, month, m[1] ? Number(m[1]) : 1));
  date.setUTCFullYear(Number(m[3]));
  return format(lang, date, m[1] ? "day" : after ? "monthafter" : "month", plCase);
}

/** A GEDCOM date as a person says it: "31. 8. 1830", "asi 1830", "před 1853", "mezi 1811 a 1812". */
export function humanDate(date: string | undefined, lang: string): string {
  if (!date) return "";
  const d = date.trim().toUpperCase();
  let m = /^BET (.+) AND (.+)$/.exec(d);
  if (m) return ui(lang, "ui.date.between", { a: simple(m[1]!, lang, true, "ins"), b: simple(m[2]!, lang, true, "ins") });
  m = /^FROM (.+) TO (.+)$/.exec(d);
  if (m) return ui(lang, "ui.date.fromto", { a: simple(m[1]!, lang, true, "gen"), b: simple(m[2]!, lang, true, "gen") });
  m = /^(FROM|TO|ABT|CAL|EST|BEF|AFT) (.+)$/.exec(d);
  if (m) {
    const key: Record<string, UIKey> = { FROM: "ui.date.from", TO: "ui.date.to", ABT: "ui.date.about", CAL: "ui.date.about", EST: "ui.date.about", BEF: "ui.date.before", AFT: "ui.date.after" };
    const plCase: Record<string, PlCase> = { BEF: "ins", AFT: "loc" };
    return ui(lang, key[m[1]!]!, { date: simple(m[2]!, lang, true, plCase[m[1]!] ?? "gen") });
  }
  return simple(d, lang, false);
}

/** What "this year" is measured by: a test sets a fixed day (its CLI runs in the same process), strom the clock. */
export const humanClock: { now?: () => number } = {};

/** A day of the research (an ISO time): "25. 9.", with the year when it is not this one. */
export function humanDay(iso: string, lang: string): string {
  const d = new Date(iso);
  const year = new Date((humanClock.now ?? Date.now)()).getUTCFullYear();
  return format(lang, d, d.getUTCFullYear() === year ? "daymonth" : "day");
}

/** The day of a moment on this computer's clock, not of UTC: what was made after midnight here is of today. */
export function humanDayHere(iso: string, lang: string): string {
  const d = new Date(iso);
  return humanDay(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString(), lang);
}

/** A moment of the research (an ISO time) on this computer's clock: "3. 10. 23:01" — which of a day's sends it was. */
export function humanWhen(iso: string, lang: string): string {
  const d = new Date(iso);
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return `${humanDayHere(iso, lang)} ${time}`;
}

/** An amount in US dollars (what the agents' providers bill). */
export function humanCost(usd: number, lang: string): string {
  try {
    return new Intl.NumberFormat(lang === "en" ? "en-GB" : lang, { style: "currency", currency: "USD" }).format(usd);
  } catch {
    return `$${usd.toFixed(2)}`;
  }
}

const EVENTS: Record<string, UIKey> = {
  BIRT: "ui.ev.BIRT",
  CHR: "ui.ev.CHR",
  BAPM: "ui.ev.CHR",
  DEAT: "ui.ev.DEAT",
  BURI: "ui.ev.BURI",
  CREM: "ui.ev.CREM",
  MARR: "ui.ev.MARR",
  MARB: "ui.ev.MARB",
  ENGA: "ui.ev.ENGA",
  DIV: "ui.ev.DIV",
  OCCU: "ui.ev.OCCU",
  RESI: "ui.ev.RESI",
  EDUC: "ui.ev.EDUC",
  RELI: "ui.ev.RELI",
  TITL: "ui.ev.TITL",
  CENS: "ui.ev.CENS",
  CONF: "ui.ev.CONF",
  EMIG: "ui.ev.EMIG",
  IMMI: "ui.ev.IMMI",
  NATU: "ui.ev.NATU",
  PROB: "ui.ev.PROB",
  WILL: "ui.ev.WILL",
};

/** The catalog key of a kind of fact; none for a kind it has no word for (an EVEN, a custom tag). */
export const eventKey = (kind: string): UIKey | undefined => EVENTS[kind];

/** The name of a kind of fact: "narození", "křest"; an EVEN by its own label. */
export function eventName(kind: string, lang: string, label?: string): string {
  const key = EVENTS[kind];
  return key ? ui(lang, key) : (label ?? kind);
}

const STATUS: Record<string, UIKey> = { proven: "ui.st.proven", probable: "ui.st.probable", possible: "ui.st.possible", lead: "ui.st.lead", disproven: "ui.st.disproven" };

/** How sure a fact is, in the words of the Strom app: "doložené", "vodítko". */
export function statusName(status: string, lang: string): string {
  const key = STATUS[status];
  return key ? ui(lang, key) : status;
}

/** A generation of ancestors: 2 the parents, 3 the grandparents, …; farther by its number. */
export function generationName(g: number, lang: string): string {
  const key: Record<number, UIKey> = { 2: "ui.gen.2", 3: "ui.gen.3", 4: "ui.gen.4", 5: "ui.gen.5" };
  return key[g] ? ui(lang, key[g]!) : ui(lang, "ui.gen.n", { n: g });
}

/** Where a fact happened: the place, with the house when the record gives it. */
export function humanPlace(place: string | undefined, house: string | undefined, lang: string): string {
  if (!house) return place ?? "";
  // a house written with its own word ("č. 7", "Nr. 12") as it is: never "č. č. 7"
  if (houseHasWord(house)) return [place, house].filter(Boolean).join(" ");
  return ui(lang, "ui.card.house", { place: place ?? "", house }).replace(/^[,\s]+/, "");
}

/** The words of a person's name, folded: what a text that names them may decline ("Václava" for Václav). */
function nameWords(p: Person): string[] {
  return foldText(displayName(p)).split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w.length >= 2);
}

/** Does a word name one of these (its stem: the first letters but the last, five at most)? */
function namesOne(word: string, names: string[]): boolean {
  return names.some((n) => {
    const k = Math.min(5, Math.max(2, n.length - 1));
    return word.length >= k && word.slice(0, k) === n.slice(0, k);
  });
}

/** The words of a person's given name, folded; none given: the words of their whole name. */
function givenWords(p: Person): string[] {
  const given = foldText(currentName(p).given).split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => w.length >= 2);
  return given.length ? given : nameWords(p);
}

/** Can each partner be told by a word of their own (no word naming two of them)? */
function eachByOwnWord(words: string[], partners: string[][], used: Set<number> = new Set()): boolean {
  if (!partners.length) return true;
  const [names, ...rest] = partners;
  return words.some((w, i) => !used.has(i) && namesOne(w, names!) && eachByOwnWord(words, rest, new Set([...used, i])));
}

/**
 * Whether the text before a person's ID ends with their name (the two words before it, declined too); before a family's,
 * with the given names of all its partners, each by a word of its own (two words each and a word between them: "Jan +
 * Anna F0001", "Jana Lhotáka a Anny Lhotové F0001") — a surname two partners share never names both.
 */
function namedBefore(tree: Tree, id: string, before: string): boolean {
  const r = tree.get<Person | Family>(id);
  const people = r?.type === "person" ? [r] : r?.type === "family" ? r.partners.map((x) => tree.get<Person>(x)).filter((x): x is Person => x?.type === "person") : [];
  if (!people.length) return false;
  // the words before the ID (letters only, none of them an ID)
  const words = foldText(before.slice(-60 * people.length)).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).slice(-3 * people.length + 1).filter((w) => !/^[pfsbn]\d{4,}$/u.test(w));
  if (people.length === 1) return words.slice(-2).some((w) => namesOne(w, nameWords(people[0]!)));
  return eachByOwnWord(words, people.map(givenWords));
}

/** A person or a family of the research by name with its ID: "Jan Lhoták (P0001)", "Jan Lhoták + Anna Lhotová (F0001)". */
export function whoSaid(tree: Tree, id: string): string {
  const r = tree.get<Person | Family>(id);
  if (r?.type === "person") return `${displayName(r)} (${id})`;
  if (r?.type === "family") {
    const names = r.partners.map((p) => tree.get<Person>(p)).filter((p): p is Person => p?.type === "person").map(displayName);
    return names.length ? `${names.join(" + ")} (${id})` : id;
  }
  return id;
}

/**
 * What an agent wrote of a hypothesis (its question, a variant's claim), for the person: the people and families it
 * names by ID by their names with the ID, as the tree's changes beside it say them ("syn P0118" → "syn Jan Lhoták
 * (P0118)"). A person's ID right after their name keeps the name as written ("Jana Lhotáka P0118", "… [P0118]" →
 * "Jana Lhotáka (P0118)"); an ID the research has not stays as it is.
 */
export function humanClaim(tree: Tree, text: string): string {
  return text.replace(/([[(])?(?<![\p{L}\p{M}\p{N}])([PF]\d{4,})(?![\p{L}\p{M}\p{N}])([\])])?/gu, (all: string, open: string | undefined, id: string, close: string | undefined, at: number) => {
    const r = tree.get<Person | Family>(id);
    if (r?.type !== "person" && r?.type !== "family") return all;
    // one bracket alone is the text's own: kept around what is said
    const paired = !!open && !!close && (open === "[") === (close === "]");
    const [lead, tail] = paired ? ["", ""] : [open ?? "", close ?? ""];
    return `${lead}${namedBefore(tree, id, text.slice(0, at)) ? `(${id})` : whoSaid(tree, id)}${tail}`;
  });
}

/**
 * What the agent wrote into a task, for the user: the records it names by ID by their names ("S0001" → its title).
 * `asWritten`: a person's ID right after their name in the text stays the bare ID in brackets ("Václava Nováka P0001" →
 * "Václava Nováka [P0001]"), never the name said twice — the short lines of What waits. A person's ID in brackets right
 * after their name, as strom writes it ("Karel Němec [P0001]"), stays as it is either way.
 */
export function humanTask(tree: Tree, text: string, lang: string, o: { asWritten?: boolean } = {}): string {
  const named = (id: string, before: string): boolean => namedBefore(tree, id, before);
  const name = (id: string): string => {
    const r = tree.get<Person | Family | Source | RecordSet | Session>(id);
    if (!r) return id;
    if (r.type === "session") return ui(lang, "ui.plan.session", { day: humanDay(r.started, lang) });
    if (r.type === "person") return `${displayName(r)} [${r.id}]`;
    if (r.type === "family") return r.partners.map((x) => tree.get<Person>(x)).filter((x): x is Person => !!x).map(displayName).join(" & ") || id;
    return r.title;
  };
  // A list of IDs as a list of names, each once (two sessions of one day read as one).
  // already in brackets ("… [F0001]"): the bare ID inside them, never "[[F0001]]"
  const names = (ids: string, at: number, bracketed = false): string =>
    o.asWritten && !ids.includes(",") && named(ids, text.slice(0, at)) ? (bracketed ? ids : `[${ids}]`) : [...new Set(ids.split(", ").map(name))].join(", ");
  return text.replace(/(\[)?\b([PFSBN]\d{4,}\b(?:, [PFSBN]\d{4,}\b)*)(\])?/g, (all: string, open: string | undefined, ids: string, close: string | undefined, at: number) => {
    // a person's ID in brackets as strom writes it ("Karel Němec [P0001]"): kept after their name, else their name in its place
    if (open && close && !ids.includes(",") && tree.get<Person>(ids)?.type === "person") return named(ids, text.slice(0, at)) ? all : name(ids);
    return `${open ?? ""}${names(ids, at + (open ? 1 : 0), !!open && !!close)}${close ?? ""}`;
  });
}

/**
 * What of the facts waiting to be verified against their originals waits for the person (spec 065 K6.9), after the
 * count: " (for the scans: 3, for an archive's permission: 1)" — nothing when nothing does.
 */
export function verifyWaitsMore(lang: string, c: { images: number; permission: number }): string {
  const parts = [c.images ? ui(lang, "ui.verify.waits.images", { n: c.images }) : undefined, c.permission ? ui(lang, "ui.verify.waits.permission", { n: c.permission }) : undefined].filter(Boolean);
  return parts.length ? ` (${parts.join(", ")})` : "";
}
