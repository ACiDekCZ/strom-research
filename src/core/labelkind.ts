// The kind of fact an event of its own (EVEN + TYPE) names by its label: "Census", "Sčítání lidu", "Volkszählung" …

import { EVENT_KINDS } from "./model.ts";
import { foldText } from "./text.ts";
import { LABELS, labels, type LabelKey } from "../gedcom/labels.ts";
import { UI, ui, type UIKey } from "../cli/ui.ts";

const fold = (s: string | undefined) => (s ? foldText(s).replace(/\s+/g, " ").trim() : "");
/** Christening and baptism are one fact here, as in the import. */
const kindOf = (k: string) => (k === "CHR" ? "BAPM" : k);

/** The words a fact's label may name a kind of fact by (EVEN + TYPE): its tag, its name, the app's and strom's words for it. */
let labelKinds: Map<string, string> | undefined;
export function kindOfLabel(label: string | undefined): string | undefined {
  if (!labelKinds) {
    const m = new Map<string, string>();
    const set = (word: string, kind: string) => {
      const k = fold(word);
      if (k && !m.has(k)) m.set(k, kindOf(kind));
    };
    for (const [kind, name] of Object.entries(EVENT_KINDS)) {
      if (kind === "EVEN") continue;
      set(kind, kind);
      set(name, kind);
      for (const lang of ["en", "cs", "de", "pl", "sk"]) {
        if (`ui.ev.${kind}` in UI) set(ui(lang, `ui.ev.${kind}` as UIKey), kind);
        if (kind in LABELS.en) set(labels(lang)(kind as LabelKey), kind);
      }
    }
    labelKinds = m;
  }
  return label ? labelKinds.get(fold(label)) : undefined;
}

/** A census of a person: `CENS`, or an event of its own whose label names a census ("Sčítání lidu", written so by hand). */
export const isCensus = (e: { kind: string; label?: string | undefined }): boolean => e.kind === "CENS" || (e.kind === "EVEN" && kindOfLabel(e.label) === "CENS");

/**
 * The Strom app's words for what it adds of its own (its gedcomNotes in each language it runs in: en, cs, de, pl), as
 * it writes them — the TYPE of an EVEN comes back in the language the app ran in when it read our file:
 * - altBirth, altDeath ("Birth (alternative record)"): a second birth or death of ours as an event of its own;
 * - birthRecord, deathRecord ("Birth record"): its entry of a birth, a death, carrying the people of the entry.
 * A language the app adds goes here with all four.
 */
export const APP_WORDS: Record<"altBirth" | "altDeath" | "birthRecord" | "deathRecord", readonly string[]> = {
  altBirth: ["Birth (alternative record)", "Narození (alternativní záznam)", "Geburt (alternativer Eintrag)", "Urodzenie (alternatywny zapis)"],
  altDeath: ["Death (alternative record)", "Úmrtí (alternativní záznam)", "Tod (alternativer Eintrag)", "Zgon (alternatywny zapis)"],
  birthRecord: ["Birth record", "Zápis o narození", "Geburtseintrag", "Akt urodzenia"],
  deathRecord: ["Death record", "Zápis o úmrtí", "Sterbeeintrag", "Akt zgonu"],
};

let altWords: Map<string, "BIRT" | "DEAT"> | undefined;

/**
 * An alternative record of the birth or the death (spec 196 K1.1): an event of its own named as the Strom app names a
 * second birth or death (APP_WORDS altBirth, altDeath — in any of its languages, any case and accents) → BIRT, DEAT.
 */
export function altRecordOf(e: { kind: string; label?: string | undefined }): "BIRT" | "DEAT" | undefined {
  if (e.kind !== "EVEN" || !e.label) return undefined;
  altWords ??= new Map([...APP_WORDS.altBirth.map((w) => [fold(w), "BIRT"] as const), ...APP_WORDS.altDeath.map((w) => [fold(w), "DEAT"] as const)]);
  return altWords.get(fold(e.label));
}

/**
 * The names of an exhumation (spec 196 K5.1): GEDCOM has no tag for it — the Strom app writes 1 EVEN + 2 TYPE in its
 * language (en, cs, de, pl) and reads any of them, or the word exhumation, back; strom knows Slovak too.
 */
const EXHUMATION_WORDS: Record<string, string> = { en: "Exhumation", cs: "Exhumace", de: "Exhumierung", pl: "Ekshumacja", sk: "Exhumácia" };
const EXHUMATION = new Set(Object.values(EXHUMATION_WORDS).map(fold));

