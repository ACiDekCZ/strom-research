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
import { countryName, labelOf, placeRegions, regionSlug, sourceUnits, type KnownRegion, type PlaceRegions, type RegionOf } from "./sourceregion.ts";
import { foldText } from "./text.ts";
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

/** The lists of the research, the first of a region where a package brought another (that one's sources after its own). */
export function regionLists(tree: Lister): RegionList[] {
  const out = new Map<string, RegionList>();
  for (const h of tree.list<House>("house").filter((x) => x.town && !x.retracted && x.regions?.length).sort((a, b) => idOrder(a.id, b.id)))
    for (const r of h.regions!) {
      const had = [...out.values()].find((x) => x.key === r.key || x.was?.includes(r.key));
      if (!had) out.set(r.key, { ...r, house: h.id });
      else {
        const done = had.done ?? r.done;
        const base = had.base || r.base ? { base: [...new Set([...(had.base ?? []), ...(r.base ?? [])])] } : {};
        const more = (r.gaps ?? []).filter((g) => !(had.gaps ?? []).some((x) => coversGap(x, g)));
        const gaps = had.gaps || more.length ? { gaps: [...(had.gaps ?? []), ...more] } : {};
        out.set(had.key, { ...had, ...(done ? { done } : {}), ...base, ...gaps, sources: [...had.sources, ...r.sources.filter((s) => !had.sources.some((x) => sameSource(x, s)))] });
      }
    }
  return [...out.values()];
}

const norm = (s: string | undefined): string => foldText(s ?? "").replace(/\s+/gu, " ").trim();
const sameUrl = (s: string | undefined): string => (s ?? "").trim().replace(/^https?:\/\/(?:www\.)?/iu, "").replace(/\/+$/u, "");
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
export const printOf = (item: HouseSourceItem): string => `${item.id}:${crypto.createHash("sha256").update(JSON.stringify([item.what, item.where ?? "", item.by])).digest("hex").slice(0, 8)}`;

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
    origin: s?.what || s?.url ? s.origin : "strom",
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
      if (s.what || s.url || s.by) out = { ...out, ...(s.what ? { what: `${s.what}${s.years ? ` (${s.years})` : ""}` } : {}), ...(s.url ? { where: s.url } : {}), ...(s.by && out.by !== "strom" ? { by: s.by } : {}) };
    }
  return out;
}

