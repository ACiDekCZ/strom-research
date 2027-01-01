// The history of the tree's houses by itself (spec 030 part 2): with the research's setting `houses` on, the houses where
// the family lived long enough over a hundred years ago get their tasks — a municipality's skeleton once (its lordship,
// parish, cadastral area, where its land registers are: house:town:<L…>), then its houses, neighbouring houses of one
// family together (house:<A…>, the others in the task's `houses`) — a few open at once, behind the family research.
// A house the person asks for (strom house request, the Strom app's link house&do=search) comes on top whatever the
// setting says. Off: the tasks raised by themselves are held (core/houses.ts houseHeld), nothing written.

import { raiseRegions, regionLacks, regionsBridge, regionsSettled, regionTaskDone, settleHandedRegions } from "./houseregions.ts";
import { joinSameRegions } from "./regionsources.ts";
import { houseStoryFacts, houseStoryOf, raiseHouseStories } from "./housestory.ts";
import { UsageError } from "./errors.ts";
import type { House, HouseManual, HouseScope, Input, Person, Place, Search, Session, Task } from "./model.ts";
import {
  dropNoMoreLook,
  findHouse,
  forHouse,
  houseIndex,
  houseLookOrigin,
  houseOrigin,
  houseRows,
  housesOfTask,
  housesStatus,
  houseWork,
  regionOfTask,
  locateHandOf,
  locateNotFound,
  LOCATE_HAND_PREFIX,
  recordOf,
  setHouse,
  streetText,
  townOfTask,
  townOrigin,
  townRecord,
  townRecordOf,
  type HouseRow,
  type HouseState,
} from "./houses.ts";
import { locateAgain, streetLines } from "./housestreet.ts";
import { compareHouses } from "./streets.ts";
import { kinship } from "./kin.ts";
import { webRequestsOf } from "./metrics.ts";
import { lateSources, scopeChecklist, sourceChecklist } from "./housesources.ts";
import { sessionsShort } from "./sessionshort.ts";
import { houseSourceStates, planScope, scopeSources, type HouseScopeAsk, type HouseScopePlan, type HouseSourceState } from "./housescope.ts";
import { layersFor } from "./maplayers.ts";
import { portraitsStatus } from "./houseportraits.ts";
import { familiesAsChild } from "./people.ts";
import { create, update } from "./records.ts";
import { ownTurn } from "./queue.ts";
import { Settings } from "./config.ts";
import { actsAsArchive } from "./state.ts";
import { phrase } from "./phrases.ts";
import { foldText } from "./text.ts";
import { onHost, permissionQuestions } from "./archivewait.ts";
import { questionHosts } from "./terms.ts";
import { now, type Tree } from "./tree.ts";
import { unreadClaimLine, unreadWebClaims } from "./houseunread.ts";
import { houseLocated } from "./housefind.ts";
import { manualLeft, openedSince } from "./housemanual.ts";
import { forReread, REREAD_MINUTES, unknownLine } from "./housereread.ts";
import { FAMILY_CHECK_MINUTES, familyCheckTask, forFamilyCheck, writeFamilyFinds } from "./housefamily.ts";
import { linkSure } from "./housepeople.ts";
import { extendWay, historyDoneOf, houseWindowOf, liveHistoryOf, recordWindows, type ExtendDir } from "./housewindow.ts";
import { idOrder } from "./idorder.ts";
import { isSmall } from "./smalltree.ts";

/** How many groups of houses raised by themselves are open at once (their municipalities' tasks besides). */
export const HOUSE_AUTO_OPEN = 3;
/** How many houses one task takes at most: its own and neighbouring ones of the same family in the same municipality. */
export const HOUSE_GROUP_MAX = 3;
/** A house's oldest fact older than this many years (K6.2: a place lived in more than a hundred years ago). */
export const HOUSE_AGE = 100;
/** The family there this many years at least (the span of its facts), or two generations. */
export const HOUSE_SPAN = 30;
/** What a house and a municipality's skeleton take before this research measured them (minutes). */
export const HOUSE_MINUTES = 30;
export const TOWN_MINUTES = 20;
/** Sessions measured before a price is said: never guessed. */
export const HOUSE_MEASURED_MIN = 3;
/** The level of the tasks of houses: adding to what the tree knows. */
export const HOUSE_LEVEL = "enrich" as const;

export const LIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);

/** A house the research of houses takes by itself. */
export interface AutoHouse {
  key: string;
  /** Its record, where it has one. */
  id?: string;
  /** Its municipality (L…). */
  town: string;
  persons: string[];
  /** The direct ancestors of the tree among them. */
  ancestors: string[];
  from: number;
  to: number;
  state: HouseState;
  row: HouseRow;
}

const thisYear = () => new Date().getFullYear();

/**
 * Whether a house is one the research takes by itself (spec 030 part 2): (a) a direct ancestor of the tree has a fact
 * in it, (b) the family lived there two generations (a parent and a child of the tree both have facts in it) or
 * HOUSE_SPAN years (its facts' span), (c) its oldest fact is older than HOUSE_AGE years, (d) its municipality is a place
 * record.
 */
function qualifies(tree: Tree, row: HouseRow, kin: Map<string, number>, year: number): AutoHouse | undefined {
  const th = row.tree;
  if (!th || !row.place.id) return undefined;
  const persons = [...th.persons].sort(idOrder);
  const ancestors = persons.filter((p) => kin.get(p) === 0);
  if (!ancestors.length || !th.years.length) return undefined;
  const from = Math.min(...th.years);
  const to = Math.max(...th.years);
  if (!(from < year - HOUSE_AGE)) return undefined;
  const twoGenerations = persons.some((p) => familiesAsChild(tree, p).some((f) => f.partners.some((q) => th.persons.has(q))));
  if (!twoGenerations && to - from < HOUSE_SPAN) return undefined;
  return { key: row.key, ...(row.id ? { id: row.id } : {}), town: row.place.id, persons, ancestors, from, to, state: row.state, row };
}

/**
 * The houses the research of houses takes by itself and their municipalities (D: /status.houses.auto), every one of
 * them whatever is open now (no HOUSE_AUTO_OPEN): the most ancestors first, then the oldest.
 */
export function houseAuto(tree: Tree, rows: HouseRow[] = houseRows(tree)): { houses: AutoHouse[]; towns: string[] } {
  const kin = kinship(tree);
  const year = thisYear();
  const houses = rows
    .map((r) => qualifies(tree, r, kin, year))
    .filter((x): x is AutoHouse => !!x)
    .sort((a, b) => b.ancestors.length - a.ancestors.length || a.from - b.from || a.key.localeCompare(b.key));
  return { houses, towns: [...new Set(houses.map((h) => h.town))] };
}

/** What one session of a kind took here, measured (minutes and its price), the middle of them. */
export function measured(tree: Tree, pick: (t: Task) => boolean): { minutes: number; usd: number } | undefined {
  const tasks = new Map(tree.list<Task>("task").map((t) => [t.id, t]));
  const done = sessionsShort(tree)
    .filter((s) => s.state !== "open" && s.ended && !s.metrics?.costPartial && (s.metrics?.costUsd ?? 0) > 0 && !!s.task && tasks.has(s.task) && pick(tasks.get(s.task)!));
  if (done.length < HOUSE_MEASURED_MIN) return undefined;
  const mid = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor((xs.length - 1) / 2)]!;
  const minutes = mid(done.map((s) => Math.max(1, Math.round((Date.parse(s.ended!) - Date.parse(s.started)) / 60_000))));
  const usd = mid(done.map((s) => s.metrics!.costUsd! + (s.metrics!.readersUsd ?? 0)));
  return { minutes, usd: Math.round(usd * 100) / 100 };
}

/**
 * What the research of houses would take (before the person turns it on, asks for one): the houses not done and the
 * municipalities whose skeleton is not, each by what such sessions took here — fewer than HOUSE_MEASURED_MIN measured:
 * HOUSE_MINUTES and TOWN_MINUTES, no price (never guessed).
 */
export function houseEstimate(
  tree: Tree,
  auto: { houses: AutoHouse[]; towns: string[] } = houseAuto(tree),
): {
  houses: number;
  towns: number;
  minutes: number;
  usd?: number;
  measured: boolean;
  perHouse: { minutes: number; usd?: number };
  perTown: { minutes: number; usd?: number };
  perPicture: { minutes: number; usd?: number; measured: boolean };
  perFamilyCheck: { minutes: number; usd?: number; measured: boolean };
  perReread: { minutes: number; usd?: number; measured: boolean };
} {
  const houses = auto.houses.filter((h) => h.state !== "done").length;
  const towns = auto.towns.filter((id) => !townRecord(tree, id)?.done).length;
  const { measured: known, ...perHouse } = houseSession(tree);
  const house = known ? { usd: perHouse.usd! } : undefined;
  const town = measured(tree, (t) => houseWork(t) === "town");
  const perTown = town ? { minutes: town.minutes, usd: town.usd } : { minutes: TOWN_MINUTES };
  const minutes = towns * perTown.minutes + houses * perHouse.minutes;
  const usd = (houses === 0 || house) && (towns === 0 || town) && (houses || towns) ? Math.round(((house?.usd ?? 0) * houses + (town?.usd ?? 0) * towns) * 100) / 100 : undefined;
  // a search for a house's picture (spec 145 T15 V3): what such sessions took here, else PICTURE_MINUTES and no price
  const picture = measured(tree, (t) => !!t.lookFind);
  const perPicture = picture ? { minutes: picture.minutes, usd: picture.usd, measured: true } : { minutes: PICTURE_MINUTES, measured: false };
  // a check of a house's family (spec 145 T34): what such sessions took here, else FAMILY_CHECK_MINUTES and no price
  const family = measured(tree, forFamilyCheck);
  const perFamilyCheck = family ? { minutes: family.minutes, usd: family.usd, measured: true } : { minutes: FAMILY_CHECK_MINUTES, measured: false };
  // a contradiction read again (spec 208): likewise, else REREAD_MINUTES
  const reread = measured(tree, forReread);
  const perReread = reread ? { minutes: reread.minutes, usd: reread.usd, measured: true } : { minutes: REREAD_MINUTES, measured: false };
  return { houses, towns, minutes, ...(usd !== undefined ? { usd } : {}), measured: !!house, perHouse, perTown, perPicture, perFamilyCheck, perReread };
}

/**
 * /status houses (spec 030 §2.2, feature house; part 2: house.auto): on — the setting as it holds for this research (the
 * tree's own value both ways); counts by state, held the tasks the setting off keeps aside; auto — the houses and
 * municipalities the research would take by itself (before the person turns it on) and estimate — what they and one
 * house take, both only once the tree's facts give a house; layers — the map layers whose box holds a municipality of
 * a house (none: left out); regions — the regions the houses lie in and their lists of sources (core/houseregions.ts
 * regionsBridge, feature house.regions). An archive (a research waiting for its agent too): on false, zeros, nothing more.
 */
export function housesBridgeStatus(tree: Tree, settings: Settings, archive: boolean = actsAsArchive(tree)): Record<string, unknown> {
  const on = !archive && settings.houses(tree.config);
  const rows = houseRows(tree, { on });
  // the pictures the person chose by hand, for their other devices (spec 145 T38): an archive's too
  const portraits = portraitsStatus(tree, rows);
  const base = { ...housesStatus(tree, archive, on, rows), ...(portraits ? { portraits } : {}) };
  if (archive) return base;
  // the look of the houses (spec 145 T1): a task of its look after a house's research, the person's switch (houses.look)
  // pictures of a house for private use (spec 145 T15 V7): the person's switch (houses.privatePictures)
  const out: Record<string, unknown> = { ...base, look: settings.housesLook(tree.config), privatePictures: settings.privatePictures(tree.config) };
  if (rows.some((r) => r.tree?.persons.size)) {
    const auto = houseAuto(tree, rows);
    out.auto = { houses: auto.houses.length, towns: auto.towns.length };
    out.estimate = houseEstimate(tree, auto);
  }
  const layers = layersFor(tree, rows);
  if (layers) out.layers = layers;
  // the regions of the houses and their lists of sources (spec 209 K5.1), the houses on or off
  out.regions = regionsBridge(tree, rows);
  return out;
}

