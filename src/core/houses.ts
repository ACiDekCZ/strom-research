// The houses of a family tree (spec 030 "the history of a house"): what the research found of one house — its numbers in
// time, its point on the map, what happened to it, who held it and who lived there, what was gone through and what is
// only in a reading room — kept as a record of its own (data/houses/A…, strom house).
//
// A house is known two ways: as the facts of the tree write it (a place and its house number, "Lhota" + "16"), and as
// a record of the research (A…) once something of it is written — by the agent, by the person (strom house add), or
// by a research of the person's own taken in (strom house import). Both meet in one key, the one the Strom app
// computes: `<placeKey of the municipality>|<houseKey of the number>` (core/streets.ts houseRowKey). The key is never
// stored: the municipality of a record is its place (L…), whose text gives the key, so a place renamed changes the key
// and the record (its stable ID) stays.
//
// The tasks of a house carry an origin of its own: house:<A…> (research of the house), house:import:<A…> (the
// takeover of a research of the person's own), house:town:<L…> (the skeleton of a municipality), house:look:<A…> (the
// look of a house, after its research where its look check says there is more to find: spec 145 T1) — forHouse below.

import { houseWindowView } from "./housewindow.ts";
import { forReread, rereadOut } from "./housereread.ts";
import { regionLists, regionsOfPlace, type RegionList } from "./regionsources.ts";
import { familyByItem, familyOut, forFamilyCheck, houseHypotheses, openFamilyCounts } from "./housefamily.ts";
import { itemsOfHouse, peopleIndex, personCandidates, type PersonItem } from "./housepeople.ts";
import { HOUSE_STORY_PREFIX, houseStoryOf, houseStoryView } from "./housestory.ts";
import { AmbiguousError, UsageError } from "./errors.ts";
import {
  HOUSE_CERTAINTIES,
  HOUSE_EVENT_KINDS,
  HOUSE_HOLDER_HOWS,
  HOUSE_LOCATION_HOWS,
  HOUSE_MAP_KINDS,
  HOUSE_NUMBER_CERTAINTIES,
  HOUSE_RESIDENT_ROLES,
  type Event,
  type Family,
  type House,
  type HouseItem,
  type HouseOrigin,
  type HouseSource,
  type HouseStreet,
  type HouseUnknown,
  type Input,
  type Person,
  type Place,
  type Session,
  type Task,
} from "./model.ts";
import { appHouseKey, appPlaceKey, compareHouses, houseRowKey, splitStreet, stateFirst } from "./streets.ts";
import { foldText } from "./text.ts";
import { catalogLangs, phrase } from "./phrases.ts";
import { actsAsArchive } from "./state.ts";
import type { HouseHolder, HouseResident } from "./model.ts";
import crypto from "node:crypto";
import { now, type Tree } from "./tree.ts";
import { create, normId, update } from "./records.ts";
import { recordIndex } from "./placeid.ts";
import { effectiveState } from "./queue.ts";
import { Settings } from "./config.ts";
import { idOrder } from "./idorder.ts";
import { isHanded } from "./handover.ts";
import { manualLeft } from "./housemanual.ts";
import { timeUp } from "./putoff.ts";

/** What every task of a house begins its origin with. */
export const HOUSE_TASK_PREFIX = "house:";
/** The takeover of a research of the person's own (strom house import): house:import:<A…>. */
export const HOUSE_IMPORT_PREFIX = "house:import:";
/** The skeleton of a municipality's houses (part 2): house:town:<L…>. */
export const HOUSE_TOWN_PREFIX = "house:town:";
/** The look of a house (spec 145 T1), after its research: house:look:<A…>. */
export const HOUSE_LOOK_PREFIX = "house:look:";

/** The sources of a region's houses (spec 209), once for all its municipalities: house-region:<key> — a task of no house. */
export const HOUSE_REGION_PREFIX = "house-region:";
/** The key of the region a task looks the sources of up for, else undefined. */
export const regionOfTask = (t: Pick<Task, "origin">): string | undefined => (typeof t.origin === "string" && t.origin.startsWith(HOUSE_REGION_PREFIX) ? t.origin.slice(HOUSE_REGION_PREFIX.length) : undefined);
export const regionOrigin = (key: string): string => `${HOUSE_REGION_PREFIX}${key}`;

/** A task of a house: of a house, of a municipality's houses, a takeover. */
export function forHouse(t: Pick<Task, "origin">): boolean {
  return typeof t.origin === "string" && t.origin.startsWith(HOUSE_TASK_PREFIX);
}

/** The takeover task's origin for a house. */
export const houseImportOrigin = (house: string): string => `${HOUSE_IMPORT_PREFIX}${house}`;

/** What a task of a house works on: a takeover of a research, the house, the houses of a municipality, a house's look. */
export type HouseWork = "takeover" | "house" | "town" | "look";
export function houseWork(t: Pick<Task, "origin">): HouseWork | undefined {
  if (!forHouse(t)) return undefined;
  if (t.origin.startsWith(HOUSE_IMPORT_PREFIX)) return "takeover";
  if (t.origin.startsWith(HOUSE_TOWN_PREFIX)) return "town";
  if (t.origin.startsWith(HOUSE_LOOK_PREFIX)) return "look";
  return "house";
}

/** The house (A… or its key) a task of a house is of; a municipality's task is of none. */
export function houseOfTask(t: Pick<Task, "origin">): string | undefined {
  if (!forHouse(t) || t.origin.startsWith(HOUSE_TOWN_PREFIX)) return undefined;
  const prefix = t.origin.startsWith(HOUSE_IMPORT_PREFIX) ? HOUSE_IMPORT_PREFIX : t.origin.startsWith(HOUSE_LOOK_PREFIX) ? HOUSE_LOOK_PREFIX : HOUSE_TASK_PREFIX;
  return t.origin.slice(prefix.length);
}

/** Every house a task of a house works on: its own and the neighbouring ones it took with it (houses). */
export function housesOfTask(t: Pick<Task, "origin" | "houses">): string[] {
  const own = houseOfTask(t);
  const work = houseWork(t);
  return [...new Set([...(own ? [own] : []), ...(work === "house" || work === "look" ? (t.houses ?? []) : [])])];
}

/** The municipality (L…) a task of a municipality's skeleton is of, else undefined. */
export function townOfTask(t: Pick<Task, "origin">): string | undefined {
  return forHouse(t) && t.origin.startsWith(HOUSE_TOWN_PREFIX) ? t.origin.slice(HOUSE_TOWN_PREFIX.length) : undefined;
}

/** The origin of a house's research (house:<A…>) and of a municipality's skeleton (house:town:<L…>). */
export const houseOrigin = (house: string): string => `${HOUSE_TASK_PREFIX}${house}`;
export const townOrigin = (place: string): string => `${HOUSE_TOWN_PREFIX}${place}`;
export const houseLookOrigin = (house: string): string => `${HOUSE_LOOK_PREFIX}${house}`;

/**
 * A task of a house raised by itself (spec 030 part 2): the research of a house or a municipality's skeleton the
 * person did not ask for — such a one is held while the houses are off. A takeover, an asked one never.
 */
export function houseAutoTask(t: Pick<Task, "origin" | "asked">): boolean {
  const work = houseWork(t);
  // the check of a house's family (spec 145 T34) raised by itself after its research, a region's sources (spec 209): held as well
  return (regionOfTask(t) !== undefined || work === "house" || work === "town" || work === "look" || forFamilyCheck(t)) && !t.asked;
}

/**
 * The chain of a house's tasks in its order (spec 145 T1): a house's research comes after its municipality's skeleton
 * alive, a house's look after its research alive — whatever was moved to the top of the queue. The tasks alive ahead of
 * a task (open or at work), none for any other.
 *
 * Before both, the sources of the region they lie in (spec 209 K1.1): once — tried without a result, they go on without
 * it; not where the region is not known for sure, nor while the task is held, waits or is another device's; nor where
 * its list is made (it holds while it is renewed, spec 209 K4). The regions one at a time: a region's task waits while
 * another one is at work.
 */
