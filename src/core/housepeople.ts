// Someone of a house's history who is a person of the tree (spec 145 T36): a holder or a resident written with no
// person, of the name of a person of the tree. The people it may be (personCandidates: the same given name and surname,
// a life the years do not rule out) — for the user to pick from — and the one it is for certain (sureOf: the name and a
// spouse the record names, or their years and a fact of theirs in this very house; the municipality alone tells no one
// from a namesake; never two who could be), which strom links itself after the house's research (linkSure) and in what
// was written before (strom fixes house-people, which also takes a link by the municipality alone back). The user links any item to any person (sameLink) and takes a link back (unlinkItem):
// theirs is never changed by strom. A link puts the item's open hypothesis of the family aside (retracted, nothing
// decided) with its check where nothing else is checked there; taking it back opens both again. Nothing is written to
// the person.

import fs from "node:fs";
import path from "node:path";
import { readAsset } from "./assets.ts";
import { UsageError } from "./errors.ts";
import { HOUSE_AGE, HOUSE_SPAN } from "./houseauto.ts";
import { familyOrigin, houseHypotheses, NAME_END, recentItem } from "./housefamily.ts";
import { yearIn } from "./housewindow.ts";
import { houseRows, townOfFact, type HouseRow } from "./houses.ts";
import { HOUSE_PERSON_WHYS, type AnyRecord, type Family, type House, type HouseHolder, type HouseLink, type HousePersonWhy, type HouseResident, type Hypothesis, type Person, type Place, type Task, type TreeConfig } from "./model.ts";
import { previousOf } from "./hypolinks.ts";
import { birthEvent, deathEvent, displayName, lifespan, noName } from "./people.ts";
import { catalogLangs, phrase } from "./phrases.ts";
import { actsAsArchive } from "./state.ts";
import { sameFamily } from "./surnames.ts";
import { foldText } from "./text.ts";
import { now, type Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/** The strom since which a holder or resident who is a person of the tree is linked, not made a hypothesis of the family. */
export const HOUSE_PEOPLE_SINCE = "1.45.0";
/** Where the fix keeps what it linked, for its undo, and what the user put back (never linked by itself again). */
export const HOUSE_PEOPLE_FILE = "quality/house-people.json";
/** The most candidates given of one item. */
export const CANDIDATES_MAX = 5;

export type HouseList = "holders" | "residents";
export type PersonItem = (HouseHolder | HouseResident) & { list: HouseList };

// ── what a name says ────────────────────────────────────────────────────────────────────────────────────────────

interface Terms {
  spouse: Set<string>;
  between: Set<string>;
  born: Set<string>;
  several: Set<string>;
  and: Set<string>;
  elder: Set<string>;
  younger: Set<string>;
  child: Set<string>;
}
let terms: Terms | undefined;

/** The words of assets/terms/spouses.json, folded; none where the file cannot be read (no spouse is then told). */
function spouseTerms(): Terms {
  if (terms) return terms;
  let f: { spouse?: Record<string, string[]>; between?: string[]; born?: string[]; several?: string[]; and?: string[]; elder?: string[]; younger?: string[]; child?: string[] } = {};
  try {
    f = JSON.parse(readAsset("terms", "spouses.json") ?? "{}") as typeof f;
  } catch {
    f = {};
  }
  const fold = (ws: string[] | undefined) => new Set((ws ?? []).map((w) => foldText(w)));
  terms = { spouse: fold(Object.values(f.spouse ?? {}).flat()), between: fold(f.between), born: fold(f.born), several: fold(f.several), and: fold(f.and), elder: fold(f.elder), younger: fold(f.younger), child: fold(f.child) };
  return terms;
}

/** What the name of an item says: the words of the name itself, a birth surname, the spouse a record names. */
export interface SaidName {
  /** The words that may be a given name or the surname. */
  words: string[];
  /** Another form of a given name in brackets ("Wenzel (Václav) Lhoták"). */
  also: string[];
  /** The birth surname the name itself gives ("Žofie roz. Lhotáková"). */
  born: string[];
  spouse?: { given: string[]; born: string[] };
  /** Which of two namesakes ("st.", "ml."). */
  which?: "elder" | "younger";
  /** The text says a son or a daughter: often a child of the namesake's name, whom the years alone do not tell. */
  child: boolean;
  /** The years of a death the text gives ("† 3. 5. 1851") — of them, or of another it names. */
  died: number[];
  /** The text names a person of the tree by their ID: whoever wrote it left open whether they are the same. */
  open: boolean;
}

const TOKEN = /[\p{L}\p{M}\p{N}]+(?:[-'’][\p{L}\p{M}\p{N}]+)*|[^\s\p{L}\p{M}\p{N}]/gu;
const WORDY = /^[\p{L}\p{M}]/u;
/** A word of a name: a letter in upper case, or one of a script without cases. */
const nameWord = (w: string): boolean => WORDY.test(w) && !/^\p{Ll}/u.test(w) && !/\p{N}/u.test(w);

/**
 * What the name of an item says of one person; undefined where it is of several, of somebody's child or heir ("Děti
 * † Jana Lhotáka"), or no name of two words. The spouse: the name after a word of husband, wife, widow(er) wherever it
 * stands ("…, cottager (husband of Anna née Vrbová of Lhota)"), in whatever case of the language it is written.
 */
export function saidName(name: string): SaidName | undefined {
  const t = spouseTerms();
  const text = name.normalize("NFC").replace(/\//gu, " ");
  const tokens = [...text.matchAll(TOKEN)].map((m) => ({ w: m[0], at: m.index, f: WORDY.test(m[0]) ? foldText(m[0]) : "" }));
  if (!tokens.length) return undefined;
  // somebody's wife or widow named by the spouse alone ("Manželka Jana Lhotáka")
  if (t.spouse.has(tokens[0]!.f)) return undefined;
  // the name itself ends where what the record says of them begins: a comma, a colon, a dash, the spouse
  const plain = text.replace(/\([^()]*\)|\[[^[\]]*\]/gu, (b) => " ".repeat(b.length));
  const end = NAME_END.exec(plain)?.index ?? text.length;
  // a word of a spouse in upper case within the name itself is a surname ("Jan Mann")
  const marker = tokens.findIndex((x) => x.f && t.spouse.has(x.f) && (!nameWord(x.w) || x.at >= end || plain[x.at] === " "));
  const upto = Math.min(end, marker < 0 ? text.length : tokens[marker]!.at);
  const words: string[] = [];
  const also: string[] = [];
  const born: string[] = [];
  let depth = 0;
  let inBorn = false;
  let first = true;
  let which: SaidName["which"];
  for (let i = 0; i < tokens.length && tokens[i]!.at < upto; i++) {
    const { w, f } = tokens[i]!;
    if (w === "(" || w === "[") depth++;
    else if (w === ")" || w === "]") depth = Math.max(0, depth - 1);
    if (w === "[" || w === "?" || w === "…") return undefined; // a reading not sure is no name to tell anyone by
    if (!f) {
      if (w === "&" || w === "+") return undefined;
      continue;
    }
    if (first && t.several.has(f)) return undefined;
    first = false;
    if (!depth && t.and.has(f) && !nameWord(w)) return undefined;
    if (t.born.has(f) && !nameWord(w)) {
      inBorn = !depth;
      continue;
    }
    if (t.elder.has(f) || t.younger.has(f)) which = t.elder.has(f) ? "elder" : "younger";
    // an abbreviation is no word of a name ("st.", "Jr.", "sen.")
    if (tokens[i + 1]?.w === "." && [...w].length <= 4) continue;
    if (!nameWord(w)) {
      inBorn = false;
      continue;
    }
    (depth ? also : inBorn ? born : words).push(w);
  }
  const died = [...text.matchAll(/[†✝]([^†✝()\p{L}]*)/gu)].flatMap((m) => (m[1]!.match(/(?<!\p{N})1\p{N}{3}(?!\p{N})/gu) ?? []).map(Number));
  const said: SaidName = { words, also, born, died, child: tokens.some((x) => x.f && x.at >= end && t.child.has(x.f)), open: /(?<![\p{L}\p{N}])P\d{4,}(?!\p{N})/u.test(text), ...(which ? { which } : {}) };
  if (words.length + born.length < 2 || !words.length) return undefined;
  if (marker >= 0) {
    const given: string[] = [];
    const maiden: string[] = [];
    let i = marker + 1;
    while (i < tokens.length && (tokens[i]!.w === ":" || tokens[i]!.w === "." || (tokens[i]!.f && !nameWord(tokens[i]!.w) && t.between.has(tokens[i]!.f)))) i++;
    let into = given;
    for (; i < tokens.length; i++) {
      const { w, f } = tokens[i]!;
      if (w === ".") continue;
      if (f && t.born.has(f) && !nameWord(w)) into = maiden;
      else if (f && nameWord(w)) into.push(w);
      else break;
    }
    if (given.length) said.spouse = { given, born: maiden };
  }
  return said;
}

// a vowel at the end of a word, folded: what the cases of a name change (Anna, Anny, Annou; Анна, Анной)
const CASE_VOWELS = /[aeiouyаеиоуыэюяъь]+$/u;
const CASE_ENDS = /(?:ovi|em|om)$/u;

/** The stems of a name written in some case ("Annou" → "ann", "Karla" and "Karel" → "karl"). */
export function nameStems(word: string): Set<string> {
  const f = foldText(word.normalize("NFC"));
  const out = new Set<string>();
  const add = (s: string) => {
    if ([...s].length < 2) return;
    // a fleeting e before the last letter ("Karel", "Karla"; "Pavel", "Pavla")
    out.add([...s].length >= 4 ? s.replace(/e(?=[^aeiouy]$)/u, "") : s);
  };
  const bare = f.replace(CASE_VOWELS, "");
  add(bare || f);
  if (CASE_ENDS.test(f)) add(f.replace(CASE_ENDS, "").replace(CASE_VOWELS, ""));
  return out;
}

const sameStem = (a: string, b: string): boolean => {
  const x = nameStems(a);
  return [...nameStems(b)].some((s) => x.has(s));
};

const tokensOf = (s: string): string[] => (s.normalize("NFC").match(/[\p{L}\p{M}\p{N}]+/gu) ?? []);

// ── who it may be ───────────────────────────────────────────────────────────────────────────────────────────────

export interface Candidate {
  person: string;
  why: HousePersonWhy[];
}
interface Judged extends Candidate {
  /** yes: the spouse named is theirs; no: they had others; unknown: none named, or none of theirs known. */
  spouse: "yes" | "no" | "unknown";
  /** The spouse's birth surname agrees too. */
  strong: boolean;
  /** Nothing said against it, and enough known of them to tell them from a namesake without the spouse. */
  told: boolean;
  /** A fact of theirs in the house within HOUSE_SPAN years of the item's. */
  near: boolean;
}

/** The tree as the matching needs it, made once for a run over many items. */
export interface PeopleIndex {
  byGiven: Map<string, Person[]>;
  partners: Map<string, Family[]>;
  family: (a: string, b: string) => boolean;
  tree: Tree;
}

const liveRecord = (r: Person | Family): boolean => !r.retracted && !(r as Person).mergedInto;

const indexes = new WeakMap<Tree, { version: number; index: PeopleIndex }>();

export function peopleIndex(tree: Tree): PeopleIndex {
  const had = indexes.get(tree);
  if (had && had.version === tree.version) return had.index;
  const index = makeIndex(tree);
  indexes.set(tree, { version: tree.version, index });
  return index;
}

function makeIndex(tree: Tree): PeopleIndex {
  const byGiven = new Map<string, Person[]>();
  for (const p of tree.list<Person>("person")) {
    if (!liveRecord(p)) continue;
    const given = new Set(p.names.filter((n) => n.given && !noName(n.given)).flatMap((n) => tokensOf(n.given)).map((x) => foldText(x)));
    for (const g of given) byGiven.set(g, [...(byGiven.get(g) ?? []), p]);
  }
  const partners = new Map<string, Family[]>();
  for (const f of tree.list<Family>("family")) if (liveRecord(f)) for (const p of f.partners) partners.set(p, [...(partners.get(p) ?? []), f]);
  return { byGiven, partners, family: sameFamily(tree), tree };
}

const spousesOf = (ix: PeopleIndex, id: string): Person[] =>
  (ix.partners.get(id) ?? [])
    .flatMap((f) => f.partners)
    .filter((x) => x !== id)
    .map((x) => ix.tree.get<Person>(x))
    .filter((x): x is Person => !!x && liveRecord(x));

const surnames = (p: Person): string[] => p.names.map((n) => n.surname?.trim() ?? "").filter(Boolean);

/** Whether the words of a name are this person's: a surname of theirs (a wife's also her husband's), the rest their given names. */
function sameNameAs(ix: PeopleIndex, said: SaidName, p: Person): boolean {
  const theirs = surnames(p);
  if (p.sex === "F") theirs.push(...spousesOf(ix, p.id).flatMap(surnames));
  const isTheirs = (w: string) => theirs.some((s) => ix.family(w, s));
  const all = [...said.words, ...said.born];
  // a birth surname said that is none of theirs: another person of the married name
  if (said.born.length && !said.born.some(isTheirs)) return false;
  const surname = all.find((w) => isTheirs(w) && !p.names.some((n) => tokensOf(n.given).some((g) => foldText(g) === foldText(w))));
  if (!surname) return false;
  const given = [...said.words.filter((w) => w !== surname && !(said.born.length && isTheirs(w))), ...said.also].map((w) => foldText(w));
  if (!given.length) return false;
  return p.names.some((n) => {
    const own = tokensOf(n.given).map((x) => foldText(x));
    if (!own.length || noName(n.given)) return false;
    return own.every((x) => given.includes(x)) || (!said.also.length && given.every((x) => own.includes(x)));
  });
}

function judge(ix: PeopleIndex, row: HouseRow, towns: Set<string>, item: PersonItem, said: SaidName, p: Person): Judged | undefined {
  const lo = yearIn(item.from) ?? yearIn(item.to);
  const hi = yearIn(item.to) ?? yearIn(item.from);
  const born = yearIn(birthEvent(p)?.date);
  const died = yearIn(deathEvent(p)?.date);
  const from = born ?? (died !== undefined ? died - HOUSE_AGE : undefined);
  const until = died ?? (born !== undefined ? born + HOUSE_AGE : undefined);
  // a life its years rule out (two years either way: an age said, a probate after the death)
  if (hi !== undefined && from !== undefined && hi < from - 2) return undefined;
  if (lo !== undefined && until !== undefined && lo > until + 2) return undefined;
  const grown = hi === undefined || born === undefined || hi >= born + 15;
  // nobody holds a house as a child: a namesake born during the holding is another
  if (!grown && item.list === "holders") return undefined;
  const years = lo !== undefined && hi !== undefined && from !== undefined && until !== undefined && lo >= from - 2 && hi <= until + 2;
  const here = (row.tree?.events ?? []).filter((e) => (e.owner.type === "person" ? e.owner.id === p.id : (e.owner.partners ?? []).includes(p.id)));
  const near = lo !== undefined && hi !== undefined && here.some((e) => {
    const y = yearIn(e.event.date);
    return y !== undefined && y >= lo - HOUSE_SPAN && y <= hi + HOUSE_SPAN;
  });
  const town =
    here.length > 0 ||
    [...p.events, ...(ix.partners.get(p.id) ?? []).flatMap((f) => f.events)].some((e) => !e.retracted && e.status !== "retracted" && !!e.place?.trim() && (towns.has(foldText(townOfFact(e.place.normalize("NFC").trim()))) || towns.has(foldText(e.place.normalize("NFC").trim()))));
  let spouse: Judged["spouse"] = "unknown";
  let strong = false;
  if (said.spouse) {
    const known = spousesOf(ix, p.id).filter((s) => s.names.some((n) => n.given && !noName(n.given)));
    const mine = known.filter((s) => s.names.some((n) => tokensOf(n.given).some((g) => said.spouse!.given.some((w) => sameStem(w, g)))));
    const maiden = said.spouse.born;
    // the birth surname said against the one known: another wife of the same given name
    const agrees = (s: Person) => surnames(s).some((x) => maiden.some((w) => sameStem(w, x) || ix.family(w, x)));
    const fits = mine.filter((s) => !maiden.length || !surnames(s).length || agrees(s));
    if (fits.length) {
      spouse = "yes";
      strong = maiden.length > 0 && fits.some(agrees);
    } else if (known.length) spouse = "no";
  }
  const is: Record<HousePersonWhy, boolean> = { name: true, spouse: spouse === "yes", house: here.length > 0, town, years };
  // a namesake (a father, a son) told apart by the birth; the surname their own, not the husband's; no other death said
  const own = [...said.words, ...said.born].some((w) => surnames(p).some((s) => ix.family(w, s)));
  const told = grown && !said.child && born !== undefined && own && !said.died.some((y) => died !== undefined && Math.abs(y - died) > 2);
  return { person: p.id, why: HOUSE_PERSON_WHYS.filter((w) => is[w]), spouse, strong, told, near };
}

const weight = (c: Judged): number => (c.spouse === "yes" ? (c.strong ? 10 : 8) : c.spouse === "no" ? -4 : 0) + (c.why.includes("house") ? 4 : 0) + (c.why.includes("years") ? 2 : 0) + (c.why.includes("town") ? 1 : 0);

function townsOf(tree: Tree, row: HouseRow): Set<string> {
  const place = row.place.id ? tree.get<Place>(row.place.id) : undefined;
  return new Set([row.place.name, ...(place?.names ?? []).map((n) => n.name)].map((n) => foldText(n.normalize("NFC").trim())));
}

/** The people an item off the tree may be, the likeliest first; whom the user said it is not left out. */
function judged(ix: PeopleIndex, row: HouseRow, item: PersonItem, towns = townsOf(ix.tree, row)): Judged[] {
  if (item.person) return [];
  const said = saidName(item.name);
  if (!said) return [];
  const people = new Set([...said.words, ...said.also].flatMap((w) => ix.byGiven.get(foldText(w)) ?? []));
  const out: Judged[] = [];
  for (const p of people) {
    if (item.unlinked?.persons.includes(p.id) || !sameNameAs(ix, said, p)) continue;
    const j = judge(ix, row, towns, item, said, p);
    if (j) out.push(j);
  }
  return out.sort((a, b) => weight(b) - weight(a) || a.person.localeCompare(b.person));
}

/** The people an item off the tree may be, for the user to pick from (GET /houses/<ref> candidates). */
export function personCandidates(ix: PeopleIndex, row: HouseRow, item: PersonItem): Candidate[] {
  return judged(ix, row, item).slice(0, CANDIDATES_MAX).map((c) => ({ person: c.person, why: c.why }));
}

/**
 * The person of the tree an item is for certain, if any: the name and the spouse the record names, or their years (the
 * birth known, no other death said) and a fact of theirs in this house about then — and no one else it could be (one who
 * had other spouses than the one named could not; the spouse's birth surname tells between two). A fact elsewhere in the
 * municipality is as good as any namesake's there: only a candidate.
 */
function sureOf(all: Judged[]): Judged | undefined {
  const pool = all.filter((c) => c.spouse !== "no");
  const wed = pool.filter((c) => c.spouse === "yes");
  const c = pool.length === 1 ? pool[0]! : wed.length === 1 && wed[0]!.strong ? wed[0]! : undefined;
  if (!c) return undefined;
  if (c.spouse === "yes") return c;
  return c.told && c.why.includes("years") && c.near ? c : undefined;
}

/** An item strom tells for certain is a person of the tree. */
export interface SureLink {
  house: string;
  item: string;
  person: string;
  why: HousePersonWhy[];
}

export const itemsOfHouse = (h: House): PersonItem[] => [
  ...(h.holders ?? []).map((x) => ({ ...x, list: "holders" as const })),
  ...(h.residents ?? []).map((x) => ({ ...x, list: "residents" as const })),
];

/**
 * The items of a house strom may link itself: with no person, not of the last HOUSE_AGE years, no word of the user on
 * them (a link taken back, a hypothesis of the family decided or abandoned) — each with the one person it is for certain.
 */
export function sureLinks(tree: Tree, row: HouseRow, opts: { index?: PeopleIndex; all?: boolean } = {}): SureLink[] {
  const h = row.id ? tree.get<House>(row.id) : undefined;
  if (!h || h.retracted || h.town) return [];
  const decided = new Set(houseHypotheses(tree, h.id).filter((x) => x.state !== "open").map((x) => x.house!.item));
  const back = opts.all ? new Set<string>() : new Set(readFile(tree).back.filter((b) => b.house === h.id).map((b) => `${b.item} ${b.person}`));
  const items = itemsOfHouse(h).filter((i) => !i.person && !i.unlinked && !decided.has(i.id) && !recentItem(i));
  if (!items.length) return [];
  const ix = opts.index ?? peopleIndex(tree);
  const towns = townsOf(tree, row);
  const out: (SureLink & { which?: SaidName["which"] })[] = [];
  for (const item of items) {
    const name = saidName(item.name);
    if (!name || name.open) continue;
    const c = sureOf(judged(ix, row, item, towns));
    if (c && !back.has(`${item.id} ${c.person}`)) out.push({ house: h.id, item: item.id, person: c.person, why: c.why, ...(name.which ? { which: name.which } : {}) });
  }
  // the elder and the younger of one house are never one person: which of them it is only the spouse tells
  const both = (l: (typeof out)[number]) => l.which && !l.why.includes("spouse") && out.some((o) => o.person === l.person && o.which && o.which !== l.which);
  return out.filter((l) => !both(l)).map(({ which: _w, ...l }) => l);
}

/**
 * The links strom itself made by the name, the municipality and the years alone (as sureOf once took for certain): no
 * spouse named, no fact of the person in the house — each a candidate again. One the user made or confirmed never.
 */
function doubtfulLinks(tree: Tree, row: HouseRow, index: PeopleIndex): (SureLink & { was: HouseLink })[] {
  const h = row.id ? tree.get<House>(row.id) : undefined;
  if (!h || h.retracted || h.town) return [];
  return itemsOfHouse(h).flatMap((item) => {
    const { person, link: was, ...bare } = item;
    if (!person || was?.by !== "research" || was.why?.includes("spouse")) return [];
    const c = judged(index, row, bare as PersonItem).find((x) => x.person === person);
    // what the tree says now (a spouse or a fact in the house may have come since); renamed since: what told it then
    if (c ? c.spouse === "yes" || c.near : was.why?.includes("house")) return [];
    return [{ house: h.id, item: item.id, person, why: c?.why ?? HOUSE_PERSON_WHYS.filter((w) => was.why?.includes(w)), was }];
  });
}

// ── linking and taking back ─────────────────────────────────────────────────────────────────────────────────────

const WAITS = new Set<Task["state"]>(["open", "parked", "waiting"]);

/** The records a change of links leaves, each once: read from the tree, changed in memory, written together. */
class Changes {
  readonly tree: Tree;
  readonly at = now();
  private readonly records = new Map<string, AnyRecord>();
  constructor(tree: Tree) {
    this.tree = tree;
  }
  get<T extends AnyRecord>(id: string): T | undefined {
    return (this.records.get(id) as T | undefined) ?? this.tree.get<T>(id);
  }
  edit<T extends AnyRecord>(id: string, change: (r: T) => void): void {
    const r = structuredClone(this.get<T>(id)!) as T;
    change(r);
    r.updated = this.at;
    this.records.set(id, r);
  }
  hypotheses(house: string): Hypothesis[] {
    return this.tree.list<Hypothesis>("hypothesis").filter((x) => x.house?.house === house).map((x) => this.get<Hypothesis>(x.id)!);
  }
  all(): AnyRecord[] {
    return [...this.records.values()];
  }
}

const itemIn = (h: House, item: string): HouseHolder | HouseResident | undefined => h.holders.find((x) => x.id === item) ?? h.residents.find((x) => x.id === item);

function personLabel(tree: Tree, id: string): string {
  const p = tree.get<Person>(id);
  if (!p) return id;
  const years = lifespan(p);
  return `${displayName(p)}${years ? ` (${years})` : ""}`;
}

/** The item is this person: written, its open hypothesis of the family put aside, the check left with nothing dropped. */
function link(c: Changes, l: { house: string; item: string; person: string }, by: { by: "research"; why: string[] } | { by: "user" } | { was: HouseLink }): void {
  c.edit<House>(l.house, (h) => {
    const it = itemIn(h, l.item)!;
    it.person = l.person;
    it.link = "was" in by ? by.was : { by: by.by, at: c.at.slice(0, 10), ...(by.by === "research" ? { why: by.why } : {}) };
    if (it.unlinked) {
      const persons = it.unlinked.persons.filter((p) => p !== l.person);
      if (persons.length) it.unlinked = { ...it.unlinked, persons };
      else delete it.unlinked;
    }
  });
  const lang = c.tree.lang;
  for (const x of c.hypotheses(l.house).filter((y) => y.house!.item === l.item && !y.retracted && y.state === "open"))
    c.edit<Hypothesis>(x.id, (y) => {
      y.house!.aside = { person: l.person, at: c.at };
      y.retracted = { at: c.at, reason: phrase(lang, "house.family.aside", { name: y.house!.name, person: personLabel(c.tree, l.person) }).slice(0, 500) };
    });
  // the check of the house not begun with nothing left to check
  const check = c.tree.list<Task>("task").map((t) => c.get<Task>(t.id)!).find((t) => !t.retracted && t.origin === familyOrigin(l.house) && WAITS.has(t.state));
  if (!check || c.hypotheses(l.house).some((x) => !x.retracted && x.state === "open" && x.house!.check?.task === check.id && !x.house!.check.outcome)) return;
  const last = c.hypotheses(l.house).find((x) => x.house!.item === l.item && x.house!.aside && x.house!.check?.task === check.id);
  if (!last) return;
  c.edit<Hypothesis>(last.id, (y) => {
    y.house!.aside!.task = { id: check.id, state: check.state };
  });
  c.edit<Task>(check.id, (t) => {
    t.state = "dropped";
    t.result = phrase(lang, "house.family.dropped");
  });
}

/** The link off: the item off the tree again, its hypothesis put aside or decided by the link open again, its check too. */
function unlink(c: Changes, houseId: string, itemId: string, person: string): void {
  c.edit<House>(houseId, (h) => {
    const it = itemIn(h, itemId)!;
    delete it.person;
    delete it.link;
  });
  for (const x of c.hypotheses(houseId).filter((y) => y.house!.item === itemId)) {
    if (x.retracted && x.house!.aside) {
      const check = x.house!.check;
      const dropped = check && c.hypotheses(houseId).map((y) => y.house!.aside?.task).find((t) => t?.id === check.task);
      c.edit<Hypothesis>(x.id, (y) => {
        delete y.retracted;
        delete y.house!.aside;
      });
      if (dropped && c.get<Task>(dropped.id)?.state === "dropped")
        c.edit<Task>(dropped.id, (t) => {
          t.state = dropped.state;
          delete t.result;
        });
    } else if (!x.retracted && x.state === "decided" && decidedByLink(c.tree, x, person)) {
      c.edit<Hypothesis>(x.id, (y) => {
        const previous = previousOf(y);
        for (const k of ["chosen", "decision", "decidedBy", "decidedAt", "decidedIn", "decidedVia"] as const) delete y[k];
        delete y.house!.linked;
        y.state = "open";
        if (previous) y.previous = previous;
      });
    }
  }
}

/** Decided by linking its item to this person — by an older strom, which kept no mark: by the words it wrote. */
function decidedByLink(tree: Tree, x: Hypothesis, person: string): boolean {
  if (x.house!.linked) return x.house!.linked === person;
  if (x.decidedBy !== "user" || !x.decision) return false;
  const what = { name: x.house!.name, person: personLabel(tree, x.house!.to), linked: personLabel(tree, person) };
  const key = x.chosen === "B" ? "house.family.decided.b" : "house.family.decided.a";
  return ["en", ...catalogLangs()].some((l) => phrase(l, key, what).slice(0, 1000).normalize("NFC") === x.decision!.normalize("NFC"));
}

const said = (l: { house: string; item: string; person: string }) => `${l.house} ${l.item} is ${l.person}`;

/** strom links what it tells for certain in a house (sureLinks): one operation. Inside the tree's lock; none in an archive. */
export function linkSure(tree: Tree, row: HouseRow): SureLink[] {
  if (tree.dryRun || actsAsArchive(tree)) return [];
  const links = sureLinks(tree, row);
  if (!links.length) return [];
  const c = new Changes(tree);
  for (const l of links) link(c, l, { by: "research", why: l.why });
  tree.putMany(c.all(), [], { op: "house.link", targets: [row.id!, ...links.map((l) => l.item)], summary: links.map((l) => `${said(l)} (${l.why.join(", ")})`).join("; ") });
  return links;
}

function itemToChange(tree: Tree, houseId: string, itemId: string): HouseHolder | HouseResident {
  const h = tree.get<House>(houseId);
  if (!h || h.retracted) throw new UsageError(`no house ${houseId}`, { code: "house.unknown", hint: "strom house list" });
  const item = itemIn(h, itemId);
  if (!item) throw new UsageError(`no ${itemId} among the holders and residents of ${houseId}`, { code: "house.row.unknown", hint: `strom house show ${houseId}` });
  return item;
}

/**
 * The user's word that an item of a house is this person of the tree (strom house family link --same, POST
 * /houses/resident same): theirs from now on, never changed by strom. One strom linked itself may be another person or
 * confirmed; one an agent or the user linked to another is taken back first.
 */
export function sameLink(tree: Tree, houseId: string, itemId: string, personId: string): House {
  return tree.withTreeLock(() => {
    const item = itemToChange(tree, houseId, itemId);
    const p = tree.get<Person>(personId);
    if (!p || p.type !== "person" || !liveRecord(p)) throw new UsageError(`no person ${personId} in the tree`, { code: "house.person.unknown", hint: "strom person find <name>" });
    if (item.person && item.person !== personId && item.link?.by !== "research")
      throw new UsageError(`${houseId} ${itemId} is already ${item.person}`, { code: "house.row.linked", hint: `strom house family link ${houseId} --item ${itemId} --unlink (the user's word)` });
    if (item.person === personId && item.link?.by === "user") return tree.get<House>(houseId)!;
    const c = new Changes(tree);
    link(c, { house: houseId, item: itemId, person: personId }, { by: "user" });
    tree.putMany(c.all(), [], { op: "house.link", targets: [houseId, itemId], summary: `${said({ house: houseId, item: itemId, person: personId })}: the user's word` });
    return tree.get<House>(houseId)!;
  });
}

/** The user takes a link back (strom house family link --unlink, POST /houses/resident unlink): never linked by strom again. */
export function unlinkItem(tree: Tree, houseId: string, itemId: string): House {
  return tree.withTreeLock(() => {
    const item = itemToChange(tree, houseId, itemId);
    const person = item.person;
    if (!person) throw new UsageError(`${houseId} ${itemId} is no person of the tree`, { code: "house.row.unlinked", hint: `strom house show ${houseId}` });
    const c = new Changes(tree);
    unlink(c, houseId, itemId, person);
    c.edit<House>(houseId, (h) => {
      const it = itemIn(h, itemId)!;
      it.unlinked = { at: c.at.slice(0, 10), persons: [...new Set([...(it.unlinked?.persons ?? []), person])] };
    });
    tree.putMany(c.all(), [], { op: "house.unlink", targets: [houseId, itemId], summary: `${houseId} ${itemId} is not ${person}: the user's word` });
    return tree.get<House>(houseId)!;
  });
}

// ── what was written before (strom fixes house-people) ──────────────────────────────────────────────────────────

/** One item the fix links (the open hypothesis of the family it puts aside with it), or takes off its person (off). */
export interface HousePeopleFix extends SureLink {
  /** The item's name as the house's history writes it. */
  name: string;
  hypothesis?: string;
  /** A link strom made by the name, the municipality and the years alone: taken back, the person a candidate again. */
  off?: true;
  /** The link as it was (off), for the undo. */
  was?: HouseLink;
}
interface HousePeopleFile {
  v: 1;
  runs: { at: string; version: string; items: HousePeopleFix[] }[];
  /** What the user put back: never linked by strom itself again (the fix still offers it). */
  back: { house: string; item: string; person: string }[];
}

function readFile(tree: Tree): HousePeopleFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...HOUSE_PEOPLE_FILE.split("/")), "utf8")) as Partial<HousePeopleFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [], back: Array.isArray(f.back) ? f.back : [] };
  } catch {
    return { v: 1, runs: [], back: [] };
  }
}
const fileContent = (f: HousePeopleFile) => JSON.stringify(f, null, 2) + "\n";