/** The label of an exhumation in the research's language (no word there: English) — for one the app's JSON names by its type. */
export const exhumationLabel = (lang: string): string => (Object.hasOwn(EXHUMATION_WORDS, lang) ? EXHUMATION_WORDS[lang]! : EXHUMATION_WORDS.en!);

/**
 * An exhumation: an event of its own whose label names one (EXHUMATION, any case and accents) — after a death by its
 * nature. "1 EVEN Exhumace" with no TYPE is one too (the import keeps the value as its label, and the app reads the
 * research's export of it as an exhumation — spec 196 §F, so the findings agree).
 */
export function isExhumation(e: { kind: string; label?: string | undefined; value?: string | undefined }): boolean {
  return e.kind === "EVEN" && !!e.label && EXHUMATION.has(fold(e.label));
}

/**
 * The facts of a person or a couple the Strom app has no field for: it reads them as a line of its note, named in the
 * language it ran in (its gedcomNotes.factLabels: en, cs, de, pl), "Retirement: <value> · <date> · <place>".
 */
const APP_NOTED: Record<string, readonly string[]> = {
  BLES: ["Blessing", "Požehnání", "Segnung", "Błogosławieństwo"],
  RETI: ["Retirement", "Odchod na odpočinek", "Ruhestand", "Przejście na emeryturę"],
  CAST: ["Social standing", "Společenské postavení", "Stand", "Pozycja społeczna"],
  DSCR: ["Description", "Popis", "Beschreibung", "Opis"],
  IDNO: ["Identification number", "Identifikační číslo", "Ausweisnummer", "Numer identyfikacyjny"],
  NCHI: ["Number of children", "Počet dětí", "Kinderzahl", "Liczba dzieci"],
  NMR: ["Number of marriages", "Počet sňatků", "Anzahl der Ehen", "Liczba małżeństw"],
  PROP: ["Property", "Majetek", "Besitz", "Majątek"],
  SSN: ["Social security number", "Číslo pojištěnce", "Sozialversicherungsnummer", "Numer ubezpieczenia"],
  FACT: ["Fact", "Údaj", "Angabe", "Informacja"],
};
/**
 * Of the facts it has fields for, what of them it has none for (its parser's factDetailField, compared with its 3.41.0
 * kind by kind): said in the note of their owner as a line of its own ("Birth: Cause: …"), or left out — never sent back
 * at the fact.
 */
const APP_LEAVES: Record<string, readonly string[]> = {
  BIRT: ["value", "label", "cause", "note"],
  DEAT: ["value", "label", "note"],
  MARR: ["value", "label", "cause", "age", "note"],
  DIV: ["value", "label", "cause", "age", "ages", "house", "note", "parts"],
};
/** A fact as the Strom app holds it: without what it keeps elsewhere or nowhere; undefined — the whole of it a line of a note. */
export function heldByApp<T extends { kind: string }>(f: T): T | undefined {
  if (Object.hasOwn(APP_NOTED, f.kind)) return undefined;
  if (!Object.hasOwn(APP_LEAVES, f.kind)) return f;
  return Object.fromEntries(Object.entries(f).filter(([k]) => !APP_LEAVES[f.kind]!.includes(k))) as T;
}
/** The app's words for a detail of a fact it says in a note (its gedcomNotes cause, address: en, cs, de, pl). */
const DETAIL_LABELS: Record<string, "cause" | "house"> = Object.fromEntries([
  ...["Cause", "Příčina", "Ursache", "Przyczyna"].map((w) => [fold(w), "cause"]),
  ...["Address", "Adresa", "Adresse", "Adres"].map((w) => [fold(w), "house"]),
]);
const NOTED_LABELS = new Map(Object.entries(APP_NOTED).flatMap(([kind, words]) => words.map((w) => [fold(w), kind] as const)));

