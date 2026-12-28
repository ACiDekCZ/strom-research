// The texts that go out with a task handed over (spec 201 U2b), and what is still in them of the living: the names of
// the living are taken out by rules (gedcom/livingtexts.ts), and rules miss some — a shortened couple ("P. a J.
// Lhotákovi"), a wife named between two words, a pet form, a Latin case. Here nothing is changed:
// the preview shows the person where a living one may still be named, before the file is made. It only points; what it
// does not find (a living person who is not in the tree, a description without a name) only reading the texts tells.

import crypto from "node:crypto";
import type { AnyRecord, Family, Person } from "./model.ts";
import type { Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";
import { FIELDS, OFF, citedBy, namedPerson, type Living, type Rule, type Table } from "./handfields.ts";
import { addPartners, type NamedPerson } from "../gedcom/livingtexts.ts";
import { familyForms } from "../gedcom/livingpairs.ts";
import { otherGivenCases } from "./givennames.ts";
import { foldWord, nameTokens, wordsOf, type NameToken } from "./nameforms.ts";
import { validateRecord } from "./validate.ts";

/** A text of a record that goes: whose, where in it. */
export interface OutText {
  id: string;
  /** The field, an item by its own number ("events.E0012.note") or its order from 1 ("notes.2.text"). */
  path: string;
  /** Written by someone, the words of a record, a file's name, an address. */
  kind: "free" | "record" | "name" | "url";
  text: string;
}

const KINDS: Partial<Record<Rule, OutText["kind"]>> = { T: "free", W: "record", N: "name", U: "url" };
/** Values rather than sentences: a day, a place — shown among the texts to nobody. */
const VALUES = new Set(["place", "date", "from", "to", "years", "places", "surnames", "where", "label", "role"]);

/** Every text of the records, in their order. */
export function textsOf(records: readonly AnyRecord[]): OutText[] {
  const out: OutText[] = [];
  const walk = (id: string, v: unknown, rule: Rule | Table | undefined, at: string[]): void => {
    if (typeof v === "string") {
      const kind = typeof rule === "string" ? KINDS[rule] : undefined;
      if (kind && v.trim()) out.push({ id, path: at.join("."), kind, text: v });
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(id, x, rule, [...at, typeof (x as { id?: unknown })?.id === "string" ? (x as { id: string }).id : String(i + 1)]));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(id, x, typeof rule === "object" ? rule[k] : rule, [...at, k]);
  };
  for (const r of records) for (const [k, v] of Object.entries(r)) walk(r.id, v, (FIELDS[r.type] as Table)[k], [k]);
  return out;
}

/** The field a text is in, without the numbers of its items. */
const field = (t: OutText): string => t.path.split(".").filter((x) => !/^(?:\d+|[A-Z]\d+)$/u.test(x)).at(-1)!;

/** The texts a person reads through before they go: sentences and names, no day, no place, no address. */
export const sentences = (texts: readonly OutText[]): OutText[] => texts.filter((t) => t.kind !== "url" && !VALUES.has(field(t)));

/** What a text is, for a person: the record and the field ("source.note", "task.what"). */
export function textKind(type: string, t: OutText): string {
  const at = t.path.split(".").filter((x) => !/^(?:\d+|[A-Z]\d+)$/u.test(x));
  if (at.at(-1) === "text" && at.at(-2) === "notes") at.splice(-2, 2, "note");
  return [type, ...at].join(".");
}
/** The kind of a note kept as a file beside the sources (texts/ of the package). */
export const NOTE_KIND = "file.note";

/** A text of a record as the app names it: another text, another key — what was read or left here is that text alone. */
export const textKey = (kind: string, id: string, text: string): string => crypto.createHash("sha256").update(`${kind}\n${id}\n${text}`).digest("hex").slice(0, 16);

/** The free texts a record is whole without: a note, or what explains it. */
const EXPLAINS = new Set(["note", "reason", "reasoning", "detail", "layout", "unlocated", "why"]);

/** The record without one of its texts; none: it needs it (a transcript, a title, what a task asks). */
function without(r: AnyRecord, t: OutText): AnyRecord | undefined {
  if (t.kind !== "free") return undefined;
  const steps = t.path.split(".");
  const note = steps.at(-1) === "text" && steps.at(-3) === "notes";
  if (!note && (r.type === "task" || !EXPLAINS.has(steps.at(-1)!))) return undefined;
  const copy = structuredClone(r);
  let at: unknown = copy;
  for (const s of steps.slice(0, note ? -2 : -1)) {
    if (Array.isArray(at)) at = at.find((x) => (x as { id?: unknown })?.id === s) ?? at[Number(s) - 1];
    else at = (at as Record<string, unknown> | undefined)?.[s];
  }
  if (!at || typeof at !== "object") return undefined;
  if (note) {
    const list = at as { id?: unknown }[];
    const i = list.findIndex((x) => x.id === steps.at(-2));
    list.splice(i >= 0 ? i : Number(steps.at(-2)) - 1, 1);
  } else delete (at as Record<string, unknown>)[steps.at(-1)!];
  return validateRecord(copy).length > validateRecord(r).length ? undefined : copy;
}

/** Whether a text can stay here and its record go. */
export const droppable = (r: AnyRecord, t: OutText): boolean => !!without(r, t);

/** The records without the texts of these keys, and which of the keys were found. */
export function dropTexts(records: AnyRecord[], keys: ReadonlySet<string>): { records: AnyRecord[]; dropped: string[] } {
  const dropped = new Set<string>();
  const out = records.map((was) => {
    let r = was;
    // one at a time: an item gone moves the numbers of those behind it
    for (;;) {
      const next = textsOf([r]).flatMap((t) => {
        const key = textKey(textKind(r.type, t), r.id, t.text);
        const x = keys.has(key) ? without(r, t) : undefined;
        return x ? [{ key, x }] : [];
      })[0];
      if (!next) return r;
      dropped.add(next.key);
      r = next.x;
    }
  });
  return { records: out, dropped: [...dropped].sort() };
}

export interface Place {
  id: string;
  path: string;
  /** The words around it. */
  words: string;
  /** Where in the text (UTF-16); an address whole: its words are in escapes. */
  from: number;
  to: number;
}

export interface Leftovers {
  /**
   * Where a surname stands near the given name or the initial of a living person who bears it (or married into it); in a
   * record their own facts stand on, their given name alone too, and a dead person of the same name changes nothing.
   */
  names: (Place & { of: string[] })[];
  /** Every surname of a living person that stands alone; `dead`: some dead person of the tree bore it too. */
  surnames: { surname: string; dead: boolean; at: Place[] }[];
  /** What looks like a telephone number. */
  phones: Place[];
}

/** How many words apart a given name and a surname may stand and still be of one person. */
const NEAR = 6;
const PHONE = /(?<![\p{L}\p{N}])(?:(?:\+|00)\d{1,3}[\s\u00a0()/.-]{0,2}\d[\d\s\u00a0()/.-]{6,}\d|(?:tel|phone|mobil|handy|telefon)\p{L}*[.:\s]{1,3}\d[\d\s\u00a0()/.-]{6,}\d)/giu;
/** A number of nine digits written by threes, as a telephone without its country is ("777 123 456", "0903 123 456"); part of no longer one. */
const NINE = /(?<![\p{L}\p{N}]|[\p{L}\p{N}][/_-]|\d[\s\u00a0.,])(?:0?[2-9]\d{2})(?:[\s\u00a0.-]\d{3}){2}(?![\p{L}\p{N}]|[/_-][\p{L}\p{N}]|[\s\u00a0.,]\d{3}(?!\d))/gu;
/** The word before a number that says it is one of a book, an image or an archive (inv. č. 602 123 456), in the languages strom speaks and the archives' own. */
const OF_BOOK =
  /(?<![\p{L}\p{M}])(?:(?:sign|sygn|invent|zespół|zespoł|karton|carton|knih|kniz|book|buch|matri|sním|sken|skan|scan|imag|bild|zdję|mikrofilm|microfilm|digit|folio|stran|seite|jednac)[\p{L}\p{M}]*|inv|fond|box|kn|band|bd|vol|volume|tom|tome|tomus|img|obr|obraz|film|films|filmu|fol|str|page|pages|pag|pp|list|listu|listy|blatt|čj|ref|ark|id|dgs)[\s.:,#(]*(?:(?:č|čís\p{L}*|cis\p{L}*|no|nos|nr|num\p{L}*|núm\p{L}*)[\s.:]*)?$/iu;
/** Fields that hold where a record is, never a sentence. */
const WHERE = new Set(["locator", "callNumber", "folio", "image", "page", "signature", "fond", "archive", "pages", "sheet", "number"]);

/** Where a text has what may be a telephone number, in the order it stands there. */
function phonesIn(t: OutText): { from: number; to: number }[] {
  if (t.kind === "url") return [];
  const out = [...t.text.matchAll(PHONE)].map((m) => ({ from: m.index, to: m.index + m[0].length }));
  if (t.kind === "name" || WHERE.has(field(t))) return out;
  for (const m of t.text.matchAll(NINE)) {
    const at = { from: m.index, to: m.index + m[0].length };
    if (out.some((x) => x.from < at.to && at.from < x.to) || OF_BOOK.test(t.text.slice(0, m.index).normalize("NFC")) || /000$/u.test(m[0])) continue;
    out.push(at);
  }
  return out.sort((a, b) => a.from - b.from);
}

const around = (text: string, from: number, to: number): string => {
  const [a, z] = [Math.max(0, from - 30), Math.min(text.length, to + 30)];
  return `${a ? "…" : ""}${text.slice(a, z).replace(/\s+/gu, " ").trim()}${z < text.length ? "…" : ""}`;
};

interface Bearer {
  who: NamedPerson;
  surname: string;
  /** Recorded for the person (else a partner's). */
  own: boolean;
}

/** What may still name a living person in the texts that go to another person. */
export function leftovers(tree: Tree, texts: readonly OutText[], living: Living): Leftovers {
  const people = tree.list<Person>("person").filter((p) => !OFF(p)).map(namedPerson);
  addPartners(new Map(people.map((p) => [p.id, p])), tree.list<Family>("family").filter((f) => !OFF(f)).map((f) => f.partners));
  const forms = new Map<string, Set<string>>();
  const formsOf = (word: string): Set<string> => {
    const key = foldWord(word);
    let f = forms.get(key);
    if (!f) forms.set(key, (f = familyForms(word)));
    return f;
  };
  const bearers = { living: new Map<string, Bearer[]>(), dead: new Map<string, Bearer[]>() };
  const said = new Set(texts.flatMap((t) => nameTokens(t.text).map((x) => x.key)));
  for (const who of people) {
    const into = living.ids.has(who.id) ? bearers.living : bearers.dead;
    const add = (words: string[], own: boolean) => {
      for (const w of new Set(words)) for (const f of formsOf(w)) if (said.has(f)) into.set(f, [...(into.get(f) ?? []), { who, surname: w, own }]);
    };
    add(who.names.filter((n) => !n.other).flatMap((n) => wordsOf(n.surname)), true);
    add((who.partners ?? []).flatMap((s) => wordsOf(s)), false);
  }

  // a person is asked about at every word near a surname they bear: their given names worked out once
  const givens = new Map<NamedPerson, { forms: Set<string>; initials: Set<string>; starts: string[] }>();
  const givenOf = (who: NamedPerson) => {
    let g = givens.get(who);
    if (!g) {
      const given = who.names.flatMap((n) => wordsOf(n.given));
      const folded = given.map(foldWord);
      givens.set(who, (g = {
        forms: new Set(given.flatMap((w) => [...formsOf(w), ...otherGivenCases(w)])),
        initials: new Set(folded.map((w) => w.charAt(0))),
        starts: folded.filter((w) => [...w].length > 4).map((w) => w.slice(0, 4)),
      }));
    }
    return g;
  };
  /** Whether a word can be a given name of a person: a form of it, in another language too (Georgius of Jiří), its initial, or another shape of it (Prokopius). */
  const givenBy = (who: NamedPerson, t: NameToken, text: string): "sure" | "maybe" | undefined => {
    const g = givenOf(who);
    if ([...t.raw].length === 1) return t.cap && text[t.end] === "." && g.initials.has(t.key) ? "sure" : undefined;
    if (g.forms.has(t.key)) return "sure";
    return g.starts.some((s) => t.key.startsWith(s)) ? "maybe" : undefined;
  };

  // the records the facts of the living stand on: there a name is theirs, whoever of the dead bore it too
  const recordOf = new Map<string, NamedPerson[]>();
  for (const who of people) {
    if (!living.ids.has(who.id)) continue;
    const cites = new Set<string>();
    citedBy(tree.get<Person>(who.id), cites);
    for (const id of cites) recordOf.set(id, [...(recordOf.get(id) ?? []), who]);
  }

  const out: Leftovers = { names: [], surnames: [], phones: [] };
  const alone = new Map<string, { surname: string; dead: boolean; at: Place[] }>();
  for (const one of texts) {
    const { id, path, text, kind } = one;
    for (const { from, to } of phonesIn(one)) out.phones.push({ id, path, words: around(text, from, to), from, to });
    // an address keeps its words in escapes
    const said = kind === "url" ? decoded(text) : text;
    const tokens = nameTokens(said);
    const whose = recordOf.get(id) ?? [];
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]!;
      const theirs = bearers.living.get(t.key);
      const near = tokens.slice(Math.max(0, i - NEAR), i + NEAR + 1).filter((x) => x !== t);
      const place: Place = { id, path, words: around(said, t.start, t.end), ...(kind === "url" ? { from: 0, to: text.length } : { from: t.start, to: t.end }) };
      if (!theirs) {
        // their given name far from the surname (each in its own column) is said by itself
        const by = !t.cap || kind === "url" || [...t.raw].length === 1 ? [] : whose.filter((w) => givenBy(w, t, said) === "sure" && !near.some((x) => bearers.living.get(x.key)?.some((b) => b.who === w)));
        if (by.length) out.names.push({ ...place, of: by.map((w) => w.id).sort(idOrder) });
        continue;
      }
      const dead = bearers.dead.get(t.key) ?? [];
      // a name a dead person of the tree bears as written is theirs as well: it stays, and is no sign of a living one
      const signs = near.filter((x) => !dead.some((d) => d.own && givenBy(d.who, x, said) === "sure"));
      const of = [...new Set(theirs.filter((b) => signs.some((x) => givenBy(b.who, x, said)) || (whose.includes(b.who) && near.some((x) => givenBy(b.who, x, said) === "sure"))).map((b) => b.who.id))].sort(idOrder);
      if (of.length) out.names.push({ ...place, of });
      const own = theirs.find((b) => b.own);
      if (!own || of.length || (!t.cap && kind !== "name" && kind !== "url")) continue;
      const key = foldWord(own.surname);
      const a = alone.get(key) ?? { surname: own.surname, dead: dead.some((d) => d.own), at: [] };
      a.at.push(place);
      alone.set(key, a);
    }
  }
  out.surnames = [...alone.values()].sort((a, b) => Number(a.dead) - Number(b.dead) || a.surname.localeCompare(b.surname));
  return out;
}

function decoded(url: string): string {
  try {
    return decodeURIComponent(url.replace(/\+/gu, " "));
  } catch {
    return url;
  }
}