/**
 * The items of every house strom would link now (written before it did so, or a person come to the tree since), and
 * those it linked by the municipality alone, to be candidates again (off).
 */
export function housePeopleFixes(tree: Tree): HousePeopleFix[] {
  const some = tree.list<House>("house").some((h) => !h.retracted && !h.town && itemsOfHouse(h).some((i) => (i.person ? i.link?.by === "research" : !i.unlinked)));
  if (!some) return [];
  const index = peopleIndex(tree);
  const open = new Map<string, string>();
  for (const x of houseHypotheses(tree)) if (x.state === "open") open.set(`${x.house!.house} ${x.house!.item}`, x.id);
  const seen = new Set<string>();
  const out: HousePeopleFix[] = [];
  for (const row of houseRows(tree, { on: true })) {
    if (!row.id || seen.has(row.id)) continue;
    seen.add(row.id);
    const names = new Map(itemsOfHouse(tree.get<House>(row.id)!).map((i) => [i.id, i.name]));
    for (const l of sureLinks(tree, row, { index, all: true })) {
      const hypothesis = open.get(`${l.house} ${l.item}`);
      out.push({ ...l, name: names.get(l.item) ?? "", ...(hypothesis ? { hypothesis } : {}) });
    }
    for (const { was, ...l } of doubtfulLinks(tree, row, index)) out.push({ ...l, name: names.get(l.item) ?? "", off: true, was });
  }
  return out;
}

