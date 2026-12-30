// The sources a house's research goes through (spec 145 T5), by region: data (assets/housesources.json), never a country
// named in code. The brief of a house's task, of a municipality's skeleton and of a house's look lists them for the agent;
// the house gets only what said something, one line of what was gone through ("gone through: …") and the steps by hand
// that belong to it — never the list.

import { readAsset } from "./assets.ts";
import { REGION_SOURCE_KINDS, type House, type Place, type RecordSet, type RegionSourceKind, type Repository } from "./model.ts";
import { gapSaid, inLists, ownItems, regionLists, regionRows, regionsOfPlace, REGION_KIND_SAID, type RegionList } from "./regionsources.ts";
import { placeRegions, settleRegion, type PlaceRegions } from "./sourceregion.ts";
import { sourceWay, WAITS_DECISION, wayLead, type Way } from "./sourceroute.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** One source of the list: what to go through, where, and who can (the agent itself, or only the person by hand). */
export interface HouseSourceItem {
  id: string;
  what: string;
  where?: string;
  /**
   * strom: strom asks the service itself (spec 145 T15), the agent only picks from what it found. As the list ships it,
   * hand: a place with no site, a person's; at a site its archive decides (spec 211 K3.3, `way`), and in what sourcesFor
   * gives it is as it goes now.
   */
  by: "agent" | "hand" | "strom";
  /** The site that decides, where `where` is more than an address. */
  url?: string;
  /** Never but by a person, whatever its site: the street panorama. */
  hand?: "panorama";
  /** The person's own, chosen to be gone through by them. */
  own?: true;
  /** How it is gone through at its site: said to the one who goes. */
  how?: string;
  /** By hand before its site decided (spec 211 K3.3): a research that says nothing of it did not go through it. */
  wasHand?: true;
  /** Its print before it was only worded anew (printOf): lists made over it hold. */
  print?: string;
  /** How it is gone through now (core/sourceroute.ts): given by sourcesFor. */
  way?: Way;
  /** It looks at the house's point: left out of a search for a picture of a house with no point good enough (spec 145 T17). */
  point?: true;
  /** The historical lands of the region it speaks of (spec 208): listed only for a municipality of one of them. None: each. */
  lands?: string[];
  /** The words a skeleton names it with (spec 208): one done before it was on the list is known to lack it. */
  marks?: string[];
  /** What of a region's sources it is (spec 209 K1.2). */
  kind?: RegionSourceKind;
  /** The day it came onto the list strom ships (spec 210 K5.4), later than its first ones: a house researched before has not seen it. */
  added?: string;
}


/** A historical land of a region: the words that say it, and the districts that lie in it (one on the border in each). */
export interface SourceLand {
  id: string;
  name: string;
  names: string[];
  districts: string[];
  /** A city known by its name alone to lie in it (1228): said where nothing else says the land — a district named goes before it. */
  cities?: string[];
  /** The archives that keep the registers of its parishes (one that keeps them of more lands in each). */
  archives?: string[];
  /** Its name for a person, by the language ("en" too where the name is not it). */
  label?: Record<string, string>;
  /** Roughly where it lies: only where the record of a municipality says nothing (spec 209 K1.4). */
  bbox?: [number, number, number, number];
}

/** The parts of the list: a municipality's skeleton, each house, a special house besides, a house's look. */
export const SOURCE_PARTS = ["town", "house", "special", "look"] as const;
export type SourcePart = (typeof SOURCE_PARTS)[number];

export interface SourceRegion extends Partial<Record<SourcePart, HouseSourceItem[]>> {
  id: string;
  name: string;
  /** [west, south, east, north], degrees (WGS 84). */
  bbox: [number, number, number, number];
  lands?: SourceLand[];
  /** The words a district is named with in a text that need not be one ("okres", "Bezirk"). */
  districtWords?: string[];
  /** The code of its country ("CZ"); whole: the region is the whole of it. */
  country?: string;
  whole?: true;
  label?: Record<string, string>;
  /** Of a region with no lands: the words that say it, its districts, its cities, longer names that hold its own and lie elsewhere. */
  names?: string[];
  districts?: string[];
  cities?: string[];
  archives?: string[];
  notNames?: string[];
}

export interface HouseSourceData {
  general: Partial<Record<SourcePart, HouseSourceItem[]>>;
  regions: SourceRegion[];
  /** Usual names of countries the system does not know, by their code. */
  countryNames?: Record<string, string[]>;
  /** The words for a region a name is written with ("kraj", "Land"): left out when two names are compared. */
  regionWords?: string[];
  /** Regions strom ships nothing of, each with its names in more languages: one region, one list, whatever its records say. */
  regionNames?: { key: string; country: string; names: string[] }[];
}