/** A municipality's skeleton done or begun (its record done, or a task of it alive). */
export function townBegun(tree: Tree, place: string): boolean {
  if (tree.list<House>("house").some((h) => !h.retracted && h.town && h.place === place && !!h.done)) return true;
  return tree.list<Task>("task").some((t) => t.origin === townOrigin(place) && LIVE.has(t.state));
}

/** What one session of a house takes: as such sessions took here, else HOUSE_MINUTES and no price. */
export function houseSession(tree: Tree): { minutes: number; usd?: number; measured: boolean } {
  const m = measured(tree, (t) => houseWork(t) === "house");
  return m ? { ...m, measured: true } : { minutes: HOUSE_MINUTES, measured: false };
}

/**
 * What houses asked for take (strom house request, the link house&do=search): each house by what such sessions took
 * here, its municipality's skeleton besides when it is neither done nor begun; the price of a house only once measured.
 * share: how much of a whole session its scope takes (core/housescope.ts scopeShare).
 */
export function houseAskEstimate(tree: Tree, place: string, houses: number, share = 1): { minutes: number; usd?: number; measured: boolean } {
  const est = houseEstimate(tree);
  const whole = est.perHouse.minutes * houses;
  const minutes = (share === 1 ? whole : Math.round(whole * share)) + (townBegun(tree, place) ? 0 : est.perTown.minutes);
  return { minutes, ...(est.perHouse.usd !== undefined ? { usd: share === 1 ? est.perHouse.usd : Math.round(est.perHouse.usd * share * 100) / 100 } : {}), measured: est.measured };
}

/** The surnames of people, folded (the neighbouring houses of one family share one). */
export function surnames(tree: Tree, persons: string[]): Set<string> {
  const out = new Set<string>();
  for (const id of persons) for (const n of tree.get<Person>(id)?.names ?? []) if (n.surname?.trim()) out.add(foldText(n.surname));
  return out;
}

/** The last time the person asked for any of these houses (or this municipality) — "" never. */
function lastAsked(tasks: Task[], of: (t: Task) => boolean): string {
  return tasks.filter(of).reduce((m, t) => (t.asked && t.asked > m ? t.asked : m), "");
}

/** A task of these dropped since the person last asked: the answer, never raised again by itself. */
function answered(tasks: Task[], of: (t: Task) => boolean): boolean {
  const since = lastAsked(tasks, of);
  return tasks.some((t) => of(t) && t.state === "dropped" && t.updated >= since);
}

const ofHouse = (row: { id?: string; key: string }) => (t: Task) => housesOfTask(t).some((h) => h === row.id || h === row.key);
const ofTown = (place: string) => (t: Task) => townOfTask(t) === place;

const placeName = (p: Place) => p.names[0]?.name ?? p.id;

/** A municipality's skeleton task, made. */
function createTownTask(tree: Tree, place: Place, asked?: string): Task {
  const lang = tree.lang;
  const town = placeName(place);
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject: [place.id],
      state: "open",
      what: phrase(lang, "house.town.what", { town }).slice(0, 200),
      where: [phrase(lang, "house.town.where", { town })],
      why: phrase(lang, "house.town.why").slice(0, 1000),
      doneWhen: phrase(lang, "house.town.done", { place: place.id }).slice(0, 500),
      origin: townOrigin(place.id),
      ...(asked ? { asked } : {}),
    },
    (id) => `+${id} task "skeleton of the municipality ${place.id}" (houses)`,
  );
}

/** Why a task of a house's history is there, what of its sources it goes through said first (spec 210 K5.2). */
/** What of its sources a house's task goes through, in the research language. */
export const scopeSaid = (lang: string, scope: HouseScope): string =>
  [phrase(lang, `house.scope.${scope.kind}`, { n: String(scope.sources?.length ?? 0) }), ...(scope.people ? [] : [phrase(lang, "house.scope.only")])].join(" ");
const whyOf = (lang: string, scope?: HouseScope): string =>
  [
    ...(scope ? [scopeSaid(lang, scope)] : []),
    phrase(lang, "house.research.why"),
  ].join(" ").slice(0, 1000);

/** What a house's task says of its houses, the first the task's own. */
function taskOfHouses(tree: Tree, records: House[], place: Place): Pick<Task, "subject" | "what" | "doneWhen"> {
  const lang = tree.lang;
  const town = placeName(place);
  const [first, ...more] = records;
  const label = (h: House) => `${town} ${h.house}${h.name ? ` (${h.name})` : ""}`;
  const what = more.length ? phrase(lang, "house.research.what.more", { house: label(first!), more: more.map((h) => h.house).join(", ") }) : phrase(lang, "house.research.what", { house: label(first!) });
  return { subject: records.map((h) => h.id), what: what.slice(0, 200), doneWhen: phrase(lang, "house.research.done", { id: records.map((h) => h.id).join(", ") }).slice(0, 500) };
}

/** A house's task (with its neighbouring houses), made. */
function createHouseTask(tree: Tree, records: House[], place: Place, asked?: string, scope?: HouseScope): Task {
  const [first, ...more] = records;
  const { subject, what, doneWhen } = taskOfHouses(tree, records, place);
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject,
      state: "open",
      what,
      where: [phrase(tree.lang, "house.research.where", { town: placeName(place) })],
      why: whyOf(tree.lang, scope),
      doneWhen,
      origin: houseOrigin(first!.id),
      ...(scope ? { scope } : {}),
      ...(more.length ? { houses: more.map((h) => h.id) } : {}),
      ...(asked ? { asked } : {}),
    },
    (id) => `+${id} task "history of the house ${first!.id}${more.length ? ` with ${more.map((h) => h.id).join(", ")}` : ""}" (houses)`,
  );
}

/**
 * A task of more houses, some of them asked for with a scope of their own (spec 210 K5.4): the others stay as they were
 * asked for. The task keeps its own house and whoever goes with it; those apart get a task of theirs. Given back: the
 * task of the houses asked for now, undefined where it is yet to be made.
 */
function splitHouses(tree: Tree, t: Task, asked: House[], place: Place): Task | undefined {
  const all = housesOfTask(t).map((r) => tree.get<House>(r)).filter((h): h is House => !!h);
  const now = all.filter((h) => asked.some((a) => a.id === h.id));
  const rest = all.filter((h) => !now.includes(h));
  if (!rest.length || !now.length) return t;
  const ours = now.includes(all[0]!);
  const [stay, go] = ours ? [now, rest] : [rest, now];
  const left = update<Task>(
    tree,
    t.id,
    "task",
    (x) => {
      const { houses: _, ...one } = x;
      return { ...one, ...taskOfHouses(tree, stay, place), ...(stay.length > 1 ? { houses: stay.slice(1).map((h) => h.id) } : {}) };
    },
    { op: "task.houses", summary: `${t.id} without ${go.map((h) => h.id).join(", ")}: a task of ${go.length > 1 ? "their" : "its"} own` },
  );
  if (!ours) return undefined;
  createHouseTask(tree, rest, place, t.asked, t.scope);
  return left;
}

/** A task of a house's history that only extends its window (spec 145 T35): one house, the way asked. */
function createExtendTask(tree: Tree, h: House, place: Place, dir: ExtendDir, win: { from: number; to: number }, asked: string): Task {
  const lang = tree.lang;
  const house = `${placeName(place)} ${h.house}${h.name ? ` (${h.name})` : ""}`;
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject: [h.id],
      state: "open",
      what: phrase(lang, `house.extend.what.${dir}`, { house }).slice(0, 200),
      where: [phrase(lang, "house.research.where", { town: placeName(place) })],
      why: phrase(lang, `house.extend.why.${dir}`, { from: String(win.from), to: String(win.to) }).slice(0, 1000),
      doneWhen: phrase(lang, "house.research.done", { id: h.id }).slice(0, 500),
      origin: houseOrigin(h.id),
      extend: dir,
      asked,
    },
    (id) => `+${id} task "history of the house ${h.id} extended: ${dir}" (houses)`,
  );
}

/**
 * Whether a house's window can be extended as asked, nothing written (spec 145 T35): the way it goes (both narrowed to
 * the one still open), its live task of history given back (alive: a researched house's), or why not — house.unknown
 * (nobody of the tree lived there), house.town (its municipality no place record), house.unresearched (its history not
 * researched yet, whatever is queued for it), house.window.none (nothing further that way).
 */
export function extendCheck(tree: Tree, row: HouseRow, dir: ExtendDir): { dir: ExtendDir; live?: Task } | { reasonCode: string; why: string } {
  const ref = row.id ?? row.key;
  if (!row.tree?.persons.size) return { reasonCode: "house.unknown", why: `nobody of the tree lived in the house ${ref} — only such a house is researched` };
  if (!row.place.id) return { reasonCode: "house.town", why: `the municipality of the house "${row.key}" is no place record` };
  const win = historyDoneOf(tree, row) ? houseWindowOf(tree, row) : undefined;
  if (!win) return { reasonCode: "house.unresearched", why: `the history of the house ${ref} is not researched yet — its research first (strom house request ${ref})` };
  const live = liveHistoryOf(tree, row);
  if (live) return { dir: live.extend ?? dir, live };
  const way = extendWay(win, dir);
  if (!way) return { reasonCode: "house.window.none", why: `nothing further of the house ${ref} that way (${win.from}–${win.to}, ${dir})` };
  return { dir: way };
}

/**
 * The person asks for a house's window to be extended (strom house extend, the Strom app's POST /houses/extend): its
 * task of history that goes one holder further (extend), on top of the queue unless `top` is false; its live task of
 * history given back (made false), moved there. Refused as extendCheck says. Inside the lock.
 */
export function askHouseExtend(tree: Tree, ref: string, dir: ExtendDir, opts: { top?: boolean; at?: string; rows?: HouseRow[] } = {}): { task: string; house: string; dir: ExtendDir; made: boolean } {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const rows = opts.rows ?? houseRows(tree, { on: true });
    const row = findHouse(tree, ref, rows);
    const check = extendCheck(tree, row, dir);
    if ("reasonCode" in check) throw new UsageError(check.why, { code: check.reasonCode, hint: check.reasonCode === "house.window.none" ? `strom house show ${row.id ?? row.key}` : "strom house list" });
    const at = opts.at ?? new Date().toISOString();
    const top = opts.top !== false;
    if (check.live) return { task: toTop(tree, check.live, at, [], top).id, house: row.id ?? row.key, dir: check.dir, made: false };
    const h = tree.get<House>(row.id!)!;
    const win = houseWindowOf(tree, row)!;
    let task = createExtendTask(tree, h, tree.get<Place>(h.place)!, check.dir, win, at);
    if (top) task = toTop(tree, task, at);
    return { task: task.id, house: h.id, dir: check.dir, made: true };
  });
}

/**
 * A house's look after its research (spec 145 T1), with its neighbouring houses: why it follows said in its task. One
 * that only takes the house's pictures in (spec 145 T14, picture): its own words, lookDo picture.
 */
function createLookTask(tree: Tree, records: House[], place: Place, why: string, asked?: string, next?: string, picture = false, find?: { point?: { lat: number; lon: number } }): Task {
  const lang = tree.lang;
  const town = placeName(place);
  const [first, ...more] = records;
  const label = `${town} ${first!.house}${first!.name ? ` (${first!.name})` : ""}${more.length ? `, ${more.map((h) => h.house).join(", ")}` : ""}`;
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject: records.map((h) => h.id),
      state: "open",
      what: phrase(lang, find ? "house.look.find.what" : picture ? "house.look.picture.what" : "house.look.what", { house: label }).slice(0, 200),
      where: [phrase(lang, "house.look.where", { house: label })],
      why: (find ? phrase(lang, "house.look.find.why") : picture ? phrase(lang, "house.look.picture.why") : phrase(lang, "house.look.why", { why })).slice(0, 1000),
      doneWhen: phrase(lang, find ? "house.look.find.done" : picture ? "house.look.picture.done" : "house.look.done", { id: records.map((h) => h.id).join(", ") }).slice(0, 500),
      origin: houseLookOrigin(first!.id),
      ...(picture ? { lookDo: "picture" as const } : {}),
      ...(find ? { lookFind: true as const, ...(find.point ? { lookPoint: find.point } : {}) } : {}),
      ...(more.length ? { houses: more.map((h) => h.id) } : {}),
      ...(asked ? { asked } : {}),
      // after a history of the house the person asked for next (spec 145 T11): "next" too, in its place — right after it
      ...(next ? { queueAt: { do: "next" as const, at: next } } : {}),
    },
    (id) => `+${id} task "${find ? "a picture" : picture ? "pictures" : "look"} of the house ${first!.id}${more.length ? ` with ${more.map((h) => h.id).join(", ")}` : ""}" (houses)`,
  );
}