const key = (x: { house: string; item: string; person: string }) => `${x.house} ${x.item} ${x.person}`;
const fixKey = (x: HousePeopleFix) => `${key(x)}${x.off ? " off" : ""}`;

/** What a fix or its undo did, as its operation says it (core/changelog.ts reads the counts). */
function changedText(linked: HousePeopleFix[], off: HousePeopleFix[]): string {
  const said = (what: string, l: HousePeopleFix[]) => `${what}: ${l.length} in ${new Set(l.map((x) => x.house)).size} houses`;
  return `people of houses ${[...(linked.length ? [said("linked to the tree", linked)] : []), ...(off.length || !linked.length ? [said("off the tree again", off)] : [])].join("; ")}`;
}

/** The fix: every item found linked or taken off its person — one operation, kept for its undo. Inside withTreeLock. */
export function applyHousePeople(tree: Tree, items: HousePeopleFix[], version: string, config?: (c: TreeConfig) => void): { changed: number; records: number; left: number } {
  const now0 = new Set(housePeopleFixes(tree).map(fixKey));
  const these = items.filter((i) => now0.has(fixKey(i)));
  const left = items.length - these.length;
  if (!these.length) return { changed: 0, records: 0, left };
  const c = new Changes(tree);
  const linked = these.filter((l) => !l.off);
  for (const l of these) {
    if (l.off) unlink(c, l.house, l.item, l.person);
    else link(c, l, { by: "research", why: l.why });
  }
  const file = readFile(tree);
  file.runs.push({ at: new Date().toISOString(), version, items: these });
  const done = new Set(linked.map(key));
  file.back = file.back.filter((b) => !done.has(key(b)));
  const records = c.all();
  const houses = [...new Set(these.map((l) => l.house))].sort(idOrder);
  tree.putMany(
    records,
    [{ rel: HOUSE_PEOPLE_FILE, content: fileContent(file) }],
    { op: "housepeople.fix", targets: houses, summary: `${changedText(linked, these.filter((l) => l.off))} (fix house-people)` },
    config,
  );
  return { changed: these.length, records: records.length, left };
}

