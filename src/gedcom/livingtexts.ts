// The names of the living in the texts of a protected GEDCOM file (B078): a note, a story, an event, a witness or a
// source of the dead names a protected living person the way the file does ("a letter by J. L."), not whole. The rules
// are the Strom app's (its living-texts.ts), so the same text ends the same in its outputs and in this file:
// - a whole name (given name and surname in either order, the birth and the married surname, any case form, another
//   form recorded for the person), a nickname, a name written short ("J. Lhotáková", "Lhotáková J.") or with a name the
//   tree does not have ("Jitka Marie Lhotáková") and the research's number (P…): as the file names the person;
// - several people under one surname ("Jiří a Kateřina Lhotákovi", gedcom/livingpairs.ts), in the words of a record too;
// - a whole name in small letters ("jitka lhotáková"), where it is no pair of ordinary words (smallAt);
// - a woman under her partner's surname though the tree does not have it as hers ("Jitka Lhotáková" of Jitka
//   Kvrdlišová, partner Lhoták), and a given name in another language of the registers beside the surname ("Georgius
//   Lhoták" of Jiří; core/givennames.ts). Both are guesses (guessAt): whoever the file names whole and who bears the
//   name as recorded, in another language too, keeps it; a dead one who would bear it only by the same guess cannot be
//   told from the living one, and the name goes;
// - a given name or a surname alone stays, and so does a name someone the file names whole may bear as written (a dead
//   namesake, "J. Lhotáková" of a dead Josefa) — but for the number;
// - the words of a record (a transcript, a translation, a quote, a source's title): only the whole names and the
//   number, in square brackets ("[J. L.]"), so an edit of the record's words shows.
// What tells of a living person without the name stays. Judged on whole texts, never on the lines a file cuts them
// into (gedcom/privacy.ts joins and cuts them again).

import { NAME_GAP, foldWord, nameForms, nameFormsCache, nameTokens, wordsAt, wordsOf, type NameToken } from "../core/nameforms.ts";
import { otherGivenCases, otherGivenForms } from "../core/givennames.ts";
import { isListedGiven } from "../core/givennamelists.ts";
import { familyForms, givenFits, pairFinder, placeTest, type BorneName, type PairFound, type PairPiece } from "./livingpairs.ts";

/** A name of a person as the file has it: `other`, another form ("also known as"); `nickname`, one standing for them alone. */
export interface TextName {
  given: string;
  surname: string;
  other?: boolean;
  nickname?: boolean;
}

/**
 * Marks which of a person's other forms stand for them alone, as a nickname does. Another form of one word says not what
 * it is: a surname spelled otherwise begins as one of the person's surnames; any other may stand for the person.
 */
export function markNicknames(names: TextName[]): void {
  const first = (s: string) => foldWord(s).charAt(0);
  const main = names.filter((n) => !n.other);
  for (const n of names) {
    if (!n.other || n.surname || !n.given || /\s/u.test(n.given)) continue;
    if (main.some((m) => first(m.given) === first(n.given)) || !main.some((m) => m.surname && first(m.surname) === first(n.given))) n.nickname = true;
  }
}

/** A person of the whole tree, by their number in the research (P0001). */
export interface NamedPerson {
  id: string;
  sex: "M" | "F" | "U";
  names: TextName[];
  /** A woman's: the surnames of her partners, for she goes under one though her name after the marriage is not recorded. */
  partners?: string[];
}

/** Gives the women of the couples (IDs as `people` has them) the surnames of their partners; who is of no known sex too. */
export function addPartners(people: ReadonlyMap<string, NamedPerson>, couples: Iterable<readonly string[]>): void {
  for (const couple of couples) {
    for (const id of couple) {
      const p = people.get(id);
      if (!p || p.sex === "M") continue;
      const theirs = couple.flatMap((x) => (x === id ? [] : (people.get(x)?.names ?? []).filter((n) => !n.other && n.surname).map((n) => n.surname)));
      if (theirs.length) p.partners = [...new Set([...(p.partners ?? []), ...theirs])];
    }
  }
}

/** A protected person: what the file writes for them, and for their number alone. */
export interface HiddenPerson extends NamedPerson {
  to: string;
  number: string;
}

/** `free` for what someone wrote, `record` for the words of a record. */
export interface TextScrub {
  free: (text: string) => string;
  record: (text: string) => string;
  /**
   * What the research wrote of its work (core/extendedcut.ts), read more strictly: the caller's own whole names first
   * (`find`), a longer name of these rules before them, and a word of a name alone gone as "…" (`alone`, by its form).
   */
  strict: (find: Find, alone: ReadonlySet<string>) => (text: string) => string;
}