/** At most so many houses in one task that finds where they stand (spec 145 T17): more of a municipality, one more task. */
export const LOCATE_MAX = 20;

/**
 * The turn of a task finding where houses stand: the person asked now (asked and next at that time), or the turn of
 * searches made by an older strom waiting for it (inheritedTurn) — never one of its own the person did not give.
 */
export type LocateTurn = { asked?: string; queueAt?: { do: "next" | "last"; at: string } };

/** How strong a turn is: next (the newest first) before none before last — lower comes first. */
function turnRank(own: "next" | "last" | undefined, at: string | undefined): [number, string] {
  return own === "next" ? [0, at ?? ""] : own === "last" ? [2, ""] : [1, ""];
}

const stronger = (a: [number, string], b: [number, string]): boolean => a[0] < b[0] || (a[0] === b[0] && a[0] === 0 && a[1] > b[1]);

/**
 * The turn searches for pictures hold (spec 145 T17, 1214 N1): the strongest of their own turns as they hold now (a
 * "next" only until a session on it ended) — next before none before last; all at the end: at the end. The person's
 * asking them, its time as it was: never now, never next by itself.
 */
export function inheritedTurn(tree: Tree, searches: Task[]): LocateTurn {
  const ended = tree.list<Session>("session");
  let best: { rank: [number, string]; queueAt?: LocateTurn["queueAt"] } | undefined;
  for (const s of searches) {
    const own = ownTurn(s, ended);
    const rank = turnRank(own, s.queueAt?.at);
    if (!best || stronger(rank, best.rank) || (rank[0] === 2 && best.rank[0] === 2 && s.queueAt!.at > best.queueAt!.at))
      best = { rank, ...(own && s.queueAt ? { queueAt: { do: own, at: s.queueAt.at } } : {}) };
  }
  const asked = searches.reduce((m, t) => (t.asked && t.asked > m ? t.asked : m), "");
  return { ...(asked ? { asked } : {}), ...(best?.queueAt ? { queueAt: best.queueAt } : {}) };
}

/**
 * A task that only finds where houses of one municipality stand (spec 145 T17, lookLocate): before the search for their
 * picture, which waits for it (houseChain). Cheap: their point with its source and certainty, or why none. Its turn: the
 * person's asking now, or the searches' it serves (older: made for searches of an older strom).
 */
function createLocateTask(tree: Tree, records: House[], place: Place, turn: LocateTurn, why: "picture" | "older" | "only"): Task {
  const lang = tree.lang;
  const town = placeName(place);
  const [first, ...more] = records;
  const label = `${town} ${records.map((h) => h.house).join(", ")}`;
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject: records.map((h) => h.id),
      state: "open",
      what: phrase(lang, "house.locate.what", { houses: label }).slice(0, 200),
      where: [phrase(lang, "house.locate.where", { town })],
      why: phrase(lang, why === "older" ? "house.locate.why.older" : why === "only" ? "house.locate.why.asked" : "house.locate.why").slice(0, 1000),
      doneWhen: locateDone(lang, records.map((h) => h.id)),
      origin: houseLookOrigin(first!.id),
      lookLocate: true,
      ...(more.length ? { houses: more.map((h) => h.id) } : {}),
      ...(turn.asked ? { asked: turn.asked } : {}),
      ...(turn.queueAt ? { queueAt: turn.queueAt } : {}),
    },
    (id) => `+${id} task "where the house ${first!.id}${more.length ? ` with ${more.map((h) => h.id).join(", ")}` : ""} stands" (houses)`,
  );
}

/** What a task finding where houses stand is done with: the command for each house apart (1214 N2), never one for all. */
const locateDone = (lang: string, ids: string[]): string => (ids.length > 1 ? phrase(lang, "house.locate.done.each", { ids: ids.join(", ") }) : phrase(lang, "house.locate.done", { id: ids[0] ?? "" })).slice(0, 500);

/**
 * Tasks that find where houses stand (spec 145 T17), one a municipality for the houses asked of it: the houses a live
 * one has already are left; the others join a live one of their municipality not at work yet (up to LOCATE_MAX), else
 * a new one. Asked by the person ({at}): all asked next at `at` (before the searches for their pictures; `only`: where
 * they stand asked for itself, the ⋯ of a municipality in the Strom app — no search waits for it, its why says so). For searches
 * an older strom made ({searches}, strom run): each takes the turn of the searches of its houses (inheritedTurn) — never
 * ahead of the person's order more than the searches it serves; one alive joined is only raised to that turn. Inside
 * the lock.
 */
export function locateHouses(tree: Tree, houses: House[], how: { at: string; only?: boolean } | { searches: Task[] }): { task: string; houses: string[]; made: boolean }[] {
  const out: { task: string; houses: string[]; made: boolean }[] = [];
  const live = () => tree.list<Task>("task").filter((t) => !t.retracted && t.lookLocate && houseWork(t) === "look" && LIVE.has(t.state));
  const turnOf = (ids: string[]): LocateTurn => ("at" in how ? { asked: how.at, queueAt: { do: "next", at: how.at } } : inheritedTurn(tree, how.searches.filter((s) => housesOfTask(s).some((h) => ids.includes(h)))));
  const byTown = new Map<string, House[]>();
  for (const h of houses) byTown.set(h.place, [...(byTown.get(h.place) ?? []), h]);
  for (const [placeId, asked] of byTown) {
    // by their streets (spec 145 T17, 14 Dec): a street's houses together, in one task where they fit
    const hs = [...asked].sort((a, b) => compareHouses(a.house, b.house));
    const place = tree.get<Place>(placeId);
    if (!place) continue;
    const ofTown = live().filter((t) => housesOfTask(t).some((id) => tree.get<House>(id)?.place === placeId));
    const held = new Set(ofTown.flatMap((t) => housesOfTask(t)));
    let rest = hs.filter((h) => !held.has(h.id));
    for (const t of ofTown) {
      if (!rest.length || t.state !== "open") continue;
      const room = LOCATE_MAX - housesOfTask(t).length;
      if (room <= 0) continue;
      const add = rest.slice(0, room);
      rest = rest.slice(room);
      update<Task>(
        tree,
        t.id,
        "task",
        (x) => {
          const ids = [...new Set([...housesOfTask(x), ...add.map((h) => h.id)])];
          return { ...x, subject: [...new Set([...(x.subject ?? []), ...add.map((h) => h.id)])], houses: [...new Set([...(x.houses ?? []), ...add.map((h) => h.id)])], doneWhen: locateDone(tree.lang, ids) };
        },
        { op: "task.edit", summary: `${t.id}: where ${add.map((h) => h.id).join(", ")} stand as well` },
      );
      out.push({ task: t.id, houses: add.map((h) => h.id), made: false });
    }
    for (let i = 0; i < rest.length; i += LOCATE_MAX) {
      const group = rest.slice(i, i + LOCATE_MAX);
      out.push({ task: createLocateTask(tree, group, place, turnOf(group.map((h) => h.id)), !("at" in how) ? "older" : how.only ? "only" : "picture").id, houses: group.map((h) => h.id), made: true });
    }
    const serving = ofTown.filter((x) => hs.some((h) => housesOfTask(x).includes(h.id)) || out.some((o) => o.task === x.id));
    if ("at" in how) {
      // the ones alive asked next as well: before the searches waiting for them
      for (const t of serving)
        update<Task>(tree, t.id, "task", (x) => ({ ...x, ...(x.state === "parked" ? { state: "open" as const } : {}), queueAt: { do: "next" as const, at: how.at }, asked: how.at }), { op: "task.order", summary: `${t.id} asked by the person: next` });
      continue;
    }
    // for searches of an older strom: one alive only raised to their turn where its own is weaker (never parked woken)
    const ended = tree.list<Session>("session");
    for (const t of serving) {
      const turn = turnOf(housesOfTask(tree.get<Task>(t.id) ?? t));
      if (!turn.queueAt || !stronger(turnRank(turn.queueAt.do, turn.queueAt.at), turnRank(ownTurn(t, ended), t.queueAt?.at))) continue;
      update<Task>(tree, t.id, "task", (x) => ({ ...x, queueAt: turn.queueAt, ...(!x.asked && turn.asked ? { asked: turn.asked } : {}) }), { op: "task.order", summary: `${t.id} in the turn of the searches waiting for it` });
    }
  }
  return out;
}

/** The pictures of a house's look not taken in yet (spec 145 T14): an address, not an overview, no file. */
export function picturesToTake(h: House | undefined): { url: string; credit?: string; license?: string }[] {
  return (h?.look?.images ?? []).filter((i): i is typeof i & { url: string } => !!i.url && i.house !== false && !i.file).map((i) => ({ url: i.url, ...(i.credit ? { credit: i.credit } : {}), ...(i.license ? { license: i.license } : {}) }));
}

/**
 * The person asks for the pictures of a house to be taken in (strom house picture, the bridge's POST /houses/picture,
 * spec 145 T14): a task of its look that only takes them in, on top of the queue; one such alive is returned (made
 * false). Refused: a house without a picture's address to take (house.picture.none), one with its picture taken already
 * (house.picture.has). Inside the lock.
 */
export function askHousePicture(tree: Tree, ref: string): { task: string; house: string; made: boolean } {
  if (actsAsArchive(tree)) throw new UsageError("an archive writes nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const row = findHouse(tree, ref, houseRows(tree, { on: true }));
    const h = row.id ? tree.get<House>(row.id) : undefined;
    const place = h ? tree.get<Place>(h.place) : undefined;
    if (h && !h.town && h.look?.images?.some((i) => i.house === true && !!i.file))
      throw new UsageError(`the picture of the house ${h.id} is taken in already`, { code: "house.picture.has", hint: `strom house show ${h.id}` });
    if (!h || h.town || !place || !picturesToTake(h).length)
      throw new UsageError(`the house ${row.id ?? row.key} has no address of a picture of it to take in`, { code: "house.picture.none", hint: `its look first: strom house request ${row.id ?? `"${row.key}"`}` });
    const at = new Date().toISOString();
    const live = tree.list<Task>("task").find((t) => !t.retracted && t.lookDo === "picture" && houseWork(t) === "look" && housesOfTask(t).includes(h.id) && LIVE.has(t.state));
    const task = live ?? createLookTask(tree, [h], place, "", at, undefined, true);
    const moved = update<Task>(
      tree,
      task.id,
      "task",
      (x) => ({ ...x, ...(x.state === "parked" ? { state: "open" as const } : {}), queueAt: { do: "next" as const, at }, asked: at }),
      { op: "task.order", summary: `${task.id} asked by the person: next` },
    );
    return { task: moved.id, house: h.id, made: !live };
  });
}

/** A search for a house's picture before any is measured here (minutes; spec 145 T15 V3). */
export const PICTURE_MINUTES = 10;

/** At most so many houses in one ask for their pictures to be looked for (spec 145 T15 V2: over it refused whole). */
export const HOUSE_FIND_MAX = 100;

/** A taken picture of the house itself — a photo, a postcard, a drawing (a view from the map is none). */
export const housePhotoTaken = (h: House | undefined): boolean => !!h?.look?.images?.some((i) => i.house === true && !!i.file && i.kind !== "map");