let data: HouseSourceData | undefined;

/** The list strom ships, read once (none readable: empty). */
export function houseSourceData(): HouseSourceData {
  if (data) return data;
  try {
    const raw = JSON.parse(readAsset("housesources.json") ?? "{}") as Partial<HouseSourceData>;
    data = { general: raw.general ?? {}, regions: Array.isArray(raw.regions) ? raw.regions : [], ...(raw.countryNames ? { countryNames: raw.countryNames } : {}), ...(raw.regionWords ? { regionWords: raw.regionWords } : {}), ...(Array.isArray(raw.regionNames) ? { regionNames: raw.regionNames } : {}) };
  } catch {
    data = { general: {}, regions: [] };
  }
  return data;
}

/** Whether strom ships sources of a region (else it is only known apart from its neighbours). */
const hasSources = (r: SourceRegion | undefined): boolean => !!r && SOURCE_PARTS.some((p) => r[p]?.length);

/**
 * The regions strom ships sources of that a municipality lies in, or may: by what its record says, its point only where
 * that says nothing (spec 209 K1.4). None: neither known, or a region strom ships no sources of.
 */
export function regionsOf(place: Place | undefined, src: HouseSourceData = houseSourceData(), tree?: Pick<Tree, "get">): SourceRegion[] {
  return [...new Set(placeRegions(tree, place, [], src).regions.map((r) => r.region))].filter((r): r is SourceRegion => hasSources(r));
}

/** A text as its folded words, one space between and around: a name is found in it whole, never inside a word. */
export const words = (s: string) => ` ${foldText(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).join(" ")} `;

interface LandWord {
  text: string;
  /** The word says the land itself, a district that lies in it, or an archive of its registers. */
  kind: "land" | "district" | "archive";
  lands: Set<string>;
}

const landWords = new WeakMap<SourceRegion, { all: LandWord[]; archives: LandWord[]; district: string[] }>();

/** A region's words of its lands, the longest first (so "Nový Jičín" is never "Jičín"). */
function wordsOfLands(r: SourceRegion): { all: LandWord[]; archives: LandWord[]; district: string[] } {
  const had = landWords.get(r);
  if (had) return had;
  const by = new Map<string, LandWord>();
  for (const l of r.lands ?? [])
    for (const [list, kind] of [[l.districts, "district"], [l.names, "land"], [l.archives ?? [], "archive"]] as const)
      for (const n of list) {
        const text = words(n);
        const w = by.get(text) ?? { text, kind, lands: new Set<string>() };
        w.lands.add(l.id);
        by.set(text, w);
      }
  const sorted = [...by.values()].sort((a, b) => b.text.length - a.text.length);
  const out = { all: sorted.filter((w) => w.kind !== "archive"), archives: sorted.filter((w) => w.kind === "archive"), district: (r.districtWords ?? []).map(words) };
  landWords.set(r, out);
  return out;
}

/**
 * Whether a part of a place's name is the city itself: its name alone, with the number of its district or a part of it
 * after a hyphen ("Praha 5", "Praha-Libeň") — never a name that only holds or resembles it ("Nová Praha", "Praha u Lhoty").
 */
export function isCity(part: string, city: string): boolean {
  const p = foldText(part);
  const c = foldText(city);
  return p.startsWith(c) && /^(?:$|\s*[-‐-―]\s*[\p{L}\p{N}]|\s+\p{Nd}+(?![\p{L}\p{N}])|\s+[ivx]+\s*(?:$|[-‐-―]))/u.test(p.slice(c.length));
}

/**
 * The lands of a region a municipality may lie in (spec 208 K1.2), from what its record says — its state, region and
 * district, its names (a city known by its name alone), what it is part of, the archive of its registers; never from its point (a border is no
 * rectangle). The land common to all of it: one — sure; several — on the border, or nothing said of it: each.
 */