/** What the fix linked or took off its person and has not been undone. */
export function housePeopleDone(tree: Tree): HousePeopleFix[] {
  return readFile(tree).runs.flatMap((r) => r.items);
}

/**
 * The fix undone, the last first: each item it linked off the tree again, its hypothesis open; each it took off its
 * person linked as it was — one the user decided on since is left and counted.
 */
export function undoHousePeople(tree: Tree, config?: (c: TreeConfig) => void): { restored: number; records: number; left: number } {
  const items = housePeopleDone(tree);
  if (!items.length) return { restored: 0, records: 0, left: 0 };
  const c = new Changes(tree);
  const done: HousePeopleFix[] = [];
  for (const l of [...items].reverse()) {
    const h = c.get<House>(l.house);
    const it = h && !h.retracted ? itemIn(h, l.item) : undefined;
    if (l.off) {
      const p = tree.get<Person>(l.person);
      if (!it || it.person || it.unlinked || !l.was || !p || !liveRecord(p) || c.hypotheses(l.house).some((x) => x.house!.item === l.item && !x.retracted && x.state !== "open")) continue;
      link(c, l, { was: l.was });
      done.push(l);
      continue;
    }
    if (!it || it.person !== l.person || it.link?.by !== "research") continue;
    unlink(c, l.house, l.item, l.person);
    done.push(l);
  }
  const left = items.length - done.length;
  const file = readFile(tree);
  const back = new Map([...file.back, ...done.filter((l) => !l.off).map(({ house, item, person }) => ({ house, item, person }))].map((b) => [key(b), b]));
  const records = c.all();
  const houses = [...new Set(done.map((l) => l.house))].sort(idOrder);
  tree.putMany(
    records,
    [{ rel: HOUSE_PEOPLE_FILE, content: fileContent({ v: 1, runs: [], back: [...back.values()] }) }],
    { op: "housepeople.unfix", targets: houses, summary: `${changedText(done.filter((l) => l.off), done.filter((l) => !l.off))}${left ? `, ${left} changed since left` : ""} (fix house-people undone)` },
    config,
  );
  return { restored: done.length, records: records.length, left };
}