/** The words of a date's months and of what stands before it, as the app writes them (en, cs, de, pl) and GEDCOM does. */
const DATE_WORDS = new Map<string, string>([
  ...["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"].map((w, i) => [w, String(i + 1)] as const),
  ...["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"].map((w, i) => [w, String(i + 1)] as const),
  ...[
    ["styczeń", "stycznia", "styczniem", "styczniu"], ["luty", "lutego", "lutym"], ["marzec", "marca", "marcem", "marcu"], ["kwiecień", "kwietnia", "kwietniem", "kwietniu"],
    ["maj", "maja", "majem", "maju"], ["czerwiec", "czerwca", "czerwcem", "czerwcu"], ["lipiec", "lipca", "lipcem", "lipcu"], ["sierpień", "sierpnia", "sierpniem", "sierpniu"],
    ["wrzesień", "września", "wrześniem", "wrześniu"], ["październik", "października", "październikiem", "październiku"], ["listopad", "listopada", "listopadem", "listopadzie"], ["grudzień", "grudnia", "grudniem", "grudniu"],
  ].flatMap((forms, i) => forms.map((w) => [fold(w), String(i + 1)] as const)),
  ...["about", "kolem", "um", "ok", "abt", "cal", "est"].map((w) => [w, "~"] as const),
  ...["before", "před", "vor", "przed", "bef"].map((w) => [fold(w), "<"] as const),
  ...["after", "po", "nach", "aft"].map((w) => [w, ">"] as const),
  ...["from", "to", "od", "do", "von", "bis", "ab", "between", "and", "mezi", "a", "zwischen", "und", "między", "bet"].map((w) => [fold(w), ""] as const),
]);
/** A date as its numbers and signs in order, whatever language it is written in; `strict`: undefined when a word of it is no date's. */
function dateSaid(text: string, strict: boolean): string | undefined {
  const out = tokensOf(text, strict);
  return out?.some((x) => /\p{N}/u.test(x)) ? out.join(" ") : undefined;
}
/** The numbers and signs of a date's text in order; `strict`: undefined when a word of it is no date's. */
function tokensOf(text: string, strict: boolean): string[] | undefined {
  const out: string[] = [];
  for (const w of fold(text).match(/[\p{L}\p{M}]+|\p{N}+|[~<>]/gu) ?? []) {
    const known = /^\p{N}/u.test(w) ? String(Number(w)) : /^[~<>]$/u.test(w) ? w : DATE_WORDS.get(w);
    if (known === undefined && strict) return undefined;
    if (known) out.push(known);
  }
  return out;
}

/**
 * Where a date that says `want` (dateSaid) can end in `l`, begun at `a` and `end` at the latest: each place given to `take`
 * as a range, any end of which says it. Read once from the left — the first word that is no date's, or is another day's,
 * ends it — so a long text costs its length once, never once for each of its words (upTo below).
 */
function dateEnds(l: string, a: number, end: number, want: string, take: (from: number, to: number) => void): void {
  const words = want.split(" ");
  const out: string[] = [];
  const says = (more: string[] | undefined) => !!more && [...out, ...more].join(" ") === want;
  // (≮ and ≯ fold into the signs a date has: "<", ">" and a mark)
  const run = /[\p{L}\p{M}\p{N}]+|[~<>≮≯]|[^\p{L}\p{M}\p{N}~<>≮≯]+/gu;
  run.lastIndex = a;
  for (let m = run.exec(l); m && m.index < end; m = run.exec(l)) {
    const text = m[0].slice(0, end - m.index);
    const word = /^[\p{L}\p{M}\p{N}]/u.test(text);
    // a character of two code units has an end beside it, never in it: up to the first such letter, which no date's word has
    for (const c of word ? text.matchAll(/[\u{10000}-\u{10FFFF}]/gu) : []) {
      for (const e of [c.index, c.index + 2]) if (e > 0 && says(tokensOf(text.slice(0, e), true))) take(m.index + e, m.index + e);
      if (/[\p{L}\p{M}]/u.test(c[0])) return;
    }
    const more = tokensOf(text, true);
    if (!more || more.some((x, i) => x !== words[out.length + i])) return;
    out.push(...more);
    // what stands between words changes nothing of the day: any end in it
    if (out.length === words.length) take(m.index + (word ? text.length : 1), m.index + text.length);
  }
}

/** What the app joins what a fact says with. */
const JOIN = " · ";
/** The dot of it: words of a fact that have one may have the whole join. */
const DOT = "·";
/** What of `l` from `a` on stands before its first dot. */
const beforeDot = (l: string, a: number): string => l.slice(a, l.indexOf(DOT, a)).trimEnd();
/** From so many parts of a line at most are words with a dot of their own looked for (the app joins six at most). */
const DOTTED_STARTS = 32;
/** So long at least is what the app has of words it cut (250 characters; one broken at its end left out). */
const NOTED_CUT = 200;

/** What appNotedLine tells of a line, whole or begun by such a one. */
export interface AppNoted {
  (line: string): boolean;
  /**
   * The longest beginning of `l` (a line as compared: NFC, its spaces one) that is such a line, where `ok` lets it end;
   * undefined — none. The same as asking of each beginning in turn, without reading the line again for each: one very
   * long note of the user's held a send of the Strom app for minutes. (A name with nothing behind it is not looked for.)
   */
  upTo(l: string, ok: (end: number) => boolean): number | undefined;
}

