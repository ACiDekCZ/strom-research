// Which region (a historical land, a country) a municipality lies in, for the sources of its houses (spec 209 K1.4): from
// what its record says — its district, region and state, what it is part of, its names, the archive of its registers —
// against the regions strom ships (assets/housesources.json) and those the research has a list of; its country first of
// all rules out the regions of another one. What the record leaves open the research's own map of its places tells
// (history/places.json, core/placelands.ts), then its point: never between two it lies in both boxes of, nor against
// the record or the map — each is offered then, and the brief says so. No country and no region is named here: those
// strom ships are data, the names of countries come from the system (Intl.DisplayNames), the rest from the research.

import { isCity, houseSourceData, words, type HouseSourceData, type SourceLand, type SourceRegion } from "./housesources.ts";
import type { Place, RecordSet, Repository } from "./model.ts";
import { evidenceOf, type PlaceEvidence } from "./placelands.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** A region a municipality lies in, or may. */
export interface RegionOf {
  /** Stable: a shipped one's ("cz-bohemia", "at"), else its country's code and its name ("pl-malopolskie"). */
  key: string;
  name: string;
  /** The country's code where it is known ("CZ"). */
  country?: string;
  /** The shipped region it is, and its land of it. */
  region?: SourceRegion;
  land?: SourceLand;
}

export interface PlaceRegions {
  regions: RegionOf[];
  /** Known for sure: the one, or on the border each of two its record says. Not sure: each it may be in, the place is settled first. */
  sure: boolean;
  /** What says it: its record, the research's map of its places, its point alone, or nothing. */
  by: "data" | "map" | "position" | "none";
}

/** A region the research has a list of, or only a task (`bare`: its name is its key's), as the determination needs it. */
export interface KnownRegion {
  key: string;
  name: string;
  country?: string;
  names?: string[];
  bare?: true;
}

type Reader = Pick<Tree, "get">;
type Kind = "land" | "district" | "archive";
interface Word {
  text: string;
  kind: Kind;
  keys: Set<string>;
}

interface Unit extends RegionOf {
  region: SourceRegion;
  /** The words that say it: its own, or its land's. */
  of: { names?: string[]; districts?: string[]; notNames?: string[]; cities?: string[]; archives?: string[]; bbox?: [number, number, number, number] };
}

/** The name of a shipped region or land for a person, in the research's language. */
export const labelOf = (x: { name: string; label?: Record<string, string> }, lang = "en"): string => x.label?.[lang.slice(0, 2)] ?? x.label?.en ?? x.name;

const unitsCache = new WeakMap<HouseSourceData, Unit[]>();
/** The shipped regions as the units a list is made for: each land of a region with lands, else the region whole. */
export function sourceUnits(src: HouseSourceData = houseSourceData()): Unit[] {
  let out = unitsCache.get(src);
  if (!out)
    unitsCache.set(
      src,
      (out = src.regions.flatMap((r): Unit[] =>
        r.lands?.length ? r.lands.map((l) => ({ key: `${r.id}-${l.id}`, name: l.name, ...(r.country ? { country: r.country } : {}), region: r, land: l, of: l })) : [{ key: r.id, name: r.name, ...(r.country ? { country: r.country } : {}), region: r, of: r }],
      )),
    );
  return out;
}

const wordsCache = new WeakMap<HouseSourceData, Map<string, { words: Word[]; district: string[] }>>();
/** Every word that says a region, the longest first — so a longer name of another one is never taken for its part. */
function wordsOf(src: HouseSourceData, known: KnownRegion[]): { words: Word[]; district: string[] } {
  let had = wordsCache.get(src);
  if (!had) wordsCache.set(src, (had = new Map()));
  const sign = known.map((k) => [k.key, k.name, ...(k.names ?? [])].join("|")).join("\n");
  const old = had.get(sign);
  if (old) return old;
  const by = new Map<string, Word>();
  const add = (n: string, kind: Kind, key?: string) => {
    const text = words(n);
    if (!text.trim()) return;
    const id = `${kind === "archive" ? "archive" : "name"} ${text}`;
    const w = by.get(id) ?? { text, kind, keys: new Set<string>() };
    if (key) w.keys.add(key);
    by.set(id, w);
  };
  for (const u of sourceUnits(src)) {
    for (const n of u.of.districts ?? []) add(n, "district", u.key);
    for (const n of u.of.names ?? []) add(n, "land", u.key);
    for (const n of u.of.archives ?? []) add(n, "archive", u.key);
    // a longer name that holds its own and lies elsewhere: read, and says nothing
    for (const n of u.of.notNames ?? []) add(n, "land");
  }
  // a name a shipped region of the country bears is that one's: the two are one (oneOf)
  const shipped = (k: KnownRegion, n: string) => sourceUnits(src).some((u) => u.key !== k.key && sameCountry(u, k) && u.of.names?.some((x) => words(x) === words(n)));
  for (const k of known) if (!isCountryWide(k) && !k.bare) for (const n of [k.name, ...(k.names ?? [])]) if (!shipped(k, n)) add(n, "land", k.key);
  const out = { words: [...by.values()].sort((a, b) => b.text.length - a.text.length), district: [...new Set(src.regions.flatMap((r) => r.districtWords ?? []).map(words))] };
  if (had.size > 20) had.clear();
  had.set(sign, out);
  return out;
}