/**
 * The person asks for a picture of houses to be looked for (strom house picture --find, the bridge's POST /houses/picture
 * {find: true}; spec 145 T15): one task of each house's look that only looks for its picture (lookFind) — strom asks the
 * open services (strom house candidates), the agent picks and takes one in, else a view from the map —, all of them on
 * top of the queue in the order asked. One such task alive: returned (made false), its point renewed where one is given.
 * Skipped, the others go on: a house with a picture of it taken in already (house.picture.has; a view from the map is
 * none), a municipality's record (house.town), a house strom cannot find (house.unknown). points: the person's point of
 * a house in the Strom app only — where its task looks, never written into the house. Inside the lock.
 */
export function askHousePictureFind(
  tree: Tree,
  refs: string[],
  points: Record<string, { lat: number; lon: number }> = {},
): { tasks: { house: string; task: string; made: boolean }[]; skipped: { house: string; reasonCode: string }[]; locate: { task: string; houses: string[]; made: boolean }[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive writes nothing", { code: "house.archive" });
  if (refs.length > HOUSE_FIND_MAX) throw new UsageError(`at most ${HOUSE_FIND_MAX} houses at once (${refs.length} asked)`, { code: "house.picture.many" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const base = Date.now();
    const tasks: { house: string; task: string; made: boolean }[] = [];
    const skipped: { house: string; reasonCode: string }[] = [];
    const unplaced: House[] = [];
    const seen = new Set<string>();
    for (const [i, ref] of refs.entries()) {
      let row: HouseRow;
      try {
        row = findHouse(tree, ref, rows);
      } catch {
        skipped.push({ house: ref, reasonCode: "house.unknown" });
        continue;
      }
      let h: House;
      try {
        h = recordOf(tree, row);
      } catch {
        skipped.push({ house: row.id ?? row.key, reasonCode: "house.town" });
        continue;
      }
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      const place = tree.get<Place>(h.place);
      if (h.town || !place) {
        skipped.push({ house: h.id, reasonCode: "house.town" });
        continue;
      }
      if (housePhotoTaken(h)) {
        skipped.push({ house: h.id, reasonCode: "house.picture.has" });
        continue;
      }
      const p = points[h.id] ?? points[ref] ?? (row.id ? undefined : points[row.key]);
      const point = p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 ? { lat: p.lat, lon: p.lon } : undefined;
      // the first asked goes first: the newest "next" leads the queue
      const at = new Date(base + (refs.length - i)).toISOString();
      const live = tree.list<Task>("task").find((t) => !t.retracted && t.lookFind && houseWork(t) === "look" && housesOfTask(t).includes(h.id) && LIVE.has(t.state));
      const task = live ?? createLookTask(tree, [h], place, "", at, undefined, false, { ...(point ? { point } : {}) });
      const moved = update<Task>(
        tree,
        task.id,
        "task",
        (x) => ({ ...x, ...(x.state === "parked" ? { state: "open" as const } : {}), ...(point ? { lookPoint: point } : {}), queueAt: { do: "next" as const, at }, asked: at }),
        { op: "task.order", summary: `${task.id} asked by the person: next` },
      );
      tasks.push({ house: h.id, task: moved.id, made: !live });
      // where it stands first (spec 145 T17): no point of its own good enough, none from the person, never looked for
      // (again where it was not found and something new is known since: a house of its street located, its street in the
      // skeleton, a map — nothing new: no task, its picture by its street and number only, no session)
      if (!houseLocated(tree, h, moved.lookPoint) && locateAgain(tree, h)) unplaced.push(h);
    }
    // one task a municipality, ahead of the searches (the newest "next" leads the queue)
    const locate = unplaced.length ? locateHouses(tree, unplaced, { at: new Date(base + refs.length + 1).toISOString() }) : [];
    return { tasks, skipped, locate };
  });
}

/**
 * What a search for a house's picture closed with (spec 145 T15, a task with lookFind done): House.pictureSearch — when,
 * whether a picture of it (a photo or a view from the map) was taken in by its sessions, the agent's word why none (its
 * look check written in them). Inside the lock.
 */
function recordPictureSearch(tree: Tree, t: Task): void {
  if (!t.lookFind) return;
  const since = tree.list<Session>("session").filter((s) => s.task === t.id && !s.from).map((s) => s.started).sort()[0] ?? t.created;
  for (const id of housesOfTask(t)) {
    const h = tree.get<House>(id);
    if (!h || h.retracted) continue;
    const found = !!h.look?.images?.some((i) => i.house === true && !!i.file && (i.at ?? "") >= since);
    const text = !found && h.lookCheck && h.lookCheck.at >= since ? h.lookCheck.text : undefined;
    setHouse(tree, id, (x) => {
      x.pictureSearch = { at: now(), found, ...(text ? { text: text.slice(0, 1000) } : {}), task: t.id };
    }, `${id}: its picture looked for (${found ? "found" : "none"})`);
  }
}

/** The origin of a task by hand of a house's street panorama (spec 145 T15): no task of a house's research (forHouse). */
export const PANORAMA_PREFIX = "manual:panorama:";
export const panoramaTask = (t: Task): boolean => typeof t.origin === "string" && t.origin.startsWith(PANORAMA_PREFIX);

/**
 * The address of a street panorama at a house (spec 145 T15): the official address of Google Maps' panorama at its point
 * (the person's in the Strom app, else the house's own); no point: a search of the map for its municipality and number.
 * Only opened by the person — never fetched, never by an agent.
 */
export function panoramaUrl(tree: Tree, h: House, point?: { lat: number; lon: number }): string {
  const p = point ?? (h.location && Number.isFinite(h.location.lat) && Number.isFinite(h.location.lon) ? h.location : undefined);
  if (p) return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
  const place = tree.get<Place>(h.place);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${place ? placeName(place) : ""} ${h.house}`.trim())}`;
}

/**
 * A snapshot of the street panorama at houses, by hand (strom house manual --panorama, the bridge's POST /houses/manual
 * {what: "panorama"}; spec 145 T15 V9): one waiting task a house — what waits for the person alone (wait.human: strom run
 * never takes it, no agent wakes it), the panorama's address to open; one alive is returned (made false). done: the
 * person inserted the snapshot — the houses' such tasks closed (closed: their IDs; none alive: none, never an error).
 * Skipped as with the search for a picture. Inside the lock.
 */
export function houseManualPanorama(
  tree: Tree,
  refs: string[],
  opts: { points?: Record<string, { lat: number; lon: number }>; done?: boolean } = {},
): { tasks: { house: string; task: string; made: boolean }[]; skipped: { house: string; reasonCode: string }[]; closed: string[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive writes nothing", { code: "house.archive" });
  if (refs.length > HOUSE_FIND_MAX) throw new UsageError(`at most ${HOUSE_FIND_MAX} houses at once (${refs.length} asked)`, { code: "house.picture.many" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const lang = tree.lang;
    const tasks: { house: string; task: string; made: boolean }[] = [];
    const skipped: { house: string; reasonCode: string }[] = [];
    const closed: string[] = [];
    const seen = new Set<string>();
    for (const ref of refs) {
      let row: HouseRow;
      try {
        row = findHouse(tree, ref, rows);
      } catch {
        skipped.push({ house: ref, reasonCode: "house.unknown" });
        continue;
      }
      const live = (id: string) => tree.list<Task>("task").filter((t) => !t.retracted && panoramaTask(t) && t.origin === `${PANORAMA_PREFIX}${id}` && LIVE.has(t.state));
      if (opts.done) {
        // closed only where one is alive: nothing made for a snapshot already inserted
        for (const t of row.id ? live(row.id) : []) {
          update<Task>(tree, t.id, "task", (x) => ({ ...x, state: "done" as const, result: phrase(lang, "house.panorama.taken").slice(0, 1000) }), { op: "task.done", summary: `${t.id} done: the snapshot of the panorama inserted (the person)` });
          closed.push(t.id);
        }
        continue;
      }
      let h: House;
      try {
        h = recordOf(tree, row);
      } catch {
        skipped.push({ house: row.id ?? row.key, reasonCode: "house.town" });
        continue;
      }
      if (seen.has(h.id)) continue;
      seen.add(h.id);
      const place = tree.get<Place>(h.place);
      if (h.town || !place) {
        skipped.push({ house: h.id, reasonCode: "house.town" });
        continue;
      }
      const had = live(h.id)[0];
      if (had) {
        tasks.push({ house: h.id, task: had.id, made: false });
        continue;
      }
      const p = opts.points?.[h.id] ?? opts.points?.[ref];
      const point = p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 ? { lat: p.lat, lon: p.lon } : undefined;
      const label = `${placeName(place)} ${h.house}${h.name ? ` (${h.name})` : ""}`;
      const t = create<Task>(
        tree,
        "task",
        {
          level: HOUSE_LEVEL,
          priority: 3,
          subject: [h.id],
          state: "waiting",
          what: phrase(lang, "house.panorama.what", { house: label }).slice(0, 200),
          where: [h.id],
          why: phrase(lang, "house.panorama.why").slice(0, 1000),
          doneWhen: phrase(lang, "house.panorama.note").slice(0, 500),
          waitingOn: phrase(lang, "house.panorama.note").slice(0, 500),
          wait: { kind: "web", url: panoramaUrl(tree, h, point), note: phrase(lang, "house.panorama.note").slice(0, 500), human: true },
          origin: `${PANORAMA_PREFIX}${h.id}`,
          asked: new Date().toISOString(),
        } as never,
        (id) => `+${id} task by hand: a snapshot of the street panorama at ${h.id} (the person's)`,
      );
      tasks.push({ house: h.id, task: t.id, made: true });
    }
    return { tasks, skipped, closed };
  });
}

/**
 * The task by hand to set where a house stands (spec 145 T31 Z3): where it stands looked for and not found (strom house
 * add location --none), its own point not good enough — one waiting task for the person alone (wait.human: strom run
 * never takes it, no agent wakes it), the research's steps by hand its note; it closes by itself once the house stands
 * somewhere good enough (core/houses.ts closeLocateHand: the person's point from the Strom app, a sync, the research's
 * sure one). One alive: returned (its steps brought up to date). One closed or dropped since the house was last looked
 * for: never made again — the person's word holds until the research looks for it again. Never in an archive or a dry
 * run. Inside the lock.
 */
export function locateHand(tree: Tree, houseId: string): { task?: string; made: boolean } {
  if (tree.dryRun || actsAsArchive(tree)) return { made: false };
  return tree.withTreeLock(() => {
    const h = tree.get<House>(houseId);
    if (!h || !locateNotFound(h)) return { made: false };
    const search = h.locationSearch!;
    const mine = tree.list<Task>("task").filter((t) => !t.retracted && locateHandOf(t) === h.id);
    const steps = search.steps?.trim() || undefined;
    const note = (steps ?? phrase(tree.lang, "house.locate.hand.note")).slice(0, 500);
    const live = mine.find((t) => LIVE.has(t.state));
    if (live) {
      if ((live.wait?.note ?? "") !== note)
        update<Task>(tree, live.id, "task", (x) => ({ ...x, wait: { ...(x.wait ?? {}), kind: "other" as const, note, human: true as const } }), { op: "task.edit", summary: `${live.id}: the research's steps by hand for ${h.id} anew` });
      return { task: live.id, made: false };
    }
    if (mine.some((t) => t.updated >= search.at)) return { made: false };
    const place = tree.get<Place>(h.place);
    const label = `${place ? placeName(place) : h.place} ${h.house}${h.name ? ` (${h.name})` : ""}`.trim();
    const why = search.text?.trim();
    const t = create<Task>(
      tree,
      "task",
      {
        level: HOUSE_LEVEL,
        priority: 3,
        subject: [h.id],
        state: "waiting",
        what: phrase(tree.lang, "house.locate.hand.what", { house: label }).slice(0, 200),
        where: [h.id],
        why: (why ? phrase(tree.lang, "house.locate.hand.why", { why }) : phrase(tree.lang, "house.locate.hand.why.none")).slice(0, 1000),
        doneWhen: phrase(tree.lang, "house.locate.hand.note").slice(0, 500),
        waitingOn: phrase(tree.lang, "house.locate.hand.note").slice(0, 500),
        wait: { kind: "other", note, human: true },
        origin: `${LOCATE_HAND_PREFIX}${h.id}`,
      } as never,
      (id) => `+${id} task by hand: where ${h.id} stands, not found by the research (the person's)`,
    );
    return { task: t.id, made: true };
  });
}

/**
 * The tasks by hand of the houses not found before (spec 145 T31 Z3: an older strom made none): every house where it
 * stands was not found, with no such task ever since its last search, gets one; nothing the person wrote is touched.
 * Never in an archive or a dry run. What it made.
 */
export function raiseLocateHand(tree: Tree): string[] {
  if (tree.dryRun || actsAsArchive(tree)) return [];
  const due = tree.list<House>("house").filter((h) => locateNotFound(h));
  if (!due.length) return [];
  const made: string[] = [];
  tree.withTreeLock(() => {
    for (const h of due) {
      const r = locateHand(tree, h.id);
      if (r.made && r.task) made.push(r.task);
    }
  });
  return made;
}

/** The searches and pages a session needs at least for its list of sources to count as gone through (spec 145 T5). */
export const HOUSE_CHECK_MIN = 3;
/** The agents whose searches and pages strom sees (their hooks): where the list is measured. */
export const MEASURED_AGENTS = new Set(["claude", "grok"]);

/**
 * What a house's research or a municipality's skeleton still lacks before an agent closes it done (spec 145 T5, T1):
 * the one line of its list of sources gone through, written in its sessions; a house's short look (or what is not known
 * of it) and, with the look of the houses on, its look check; and — where strom sees them (an agent with hooks) — at
 * least HOUSE_CHECK_MIN searches and pages in its sessions. The time is never chased: only what was gone through.
 * Nothing for any other task.
 */
export function houseDoneLacks(tree: Tree, t: Task, settings: Settings = new Settings(tree.env, {})): string[] {
  const work = houseWork(t);
  if (work === "look" && t.lookLocate) {
    // where the houses stand (spec 145 T17): each house's point, or why none, written in its sessions
    const since = tree.list<Session>("session").filter((s) => s.task === t.id && !s.from).map((s) => s.started).sort()[0] ?? t.created;
    return housesOfTask(t).flatMap((id) => {
      const h = tree.get<House>(id);
      return !h || h.retracted || (h.locationSearch && h.locationSearch.at >= since) ? [] : [`${id}: where it stands — strom house add location ${id} --lat … --lon … --how … --certainty … --source S…|--url …, or why not found: strom house add location ${id} --none --text "<what was looked through>" --steps "<what the person can do by hand>"`];
    });
  }
  if (work === "look" && t.lookFind) {
    // a search for its picture (spec 145 T15): one taken in, or the agent's word why none
    const since = tree.list<Session>("session").filter((s) => s.task === t.id && !s.from).map((s) => s.started).sort()[0] ?? t.created;
    return housesOfTask(t).flatMap((id) => {
      const h = tree.get<House>(id);
      const taken = h?.look?.images?.some((i) => i.house === true && !!i.file && (i.at ?? "") >= since);
      return taken || (h?.lookCheck && h.lookCheck.at >= since) ? [] : [`${id}: a picture of it taken in (strom house candidates ${id}, then strom house add look-picture ${id} --url … --file … or strom house add look-map ${id}) or why none — strom house add look-check ${id} --next none --text "<why>"`];
    });
  }
  const region = regionOfTask(t);
  if (work !== "house" && work !== "town" && region === undefined) return [];
  if (region !== undefined && regionsSettled(tree, t)) return [];
  const sessions = tree.list<Session>("session").filter((s) => s.task === t.id && !s.from);
  const since = sessions.map((s) => s.started.slice(0, 10)).sort()[0] ?? "";
  const town = work === "town" ? townOfTask(t) : undefined;
  const recs = region !== undefined ? [] : work === "town" ? [town ? townRecord(tree, town) : undefined] : housesOfTask(t).map((id) => tree.get<House>(id));
  const lacks: string[] = region !== undefined ? regionLacks(tree, region) : [];
  const look = settings.housesLook(tree.config);
  for (const [i, h] of recs.entries()) {
    const id = h?.id ?? (work === "town" ? town ?? "?" : housesOfTask(t)[i] ?? "?");
    const ref = work === "town" ? `--town ${town}` : id;
    if (!h?.passed.some((x) => x.checklist && (x.at ?? "") >= since)) lacks.push(`${id}: the one line of the list of sources gone through — strom house add passed ${ref} --checklist --what "<gone through: …>"`);
    if (work !== "house") continue;
    if (!h?.look && !h?.unknown.some((u) => u.about === "look")) lacks.push(`${id}: its short look — strom house add look ${id} --text "…" --certainty …, or nothing of it known: ${look ? `strom house add look-check ${id} --next none --text "<why>" (strom writes what is not known of it)` : `strom house add unknown ${id} --look --text "<why not known>"`}`);
    // a part of the sources alone: the check there is holds
    if (look && !(h?.lookCheck && (h.lookCheck.at.slice(0, 10) >= since || (t.scope && t.scope.kind !== "all")))) lacks.push(`${id}: the look check — strom house add look-check ${id} --next material|picture|source|none --text "…"`);
  }
  // what the task goes through, each said how it went (spec 210 K5.2): what is left is known the next time
  const least = work === "house" && t.scope ? scopeLacks(tree, t, recs) : undefined;
  if (least?.missed.length) lacks.push(`${least.missed.join(", ")}: how each source of this task went — strom house add passed ${housesOfTask(t)[0]} --of <its ID> --what "…" --found yes|no --range whole|targeted|part, or --unavailable; only looked up: --checklist --of "<their IDs>" --left "<those not gone through>" --what "<gone through: …>"`);
  // a claim on a source with a web address nobody of the research read, not gone through (spec 145 T7)
  for (const c of unreadWebClaims(tree, recs)) lacks.push(`${c.house}: taken over unread — ${unreadClaimLine(c, work === "town" ? `--town ${town}` : c.house)}`);
  const measured = sessions.filter((s) => MEASURED_AGENTS.has(s.agent ?? ""));
  if (measured.length) {
    let n = 0;
    for (const s of measured) {
      const w = webRequestsOf(tree.root, { session: s.id });
      n += w.search + [...w.hosts.values()].reduce((a, b) => a + b, 0);
    }
    n += tree.list<Search>("search").filter((x) => x.task === t.id).length;
    if (n < Math.min(HOUSE_CHECK_MIN, least?.of ?? HOUSE_CHECK_MIN)) lacks.push(`the sources of the list themselves: ${n} searches and pages in this task's sessions — go through the brief's list, then close`);
  }
  return lacks;
}

/** The sources a task of a scope goes through (of) and those nothing written in it says how they went, at its houses or their municipality. */
function scopeLacks(tree: Tree, t: Task, recs: (House | undefined)[]): { of: number; missed: string[] } {
  const own = new Set(housesOfTask(t));
  const rows = houseRows(tree, { on: true }).filter((r) => own.has(r.id ?? r.key));
  const all = scopeSources(tree, rows, t.scope!);
  const places = new Set(recs.map((h) => h?.place).filter((p): p is string => !!p));
  const said = [...recs, ...[...places].map((p) => townRecord(tree, p))].flatMap((h) => h?.passed ?? []).filter((p) => p.task === t.id);
  const named = new Set(said.flatMap((p) => [...(p.of ?? []), ...(p.left ?? [])]));
  return { of: all.length, missed: all.map((s) => s.ref).filter((r) => !named.has(r)) };
}

/**
 * A task of houses closed done: a municipality's skeleton keeps its day; a house's research whose look check found more
 * to read (material, picture, source) is followed by a task of its look — with the look of the houses on, one for its
 * houses that have none alive (spec 145 T1). Its ID, if one was made.
 */
export function houseTaskDone(tree: Tree, t: Task, settings: Settings = new Settings(tree.env, {})): string | undefined {
  regionTaskDone(tree, t);
  markTownDone(tree, t);
  if (t.lookFind && !tree.dryRun) tree.withTreeLock(() => recordPictureSearch(tree, t));
  // what its research went through in time (spec 145 T35): each house's window, only ever widened
  if (houseWork(t) === "house" && !tree.dryRun && !actsAsArchive(tree)) tree.withTreeLock(() => recordWindows(tree, t, houseRows(tree, { on: true })));
  // those of its history off the tree of the family's surname (spec 145 T34): each a hypothesis, their house's check a task
  if (houseWork(t) === "house" && !tree.dryRun && !actsAsArchive(tree)) tree.withTreeLock(() => houseFamilyAfter(tree, t));
  if (houseWork(t) !== "house" || tree.dryRun || actsAsArchive(tree) || !settings.housesLook(tree.config)) return undefined;
  return tree.withTreeLock(() => {
    const tasks = tree.list<Task>("task").filter(forHouse);
    const more = housesOfTask(t)
      .map((id) => tree.get<House>(id))
      .filter((h): h is House => !!h && !!h.lookCheck && h.lookCheck.next !== "none" && (!h.lookCheck.task || h.lookCheck.task === t.id))
      .filter((h) => !tasks.some((x) => houseWork(x) === "look" && !x.lookLocate && housesOfTask(x).includes(h.id) && LIVE.has(x.state)));
    const place = more[0] ? tree.get<Place>(more[0].place) : undefined;
    if (!place) return undefined;
    // the history asked for next by the person (strom house request): its look next as well, in its turn (spec 145 T11)
    const next = t.asked && t.queueAt?.do === "next" ? t.queueAt.at : undefined;
    return createLookTask(tree, more, place, more.map((h) => `${h.id} (${h.lookCheck!.next}): ${h.lookCheck!.text}`).join("; "), t.asked ? new Date().toISOString() : undefined, next).id;
  });
}

/** After a house's research: who is a person of the tree for certain linked (spec 145 T36), strom's find of its family written, a check of each house with hypotheses unchecked (spec 145 T34). */
function houseFamilyAfter(tree: Tree, t: Task): void {
  const own = new Set(housesOfTask(t));
  for (const row of houseRows(tree, { on: true }).filter((r) => !!r.id && own.has(r.id))) {
    linkSure(tree, row);
    writeFamilyFinds(tree, row);
    familyCheckTask(tree, row.id!, t.asked ? { asked: new Date().toISOString() } : {});
  }
}

/**
 * A municipality's skeleton task, where it needs one: none when its skeleton is done or it has a task alive (that one
 * returned), none raised by itself when its last one was dropped since the person last asked.
 */
function townTask(tree: Tree, place: Place, tasks: Task[], asked?: string): { task?: Task; made: boolean } {
  if (townRecord(tree, place.id)?.done) return { made: false };
  const live = tasks.find((t) => ofTown(place.id)(t) && LIVE.has(t.state));
  if (live) return { task: live, made: false };
  if (!asked && answered(tasks, ofTown(place.id))) return { made: false };
  return { task: createTownTask(tree, place, asked), made: true };
}

/**
 * The tasks of houses raised by themselves (with the setting houses on; never in an archive): the houses houseAuto
 * takes that have no task alive, none done and no answer (a task dropped since the last ask), the most ancestors first
 * — HOUSE_AUTO_OPEN groups open at once, each with its neighbouring houses of the same family in the same municipality
 * (HOUSE_GROUP_MAX) and its municipality's skeleton before it. Inside the tree's lock. What it made: T… and A….
 */
export function raiseHouseTasks(tree: Tree, settings: Settings = new Settings(tree.env, {})): string[] {
  if (tree.dryRun || isSmall(tree) || actsAsArchive(tree)) return [];
  // the houses not found before get their task by hand (spec 145 T31 Z3), whatever the setting houses says: it waits
  // for the person alone, no agent's work
  const hand = raiseLocateHand(tree);
  // a region under two keys is one from now on (its lists and tasks), whatever the setting houses says
  tree.withTreeLock(() => {
    settleHandedRegions(tree);
    joinSameRegions(tree);
  });
  if (!settings.houses(tree.config)) return hand;
  // the story of each house researched (spec 145 T4), after its last step — with the stories on (core/housestory.ts)
  // the sources of each region they lie in, once (spec 209): after the tasks of its municipalities, which wait behind it
  return tree.withTreeLock(() => [...hand, ...raiseResearch(tree), ...raiseRegions(tree), ...raiseHouseStories(tree, settings)]);
}

function raiseResearch(tree: Tree): string[] {
  {
    const tasks = tree.list<Task>("task").filter(forHouse);
    let open = tasks.filter((t) => LIVE.has(t.state) && houseWork(t) === "house" && !t.asked).length;
    if (open >= HOUSE_AUTO_OPEN) return [];
    const index = houseIndex(tree);
    const auto = houseAuto(tree, houseRows(tree, { index, on: true }));
    const free = auto.houses.filter((a) => a.state === "none" && !answered(tasks, ofHouse(a.row)));
    const made: string[] = [];
    const taken = new Set<string>();
    for (const a of free) {
      if (open >= HOUSE_AUTO_OPEN) break;
      if (taken.has(a.key)) continue;
      const names = surnames(tree, a.persons);
      const group = [a, ...free.filter((b) => b !== a && !taken.has(b.key) && b.town === a.town && [...surnames(tree, b.persons)].some((n) => names.has(n))).slice(0, HOUSE_GROUP_MAX - 1)];
      for (const g of group) taken.add(g.key);
      const place = tree.get<Place>(a.town)!;
      const town = townTask(tree, place, tree.list<Task>("task").filter(forHouse));
      if (town.made) made.push(town.task!.id);
      const records = group.map((g) => {
        const had = !!g.row.record;
        const h = recordOf(tree, g.row);
        if (!had) made.push(h.id);
        return h;
      });
      made.push(createHouseTask(tree, records, place).id);
      open++;
    }
    return made;
  }
}

/**
 * The person asks for the history of a house (strom house request, the Strom app's link house&do=search after the
 * person's yes): only a house where somebody of the tree lived, its municipality a place record, in a research with
 * its agent. Its task (with at most HOUSE_GROUP_MAX − 1 more houses of the same municipality) on top of the queue —
 * one alive moved there, a done house asked again (what was gone through is not gone through again: the brief says
 * it) — and its municipality's skeleton when it has none, before it. Whatever the setting houses says. Inside the lock.
 *
 * `scope` (spec 210 K5.2–K5.5): what of its sources is gone through, an empty one by the state of the house (planScope);
 * nothing to go through — house.complete, no task made. Without it (many houses at once, a material given, the Strom
 * app until it says one): as before. A task alive takes what was asked in words, unless it is at work or only extends.
 */
export function askHouse(
  tree: Tree,
  ref: string,
  withRefs: string[] = [],
  _settings?: Settings,
  opts: { top?: boolean; at?: string; rows?: HouseRow[]; addTown?: boolean; scope?: HouseScopeAsk } = {},
): { task: string; house: string; houses: string[]; town?: string; place?: string; state: HouseState; made: boolean; again: boolean; scope?: HouseScope; kept?: true } {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing", { code: "house.archive" });
  if (withRefs.length > HOUSE_GROUP_MAX - 1) throw new UsageError(`at most ${HOUSE_GROUP_MAX - 1} more houses with it (--with)`, { code: "house.body" });
  return tree.withTreeLock(() => {
    // several asked at once (core/housebulk.ts): the rows read once, each its own time in the queue
    let rows = opts.rows ?? houseRows(tree, { on: true });
    let row = findHouse(tree, ref, rows);
    const lived = (r: HouseRow) => {
      if (!r.tree?.persons.size) throw new UsageError(`nobody of the tree lived in the house ${r.id ?? r.key} — only such a house is researched`, { code: "house.unknown", hint: "strom house list" });
    };
    lived(row);
    // its municipality no place record yet, the person asked for it with the house (spec 145 T31 Z2): made from the
    // tree's facts, the rows read again (the house's key stays: its municipality as its facts write it)
    let madePlace: string | undefined;
    if (!row.place.id && opts.addTown) {
      madePlace = townOfFacts(tree, row).id;
      rows = houseRows(tree, { on: true });
      row = findHouse(tree, row.key, rows);
      if (!row.place.id) throw new UsageError(`the municipality of the house "${row.key}" is still no place record its facts name`, { code: "house.town", hint: `strom place list "${row.place.name}"` });
    }
    const more = withRefs.map((w) => findHouse(tree, w, rows)).filter((r) => r.key !== row.key);
    for (const r of more) {
      lived(r);
      if (r.place.id !== row.place.id) throw new UsageError(`${r.id ?? r.key} is in another municipality than ${row.id ?? row.key} — only houses of one municipality go together`, { code: "house.body" });
    }
    const group = [row, ...more.filter((r, i) => more.findIndex((x) => x.key === r.key) === i)];
    const tasks = tree.list<Task>("task").filter(forHouse);
    const live = tasks.find((t) => ofHouse(row)(t) && LIVE.has(t.state) && houseWork(t) === "house");
    const plan = opts.scope ? scopeAsked(tree, group, opts.scope, live) : undefined;
    if (plan?.none) throw new UsageError(plan.none === "new" ? `no source came for the house ${row.id ?? row.key} since its research` : `every source of the house ${row.id ?? row.key} was gone through`, { code: "house.complete", hint: `strom house sources ${row.id ?? `"${row.key}"`}, then strom house request with --source <its ID>, or --scope all` });
    const records = group.map((r) => recordOf(tree, r));
    const place = tree.get<Place>(records[0]!.place)!;
    const at = opts.at ?? new Date().toISOString();
    const top = opts.top !== false;
    const town = townTask(tree, place, tasks, at);
    const again = !live && row.state === "done";
    let task: Task;
    // a task at work has its brief already, one that extends its window goes through what it was asked for
    const kept = !!live && !!plan && (live.state === "doing" || !!live.extend);
    // asked for otherwise than a task it shares with more houses: those keep what they were asked for
    const its = live && plan && !kept && !sameScope(live.scope, plan.scope) ? splitHouses(tree, live, records, place) : live;
    if (its) {
      if (plan && !kept) setScope(tree, its, plan.scope);
      const add = records.slice(1).map((h) => h.id).filter((id) => !housesOfTask(its).includes(id));
      task = toTop(tree, its, at, add, top);
    } else {
      task = createHouseTask(tree, records, place, at, plan?.scope);
      if (top) task = toTop(tree, task, at);
    }
    // the municipality's skeleton before its house: "next" a moment later (the latest next goes first)
    if (town.task && top) toTop(tree, town.task, new Date(Date.parse(at) + 1).toISOString());
    return { task: task.id, house: records[0]!.id, houses: records.map((h) => h.id), ...(town.task ? { town: town.task.id } : {}), ...(madePlace ? { place: madePlace } : {}), state: row.state, made: !its, again, ...(task.scope ? { scope: task.scope } : {}), ...(kept ? { kept: true as const } : {}) };
  });
}

/** The task of a house's history that waits or is at work. */
export const liveHouseTask = (tree: Tree, row: { id?: string; key: string }): Task | undefined =>
  tree.list<Task>("task").find((t) => forHouse(t) && ofHouse(row)(t) && LIVE.has(t.state) && houseWork(t) === "house");

/** What of their sources houses asked for together go through (planScope); none said and a task of the first alive: it stays as it is. */
export function scopeAsked(
  tree: Tree,
  group: HouseRow[],
  ask: HouseScopeAsk,
  live: Task | undefined = liveHouseTask(tree, group[0]!),
): HouseScopePlan | undefined {
  return ask.kind || ask.sources?.length || ask.people !== undefined || !live ? planScope(tree, group, ask) : undefined;
}

const sameScope = (a: HouseScope | undefined, b: HouseScope | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);

/** What of its sources a task alive goes through, as the person asked now. */
function setScope(tree: Tree, t: Task, scope: HouseScope | undefined): void {
  if (sameScope(t.scope, scope)) return;
  const ours = t.why === whyOf(tree.lang, t.scope);
  update<Task>(
    tree,
    t.id,
    "task",
    (x) => {
      const { scope: _, ...rest } = x;
      return { ...rest, ...(scope ? { scope } : {}), ...(ours ? { why: whyOf(tree.lang, scope) } : {}) };
    },
    { op: "task.scope", summary: `${t.id} goes through ${scope ? `${scope.kind}${scope.sources ? `: ${scope.sources.join(", ")}` : ""}${scope.people ? "" : ", the house only"}` : "all its sources"}` },
  );
}

/**
 * The place record of a house's municipality made from the tree's facts (spec 145 T31 Z2: the person asked for the
 * house's research with its municipality): its name as the facts write it most, nothing else guessed — no coordinates,
 * no kind (its skeleton's task identifies it). A place of that name written already is not made twice: which one the
 * facts mean is the person's to say (house.town.same). Inside the lock.
 */
export function townOfFacts(tree: Tree, row: HouseRow): Place {
  const name = townOfFactsName(tree, row);
  return create<Place>(tree, "place", { names: [{ name }], jurisdictions: [], notes: [] } as never, (id) => `+${id} place "${name}" (the municipality of the house ${row.key}, asked by the person)`);
}

/**
 * The name the municipality of a house would get as a place record (townOfFacts), nothing written: its text in the
 * facts; refused where it names none (house.town) or where a place of that name is written already (house.town.same:
 * which one the facts mean is the person's to say).
 */
export function townOfFactsName(tree: Tree, row: HouseRow): string {
  const name = row.place.name.normalize("NFC").trim();
  if (!name) throw new UsageError(`the house "${row.key}" names no municipality`, { code: "house.town" });
  const same = tree.list<Place>("place").filter((p) => !p.retracted && p.names.some((n) => foldText(n.name) === foldText(name)));
  if (same.length)
    throw new UsageError(`a place "${name}" is written already (${same.map((p) => p.id).join(", ")}) — which one the facts of the house mean is the person's to say`, {
      code: "house.town.same",
      hint: `strom place list "${name}"`,
    });
  return name;
}

/** A task asked by the person (never held), on top of the queue unless `top` is false, its neighbouring houses added. */
function toTop(tree: Tree, t: Task, at: string, add: string[] = [], top = true): Task {
  return update<Task>(
    tree,
    t.id,
    "task",
    (x) => ({
      ...x,
      ...(x.state === "parked" ? { state: "open" as const } : {}),
      ...(top ? { queueAt: { do: "next" as const, at } } : {}),
      asked: at,
      ...(add.length ? { houses: [...(x.houses ?? []), ...add], subject: [...new Set([...x.subject, ...add])] } : {}),
    }),
    { op: "task.order", summary: `${t.id} asked by the person${top ? ": next" : ""}${add.length ? ` (+${add.join(", ")})` : ""}` },
  );
}

/** A municipality's skeleton done (its task closed done): the day kept in its record, made if it had none. */
export function markTownDone(tree: Tree, t: Task, day: string = new Date().toISOString().slice(0, 10)): void {
  const id = townOfTask(t);
  const place = id ? tree.get<Place>(id) : undefined;
  if (!place) return;
  tree.withTreeLock(() => {
    const rec = townRecordOf(tree, place);
    update<House>(tree, rec.id, "house", (h) => ({ ...h, done: day }), { op: "house.set", summary: `${rec.id} skeleton done (${t.id})` });
  });
}

/**
 * Material given to a house while the houses are on (strom house add material, the bridge's POST /houses/material, a
 * batch's house): the house gets its task when it has none alive — one asked, on top (the person gave it). Off: the
 * material is only kept. Inside the lock; the task's ID, if one was made or moved.
 */
export function houseTaskForMaterial(tree: Tree, houseId: string, settings: Settings = new Settings(tree.env, {})): string | undefined {
  if (tree.dryRun || !settings.houses(tree.config) || actsAsArchive(tree)) return undefined;
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const row = rows.find((r) => r.id === houseId);
    if (!row?.tree?.persons.size || !row.place.id) return undefined;
    const tasks = tree.list<Task>("task").filter(forHouse);
    if (tasks.some((t) => ofHouse(row)(t) && LIVE.has(t.state))) return undefined;
    // its research done: the material is for its look (spec 145 T1), with the look of the houses on
    const rec = row.state === "done" && settings.housesLook(tree.config) ? tree.get<House>(houseId) : undefined;
    const place = rec ? tree.get<Place>(rec.place) : undefined;
    if (rec && place) {
      const id = createLookTask(tree, [rec], place, phrase(tree.lang, "house.look.material"), new Date().toISOString()).id;
      // its check said no more automatically: the material says otherwise now (N5) — the research's own word of it gone
      if (rec.lookCheck?.next === "none")
        setHouse(tree, rec.id, (x) => {
          dropNoMoreLook(x, tree.lang);
          x.lookCheck = { next: "material", text: phrase(tree.lang, "house.look.material"), at: now(), origin: "research" };
        }, "look check: material given after its research");
      return id;
    }
    return askHouse(tree, houseId, [], settings, { top: false }).task;
  });
}