export function houseChain(tree: Tree, day: string = today()): (t: Task) => Task[] {
  let live: { regions: Map<string, Task>; towns: Map<string, Task[]>; houses: Map<string, Task[]>; locate: Map<string, Task[]> } | undefined;
  const add = (m: Map<string, Task[]>, k: string, t: Task) => m.set(k, [...(m.get(k) ?? []), t]);
  const ahead = () => {
    if (live) return live;
    live = { regions: new Map(), towns: new Map(), houses: new Map(), locate: new Map() };
    for (const x of tree.list<Task>("task")) {
      const region = regionOfTask(x);
      if (region !== undefined && !x.retracted && ["open", "doing"].includes(effectiveState(x, day))) live.regions.set(region, x);
      if (!forHouse(x) || x.retracted || !["open", "doing"].includes(effectiveState(x, day))) continue;
      const work = houseWork(x);
      if (work === "town") add(live.towns, townOfTask(x)!, x);
      else if (work === "house") for (const h of housesOfTask(x)) add(live.houses, h, x);
      else if (work === "look" && x.lookLocate) for (const h of housesOfTask(x)) add(live.locate, h, x);
    }
    return live;
  };
  let tried: Set<string> | undefined;
  let lists: RegionList[] | undefined;
  const byPlace = new Map<string, Task[]>();
  /** The tasks of the regions a municipality lies in, not tried yet. */
  const regionsOf = (id: string | undefined): Task[] => {
    const regions = ahead().regions;
    if (!id || !regions.size) return [];
    const had = byPlace.get(id);
    if (had) return had;
    tried ??= regionsTried(tree);
    lists ??= regionLists(tree);
    const at = regionsOfPlace(tree, tree.get<Place>(id), lists);
    const keys = at.sure ? at.regions.map((r) => lists!.find((l) => l.key === r.key) ?? { key: r.key }).flatMap((l: Partial<RegionList>) => (l.done ? [] : [l.key!, ...(l.was ?? [])])) : [];
    const out = keys.map((k) => regions.get(k)).filter((x): x is Task => !!x && !tried!.has(x.id) && !houseHeld(x, new Settings(tree.env, {}).houses(tree.config), day));
    byPlace.set(id, out);
    return out;
  };
  return (t) => {
    const work = houseWork(t);
    if (regionOfTask(t) !== undefined) return t.state === "doing" ? [] : [...ahead().regions.values()].filter((x) => x.id !== t.id && x.state === "doing");
    const region = work === "town" ? regionsOf(townOfTask(t)) : work === "house" ? housesOfTask(t).flatMap((h) => regionsOf(tree.get<House>(h)?.place)) : [];
    // a search for a house's picture after where it stands is found (spec 145 T17)
    const of =
      work === "house"
        ? housesOfTask(t).flatMap((h) => ahead().towns.get(tree.get<House>(h)?.place ?? "") ?? [])
        : work === "look"
          ? housesOfTask(t).flatMap((h) => [...(ahead().houses.get(h) ?? []), ...(t.lookFind ? (ahead().locate.get(h) ?? []) : [])])
          : [];
    return [...new Map([...region, ...of].filter((x) => x.id !== t.id).map((x) => [x.id, x])).values()];
  };
}

/** The tasks of regions a session ended on without its list: nothing waits for them any more (spec 209). */
export const regionsTried = (tree: Pick<Tree, "list">): Set<string> => {
  const regions = new Set(tree.list<Task>("task").filter((t) => regionOfTask(t) !== undefined && t.state !== "done").map((t) => t.id));
  return new Set(regions.size ? tree.list<Session>("session").filter((s) => s.task && regions.has(s.task) && s.state !== "open" && !s.from).map((s) => s.task!) : []);
};

const openNow = (t: Task, day: string): boolean => t.state === "open" || (t.state === "parked" && timeUp(t, day));

/**
 * Held because the history of the houses is off (spec 030 part 2, as census records): a task of a house raised by
 * itself, open (or parked until a day gone by) or waiting — never one at work, one the person parked, one asked, a
 * takeover, one handed over, nor one the person gave material to (its files, a material of its houses). Nothing is written: back once on.
 */
export function houseHeld(t: Task, on: boolean, day: string = today(), material: (t: Task) => boolean = () => false): boolean {
  if (on || !houseAutoTask(t) || t.files?.length || isHanded(t)) return false;
  if (t.state !== "waiting" && !openNow(t, day)) return false;
  return !material(t);
}

/** What shows nowhere now: a held task of a house (none while the houses are on). */
export function houseHidden(tree: Tree, on: boolean, day: string = today()): (t: Task) => boolean {
  if (on) return () => false;
  let withMaterial: Set<string> | undefined;
  const material = (t: Task) => {
    withMaterial ??= new Set(tree.list<Input>("input").filter((i) => !i.retracted && !i.hidden).flatMap((i) => i.houses ?? []));
    return housesOfTask(t).some((h) => withMaterial!.has(h));
  };
  return (t) => houseHeld(t, on, day, material);
}

/** How many tasks of houses are held now (0 while on): the menu's settings and the bridge's counts.held. */
export function housesHeldCount(tree: Tree, on: boolean): number {
  if (on) return 0;
  const hidden = houseHidden(tree, on);
  return tree.list<Task>("task").filter((t) => (forHouse(t) || regionOfTask(t) !== undefined) && hidden(t)).length;
}

// ── the houses of the facts ─────────────────────────────────────────────────────────────────────────────────────

/** A house as the tree's facts write it: its municipality, its number, who lived there, which years. */
export interface TreeHouse {
  key: string;
  /** The municipality's text the key is of. */
  town: string;
  /** The place record of the municipality, where the facts' place is one. */
  place?: Place;
  /** The number as the facts write it most (NFC). */
  house: string;
  persons: Set<string>;
  years: number[];
  events: { owner: Person | Family; event: Event }[];
  /**
   * The other keys of the house: another form of its municipality its facts write ("Rájec nad Svitavou" beside
   * "Rájec", one place record), its key of an older strom (1219) (the first part of the place: "lhota|16" of "Lhota, okres
   * Horní") — each taken for it (strom house show, the bridge's /houses/<key>, the app's file) and given as GET /houses keys.
   */
  keys: string[];
  /** Its keys of an older strom (1219) (the first part of the place), each of a fact: how a record held it then. */
  old: Set<string>;
}

const liveOwners = (tree: Tree): (Person | Family)[] =>
  [...tree.list<Person>("person"), ...tree.list<Family>("family")].filter((o) => !o.retracted && !(o as Person).mergedInto);

function yearOf(date: string | undefined): number | undefined {
  const m = date ? /(\d{3,4})(?!.*\d{3,4})/u.exec(date) : null;
  return m ? Number(m[1]) : undefined;
}

/** The municipality of a fact's place as the app takes it (strom-beta houseOfFact): its part before a street or a house, else the whole place. */
export function townOfFact(form: string): string {
  const f = form.normalize("NFC").trim();
  return (splitStreet(f)?.town ?? f).trim();
}

/**
 * The municipality as an older strom took it (before 1219): its part before a street or a house, else its first part — the key it
 * gave a house then ("lhota|16" of "Lhota, okres Horní") is still taken for the house (an alias: links, the app's data).
 */
function oldTownOfFact(form: string): string {
  const f = form.normalize("NFC").trim();
  return (splitStreet(f)?.town ?? f.split(",")[0] ?? f).trim();
}

/** What the houses' reading needs of a tree once: its place records by a fact's place, the town text of each record. */
export interface HouseIndex {
  placeOf: (form: string) => Place | undefined;
  /** The place record of the municipality a fact's place is of: placeOf, never a state its first part names ("Itálie, Barolo"). */
  townRecordOf: (form: string) => Place | undefined;
  /**
   * The municipality's text of a place record: the place its facts at that number write most (`house`), else the one
   * its facts write most, else its first name.
   */
  townOf: (place: Place, house?: string) => string;
  /** Every house of the tree's facts, by its key. */
  houses: Map<string, TreeHouse>;
  /** The key of each house record (A…), and what of the tree's facts it holds. */
  records: Map<string, RecordHouse>;
}

/** A house record as the rows show it: its key, its other keys, the houses of the tree's facts it holds. */
export interface RecordHouse {
  key: string;
  /** Its key as an older strom gave it (the first part of the place). */
  old: string;
  /** The house of the tree's facts at its place record and number. */
  own?: TreeHouse;
  /**
   * The houses of the tree's facts it held by its old key alone (a place that begins with a state: "Itálie, Barolo"
   * and "Itálie, Alba" were one house "italie|1"): kept with it, never torn off unasked — strom house show says so.
   */
  joined: TreeHouse[];
}

const most = (m: Map<string, number>): string => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]![0];

const indexes = new WeakMap<Tree, { version: number; index: HouseIndex }>();

/** Every house of the tree's facts, by its key, and how a place record is written: worked out once a version of the tree. */
export function houseIndex(tree: Tree): HouseIndex {
  const had = indexes.get(tree);
  if (had && had.version === tree.version) return had.index;
  const index = indexOf(tree);
  indexes.set(tree, { version: tree.version, index });
  return index;
}