export function landsOf(tree: Pick<Tree, "get"> | undefined, place: Place | undefined, region: SourceRegion): SourceLand[] {
  const lands = region.lands ?? [];
  if (!place || lands.length < 2) return lands;
  const { all, archives, district } = wordsOfLands(region);
  const sets: Set<string>[] = [];
  const cities = new Set<string>();
  /** A field of a district, a region or a state: each word of it. Another text: a land not at its start (a village may bear its name), a district next to the word "district". */
  const read = (text: string, field: boolean) => {
    const parts = field ? [text] : text.split(/[,;()/·]+/u);
    for (const l of lands) if (l.cities?.some((c) => parts.some((part) => isCity(part, c)))) cities.add(l.id);
    parts.forEach((part, n) => {
      let left = words(part);
      for (const w of all) {
        const i = left.indexOf(w.text);
        if (i < 0) continue;
        const said =
          field ||
          (w.kind === "land" ? n > 0 || i > 0 : district.some((d) => left.slice(0, i + 1).endsWith(d) || left.slice(i + w.text.length - 1) === d));
        left = left.replaceAll(w.text, " | ");
        if (said) sets.push(w.lands);
      }
    });
  };
  const seen = new Set<string>();
  for (let p: Place | undefined = place; p && !seen.has(p.id); p = p.parent ? tree?.get<Place>(p.parent) : undefined) {
    seen.add(p.id);
    for (const j of p.jurisdictions ?? []) {
      read(j.name, j.kind === "district" || j.kind === "county" || j.kind === "state");
      if (j.kind !== "parish") continue;
      for (const id of [j.repository, ...(j.recordsets ?? []).map((r) => tree?.get<RecordSet>(r)?.repository)]) {
        const name = id ? words(tree?.get<Repository>(id)?.name ?? "") : "";
        const w = name ? archives.find((a) => name.includes(a.text)) : undefined;
        if (w) sets.push(w.lands);
      }
    }
    for (const n of p.names) read(n.name, false);
  }
  if (!sets.length) return cities.size ? lands.filter((l) => cities.has(l.id)) : lands;
  const common = lands.filter((l) => sets.every((s) => s.has(l.id)));
  // no land in common (a wrong district among them): nothing sure, each that is said
  return common.length ? common : lands.filter((l) => sets.some((s) => s.has(l.id)));
}

export interface SourceGroup {
  region?: string;
  items: HouseSourceItem[];
  /** The lands of the region the municipality may lie in, where the region tells its sources by them. */
  lands?: SourceLand[];
  /** The research's own list of a region (spec 209), and what of the kinds the region has not. */
  own?: RegionList;
}

type Reader = Pick<Tree, "get"> & Partial<Pick<Tree, "list">>;

/** The lists of regions the research has (a reader that lists nothing: none). */
const listsOf = (tree: Reader | undefined): RegionList[] => (tree?.list ? regionLists(tree as Pick<Tree, "get" | "list">) : []);

/** Where a municipality lies, and the lists the research has of those regions. */
function whereIs(tree: Reader | undefined, place: Place | undefined, src: HouseSourceData): { at: PlaceRegions; lists: RegionList[] } {
  const lists = listsOf(tree);
  const at = lists.length ? regionsOfPlace(tree as Pick<Tree, "get" | "list">, place, lists) : placeRegions(tree, place, [], src);
  return { at, lists: lists.filter((l) => at.regions.some((r) => r.key === l.key || l.was?.includes(r.key))) };
}

/** The research's own lists of the regions a municipality lies in, or may. */
export const listsAt = (tree: Reader, place: Place | undefined): RegionList[] => whereIs(tree, place, houseSourceData()).lists;

/**
 * The items of a part for a municipality: its regions' where they have the part (the general ones else, and besides where
 * one it may lie in has none); a special house's and a look's: the general ones and the regions' besides. Each region
 * apart, by its name — of a region with lands only the sources of the municipality's (spec 208), of each it may lie in
 * where that is not sure. The list the research made of its region (spec 209) corrects the shipped one, its own sources
 * come after; once it is done it stands in the place of the general one where it has the part.
 */
export function sourcesFor(place: Place | undefined, part: SourcePart, src: HouseSourceData = houseSourceData(), tree?: Reader): SourceGroup[] {
  return listedFor(place, part, src, tree).map((g) => ({ ...g, items: g.items.map((x) => goneThrough(tree, x)) }));
}

/** An item as it is gone through now: by its site, not by the word it is kept with. */
function goneThrough(tree: Reader | undefined, x: HouseSourceItem): HouseSourceItem {
  const way = sourceWay(tree, x);
  return { ...x, by: !way.agent ? "hand" : x.by === "strom" ? "strom" : "agent", way, ...(way.agent && x.by === "hand" ? { wasHand: true as const } : {}) };
}

