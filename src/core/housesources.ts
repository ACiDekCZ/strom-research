// The sources a house's research goes through (spec 145 T5), by region: data (assets/housesources.json), never a country
// named in code. The brief of a house's task, of a municipality's skeleton and of a house's look lists them for the agent;
// the house gets only what said something, one line of what was gone through ("gone through: …") and the steps by hand
// that belong to it — never the list.

import { readAsset } from "./assets.ts";
import type { House, Place, RecordSet, Repository } from "./model.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** One source of the list: what to go through, where, and who can (the agent itself, or only the person by hand). */
export interface HouseSourceItem {
  id: string;
  what: string;
  where?: string;
  /** strom: strom asks the service itself (spec 145 T15), the agent only picks from what it found. */
  by: "agent" | "hand" | "strom";
  /** It looks at the house's point: left out of a search for a picture of a house with no point good enough (spec 145 T17). */
  point?: true;
  /** The historical lands of the region it speaks of (spec 208): listed only for a municipality of one of them. None: each. */
  lands?: string[];
  /** The words a skeleton names it with (spec 208): one done before it was on the list is known to lack it. */
  marks?: string[];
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
}

export interface HouseSourceData {
  general: Partial<Record<SourcePart, HouseSourceItem[]>>;
  regions: SourceRegion[];
}

let data: HouseSourceData | undefined;

/** The list strom ships, read once (none readable: empty). */
export function houseSourceData(): HouseSourceData {
  if (data) return data;
  try {
    const raw = JSON.parse(readAsset("housesources.json") ?? "{}") as Partial<HouseSourceData>;
    data = { general: raw.general ?? {}, regions: Array.isArray(raw.regions) ? raw.regions : [] };
  } catch {
    data = { general: {}, regions: [] };
  }
  return data;
}

const inBox = (r: SourceRegion, c: { lat: number; lon: number }) => c.lon >= r.bbox[0] && c.lat >= r.bbox[1] && c.lon <= r.bbox[2] && c.lat <= r.bbox[3];

/** The regions whose box holds a municipality's point (none: no point, or none holds it). */
export function regionsOf(place: Place | undefined, all: SourceRegion[] = houseSourceData().regions): SourceRegion[] {
  const c = place?.coords;
  if (!c || !Number.isFinite(c.lat) || !Number.isFinite(c.lon)) return [];
  return all.filter((r) => inBox(r, c));
}

/** A text as its folded words, one space between and around: a name is found in it whole, never inside a word. */
const words = (s: string) => ` ${foldText(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean).join(" ")} `;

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
function isCity(part: string, city: string): boolean {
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
}

/**
 * The items of a part for a municipality: its regions' where they have the part (the general ones else); a special
 * house's and a look's: the general ones and the regions' besides. Each region apart, by its name — of a region with
 * lands only the sources of the municipality's (spec 208), of each it may lie in where that is not sure.
 */
export function sourcesFor(place: Place | undefined, part: SourcePart, src: HouseSourceData = houseSourceData(), tree?: Pick<Tree, "get">): SourceGroup[] {
  const regions = regionsOf(place, src.regions).filter((r) => r[part]?.length);
  const general = src.general[part] ?? [];
  const besides = part === "special" || part === "look";
  if (!regions.length) return general.length ? [{ items: general }] : [];
  return [
    ...(besides && general.length ? [{ items: general }] : []),
    ...regions.map((r) => {
      const all = r[part]!;
      if (!r.lands?.length || !all.some((x) => x.lands)) return { region: r.name, items: all };
      const lands = landsOf(tree, place, r);
      return { region: r.name, items: all.filter((x) => !x.lands || x.lands.some((id) => lands.some((l) => l.id === id))), lands };
    }),
  ];
}

const itemLine = (x: HouseSourceItem, of?: string) => `  - ${of ? `${of}: ` : ""}${x.by === "hand" ? "by hand: " : x.by === "strom" ? "asked by strom: " : ""}${x.what}${x.where ? ` — ${x.where}` : ""}`;

/** The items of a group as lines; where its land is not sure, each source of one land says which (K1.2). */
function groupLines(g: SourceGroup, items: HouseSourceItem[]): string[] {
  const unsure = (g.lands?.length ?? 0) > 1;
  return items.map((x) => itemLine(x, unsure && x.lands ? g.lands!.filter((l) => x.lands!.includes(l.id)).map((l) => l.name).join(", ") : undefined));
}

