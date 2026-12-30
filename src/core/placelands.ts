// What the research knows of where a municipality lies besides its record (spec 209 K1.4): its own map of the places
// (history/places.json — each place of the facts with its regions and their years, core/pastevents.ts), and the country
// other records name a region with where this one leaves it out. Read only, worked out once for a state of the research;
// no map, a broken one or a part of it: nothing said, never an error.

import fs from "node:fs";
import path from "node:path";
import type { HouseSourceData } from "./housesources.ts";
import type { Place } from "./model.ts";
import { PLACES_FILE } from "./pastevents.ts";
import { recordIndex } from "./placeid.ts";
import { regionSlug, stateSaid } from "./sourceregion.ts";
import type { Tree } from "./tree.ts";

/** A place of the facts on the map: the IDs of its regions that hold today ("cz-moravia", "cz-czechia"), and those of the same country that ended, each with its last year. */
export interface MapEntry {
  now: string[];
  ended?: [string, number][];
}

export interface PlaceEvidence {
  /** What the map says of each place of the facts that is it. */
  map: MapEntry[];
  /** The one country the other records name its region with. */
  country?: string;
  /** Its name that may be a district's: the countries other records say a region of this name in. */
  known?: string[];
}

const NONE: PlaceEvidence = { map: [] };

/** An entry of the map: its regions that hold today (with no end, or with one no sooner than it was written), those of their country that ended. */
function readEntry(entry: unknown): MapEntry {
  const e = entry as { regions?: unknown; state?: unknown; at?: unknown } | null;
  if (!e || typeof e !== "object" || e.state !== undefined || !Array.isArray(e.regions)) return { now: [] };
  const year = Number(/^\d{4}/u.exec(typeof e.at === "string" ? e.at : "")?.[0] ?? Infinity);
  const links = e.regions.filter((r: { id?: unknown; to?: unknown } | null): r is { id: string; to?: number } => !!r && typeof r.id === "string" && /^[a-z]{2}-/u.test(r.id) && (r.to === undefined || typeof r.to === "number"));
  const now = links.filter((r) => r.to === undefined || r.to >= year).map((r) => r.id);
  const ended = new Map<string, number>();
  // one region in more spans: till the last of them
  for (const r of links) if (r.to !== undefined && !now.includes(r.id) && now.some((n) => n.slice(0, 3) === r.id.slice(0, 3))) ended.set(r.id, Math.max(r.to, ended.get(r.id) ?? r.to));
  return { now, ...(ended.size ? { ended: [...ended] } : {}) };
}

/** The map by the place records: a place of the facts two records could be says nothing. */
function mapOf(tree: Tree, file: string): Map<string, MapEntry[]> {
  const out = new Map<string, MapEntry[]>();
  let places: unknown;
  try {
    places = (JSON.parse(fs.readFileSync(file, "utf8")) as { places?: unknown } | null)?.places;
  } catch {
    return out;
  }
  if (!places || typeof places !== "object") return out;
  const record = recordIndex(tree);
  for (const [form, entry] of Object.entries(places)) {
    const read = readEntry(entry);
    const id = read.now.length ? record(form)?.id : undefined;
    if (id) out.set(id, [...(out.get(id) ?? []), read]);
  }
  return out;
}

/** The countries each region is named with, by its name without the words for a region. */
function countriesOf(tree: Tree, src: HouseSourceData): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const p of tree.list<Place>("place")) {
    if (p.retracted) continue;
    const { state, countries } = stateSaid(tree, p, src);
    if (!state || countries.size !== 1) continue;
    const slug = regionSlug(state, src);
    out.set(slug, new Set([...(out.get(slug) ?? []), ...countries]));
  }
  return out;
}

const memo = new WeakMap<object, { of: string; src: HouseSourceData; map: Map<string, MapEntry[]>; countries: Map<string, Set<string>> }>();

/** What is known of a municipality besides its record; a reader that is no research on the disk: nothing. */
export function evidenceOf(tree: Pick<Tree, "get"> | undefined, place: Place, src: HouseSourceData): PlaceEvidence {
  const t = tree as Tree | undefined;
  if (!t?.root || !t.list) return NONE;
  const file = path.join(t.root, ...PLACES_FILE.split("/"));
  const stat = fs.statSync(file, { throwIfNoEntry: false });
  const of = `${t.version} ${stat ? `${stat.size}:${stat.mtimeMs}` : "-"}`;
  let had = memo.get(t);
  if (!had || had.of !== of || had.src !== src) memo.set(t, (had = { of, src, map: mapOf(t, file), countries: countriesOf(t, src) }));
  const said = stateSaid(t, place, src);
  const countries = said.state && !said.countries.size ? had.countries.get(regionSlug(said.state, src)) : undefined;
  const known = said.maybe ? had.countries.get(regionSlug(said.maybe, src)) : undefined;
  return { map: had.map.get(place.id) ?? [], ...(countries?.size === 1 ? { country: [...countries][0]! } : {}), ...(known?.size ? { known: [...known] } : {}) };
}
