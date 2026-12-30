// The list of the sources of the history of houses in one region (spec 209): made once by a task of its own (origin
// house-region:<key>, raised in core/houseauto.ts), kept at the municipality it was founded for (House.regions) and
// held for every municipality and house of the region. Kept is only what differs from the list strom ships
// (assets/housesources.json, never changed): the region's own sources, what was opened of the shipped ones, what of them
// is gone or was corrected, what the person left out — an agent never changes the person's word. A list permits nothing:
// the terms of a new site are not known, today's careful rules hold for it (spec 209 K6.1).

import crypto from "node:crypto";
import { UsageError } from "./errors.ts";
import { EMPTY, regionOfTask, regionsTried, townRecord, townRecordOf } from "./houses.ts";
import { SOURCE_PARTS, type HouseSourceItem, type SourcePart } from "./housesources.ts";
import { REGION_SOURCE_KINDS, type House, type HouseOrigin, type HouseRegion, type HouseRegionGap, type HouseRegionSource, type Place, type RegionSourceKind, type Task } from "./model.ts";
import { LIVE } from "./houseauto.ts";
import { idOrder } from "./idorder.ts";
import { phrase } from "./phrases.ts";
import { update } from "./records.ts";
import { isHanded } from "./handover.ts";
import { countryName, isNamedRegion, labelOf, placeRegions, regionSlug, sameRegions, slugsOf, sourceUnits, stateSaid, type KnownRegion, type PlaceRegions, type RegionOf } from "./sourceregion.ts";
import { sourceWay, type Way } from "./sourceroute.ts";
import { foldText } from "./text.ts";
import * as git from "./git.ts";
import { now, type Tree } from "./tree.ts";

/** The list of a region, where it is kept. */
export interface RegionList extends HouseRegion {
  /** The municipality's record it is kept in (A…). */
  house: string;
}

/** What each kind of a region's sources is, as an agent reads it. */
export const REGION_KIND_SAID: Record<RegionSourceKind, string> = {
  address: "the register of addresses (where a house stands by its number)",
  topography: "topographies and gazetteers",
  cadastre: "the cadastre and old maps",
  "land-registers": "the land registers and the archive that keeps them",
  "field-names": "field names and place names",
  aerial: "aerial photographs",
  pictures: "free pictures",
  numbering: "how houses were numbered there, and when renumbered",
};

/** The parts of the work a source of a kind belongs to: a municipality's skeleton, each house, a house's look. */
const PARTS_OF: Record<RegionSourceKind, SourcePart[]> = {
  address: ["house"],
  topography: ["town", "house"],
  cadastre: ["town", "house"],
  "land-registers": ["town", "house"],
  "field-names": ["town", "house"],
  aerial: ["house", "look"],
  pictures: ["town", "look"],
  numbering: ["town", "house"],
};
export const inPart = (kind: RegionSourceKind | undefined, part: SourcePart): boolean => !!kind && PARTS_OF[kind].includes(part);

type Lister = Pick<Tree, "get" | "list">;

/** A list as a record keeps it. */
interface KeptList {
  house: string;
  list: HouseRegion;
}

/**
 * The lists as the records keep them, those of one region together, the one that holds first: a package may have brought
 * the same list to another municipality, or one that is joined into another here. By the key of the one that holds.
 */
function keptLists(tree: Lister): Map<string, KeptList[]> {
  const all = tree.list<House>("house").filter((x) => x.town && !x.retracted && x.regions?.length).sort((a, b) => idOrder(a.id, b.id)).flatMap((h) => h.regions!.map((list): KeptList => ({ house: h.id, list })));
  /** The list a key is joined into, to the end; two joined into each other (each on its own device): the one strom ships, else the first by its key. */
  const holds = (key: string): string => {
    const way = [key];
    for (;;) {
      const next = all.find((x) => x.list.key !== way.at(-1) && x.list.was?.includes(way.at(-1)!))?.list.key;
      if (next === undefined) return way.at(-1)!;
      if (way.includes(next)) return way.slice(way.indexOf(next)).sort((a, b) => Number(isShipped(b)) - Number(isShipped(a)) || a.localeCompare(b))[0]!;
      way.push(next);
    }
  };
  const out = new Map<string, KeptList[]>();
  for (const x of all) {
    const key = holds(x.list.key);
    const had = out.get(key);
    if (had) had.push(x);
    else out.set(key, [x]);
  }
  for (const [key, group] of out) if (group.length > 1) out.set(key, [...group.filter((x) => x.list.key === key), ...group.filter((x) => x.list.key !== key)]);
  return out;
}

const isShipped = (key: string): boolean => sourceUnits().some((u) => u.key === key);

/** The lists of the research, each region's once: more of one (keptLists) read as the one they become when strom writes them together. */
export function regionLists(tree: Lister): RegionList[] {
  return [...keptLists(tree).values()].map(([first, ...more]) => {
    if (!more.length) return { ...first!.list, house: first!.house };
    const l = structuredClone(first!.list);
    for (const x of more) absorb(l, x.list);
    return { ...l, house: first!.house };
  });
}

const norm = (s: string | undefined): string => foldText(s ?? "").replace(/\s+/gu, " ").trim();
export const sameUrl = (s: string | undefined): string => (s ?? "").trim().replace(/^(?:https?:\/\/)?(?:www\.)?/iu, "").replace(/\/+$/u, "");
/** The same words, however they are written. */
export const sameWords = (a: string | undefined, b: string | undefined): boolean => norm(a) === norm(b);
/** The same source said twice: of the same shipped one, at the same address, or in the same words. */
function sameSource(a: Partial<HouseRegionSource>, b: Partial<HouseRegionSource>): boolean {
  if (a.of || b.of) return a.of === b.of;
  if (a.none || b.none) return !!a.none && !!b.none && a.kind === b.kind;
  return a.url && b.url ? sameUrl(a.url) === sameUrl(b.url) : a.kind === b.kind && norm(a.what) === norm(b.what);
}

/** The list of a region by its key, one joined with it, or none yet. */
export const listOf = (tree: Lister, key: string): RegionList | undefined => regionLists(tree).find((l) => l.key === key || l.was?.includes(key));

const taskKeys = new WeakMap<object, { version: number; keys: string[] }>();
/** The keys the tasks of regions have: read once for a state of the research. */
function keysOfTasks(tree: Lister): string[] {
  const version = (tree as Partial<Tree>).version;
  const had = taskKeys.get(tree);
  if (had && version !== undefined && had.version === version) return had.keys;
  const keys = [...new Set(tree.list<Task>("task").flatMap((t) => (t.retracted ? [] : (regionOfTask(t) ?? []))))];
  if (version !== undefined) taskKeys.set(tree, { version, keys });
  return keys;
}

/** The regions the research has under their keys: those with a list, and those with a task alone (its key is all there is of its name). */
function known(tree: Lister, lists: RegionList[]): KnownRegion[] {
  const listed = new Set(lists.flatMap((l) => [l.key, ...(l.was ?? [])]));
  return [
    ...lists.map((l) => ({ key: l.key, name: l.name, ...(l.country ? { country: l.country } : {}), ...(l.names?.length ? { names: l.names } : {}) })),
    ...keysOfTasks(tree).filter((k) => !listed.has(k)).map((key) => {
      const [, cc, rest] = /^(?:([a-z]{2})(?:-|$))?(.*)$/u.exec(key) ?? [];
      return { key, name: (rest || key).replaceAll("-", " "), ...(cc ? { country: cc.toUpperCase() } : {}), bare: true as const };
    }),
  ];
}

/** The regions of a municipality, with those the research has a list of. */
export function regionsOfPlace(tree: Lister, place: Place | undefined, lists: RegionList[] = regionLists(tree)): PlaceRegions {
  return placeRegions(tree, place, known(tree, lists));
}

/** A region's name as it is told a person in the research's language. */
export function regionName(r: Pick<RegionOf, "key" | "name" | "country" | "region" | "land">, lang: string): string {
  if (r.land) return labelOf(r.land, lang);
  if (r.region) return labelOf(r.region, lang);
  return r.country && r.key === r.country.toLowerCase() ? countryName(r.country, lang) : r.name;
}

/** The shipped sources of a region (of its land): each once, with the parts it is in. */
export function shippedSources(key: string): { item: HouseSourceItem; parts: SourcePart[] }[] {
  const u = sourceUnits().find((x) => x.key === key);
  if (!u) return [];
  const out = new Map<string, { item: HouseSourceItem; parts: SourcePart[] }>();
  for (const part of SOURCE_PARTS)
    for (const item of u.region[part] ?? []) {
      if (item.lands && u.land && !item.lands.includes(u.land.id)) continue;
      const had = out.get(item.id);
      if (had) had.parts.push(part);
      else out.set(item.id, { item, parts: [part] });
    }
  return [...out.values()];
}

/** A shipped source with a print of its text: what a list was made over (spec 209 K4.1 tells a changed one by it). */
export const printOf = (item: HouseSourceItem): string => `${item.id}:${item.print ?? crypto.createHash("sha256").update(JSON.stringify([item.what, item.where ?? "", item.by])).digest("hex").slice(0, 8)}`;