function indexOf(tree: Tree): HouseIndex {
  const placeOf = recordIndex(tree);
  const townRecordOf = (form: string): Place | undefined => {
    const f = form.normalize("NFC").trim();
    const was = placeOf(f);
    if (!was || !stateFirst(f)) return was;
    // a state is no municipality: "Itálie, Barolo" is no house of the place record "Itálie" its first part names
    const names = [foldText(f), foldText(townOfFact(f))];
    return was.names.some((n) => names.includes(foldText(n.name))) ? was : undefined;
  };
  const facts: { owner: Person | Family; event: Event; town: string; old: string; place?: Place; was?: Place }[] = [];
  const written = new Map<string, Map<string, number>>();
  const writtenOld = new Map<string, Map<string, number>>();
  const count = (m: Map<string, Map<string, number>>, id: string, text: string) => {
    const c = m.get(id) ?? new Map<string, number>();
    c.set(text, (c.get(text) ?? 0) + 1);
    m.set(id, c);
  };
  for (const o of liveOwners(tree))
    for (const e of o.events) {
      if (e.retracted || e.status === "retracted" || !e.place?.trim()) continue;
      const form = e.place.normalize("NFC").trim();
      const town = townOfFact(form);
      const old = oldTownOfFact(form);
      const was = placeOf(form);
      const place = townRecordOf(form);
      if (was) count(writtenOld, was.id, old);
      if (place) count(written, place.id, town);
      if (e.house?.trim()) facts.push({ owner: o, event: e, town, old, ...(place ? { place } : {}), ...(was ? { was } : {}) });
    }
  const oldTownOf = (p: Place): string => {
    const m = writtenOld.get(p.id);
    return m?.size ? most(m) : (p.names[0]?.name ?? p.id);
  };
  // one house a place record and a number (its forms of the municipality one: "Rájec" and "Rájec nad Svitavou" where
  // one record names both), else a municipality as written and a number
  type Group = TreeHouse & { towns: Map<string, number>; forms: Map<string, number> };
  const groups = new Map<string, Group>();
  for (const f of facts) {
    const number = f.event.house!.normalize("NFC").trim();
    const id = f.place ? `${f.place.id}\u0000${appHouseKey(number)}` : houseRowKey(f.town, number);
    let g = groups.get(id);
    if (!g) groups.set(id, (g = { key: "", town: "", ...(f.place ? { place: f.place } : {}), house: number, persons: new Set(), years: [], events: [], keys: [], old: new Set(), towns: new Map(), forms: new Map() }));
    g.towns.set(f.town, (g.towns.get(f.town) ?? 0) + 1);
    g.forms.set(number, (g.forms.get(number) ?? 0) + 1);
    g.old.add(houseRowKey(f.was ? oldTownOf(f.was) : f.old, number));
    for (const p of f.owner.type === "person" ? [f.owner.id] : f.owner.partners) g.persons.add(p);
    const y = yearOf(f.event.date);
    if (y !== undefined) g.years.push(y);
    g.events.push({ owner: f.owner, event: f.event });
  }
  const houses = new Map<string, TreeHouse>();
  const ofPlace = new Map<string, TreeHouse>();
  for (const [id, { towns, forms, ...g }] of groups) {
    g.house = [...forms.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0]))[0]![0];
    g.town = most(towns);
    g.key = houseRowKey(g.town, g.house);
    g.keys = [...new Set([...[...towns.keys()].map((t) => houseRowKey(t, g.house)), ...g.old])].filter((k) => k !== g.key);
    const had = houses.get(g.key);
    if (had) {
      // the same key of two ways to it (a place record and none): one house
      for (const p of g.persons) had.persons.add(p);
      had.years.push(...g.years);
      had.events.push(...g.events);
      for (const o of g.old) had.old.add(o);
      had.keys = [...new Set([...had.keys, ...g.keys])].filter((k) => k !== had.key);
    } else houses.set(g.key, g);
    if (g.place) ofPlace.set(id, houses.get(g.key)!);
  }
  const townOf = (p: Place, house?: string): string => {
    const g = house === undefined ? undefined : ofPlace.get(`${p.id}\u0000${appHouseKey(house.normalize("NFC").trim())}`);
    if (g) return g.town;
    const m = written.get(p.id);
    return m?.size ? most(m) : (p.names[0]?.name ?? p.id);
  };
  // the records: each its own house of the facts, then (records in their order) what it held by its old key alone
  const records = new Map<string, RecordHouse>();
  const claimed = new Set<TreeHouse>();
  const list = tree
    .list<House>("house")
    .filter((h) => !h.retracted && !h.town)
    .sort((a, b) => idOrder(a.id, b.id));
  for (const h of list) {
    const p = tree.get<Place>(h.place);
    const own = p ? ofPlace.get(`${p.id}\u0000${appHouseKey(h.house)}`) : undefined;
    if (own) claimed.add(own);
    const old = houseRowKey(p ? oldTownOf(p) : h.place, h.house);
    records.set(h.id, { key: own?.key ?? houseRowKey(p ? townOf(p, h.house) : h.place, h.house), old, ...(own ? { own } : {}), joined: [] });
  }
  for (const h of list) {
    const r = records.get(h.id)!;
    for (const th of houses.values()) {
      if (claimed.has(th) || !th.old.has(r.old)) continue;
      claimed.add(th);
      r.joined.push(th);
    }
    // a record without a house of its own facts: the house it holds most of first, its key the record's (its place
    // and its number in the file for the app of one house)
    if (!r.own && r.joined.length) {
      r.joined.sort((a, b) => b.events.length - a.events.length || a.key.localeCompare(b.key));
      r.key = r.joined[0]!.key;
    }
  }
  return { placeOf, townRecordOf, townOf, houses, records };
}

/** The key of a house record: its municipality's text and its number, as the app computes it. */
export function keyOfHouse(tree: Tree, h: House, index: HouseIndex = houseIndex(tree)): string {
  const r = index.records.get(h.id);
  if (r) return r.key;
  const p = tree.get<Place>(h.place);
  return houseRowKey(p ? index.townOf(p, h.house) : h.place, h.house);
}

/**
 * The houses a file of the material is of (Input.houses), each with its key — the id and key of its row of GET /houses
 * (bridge feature material.houses); a house record taken back or a municipality's record left out, each once.
 */
export function houseRefs(tree: Tree, ids: readonly string[] | undefined, index: () => HouseIndex): { id: string; key: string }[] {
  const out: { id: string; key: string }[] = [];
  for (const id of new Set(ids ?? [])) {
    const h = tree.get<House>(id);
    if (!h || h.type !== "house" || h.retracted || h.town) continue;
    out.push({ id: h.id, key: keyOfHouse(tree, h, index()) });
  }
  return out;
}

// ── the rows: the research's houses and the tree's ──────────────────────────────────────────────────────────────

export const HOUSE_STATES = ["none", "queued", "running", "done", "waiting", "held"] as const;
export type HouseState = (typeof HOUSE_STATES)[number];

/** One house as a list shows it. */
export interface HouseRow {
  /** The research's record (A…), where there is one. */
  id?: string;
  key: string;
  /** Its other keys, each taken for it (TreeHouse.keys; a record's old key and those of the houses it holds). */
  keys?: string[];
  /**
   * The houses of the tree's facts a record holds by its old key alone, each by its key (RecordHouse.joined): their
   * facts are of another place than its own — kept with it, told by strom house show.
   */
  joined?: string[];
  place: { key: string; id?: string; name: string };
  house: string;
  name?: string;
  record?: House;
  tree?: TreeHouse;
  persons: number;
  years?: { from: number; to: number };
  state: HouseState;
  /** The day its last task was done. */
  at?: string;
  task?: string;
  work?: HouseWork;
  question?: { id: string; text: string };
  materials: string[];
  /** Its story and its look in short (spec 145 T12, feature house.storyState): GET /houses, strom house list --json. */
  story?: HouseStoryState;
  look?: HouseLookState;
  /** Its task by hand to set where it stands, alive (spec 145 T31 Z3): T…. */
  locateTask?: string;
  /** How many open hypotheses of its family it has (spec 145 T34, summary.family). */
  family?: number;
  /** A task of its history (or a takeover of one) is done, whatever its last task was of (spec 208, feature house.researched). */
  researched?: true;
}

/** The state of a house's task of its story or its look: as the house's own (HouseState), only while it is alive. */
export type HouseTaskState = Exclude<HouseState, "none" | "done">;

/** A house's story in a list (spec 145 T12): approved, a draft (alone or a new version beside the approved), none; its task alive. */
export interface HouseStoryState {
  status: "final" | "draft" | null;
  task?: { state: HouseTaskState };
}

/** A house's look in a list (spec 145 T12): written, not known (the research's or the person's word), none; its task alive. */
export interface HouseLookState {
  status: "known" | "unknown" | null;
  task?: { state: HouseTaskState };
  /** Its live task only takes its pictures in (spec 145 T14, feature house.takePicture): strom house picture. */
  picture?: true;
  /** Its live task looks for its picture (spec 145 T15, feature house.findPicture): strom house picture --find. */
  find?: true;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Where a house's tasks are: at work, waiting for the person, in the queue, put aside (parked, or held while the
 * houses are off), done; none.
 */
function stateOf(tasks: Task[], day: string, held: (t: Task) => boolean): Pick<HouseRow, "state" | "at" | "task" | "work" | "question"> {
  const live = tasks.filter((t) => !t.retracted && t.state !== "dropped");
  const by = (s: Task["state"]) => live.filter((t) => effectiveState(t, day) === s && (s === "doing" || s === "done" || !held(t))).sort((a, b) => idOrder(a.id, b.id));
  const pick = (t: Task | undefined, state: HouseState) => (t ? { state, task: t.id, ...(houseWork(t) ? { work: houseWork(t)! } : {}) } : undefined);
  const waiting = by("waiting")[0];
  const doneAll = by("done").sort((a, b) => (b.updated ?? "").localeCompare(a.updated ?? ""));
  const at = doneAll[0]?.updated?.slice(0, 10);
  const row =
    pick(by("doing")[0], "running") ??
    (waiting ? { ...pick(waiting, "waiting")!, question: { id: waiting.id, text: waiting.waitingOn ?? waiting.what } } : undefined) ??
    pick(by("open")[0], "queued") ??
    pick(live.filter(held).sort((a, b) => idOrder(a.id, b.id))[0], "held") ??
    pick(by("parked")[0], "held") ??
    pick(doneAll[0], "done") ?? { state: "none" as const };
  return { ...row, ...(at ? { at } : {}) };
}

/** The task of a house's story or look while it is alive, its state as the house's own (stateOf); none done or dropped. */
function taskState(tasks: Task[], day: string, held: (t: Task) => boolean): { task?: { state: HouseTaskState } } {
  const { state } = stateOf(tasks, day, held);
  return state === "none" || state === "done" ? {} : { task: { state } };
}

/** The material of each house (I… not retracted, not hidden). */
function materialsByHouse(tree: Tree): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const i of tree.list<Input>("input"))
    if (!i.retracted && !i.hidden) for (const h of i.houses ?? []) out.set(h, [...(out.get(h) ?? []), i.id]);
  return out;
}

/**
 * Every house of the research: its records (A…) and the houses of the tree's facts, one row each by its key, in the
 * order of their municipality and number. `town`: only the houses of one place record.
 */