/** One way a text writes a person's whole name. */
interface NameOrder {
  who: NamedPerson;
  /** What the file writes; null: it names the person whole. */
  to: string | null;
  words: string[];
  /** Which of the words are of the surname (its gender is compared). */
  surname: boolean[];
  /** The word a comma may stand after ("Lhotáková, Jitka": the surname's last); -1: none. */
  comma: number;
  /** The surname is a partner's the tree does not have as hers: a guess. */
  partner?: true;
  /** That surname as he bears it ("Jitka Lhoták"): only so, no case forms ("Jana Lhotáka" is Jan's). */
  bare?: true;
}

/** A name written short: given names (the first at least by its initial), then the surname. */
interface ShortName {
  who: NamedPerson;
  to: string | null;
  given: string[];
  surname: string[];
  /** The surname is a partner's (NameOrder.partner): only with a whole given name first ("Jitka Marie Lhotáková"). */
  partner?: true;
}

/** A name found in a text: its last word, where it ends, whose it is and what the file writes (null: it stays). */
export interface NameHit {
  last: number;
  end: number;
  who: string | null;
  to: string | null;
}

type FormsOf = (word: string) => ReadonlySet<string>;
export type Find = (tokens: readonly NameToken[], i: number, text: string) => NameHit | null;

/** At most so many given names (words or initials) before a surname are read as one name. */
const GIVENS_MAX = 3;
/** A person's number in the research. */
const RESEARCH_NUMBER = /^P\d{1,9}$/u;

/** The names a person goes by, each as its words: given names, surnames, the forms standing for the whole name, nicknames. */
function namesOf(p: NamedPerson): { given: string[][]; surnames: string[][]; whole: string[][]; nicknames: string[][] } {
  const lists = { given: [] as string[][], surnames: [] as string[][], whole: [] as string[][], nicknames: [] as string[][] };
  const add = (to: keyof typeof lists, words: string[]) => {
    const key = words.map(foldWord).join(" ");
    if (words.length && !lists[to].some((x) => x.map(foldWord).join(" ") === key)) lists[to].push(words);
  };
  for (const n of p.names) {
    if (!n.other) {
      add("given", wordsOf(n.given));
      add("surnames", wordsOf(n.surname));
      continue;
    }
    const words = wordsOf(n.given, n.surname);
    if (n.nickname) add("nicknames", words);
    if (words.length > 1) add("whole", words);
    else {
      // one word: another given name or another surname (a form does not say which); a name after the house ("U Kovářů"),
      // which has more words than one as written, no given name
      if (!/\s/u.test(n.given.trim())) add("given", words);
      add("surnames", words);
    }
  }
  return lists;
}

/** The ways a text writes a person's whole name. */
function ordersOf(who: NamedPerson, to: string | null): NameOrder[] {
  const { given, surnames, whole } = namesOf(who);
  const out: NameOrder[] = [];
  const seen = new Set<string>();
  const add = (parts: { w: string[]; s: boolean }[], comma = -1) => {
    const words = parts.flatMap((p) => p.w);
    const key = words.map(foldWord).join(" ");
    if (words.length < 2 || seen.has(key)) return;
    seen.add(key);
    out.push({ who, to, words, surname: parts.flatMap((p) => p.w.map(() => p.s)), comma });
  };
  for (const g of given.flatMap((x) => (x.length > 1 ? [x, ...x.map((w) => [w])] : [x]))) {
    for (const s of surnames) {
      add([{ w: g, s: false }, { w: s, s: true }]);
      add([{ w: s, s: true }, { w: g, s: false }], s.length - 1);
      // both surnames: "Jitka Nováková Lhotáková"
      for (const s2 of surnames) if (s2 !== s) add([{ w: g, s: false }, { w: s, s: true }, { w: s2, s: true }]);
    }
  }
  for (const w of whole) {
    add([{ w, s: false }]);
    add([{ w: [...w].reverse(), s: false }]);
  }
  return out;
}

const folded = (words: readonly string[]): string => words.map(foldWord).join(" ");

/** A surname (one word) as a woman bears it: Lhoták → Lhotáková, Černý → Černá, Kowalski → Kowalska, Čapek → Čapková. */
function wifeForms(word: string): string[] {
  const w = word.normalize("NFC");
  if (/(?:ov[aá]|á)$/iu.test(w)) return [w];
  if (/ý$/iu.test(w)) return [`${w.slice(0, -1)}á`];
  if (/(?:[sc]k|dzk)[iy]$/iu.test(w)) return [`${w.slice(0, -1)}a`];
  if (/[íiů]$/iu.test(w)) return [w];
  if (/[aeouyě]$/iu.test(w)) return [`${w.slice(0, -1)}ová`];
  return [`${w}ová`, ...(/[^aeiouyáéíóúůýě]e[lkcrn]$/iu.test(w) ? [`${w.slice(0, -2)}${w.slice(-1)}ová`] : [])];
}