const landLine = (g: SourceGroup, placeId: string | undefined): string[] =>
  (g.lands?.length ?? 0) > 1
    ? [
        `    its land is not sure (${g.lands!.map((l) => l.name).join(" or ")}: on the border, or its record names no region or district): the sources of each are listed, marked by their land — settle it first (its district, on the border the land itself: strom place verify ${placeId ?? "L…"} --ok --jurisdiction "district:<name>" or "state:<land>" --why "…"), then go only through those of its own`,
      ]
    : [];

/** How much of a source was read, as the brief shows it to be written (spec 208 K2.1): a printed one as any other. */
const RANGE_SAID = `--range whole|targeted|part [--years 1790-1810] [--pages "<read, or the hits of a full-text search>"]`;

/** Whether a text names a source of the list: one of its marks as a whole word. */
const namesIt = (text: string, x: HouseSourceItem) => (x.marks ?? []).some((m) => text.includes(words(m)));

/**
 * The sources of its land a municipality's skeleton done before them says nothing of (spec 208 K1.4), for a task of one
 * of its houses the person asked for: gone through once, written into the skeleton. Never a task or a notice of its
 * own, never for a task raised by itself, never a reason a task cannot close.
 */
export function lateSources(tree: Tree, placeId: string | undefined, rec: House | undefined): string[] {
  if (!placeId || !rec || (!rec.done && !rec.passed.some((p) => p.checklist))) return [];
  const said = words([rec.text, ...[rec.passed, rec.manual, rec.archiveOnly, rec.unknown, rec.timeline].flatMap((l) => (l as object[]).map((x) => Object.values(x).filter((v) => typeof v === "string").join(" ")))].filter(Boolean).join(" "));
  const out: string[] = [];
  for (const g of sourcesFor(tree.get<Place>(placeId), "town", undefined, tree)) {
    const late = { ...g, items: g.items.filter((x) => x.lands && x.marks && !namesIt(said, x)) };
    if (late.items.length) out.push(...landLine(late, placeId), ...groupLines(late, late.items));
  }
  if (!out.length) return [];
  return [
    `## Sources of the municipality its skeleton does not name (${placeId}: done before they were on the list)`,
    ...out,
    `  Go through each once in this task, for the municipality and this house's number; then a line of its own for each: strom house add passed --town ${placeId} --what "<the source: what it says, or nothing found>" --found yes|no ${RANGE_SAID} — what it says of the municipality into its skeleton, of the house into the house.`,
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
  const parts: { part: SourcePart; head?: string }[] =
    work === "town" ? [{ part: "town" }] : work === "house" ? [{ part: "house" }, { part: "special", head: "a special house (a mill, an inn, a smithy, a parish, a school) besides" }] : [{ part: "look" }];
  const out: string[] = [];
  for (const { part, head } of parts) {
    const groups = sourcesFor(place, part, undefined, tree);
    if (!groups.length) continue;
    if (head) out.push(`  ${head}:`);
    for (const g of groups) {
      const items = opts.unplaced ? g.items.filter((x) => x.point !== true) : g.items;
      if (!items.length) continue;
      if (g.region) out.push(`  ${g.region}:`);
      out.push(...landLine(g, placeId), ...groupLines(g, items));
    }
  }
  if (!out.length) return [];
  const ref = work === "town" ? "--town <L…>" : "A…";
  return [
    "## Sources to go through (the list is yours, never the house's)",
    ...out,
    "  Go through each that can say something of this house: what said something is a finding of its own (with its source);",
    "  a step by hand only where it belongs to the house, with its link and what to do. No new tasks or questions from the list.",
    `  A source read (a topography, a chronicle, a book, a full text, a register) — one line of its own for each, found or not, with how much of it was read: strom house add passed ${ref} --what "<the source, its volume>" --found yes|no ${RANGE_SAID} (targeted: the years or the pages).`,
    `  What was only looked up (a point, a map, a list) and said nothing is named in one line at the end: strom house add passed ${ref} --checklist --what "<gone through: …>" (in the research language).`,
  ];
}