/** One source of a region as the list whole gives it: a shipped one or its own, with what is known of it. */
export interface RegionSourceRow {
  /** Its ID for the commands: a shipped one's ("schaller"), its own ("s3"). */
  id: string;
  shipped?: true;
  kind?: RegionSourceKind;
  what: string;
  /** Where it is: its address, or the words of the shipped list. */
  where?: string;
  url?: string;
  years?: string;
  by: "agent" | "hand" | "strom";
  origin: HouseOrigin | "strom";
  opened?: string;
  gone?: string;
  /** The days it did not answer since it was last opened. */
  failed?: string[];
  why?: string;
  off?: HouseRegionSource["off"];
  /** The person's own: they may change it whole and delete it; any other: its address and years, left out. */
  own?: true;
}

/** A region's list whole: the shipped sources with what the research says of them, then its own; the kinds the region has not. */
export function regionRows(key: string, list: RegionList | undefined): { rows: RegionSourceRow[]; none: { id: string; kind: RegionSourceKind; what?: string }[] } {
  const own = list?.sources ?? [];
  const rows: RegionSourceRow[] = shippedSources(key).map(({ item }) => overlaid(item, own.find((s) => s.of === item.id)));
  for (const s of own) {
    if (s.of || s.none || !s.what) continue;
    rows.push({
      id: s.id,
      ...(s.kind ? { kind: s.kind } : {}),
      what: s.what,
      ...(s.url ? { url: s.url, where: s.url } : {}),
      ...(s.years ? { years: s.years } : {}),
      by: s.by ?? "hand",
      origin: s.origin,
      ...(s.opened ? { opened: s.opened } : {}),
      ...(s.gone ? { gone: s.gone } : {}),
      ...(s.failed?.length ? { failed: s.failed } : {}),
      ...(s.why ? { why: s.why } : {}),
      ...(s.off ? { off: s.off } : {}),
      ...(deletable(s) ? { own: true as const } : {}),
    });
  }
  return { rows, none: own.filter((s) => s.none && s.kind).map((s) => ({ id: s.id, kind: s.kind!, ...(s.what ? { what: s.what } : {}) })) };
}

function overlaid(item: HouseSourceItem, s: HouseRegionSource | undefined): RegionSourceRow {
  const where = s?.url ?? item.where;
  return {
    id: item.id,
    shipped: true,
    ...(item.kind ? { kind: item.kind } : {}),
    what: s?.what ?? item.what,
    ...(where ? { where } : {}),
    ...(s?.url ? { url: s.url } : {}),
    ...(s?.years ? { years: s.years } : {}),
    by: s?.by ?? item.by,
    origin: s && corrects(s) ? s.origin : "strom",
    ...(s?.opened ? { opened: s.opened } : {}),
    ...(s?.gone ? { gone: s.gone } : {}),
    ...(s?.failed?.length ? { failed: s.failed } : {}),
    ...(s?.why ? { why: s.why } : {}),
    ...(s?.off ? { off: s.off } : {}),
  };
}

/** A shipped item as the lists of the municipality's regions have it: corrected, or gone (left out by the person, or no more). */
export function inLists(item: HouseSourceItem, lists: RegionList[]): HouseSourceItem | undefined {
  let out = item;
  for (const l of lists)
    for (const s of l.sources) {
      if (s.of !== item.id) continue;
      if (s.off || s.gone) return undefined;
      if (corrects(s)) out = { ...out, ...(s.what || s.years ? { what: `${s.what ?? out.what}${s.years ? ` (${s.years})` : ""}` } : {}), ...(s.url ? { where: s.url, url: s.url } : {}), ...(s.by && out.by !== "strom" ? { by: s.by } : {}), ...(handChosen(s) ? { own: true as const } : {}) };
    }
  return out;
}

/** A region's own sources for a part of the work, as items of the brief: never one left out or gone. */
export function ownItems(list: RegionList, part: SourcePart): HouseSourceItem[] {
  return list.sources
    .filter((s) => !s.of && !s.none && !s.off && !s.gone && !!s.what && inPart(s.kind, part))
    .map((s) => ({ id: s.id, what: `${s.what}${s.years ? ` (${s.years})` : ""}`, ...(s.url ? { where: s.url, url: s.url } : {}), by: s.by ?? "hand", ...(handChosen(s) ? { own: true as const } : {}), ...(s.kind ? { kind: s.kind } : {}) }));
}

/** A source the person goes through themselves, by their own word: before any setting of its site (spec 211 K3.3). */
const handChosen = (s: Pick<HouseRegionSource, "origin" | "found" | "by">): boolean => s.origin === "user" && !s.found && s.by === "hand";

/** How a source of a region's list is gone through now (core/sourceroute.ts): one left out or gone too. */
export function wayOfRow(tree: object | undefined, key: string, list: RegionList | undefined, x: RegionSourceRow): Way {
  const s = list?.sources.find((o) => (x.shipped ? o.of === x.id : o.id === x.id));
  const item = x.shipped ? shippedSources(key).find((o) => o.item.id === x.id)?.item : undefined;
  const url = x.url ?? item?.url;
  return sourceWay(tree, { by: x.by, ...(x.where ? { where: x.where } : {}), ...(url ? { url } : {}), ...(item?.hand ? { hand: item.hand } : {}), ...(s && handChosen(s) ? { own: true as const } : {}) });
}

/** The kinds a region's list says nothing of yet: no source of it, nor that it is not there (spec 209 K1.2). */
export function kindsLacking(key: string, list: RegionList | undefined): RegionSourceKind[] {
  const { rows, none } = regionRows(key, list);
  const said = new Set<string>([...none.map((n) => n.kind), ...rows.filter((r) => r.kind && !r.gone).map((r) => r.kind!)]);
  return REGION_SOURCE_KINDS.filter((k) => !said.has(k));
}

// ── the regions of the research ─────────────────────────────────────────────────────────────────

export interface RegionInUse extends RegionOf {
  /** The municipalities of the research in it (L…). */
  places: string[];
}

/** The regions of these municipalities known for sure (on the border each of the two), and those whose region is not. */
export function regionsAmong(tree: Lister, places: Iterable<string>, lists: RegionList[] = regionLists(tree)): { regions: Map<string, RegionInUse>; unsure: { place: string; regions: RegionOf[] }[] } {
  const regions = new Map<string, RegionInUse>();
  const unsure: { place: string; regions: RegionOf[] }[] = [];
  const of = known(tree, lists);
  for (const id of new Set(places)) {
    const place = tree.get<Place>(id);
    if (!place || place.retracted) continue;
    const r = placeRegions(tree, place, of);
    if (!r.sure) {
      unsure.push({ place: id, regions: r.regions });
      continue;
    }
    for (const x of r.regions) {
      const had = regions.get(x.key);
      if (had) had.places.push(id);
      else regions.set(x.key, { ...x, places: [id] });
    }
  }
  return { regions, unsure };
}

/** The municipalities with houses of the research: its houses' and its skeletons'. */
export const houseTowns = (tree: Lister): Set<string> => new Set(tree.list<House>("house").filter((h) => !h.retracted).map((h) => h.place));

/** A region of the houses of the research, with what there is of its list (strom house sources; over the bridge from its own answer). */
export interface RegionState {
  key: string;
  name: string;
  /** found: its list made; running, queued: its task at work, waiting for its turn; none: neither. */
  state: "found" | "running" | "queued" | "none";
  /** The day its list was made. */
  done?: string;
  task?: string;
  /** strom itself renews a part of the list by that task (spec 209 K4): the list holds, the state stays found. */
  refreshing?: true;
  /** The last session of its last task ended without the list. */
  failed?: true;
  /** strom ships sources of it: they hold until its own list is made. */
  shipped: boolean;
  /** Its own sources and those left out by the person. */
  sources: number;
  off: number;
  /** The houses of the research in it, its municipalities. */
  houses: number;
  places: string[];
}

/** Each municipality of the research's houses, with how many: of the records alone (core/houseregions.ts townsOf: of the tree's facts too). */
function townsOfRecords(tree: Lister): Map<string, number> {
  const out = new Map<string, number>();
  for (const h of tree.list<House>("house")) if (!h.retracted) out.set(h.place, (out.get(h.place) ?? 0) + (h.town ? 0 : 1));
  return out;
}

/** The task of a region is this one: by its key, or one joined with it. */
export const isOfRegion = (t: Pick<Task, "origin">, key: string, list: Pick<HouseRegion, "was"> | undefined): boolean => {
  const of = regionOfTask(t);
  return of !== undefined && (of === key || !!list?.was?.includes(of));
};

/**
 * The regions of the houses of the research, the one with the most houses first; the municipalities whose region is not
 * known for sure. `towns`: the municipalities with houses, each with how many (else those of the records of houses).
 */