function listedFor(place: Place | undefined, part: SourcePart, src: HouseSourceData, tree: Reader | undefined): SourceGroup[] {
  const { at, lists } = whereIs(tree, place, src);
  const units = at.regions.map((r) => r.region);
  const regions = [...new Set(units)].filter((r): r is SourceRegion => !!r?.[part]?.length);
  const general = src.general[part] ?? [];
  const besides = part === "special" || part === "look";
  const own = lists.map((l) => ({ region: l.name, items: ownItems(l, part), own: l })).filter((g) => g.items.length);
  // a region of the municipality no list of sources speaks of: the general one holds for it
  const bare = at.regions.some((r) => !r.region?.[part]?.length && !lists.some((l) => l.key === r.key && l.done && own.some((g) => g.own === l)));
  return [
    ...(general.length && (besides || !at.regions.length || bare) ? [{ items: general }] : []),
    ...regions.map((r) => {
      const all = r[part]!.flatMap((x) => inLists(x, lists) ?? []);
      if (!r.lands?.length || !all.some((x) => x.lands)) return { region: r.name, items: all };
      const may = landsOf(tree, place, r);
      const sure = at.sure ? may.filter((l) => at.regions.some((x) => x.land === l)) : [];
      const lands = sure.length ? sure : may;
      return { region: r.name, items: all.filter((x) => !x.lands || x.lands.some((id) => lands.some((l) => l.id === id))), lands };
    }),
    ...own,
  ];
}

/** How a source of a list is named to strom and in what a house keeps (spec 210): one strom ships by its ID, a region's own with the region's key. */
export const sourceRefOf = (g: SourceGroup, x: Pick<HouseSourceItem, "id">): string => (g.own ? `${g.own.key}:${x.id}` : x.id);

const itemLine = (x: HouseSourceItem, ref: string | undefined, of?: string, note?: string) => `  - ${ref ? `[${ref}] ` : ""}${note ? `(${note}) ` : ""}${of ? `${of}: ` : ""}${wayLead(x.by, x.way)}${x.what}${x.where ? ` — ${x.where}` : ""}${x.how && x.by !== "hand" ? `. How: ${x.how}` : ""}`;

/** The items of a group as lines; where its land is not sure, each source of one land says which (K1.2). */
function groupLines(g: SourceGroup, items: HouseSourceItem[], opts: { named?: boolean; note?: (ref: string) => string | undefined } = {}): string[] {
  const unsure = (g.lands?.length ?? 0) > 1;
  return items.map((x) => itemLine(x, opts.named === false ? undefined : sourceRefOf(g, x), unsure && x.lands ? g.lands!.filter((l) => x.lands!.includes(l.id)).map((l) => l.name).join(", ") : undefined, opts.note?.(sourceRefOf(g, x))));
}

const landLine = (g: SourceGroup, place: Place | undefined): string[] =>
  (g.lands?.length ?? 0) > 1
    ? [
        `    its land is not sure (${g.lands!.map((l) => l.name).join(" or ")}: on the border, or its record names no region or district): the sources of each are listed, marked by their land — settle it first (its district, on the border the land itself: ${settleRegion(place, `"district:<name>" or "state:<land>"`)}), then go only through those of its own`,
      ]
    : [];

/**
 * What the brief says of the region of a municipality (spec 209 K1.4, K1.5): not sure, or on the border of two; whose
 * list of sources there is; how a source found along the way is added to it, for every municipality and house there.
 */