/** A region's own sources for a part of the work, as items of the brief: never one left out or gone. */
export function ownItems(list: RegionList, part: SourcePart): HouseSourceItem[] {
  return list.sources
    .filter((s) => !s.of && !s.none && !s.off && !s.gone && !!s.what && inPart(s.kind, part))
    .map((s) => ({ id: s.id, what: `${s.what}${s.years ? ` (${s.years})` : ""}`, ...(s.url ? { where: s.url } : {}), by: s.by ?? "hand", ...(s.kind ? { kind: s.kind } : {}) }));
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
      const marks = [
        x.shipped ? "shipped" : undefined,
        x.origin === "user" ? "the person's" : undefined,
        x.opened ? `opened ${x.opened}` : x.by === "hand" ? undefined : "not opened yet", // by hand is the person's to open: nothing is missing of it
        x.gone ? `gone ${x.gone}${x.why ? `: ${x.why}` : ""}` : x.failed ? `did not answer ${x.failed.join(", ")}` : undefined,
        x.off ? `left out by the person${x.off.why ? `: ${x.off.why}` : ""}` : undefined,
      ].filter(Boolean);
      return `  [${x.id}] ${x.kind ? `${x.kind}: ` : ""}${x.by === "hand" ? "by hand: " : x.by === "strom" ? "asked by strom: " : ""}${x.what}${x.years ? ` (${x.years})` : ""}${x.where ? ` — ${x.where}` : ""}${marks.length ? ` [${marks.join(", ")}]` : ""}`;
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
  const want = ref.trim();
  const exact = [...all.values()].filter((r) => r.key === want.toLowerCase() || r.names?.includes(want));
  const slug = regionSlug(want);
  const namesOf = (r: RegionOf & { names?: string[] }) => [r.name, ...(r.names ?? []), ...(r.land ? [r.land.name, ...r.land.names, ...Object.values(r.land.label ?? {})] : r.region ? [r.region.name, ...(r.region.names ?? []), ...Object.values(r.region.label ?? {})] : [])];
  const found = exact.length ? exact : [...all.values()].filter((r) => namesOf(r).some((n) => regionSlug(n) === slug));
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

/** Change a region's list (made when there is none): inside the lock. Returns it as it is then. */
function writeList(tree: Tree, r: RegionOf, origin: HouseOrigin, summary: string, change: (l: HouseRegion) => void): RegionList {
  return tree.withTreeLock(() => {
    const had = listOf(tree, r.key);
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

/** A source written into a region's list: a new one, or (of) what is right of a shipped one. An agent never writes over the person's word, nor again what the person left out. */
export function addRegionSource(tree: Tree, r: RegionOf, s: Omit<HouseRegionSource, "id" | "at">): { list: RegionList; id: string } {
  let id = "";
  const person = s.origin === "user";
  const list = writeList(tree, r, s.origin, `+source ${s.none ? "(none) " : ""}${s.kind ?? s.of ?? ""}`.trim(), (l) => {
    const same = l.sources.find((x) => sameSource(x, s));
    if (!person && same && (same.off || same.origin === "user")) throw personsWord(`${same.id} "${same.what ?? same.of ?? same.kind}"${same.off ? " (left out)" : ""}`);
    if (s.of && !person && l.sources.some((x) => x.of === s.of && x.off)) throw personsWord(`${s.of} (left out)`);
    // a kind there is a source of is not "not found", and the other way round the note goes once one is
    if (s.none && kindOf(l, r.key, s.kind)) throw new UsageError(`the list has a source of ${s.kind} already`, { code: "house.sources.none", hint: `strom house sources --region ${r.key}` });
    if (!s.none && s.kind) l.sources = l.sources.filter((x) => !(x.none && x.kind === s.kind && x.origin !== "user"));
    const now_ = now().slice(0, 10);
    const item = { ...s, at: now_ };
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
      id = nextId(l.sources, "s");
      l.sources.push({ id, ...item });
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
    if (!s) l.sources.push((s = { id: nextId(l.sources, "s"), origin: by.origin, at: day, of: ref }));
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
    // nothing left said of a shipped one: as it ships
    if (s.of && !s.what && !s.url && !s.by && !s.years && !s.opened && !s.gone && !s.failed?.length && !s.off) l.sources = l.sources.filter((x) => x !== s);
  });
  return { list, id: ref, ...(noted ? { noted } : {}) };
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

/** One region under two names: the list of the first joined to the second's, its names with it — no second list (spec 209, a region already described). */
export function joinRegions(tree: Tree, from: RegionOf, to: RegionOf, origin: HouseOrigin): RegionList {
  if (from.key === to.key) throw new UsageError("a region and itself", { code: "house.sources.region" });
  if (from.region) throw new UsageError(`${from.key} is a region strom ships: join the other one to it`, { code: "house.sources.region", hint: `strom house sources region ${to.key} --same-as ${from.key}` });
  if (from.country && to.country && from.country !== to.country) throw new UsageError(`${from.key} and ${to.key} lie in two countries`, { code: "house.sources.region" });
  return tree.withTreeLock(() => {
    const old = listOf(tree, from.key);
    // the municipality of the list to join is one of the joined region only after its names are there
    const home = listOf(tree, to.key)?.house ?? old?.house;
    if (!listOf(tree, to.key) && home)
      update<House>(tree, home, "house", (x) => ({ ...x, regions: [...(x.regions ?? []), { id: nextId(x.regions ?? [], "g"), origin, at: now().slice(0, 10), key: to.key, name: regionName(to, tree.lang).normalize("NFC").slice(0, 80), ...(to.country ? { country: to.country } : {}), sources: [] }] }), { op: "house.region", summary: `${home} ${to.key} made` });
    const list = writeList(tree, to, origin, `joined with ${from.key}`, (l) => {
      addNames(l, [from.name, ...(old ? [old.name, ...(old.names ?? [])] : [])]);
      l.was = [...new Set([...(l.was ?? []), from.key, ...(old?.was ?? [])])];
      for (const s of old?.sources ?? []) if (!l.sources.some((x) => sameSource(x, s))) l.sources.push({ ...s, id: nextId(l.sources, "s") });
      for (const g of old?.gaps ?? []) if (!(l.gaps ?? []).some((x) => coversGap(x, g))) (l.gaps ??= []).push({ ...g, id: nextId(l.gaps, "e") });
    });
    if (old)
      update<House>(tree, old.house, "house", (x) => ({ ...x, regions: (x.regions ?? []).filter((y) => y.key !== old.key) }), { op: "house.region", summary: `${old.house} ${old.key} joined to ${to.key}` });
    // a task that waits for the joined one has nothing to look for: the list is made, or its own task makes it. With
    // neither, that task is the one of both; one at work is closed by its session.
    const mine = tree.list<Task>("task").filter((t) => !t.retracted && LIVE.has(t.state) && isOfRegion(t, list.key, list));
    const left = mine.filter((t) => regionOfTask(t) !== list.key && t.state !== "doing");
    const keep = list.done || mine.length > left.length ? undefined : left.sort((a, b) => idOrder(a.id, b.id))[0]?.id;
    for (const t of left.filter((x) => x.id !== keep))
      update<Task>(tree, t.id, "task", (x) => ({ ...x, state: "dropped" as const, result: phrase(tree.lang, "house.region.joined", { region: list.name }) }), { op: "task.drop", summary: `${t.id} dropped: ${from.key} joined to ${list.key}` });
    return list;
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