export function regionStates(tree: Lister, towns: Map<string, number> = townsOfRecords(tree)): { regions: RegionState[]; unsure: { place: string; regions: string[]; houses: number }[] } {
  const lists = regionLists(tree);
  const { regions, unsure } = regionsAmong(tree, towns.keys(), lists);
  const tasks = tree.list<Task>("task").filter((t) => !t.retracted && regionOfTask(t) !== undefined);
  const tried = regions.size && tasks.length ? regionsTried(tree) : new Set<string>();
  const lang = (tree as Partial<Tree>).lang ?? "en";
  const out = [...regions.values()].map((r): RegionState => {
    const l = lists.find((x) => x.key === r.key);
    const mine = tasks.filter((x) => isOfRegion(x, r.key, l)).sort((a, b) => a.created.localeCompare(b.created) || idOrder(a.id, b.id));
    const t = mine.find((x) => x.state !== "done" && x.state !== "dropped");
    const last = t ?? mine.at(-1);
    const refreshing = !!t?.refresh && !!l?.done;
    return {
      key: r.key,
      name: l?.name ?? regionName(r, lang),
      state: refreshing ? "found" : t?.state === "doing" ? "running" : t ? "queued" : l?.done ? "found" : "none",
      ...(l?.done ? { done: l.done } : {}),
      ...(t ? { task: t.id } : {}),
      ...(refreshing ? { refreshing: true as const } : {}),
      ...(last && last.state !== "doing" && last.state !== "done" && tried.has(last.id) ? { failed: true as const } : {}),
      shipped: shippedSources(r.key).length > 0,
      sources: l ? l.sources.filter((s) => !s.of && !s.none && !s.off && !s.gone).length : 0,
      off: l ? l.sources.filter((s) => s.off).length : 0,
      houses: r.places.reduce((n, p) => n + (towns.get(p) ?? 0), 0),
      places: r.places,
    };
  });
  out.sort((a, b) => b.houses - a.houses || b.places.length - a.places.length || a.key.localeCompare(b.key));
  return { regions: out, unsure: unsure.map((u) => ({ place: u.place, regions: u.regions.map((r) => r.key), houses: towns.get(u.place) ?? 0 })) };
}

/** What a gap of a list is of, in words: its municipality, its years. */
export const gapSaid = (tree: Pick<Tree, "get">, g: Pick<HouseRegionGap, "place" | "from" | "to">, ids = true): string =>
  [g.place ? `${ids ? g.place : ""} ${tree.get<Place>(g.place)?.names[0]?.name ?? ""}`.trim() : undefined, g.from !== undefined ? `${g.from}–${g.to ?? g.from}` : undefined].filter(Boolean).join(", ");

/** A region's list as lines: each source with its ID and what holds of it, what is not there, what nothing is said of. */
export function regionListLines(tree: Lister, key: string): string[] {
  const list = listOf(tree, key);
  const { rows, none } = regionRows(key, list);
  const lacks = kindsLacking(key, list);
  return [
    ...rows.map((x) => {
      const way = wayOfRow(tree, key, list, x);
      const marks = [
        x.shipped ? "shipped" : undefined,
        x.origin === "user" ? "the person's" : undefined,
        x.opened ? `opened ${x.opened}` : !way.agent ? undefined : "not opened yet", // by hand is the person's to open: nothing is missing of it
        x.gone ? `gone ${x.gone}${x.why ? `: ${x.why}` : ""}` : x.failed ? `did not answer ${x.failed.join(", ")}` : undefined,
        x.off ? `left out by the person${x.off.why ? `: ${x.off.why}` : ""}` : undefined,
      ].filter(Boolean);
      return `  [${x.id}] ${x.kind ? `${x.kind}: ` : ""}${!way.agent ? "by hand: " : x.by === "strom" ? "asked by strom: " : way.route === "browser" || way.route === "signed" ? "through your browser: " : ""}${x.what}${x.years ? ` (${x.years})` : ""}${x.where ? ` — ${x.where}` : ""}${marks.length ? ` [${marks.join(", ")}]` : ""}`;
    }),
    ...none.map((n) => `  [${n.id}] ${n.kind}: not there${n.what ? ` — ${n.what}` : ""}`),
    ...(list?.gaps ?? []).map((g) => `  [${g.id}] not covered: ${gapSaid(tree, g)}${g.why ? ` — ${g.why}` : ""} [${g.seen ? `looked for ${g.seen}: what was found is above` : "not looked for yet"}]`),
    ...(lacks.length ? [`nothing said of: ${lacks.map((k) => `${k} (${REGION_KIND_SAID[k]})`).join("; ")}`] : []),
  ];
}

/** A region a command names: by its key, or by a name of it (one with a list, one of a municipality of the research, one strom knows). */
export function findRegion(tree: Lister, ref: string): RegionOf {
  const lists = regionLists(tree);
  const inUse = regionsAmong(tree, tree.list<Place>("place").filter((p) => !p.retracted).map((p) => p.id), lists).regions;
  const all = new Map<string, RegionOf & { names?: string[] }>();
  for (const l of lists) {
    const unit = sourceUnits().find((u) => u.key === l.key);
    all.set(l.key, { ...(unit ?? {}), key: l.key, name: l.name, ...(l.country ? { country: l.country } : {}), names: [...(l.names ?? []), ...(l.was ?? [])] });
  }
  for (const r of [...inUse.values(), ...sourceUnits()]) if (!all.has(r.key) && !lists.some((l) => l.was?.includes(r.key))) all.set(r.key, { key: r.key, name: r.name, ...(r.country ? { country: r.country } : {}), ...(r.region ? { region: r.region } : {}), ...(r.land ? { land: r.land } : {}) });
  const want = ref.trim().normalize("NFC");
  const exact = [...all.values()].filter((r) => r.key === want.toLowerCase() || r.names?.some((n) => n.normalize("NFC") === want));
  const slug = regionSlug(want);
  const shipsIt = (r: RegionOf) => [r.land?.name, r.region?.name].some((n) => n && regionSlug(n) === slug);
  const found = exact.length ? exact : [...all.values()].filter((r) => slugsOf(r).has(slug) || shipsIt(r));
  // a name two share: the one with a list or a municipality of the research
  const one = found.length > 1 ? found.filter((r) => lists.some((l) => l.key === r.key) || inUse.has(r.key)) : found;
  if (one.length === 1) return one[0]!;
  const have = [...new Set([...lists.map((l) => l.key), ...inUse.keys()])];
  throw new UsageError(found.length > 1 ? `"${want}" is more regions: ${found.map((r) => r.key).join(", ")}` : `no region "${want}" of a municipality of the research`, {
    code: "house.sources.region",
    hint: have.length ? `one of: ${have.join(", ")} (strom house sources)` : `strom house sources — a municipality's region comes from its record: strom place verify L… --ok --jurisdiction "state:<region>" --why "…"`,
  });
}

// ── writing ─────────────────────────────────────────────────────────────────────────────────────

const nextId = (items: { id: string }[], letter: string): string => `${letter}${items.reduce((m, x) => Math.max(m, Number(new RegExp(`^${letter}(\\d+)$`, "u").exec(x.id)?.[1] ?? 0)), 0) + 1}`;

/** The record a new list is kept in: a municipality of the region that has one (not done first), else the first one's, made. */
function homeOf(tree: Tree, r: RegionOf): string {
  const towns = houseTowns(tree);
  const among = (ids: Iterable<string>) => regionsAmong(tree, ids).regions.get(r.key)?.places ?? [];
  let places = among(towns);
  if (!places.length) places = among(tree.list<Place>("place").filter((p) => !p.retracted).map((p) => p.id));
  const recs = places.flatMap((p) => townRecord(tree, p) ?? []).sort((a, b) => Number(!!a.done) - Number(!!b.done) || idOrder(a.id, b.id));
  if (recs[0]) return recs[0].id;
  const place = places.length ? tree.get<Place>([...places].sort(idOrder)[0]!) : undefined;
  if (!place) throw new UsageError(`no municipality of the research lies in ${r.name}`, { code: "house.sources.region", hint: "strom house sources" });
  return townRecordOf(tree, place).id;
}

/** The ID of a new source of a list: never one of a source deleted. */
const nextSource = (l: HouseRegion): string => nextId(l.used ? [...l.sources, { id: `s${l.used}` }] : l.sources, "s");

/** Change a region's list (made when there is none): inside the lock. Returns it as it is then. */
function writeList(tree: Tree, r: RegionOf, origin: HouseOrigin, summary: string, change: (l: HouseRegion) => void): RegionList {
  return tree.withTreeLock(() => {
    const had = listOf(tree, r.key);
    if (had) bringTogether(tree, had.key);
    const home = had?.house ?? homeOf(tree, r);
    const key = had?.key ?? r.key;
    const h = update<House>(
      tree,
      home,
      "house",
      (x) => {
        let l = (x.regions ??= []).find((y) => y.key === key);
        if (!l) {
          l = { id: nextId(x.regions, "g"), origin, at: now().slice(0, 10), key, name: regionName(r, tree.lang).normalize("NFC").slice(0, 80), ...(r.country ? { country: r.country } : {}), sources: [] };
          x.regions.push(l);
        }
        change(l);
        return x;
      },
      { op: "house.region", summary: `${home} ${key} ${summary}` },
    );
    return { ...h.regions!.find((y) => y.key === key)!, house: home };
  });
}

const personsWord = (what: string): UsageError =>
  new UsageError(`${what}: the person's word, it stays`, { code: "house.sources.person", hint: "leave it as it is; another source of the kind: strom house sources add --region … --kind … --what …" });

/** The shipped sources the person left out, each as the list shows it: its ID, its words, its address where it has one. */
function shippedOut(l: HouseRegion): HouseRegionSource[] {
  return shippedSources(l.key).flatMap(({ item }) => {
    const x = l.sources.find((y) => y.of === item.id && y.off);
    if (!x) return [];
    const { of: _, ...said } = x;
    const url = x.url ?? (addressOf(item.where) ? item.where : undefined);
    const kind = x.kind ?? item.kind;
    return [{ ...said, id: item.id, what: x.what ?? item.what, ...(kind ? { kind } : {}), ...(url ? { url } : {}) }];
  });
}