function regionLines(tree: Reader, place: Place | undefined, lands: boolean): string[] {
  if (!place) return [];
  const { at, lists } = whereIs(tree, place, houseSourceData());
  const names = at.regions.map((r) => r.name);
  const out: string[] = [];
  const settle = settleRegion(place);
  if (!names.length) out.push(`  its region is not known (its record names no district, region or state, and it has no point): the general list holds — settle it first: ${settle}`);
  else if (!at.sure) {
    // the lands of one region alone: said at its sources
    if (!lands || new Set(at.regions.map((r) => r.region)).size > 1) out.push(`  its region is not sure (${names.join(" or ")}): the sources of each are listed — settle it first: ${settle}, then go only through those of its own`);
  } else if (names.length > 1) out.push(`  it lies on the border of ${names.join(" and ")}: the sources of both are listed`);
  for (const l of lists) {
    const { none } = regionRows(l.key, l);
    if (none.length) out.push(`  not there in ${l.name} (looked for): ${none.map((n) => `${REGION_KIND_SAID[n.kind]}${n.what ? ` — ${n.what}` : ""}`).join("; ")}`);
  }
  if (at.sure)
    out.push(
      `  a source of the region (${at.regions.map((r) => `${r.name}: ${r.key}`).join(", ")}) that is not listed, found along the way and opened — onto its list, for every municipality and house there: strom house sources add --region ${at.regions[0]!.key} --kind ${REGION_SOURCE_KINDS.join("|")} --what "<what it holds>" --url <…> [--years 1790-1850]; a listed one that does not answer: strom house sources mark <id> --region ${at.regions[0]!.key} --gone "<what it says>" (a refusal — 403, 429, a consent not given — is not that)`,
    );
  // a list made: what it does not cover here is looked for by a task of the region, once (spec 209 K4.3)
  for (const l of at.sure ? lists.filter((x) => x.done) : []) {
    const said = (l.gaps ?? []).filter((g) => !g.place || g.place === place.id);
    out.push(
      `  ${l.name}: this municipality, or years its list does not cover at all — said once, looked for by a task of its own: strom house sources gap --region ${l.key} --place ${place.id} [--years 1650-1700] --why "<what is missed>"${said.length ? `; said already: ${said.map((g) => `${gapSaid(tree, g)}${g.seen ? ` (looked for ${g.seen})` : ""}`).join("; ")}` : ""}`,
    );
  }
  return out;
}

/** How much of a source was read, as the brief shows it to be written (spec 208 K2.1): a printed one as any other. */
const RANGE_SAID = `--range whole|targeted|part [--years 1790-1810] [--pages "<read, or the hits of a full-text search>"]`;

/** Whether a text names a source of the list: one of its marks as a whole word. */
const namesIt = (text: string, x: HouseSourceItem) => (x.marks ?? []).some((m) => text.includes(words(m)));

/** All a record says, as words: what names a source of the list (marks) before the sources had names. */
export const sourceSaid = (rec: House | undefined): string =>
  !rec ? "" : words([rec.text, ...[rec.passed, rec.manual, rec.archiveOnly, rec.unknown, rec.timeline].flatMap((l) => (l as object[]).map((x) => Object.values(x).filter((v) => typeof v === "string").join(" ")))].filter(Boolean).join(" "));

/**
 * The sources of its land a municipality's skeleton done before them says nothing of (spec 208 K1.4), for a task of one
 * of its houses the person asked for: gone through once, written into the skeleton. Never a task or a notice of its
 * own, never for a task raised by itself, never a reason a task cannot close.
 */
export function lateSources(tree: Tree, placeId: string | undefined, rec: House | undefined, since: Set<string> = new Set()): string[] {
  if (!placeId || !rec || (!rec.done && !rec.passed.some((p) => p.checklist))) return [];
  const said = sourceSaid(rec);
  const out: string[] = [];
  for (const g of sourcesFor(tree.get<Place>(placeId), "town", undefined, tree)) {
    const late = { ...g, items: g.items.filter((x) => (x.lands && x.marks && !namesIt(said, x)) || since.has(sourceRefOf(g, x))) };
    if (late.items.length) out.push(...landLine(late, tree.get<Place>(placeId)), ...groupLines(late, late.items));
  }
  if (!out.length) return [];
  return [
    `## Sources of the municipality its skeleton does not name (${placeId}: done before they were on the list)`,
    ...out,
    `  Go through each once in this task, for the municipality and this house's number; then a line of its own for each: strom house add passed --town ${placeId} --of <its ID> --what "<the source: what it says, or nothing found>" --found yes|no ${RANGE_SAID} — what it says of the municipality into its skeleton, of the house into the house.`,
  ];
}

/**
 * The list a session is given (the brief): the skeleton's for a municipality's task, each house's and a special house's
 * for a house's research, the look's for a house's look — with how it is gone through, never into the house. A search for
 * the picture of a house whose point is not known (unplaced): none of those at the house's point (1214 N3) — strom looks
 * only by its street and number then.
 */
export function sourceChecklist(tree: Tree, placeId: string | undefined, work: "town" | "house" | "look", opts: { unplaced?: boolean } = {}): string[] {
  const place = placeId ? tree.get<Place>(placeId) : undefined;
  const special = { part: "special" as const, head: SPECIAL };
  const out = listLines(tree, place, work === "town" ? [{ part: "town" }] : work === "house" ? [{ part: "house" }, special] : [{ part: "look" }], opts);
  if (!out.length) return [];
  if (!opts.unplaced) out.push(...regionLines(tree, place, out.some((l) => l.includes("its land is not sure"))));
  const ref = work === "town" ? "--town <L…>" : "A…";
  const named = work !== "look";
  return [
    "## Sources to go through (the list is yours, never the house's)",
    ...out,
    "  Go through each that can say something of this house: what said something is a finding of its own (with its source);",
    "  a step by hand only where it belongs to the house, with its link and what to do. No new tasks or questions from the list.",
    ...waitingSaid(out, named),
    ...howWritten(ref, named),
  ];
}