/** Is it the list of a whole country ("pl"), where nothing says the region? */
export const isCountryWide = (k: { key: string; country?: string }): boolean => !!k.country && k.key === k.country.toLowerCase();
const sameCountry = (a: { country?: string }, b: { country?: string }): boolean => !a.country || !b.country || a.country === b.country;

let countries: Map<string, string> | undefined;
/** The names of countries as the system knows them, folded, in the languages records are written in and in each country's own → its code. */
function countryNames(src: HouseSourceData): Map<string, string> {
  if (countries) return countries;
  countries = new Map();
  const add = (name: string | undefined, code: string) => {
    const f = foldText(name ?? "").trim();
    if (f && !countries!.has(f)) countries!.set(f, code);
  };
  const codes: string[] = [];
  const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const names = (lang: string) => {
    try {
      return new Intl.DisplayNames([lang], { type: "region", fallback: "none" });
    } catch {
      return undefined;
    }
  };
  const of = (d: Intl.DisplayNames | undefined, code: string) => {
    try {
      return d?.of(code);
    } catch {
      return undefined;
    }
  };
  const en = names("en");
  // a code the system writes as another one (a country gone) is not its own
  for (const a of letters) for (const b of letters) if (of(en, a + b) && new Intl.Locale(`und-${a}${b}`).region === a + b && !/^(?:X|EU|EZ|UN|ZZ|QO)/u.test(a + b)) codes.push(a + b);
  for (const lang of ["en", "de", "cs", "pl", "sk", "fr", "it", "es", "pt", "nl", "hu", "sl", "hr", "uk", "ru", "lt", "ro", "sv", "da", "nb"]) {
    const d = names(lang);
    for (const code of codes) add(of(d, code), code);
  }
  for (const code of codes) {
    let own: string | undefined;
    try {
      own = new Intl.Locale(`und-${code}`).maximize().language;
    } catch {
      continue;
    }
    add(of(names(own), code), code);
  }
  for (const [code, list] of Object.entries(src.countryNames ?? {})) for (const n of list) countries.set(foldText(n).trim(), code);
  return countries;
}

/** The country a text names whole ("Polsko", "Österreich"), as its code. */
export function countryOf(text: string | undefined, src: HouseSourceData = houseSourceData()): string | undefined {
  const t = text?.trim();
  if (!t) return undefined;
  return countryNames(src).get(foldText(t).trim());
}