/**
 * The source of the list a source said is — of more at one address the one of its kind, of more of its kind the one in its
 * words — and the one among them the person left out, unless what stands is of that kind: beside another left out of the
 * same kind, in its own words alone (what the person saw and kept). A shipped one left out counts as it was on the list.
 */
function sameInList(l: HouseRegion, s: Partial<HouseRegionSource>): { same?: HouseRegionSource; out?: HouseRegionSource } {
  const all = l.sources.filter((x) => sameSource(x, s)).sort((a, b) => Number(!!a.off) - Number(!!b.off));
  const shipped = shippedOut(l).filter((x) => sameSource(x, s));
  const ofKind = all.filter((x) => x.kind === s.kind);
  const inWords = ofKind.filter((x) => norm(x.what) === norm(s.what));
  const same = [...inWords, ...ofKind, ...all][0];
  const kept = [...inWords, ...([...ofKind, ...shipped.filter((x) => x.kind === s.kind)].some((x) => x.off) ? [] : ofKind)].some((x) => !x.off);
  const out = kept ? undefined : [...ofKind, ...all, ...shipped].find((x) => x.off);
  return { ...(same ? { same } : {}), ...(out ? { out } : {}) };
}

/** A source written into a region's list: a new one, or (of) what is right of a shipped one. An agent never writes over the person's word, nor again what the person left out. */
export function addRegionSource(tree: Tree, r: RegionOf, s: Omit<HouseRegionSource, "id" | "at">): { list: RegionList; id: string } {
  let id = "";
  const person = s.origin === "user";
  const list = writeList(tree, r, s.origin, `+source ${s.none ? "(none) " : ""}${s.kind ?? s.of ?? ""}`.trim(), (l) => {
    const { same, out } = sameInList(l, s);
    const no = person ? undefined : (out ?? (same?.origin === "user" ? same : undefined));
    if (no) throw personsWord(`${no.id} "${no.what ?? no.of ?? no.kind}"${no.off ? `${no.url ? `, ${no.url}` : ""} (left out)` : ""}`);
    if (s.of && !person && l.sources.some((x) => x.of === s.of && x.off)) throw personsWord(`${s.of} (left out)`);
    // a kind there is a source of is not "not found", and the other way round the note goes once one is
    if (s.none && kindOf(l, r.key, s.kind)) throw new UsageError(`the list has a source of ${s.kind} already`, { code: "house.sources.none", hint: `strom house sources --region ${r.key}` });
    if (!s.none && s.kind) l.sources = l.sources.filter((x) => !(x.none && x.kind === s.kind && x.origin !== "user"));
    const now_ = now().slice(0, 10);
    // a source the research found the person wrote too: theirs now, left out rather than deleted
    const item = { ...s, at: now_, ...(person && same && !same.of && !same.none && same.origin !== "user" ? { found: true as const } : {}) };
    if (same) {
      id = same.id;
      const { off, ...rest } = same;
      // written anew: what was gone answers again
      Object.assign(same, rest, item);
      delete same.gone;
      delete same.failed;
      if (person && off) delete same.off;
      if (!s.why) delete same.why;
    } else {
      id = nextSource(l);
      l.sources.push({ id, ...item, added: now() });
    }
  });
  return { list, id };
}

const kindOf = (l: HouseRegion, key: string, kind: RegionSourceKind | undefined): boolean => regionRows(key, { ...l, house: "" }).rows.some((x) => x.kind === kind && !x.gone && !x.off);

/** A source gone for good did not answer on two days at least this far apart (spec 209 K4.2: never one outage). */
export const FAILED_DAYS = 7;
/** Days it did not answer longer ago than this say nothing of today. */
const FAILED_KEPT = 90;
const DAY = 86_400_000;
const daysBetween = (a: string, b: string): number => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / DAY);

/** A refusal said in the words of an agent: the pace, a ban, a login, a service down for a while — never a source gone. */
export const refusalSaid = (why: string): string | undefined => /(?<!\p{N})(?:401|403|407|429|451|503)(?!\p{N})/u.exec(why)?.[0];

/**
 * What holds of a source of the list, a shipped one ("schaller") or the region's own ("s3"): opened today and good; gone
 * (why); left out by the person, or taken back in. An agent never marks what the person wrote or left out.
 *
 * `met`: an agent at another work than the region's own task met it not answering (spec 209 K4.2): the day is noted and
 * it stays on the list; not answering again FAILED_DAYS later, never opened between, it is gone — its region's list is then
 * renewed in that part (core/houseregions.ts).
 */
export function markRegionSource(tree: Tree, r: RegionOf, ref: string, how: "ok" | "gone" | "off" | "on", by: { origin: HouseOrigin; why?: string; met?: boolean }): { list: RegionList; id: string; noted?: string[] } {
  const person = by.origin === "user";
  if (!person && (how === "off" || how === "on")) throw personsWord(`${ref}: leaving a source out or taking it back`);
  let noted: string[] | undefined;
  const list = writeList(tree, r, by.origin, `${ref} ${how}`, (l) => {
    let s = l.sources.find((x) => x.id === ref || x.of === ref);
    if (!s && !shippedSources(l.key).some((x) => x.item.id === ref)) throw new UsageError(`no source ${ref} in the list of ${l.name}`, { code: "house.sources.unknown", hint: `strom house sources --region ${l.key}` });
    const day = now().slice(0, 10);
    if (s && !person && (s.off || (s.origin === "user" && how === "gone"))) throw personsWord(`${ref}${s.off ? " (left out)" : ""}`);
    if (!s) l.sources.push((s = { id: nextSource(l), origin: by.origin, at: day, of: ref }));
    if (how === "gone" && by.met) {
      if (s.gone) return;
      s.failed = [...new Set([...(s.failed ?? []).filter((d) => daysBetween(d, day) <= FAILED_KEPT), day])].sort();
      if (daysBetween(s.failed[0]!, day) < FAILED_DAYS) {
        noted = s.failed;
        if (by.why) s.why = by.why;
        return;
      }
    } else delete s.failed;
    if (how === "ok") {
      s.opened = day;
      delete s.gone;
      delete s.why;
    } else if (how === "gone") {
      s.gone = day;
      if (by.why) s.why = by.why;
    } else if (how === "off") s.off = { at: day, by: by.origin, ...(by.why ? { why: by.why } : {}) };
    else delete s.off;
    asShipped(l, s);
  });
  return { list, id: ref, ...(noted ? { noted } : {}) };
}

/** What of a source the person changes: only what is given; null: taken off (an address, the years). */
export interface RegionSourceChange {
  kind?: RegionSourceKind;
  what?: string;
  url?: string | null;
  years?: string | null;
  by?: "agent" | "hand";
}

/** Whether the person may delete a source of a list (spec 210 K2.2): their own alone — a shipped one, one the research found is left out. */
export const deletable = (s: Pick<HouseRegionSource, "origin" | "of" | "found"> | undefined): boolean => !!s && s.origin === "user" && !s.of && !s.found;

const noSource = (l: HouseRegion, ref: string): UsageError => new UsageError(`no source ${ref} in the list of ${l.name}`, { code: "house.sources.unknown", hint: `strom house sources --region ${l.key}` });

/** The row of a list as it is shown (regionRows), by the ID the commands take. */
const rowOf = (list: RegionList, ref: string): RegionSourceRow | undefined => regionRows(list.key, list).rows.find((x) => x.id === ref);

/**
 * A source of the list set right by the person (spec 210 K2.2): their own whole; of a shipped one ("schaller") and of one
 * the research found its address and years only. At once, no task of it; the person's word from then on, an agent never
 * writes over it. A new address: what was said of the old one (opened, gone, not answering) goes.
 */
export function editRegionSource(tree: Tree, r: RegionOf, ref: string, change: RegionSourceChange, origin: HouseOrigin): { list: RegionList; id: string; row?: RegionSourceRow } {
  if (origin !== "user") throw personsWord(`${ref}: setting a source right`);
  let id = ref;
  const list = writeList(tree, r, origin, `${ref} set right`, (l) => {
    let s = l.sources.find((x) => x.id === ref || x.of === ref);
    const shipped = shippedSources(l.key).find((x) => x.item.id === (s?.of ?? ref))?.item;
    if (!s && !shipped) throw noSource(l, ref);
    const day = now().slice(0, 10);
    if (s?.none && (change.kind || change.url || change.years || change.by)) throw new UsageError(`${ref} says there is no source of ${s.kind}: only where it was looked for (what) is changed`, { code: "house.sources.none", hint: `one there is after all: strom house sources add --region ${l.key} --kind ${s.kind} --what "…"` });
    if (!(s ? s.none || deletable(s) : false) && (change.kind || change.what !== undefined || change.by)) {
      throw new UsageError(`${ref} is ${s && !s.of ? "a source the research found" : "a source strom ships"}: its address and its years are set right, the rest stays as it is`, { code: "house.sources.fixed", hint: `not wanted: strom house sources mark ${ref} --region ${l.key} --off "<why>"` });
    }
    if (!s) l.sources.push((s = { id: nextSource(l), origin, at: day, of: ref }));
    const before = s.url ?? shipped?.where;
    if (change.kind) s.kind = change.kind;
    if (change.what !== undefined) s.what = change.what;
    for (const k of ["url", "years"] as const) {
      const v = change[k];
      if (v === null) delete s[k];
      else if (v !== undefined) s[k] = v;
    }
    if (!s.of && !s.none) {
      if (change.by === "agent" && !s.url) throw new UsageError("a source the agent goes through itself has an address (--url)", { code: "house.body" });
      if (change.by) s.by = change.by;
      else if (!s.url) s.by = "hand";
      if (s.origin !== "user") s.found = true;
    }
    // by hand said by the research of a shipped one is no word of the person's
    if (s.of && s.origin !== "user" && s.by === "hand") delete s.by;
    s.origin = s.of && !corrects(s) && !s.off ? "research" : origin;
    if (sameUrl(s.url ?? shipped?.where) !== sameUrl(before)) for (const k of ["opened", "gone", "failed", "why"] as const) delete s[k];
    const twin = l.sources.find((x) => x !== s && contentOf(x) === contentOf(s));
    if (twin) throw new UsageError("the list has this source already", { code: "house.sources.same", hint: `strom house sources --region ${l.key}`, details: { id: twin.of ?? twin.id, dropped: !!twin.off, ...(twin.gone ? { invalid: true } : {}) } });
    // a kind there is a source of now is not "not found" any more
    if (!s.none && s.kind) l.sources = l.sources.filter((x) => !(x.none && x.kind === s.kind && x.origin !== "user"));
    asShipped(l, s);
    id = s.of ?? s.id;
  });
  const row = rowOf(list, id);
  return { list, id, ...(row ? { row } : {}) };
}

