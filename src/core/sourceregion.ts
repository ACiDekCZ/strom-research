// Which region (a historical land, a country) a municipality lies in, for the sources of its houses (spec 209 K1.4): from
// what its record says — its district, region and state, what it is part of, its names, the archive of its registers —
// against the regions strom ships (assets/housesources.json) and those the research has a list of; its country first of
// all rules out the regions of another one. Its point decides only where the record says nothing, and never between two
// it lies in both boxes of: each is offered then, and the brief says so. No country and no region is named here: those
// strom ships are data, the names of countries come from the system (Intl.DisplayNames), the rest from the research.

import { isCity, houseSourceData, words, type HouseSourceData, type SourceLand, type SourceRegion } from "./housesources.ts";
import type { Place, RecordSet, Repository } from "./model.ts";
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
  /** What says it: its record, its point alone, or nothing. */
  by: "data" | "position" | "none";
}

/** A region the research has a list of, as the determination needs it. */
export interface KnownRegion {
  key: string;
  name: string;
  country?: string;
  names?: string[];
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
  for (const k of known) if (!isCountryWide(k)) for (const n of [k.name, ...(k.names ?? [])]) add(n, "land", k.key);
  const out = { words: [...by.values()].sort((a, b) => b.text.length - a.text.length), district: [...new Set(src.regions.flatMap((r) => r.districtWords ?? []).map(words))] };
  if (had.size > 20) had.clear();
  had.set(sign, out);
  return out;
}

const isCountryWide = (k: { key: string; country?: string }): boolean => !!k.country && k.key === k.country.toLowerCase();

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
  let state: string | undefined;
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
    // the state of today: the one with no end, the last written
    for (const j of (p.jurisdictions ?? []).filter((x) => x.kind === "state" && !x.to && !countryOf(x.name, src))) if (!state) state = j.name.normalize("NFC").trim();
    // what it is part of, named as a region ("województwo …")
    if (p !== place && !state) {
      const n = p.names[0]?.name.normalize("NFC").trim();
      if (n && !countryOf(n, src) && regionSlug(n, src) !== words(n).trim().split(" ").join("-")) state = n;
    }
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
  // the country of the archive of its registers: only where nothing else names one
  return { hits, cities, countries: said.size ? said : kept, state };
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
    out.push(p.names, p.jurisdictions);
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
  const told = `${JSON.stringify(known.map((k) => [k.key, k.name, k.country, k.names]))}\n${toldBy(tree, place)}`;
  let out = had.get(told);
  if (!out) {
    if (had.size >= SETTLED_MAX) had.clear();
    had.set(told, (out = settle(tree, place, known, src)));
  }
  return { ...out, regions: [...out.regions] };
}

function settle(tree: Reader | undefined, place: Place, known: KnownRegion[], src: HouseSourceData): PlaceRegions {
  const units = sourceUnits(src);
  const { hits, cities, countries: said, state } = read(tree, place, src, known);
  const lists = known.filter((k) => !units.some((u) => u.key === k.key));
  const all: RegionOf[] = [...units, ...lists];
  const get = (keys: Iterable<string>): RegionOf[] => {
    const set = new Set(keys);
    return all.filter((u) => set.has(u.key));
  };
  const abroad = (key: string): boolean => {
    const c = all.find((u) => u.key === key)?.country;
    return said.size > 0 && !!c && !said.has(c);
  };
  const c = place.coords && Number.isFinite(place.coords.lat) && Number.isFinite(place.coords.lon) ? place.coords : undefined;
  const at = c ? units.filter((u) => inside(u.region.bbox, c) && inside(u.of.bbox, c)) : [];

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
      // a district on the border of two: its record says both; a name of more regions, an archive that keeps the registers
      // of more, a town's name two countries share say only which it may be — its point tells those apart where it can
      const regions = get(one);
      if (one.length === 2 && districts.length && new Set(regions.map((r) => r.country)).size === 1) return { regions, sure: true, by: "data" };
      const near = regions.filter((r) => at.some((u) => u.key === r.key));
      return near.length === 1 ? { regions: near, sure: true, by: "position" } : { regions: near.length ? near : regions, sure: false, by: "data" };
    }
    return { regions: get((districts.length ? districts : sets).flatMap((s) => s.keys)), sure: false, by: "data" };
  }
  if (cities.size) {
    const home = [...cities].filter((k) => !abroad(k));
    if (home.length) return { regions: get(home), sure: home.length === 1, by: "data" };
  }

  // 2. its country alone, or a region of it strom ships nothing of
  const own = (key: string, name: string, country?: string): PlaceRegions => {
    const slug = regionSlug(name, src);
    const had = lists.find((k) => k.key === key) ?? (country && key === country.toLowerCase() ? undefined : lists.find((k) => !isCountryWide(k) && (!k.country || !country || k.country === country) && [k.name, ...(k.names ?? [])].some((n) => regionSlug(n, src) === slug)));
    return { regions: [had ?? { key, name, ...(country ? { country } : {}) }], sure: true, by: "data" };
  };
  const slug = state ? regionSlug(state, src) : "";
  if (said.size === 1) {
    const country = [...said][0]!;
    const home = units.filter((u) => u.country === country);
    const whole = home.filter((u) => u.region.whole);
    if (whole.length) {
      const near = whole.filter((u) => at.includes(u));
      if (whole.length === 1) return { regions: get([whole[0]!.key]), sure: true, by: "data" };
      return near.length === 1 ? { regions: get([near[0]!.key]), sure: true, by: "position" } : { regions: get((near.length ? near : whole).map((u) => u.key)), sure: false, by: "data" };
    }
    if (state && slug) return own(`${country.toLowerCase()}-${slug}`, state, country);
    const near = home.filter((u) => at.includes(u));
    if (near.length) return { regions: get(near.map((u) => u.key)), sure: false, by: "position" };
    return own(country.toLowerCase(), countryName(country), country);
  }

  // 3. nothing of it known: its point
  if (at.length) return { regions: get(at.map((u) => u.key)), sure: at.length === 1, by: "position" };
  if (state && slug && !said.size) return own(slug, state);
  return { regions: [], sure: false, by: "none" };
}