/** A country's name in a language, by its code. */
export function countryName(code: string, lang = "en"): string {
  try {
    return new Intl.DisplayNames([lang, "en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** A name of a region without the words for a region ("województwo małopolskie" is "małopolskie"), folded, for a key and to compare two. */
export function regionSlug(name: string, src: HouseSourceData = houseSourceData()): string {
  const drop = new Set((src.regionWords ?? []).map((w) => foldText(w)));
  const all = words(name).trim().split(" ").filter(Boolean);
  const left = all.filter((w) => !drop.has(w));
  return (left.length ? left : all).join("-").slice(0, 60);
}

/** The region strom knows the names of alone, in more languages (regionNames of the data), that one of these is. */
const namedAs = (slugs: Iterable<string>, country: string | undefined, src: HouseSourceData) => {
  const all = [...slugs];
  return (src.regionNames ?? []).find((n) => sameCountry(n, country ? { country } : {}) && n.names.some((x) => all.includes(regionSlug(x, src))));
};

/** Is it the key of a region strom knows the names of alone? */
export const isNamedRegion = (key: string, src: HouseSourceData = houseSourceData()): boolean => !!src.regionNames?.some((n) => n.key === key);

/** Every name a region is known by, compared: a shipped one's, those of a list, the one its key was made of, its names in other languages. */
export const slugsOf = (r: RegionOf | KnownRegion, src: HouseSourceData = houseSourceData()): Set<string> => {
  const of = "region" in r && r.region ? (r.land ?? r.region) : undefined;
  const own = [r.name, ...("names" in r ? (r.names ?? []) : []), ...(of?.names ?? []), ...Object.values(of?.label ?? {})].map((n) => regionSlug(n, src));
  return new Set([...own, ...(of ? [] : (namedAs(own, r.country, src)?.names ?? []).map((n) => regionSlug(n, src)))]);
};

/**
 * Which of the regions the research has under their keys are one under more names (an older strom, or a language, gave it
 * another key): `sure` each group of them, `maybe` of a key those it may be the same as. Sure only in one country, both
 * known, by a name they share or that strom knows as one region's — never by a name of two (the data say which).
 */
export function sameRegions(known: KnownRegion[], src: HouseSourceData = houseSourceData()): { sure: KnownRegion[][]; maybe: Map<string, string[]> } {
  const units = sourceUnits(src);
  const all = known.filter((k) => !isCountryWide(k)).map((k) => {
    const unit = units.find((u) => u.key === k.key);
    const slugs = new Set([k.name, ...(k.names ?? [])].map((n) => regionSlug(n, src)));
    const has = (names: Iterable<string>) => [...names].some((n) => slugs.has(n));
    // the regions strom knows it may be: one — it is that one
    const is = unit ? [unit.key] : [...units.filter((u) => sameCountry(u, k) && has(slugsOf(u, src))).map((u) => u.key), ...(src.regionNames ?? []).filter((n) => sameCountry(n, k) && has(n.names.map((x) => regionSlug(x, src)))).map((n) => n.key)];
    return { k, slugs, is };
  });
  const group = new Map(all.map((x) => [x, new Set([x])]));
  const maybe = new Map<string, string[]>();
  const say = (a: KnownRegion, b: KnownRegion) => {
    maybe.set(a.key, [...new Set([...(maybe.get(a.key) ?? []), b.key])]);
    maybe.set(b.key, [...new Set([...(maybe.get(b.key) ?? []), a.key])]);
  };
  for (const [i, a] of all.entries())
    for (const b of all.slice(i + 1)) {
      if (!sameCountry(a.k, b.k) || (a.is.length === 1 && b.is.length === 1 && a.is[0] !== b.is[0])) continue;
      if (!a.is.some((x) => b.is.includes(x)) && ![...a.slugs].some((x) => b.slugs.has(x))) continue;
      if (!a.k.country || !b.k.country || a.is.length > 1 || b.is.length > 1) {
        say(a.k, b.k);
        continue;
      }
      const both = new Set([...group.get(a)!, ...group.get(b)!]);
      for (const x of both) group.set(x, both);
    }
  const sure: KnownRegion[][] = [];
  for (const g of new Set(group.values())) {
    const of = [...g];
    if (of.length < 2) continue;
    // two regions strom tells apart, joined by a name of a third: none of it is sure
    if (new Set(of.flatMap((x) => x.is)).size > 1) of.forEach((x, i) => of.slice(i + 1).forEach((y) => say(x.k, y.k)));
    else sure.push(of.map((x) => x.k));
  }
  return { sure, maybe };
}

/**
 * The regions under the keys the research has: a shipped one it has a list or a task of under another key (made before
 * strom shipped it) stays that one — never a second list, nor a second task.
 */
function asKept(r: RegionOf, known: KnownRegion[], src: HouseSourceData): RegionOf {
  if (!r.region || known.some((k) => k.key === r.key)) return r;
  const units = sourceUnits(src);
  const own = slugsOf(r, src);
  const k = known.find((x) => !isCountryWide(x) && sameCountry(x, r) && !units.some((u) => u.key === x.key) && [...slugsOf(x, src)].some((n) => own.has(n)));
  return k ? { ...r, key: k.key, ...(k.bare ? {} : { name: k.name }) } : r;
}

/**
 * The state or region a name says ("Lhota, powiat nowotarski, Małopolskie, Polska"; what it is part of: "województwo
 * małopolskie"), and the countries at its end: by the word for a region, or as the last before the country after a
 * district said as one. A name between the municipality and the country alone may be a district as well: `maybe`.
 */
function stateIn(name: string, of: "own" | "parent" | "state", src: HouseSourceData): { state?: string; maybe?: string; countries: string[] } {
  const parts = name.normalize("NFC").split(/[,;()/·]+/u).map((x) => x.trim()).filter(Boolean);
  const countries: string[] = [];
  const first = of === "own" ? 1 : 0;
  for (let c; parts.length > first && (c = countryOf(parts.at(-1), src)); parts.pop()) countries.push(c);
  if (of === "state") return { ...(parts[0] ? { state: parts[0] } : {}), countries };
  const last = parts.length > first ? parts.at(-1)! : undefined;
  if (!last || (of === "own" && !countries.length)) return { countries };
  const plain = words(last).trim().split(" ").join("-").slice(0, 60);
  const district = [...new Set(src.regions.flatMap((r) => r.districtWords ?? []).map(words))];
  if (regionSlug(last, src) !== plain) return { state: last, countries };
  const isDistrict = (x: string) => district.some((d) => words(x).includes(d));
  if (!countries.length || parts.length < 2 || isDistrict(last)) return { countries };
  return { ...(parts.slice(first, -1).some(isDistrict) ? { state: last } : { maybe: last }), countries };
}

/**
 * The state or region a municipality's record names, as written today (`maybe`: a name that may be one, or a district),
 * and the countries it says: no more of it read.
 */
export function stateSaid(tree: Reader | undefined, place: Place, src: HouseSourceData = houseSourceData()): { state?: string; maybe?: string; countries: Set<string> } {
  let state: string | undefined;
  let maybe: string | undefined;
  const countries = new Set<string>();
  const seen = new Set<string>();
  for (let p: Place | undefined = place; p && !seen.has(p.id); p = p.parent ? tree?.get<Place>(p.parent) : undefined) {
    seen.add(p.id);
    const take = (x: ReturnType<typeof stateIn>) => {
      state ??= x.state;
      maybe ??= x.maybe;
      for (const c of x.countries) countries.add(c);
    };
    // the state of today: the one with no end, the last written
    for (const j of (p.jurisdictions ?? []).filter((x) => x.kind === "state" && !x.to)) take(stateIn(j.name, "state", src));
    // what it is part of: a region by its kind, or named as one ("województwo …")
    for (const n of p.names) take(stateIn(n.name, p === place ? "own" : foldText(p.kind ?? "") === "state" ? "state" : "parent", src));
  }
  return { ...(state ? { state } : maybe ? { maybe } : {}), countries };
}

const inside = (b: [number, number, number, number] | undefined, c: { lat: number; lon: number }): boolean => !b || (c.lon >= b[0] && c.lat >= b[1] && c.lon <= b[2] && c.lat <= b[3]);

/** What a municipality's record says: the regions its words name, its countries, its state as written today. */
function read(tree: Reader | undefined, place: Place, src: HouseSourceData, known: KnownRegion[]) {
  const { words: all, district } = wordsOf(src, known);
  const units = sourceUnits(src);
  const names = all.filter((w) => w.kind !== "archive");
  const archives = all.filter((w) => w.kind === "archive");
  const hits: { kind: Kind; keys: Set<string> }[] = [];
  const cities = new Set<string>();
  const said = new Set<string>();
  const kept = new Set<string>();
  // a field of a district, a region or a state: each word of it. Another text: a region not at its start (a village may
  // bear its name), a district next to the word "district" — as landsOf reads them (spec 208)
  const text = (value: string, field: boolean, whole = false) => {
    const parts = field ? [value] : value.split(/[,;()/·]+/u);
    for (const u of units) if (u.of.cities?.some((c) => parts.some((part) => isCity(part, c)))) cities.add(u.key);
    parts.forEach((part, n) => {
      const country = field || n > 0 ? countryOf(part, src) : undefined;
      if (country) return void said.add(country);
      let left = words(part);
      const slug = whole ? regionSlug(part, src) : "";
      for (const w of names) {
        const i = left.indexOf(w.text);
        if (i < 0) continue;
        // a state or a region that only holds a district's name is another one
        if (whole && w.kind === "district" && slug !== regionSlug(w.text, src)) continue;
        const is = field || (w.kind === "land" ? n > 0 || i > 0 : district.some((d) => left.slice(0, i + 1).endsWith(d) || left.slice(i + w.text.length - 1) === d));
        left = left.replaceAll(w.text, " | ");
        if (is && w.keys.size) hits.push({ kind: w.kind, keys: w.keys });
      }
    });
  };
  const seen = new Set<string>();
  for (let p: Place | undefined = place; p && !seen.has(p.id); p = p.parent ? tree?.get<Place>(p.parent) : undefined) {
    seen.add(p.id);
    for (const j of p.jurisdictions ?? []) {
      const field = j.kind === "district" || j.kind === "county" || j.kind === "state";
      // a state gone (it has an end) says no country of today
      if (!(j.to && countryOf(j.name, src))) text(j.name, field, j.kind === "state");
      if (j.kind !== "parish") continue;
      for (const id of [j.repository, ...(j.recordsets ?? []).map((r) => tree?.get<RecordSet>(r)?.repository)]) {
        const repo = id ? tree?.get<Repository>(id) : undefined;
        if (!repo) continue;
        const name = words(repo.name ?? "");
        const w = archives.find((a) => name.includes(a.text));
        if (w) hits.push({ kind: "archive", keys: w.keys });
        const country = repo.country ? (/^[A-Za-z]{2}$/u.test(repo.country) ? repo.country.toUpperCase() : countryOf(repo.country, src)) : undefined;
        if (country) kept.add(country);
      }
    }
    for (const n of p.names) text(n.name, p !== place && !!countryOf(n.name, src));
  }
  const { state, maybe } = stateSaid(tree, place, src);
  // the country of the archive of its registers: only where nothing else names one
  return { hits, cities, state, maybe, countries: said.size ? said : kept };
}

/** The command that settles where a municipality lies: a check of its point, or its point first where it has none. */
export const settleRegion = (place: Pick<Place, "id" | "coords"> | undefined, what = `"district:<name>" or "state:<region>"`): string =>
  `strom place ${!place || place.coords ? `verify ${place?.id ?? "L…"} --ok` : `identify ${place.id} --lat <…> --lon <…>`} --jurisdiction ${what} --why "…"`;

/** All a municipality's region is told by, as read() reads it: its record and those it lies in, the archives of its registers. */
function toldBy(tree: Reader | undefined, place: Place): string {
  const out: unknown[] = [place.coords?.lat, place.coords?.lon];
  const seen = new Set<string>();
  for (let p: Place | undefined = place; p && !seen.has(p.id); p = p.parent ? tree?.get<Place>(p.parent) : undefined) {
    seen.add(p.id);
    out.push(p.kind, p.names, p.jurisdictions);
    for (const j of p.jurisdictions ?? [])
      if (j.kind === "parish")
        for (const id of [j.repository, ...(j.recordsets ?? []).map((r) => tree?.get<RecordSet>(r)?.repository)]) {
          const repo = id ? tree?.get<Repository>(id) : undefined;
          out.push(repo?.name, repo?.country);
        }
  }
  return JSON.stringify(out);
}

/** So many municipalities remembered: over it all forgotten, never a part. */
const SETTLED_MAX = 5000;
const settledCache = new WeakMap<HouseSourceData, Map<string, PlaceRegions>>();
/**
 * The regions a municipality lies in, or may lie in (spec 209 K1.4). `known`: those the research has a list of. Worked
 * out once for what its records say — the bridge asks for every municipality with houses at each /status.
 */
export function placeRegions(tree: Reader | undefined, place: Place | undefined, known: KnownRegion[] = [], src: HouseSourceData = houseSourceData()): PlaceRegions {
  if (!place) return { regions: [], sure: false, by: "none" };
  let had = settledCache.get(src);
  if (!had) settledCache.set(src, (had = new Map()));
  const more = evidenceOf(tree, place, src);
  const told = `${JSON.stringify([known.map((k) => [k.key, k.name, k.country, k.names, k.bare]), more])}\n${toldBy(tree, place)}`;
  let out = had.get(told);
  if (!out) {
    if (had.size >= SETTLED_MAX) had.clear();
    const at = settle(tree, place, known, src, more);
    had.set(told, (out = { ...at, regions: at.regions.map((r) => asKept(r, known, src)) }));
  }
  return { ...out, regions: [...out.regions] };
}

/**
 * The regions the research's map of its places puts a municipality in today, of those a list may be made for: `region`
 * the one, none where the map says two of them; its country, where it says one. A land that ended (the map gives many
 * till the year the state gave them up) still says where the municipality lies, where no other holds — the one that
 * ended last, never of two that ended together, and only in a country strom knows every land of: elsewhere the place
 * may have come to a land it does not know.
 */
function mapped(more: PlaceEvidence, all: (RegionOf | KnownRegion)[], src: HouseSourceData): { country?: string; region?: RegionOf; said: boolean } {
  const countries = new Set(more.map.flatMap((e) => e.now).map((id) => id.slice(0, 2).toUpperCase()));
  if (countries.size !== 1) return { said: false };
  const country = [...countries][0]!;
  const mine = all.filter((r) => r.country === country && !isCountryWide(r));
  const of = (id: string): RegionOf[] => {
    const exact = mine.filter((r) => r.key === id);
    return exact.length ? exact : mine.filter((r) => slugsOf(r, src).has(id.slice(3)));
  };
  const found = new Map<string, RegionOf>();
  // a country with no lands to tell apart is its region
  for (const r of all) if (isCountryWide(r) && "region" in r && r.region?.whole && r.country === country) found.set(r.key, r);
  const lands = mine.filter((r) => "region" in r && r.region?.whole);
  for (const e of more.map) {
    const now = [...new Set(e.now)].filter((id) => countryOf(id.slice(3).replaceAll("-", " "), src) !== country);
    let hold = now.flatMap(of);
    if (!now.length && lands.length) {
      const ended = (e.ended ?? []).flatMap(([id, to]) => of(id).filter((r) => lands.includes(r)).map((r) => ({ r, to })));
      const last = Math.max(...ended.map((x) => x.to));
      hold = ended.filter((x) => x.to === last).map((x) => x.r);
    }
    for (const r of hold) found.set(r.key, r);
  }
  return { country, said: found.size > 0, ...(found.size === 1 ? { region: [...found.values()][0]! } : {}) };
}

function settle(tree: Reader | undefined, place: Place, known: KnownRegion[], src: HouseSourceData, more: PlaceEvidence): PlaceRegions {
  const units = sourceUnits(src);
  const { hits, cities, countries, state, maybe } = read(tree, place, src, known);
  const lists = known.filter((k) => !units.some((u) => u.key === k.key));
  const all: RegionOf[] = [...units, ...lists.filter((k) => !k.bare)];
  const get = (keys: Iterable<string>): RegionOf[] => {
    const set = new Set(keys);
    return all.filter((u) => set.has(u.key));
  };
  const map = mapped(more, all, src);
  // the country its record leaves out: the one other records say with the same region, else the one of the map
  const said = countries.size ? countries : new Set([more.country ?? map.country].flatMap((x) => x ?? []));
  const abroad = (key: string): boolean => {
    const c = all.find((u) => u.key === key)?.country;
    return said.size > 0 && !!c && !said.has(c);
  };
  const c = place.coords && Number.isFinite(place.coords.lat) && Number.isFinite(place.coords.lon) ? place.coords : undefined;
  const at = c ? units.filter((u) => inside(u.region.bbox, c) && inside(u.of.bbox, c)) : [];
  /**
   * Of the regions it may be in, the one it is in: the map's, where neither the record nor its point says otherwise;
   * else the one alone its point lies in the box of — a box says it for sure only where all the country around is known.
   */
  const pick = (may: RegionOf[], by: "data" | "position"): PlaceRegions => {
    const near = may.filter((r) => at.some((u) => u.key === r.key));
    const m = map.region;
    if (m) {
      const agree = may.some((r) => r.key === m.key) && (!c || !m.region || at.some((u) => u.key === m.key));
      return agree ? { regions: [m], sure: true, by: "map" } : { regions: near.length ? near : may, sure: false, by };
    }
    if (near.length === 1 && near[0]!.region?.whole) return { regions: near, sure: true, by: "position" };
    return { regions: near.length ? near : may, sure: false, by };
  };

  /**
   * A district that lay in two lands: its record says both. The map tells which of the two, where its point does not
   * say otherwise; where it knows the place and leaves its land open, the point alone in the box of one. Never a third
   * one; a place not on the map stays in both.
   */
  const ofTwo = (two: RegionOf[]): PlaceRegions => {
    const both: PlaceRegions = { regions: two, sure: true, by: "data" };
    if (map.country !== two[0]!.country) return both;
    const m = two.find((r) => r.key === map.region?.key);
    if (m) return !c || at.some((u) => u.key === m.key) ? { regions: [m], sure: true, by: "map" } : both;
    const near = map.said ? [] : two.filter((r) => at.some((u) => u.key === r.key));
    return near.length === 1 && near[0]!.region?.whole ? { regions: near, sure: true, by: "position" } : both;
  };

  // 1. what its record names: a district says more than a name of a land, which its country may rule out
  const sets: { kind: Kind; keys: string[] }[] = [];
  for (const h of hits) {
    const home = [...h.keys].filter((k) => !abroad(k));
    if (home.length) sets.push({ kind: h.kind, keys: home });
    else if (h.kind === "district") sets.push({ kind: h.kind, keys: [...h.keys] });
  }
  if (sets.length) {
    const common = (of: typeof sets) => (of.length ? of[0]!.keys.filter((k) => of.every((s) => s.keys.includes(k))) : []);
    const districts = sets.filter((s) => s.kind === "district");
    const whole = common(sets);
    const one = whole.length ? whole : common(districts);
    if (one.length === 1) return { regions: get(one), sure: true, by: "data" };
    if (one.length) {
      // a district on the border of two: its record says both (ofTwo); a name of more regions, an archive that keeps the registers
      // of more, a town's name two countries share say only which it may be
      const regions = get(one);
      if (one.length === 2 && districts.length && new Set(regions.map((r) => r.country)).size === 1) return ofTwo(regions);
      return pick(regions, "data");
    }
    return { regions: get((districts.length ? districts : sets).flatMap((s) => s.keys)), sure: false, by: "data" };
  }
  if (cities.size) {
    const home = [...cities].filter((k) => !abroad(k));
    if (home.length) return { regions: get(home), sure: home.length === 1, by: "data" };
  }

  // 2. its country alone, or a region of it strom ships nothing of
  const own = (name: string, country?: string, whole = false): PlaceRegions => {
    const slug = regionSlug(name, src);
    const key = whole ? country!.toLowerCase() : country ? (namedAs([slug], country, src)?.key ?? `${country.toLowerCase()}-${slug}`) : slug;
    const had = whole ? undefined : (lists.find((k) => k.key === key) ?? lists.find((k) => !isCountryWide(k) && sameCountry(k, { country }) && slugsOf(k, src).has(slug)));
    const { bare, ...kept } = had ?? { key, name, ...(country ? { country } : {}) };
    return { regions: [{ ...kept, ...(bare ? { name } : {}) }], sure: true, by: "data" };
  };
  const slug = state ? regionSlug(state, src) : "";
  if (said.size === 1 && (countries.size || state)) {
    const country = [...said][0]!;
    const home = units.filter((u) => u.country === country);
    const whole = home.filter((u) => u.region.whole);
    if (whole.length === 1) return { regions: get([whole[0]!.key]), sure: true, by: "data" };
    if (whole.length) return pick(whole, "data");
    if (state && slug) return own(state, country);
    if (map.region?.country === country) return pick([map.region, ...home.filter((u) => at.includes(u) && u.key !== map.region!.key)], "position");
    const near = home.filter((u) => at.includes(u));
    // a name that may be a district: a region where another record, or a list, knows it as one; else not sure
    if (maybe && regionSlug(maybe, src) && !lists.some((k) => isCountryWide(k) && k.country === country)) {
      const named = own(maybe, country);
      if (more.known?.includes(country) || lists.some((k) => k.key === named.regions[0]!.key)) return named;
      return { regions: [...named.regions, ...near], sure: false, by: "data" };
    }
    if (near.length) return pick(near, "position");
    return own(countryName(country), country, true);
  }

  // 3. nothing of it known: its point; a region it names that none of those is rules out all of a country known in part
  if (map.region) return pick([map.region, ...at.filter((u) => u.key !== map.region!.key)], "position");
  if (at.length) {
    if (state && slug && at.every((u) => !u.region.whole)) return { ...own(state), sure: false };
    const home = at.filter((u) => !abroad(u.key));
    return home.length ? pick(home, "position") : { regions: at, sure: false, by: "position" };
  }
  if (state && slug && !said.size) return own(state);
  return { regions: [], sure: false, by: "none" };
}