/**
 * A source the person added deleted by them (spec 210 K2.2), returned as it was; its ID is never given again. A shipped one
 * and one the research found are left out instead (markRegionSource off): deleted, an agent would write them again.
 */
export function removeRegionSource(tree: Tree, r: RegionOf, ref: string, origin: HouseOrigin): { list: RegionList; removed: HouseRegionSource } {
  if (origin !== "user") throw personsWord(`${ref}: deleting a source`);
  let removed!: HouseRegionSource;
  const list = writeList(tree, r, origin, `-source ${ref}`, (l) => {
    const s = l.sources.find((x) => x.id === ref || x.of === ref);
    if (!s && !shippedSources(l.key).some((x) => x.item.id === ref)) throw noSource(l, ref);
    if (!s || !deletable(s)) throw new UsageError(`${ref} was not added by the person: it is left out, not deleted`, { code: "house.sources.fixed", hint: `strom house sources mark ${ref} --region ${l.key} --off "<why>"` });
    removed = s;
    l.sources = l.sources.filter((x) => x !== s);
    l.used = Math.max(l.used ?? 0, Number(s.id.slice(1)) || 0);
  });
  return { list, removed };
}

/** Nothing left said of a shipped source: as it ships. */
function asShipped(l: HouseRegion, s: HouseRegionSource): void {
  if (s.of && !corrects(s) && !s.opened && !s.gone && !s.failed?.length && !s.off) l.sources = l.sources.filter((x) => x !== s);
}

/**
 * The task of a region done: its list holds from now on, with what of the shipped it was made over. A task of a part
 * alone (spec 209 K4) settles that part: what changed besides meanwhile is told by the next one.
 */
export function finishRegion(tree: Tree, r: RegionOf, part?: Task["refresh"]): RegionList {
  return writeList(tree, r, "research", "done", (l) => {
    const whole = !part || !l.done;
    const day = now().slice(0, 10);
    const had = new Set([...(l.base ?? []), ...(part?.shipped ?? [])]);
    l.base = shippedSources(l.key).map((x) => printOf(x.item)).filter((p) => whole || had.has(p));
    for (const s of l.sources) if (s.gone && (whole || part.gone?.some((id) => id === s.id || id === s.of))) delete s.failed;
    for (const g of l.gaps ?? []) if (!g.seen && (whole || part.gaps?.includes(g.id))) g.seen = day;
    l.done = day;
  });
}

/** Whether a gap said before covers this one: the same municipality or the whole region, its years within. */
const coversGap = (g: HouseRegionGap, x: Pick<HouseRegionGap, "place" | "from" | "to">): boolean =>
  (!g.place || g.place === x.place) && (g.from === undefined || (x.from !== undefined && g.from <= x.from && (g.to ?? g.from) >= (x.to ?? x.from)));

/** A gap is of a list made: before that the region's own first task looks for all there is. */
export function assertListMade(tree: Tree, r: RegionOf): RegionList {
  const list = listOf(tree, r.key);
  if (!list?.done) throw new UsageError(`${r.key} has no list made yet: its first task looks for all there is`, { code: "house.sources.list", hint: `strom house sources --region ${r.key}` });
  return list;
}

/**
 * What a region's list does not cover, met at a municipality or a house (spec 209 K4.3): a municipality, years, or both.
 * Written once: what was said or looked for before is given back. Looked for by the region's task (core/houseregions.ts).
 */
export function addRegionGap(tree: Tree, r: RegionOf, gap: Pick<HouseRegionGap, "place" | "from" | "to" | "why" | "origin">): { list: RegionList; gap: HouseRegionGap; made: boolean } {
  return tree.withTreeLock(() => {
    const list = assertListMade(tree, r);
    const had = (list.gaps ?? []).find((g) => coversGap(g, gap));
    if (had) return { list, gap: had, made: false };
    let made!: HouseRegionGap;
    const now_ = writeList(tree, r, gap.origin, `not covered: ${gapSaid(tree, gap)}`, (l) => {
      made = { id: nextId(l.gaps ?? [], "e"), at: now().slice(0, 10), ...gap };
      (l.gaps ??= []).push(made);
    });
    return { list: now_, gap: made, made: true };
  });
}

/** Names the records say a region by, besides its own; its name for a person. */
export function nameRegion(tree: Tree, r: RegionOf, how: { name?: string; also?: string[]; origin: HouseOrigin }): RegionList {
  const others = regionLists(tree).filter((l) => l.key !== r.key && !l.was?.includes(r.key));
  for (const n of [...(how.name ? [how.name] : []), ...(how.also ?? [])]) {
    const taken = others.find((l) => (!l.country || !r.country || l.country === r.country) && [l.name, ...(l.names ?? [])].some((x) => regionSlug(x) === regionSlug(n)));
    if (taken) throw new UsageError(`"${n}" is ${taken.key} already`, { code: "house.sources.region", hint: `the same region: strom house sources region ${r.key} --same-as ${taken.key}` });
  }
  return writeList(tree, r, how.origin, "names", (l) => {
    if (how.name) {
      addNames(l, [l.name]);
      l.name = how.name.normalize("NFC").trim().slice(0, 80);
    }
    addNames(l, how.also ?? []);
  });
}

function addNames(l: HouseRegion, names: string[]): void {
  for (const n of names.map((x) => x.normalize("NFC").trim()).filter(Boolean)) if (![l.name, ...(l.names ?? [])].some((x) => norm(x) === norm(n))) (l.names ??= []).push(n);
}

/** What a source of a list says, compared whole: two that differ in it both stay. */
const contentOf = (s: HouseRegionSource): string => JSON.stringify([s.of ?? "", s.kind ?? "", !!s.none, norm(s.what), sameUrl(s.url), norm(s.years), s.by ?? ""]);
/** Whether it says anything of a shipped source but how it was found. */
const corrects = (s: HouseRegionSource): boolean => !!(s.what || s.url || s.years || s.by);

/** One source two lists had, as one: opened the last day of both, gone where the other did not open it since, left out or written by the person in either. */
function asOne(a: HouseRegionSource, b: HouseRegionSource): HouseRegionSource {
  const { opened, gone, why, failed, off, found, ids, ...rest } = a;
  const names = [...new Set([...(ids ?? []), ...(b.ids ?? [])])];
  const since = (x: HouseRegionSource, y: HouseRegionSource) => (y.opened ? (day: string) => day > y.opened! : () => true);
  const isGone = [[a, b] as const, [b, a] as const].find(([x, y]) => x.gone && since(x, y)(x.gone))?.[0];
  const silent = [...new Set([...(failed ?? []).filter(since(a, b)), ...(b.failed ?? []).filter(since(b, a))])].sort();
  const said = isGone?.why ?? why ?? b.why;
  const last = [opened, b.opened].filter((x): x is string => !!x).sort().at(-1);
  const left = off ?? b.off;
  return { ...rest, ...(names.length ? { ids: names } : {}), ...(b.origin === "user" ? { origin: b.origin } : {}), ...(last ? { opened: last } : {}), ...(isGone ? { gone: isGone.gone } : {}), ...(silent.length ? { failed: silent } : {}), ...(said && (isGone || silent.length) ? { why: said } : {}), ...(left ? { off: left } : {}), ...((found || b.found) && !deletable(a) && !deletable(b) ? { found: true } : {}) };
}

/** An address alone, as the lists give it with or without its https:// — never words that name a site. */
const addressOf = (s: string | undefined): string | undefined => ((x) => (/^[^\s/]+\.[^\s]+$/u.test(x) ? x.toLowerCase() : undefined))(sameUrl(s));

/**
 * What the person left out in one of two lists stays left out in the one they become, however the other says it: a
 * source of the same kind at the same address (in the same words, where one has no address), a shipped one too. Not what
 * stood in the person's own list beside it, seen and kept.
 */