/** The surnames of a woman's partners as she would bear them, without those the tree has as hers. */
function wifeSurnames(partners: readonly string[], own: readonly string[][]): string[][] {
  const seen = new Set(own.map(folded));
  const out: string[][] = [];
  for (const p of partners) {
    const forms = wordsOf(p).map(wifeForms);
    // the other form of one with a fleeting "e" (Čapek, Weber) only of a surname of one word
    for (const s of forms.length === 1 ? forms[0]!.map((f) => [f]) : [forms.map((f) => f[0]!)]) {
      if (!s.length || seen.has(folded(s))) continue;
      seen.add(folded(s));
      out.push(s);
    }
  }
  return out;
}

/** The ways a text writes the name of a woman under a partner's surname the tree does not have as hers. */
function partnerOrdersOf(who: NamedPerson, to: string): NameOrder[] {
  if (!who.partners?.length) return [];
  const { given, surnames } = namesOf(who);
  const out: NameOrder[] = [];
  const add = (parts: { w: string[]; s: boolean }[], bare: boolean, comma = -1) =>
    out.push({ who, to, words: parts.flatMap((p) => p.w), surname: parts.flatMap((p) => p.w.map(() => p.s)), comma, partner: true, ...(bare ? { bare: true } : {}) });
  const hers = wifeSurnames(who.partners, surnames);
  const known = new Set([...surnames, ...hers].map(folded));
  const his = who.partners.map((p) => wordsOf(p)).filter((s) => s.length && !known.has(folded(s)));
  for (const g of given.flatMap((x) => (x.length > 1 ? [x, ...x.map((w) => [w])] : [x]))) {
    for (const [list, bare] of [[hers, false], [his, true]] as const) {
      for (const s of list) {
        add([{ w: g, s: false }, { w: s, s: true }], bare);
        add([{ w: s, s: true }, { w: g, s: false }], bare, s.length - 1);
        if (bare) continue;
        // both surnames: "Jitka Kvrdlišová Lhotáková"
        for (const own of surnames) {
          add([{ w: g, s: false }, { w: own, s: true }, { w: s, s: true }], bare);
          add([{ w: g, s: false }, { w: s, s: true }, { w: own, s: true }], bare);
        }
      }
    }
  }
  return out;
}

/** The names a list of people under one surname may give a person: their own and their partners' surname. */
function borneNamesOf(who: NamedPerson, to: string | null): BorneName[] {
  const { given, surnames } = namesOf(who);
  const known = new Set(surnames.map(folded));
  const partners = (who.partners ?? []).map((s) => wordsOf(s)).filter((s) => s.length && !known.has(folded(s)));
  return given.flatMap((g) => [...surnames, ...partners].map((surname, x): BorneName => ({
    id: who.id, to, sex: who.sex, given: g, keys: g.map(foldWord), surname, fits: (w, key) => surnameFits(w, who.sex, key),
    ...(x >= surnames.length ? { partner: true } : {}),
  })));
}

function shortNamesOf(who: NamedPerson, to: string | null): ShortName[] {
  const { given, surnames } = namesOf(who);
  // a guess is of the protected alone: nobody named whole keeps a name by it
  const partners = to === null ? [] : wifeSurnames(who.partners ?? [], surnames);
  return given.flatMap((g) => [
    ...surnames.map((s): ShortName => ({ who, to, given: g, surname: s })),
    ...partners.map((s): ShortName => ({ who, to, given: g, surname: s, partner: true })),
  ]);
}

/**
 * Whether a surname as a text writes it (`key`, folded) can be the person's: the case forms of a surname and of its
 * other gender overlap ("Jana Nováka" is Jan Novák's, "Jany Novákové" Jana Nováková's). A sex not known fits both.
 */
function surnameFits(surname: string, sex: NamedPerson["sex"], key: string): boolean {
  const w = foldWord(surname);
  if (key === w || sex === "U") return true;
  if (sex === "F") {
    if (w.length >= 6 && w.endsWith("ova")) {
      const stem = w.slice(0, -3);
      return key === stem || key === `${stem}s` || (key.startsWith(`${stem}ov`) && key !== `${stem}ovi`);
    }
    return !/á$/iu.test(surname.normalize("NFC")) || !/(?:ho|mu|ym|y|i)$/.test(key);
  }
  if (/(?:ova|ove|ovou)$/.test(key) && !/(?:ova|ove|ovou)$/.test(w)) return false;
  return !/[yi]$/.test(w) || !/(?:[ae]|ou)$/.test(key);
}

/** Whether the words `k` and `k + 1` stand together, both capitalised: one name. */
const besideName = (tokens: readonly NameToken[], k: number, text: string): boolean =>
  k >= 0 && k + 1 < tokens.length && tokens[k]!.cap && tokens[k + 1]!.cap && /^\s+$/u.test(text.slice(tokens[k]!.end, tokens[k + 1]!.start));