export function houseRows(tree: Tree, opts: { town?: string; index?: HouseIndex; on?: boolean } = {}): HouseRow[] {
  const index = opts.index ?? houseIndex(tree);
  const day = today();
  const tasks = tree.list<Task>("task").filter(forHouse);
  const materials = materialsByHouse(tree);
  const held = houseHidden(tree, opts.on ?? new Settings(tree.env, {}).houses(tree.config), day);
  const rows = new Map<string, HouseRow>();
  const placeView = (town: string, p: Place | undefined) => ({ key: appPlaceKey(town), ...(p ? { id: p.id } : {}), name: p?.names[0]?.name ?? town });
  const taken = new Set<TreeHouse>();
  const yearsOf = (th: TreeHouse) => (th.years.length ? { years: { from: Math.min(...th.years), to: Math.max(...th.years) } } : {});
  for (const h of tree.list<House>("house")) {
    // a municipality's record is no house (its skeleton: townView)
    if (h.retracted || h.town) continue;
    const p = tree.get<Place>(h.place);
    const r = index.records.get(h.id);
    const key = r?.key ?? keyOfHouse(tree, h, index);
    // its own house of the facts and those it held by its old key: one house of the tree, as before
    const parts = [...(r?.own ? [r.own] : []), ...(r?.joined ?? [])];
    for (const th of parts) taken.add(th);
    const th: TreeHouse | undefined =
      parts.length > 1
        ? {
            ...parts[0]!,
            key,
            persons: new Set(parts.flatMap((x) => [...x.persons])),
            years: parts.flatMap((x) => x.years),
            events: parts.flatMap((x) => x.events),
            keys: [],
            old: new Set(parts.flatMap((x) => [...x.old])),
          }
        : parts[0];
    const keys = [...new Set([...parts.flatMap((x) => [x.key, ...x.keys]), ...(r ? [r.old] : [])])].filter((k) => k !== key);
    const town = th?.town ?? (p ? index.townOf(p, h.house) : h.place);
    rows.set(key, {
      id: h.id,
      key,
      ...(keys.length ? { keys } : {}),
      ...(r?.joined.length ? { joined: r.joined.map((x) => x.key) } : {}),
      place: placeView(town, p),
      house: h.house,
      ...(h.name ? { name: h.name } : {}),
      record: h,
      ...(th ? { tree: th } : {}),
      persons: th?.persons.size ?? 0,
      ...(th ? yearsOf(th) : {}),
      state: "none",
      materials: materials.get(h.id) ?? [],
    });
  }
  for (const [key, th] of index.houses) {
    if (taken.has(th)) continue;
    const row = rows.get(key);
    if (row) {
      // a record whose key the facts give by another way (its place record and none): the house of those facts
      const all: TreeHouse = row.tree
        ? { ...row.tree, persons: new Set([...row.tree.persons, ...th.persons]), years: [...row.tree.years, ...th.years], events: [...row.tree.events, ...th.events] }
        : th;
      const keys = [...new Set([...(row.keys ?? []), ...th.keys])].filter((k) => k !== key);
      Object.assign(row, { tree: all, persons: all.persons.size, ...yearsOf(all), ...(keys.length ? { keys } : {}) });
      continue;
    }
    rows.set(key, { key, ...(th.keys.length ? { keys: th.keys } : {}), place: placeView(th.town, th.place), house: th.house, tree: th, persons: th.persons.size, ...yearsOf(th), state: "none", materials: [] });
  }
  // the tasks of houses' stories, by house, in one pass of the queue (spec 145 T12: hundreds of houses)
  const storyTasks = new Map<string, Task[]>();
  // the tasks by hand to set where a house stands, alive (spec 145 T31 Z3)
  const handTasks = new Map<string, string>();
  for (const t of tree.list<Task>("task")) {
    const of = houseStoryOf(t);
    if (of) storyTasks.set(of, [...(storyTasks.get(of) ?? []), t]);
    const hand = locateHandOf(t);
    if (hand && !t.retracted && !["done", "dropped"].includes(t.state)) handTasks.set(hand, t.id);
  }
  const family = openFamilyCounts(tree);
  for (const row of rows.values()) {
    if (row.record && family.has(row.record.id)) row.family = family.get(row.record.id)!;
    const mine = tasks.filter((t) => housesOfTask(t).some((of) => of === row.id || of === row.key || !!row.keys?.includes(of)));
    Object.assign(row, stateOf(mine, day, held));
    if (mine.some((t) => !t.retracted && t.state === "done" && (houseWork(t) === "house" || houseWork(t) === "takeover"))) row.researched = true;
    const h = row.record;
    if (h && handTasks.has(h.id)) row.locateTask = handTasks.get(h.id)!;
    if (h) {
      row.story = { status: h.story ? (h.story.draft ? "draft" : h.story.status) : null, ...taskState(storyTasks.get(h.id) ?? [], day, () => false) };
      const known = h.look?.text ? "known" : (h.unknown ?? []).some((u) => u.about === "look") ? "unknown" : null;
      // a task finding where it stands (spec 145 T17) only for the search of its picture it is done for: its state then
      const finding = mine.some((t) => houseWork(t) === "look" && t.lookFind && !t.retracted && t.state !== "done" && t.state !== "dropped");
      const lookTasks = mine.filter((t) => houseWork(t) === "look" && (!t.lookLocate || finding));
      const lookTask = taskState(lookTasks, day, held);
      // its task alive only takes its pictures in (spec 145 T14)
      const picture = !!lookTask.task && lookTasks.some((t) => t.lookDo === "picture" && !t.retracted && t.state !== "done" && t.state !== "dropped");
      // its task alive looks for its picture (spec 145 T15)
      const find = !!lookTask.task && lookTasks.some((t) => t.lookFind && !t.retracted && t.state !== "done" && t.state !== "dropped");
      row.look = { status: known, ...lookTask, ...(picture ? { picture: true as const } : {}), ...(find ? { find: true as const } : {}) };
    }
  }
  const town = opts.town;
  return [...rows.values()]
    .filter((r) => !town || r.place.id === town)
    .sort((a, b) => a.place.name.localeCompare(b.place.name) || compareHouses(a.house, b.house));
}

// ── finding a house as typed ────────────────────────────────────────────────────────────────────────────────────

/** A house typed as its record (A3, A0003), its key ("lhota|16"), or its municipality and number ("L12 16", "Lhota 16"). */
export function findHouse(tree: Tree, ref: string, rows: HouseRow[] = houseRows(tree)): HouseRow {
  const r = ref.normalize("NFC").trim();
  if (/^[Aa]\d+$/u.test(r)) {
    const id = normId(r, "house");
    const row = rows.find((x) => x.id === id);
    if (!row) throw new UsageError(`no house ${id}`, { code: "house.unknown", hint: "strom house list" });
    return row;
  }
  if (r.includes("|")) {
    const [town, house] = [r.slice(0, r.indexOf("|")), r.slice(r.indexOf("|") + 1)];
    const key = `${appPlaceKey(town)}|${appHouseKey(house)}`;
    const row = rows.find((x) => x.key === key);
    if (row) return row;
    // another key of a house: an older strom's (the first part of its place), another form of its municipality
    const also = rows.filter((x) => x.keys?.includes(key));
    if (also.length === 1) return also[0]!;
    if (also.length > 1)
      throw new UsageError(`"${r}" is more houses: ${also.map((x) => x.id ?? x.key).join(", ")}`, {
        code: "house.ambiguous",
        hint: `name one: ${also.map((x) => `strom house show ${x.id ?? `"${x.key}"`}`).join(" | ")}`,
      });
    throw new UsageError(`no house of the key "${r}"`, { code: "house.unknown", hint: "strom house list" });
  }
  const words = r.split(/\s+/u);
  if (words.length < 2) throw new UsageError(`"${r}" is no house: give A…, its key (town|number) or its municipality and number`, { code: "house.body", hint: "strom house list" });
  // the municipality is the first words, the number the rest: the longest municipality that is one wins
  for (let cut = words.length - 1; cut >= 1; cut--) {
    const town = words.slice(0, cut).join(" ");
    const house = words.slice(cut).join(" ");
    const hk = appHouseKey(house);
    const placeId = /^[Ll]\d+$/u.test(town) ? normId(town, "place") : undefined;
    const ft = foldText(town);
    const found = rows.filter((x) => {
      if (appHouseKey(x.house) !== hk && x.key.split("|")[1] !== hk) return false;
      if (placeId) return x.place.id === placeId;
      if (x.place.key === appPlaceKey(town)) return true;
      if (x.keys?.includes(`${appPlaceKey(town)}|${hk}`)) return true;
      const p = x.place.id ? tree.get<Place>(x.place.id) : undefined;
      return !!p?.names.some((n) => foldText(n.name) === ft);
    });
    if (found.length === 1) return found[0]!;
    if (found.length > 1)
      throw new UsageError(`"${r}" is more houses: ${found.map((x) => x.id ?? x.key).join(", ")}`, {
        code: "house.ambiguous",
        hint: `name one: ${found.map((x) => `strom house show ${x.id ?? `"${x.key}"`}`).join(" | ")}`,
      });
  }
  throw new UsageError(`no house "${r}"`, { code: "house.unknown", hint: "strom house list" });
}