/**
 * What a session on a house or a municipality is given for free (the brief): the people of the tree in each house with
 * their years and facts there, the municipality's skeleton, what was gone through and what is only by hand, its
 * material, the neighbouring houses of the task.
 */
/**
 * The steps of a search for a house's picture (spec 145 T15), in their order: strom asks the services itself, the agent
 * picks. With pictures for private use on (houses.privatePictures), one step more: any picture of the house on the web.
 */
function findLines(h: House, t: Task, privatePictures: boolean, located: boolean): string[] {
  // no point of the house good enough (spec 145 T17): strom looked it up by its street and number, the agent only picks
  if (!located)
    return [
      `  this task looks for a picture of the house itself (the person asked): nothing else of it`,
      `  where it stands is not known (no point of its own, or a guess): strom house candidates ${h.id} looks only by its street and number in its municipality's categories${t.lookAddress?.found ? ` (strom found ${t.lookAddress.found})` : ""} — never pictures near its municipality's point, never a view from the map`,
      `  pick the one that shows this house (its street and number in the name or its category); none surely of it: none taken`,
      `  take it in: strom house add look-picture ${h.id} --url <its page> --file <its file, as candidates gives it> --credit "<author>" --license "<licence>"`,
      `  none: strom house add look-check ${h.id} --next none --text "<not found: where it stands is not known>" and close — nothing more to look through`,
    ];
  return [
    `  this task looks for a picture of the house itself (the person asked): nothing else of its look`,
    ...(h.look ? [] : [`  its look first, short (what is known of it, else "not known yet", --certainty guess): strom house add look ${h.id} --text "…" --certainty …`]),
    ...(t.lookPoint ? [`  where: the person's point ${t.lookPoint.lat}, ${t.lookPoint.lon} (strom house candidates uses it)`] : []),
    `  1–3: strom house candidates ${h.id} — strom asks Wikimedia Commons near the house and its municipality's category, the items of Wikidata near it with an image, old free pictures of the municipality; never these services through the web tools`,
    `  pick the one that shows this house (its number in the name or its category, the nearest, its look); none surely of it: none taken`,
    `  take it in: strom house add look-picture ${h.id} --url <its page> --file <its file, as candidates gives it> --credit "<author>" --license "<licence>"`,
    `  4, only when none of 1–3 shows it: a view from above — strom house add look-map ${h.id} (strom cuts the orthophoto at its point; candidates says whether it can)`,
    ...(privatePictures
      ? [`  5, the person allows pictures for private use: any picture of the house on the web (a search, a page of the municipality, an estate agent's page) — strom house add look-picture ${h.id} --url <its page> --file <its file> --private (no --license); a site whose robots.txt or terms keep automated tools off: its link only (--overview)`]
      : [`  only under a free licence: a picture without one — its link only (strom house add look-picture ${h.id} --url <its page> --overview)`]),
    `  a street panorama (its services let no tool take a picture) never: the person's own, by hand`,
    `  nothing found: strom house add look-check ${h.id} --next none --text "<what was looked through>"`,
  ];
}