/** Whether a surname of an order as a text writes it can be the person's; a partner's as he bears it only so, or with an "s". */
function surnameIs(o: NameOrder, word: string, key: string): boolean {
  if (!o.bare) return surnameFits(word, o.who.sex, key);
  const w = foldWord(word);
  return key === w || key === `${w}s`;
}

/**
 * Whether the given name `k` of a guessed name can be the person's: of the person's sex, and in another language's form
 * only in the same case as the surname ("Paula Lhoták" is no genitive of Paul).
 */
function givenIs(o: NameOrder, word: string, tokens: readonly NameToken[], i: number, k: number): boolean {
  const key = tokens[i + k]!.key;
  const own = foldWord(word);
  if (key === own || otherGivenForms(word).includes(key)) return true;
  if (nameForms(word).has(key)) return givenFits(own, o.who.sex, key);
  return !o.words.some((w, x) => o.surname[x] && /[^iu]$/.test(foldWord(w)) && foldWord(w) === tokens[i + x]!.key);
}

/**
 * Whether a name stands at `i`: 2 as the person bears it, 1 in another form, 0 not. `anyLanguage`: a given name may be
 * in another language too (its forms with the name's own ones).
 */
function orderAt(o: NameOrder, tokens: readonly NameToken[], i: number, text: string, formsOf: FormsOf, anyLanguage?: FormsOf): 0 | 1 | 2 {
  if (!wordsAt(o.words.map((w, k) => (anyLanguage && !o.surname[k] ? anyLanguage(w) : formsOf(w))), tokens, i, text)) return 0;
  for (let k = 0; k < o.words.length - 1; k++) {
    if (!text.slice(tokens[i + k]!.end, tokens[i + k + 1]!.start).includes(",")) continue;
    // in a list the comma parts two people: "Eva Lhotáková, Jitka", "Lhotáková, Jitka Nováková"
    if (k !== o.comma || besideName(tokens, i - 1, text) || besideName(tokens, i + o.words.length - 1, text)) return 0;
  }
  if (o.words.every((w, k) => foldWord(w) === tokens[i + k]!.key)) return 2;
  if (!o.words.every((w, k) => !o.surname[k] || surnameIs(o, w, tokens[i + k]!.key))) return 0;
  return !anyLanguage || o.words.every((w, k) => o.surname[k] || givenIs(o, w, tokens, i, k)) ? 1 : 0;
}

const small = (s: string): string => s.normalize("NFC").toLocaleLowerCase();
/** A surname that is an adjective by its ending (Malá, Černý, Nová — not Lhotáková): beside a given name also a pair of ordinary words. */
const ADJECTIVE = /(?<!\p{L}{3}ov)[áýí]$/u;

/**
 * Whether a name stands at `i` in small letters, at least one of its words without its capital, a space between them:
 * 2 as the person bears it, 1 in another form, 0 not. With the capitals gone only the letters tell a name from ordinary
 * words, so (`strict`) they are compared with their diacritics ("daná nová" is not Dana Nová) unless the text has none,
 * and a case form only of a longer name whose surname is no adjective ("daně malé" is not Dana Malá's).
 */
function smallFit(o: NameOrder, tokens: readonly NameToken[], i: number, text: string, formsOf: FormsOf, strict: boolean): 0 | 1 | 2 {
  const n = o.words.length;
  if (i + n > tokens.length || !o.surname.includes(true) || !o.surname.includes(false)) return 0;
  let capitals = 0;
  // the last word first: the names tried begin with the first one already
  for (let k = n - 1; k >= 0; k--) {
    if (!formsOf(o.words[k]!).has(tokens[i + k]!.key)) return 0;
    if (k > 0 && !/^\s+$/u.test(text.slice(tokens[i + k - 1]!.end, tokens[i + k]!.start))) return 0;
    if (tokens[i + k]!.cap) capitals++;
  }
  if (capitals === n) return 0;
  const exact = o.words.every((w, k) => foldWord(w) === tokens[i + k]!.key);
  const own = exact || o.words.every((w, k) => !o.surname[k] || surnameIs(o, w, tokens[i + k]!.key));
  if (!own) return 0;
  if (!strict) return exact ? 2 : 1;
  const plain = o.words.every((_, k) => small(tokens[i + k]!.raw) === tokens[i + k]!.key);
  const adjective = o.words.some((w, k) => o.surname[k] && ADJECTIVE.test(small(w)));
  // "Jana malá": a given name and what is said of her
  if (capitals && adjective) return 0;
  if (exact) return plain || o.words.every((w, k) => small(w) === small(tokens[i + k]!.raw)) ? 2 : 0;
  if (adjective) return 0;
  return o.words.every((w, k) => w.length >= (o.surname[k] ? 5 : 4) && (plain || small(tokens[i + k]!.raw).startsWith(small(w).slice(0, Math.max(3, w.length - 2))))) ? 1 : 0;
}