function keepOut(l: HouseRegion, theirs: HouseRegionSource[], ships: boolean): void {
  const items = shippedSources(l.key).map((x) => x.item);
  const whole = (s: HouseRegionSource) => {
    const item = s.of ? items.find((x) => x.id === s.of) : undefined;
    return { kind: s.kind ?? item?.kind, address: addressOf(s.url ?? item?.where), what: norm(s.what ?? item?.what) };
  };
  const kept = new Set(theirs.filter((s) => !s.off).map(contentOf));
  const hidden = new Set(theirs.flatMap((s) => (s.of && s.off ? s.of : [])));
  for (const x of theirs) {
    if (!x.off || x.none) continue;
    const out = whole(x);
    const same = (s: HouseRegionSource): boolean => {
      if (x.of && x.of === s.of) return true;
      const is = whole(s);
      return !!out.kind && is.kind === out.kind && (is.address && out.address ? is.address === out.address : !!out.what && is.what === out.what);
    };
    for (const s of l.sources) if (!s.off && !s.none && !kept.has(contentOf(s)) && !(s.of && ships && !hidden.has(s.of)) && same(s)) s.off = { ...x.off };
    if (!ships) for (const item of items) if (!l.sources.some((s) => s.of === item.id) && same({ id: "", origin: "research", at: "", of: item.id })) l.sources.push({ id: nextSource(l), origin: x.off.by, at: x.off.at.slice(0, 10), of: item.id, off: { ...x.off } });
  }
}

/**
 * What the list of a region joined to another one says, taken over: nothing is lost, nothing is there twice. A source
 * both have is one, one said otherwise stays beside it; one at the address of a shipped source is what the research
 * says of that. A gap the other list covers is looked for with it. Returns the new IDs of its sources and gaps.
 */
function takeOver(l: HouseRegion, old: HouseRegion): Map<string, string> {
  const ids = new Map<string, string>();
  const shipped = shippedSources(l.key).map((x) => x.item);
  const before = structuredClone(l.sources);
  const taken: HouseRegionSource[] = [];
  for (const s of old.sources) {
    const at = s.url && !s.of && !s.none ? shipped.filter((x) => x.kind === s.kind && sameUrl(x.where) === sameUrl(s.url)) : [];
    // what a house says of it stays said of it, whatever it is numbered now
    const names = [...new Set([`${old.key}:${s.id}`, ...(s.ids ?? [])])];
    let is: HouseRegionSource = { ...s, ...(at.length === 1 && !l.sources.some((x) => x.of === at[0]!.id) ? { of: at[0]!.id } : {}), ids: names };
    taken.push(is);
    const there = is.of ? l.sources.find((x) => x.of === is.of) : undefined;
    const item = shipped.find((x) => x.id === is.of);
    if (there && contentOf(there) !== contentOf(is)) {
      // a shipped source is said right in one way: where both lists did, the other's words stand as a source of its own
      if (corrects(there) && corrects(is) && item?.kind) {
        const { of: _, off, ...rest } = is;
        if (off) there.off ??= { ...off };
        const url = is.url ?? (addressOf(item.where) ? item.where : undefined);
        is = { ...rest, kind: is.kind ?? item.kind, what: is.what ?? item.what, ...(url ? { url } : {}), by: is.by ?? (item.by === "agent" ? "agent" : "hand"), ...(there.off ? { off: { ...there.off } } : {}) };
      } else if (!corrects(there)) Object.assign(there, Object.fromEntries((["origin", "kind", "what", "url", "years", "by"] as const).flatMap((k) => (is[k] === undefined ? [] : [[k, is[k]]]))));
      else is = { ...is, ...Object.fromEntries((["kind", "what", "url", "years", "by"] as const).map((k) => [k, there[k]])) } as HouseRegionSource;
    }
    const same = l.sources.findIndex((x) => contentOf(x) === contentOf(is));
    if (same >= 0) l.sources[same] = asOne(l.sources[same]!, is);
    else l.sources.push({ ...is, id: nextSource(l) });
    ids.set(s.id, same >= 0 ? l.sources[same]!.id : l.sources.at(-1)!.id);
  }
  keepOut(l, taken, old.key === l.key || isShipped(old.key));
  keepOut(l, before, true);
  for (const g of old.gaps ?? []) {
    const gaps = (l.gaps ??= []);
    const same = gaps.find((x) => x.place === g.place && x.from === g.from && x.to === g.to && norm(x.why) === norm(g.why));
    const seen = g.seen ?? gaps.find((x) => x.seen && coversGap(x, g))?.seen;
    if (same) {
      if (seen) same.seen ??= seen;
    } else gaps.push({ ...g, id: nextId(gaps, "e"), ...(seen ? { seen } : {}) });
    ids.set(g.id, (same ?? gaps.at(-1)!).id);
  }
  return ids;
}

/** Another list of the region taken into this one whole: its names and keys, what it says, that it was made. Returns the new IDs of its sources and gaps. */
function absorb(l: HouseRegion, old: HouseRegion): Map<string, string> {
  addNames(l, [old.name, ...(old.names ?? [])]);
  const was = [...new Set([...(l.was ?? []), old.key, ...(old.was ?? [])])].filter((k) => k !== l.key);
  if (was.length) l.was = was;
  if (!l.country && old.country) l.country = old.country;
  if (old.key === l.key && old.used) l.used = Math.max(l.used ?? 0, old.used);
  const ids = takeOver(l, old);
  if (old.key === l.key) {
    if (l.base || old.base) l.base = [...new Set([...(l.base ?? []), ...(old.base ?? [])])];
    // made for one of the two: made for both, over what strom ships of it now
  } else if (old.done && !l.done) l.base = shippedSources(l.key).map((x) => printOf(x.item));
  if (old.done) l.done = [l.done ?? "", old.done].sort().at(-1)!;
  return ids;
}

// ── one region under more keys, one list in more records ────────────────────────────────────────

/** What the log says of the lists joined into one: the last join of each key. */
interface PastJoin {
  /** When it was written. */
  at: string;
  /** Written whole, its tasks with it: nothing of it is left to do. */
  settled: boolean;
  /** The records the old list was taken from. */
  records: Set<string>;
  /** Its key (the one named may be one it had before). */
  old?: string;
  /** The tasks set right after it. */
  tasks: Set<string>;
  /** Of those, the dropped ones: what they were to renew goes over to the one that stays, which was written after them. */
  dropped: Set<string>;
}

// what 1.48.0-beta.2 wrote one after the other, each its own operation; and what is written since, one operation of all
const JOINED = /^(\S+) (\S+) joined with (\S+)$/u;
const LEFT = /^(\S+) (\S+) joined to (\S+)$/u;
const TASK_SET = /^(T\d+)(?:: what it renews, in the list of (\S+)| dropped: one region with (\S+), its task or its list holds)$/u;
const TOGETHER = /^\S+ (\S+): one list with ([^;]+)/u;
const FINISHED = /; finished what was begun ([^;]+)$/u;

function pastJoins(tree: Tree, key: string): { joins: Map<string, PastJoin>; at?: string } {
  const joins = new Map<string, PastJoin>();
  let at: string | undefined;
  let last: PastJoin | undefined;
  // by their time: what a process ended by force wrote is read from another file than what came after it
  // (and one that says which it finished did, whatever the clock of the computer it was begun on said)
  const ops = tree.opsKept("region-joins-1", (x) => (x.op === "house.region" && [JOINED, LEFT, TOGETHER].some((r) => r.test(x.summary))) || ((x.op === "task.edit" || x.op === "task.drop") && TASK_SET.test(x.summary)));
  const finished = new Set(ops.flatMap((o) => (TOGETHER.exec(o.summary)?.[1] === key ? (FINISHED.exec(o.summary)?.[1]?.split(", ") ?? []) : [])));
  for (const o of ops.map((o, i) => [o, i] as const).sort(([a, i], [b, j]) => a.at.localeCompare(b.at) || i - j).map(([o]) => o)) {
    const [, , to, from] = JOINED.exec(o.summary) ?? [];
    const [, record, old, into] = LEFT.exec(o.summary) ?? [];
    const [, one, keys] = TOGETHER.exec(o.summary) ?? [];
    const [, task, list, other] = TASK_SET.exec(o.summary) ?? [];
    if (from && to === key) {
      joins.set(from, (last = { settled: finished.has(o.at), at: o.at, records: new Set(), tasks: new Set(), dropped: new Set() }));
      at = o.at;
    } else if (old && into === key && last) {
      last.records.add(record!);
      last.old = old;
      joins.set(old, last);
    } else if (keys && one === key) {
      for (const j of joins.values()) j.settled = true;
      for (const k of keys.split(",")) joins.set(k.trim(), { settled: true, at: o.at, records: new Set(), tasks: new Set(), dropped: new Set() });
      at = o.at;
    } else if (task && (list ?? other) === key) for (const j of joins.values()) {
        j.tasks.add(task);
        if (other) j.dropped.add(task);
      }
  }
  return { joins, ...(at ? { at } : {}) };
}

/** The list of a key as a record had it last, from the history. */
function lastKept(tree: Tree, house: string, key: string): HouseRegion | undefined {
  const file = tree.relative(tree.recordPath("house", house));
  try {
    for (const text of git.showAtRevs(tree.root, file, git.log(tree.root, 200, [file]).map((c) => c.hash))) {
      const l = text ? (JSON.parse(text) as House).regions?.find((r) => r.key === key) : undefined;
      if (l) return l;
    }
  } catch {
    // no history to read it from
  }
  return undefined;
}