/**
 * Whether a line of a note is what the Strom app made of one of these facts it has no field for (APP_NOTED): its name in
 * any of the app's languages, then nothing but what the fact says — its value, note, date, place. The last line of such
 * a fact's longer note, its date and place behind it, too; and a detail it has no field for at its fact (APP_LEAVES:
 * "Birth: Cause: typhus"). A word or a day more, or another one: the user's line.
 */
export function appNotedLine(given: readonly { kind: string; date?: string | undefined }[]): AppNoted {
  const facts = given as readonly { kind: string; date?: string | undefined; [k: string]: unknown }[];
  const noted = facts.filter((f) => Object.hasOwn(APP_NOTED, f.kind));
  const key = (t: string) => t.normalize("NFC").replace(/\s+/g, " ").trim();
  // (a house's number goes to the app with its word: "čp. 14")
  const words = (f: { [k: string]: unknown }, k: string): string[] => {
    const v = f[k];
    if (typeof v !== "string") return [];
    return [v, ...(k === "house" ? Object.keys(LABELS).map((l) => `${labels(l)("house")} ${v}`) : [])];
  };
  const details = facts.flatMap((f) => (["cause", "house"] as const).filter((k) => APP_LEAVES[f.kind]?.includes(k)).flatMap((k) => words(f, k).map((v) => [k, key(v)] as const)));
  const left = new Set(details.map(([k, v]) => `${k} ${v}`));
  // (its own words may have a colon: "Cause: tyfus: druhý", "Birth: Cause: …")
  const detail = (l: string) =>
    [0, l.indexOf(": ") + 2].some((at) => {
      const m = at === 0 || (at > 1 && at <= 32) ? /^([^:]{1,30}): (.+)$/u.exec(l.slice(at)) : null;
      const what = m ? DETAIL_LABELS[fold(m[1])] : undefined;
      return !!what && left.has(`${what} ${m![2]}`);
    });
  const known = noted.map((f) => {
    const said = new Set(["value", "label", "place", "house", "cause", "age", "note"].flatMap((k) => words(f, k).flatMap((v) => [...v.split("\n"), v])).map(key).filter(Boolean));
    const dotted = new Map<string, string[]>();
    for (const v of said) {
      if (!v.includes(DOT)) continue;
      const its = dotted.get(beforeDot(v, 0));
      if (its) its.push(v);
      else dotted.set(beforeDot(v, 0), [v]);
    }
    return {
      kind: f.kind,
      date: f.date ? dateSaid(f.date.replace(/@#[^@]*@/gu, " "), false) : undefined,
      said,
      note: new Set((typeof f.note === "string" ? f.note.split("\n") : []).map(key).filter(Boolean)),
      // what it says with the app's join, or its dot, in its own words ("vysoký · modré oči"), by what stands before the first
      dotted,
    };
  });
  // (words longer than a line of the app's holds: their beginning alone)
  const begins = (x: (typeof known)[number], p: string) => p.length >= NOTED_CUT && [...x.said].some((s) => s.startsWith(p));
  const part = (x: (typeof known)[number], p: string) => p === "Y" || x.said.has(p) || begins(x, p) || (!!x.date && dateSaid(p, true) === x.date);
  /** Its words with a dot of their own that may stand in `l` at `a`. */
  const dottedAt = (x: (typeof known)[number], l: string, a: number): string[] => (x.dotted.size && l.indexOf(DOT, a) >= 0 ? (x.dotted.get(beforeDot(l, a)) ?? []) : []);
  /** So many units of `v` at most stand in `l` at `a`, up to `end`. */
  const common = (l: string, a: number, v: string, end: number): number => {
    let n = 0;
    while (n < v.length && a + n < end && v[n] === l[a + n]) n++;
    return n;
  };
  /**
   * Where the parts of what the fact says begin in `l`, from `s` on, each part before them whole: the app joins them by
   * " · ", which may be in the words of one of them too. In no order.
   */
  const starts = (x: (typeof known)[number], l: string, s: number): number[] => {
    // (a set is read in the order it is added to, while it grows)
    const out = new Set([s]);
    let n = 0;
    for (const a of out) {
      const b = l.indexOf(JOIN, a);
      if (b >= 0 && part(x, l.slice(a, b))) out.add(b + JOIN.length);
      // (a fact says a few things: no line of thousands of them is read for each again)
      if (b < 0 || n++ >= DOTTED_STARTS) continue;
      for (const v of dottedAt(x, l, a)) {
        if (l.startsWith(v, a) && l.startsWith(JOIN, a + v.length)) out.add(a + v.length + JOIN.length);
        if (v.length < NOTED_CUT) continue;
        const to = a + common(l, a, v, l.length);
        for (let e = l.indexOf(JOIN, a + NOTED_CUT); e >= 0 && e <= to; e = l.indexOf(JOIN, e + 1)) out.add(e + JOIN.length);
      }
    }
    return [...out];
  };
  const says = (x: (typeof known)[number], text: string) =>
    x.said.has(text) ||
    starts(x, text, 0).some((a, n) =>
      text.indexOf(JOIN, a) < 0 ? part(x, text.slice(a)) : n < DOTTED_STARTS && dottedAt(x, text, a).some((v) => (v.length === text.length - a || text.length - a >= NOTED_CUT) && v.startsWith(text.slice(a))),
    );
  /** The line of its note that begins `l`, alone or with the fact's other words behind it. */
  const noteAt = (x: (typeof known)[number], l: string): boolean => x.note.has(l.split(JOIN)[0]!) || dottedAt(x, l, 0).some((v) => x.note.has(v) && l.startsWith(v) && (l.length === v.length || l.startsWith(JOIN, v.length)));
  const is = (line: string): boolean => {
    const l = key(line);
    if (left.size && detail(l)) return true;
    if (!known.length) return false;
    const m = /^([^:]{1,60})(?:: ?(.*))?$/u.exec(l);
    const kind = m ? NOTED_LABELS.get(fold(m[1])) : undefined;
    if (kind && known.some((x) => x.kind === kind && (!m![2] || says(x, m![2])))) return true;
    return known.some((x) => noteAt(x, l) && says(x, l));
  };
  const upTo = (l: string, ok: (end: number) => boolean): number | undefined => {
    let best = 0;
    /** The longest of these ends that may be one (a beginning as compared has no space at its end). */
    const take = (from: number, to: number, over = 0) => {
      for (let e = to; e >= from && e > best && e > over; e--) if (l[e - 1] !== " " && ok(e)) best = e;
    };
    // a detail: what it says is known, so where it would end is too ("Birth: Cause: …", "Cause: …")
    const colon = l.indexOf(": ");
    for (const at of left.size && colon > 0 ? [colon + 2, l.indexOf(": ", colon + 2) + 2] : [])
      for (const [, v] of details) if (v && at > 1 && l.startsWith(v, at) && detail(l.slice(0, at + v.length))) take(at + v.length, at + v.length);
    /** What the fact says, from `s` on: whole, or its parts joined by " · " — only the last part may end unfinished; `over`: no end before it. */
    const fromHere = (x: (typeof known)[number], s: number, over = 0) => {
      for (const v of x.said) if (l.startsWith(v, s)) take(s + v.length, s + v.length, over);
      // the parts whole, as far as the fact says them: no beginning longer than the one after them is its
      const all = starts(x, l, s);
      // (that one, else the end of the one before it — and words with the join in them from wherever they begin)
      for (const a of all.slice(0, DOTTED_STARTS))
        for (const v of dottedAt(x, l, a)) {
          if (l.startsWith(v, a)) take(a + v.length, a + v.length, over);
          if (v.length >= NOTED_CUT) take(a + NOTED_CUT, a + common(l, a, v, l.length), over);
        }
      for (const a of [...all].sort((p, q) => p - q).slice(-2)) {
        const b = l.indexOf(JOIN, a);
        const end = b < 0 ? l.length : b + JOIN.length - 1;
        if (l[a] === "Y") take(a + 1, a + 1, over);
        for (const v of x.said) {
          if (a + v.length <= end && l.startsWith(v, a)) take(a + v.length, a + v.length, over);
          if (v.length < NOTED_CUT) continue;
          take(a + NOTED_CUT, a + common(l, a, v, end), over);
        }
        if (x.date) dateEnds(l, a, end, x.date, (from, to) => take(from, to, over));
      }
    };
    const m = /^([^:]{1,60}): ?/u.exec(l);
    const kind = m ? NOTED_LABELS.get(fold(m[1])) : undefined;
    const first = l.indexOf(JOIN);
    for (const x of known) {
      if (kind && x.kind === kind) fromHere(x, m![0].length);
      // the last line of its note, and what else it says behind it
      for (const v of x.note) if (l.startsWith(v) && (first < 0 || v.length < first + JOIN.length)) take(v.length, v.length);
      for (const v of dottedAt(x, l, 0)) if (x.note.has(v) && l.startsWith(v)) take(v.length, v.length);
      const its = first < 0 ? [] : [l.slice(0, first), ...dottedAt(x, l, 0).filter((v) => l.startsWith(v) && l.startsWith(JOIN, v.length))].filter((v) => x.note.has(v));
      if (its.length) fromHere(x, 0, Math.min(...its.map((v) => v.length)) + JOIN.length);
    }
    return best || undefined;
  };
  return Object.assign(is, { upTo });
}