/** A municipality as typed: a place record (L…) or the one place record of that name. */
export function findTown(tree: Tree, ref: string): Place {
  const r = ref.normalize("NFC").trim();
  if (/^[Ll]\d+$/u.test(r)) {
    const p = tree.get<Place>(normId(r, "place"));
    if (!p || p.retracted) throw new UsageError(`no place ${r}`, { code: "house.unknown", hint: "strom place list" });
    return p;
  }
  const ft = foldText(r);
  const found = tree.list<Place>("place").filter((p) => !p.retracted && p.names.some((n) => foldText(n.name) === ft));
  if (found.length === 1) return found[0]!;
  if (found.length > 1) throw new AmbiguousError(r, found.map((p) => ({ id: p.id, label: p.names.map((n) => n.name).join(" / ") })));
  throw new UsageError(`no place "${r}"`, { code: "house.town", hint: `strom place list — or strom place add "${r}"` });
}

// ── writing ─────────────────────────────────────────────────────────────────────────────────────────────────────

export const EMPTY = (): Pick<House, "numbers" | "timeline" | "holders" | "residents" | "maps" | "passed" | "manual" | "unknown" | "archiveOnly"> => ({
  numbers: [],
  timeline: [],
  holders: [],
  residents: [],
  maps: [],
  passed: [],
  manual: [],
  unknown: [],
  archiveOnly: [],
});

/** Make a house record (strom house add <town> <number>): by the person, it is listed although nobody lived there. */
export function addHouse(tree: Tree, place: Place, house: string, opts: { name?: string; nameBy?: House["nameBy"]; byUser?: boolean } = {}): House {
  const number = house.normalize("NFC").trim();
  if (!number) throw new UsageError("a house needs its number", { code: "house.body" });
  return tree.withTreeLock(() => {
    const index = houseIndex(tree);
    const key = houseRowKey(index.townOf(place, number), number);
    const hk = appHouseKey(number);
    const had = tree
      .list<House>("house")
      .find((h) => !h.retracted && !h.town && (keyOfHouse(tree, h, index) === key || (h.place === place.id && appHouseKey(h.house) === hk)));
    if (had) throw new UsageError(`the house is ${had.id} already`, { code: "house.exists", hint: `strom house show ${had.id}` });
    return create<House>(
      tree,
      "house",
      {
        place: place.id,
        house: number,
        ...(opts.name ? { name: opts.name.normalize("NFC").trim(), nameBy: opts.nameBy ?? "user" } : {}),
        ...EMPTY(),
        ...(opts.byUser ? { byUser: true as const } : {}),
      },
      (id) => `+${id} house ${number} at ${place.id}`,
    );
  });
}

/** The record of a house row: the one it has, or one made for a house of the tree (its municipality a place record). */
export function recordOf(tree: Tree, row: HouseRow): House {
  if (row.record) return tree.get<House>(row.record.id) ?? row.record;
  const place = row.tree?.place;
  if (!place)
    throw new UsageError(`the municipality of the house "${row.key}" is no place record yet`, {
      code: "house.town",
      hint: `strom place add "${row.place.name}" (or strom places identify), then again`,
    });
  return tree.withTreeLock(() => {
    const index = houseIndex(tree);
    return (
      tree.list<House>("house").find((h) => !h.retracted && !h.town && keyOfHouse(tree, h, index) === row.key) ??
      create<House>(tree, "house", { place: place.id, house: row.house, ...EMPTY() }, (id) => `+${id} house ${row.house} at ${place.id}`)
    );
  });
}

/** The record of a municipality's skeleton (town), if there is one. */
export function townRecord(tree: Tree, place: string): House | undefined {
  return tree.list<House>("house").find((h) => !h.retracted && h.town && h.place === place);
}

/** The record of a municipality's skeleton: the one it has, or one made now (no number). */
export function townRecordOf(tree: Tree, place: Place): House {
  return tree.withTreeLock(
    () => townRecord(tree, place.id) ?? create<House>(tree, "house", { place: place.id, house: "", town: true, ...EMPTY() }, (id) => `+${id} municipality ${place.id} (its houses' skeleton)`),
  );
}

/** A municipality's skeleton as a house shows it, and as strom house show --town gives it. */
export function townView(tree: Tree, place: Place, rec: House | undefined = townRecord(tree, place.id)): Record<string, unknown> {
  const tasks = tree.list<Task>("task").filter((t) => townOfTask(t) === place.id && !t.retracted && t.state !== "dropped");
  const live = tasks.find((t) => t.state !== "done");
  return {
    ...(rec ? { id: rec.id } : {}),
    place: { id: place.id, name: place.names[0]?.name ?? place.id },
    ...(rec?.text ? { text: rec.text } : {}),
    passed: rec?.passed ?? [],
    manual: manualLeft(tree, rec),
    archiveOnly: rec?.archiveOnly ?? [],
    maps: rec?.maps ?? [],
    unknown: rec?.unknown ?? [],
    pictures: rec?.pictures ?? [],
    fieldNames: rec?.fieldNames ?? [],
    streets: rec?.streets ?? [],
    ...(rec?.done ? { done: rec.done } : {}),
    ...(live ? { task: live.id, state: live.state } : {}),
  };
}

/**
 * A street of a municipality's skeleton in one line, in no language of its own (spec 145 T17): "Lhotecká → Dlouhá (1946);
 * the renumbering", its text after.
 */
export function streetText(s: Pick<HouseStreet, "name" | "was" | "from" | "renumbered" | "text">): string {
  return [`${s.was ? `${s.was} → ` : ""}${s.name}${s.from ? ` (${s.from})` : ""}`, s.renumbered, s.text].filter(Boolean).join("; ");
}

/** The lists of a house that hold items, and the letter of their IDs. */
export const HOUSE_ITEM_LETTERS = {
  numbers: "n",
  timeline: "e",
  holders: "h",
  residents: "r",
  maps: "m",
  passed: "p",
  manual: "o",
  unknown: "u",
  archiveOnly: "a",
  // a municipality's (spec 145): its pictures and its field names
  pictures: "i",
  fieldNames: "f",
  // its streets: renamings and renumberings (spec 145 T17)
  streets: "s",
} as const;
export type HouseList = keyof typeof HOUSE_ITEM_LETTERS;