/** The new IDs of what a task of a joined list renews: none said, they are as they were. */
type Renamed = (t: Task) => ((id: string, of: "gone" | "gaps") => string[]) | undefined;

/** Several records written as one operation, whole however it is ended: the list, those it was kept in besides, the tasks. */
function writeWhole(tree: Tree, house: string, key: string, keys: string[], houses: House[], tasks: Task[], begun: string[] = []): void {
  const at = now();
  const dropped = tasks.filter((t) => t.state === "dropped" && LIVE.has(tree.get<Task>(t.id)?.state ?? "dropped")).map((t) => t.id);
  tree.putMany([...houses, ...tasks].map((r) => ({ ...r, updated: at })), [], { op: "house.region", targets: [...houses, ...tasks].map((r) => r.id), summary: `${house} ${key}: one list with ${keys.join(", ")}${dropped.length ? `; ${dropped.join(", ")} dropped: its task or its list holds` : ""}${begun.length ? `; finished what was begun ${begun.join(", ")}` : ""}` }, undefined, { whole: true });
}

/**
 * The lists of one region written as one (keptLists), with its tasks; and what an older strom left half done when it
 * joined two lists and was ended by force, or the person's computer went off: the old list still kept, two tasks alive,
 * a task with the numbers of the old list. Nothing to do: nothing written. What was touched since the lists were joined
 * is somebody's word: such a task stays alive. Inside the lock.
 */
function bringTogether(tree: Tree, key: string): void {
  const [first, ...more] = keptLists(tree).get(key) ?? [];
  if (!first || (!more.length && !first.list.was?.length)) return;
  const { joins, at } = pastJoins(tree, key);
  if (!more.length && ![...joins.values()].some((j) => !j.settled)) return;
  const l = structuredClone(first.list);
  const from = more.map((x) => ({ keys: new Set([x.list.key, ...(x.list.was ?? [])]), ids: absorb(l, x.list) }));
  // the lists already gone, from the history: read once, only for a task that needs it
  const gone = new Map<PastJoin, { keys: Set<string>; ids: Map<string, string> }[]>();
  const goneOf = (j: PastJoin) => {
    if (!gone.has(j))
      gone.set(j, [...j.records].flatMap((id) => {
        const old = j.old ? lastKept(tree, id, j.old) : undefined;
        return old ? [{ keys: new Set([old.key, ...(old.was ?? [])]), ids: takeOver(structuredClone(l), old) }] : [];
      }));
    return gone.get(j)!;
  };
  const has = { gone: new Set(l.sources.map((s) => s.id)), gaps: new Set((l.gaps ?? []).map((g) => g.id)) };
  const mineBefore = new Set([...first.list.sources, ...(first.list.gaps ?? [])].map((x) => x.id));
  const touched = (t: Task) => at !== undefined && t.updated > at;
  const left = [...new Set([...joins.values()].filter((j) => !j.settled))];
  const joinOf = (k: string) => joins.get(k) ?? left.find((j) => goneOf(j).some((x) => x.keys.has(k)));
  const unsettled = (t: Task) => {
    const k = regionOfTask(t)!;
    const j = joinOf(k);
    // the log is written before the record: ended between the two, it says what was never done
    return j ? !j.settled && !(j.tasks.has(t.id) && t.updated >= j.at) : more.length > 0;
  };
  const renamed: Renamed = (t) => {
    if (!unsettled(t)) return undefined;
    const k = regionOfTask(t)!;
    const j = joinOf(k);
    const maps = [...from, ...(j ? goneOf(j) : [])].filter((x) => x.keys.has(k));
    return (id, of) => {
      const now_ = [...new Set([...((k === key ? mineBefore.has(id) : touched(t)) ? [id] : []), ...maps.flatMap((m) => m.ids.get(id) ?? [])])].filter((x) => has[of].has(x));
      if (now_.length) return now_;
      // what it was cannot be told any more: all there is to look for, never another municipality alone
      return j ? (of === "gaps" ? (l.gaps ?? []).filter((g) => !g.seen) : l.sources.filter((s) => s.gone)).map((x) => x.id) : [id];
    };
  };
  const list = { ...l, house: first.house };
  const tasks = settled(tree, list, renamed, touched);
  if (at !== undefined) handOver(tree, l, key, new Set(left.flatMap((j) => [...j.dropped])), at, tasks);
  // numbers that stay the same are said too: not asked of the history again at every start
  for (const t of tree.list<Task>("task")) if (!t.retracted && (t.refresh?.gone || t.refresh?.gaps) && isOfRegion(t, key, l) && !tasks.some((x) => x.id === t.id) && unsettled(t)) tasks.push(structuredClone(t));
  if (!more.length && !tasks.length) return;
  writeWhole(tree, first.house, key, [...new Set([...more.map((x) => x.list.key), ...[...joins].flatMap(([k, j]) => (j.settled ? [] : k))])], more.length ? withList(tree, first.house, l, more) : [], tasks, [...new Set(left.map((j) => j.at))]);
}

/**
 * What a task dropped by a join ended before its end was to renew and no other took over: to the one that stays, else it
 * is not said of the dropped one any more — so it is told again. Lost otherwise: a dropped task's part is never asked for.
 */
function handOver(tree: Tree, l: HouseRegion, key: string, dropped: Set<string>, at: string, tasks: Task[]): void {
  const mine = tree.list<Task>("task").filter((t) => !t.retracted && isOfRegion(t, key, l)).map((t) => tasks.find((x) => x.id === t.id) ?? t);
  const others = mine.filter((t) => LIVE.has(t.state));
  if (others.some((t) => !t.refresh)) return;
  const set = (t: Task, refresh: Task["refresh"]) => {
    const { refresh: _, ...rest } = structuredClone(t);
    const next = { ...rest, ...(refresh ? { refresh } : {}) } as Task;
    const i = tasks.findIndex((x) => x.id === t.id);
    if (i < 0) tasks.push(next);
    else tasks[i] = next;
    return next;
  };
  let stays = others.find((t) => LIVE.has(t.state) && t.state !== "doing" && !isHanded(t) && t.created <= at);
  for (const t of mine) {
    if (!dropped.has(t.id) || t.state !== "dropped" || !t.refresh) continue;
    const seen = new Set((l.gaps ?? []).filter((g) => g.seen).map((g) => g.id));
    const lost = (["shipped", "gone", "gaps"] as const).flatMap((k) => {
      const ids = (t.refresh![k] ?? []).filter((id) => !(k === "gaps" && seen.has(id)) && !others.some((x) => (x.id === stays?.id ? stays : x).refresh?.[k]?.includes(id)));
      return ids.length ? [[k, ids] as const] : [];
    });
    if (!lost.length) continue;
    if (stays) stays = set(stays, lost.reduce<NonNullable<Task["refresh"]>>((r, [k, ids]) => ({ ...r, [k]: [...(r[k] ?? []), ...ids] }), stays.refresh!));
    else set(t, undefined);
  }
}

/** The records of the lists as they are with this one in its place and the others gone. */
function withList(tree: Tree, house: string, l: HouseRegion, others: KeptList[]): House[] {
  return [...new Set([house, ...others.map((x) => x.house)])].map((id) => {
    const h = structuredClone(tree.get<House>(id)!);
    const own = (h.regions ?? []).filter((r) => (id === house && r.key === l.key) || !others.some((x) => x.house === id && x.list.key === r.key));
    const at = id === house ? own.findIndex((r) => r.key === l.key) : -1;
    return { ...h, regions: id !== house ? own : at < 0 ? [...own, l] : own.with(at, l) };
  });
}

/** The list a region is in under another key, one it was joined under: what is said of that key now. */
export function joinedInto(tree: Lister, ref: string): RegionList | undefined {
  const want = ref.trim();
  const slug = regionSlug(want);
  return regionLists(tree).find((l) => l.key !== want.toLowerCase() && (l.was?.includes(want.toLowerCase()) || (regionSlug(l.name) !== slug && !!l.was?.some((k) => regionSlug(k.replace(/^[a-z]{2}-/u, "").replaceAll("-", " ")) === slug))));
}

/**
 * One region under two names: the list of the first joined to the second's, its names with it — no second list (spec
 * 209, a region already described). A list made stays made: nothing is looked for again because of it. Written whole:
 * ended by force, it is all there or not at all.
 */