const SPECIAL = "a special house (a mill, an inn, a smithy, a parish, a school) besides";

/** The sources of the parts of a list as lines: only: those alone, each with what is said of it. */
function listLines(tree: Tree, place: Place | undefined, parts: { part: SourcePart; head?: string }[], opts: { unplaced?: boolean; only?: Map<string, string | undefined> }): string[] {
  const out: string[] = [];
  // a source of the region's own that says of the municipality and of its houses the same: one line
  const there = new Set<string>();
  for (const { part, head } of parts) {
    const lines: string[] = [];
    for (const g of sourcesFor(place, part, undefined, tree)) {
      const items = g.items.filter((x) => (!opts.unplaced || x.point !== true) && (!opts.only || opts.only.has(sourceRefOf(g, x))) && !there.has(`${sourceRefOf(g, x)} ${x.what}`));
      if (!items.length) continue;
      for (const x of items) there.add(`${sourceRefOf(g, x)} ${x.what}`);
      if (g.region) lines.push(`  ${g.region}:`);
      lines.push(...landLine(g, place), ...groupLines(g, items, { named: part !== "look", note: (ref) => opts.only?.get(ref) }));
    }
    if (head && lines.length) out.push(`  ${head}:`);
    out.push(...lines);
  }
  return out;
}

/** What becomes of a source whose archive the person decided nothing about yet: left, never written as by hand for good. */
function waitingSaid(lines: string[], named: boolean): string[] {
  if (!lines.some((l) => l.includes(WAITS_DECISION))) return [];
  return [
    `  One that ${WAITS_DECISION} is not by hand: only the decision is missing (the Strom app, or strom allow archive — the person's, never yours). Do not open it, write no step by hand for it (house add manual), go through the others${named ? "; its ID goes into --left at the end, the next task of the house takes it once the person decides" : ""} — and say in your last words that it waits for the decision.`,
  ];
}

/** How what was gone through is written (spec 210 K5.4): each source by its ID, so that what is left is known. */
function howWritten(ref: string, named: boolean): string[] {
  const of = named ? " --of <its ID>" : "";
  return [
    `  A source read (a topography, a chronicle, a book, a full text, a register) — one line of its own for each, found or not, with how much of it was read: strom house add passed ${ref}${of} --what "<the source, its volume>" --found yes|no ${RANGE_SAID} (targeted: the years or the pages)${named ? "; one that does not open: --unavailable in place of --range" : ""}.`,
    `  What was only looked up (a point, a map, a list) and said nothing is named in one line at the end: strom house add passed ${ref} --checklist${named ? ' --of "<their IDs, by commas>" --left "<the IDs not gone through>"' : ""} --what "<gone through: …>" (in the research language).`,
  ];
}

/**
 * The list of a task that goes through some sources alone, or through every one again (spec 210 K5.2, K5.3): the
 * municipality's and the house's, those of `only` where it is given, each with how it stands with the house.
 */
export function scopeChecklist(tree: Tree, placeId: string | undefined, only: Map<string, string | undefined> | undefined): string[] {
  const place = placeId ? tree.get<Place>(placeId) : undefined;
  const out = listLines(
    tree,
    place,
    [
      { part: "town", head: `of the municipality — what each says of it with --town ${placeId ?? "L…"}, of the house into the house` },
      { part: "house", head: "of the house" },
      { part: "special", head: SPECIAL },
    ],
    { ...(only ? { only } : {}) },
  );
  if (!out.length) return [];
  if (!only) out.push(...regionLines(tree, place, out.some((l) => l.includes("its land is not sure"))));
  return [
    only ? "## Sources of this task: these alone, no other (the list is yours, never the house's)" : "## Sources of this task: every one again (the list is yours, never the house's)",
    ...out,
    "  What said something is a finding of its own (with its source). No new tasks or questions from the list.",
    ...waitingSaid(out, true),
    ...howWritten("A…", true),
    "  Each of them is named so before the task closes: read, in part, not opened, or left.",
  ];
}