/** What was gone through, as a brief says it: what was gone through with nothing found by its ID, for a finding that contradicts it. */
const passedLine = (list: House["passed"]): string => list.map((x) => `${x.found === false ? `[${x.id} nothing found] ` : ""}${x.what}${x.url ? ` <${x.url}>` : ""}`).join("; ");

export function houseBrief(tree: Tree, t: Task): string | undefined {
  const story = houseStoryOf(t);
  if (story) return houseStoryBrief(tree, story);
  const work = houseWork(t);
  const gone = `gone through ${t.scope ? (t.scope.kind === "all" ? "before (this time every source again, as if none was)" : "before (again only what this task lists)") : "already (never again)"}`;
  if (work === "town") {
    const place = tree.get<Place>(townOfTask(t) ?? "");
    if (!place) return undefined;
    const rec = townRecord(tree, place.id);
    const rows = houseRows(tree, { town: place.id, on: true });
    const out = [`## The municipality ${place.id} ${placeName(place)}: the skeleton of its houses`];
    out.push(...townLines(tree, rec, undefined, true));
    out.push(...unreadLines(tree, [rec], `--town ${place.id}`));
    const auto = new Set(houseAuto(tree, rows).houses.map((a) => a.key));
    const ours = rows.filter((r) => r.tree?.persons.size);
    if (ours.length) out.push(`houses of the tree here: ${ours.map((r) => `${r.house}${auto.has(r.key) ? "*" : ""}`).join(", ")} (* researched by itself)`);
    out.push(...sourceChecklist(tree, place.id, "town"));
    return out.join("\n");
  }
  if (work !== "house" && work !== "look") return undefined;
  // where houses stand: by their streets, a street's houses one after another (spec 145 T17, 14 Dec)
  const byHouse = (id: string) => tree.get<House>(id)?.house ?? "";
  const ids = t.lookLocate ? [...housesOfTask(t)].sort((a, b) => compareHouses(byHouse(a), byHouse(b))) : housesOfTask(t);
  const rows = houseRows(tree, { on: true });
  const out: string[] = [];
  const first = rows.find((r) => r.id === ids[0] || r.key === ids[0]);
  const town = first?.place.id ? townRecord(tree, first.place.id) : undefined;
  for (const id of ids) {
    const row = rows.find((r) => r.id === id || r.key === id);
    if (!row) continue;
    out.push(`## The house ${row.id ?? row.key}: ${row.place.name} ${row.house}${row.name ? ` (${row.name})` : ""}${row.years ? `, facts ${row.years.from}–${row.years.to}` : ""}`);
    // the time its research goes through (spec 145 T35): the family's, or one holder further where it extends it
    if (work === "house") out.push(...windowLines(tree, row, t));
    const byPerson = new Map<string, string[]>();
    for (const { owner, event } of row.tree?.events ?? []) {
      const who = owner.type === "person" ? [owner.id] : owner.partners;
      for (const p of who) byPerson.set(p, [...(byPerson.get(p) ?? []), `${event.id} ${event.kind}${event.date ? ` ${event.date}` : ""}`]);
    }
    for (const [p, facts] of [...byPerson].sort((a, b) => a[0].localeCompare(b[0]))) {
      const person = tree.get<Person>(p);
      const n = person?.names[0];
      out.push(`  ${p} ${n ? `${n.given} ${n.surname}`.trim() : ""}: ${facts.join("; ")}`);
    }
    const h = row.record ? tree.get<House>(row.record.id) : undefined;
    if (h?.passed.length) out.push(`  ${gone}: ${passedLine(h.passed)}`);
    out.push(...manualLines(tree, h, "by hand only (the person's, never opened)", work === "house"));
    if (h?.unknown.length) out.push(`  not known: ${h.unknown.map(unknownLine).join("; ")}`);
    if (work === "house") out.push(...unreadLines(tree, [h]));
    // where it stands, before anything else of it (spec 145 T17): a task of its own, or a house's research's first step
    if (t.lookLocate && h) out.push(...locateLines(tree, h, false));
    else if (work === "house" && h && !houseLocated(tree, h) && locateAgain(tree, h)) out.push(...locateLines(tree, h, true));
    // its look so far, and why a task of its look follows the research (spec 145 T1)
    if (work === "look" && !t.lookLocate) {
      if (h?.look) out.push(`  its look so far: ${h.look.text} [${h.look.certainty}]${h.look.images?.length ? ` (${h.look.images.length} picture(s))` : ""}`);
      // the pictures of it at an address, not taken in yet (spec 145 T14): strom house add look-picture
      const take = picturesToTake(h);
      if (take.length) out.push(`  pictures of it to take in (strom house add look-picture ${h!.id} --url <address> --file <its file> | --overview): ${take.map((i) => `<${i.url}>${i.credit ? ` ${i.credit}` : ""}${i.license ? ` [${i.license}]` : ""}`).join("; ")}`);
      // a question about an archive's images waiting for the person on their site (a record set's, another task's wait)
      // holds none of them: strom fetches such a picture itself, one polite request (1214: an agent took another task's
      // wait for a ban and left the picture)
      const asked = take.length ? askedOn(tree, take.map((i) => i.url)) : [];
      if (asked.length) out.push(`  a question about the images of ${asked.join(", ")} waits for the person: it holds the record sets' images (strom fetch) and the tasks that wait on it — never these pictures; take them in with strom house add look-picture`);
      if (t.lookDo === "picture") out.push(`  this task only takes the pictures of the house in (the person asked): nothing else of its look`);
      if (t.lookFind && h) out.push(...findLines(h, t, new Settings(tree.env, {}).privatePictures(tree.config), houseLocated(tree, h, t.lookPoint)));
      if (h?.lookCheck) out.push(`  why its look is researched further (${h.lookCheck.next}): ${h.lookCheck.text}`);
    }
    for (const i of row.materials.map((m) => tree.get<Input>(m)).filter((x): x is Input => !!x))
      out.push(`  material ${i.id}: ${i.title ?? i.name}${i.ownResearch ? " (the person's own research)" : i.file ? "" : " (a memory)"}`);
  }
  if (ids.length > 1)
    out.push(
      t.lookLocate
        ? `the houses by their streets, a street at once (what is looked up of a street serves each of its houses; each house's point or why none apart): ${ids.join(", ")}`
        : `neighbouring houses of one family, together in this session: ${ids.join(", ")}`,
    );
  if (first?.place.id) {
    const place = tree.get<Place>(first.place.id);
    out.push(`### The municipality ${first.place.id} ${place ? placeName(place) : ""}${town?.done ? ` (skeleton done ${town.done})` : town ? "" : " (no skeleton yet)"}`);
    out.push(...townLines(tree, town, gone, work === "house"));
  }
  // a search for a picture of a house whose point is not known: nothing of the list at its point (1214 N3)
  const unplaced = !!t.lookFind && ids.some((id) => {
    const h = tree.get<House>(id);
    return !!h && !houseLocated(tree, h, t.lookPoint);
  });
  if (work === "house" && t.scope) return [...out, ...scopeLines(tree, t.scope, rows.filter((r) => ids.includes(r.id ?? r.key)), first?.place.id)].join("\n");
  if (!t.lookLocate) out.push(...sourceChecklist(tree, first?.place.id, work, { unplaced }));
  // sources added to the list after the municipality's skeleton was done: only at work the person asked for (spec 208 K1.4)
  if (work === "house" && t.asked) out.push(...lateSources(tree, first?.place.id, town, new Set(first ? houseSourceStates(tree, first).filter((s) => s.part === "town" && s.state === "new" && s.by !== "hand" && s.ref.includes(":")).map((s) => s.ref) : [])));
  return out.join("\n");
}