/** A word written whole in capitals. */
const inCapitals = (raw: string): boolean => /^(?:\p{Lu}\p{M}*){2,}$/u.test(raw);

/** An initial with its full stop ("J.", "Ch."). */
const isInitial = (t: NameToken, text: string): boolean => t.cap && text[t.end] === "." && (t.key.length === 1 || t.key === "ch");

/** What `of` says of a word, each worked out once. */
const cached = (of: (word: string) => Set<string>): FormsOf => {
  const cache = new Map<string, Set<string>>();
  return (w) => cache.get(w) ?? cache.set(w, of(w)).get(w)!;
};

const pushTo = <T>(map: Map<string, T[]>, key: string, value: T): void => {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
};

/**
 * The scrubbers of a protected file's texts: `hidden`, the living it protects or leaves out (the whole tree's, those
 * outside a cut too); `kept`, everybody it names whole. Undefined where nobody is protected.
 */
export function livingTextScrub(hidden: readonly HiddenPerson[], kept: readonly NamedPerson[]): TextScrub | undefined {
  if (!hidden.length) return undefined;
  const formsOf = nameFormsCache();
  const tableOf = cached(otherGivenCases);
  const anyLanguage = cached((w) => new Set([...formsOf(w), ...tableOf(w)]));
  const refs = new Map(hidden.filter((h) => RESEARCH_NUMBER.test(h.id)).map((h) => [h.id, h]));

  // the protected names by the forms of their first word, the short ones by those of the surname; the names of the
  // others by the first letter of theirs (the case forms change only a name's end) — once a text needs them
  const orders = new Map<string, NameOrder[]>();
  const guessed = new Map<string, NameOrder[]>();
  const short = new Map<string, ShortName[]>();
  const nicknames = new Map<string, { who: string; to: string; words: string[] }[]>();
  const keptOrders = new Map<string, NameOrder[]>();
  const keptShort = new Map<string, ShortName[]>();
  // for the lists under one surname: the protected by the forms of their surname, the others by its first letter, the
  // protected given names in their forms
  const borne = { hidden: new Map<string, BorneName[]>(), kept: new Map<string, BorneName[]>() };
  const givenForms = new Set<string>();
  // a word every name of a protected person has: a form of a surname, the first word of a name without one; a text with
  // none of them (most) is not read further
  const signs = new Set<string>();
  const signed = new Set<string>();
  const sign = (word: string) => {
    if (signed.has(word)) return;
    signed.add(word);
    for (const f of formsOf(word)) signs.add(f);
  };
  const signOf = (o: NameOrder) => sign(o.words[Math.max(0, o.surname.indexOf(true))]!);
  let built = false;
  const build = () => {
    built = true;
    const byForms = <T>(map: Map<string, T[]>, word: string, value: T, forms: FormsOf = formsOf) => {
      for (const f of forms(word)) pushTo(map, f, value);
    };
    const guess = (o: NameOrder) => {
      signOf(o);
      byForms(guessed, o.words[0]!, o, o.surname[0] ? formsOf : anyLanguage);
    };
    // a nickname that is someone's plain name ("Jitka") is a given name alone: it stays
    const plain = new Set<string>();
    for (const h of hidden) {
      for (const o of ordersOf(h, h.to)) {
        signOf(o);
        byForms(orders, o.words[0]!, o);
        if (o.surname.includes(true) && o.words.some((w, k) => !o.surname[k] && tableOf(w).size)) guess(o);
      }
      for (const o of partnerOrdersOf(h, h.to)) guess(o);
      for (const s of shortNamesOf(h, h.to)) {
        sign(s.surname[0]!);
        byForms(short, s.surname[0]!, s);
      }
      for (const b of borneNamesOf(h, h.to)) {
        for (const f of familyForms(b.surname[0]!)) pushTo(borne.hidden, f, b);
        for (const g of b.given) for (const f of anyLanguage(g)) givenForms.add(f);
      }
      for (const n of h.names) if (!n.other) for (const w of wordsOf(n.given, n.surname)) plain.add(foldWord(w));
    }
    for (const p of kept) {
      for (const o of ordersOf(p, null)) pushTo(keptOrders, foldWord(o.words[0]!).charAt(0), o);
      for (const s of shortNamesOf(p, null)) pushTo(keptShort, foldWord(s.surname[0]!).charAt(0), s);
      for (const b of borneNamesOf(p, null)) pushTo(borne.kept, foldWord(b.surname[0]!).charAt(0), b);
      for (const n of p.names) for (const w of wordsOf(n.given, n.surname)) plain.add(foldWord(w));
    }
    for (const h of hidden) for (const words of namesOf(h).nicknames) if (words.length > 1 || !plain.has(foldWord(words[0]!))) byForms(nicknames, words[0]!, { who: h.id, to: h.to, words });
    for (const map of [borne.hidden, nicknames]) for (const f of map.keys()) signs.add(f);
    for (const map of [orders, guessed]) for (const list of map.values()) list.sort((a, b) => b.words.length - a.words.length);
  };

  /** The names of those the file names whole by the first letter of a given name in any language too: only a guess asks. */
  let keptAny: Map<string, NameOrder[]> | undefined;
  const keptInAny = (key: string): readonly NameOrder[] => {
    if (!keptAny) {
      keptAny = new Map();
      for (const o of new Set([...keptOrders.values()].flat())) {
        const first = o.words[0]!;
        for (const l of new Set([first, ...(o.surname[0] ? [] : otherGivenForms(first))].map((w) => foldWord(w).charAt(0)))) pushTo(keptAny, l, o);
      }
    }
    return keptAny.get(key.charAt(0)) ?? [];
  };

  /** Whether a word is anybody's given name, of the tree or of the lists; the forms of those named whole once a place may stand there. */
  let keptGiven: Set<string> | undefined;
  const isName = (key: string): boolean => {
    if (givenForms.has(key) || isListedGiven(key)) return true;
    if (!keptGiven) {
      const words = new Set(kept.flatMap((p) => p.names.filter((n) => !n.other).flatMap((n) => wordsOf(n.given))));
      keptGiven = new Set([...words].flatMap((w) => [...anyLanguage(w)]));
    }
    return keptGiven.has(key);
  };
  const isPlace = placeTest(isName);

  /** The longest protected whole name at `i`, unless someone named whole bears what is written there. */
  const wholeAt: Find = (tokens, i, text) => {
    let hit: { o: NameOrder; fit: 1 | 2 } | undefined;
    for (const o of orders.get(tokens[i]!.key) ?? []) {
      if (hit && (o.words.length < hit.o.words.length || hit.fit === 2)) break;
      const fit = orderAt(o, tokens, i, text, formsOf);
      if (fit && (!hit || fit > hit.fit)) hit = { o, fit };
    }
    if (!hit) return null;
    const last = i + hit.o.words.length - 1;
    // a kept name over the same words, or a longer one around them ("Marie Jitka Lhotáková")
    for (let j = i; j >= 0 && j >= i - 2; j--) {
      for (const k of keptOrders.get(tokens[j]!.key.charAt(0)) ?? []) {
        const end = j + k.words.length - 1;
        if (end < last) continue;
        const fit = orderAt(k, tokens, j, text, formsOf);
        if (fit && (end > last || j < i || fit >= hit.fit)) return { last: end, end: tokens[end]!.end, who: null, to: null };
      }
    }
    return { last, end: tokens[last]!.end, who: hit.o.who.id, to: hit.o.to };
  };

  /** A protected name as nobody recorded it (a partner's surname, a given name in another language), unless someone named whole bears it. */
  const guessAt: Find = (tokens, i, text) => {
    const o = guessed.get(tokens[i]!.key)?.find((x) => orderAt(x, tokens, i, text, formsOf, anyLanguage));
    if (!o) return null;
    const last = i + o.words.length - 1;
    for (let j = i; j >= 0 && j >= i - 2; j--) {
      for (const k of keptInAny(tokens[j]!.key)) {
        const end = j + k.words.length - 1;
        if (end >= last && orderAt(k, tokens, j, text, formsOf, anyLanguage)) return { last: end, end: tokens[end]!.end, who: null, to: null };
      }
    }
    return { last, end: tokens[last]!.end, who: o.who.id, to: o.to };
  };

  /** A protected whole name at `i`, as recorded or guessed: the longer of the two. */
  const nameAt: Find = (tokens, i, text) => {
    const sure = wholeAt(tokens, i, text);
    if (sure && sure.to === null) return sure;
    const more = guessAt(tokens, i, text);
    return more && (!sure || more.last > sure.last) ? more : sure;
  };

  /** A protected name written short at `i`, unless someone named whole may be written so. */
  const shortAt: Find = (tokens, i, text) => {
    const gap = (k: number) => text.slice(tokens[k]!.end, tokens[k + 1]!.start);
    const goesOn = (k: number) => k + 1 < tokens.length && tokens[k + 1]!.cap && (isInitial(tokens[k]!, text) ? /^\.\s*$/u : /^\s+$/u).test(gap(k));
    const surnameAt = (n: ShortName, at: number) => wordsAt(n.surname.map(formsOf), tokens, at, text) && n.surname.every((w, k) => surnameFits(w, n.who.sex, tokens[at + k]!.key));
    const isGiven = (n: ShortName, k: number, t: NameToken) => k < n.given.length && (isInitial(t, text) ? foldWord(n.given[k]!).startsWith(t.key) : formsOf(n.given[k]!).has(t.key));
    const named = (given: readonly NameToken[], at: number): ShortName | undefined => {
      const key = tokens[at]!.key;
      const n = short.get(key)?.find((x) => !(x.partner && isInitial(given[0]!, text)) && isGiven(x, 0, given[0]!) && surnameAt(x, at));
      return n && !(keptShort.get(key.charAt(0)) ?? []).some((x) => given.every((t, k) => isGiven(x, k, t)) && surnameAt(x, at)) ? n : undefined;
    };
    // "OTA A MALÁ ÚLEHLA": in capitals an "A" with no full stop, before an adjective of a place, is the word "and", not a
    // middle initial. "OTA A ÚLEHLA" can be either and stays a name, as does an "A" before a given name or a protected surname
    const isAnd = (k: number): boolean =>
      k > i && k + 1 < tokens.length && tokens[k]!.raw === "A" && !isInitial(tokens[k]!, text) && inCapitals(tokens[k - 1]!.raw) && inCapitals(tokens[k + 1]!.raw) &&
      !short.has(tokens[k + 1]!.key) && isPlace(tokens[k + 1]!.raw, tokens[k + 1]!);
    const t = tokens[i]!;
    // "M. J. Lhotáková" is read from its first initial only
    const inside = i > 0 && isInitial(tokens[i - 1]!, text) && /^\.\s*$/u.test(gap(i - 1));
    const given: NameToken[] = [];
    for (let k = i; !inside && given.length < GIVENS_MAX && k < tokens.length; k++) {
      given.push(tokens[k]!);
      if (!goesOn(k) || isAnd(k)) break;
      const n = given.length > 1 || isInitial(t, text) ? named(given, k + 1) : undefined;
      if (n) {
        const last = k + n.surname.length;
        return { last, end: tokens[last]!.end, who: n.who.id, to: n.to };
      }
    }
    // the surname first: "Lhotáková J.", "Lhotáková, J. M." — not in a list ("Eva Lhotáková, J. Veselý")
    for (const n of short.get(t.key) ?? []) {
      const at = i + n.surname.length - 1;
      const first = tokens[at + 1];
      if (!first || !isInitial(first, text) || !NAME_GAP.test(gap(at)) || !surnameAt(n, i)) continue;
      if (gap(at).includes(",") && i > 0 && tokens[i - 1]!.cap && /^\.?\s+$/u.test(gap(i - 1))) continue;
      const after = [first];
      let last = at + 1;
      for (; after.length < GIVENS_MAX && goesOn(last) && isInitial(tokens[last + 1]!, text); last++) after.push(tokens[last + 1]!);
      const who = named(after, i);
      if (who) return { last, end: tokens[last]!.end + 1, who: who.who.id, to: who.to };
    }
    return null;
  };

  const pairAt = pairFinder((key) => borne.hidden.get(key) ?? [], (key) => borne.kept.get(key.charAt(0)) ?? [], (key) => givenForms.has(key), isPlace, formsOf, tableOf);

  /** A protected whole name in small letters at `i`, unless someone named whole may be written so. */
  const smallAt: Find = (tokens, i, text) => {
    let hit: { o: NameOrder; fit: 1 | 2 } | undefined;
    for (const list of [orders, guessed]) {
      for (const o of list.get(tokens[i]!.key) ?? []) {
        if (list === guessed && !o.partner) continue;
        if (hit && (o.words.length < hit.o.words.length || hit.fit === 2)) break;
        const fit = smallFit(o, tokens, i, text, formsOf, true);
        if (fit && (!hit || fit > hit.fit)) hit = { o, fit };
      }
    }
    if (!hit) return null;
    const { o, fit } = hit;
    const least = o.partner ? 1 : fit;
    if ((keptOrders.get(tokens[i]!.key.charAt(0)) ?? []).some((k) => k.words.length >= o.words.length && smallFit(k, tokens, i, text, formsOf, false) >= least)) return null;
    const last = i + o.words.length - 1;
    return { last, end: tokens[last]!.end, who: o.who.id, to: o.to };
  };

  const nicknameAt: Find = (tokens, i, text) => {
    for (const n of nicknames.get(tokens[i]!.key) ?? []) {
      if (!wordsAt(n.words.map(formsOf), tokens, i, text)) continue;
      const last = i + n.words.length - 1;
      return { last, end: tokens[last]!.end, who: n.who, to: n.to };
    }
    return null;
  };

  /**
   * Where the person's name starts right before their number in brackets ("J. Lhotáková (P0103)", also of a dead
   * namesake): the words of their name or their initials with a full stop, not yet written out (from `at`).
   */
  const nameBefore = (tokens: readonly NameToken[], i: number, text: string, at: number, who: HiddenPerson): number | undefined => {
    const words = wordsOf(...who.names.filter((n) => !n.other).flatMap((n) => [n.given, n.surname]));
    const initials = new Set(words.map((w) => foldWord(w).charAt(0)));
    let from: number | undefined;
    let next = tokens[i]!.start;
    let gap = /^\s*\(\s*$/u;
    for (let j = i - 1; j >= 0; j--) {
      const t = tokens[j]!;
      if (t.start < at || !t.cap) break;
      const between = text.slice(t.end, next);
      const initial = [...t.raw].length === 1 && initials.has(t.key);
      if (initial && !between.startsWith(".")) break;
      if (!gap.test(initial ? between.slice(1) : between) || !(initial || words.some((w) => formsOf(w).has(t.key)))) break;
      from = next = t.start;
      gap = NAME_GAP;
    }
    return from;
  };

  /** Whether the word at `i` is of a name written short right before the person's number in brackets, which goes with it ("J. Lhotáková (P0103)"). */
  const shortAhead = (tokens: readonly NameToken[], i: number, text: string, at: number): boolean => {
    for (let j = i + 1; j < tokens.length; j++) {
      const t = tokens[j]!;
      const between = text.slice(tokens[j - 1]!.end, t.start);
      const ref = refs.get(t.raw);
      if (ref && /^\.?\s*\(\s*$/u.test(between) && /^\s*\)/u.test(text.slice(t.end))) {
        const from = nameBefore(tokens, j, text, at, ref);
        return from !== undefined && from <= tokens[i]!.start && tokens.some((x, k) => k < j && x.start >= from && [...x.raw].length === 1);
      }
      if (!t.cap || !NAME_GAP.test(between.replace(/^\./u, ""))) return false;
    }
    return false;
  };

  /** A text through the rules: names and numbers of the protected as `write` has them. */
  const through = (find: Find, write: (to: string) => string, oneStop: boolean, alone?: ReadonlySet<string>) => (text: string): string => {
    if (!text) return text;
    if (!built) build();
    const tokens = nameTokens(text);
    if (!tokens.some((t) => signs.has(t.key) || refs.has(t.raw) || alone?.has(t.key))) return text;
    let out = "";
    let at = 0;
    // the person the last replacement named, and where it ended in `out`
    let named: { who: string; end: number } | undefined;
    const put = (from: number, to: number, value: string, who: string | null) => {
      out += text.slice(at, from) + value;
      const said = value || out;
      // a replacement ending with a full stop ("J. L.") takes the sentence's own with it
      at = oneStop && said.endsWith(".") && text[to] === "." && text[to + 1] !== "." ? to + 1 : to;
      named = who ? { who, end: out.length } : undefined;
    };
    let pairs: PairFound | null = null;
    // a list needs a word that may be a protected person's surname: most texts have none
    const surnames = tokens.some((t) => t.cap && borne.hidden.has(t.key));
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]!;
      if (surnames && t.cap && !(pairs && i <= pairs.last)) pairs = pairAt(tokens, i, text) ?? pairs;
      const piece: PairPiece | undefined = pairs?.pieces.get(i);
      // one of the list who stays gets the surname, unless either word goes when alone
      if (piece && !(piece.adds !== undefined && (alone?.has(t.key) || alone?.has(foldWord(piece.adds))))) {
        if (piece.value) put(piece.from, piece.end, piece.value(write), piece.who ?? null);
        i = piece.last;
        continue;
      }
      const ref = refs.get(t.raw);
      if (ref) {
        // "J. L. (P0103)": the number right after the same person's name goes with its brackets
        const closing = /^\s*\)/u.exec(text.slice(t.end));
        const from = closing ? nameBefore(tokens, i, text, at, ref) : undefined;
        if (closing && named?.who === ref.id && named.end === out.length && /^\s*\(\s*$/u.test(text.slice(at, t.start))) {
          at = t.end + closing[0].length;
          named = { who: ref.id, end: out.length };
        } else if (closing && from !== undefined) put(from, t.end + closing[0].length, write(ref.number), ref.id);
        else put(t.start, t.end, write(ref.number), ref.id);
        continue;
      }
      const hit = (t.cap ? find(tokens, i, text) : null) ?? smallAt(tokens, i, text);
      if (!hit) {
        if (t.cap && alone?.has(t.key) && !shortAhead(tokens, i, text, at)) put(t.start, t.end, "…", null);
        continue;
      }
      if (hit.to !== null) put(t.start, hit.end, write(hit.to), hit.who);
      i = hit.last;
    }
    return out + text.slice(at);
  };
  return {
    free: through((tokens, i, text) => nameAt(tokens, i, text) ?? shortAt(tokens, i, text) ?? nicknameAt(tokens, i, text), (to) => to, true),
    record: through(nameAt, (to) => `[${to}]`, false),
    strict: (find, alone) => through((tokens, i, text) => {
      const own = find(tokens, i, text);
      if (own && own.to === null) return own;
      const more = nameAt(tokens, i, text) ?? nicknameAt(tokens, i, text);
      return own && !(more && more.last > own.last) ? own : more;
    }, (to) => to, false, alone),
  };
}