/** The next free ID of an item of a list in a house ("e4"). */
export function nextItemId(h: House, list: HouseList): string {
  const letter = HOUSE_ITEM_LETTERS[list];
  let max = 0;
  for (const item of (h[list] ?? []) as { id: string }[]) {
    const m = new RegExp(`^${letter}(\\d+)$`, "u").exec(item.id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${letter}${max + 1}`;
}

type ItemOf<L extends HouseList> = NonNullable<House[L]>[number];

/** Add an item to a list of a house: its ID given, who wrote it, when — or in the place of one of the research's own (replaces). */
export function addHouseItem<L extends HouseList>(tree: Tree, houseId: string, list: L, item: Omit<ItemOf<L>, "id" | "at" | "origin"> & { origin?: HouseOrigin }, what: string, replaces?: string): { house: House; id: string } {
  if (replaces) return replaceHouseItem(tree, houseId, list, replaces, item, what);
  return tree.withTreeLock(() => {
    const cur = tree.get<House>(houseId);
    // its ID among the operation's targets (the diary says which item a session wrote, spec 145 T11)
    const id = cur ? nextItemId(cur, list) : "";
    const house = update<House>(
      tree,
      houseId,
      "house",
      (h) => {
        const full = { id, origin: item.origin ?? "research", at: now().slice(0, 10), ...stripEmpty(item) };
        ((h[list] ??= [] as never) as unknown[]).push(full);
        return h;
      },
      { op: "house.item", summary: `${houseId} +${what}`, ...(id ? { targets: [id] } : {}) },
    );
    return { house, id };
  });
}

type Linkable = Partial<Pick<HouseHolder, "name" | "person" | "link" | "unlinked">>;

/**
 * An item written anew keeps the user's word on who it is (spec 145 T36): the person they linked, those they said it is
 * not; a link of strom's own stays with the same name unless the new item says the person itself.
 */
function keepLink(old: Linkable, item: Linkable): Linkable {
  const out = { ...item };
  if (old.unlinked) {
    out.unlinked = old.unlinked;
    if (out.person && old.unlinked.persons.includes(out.person)) delete out.person;
  }
  const kept = old.link?.by === "user" || (old.link && !out.person && foldText(old.name ?? "") === foldText(out.name ?? ""));
  if (kept && old.person) {
    out.person = old.person;
    out.link = old.link!;
  }
  return out;
}

/**
 * The item of a list to be written anew: one of the research's own. The person's item, one of a research taken in, a
 * number the person confirmed or said is another house are never replaced — refused with what to do instead.
 */
export function replaceable(tree: Pick<Tree, "get">, houseId: string, list: HouseList, replaces: string): HouseItem {
  const old = ((tree.get<House>(houseId)?.[list] ?? []) as (HouseItem & { confirmed?: string; notSame?: string })[]).find((x) => x.id === replaces);
  if (!old) throw new UsageError(`no ${replaces} in the ${list} of ${houseId}`, { code: "house.body", hint: `strom house show ${houseId}` });
  if (old.origin !== "research" || old.confirmed || old.notSame)
    throw new UsageError(`${houseId} ${replaces} is ${old.origin === "user" || old.confirmed || old.notSame ? "the person's word" : "of a research taken in"}: it stays`, {
      code: "house.confirmed",
      hint: `write what the source says as an item of its own (without --replaces)`,
    });
  return old;
}

/**
 * Write an item in the place of one of the research's own (spec 145 T7: what a source's reading says in the place of a
 * claim taken over unread): its ID stays, the rest is the new item's (which may be replaced: replaceable).
 */
export function replaceHouseItem<L extends HouseList>(tree: Tree, houseId: string, list: L, replaces: string, item: Omit<ItemOf<L>, "id" | "at" | "origin"> & { origin?: HouseOrigin }, what: string): { house: House; id: string } {
  const old = replaceable(tree, houseId, list, replaces);
  const house = update<House>(
    tree,
    houseId,
    "house",
    (x) => {
      const items = (x[list] ?? []) as unknown[];
      const i = items.findIndex((y) => (y as HouseItem).id === replaces);
      items[i] = keepLink(old as Linkable, { id: replaces, origin: item.origin ?? "research", at: now().slice(0, 10), ...stripEmpty(item) } as unknown as Linkable);
      return x;
    },
    { op: "house.item", summary: `${houseId} ${replaces} ${what} anew`, targets: [replaces] },
  );
  return { house, id: replaces };
}

/**
 * The research's own word that nothing more of a house's look is found automatically (written by its look check none,
 * spec 145 T1): gone once the check holds no more — another check, or a task of its look raised by material given
 * after (N5). The person's word, a question to them, the research's other words of its look stay. Known in whatever
 * language it was written in (the research's language changed since, 1201).
 */
export function noMoreLook(h: House, lang: string): HouseUnknown | undefined {
  if (h.lookCheck?.next !== "none") return undefined;
  const why = h.lookCheck.text;
  const said = new Set([lang, ...catalogLangs()].map((l) => phrase(l, "house.look.unknown", { why }).normalize("NFC").slice(0, 1000)));
  return (h.unknown ?? []).find((u) => u.about === "look" && u.origin === "research" && !u.question && said.has(u.text.normalize("NFC")));
}

/** Drop the research's "no more of its look automatically" from a house being changed (noMoreLook). */
export function dropNoMoreLook(x: House, lang: string): void {
  const own = noMoreLook(x, lang);
  if (own) x.unknown = x.unknown.filter((u) => u !== own);
}

/** Change what is one of a house (its name, its point, its look). */
export function setHouse(tree: Tree, houseId: string, change: (h: House) => void, what: string): House {
  let was = "";
  const out = update<House>(
    tree,
    houseId,
    "house",
    (h) => {
      was = JSON.stringify(h.location ?? null);
      change(h);
      return h;
    },
    { op: "house.set", summary: `${houseId} ${what}` },
  );
  // its point good enough now (the person's, the research's sure enough): its task by hand done (spec 145 T31 Z3)
  if (JSON.stringify(out.location ?? null) !== was) closeLocateHand(tree, out);
  return out;
}

/** The origin of a task by hand to set where a house stands (spec 145 T31 Z3): manual:locate:<A…>, no task of a house's research. */
export const LOCATE_HAND_PREFIX = "manual:locate:";
export const locateHandOf = (t: Pick<Task, "origin">): string | undefined =>
  typeof t.origin === "string" && t.origin.startsWith(LOCATE_HAND_PREFIX) ? t.origin.slice(LOCATE_HAND_PREFIX.length) : undefined;

/**
 * A house's own point good enough (as core/housefind.ts houseLocated without a point asked): the person's (put or
 * confirmed), or the research's of high or medium certainty — never a guess.
 */
export function ownPointOk(h: House): boolean {
  const l = h.location;
  return !!l && Number.isFinite(l.lat) && Number.isFinite(l.lon) && (l.origin === "user" || !!l.confirmed || l.certainty === "high" || l.certainty === "medium");
}

/** Where a house stands looked for and not found (strom house add location --none), its own point not good enough since. */
export function locateNotFound(h: House | undefined): boolean {
  return !!h && !h.retracted && !h.town && h.locationSearch?.found === false && !ownPointOk(h);
}

/**
 * The tasks by hand to set where a house stands done, once it stands somewhere good enough (the person's point from the
 * Strom app or the terminal, a sync, the research's sure one): what they ask for is there. Inside the lock.
 */
export function closeLocateHand(tree: Tree, h: House): string[] {
  if (tree.dryRun || !ownPointOk(h)) return [];
  const done: string[] = [];
  for (const t of tree.list<Task>("task")) {
    if (t.retracted || locateHandOf(t) !== h.id || ["done", "dropped"].includes(t.state)) continue;
    update<Task>(tree, t.id, "task", (x) => ({ ...x, state: "done" as const, result: phrase(tree.lang, "house.locate.hand.done").slice(0, 1000) }), {
      op: "task.done",
      summary: `${t.id} done: ${h.id} stands somewhere good enough now (${h.location?.origin === "user" || h.location?.confirmed ? "the person's point" : "the research's point"})`,
    });
    done.push(t.id);
  }
  return done;
}

function stripEmpty<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length))) as T;
}

/** A house's sources from what was typed: S… (with a page), an address. */
export function houseSources(tree: Tree, opts: { source?: string; page?: string; url?: string }): HouseSource[] | undefined {
  const out: HouseSource[] = [];
  if (opts.source) {
    const id = normId(opts.source, "source");
    if (!tree.get(id)) throw new UsageError(`no source ${id}`, { code: "house.body", hint: "strom source list" });
    out.push({ source: id, ...(opts.page ? { page: opts.page } : {}) });
  } else if (opts.page) throw new UsageError("--page goes with --source", { code: "house.body" });
  if (opts.url) {
    if (!/^https?:\/\//iu.test(opts.url)) throw new UsageError(`"${opts.url}" is no web address`, { code: "house.body" });
    out.push({ url: opts.url });
  }
  return out.length ? out : undefined;
}

/** What the person confirms of a house (strom house confirm, POST /houses/confirm): never an agent. */
export const HOUSE_CONFIRMS = ["renumber", "location", "notSame"] as const;
export type HouseConfirm = (typeof HOUSE_CONFIRMS)[number];

/**
 * The person's word on a house: a renumbering the research proposed holds (renumber <n…>), the house's point is right
 * or where it is (location [lat lon]), the number proposed is not the same house (notSame <n…>: never sent again).
 * The caller makes sure it is the person's (a terminal, the app).
 */
export function confirmHouse(tree: Tree, houseId: string, what: HouseConfirm, opts: { id?: string; lat?: number; lon?: number } = {}): House {
  const day = now().slice(0, 10);
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId);
    if (!h || h.retracted) throw new UsageError(`no house ${houseId}`, { code: "house.unknown", hint: "strom house list" });
    if (what === "location") {
      const both = opts.lat !== undefined && opts.lon !== undefined;
      if ((opts.lat === undefined) !== (opts.lon === undefined)) throw new UsageError("a point needs both lat and lon", { code: "house.body" });
      if (both && (!Number.isFinite(opts.lat) || !Number.isFinite(opts.lon) || Math.abs(opts.lat!) > 90 || Math.abs(opts.lon!) > 180))
        throw new UsageError("lat must be within ±90 and lon within ±180", { code: "house.body" });
      if (!both && !h.location) throw new UsageError(`${houseId} has no point to confirm: give lat and lon`, { code: "house.body" });
      return setHouse(
        tree,
        houseId,
        (x) => {
          x.location = both
            ? { lat: opts.lat!, lon: opts.lon!, how: x.location?.how ?? "other", certainty: "high", origin: "user", confirmed: day, ...(x.location?.sources ? { sources: x.location.sources } : {}) }
            : { ...x.location!, certainty: "high", confirmed: day };
        },
        both ? `point ${opts.lat} ${opts.lon} by the person` : "point confirmed",
      );
    }
    if (!opts.id) throw new UsageError(`${what} needs the number's item (n…)`, { code: "house.body", hint: `strom house show ${houseId}` });
    const n = h.numbers.find((x) => x.id === opts.id);
    if (!n) throw new UsageError(`${houseId} has no number ${opts.id}`, { code: "house.body", hint: `strom house show ${houseId}` });
    if (what === "renumber" && n.notSame) throw new UsageError(`${opts.id} was said to be another house`, { code: "house.body" });
    return setHouse(
      tree,
      houseId,
      (x) => {
        const it = x.numbers.find((y) => y.id === opts.id)!;
        if (what === "renumber") {
          it.confirmed = day;
          delete it.notSame;
        } else {
          it.notSame = day;
          delete it.confirmed;
        }
      },
      `${opts.id} ${what === "renumber" ? "renumbering confirmed" : "another house"}`,
    );
  });
}

// ── what a house is, to show ────────────────────────────────────────────────────────────────────────────────────

const sourcesOut = (s: HouseSource[] | undefined) => s?.map((x) => (x.source && !x.page && !x.url ? x.source : x));

/** The material of a house as the app lists it: a research of the person's own taken in, a file, a memory. */
export interface HouseMaterial {
  id: string;
  kind: "own-research" | "file" | "memory";
  title: string;
  at: string;
  file?: string;
}