/** How a source stands with a house, as the brief of a task that goes through it says it. */
function standing(s: HouseSourceState): string | undefined {
  const read = [s.years, s.pages && `pages ${s.pages}`].filter(Boolean).join(", ");
  if (s.state === "new") return "new since the research";
  if (s.state === "part") return `read in part${read ? `: ${read}` : ""} — the rest of it`;
  if (s.state === "unavailable") return `did not open${s.at ? ` ${s.at}` : ""}`;
  if (s.state === "left") return "left the last time";
  return undefined;
}

/** What a task that goes through a part of its sources, or every one again, is told (spec 210 K5.2–K5.5). */
function scopeLines(tree: Tree, scope: HouseScope, rows: HouseRow[], place: string | undefined): string[] {
  const kind = { new: "only the sources that came since the research", rest: "only what was left, read in part or did not open", chosen: "only the sources the person chose", all: "every source again, whatever was gone through before" }[scope.kind];
  const only = scope.kind === "all" ? undefined : new Map(scopeSources(tree, rows, scope).map((s) => [s.ref, standing(s)] as const));
  return [
    `## The scope of this task (the person's; it goes before the method): ${kind}`,
    scope.people
      ? "  The house and its people: its holders and residents, the parish registers and the censuses too."
      : "  The house only: the building, its place, maps, chronicles, the land registers and its holders — no parish register, no census, no residents looked for (one a source of this task names is written).",
    "  What is written of the house stays — its findings, point, look, story and whatever the person wrote: nothing is replaced or written over, only added. A finding that contradicts one there: strom house add unknown <A…> --text \"<which finding, what the source says instead>\"; one that contradicts what was gone through with nothing found: --against <p…> with its --source.",
    ...scopeChecklist(tree, place, only),
  ];
}