export function joinRegions(tree: Tree, from: RegionOf, to: RegionOf, origin: HouseOrigin): RegionList {
  if (from.key === to.key) throw new UsageError("a region and itself", { code: "house.sources.region" });
  if (from.country && to.country && from.country !== to.country) throw new UsageError(`${from.key} and ${to.key} lie in two countries`, { code: "house.sources.region" });
  if (from.region && isShipped(from.key)) {
    if (isShipped(to.key)) throw new UsageError(`${from.key} and ${to.key} are two regions strom ships: each stays its own`, { code: "house.sources.region" });
    throw new UsageError(`${from.key} is a region strom ships: join the other one to it`, { code: "house.sources.region", hint: `strom house sources region ${to.key} --same-as ${from.key}` });
  }
  return tree.withTreeLock(() => {
    for (const r of [from, to]) {
      const had = listOf(tree, r.key);
      if (had) bringTogether(tree, had.key);
    }
    const old = listOf(tree, from.key);
    const there = listOf(tree, to.key);
    // the municipality of the list to join is one of the joined region only after its names are there
    const house = there?.house ?? old?.house ?? homeOf(tree, to);
    const record = tree.get<House>(house)!;
    const l: HouseRegion = structuredClone(
      record.regions?.find((x) => x.key === there?.key) ??
        { id: nextId(record.regions ?? [], "g"), origin, at: now().slice(0, 10), key: to.key, name: regionName(to, tree.lang).normalize("NFC").slice(0, 80), ...(to.country ? { country: to.country } : {}), sources: [] },
    );
    addNames(l, [from.name]);
    const theirs = new Set([from.key, ...(old ? [old.key, ...(old.was ?? [])] : [])]);
    const kept = keptLists(tree).get(old?.key ?? "") ?? [];
    const ids = old ? absorb(l, kept[0]!.list) : new Map<string, string>();
    l.was = [...new Set([...(l.was ?? []), ...theirs])];
    const list = { ...l, house };
    const tasks = settled(tree, list, (t) => (theirs.has(regionOfTask(t)!) ? (id) => [ids.get(id) ?? id] : undefined));
    writeWhole(tree, house, l.key, [...theirs], withList(tree, house, l, kept), tasks);
    return list;
  });
}

/**
 * The tasks of regions joined, those that change: one stays alive. One at work, or at another device, before all (and one
 * `kept` as somebody's word); else what the person asked for, the list whole before a part of it, the region's own. One
 * that would make a list that is made is not needed. A part of the list only a closed task was to renew goes over to the
 * one that stays, or is told again later.
 */
function settled(tree: Tree, list: RegionList, renamed: Renamed, kept: (t: Task) => boolean = () => false): Task[] {
  const mine = tree.list<Task>("task").filter((t) => !t.retracted && isOfRegion(t, list.key, list));
  // what a task was made for is told by the IDs of its list: they are those of the joined one now
  const part = (t: Task): Task["refresh"] => {
    const ids = t.refresh && renamed(t);
    if (!ids) return t.refresh;
    const now_ = (x: string[], of: "gone" | "gaps") => [...new Set(x.flatMap((id) => ids(id, of)))];
    return { ...t.refresh, ...(t.refresh!.gone ? { gone: now_(t.refresh!.gone, "gone") } : {}), ...(t.refresh!.gaps ? { gaps: now_(t.refresh!.gaps, "gaps") } : {}) };
  };
  const live = mine.filter((t) => LIVE.has(t.state));
  const held = live.filter((t) => t.state === "doing" || isHanded(t) || kept(t));
  const needed = live.filter((t) => !held.includes(t) && (!list.done || t.refresh || t.asked));
  const rank = (t: Task) => [t.asked ? 0 : 1, t.refresh ? 1 : 0, regionOfTask(t) === list.key ? 0 : 1] as const;
  needed.sort((a, b) => rank(a).map((x, i) => x - rank(b)[i]!).find((x) => x) ?? idOrder(a.id, b.id));
  const keep = held.length ? undefined : needed[0];
  const whole = keep ? !keep.refresh : held.some((t) => !t.refresh);
  return mine.flatMap((t): Task[] => {
    const refresh = part(t);
    if (!live.includes(t) || held.includes(t) || t === keep) {
      const more = t === keep && refresh ? needed.filter((x) => x !== t).map(part) : [];
      const all = more.reduce<NonNullable<Task["refresh"]>>((r, x) => {
        for (const k of ["shipped", "gone", "gaps"] as const) if (x?.[k]?.length) r = { ...r, [k]: [...new Set([...(r[k] ?? []), ...x[k]])] };
        return r;
      }, refresh ?? {});
      return refresh && JSON.stringify(all) !== JSON.stringify(t.refresh) ? [{ ...structuredClone(t), refresh: all }] : [];
    }
    const { refresh: _, ...rest } = structuredClone(t);
    return [{ ...rest, ...(refresh && (whole || keep) ? { refresh } : {}), state: "dropped" as const, result: phrase(tree.lang, "house.region.joined", { region: list.name }) } as Task];
  });
}

/** The regions the research has under their keys, each in its country: told by its municipalities where nothing else names it. */
function knownIn(tree: Lister, lists: RegionList[]): KnownRegion[] {
  return known(tree, lists).map((k) => {
    const unit = sourceUnits().find((u) => u.key === k.key);
    if (unit) return { ...k, ...(unit.country ? { country: unit.country } : {}) };
    if (k.country) return k;
    const list = lists.find((l) => l.key === k.key);
    const places = [list && tree.get<House>(list.house)?.place, ...tree.list<Task>("task").filter((t) => !t.retracted && regionOfTask(t) === k.key).flatMap((t) => t.subject)];
    const countries = new Set(places.flatMap((id) => {
      const p = id ? tree.get<Place>(id) : undefined;
      return p?.type === "place" ? [...stateSaid(tree, p).countries] : [];
    }));
    return countries.size === 1 ? { ...k, country: [...countries][0]! } : k;
  });
}

/**
 * The regions that are one for sure under more keys — an older strom, or a record in another language, gave it another —
 * joined by strom itself (spec 209 K4.4): one list, one task, nothing looked for again. What is not sure stays apart:
 * strom house sources shows it with the command that joins it (listsApart). Inside the tree's lock.
 */
export function joinSameRegions(tree: Tree): void {
  for (const key of keptLists(tree).keys()) bringTogether(tree, key);
  const lists = regionLists(tree);
  const { sure } = sameRegions(knownIn(tree, lists));
  if (!sure.length) return;
  const subjects = tree.list<Task>("task").filter((t) => !t.retracted && regionOfTask(t) !== undefined).flatMap((t) => t.subject);
  const inUse = regionsAmong(tree, new Set([...houseTowns(tree), ...subjects]), lists).regions;
  const units = sourceUnits();
  for (const group of sure) {
    const list = (k: KnownRegion) => lists.find((l) => l.key === k.key);
    const rank = (k: KnownRegion) => (units.some((u) => u.key === k.key) ? 0 : isNamedRegion(k.key) ? 1 : list(k)?.done ? 2 : list(k) ? 3 : 4);
    const [to, ...rest] = [...group].sort((a, b) => rank(a) - rank(b));
    const region = (k: KnownRegion): RegionOf => ({ ...(units.find((u) => u.key === k.key) ?? {}), key: k.key, name: k.bare ? (inUse.get(k.key)?.name ?? k.name) : k.name, ...(k.country ? { country: k.country } : {}) });
    // neither has a list, nor a municipality to keep one: there is nothing to join
    if (![to!, ...rest].some(list) && !inUse.has(to!.key)) continue;
    // a list first: its record keeps the joined one
    for (const from of rest.sort((a, b) => Number(!list(a)) - Number(!list(b)))) joinRegions(tree, region(from), region(to!), "research");
  }
}

/** A list no municipality with a house uses now, or one that may be another region's too: what the person or an agent settles. */
export interface ListApart {
  key: string;
  name: string;
  done?: string;
  sources: number;
  /** Whether municipalities with houses use it. */
  used: boolean;
  /** Regions it may be the same as. */
  maybe: string[];
  /** What joins it, for each of those: a region strom ships stays, the other goes into it. */
  join: string[];
}

/** The lists strom house sources shows besides the regions in use: never one hidden. */
export function listsApart(tree: Lister, used: string[]): ListApart[] {
  const lists = regionLists(tree);
  if (!lists.length) return [];
  const { sure, maybe } = sameRegions(knownIn(tree, lists));
  const units = sourceUnits();
  const shipped = (key: string) => units.some((u) => u.key === key);
  return lists.flatMap((l) => {
    const same = [...new Set([...sure.filter((g) => g.some((k) => k.key === l.key)).flatMap((g) => g.map((k) => k.key)), ...(maybe.get(l.key) ?? [])])].filter((k) => k !== l.key);
    const inUse = used.includes(l.key);
    return inUse && !same.length ? [] : [{ key: l.key, name: l.name, ...(l.done ? { done: l.done } : {}), sources: l.sources.filter((s) => !s.of && !s.none && !s.off && !s.gone).length, used: inUse, maybe: same, join: same.map((k) => (shipped(l.key) ? `${k} --same-as ${l.key}` : `${l.key} --same-as ${k}`)) }];
  });
}

/**
 * The lists of regions a task of houses goes to another device with (core/taskcut.ts): of the region it is of, or of
 * those its municipalities lie in — each record that holds one, with its lists and nothing else of that municipality.
 */
export function listsForTask(tree: Lister, t: Pick<Task, "origin" | "subject">, places: Iterable<string>): House[] {
  const lists = regionLists(tree);
  if (!lists.length) return [];
  const own = regionOfTask(t);
  const keys = new Set(own ? [own] : [...new Set(places)].flatMap((id) => regionsOfPlace(tree, tree.get<Place>(id), lists).regions.map((r) => r.key)));
  const wanted = (r: HouseRegion) => keys.has(r.key) || !!r.was?.some((k) => keys.has(k));
  return tree.list<House>("house").filter((h) => h.town && !h.retracted && h.regions?.some(wanted)).map((h) => {
    const { id, type, created, updated, place, house, town } = h;
    return { id, type, created, updated, place, house, town, notes: [], links: [], ...EMPTY(), regions: h.regions!.filter(wanted) } as House;
  });
}