/** A house whole (strom house show, GET /houses/<key>): spec 030 §2.4 as §4.2 says it. */
export function houseView(tree: Tree, row: HouseRow, opts: PictureKinds = {}): Record<string, unknown> {
  const h = row.record ? (tree.get<House>(row.record.id) ?? row.record) : undefined;
  const kinds = opts.pictureKinds !== false;
  // an app before the kinds of pictures (spec 145 T15 V12): a picture for private use not at all, its material neither
  const privateFiles = new Set(kinds ? [] : (h?.look?.images ?? []).filter((i) => i.private && i.file).map((i) => i.file!));
  const materials: HouseMaterial[] = row.materials
    .filter((id) => !privateFiles.has(id))
    .map((id) => tree.get<Input>(id))
    .filter((i): i is Input => !!i)
    .map((i) => ({
      id: i.id,
      kind: i.ownResearch ? "own-research" : i.file ? "file" : "memory",
      title: i.title ?? i.name,
      at: i.created.slice(0, 10),
      ...(i.file ? { file: i.file } : {}),
      // its content (spec 145 T15 V6): the app finds the file it has by it
      ...(i.file && i.sha ? { sha: i.sha } : {}),
      ...(i.file && i.mime ? { mime: i.mime } : {}),
    }));
  const look = h?.look ? lookOut(h.look, kinds) : undefined;
  const items = <T extends { sources?: HouseSource[] }>(list: T[] | undefined) => (list ?? []).map((x) => (x.sources ? { ...x, sources: sourcesOut(x.sources) } : x));
  // a holder or a resident off the tree with a hypothesis of its family (spec 145 T34, feature house.family): beside it
  const hypos = h ? familyByItem(tree, h.id) : new Map();
  // off the tree: the people of the tree it may be, for the user to pick from (spec 145 T36, feature house.residentSame)
  const index = h && !actsAsArchive(tree) && itemsOfHouse(h).some((x) => !x.person) ? peopleIndex(tree) : undefined;
  const people = (list: (HouseHolder | HouseResident)[] | undefined, kind: "holders" | "residents") =>
    items(list).map(({ unlinked, ...x }) => {
      if (x.person) return x;
      const candidates = index ? personCandidates(index, row, { ...x, ...(unlinked ? { unlinked } : {}), list: kind } as PersonItem) : [];
      return candidates.length ? { ...x, candidates } : x;
    }).map((x) => {
      const f = !x.person ? hypos.get(x.id) : undefined;
      return f ? { ...x, family: { ...familyOut(tree, f), sources: sourcesOut(f.house!.sources ?? []) } } : x;
    });
  const out: Record<string, unknown> = {
    ...(h ? { id: h.id } : {}),
    key: row.key,
    ...(row.keys?.length ? { keys: row.keys } : {}),
    ...(row.joined?.length ? { joined: row.joined } : {}),
    place: row.place,
    house: row.house,
    ...(row.name ? { name: row.name } : {}),
    ...(h?.nameBy && h.name ? { nameBy: h.nameBy } : {}),
    state: row.state,
    ...(row.at ? { at: row.at } : {}),
    ...(row.task ? { task: row.task } : {}),
    ...workOut(row.work),
    ...(row.researched ? { researched: true } : {}),
    ...(row.question ? { question: row.question } : {}),
    persons: row.tree ? [...row.tree.persons].sort(idOrder) : [],
    ...(row.years ? { years: row.years } : {}),
    numbers: items(h?.numbers.filter((n) => !n.notSame)),
    ...(h?.location ? { location: { ...h.location, confirmed: h.location.confirmed ?? null, ...(h.location.sources ? { sources: sourcesOut(h.location.sources) } : {}) } } : {}),
    timeline: items(h?.timeline),
    holders: people(h?.holders, "holders"),
    residents: people(h?.residents, "residents"),
    ...(look ? { look } : {}),
    ...(h?.lookCheck ? { lookCheck: h.lookCheck } : {}),
    ...(h?.maps.length ? { maps: h.maps } : {}),
    passed: h?.passed ?? [],
    manual: manualLeft(tree, h),
    unknown: (h?.unknown ?? []).map(({ years: _years, reads: _reads, ...u }) => {
      const reread = rereadOut(tree, h!, u.id);
      return { ...u, question: u.question ?? null, ...(reread ? { reread } : {}) };
    }),
    archiveOnly: h?.archiveOnly ?? [],
    materials,
    ...(h?.sensitive?.length ? { sensitive: h.sensitive } : {}),
    // as its row in the list (spec 145 T14: summary.picture, lookImage)
    summary: houseSummary({ ...row, ...(h ? { record: h } : {}) }, opts),
  };
  // its story (spec 145 T4): the text, approved or a draft, a new version beside it, its task — the app shows it, keeps
  // the living out of what it shares (house-privacy) by its people
  const story = h ? houseStoryView(tree, h) : undefined;
  if (story) out.story = story;
  // what its research went through in time (spec 145 T35, feature house.window): from, to, past|future more or none, its
  // task extending it — only a house whose history was researched
  const win = h ? houseWindowView(tree, row) : undefined;
  if (win) out.window = win;
  // the records of the same house the person joined in the app (its _HOUSE _SAME, core/housesync.ts)
  const same = (h?.same ?? []).map((id) => tree.get<House>(id)).filter((x): x is House => !!x && !x.retracted);
  if (same.length) {
    const index = houseIndex(tree);
    out.same = same.map((x) => ({ id: x.id, key: keyOfHouse(tree, x, index) }));
  }
  // the houses the person said are not this one (the app's _NOTSAME, spec 170), and the person's marks of its outputs
  const apart = (h?.notSameAs ?? []).map((id) => tree.get<House>(id)).filter((x): x is House => !!x && !x.retracted);
  if (apart.length) {
    const index = houseIndex(tree);
    out.notSame = apart.map((x) => ({ id: x.id, key: keyOfHouse(tree, x, index) }));
  }
  if (h?.hideLocation) out.hideLocation = true;
  if (h?.reveal?.length) out.reveal = h.reveal;
  // the skeleton of its municipality (spec 030 part 2): what the house's research stands on
  const town = row.place.id ? townRecord(tree, row.place.id) : undefined;
  if (town)
    out.town = {
      id: town.id,
      ...(town.text ? { text: town.text } : {}),
      passed: town.passed,
      manual: manualLeft(tree, town),
      archiveOnly: town.archiveOnly,
      maps: town.maps,
      ...(town.pictures?.length ? { pictures: town.pictures } : {}),
      ...(town.fieldNames?.length ? { fieldNames: town.fieldNames } : {}),
    };
  return out;
}

/** Whether the reader knows the kinds of pictures (spec 145 T15: kind photo|map, private): the app from its gate, strom itself always. */
export interface PictureKinds {
  pictureKinds?: boolean;
}

/** A house's look as it goes out: an app before the kinds of pictures gets none for private use (spec 145 T15 V12). */
function lookOut(look: NonNullable<House["look"]>, kinds: boolean): NonNullable<House["look"]> {
  if (kinds || !look.images?.some((i) => i.private)) return look;
  return { ...look, images: look.images.filter((i) => !i.private) };
}

type HousePictureOut = { file: string; sha: string; at: string; kind?: "photo" | "map"; private?: true };

/**
 * The picture of the house itself the research took into its materials (spec 145 T14): one of its look's images with
 * house true and a file. Since T15 (V5) the first of each kind in this order: a photo under a free licence, a photo for
 * private use, a view from the map — with its kind and private. An app before the kinds (pictureKinds false): only a
 * photo not for private use, as T14 gave it (a view from the map is no picture of it there).
 */
export function housePicture(h: House | undefined, opts: PictureKinds = {}): HousePictureOut | undefined {
  const taken = (h?.look?.images ?? []).filter((x) => x.house === true && !!x.file);
  const kinds = opts.pictureKinds !== false;
  const i = kinds
    ? (taken.find((x) => x.kind !== "map" && !x.private) ?? taken.find((x) => x.kind !== "map") ?? taken.find((x) => x.kind === "map"))
    : taken.find((x) => x.kind !== "map" && !x.private);
  if (!i?.file) return undefined;
  return { file: i.file, sha: i.sha ?? "", at: i.at ?? "", ...(kinds ? { kind: i.kind === "map" ? ("map" as const) : ("photo" as const), ...(i.private ? { private: true as const } : {}) } : {}) };
}

/**
 * A house's summary for a list: how many of each; `located` — the research put the house on the map (its location, the
 * person's confirmed one too), `look` — its look is known (only that: the text is the house's, GET /houses/<ref>), spec
 * 145 T9, features house.located and house.lookKnown; `picture` — the picture of the house itself taken into the
 * research's materials (spec 145 T14, feature house.picture: the first image of its look with house true and a file),
 * none when there is no such; `lookImage` — that there is one (feature house.lookImage, the app's A17; since T14 for
 * every app: a link or an overview alone no more); `locationOk` — that point is good enough (ownPointOk: the person's, a
 * confirmed one, the research's of high or medium certainty; feature house.locationOk): false with located true = only
 * the municipality or a guess, where the house stands is still to be set.
 */
export function houseSummary(
  row: HouseRow,
  opts: PictureKinds = {},
): {
  events: number;
  holders: number;
  residents: number;
  unknown: number;
  materials: number;
  passed: number;
  located: boolean;
  locationOk: boolean;
  look: boolean;
  lookImage: boolean;
  picture?: HousePictureOut;
  pictureSearch?: { at: string; found: boolean; text?: string };
  locate?: "notFound";
  locateTask?: string;
  locateSteps?: string;
  family: number;
} {
  const h = row.record;
  const picture = housePicture(h, opts);
  // the last search for its picture (spec 145 T15): when, found, the agent's word why none
  const ps = h?.pictureSearch;
  return {
    events: h?.timeline.length ?? 0,
    holders: h?.holders.length ?? 0,
    residents: h?.residents.length ?? 0,
    unknown: h?.unknown.length ?? 0,
    materials: row.materials.length,
    passed: h?.passed.length ?? 0,
    located: !!h?.location,
    locationOk: !!h && ownPointOk(h),
    look: !!h?.look?.text,
    lookImage: !!picture,
    ...(picture ? { picture } : {}),
    ...(ps ? { pictureSearch: { at: ps.at, found: ps.found, ...(ps.text ? { text: ps.text } : {}) } } : {}),
    // where it stands looked for and not found, its own point not good enough since (spec 145 T31 Z3, feature
    // house.locate.notFound): its task by hand alive, the research's steps by hand
    ...(locateNotFound(h)
      ? { locate: "notFound" as const, ...(row.locateTask ? { locateTask: row.locateTask } : {}), ...(h!.locationSearch?.steps ? { locateSteps: h!.locationSearch.steps } : {}) }
      : {}),
    // its open hypotheses of its family (spec 145 T34, feature house.family): always a number
    family: row.family ?? 0,
  };
}