/** The time a task of a house's history goes through (spec 145 T35): the family's time there, or the way it extends it. */
function windowLines(tree: Tree, row: HouseRow, t: Task): string[] {
  const win = t.extend ? houseWindowOf(tree, row) : undefined;
  const ref = row.id ?? row.key;
  if (t.extend && win) {
    const way = t.extend === "past" ? "the past: the one holder before" : t.extend === "future" ? "the future: the one holder after" : "the past and the future: the one holder before";
    const span = `${win.from}–${win.to}`;
    const holder = t.extend === "past" ? `${win.from}` : t.extend === "future" ? `${win.to}` : `${win.from} and the one after ${win.to}`;
    return [
      `  this task extends what was studied (${span}) to ${way} ${holder} and the residents of ${t.extend === "both" ? "their" : "his"} time — nothing inside ${span} again (gone through), nothing further; nothing found: strom house add window-end ${ref} --dir ${t.extend === "both" ? "past|future" : t.extend} --text "<why: what was gone through>"`,
    ];
  }
  if (!row.years) return [];
  return [
    `  the family's time here: ${row.years.from}–${row.years.to} (the facts of the tree's people) — its holders and residents in it, and one holder before (whom the family had it from) and one after (to whom it went): nothing earlier or later (the person extends it on request)`,
  ];
}

/**
 * How to find where a house stands (spec 145 T17): a task of its own (only that), or the first step of a house's research.
 * Its point with its source and certainty, else why none — never a point of its municipality, never a guess for a point.
 */
function locateLines(tree: Tree, h: House, first: boolean): string[] {
  const place = tree.get<Place>(h.place);
  const c = place?.coords;
  const numbers = [h.house, ...h.numbers.map((n) => `${n.number}${n.from || n.to ? ` (${n.from ?? ""}–${n.to ?? ""})` : ""}`)].filter(Boolean);
  return [
    first
      ? `  where it stands, first (it has no point of its own good enough): the steps below, then its research — the next tasks of the house use the point`
      : `  this task only finds where the house stands (the person asked for its picture; the search for it waits for this): nothing else of the house — never its picture, its look or its history`,
    `  its point now: ${h.location ? `${h.location.lat}, ${h.location.lon} [${h.location.certainty}, ${h.location.how}]` : "none"}${c ? `; its municipality's: ${c.lat}, ${c.lon} (never the house's)` : ""}; its numbers: ${numbers.join("; ")}`,
    ...(h.locationSearch && !h.locationSearch.found ? [`  not found ${h.locationSearch.at.slice(0, 10)}${h.locationSearch.text ? `: ${h.locationSearch.text.slice(0, 300)}` : ""} — look with what is known since (below), never what was looked through again`] : []),
    // what the research found of its street (spec 145 T17, 14 Dec): its renamings, its houses located or not
    ...streetLines(tree, h),
    `  look it up by its address: address books and directories of the time (its street and number), town plans, the cadastre (today's by its number; the stable cadastre's map and its indication sketch), old maps, the street's renamings and the house's renumberings`,
    `  a street's renaming or the renumbering of its houses found: into the municipality's skeleton, once for every house of the street — strom house add street --town ${h.place} --name "<today>" --was "<earlier>" | --renumbered "<old → new>" --source S…|--url …`,
    `  only sites the research may use (their terms; one that keeps automated tools off: its link by hand — strom house add manual ${h.id})`,
    `  found: strom house add location ${h.id} --lat … --lon … --how today-number|cadastre|old-map|description|other --certainty high|medium|guess --source S… | --url <where it was found>`,
    `  not found surely: strom house add location ${h.id} --none --text "<why: what was looked through>" --steps "<what the person can do by hand: which map, plan or register, what to look for there>" — a task by hand waits for the person with your steps (a guessed point besides, --certainty guess, is no point for its picture)`,
  ];
}

/** The hosts of addresses on whose site a question about an archive's images waits for the person (its own host each). */
function askedOn(tree: Tree, urls: string[]): string[] {
  const qs = permissionQuestions(tree.env);
  if (!qs.length) return [];
  const out = new Set<string>();
  for (const u of urls) {
    let host: string;
    try {
      host = new URL(u).hostname.toLowerCase();
    } catch {
      continue;
    }
    for (const q of qs) if (questionHosts(q).some((h) => onHost(host, h))) out.add(q.host!);
  }
  return [...out];
}

/**
 * What the story of a house is written from (spec 145 T4): each fact it may rest on by its ID — the house's items with
 * their certainty and sources, the facts of the tree's people in it —, its look, what is not known, and its
 * municipality's skeleton. Given, never looked up again.
 */
function houseStoryBrief(tree: Tree, id: string): string | undefined {
  const h = tree.get<House>(id);
  if (!h || h.type !== "house" || h.retracted) return undefined;
  const row = houseRows(tree, { town: h.place, on: true }).find((r) => r.id === h.id);
  const facts = houseStoryFacts(tree, h, row);
  const place = tree.get<Place>(h.place);
  const out = [`## The house ${h.id}: ${place ? placeName(place) : h.place} ${h.house}${h.name ? ` (${h.name})` : ""} — what its story is written from (every --fact one of these)`];
  const year = new Date().getUTCFullYear();
  const cite = (e: { citations?: { source: string; locator?: string }[] }) => (e.citations?.length ? ` ← ${e.citations.map((c) => `${c.source}${c.locator ? ` ${c.locator}` : ""}`).join(", ")}` : " (no source)");
  const items = [...facts.values()].filter((e) => !/^E\d+$/u.test(e.id));
  if (items.length) out.push("### Its items", ...items.map((e) => `  ${e.id} ${e.kind}${e.date ? ` ${e.date}` : ""}${e.value ? `: ${e.value}` : ""} [${e.status}]${cite(e)}`));
  const byPerson = new Map<string, string[]>();
  for (const { owner, event } of row?.tree?.events ?? []) {
    if (event.retracted) continue;
    for (const p of owner.type === "person" ? [owner.id] : owner.partners) byPerson.set(p, [...(byPerson.get(p) ?? []), `${event.id} ${event.kind}${event.date ? ` ${event.date}` : ""}${event.status ? ` [${event.status}]` : ""}`]);
  }
  if (byPerson.size) {
    out.push("### The tree's people in it (their facts E…)");
    for (const [p, list] of [...byPerson].sort((a, b) => a[0].localeCompare(b[0]))) {
      const person = tree.get<Person>(p);
      const n = person?.names[0];
      const born = person?.events.find((e) => !e.retracted && (e.kind === "BIRT" || e.kind === "CHR"))?.date;
      const by = born ? Number(/\d{4}/u.exec(born)?.[0]) : NaN;
      const recent = !person?.events.some((e) => !e.retracted && ["DEAT", "BURI", "CREM"].includes(e.kind)) && (!Number.isFinite(by) || year - by < 110);
      out.push(`  ${p} ${n ? `${n.given} ${n.surname}`.trim() : ""}${recent ? " (maybe living: name and role only)" : ""}: ${list.join("; ")}`);
    }
  }
  if (h.look) out.push(`its look: ${h.look.text} [${h.look.certainty}]`);
  if (h.unknown.length) out.push(`not known: ${h.unknown.map(unknownLine).join("; ")}`);
  if (h.story) out.push(`its story so far (${h.story.draft ? "a new version waits for the user" : h.story.status}): strom story show ${h.id} — each fact and source of it stays, or goes with --drop`);
  out.push(`### The municipality ${h.place} ${place ? placeName(place) : ""}`, ...townLines(tree, townRecord(tree, h.place)));
  return out.join("\n");
}

/**
 * The claims of a house (or a municipality's record) on a source with a web address nobody of the research read (spec
 * 145 T7): to read in this task — what it says in their place, or one line that the address does not open. Never a task.
 */
function unreadLines(tree: Tree, recs: (House | undefined)[], ref?: string): string[] {
  const claims = unreadWebClaims(tree, recs);
  if (!claims.length) return [];
  return [
    "  taken over unread (its source on the web, nobody of the research read it) — read each now; the certainty by the kind of source (a municipality's history, a chronicle: medium at most); the document is not kept, its address stays:",
    ...claims.map((c) => `    ${unreadClaimLine(c, ref)}`),
  ];
}

/**
 * The steps by hand a session is told of: those still to be done, and with `opened` (a task that goes through sources)
 * those whose site the person opened after they were written — the session's own now, whatever the record says.
 */
function manualLines(tree: Tree, rec: House | undefined, head: string, opened: boolean): string[] {
  const line = (x: HouseManual) => `${x.what}${x.url ? ` <${x.url}>` : ""}`;
  const left = manualLeft(tree, rec);
  const now = opened ? left.flatMap((x) => (openedSince(tree, x) ? [{ x, since: openedSince(tree, x)! }] : [])) : [];
  const hand = left.filter((x) => !now.some((n) => n.x === x));
  return [
    ...(hand.length ? [`  ${head}: ${hand.map(line).join("; ")}`] : []),
    ...now.map(({ x, since }) => `  by hand before, yours now — the person opened its site to you on ${since} (gone through: a line of its own with this --url): ${line(x)}`),
  ];
}

function townLines(tree: Tree, rec: House | undefined, gone = "gone through already (never again)", opened = false): string[] {
  if (!rec) return ["  nothing of it written yet"];
  return [
    ...(rec.text ? [`  ${rec.text}`] : []),
    ...(rec.passed.length ? [`  ${gone}: ${passedLine(rec.passed)}`] : []),
    ...manualLines(tree, rec, "by hand only", opened),
    ...(rec.archiveOnly.length ? [`  only in a reading room: ${rec.archiveOnly.map((x) => `${[x.archive, x.fond, x.signature].filter(Boolean).join(", ")}${x.what ? ` — ${x.what}` : ""}`).join("; ")}`] : []),
    ...(rec.maps.length ? [`  maps: ${rec.maps.map((m) => `${m.kind}${m.url ? ` <${m.url}>` : ""}`).join("; ")}`] : []),
    ...(rec.streets?.length ? [`  streets: ${rec.streets.map((s) => `${streetText(s)}${s.source ? ` ← ${s.source}` : s.url ? ` <${s.url}>` : ""}`).join("; ")}`] : []),
    ...(rec.fieldNames?.length ? [`  field names: ${rec.fieldNames.map((f) => `${f.name}${f.kind ? ` (${f.kind})` : ""}${f.house ? ` at no. ${f.house}` : ""}`).join("; ")}`] : []),
    ...(rec.pictures?.length ? [`  pictures: ${rec.pictures.map((x) => `${x.shows} <${x.url}> (${x.license})`).join("; ")}`] : []),
  ];
}