/**
 * The work of a house's task as the Strom app reads it: takeover, house or town — a house's look (spec 145 T1) is the
 * house's work with look true, so an app that knows the three values loses nothing. A row's look (and a detail's, where
 * the house has one) is the state of its look and takes that true away: lookTask says the same under a key of its own
 * (spec 208, feature house.lookTask) — of the task the row names alone, never that the house's history was not gone
 * through: that is said by researched (HouseRow).
 */
function workOut(work: HouseWork | undefined): Record<string, unknown> {
  if (!work) return {};
  return work === "look" ? { work: "house", look: true, lookTask: true } : { work };
}

/** A house as a list gives it (strom house list --json, GET <token>/houses): spec 030 §4.2. */
export function listRow(row: HouseRow, opts: PictureKinds = {}): Record<string, unknown> {
  return {
    ...(row.id ? { id: row.id } : {}),
    key: row.key,
    ...(row.keys?.length ? { keys: row.keys } : {}),
    place: row.place,
    house: row.house,
    ...(row.name ? { name: row.name } : {}),
    ...(row.record?.numbers.length ? { numbers: row.record.numbers.filter((n) => !n.notSame).map((n) => ({ number: n.number, ...(n.from ? { from: n.from } : {}), ...(n.to ? { to: n.to } : {}), certainty: n.certainty })) } : {}),
    persons: row.persons,
    ...(row.years ? { years: row.years } : {}),
    state: row.state,
    ...(row.at ? { at: row.at } : {}),
    ...(row.task ? { task: row.task } : {}),
    ...workOut(row.work),
    ...(row.researched ? { researched: true } : {}),
    ...(row.question ? { question: row.question } : {}),
    summary: houseSummary(row, opts),
    // spec 145 T12 (feature house.storyState): a house of the tree's facts alone has no record, so none of either
    story: row.story ?? { status: null },
    look: row.look ?? { status: null },
  };
}

// ── what the bridge tells the Strom app (spec 030 §4.2) ─────────────────────────────────────────────────────────

/** The houses of the research the app lists: a record, a task or a material — a house only of the tree's facts not. */
export const researchHouses = (rows: HouseRow[]): HouseRow[] => rows.filter((r) => r.id || r.task || r.materials.length);

/**
 * The fingerprint of the houses (/status houses.rev, GET /houses): every house record, every task of a house and every
 * material of one, as they are now — any change of them changes it.
 */
export function housesRev(tree: Tree, rows: HouseRow[] = houseRows(tree)): string {
  const hash = crypto.createHash("sha256");
  for (const r of researchHouses(rows)) hash.update(`${r.key}\u0000${r.id ?? ""}\u0000${r.state}\u0000${r.task ?? ""}\u0000${r.at ?? ""}\u0000${r.question?.text ?? ""}\u0000${r.record?.updated ?? ""}\u0000${r.materials.join(",")}\n`);
  // the tasks of houses and the stories of houses (GET /houses/<ref> story.task, spec 145 T4), the tasks by hand to set
  // where a house stands (summary.locateTask, spec 145 T31 Z3)
  for (const t of tree.list<Task>("task").filter((x) => forHouse(x) || x.origin?.startsWith(HOUSE_STORY_PREFIX) || !!locateHandOf(x) || forFamilyCheck(x) || forReread(x) || regionOfTask(x) !== undefined).sort((a, b) => idOrder(a.id, b.id))) hash.update(`${t.id}\u0000${t.updated}\u0000${t.state}\n`);
  // the hypotheses of the houses' families (spec 145 T34): a detail's family, a row's summary.family
  for (const x of houseHypotheses(tree).sort((a, b) => idOrder(a.id, b.id))) hash.update(`${x.id}\u0000${x.updated}\u0000${x.state}\n`);
  for (const i of tree.list<Input>("input")) if (i.houses?.length) hash.update(`${i.id}\u0000${i.updated}\n`);
  // the skeletons of the municipalities (GET /houses/<key> town): a house's answer changes with its municipality's
  for (const h of tree.list<House>("house")) if (h.town) hash.update(`town\u0000${h.id}\u0000${h.updated}\u0000${h.retracted ? 1 : 0}\n`);
  return hash.digest("hex").slice(0, 16);
}

/**
 * /status houses (feature house), its part of the houses alone: how many houses in each state — held the tasks of houses
 * the setting off keeps aside (housesHeldCount, as census held) — and the fingerprint; on as the setting says (`on`,
 * never in an archive). The research's own (auto, estimate, layers): core/houseauto.ts housesBridgeStatus.
 */
export function housesStatus(tree: Tree, archive: boolean, on = false, rows: HouseRow[] = houseRows(tree)): { on: boolean; rev: string; counts: Record<Exclude<HouseState, "none">, number> } {
  const counts = { done: 0, running: 0, queued: 0, waiting: 0, held: 0 };
  // an archive: nothing researched, nothing counted (its tasks put aside say nothing of a research)
  if (archive) return { on: false, rev: housesRev(tree, rows), counts };
  for (const r of rows) if (r.state !== "none" && r.state !== "held") counts[r.state]++;
  counts.held = housesHeldCount(tree, on);
  return { on, rev: housesRev(tree, rows), counts };
}

/** A house as an archive shows it: nobody researches there — no state of a research, no task, no question. */
export function archiveRow(row: HouseRow): HouseRow {
  const { at: _at, task: _task, work: _work, question: _question, locateTask: _locateTask, researched: _researched, story, look, ...rest } = row;
  // what is written stays (its story, its look); no task, nobody researches there
  return { ...rest, state: "none", ...(story ? { story: { status: story.status } } : {}), ...(look ? { look: { status: look.status } } : {}) };
}

/** A house as the app names it in a path (GET /houses/<key|A…>): its key as the list gives it, else as typed. */
export function houseByRef(tree: Tree, ref: string, rows: HouseRow[] = houseRows(tree)): HouseRow {
  const r = ref.normalize("NFC").trim();
  return rows.find((x) => x.key === r || x.id === r) ?? findHouse(tree, r, rows);
}

/** The key of the house a task is of (a queue's row: house), else undefined (a municipality's task, no house). */
export function houseKeyOfTask(tree: Tree, t: Pick<Task, "origin">, index: () => HouseIndex): string | undefined {
  const of = houseOfTask(t);
  if (!of) return undefined;
  if (!/^A\d+$/u.test(of)) {
    // a key (an older strom's too): the house's key now
    const all = index();
    if (all.houses.has(of)) return of;
    const also = [...all.houses.values()].filter((x) => x.keys.includes(of));
    return also.length === 1 ? also[0]!.key : of;
  }
  const h = tree.get<House>(of);
  return h ? keyOfHouse(tree, h, index()) : undefined;
}

/** The codes an agent may give an item: for help and checks. */
export const HOUSE_CODES = {
  certainty: HOUSE_CERTAINTIES,
  numberCertainty: HOUSE_NUMBER_CERTAINTIES,
  kind: HOUSE_EVENT_KINDS,
  how: HOUSE_HOLDER_HOWS,
  role: HOUSE_RESIDENT_ROLES,
  locationHow: HOUSE_LOCATION_HOWS,
  mapKind: HOUSE_MAP_KINDS,
} as const;

/**
 * Whether a licence as written allows free use (spec 145 T1: pictures only from free sources): public domain in any of
 * its usual words, CC0, CC BY, CC BY-SA, the GFDL, the Free Art License, an open government licence, "no known copyright
 * restrictions" — never one that forbids commercial use or changes (NC, ND), never "all rights reserved", never a word
 * not known as free.
 */
export function freeLicence(written: string): boolean {
  const f = ` ${foldText(written.normalize("NFC")).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
  if (NOT_FREE.some((re) => re.test(f))) return false;
  return FREE.some((re) => re.test(f));
}
const NOT_FREE = [
  / (nc|nd|noncommercial|non commercial|noderivs|noderivatives|no derivatives|no derivs) /u,
  / (all rights reserved|alle rechte vorbehalten|vsechna prava vyhrazena|wszelkie prawa zastrzezone|tous droits reserves|todos los derechos reservados|tutti i diritti riservati) /u,
];
const FREE = [
  / (cc0|cc 0|cc zero|cc by|cc by sa|ccby|ccbysa|cc pdm) /u,
  / creative commons (attribution|by|zero|cc0|public domain) /u,
  / creativecommons org (licenses by|publicdomain) /u,
  / (public domain|publicdomain|pd|pdm|no known copyright) /u,
  / (volne dilo|gemeinfrei|domena publiczna|domaine public|dominio publico|pubblico dominio|publiek domein|vrij van rechten|kozkincs) /u,
  / (gfdl|gnu free documentation) /u,
  / (free art license|licence art libre|lal) /u,
  / (ogl|open government licen[cs]e|licence ouverte|dl de by|dl de zero) /u,
];
