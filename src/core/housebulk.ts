// The houses of a municipality asked for at once (spec 145 T18): the Strom app's ⋯ of a municipality in its Houses
// window — where its houses stand (strom house locate), their history (strom house request with several houses) and
// their stories (strom house story with several houses), each only for the houses that lack it. Every one of them first
// planned without writing (preview: how many houses, how many tasks, what they take — the app's dialog says it before
// the person's yes), then written as planned: no agent ever started, the tasks in the queue as asked.

import { UsageError } from "./errors.ts";
import type { House, Task } from "./model.ts";
import { findHouse, houseHidden, houseRows, housesOfTask, houseWork, recordOf, townOfTask, type HouseRow } from "./houses.ts";
import { askHouse, askHouseExtend, extendCheck, HOUSE_FIND_MAX, HOUSE_GROUP_MAX, houseEstimate, LOCATE_MAX, locateHand, locateHouses, measured, surnames, townBegun } from "./houseauto.ts";
import { askHouseStory, houseStoryOf } from "./housestory.ts";
import { houseLocated } from "./housefind.ts";
import { locateAgain } from "./housestreet.ts";
import type { ExtendDir } from "./housewindow.ts";
import { Settings } from "./config.ts";
import { actsAsArchive } from "./state.ts";
import type { Tree } from "./tree.ts";

/** At most so many houses asked at once (as a search for their pictures, spec 145 T15). */
export const HOUSE_BULK_MAX = HOUSE_FIND_MAX;
/** What one task finding where houses stand takes until such sessions are measured here (never a price guessed). */
export const LOCATE_MINUTES = 10;
/** What the story of one house takes until such sessions are measured here. */
export const STORY_MINUTES = 10;

const LIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);

/** A house left out, and why (its code: the app says it in its own words). */
export interface BulkSkip {
  house: string;
  reasonCode: string;
}

/** What a request of several houses takes: minutes, its price once such sessions are measured here. */
export interface BulkEstimate {
  minutes: number;
  usd?: number;
  measured: boolean;
}

/** What a request of several houses would do, nothing written (the app's dialog): the houses, the tasks, the estimate. */
export interface BulkPlan {
  /** The houses that get a new task (A…, or the key of a house of the tree's facts alone). */
  houses: string[];
  /** The houses whose task is alive already (given back, moved where asked): nothing more to pay. */
  alive: string[];
  skipped: BulkSkip[];
  /** The tasks that would be made. */
  tasks: number;
  estimate: BulkEstimate;
}

export type BulkKind = "locate" | "request" | "story" | "extend";

const refOf = (row: HouseRow) => row.id ?? row.key;

/** Each house asked, looked up once (the first of each; one strom cannot find: house.unknown). */
function lookUp(tree: Tree, refs: string[], rows: HouseRow[]): { rows: HouseRow[]; skipped: BulkSkip[] } {
  if (refs.length > HOUSE_BULK_MAX) throw new UsageError(`at most ${HOUSE_BULK_MAX} houses at once (${refs.length} asked)`, { code: "house.many" });
  const out: HouseRow[] = [];
  const skipped: BulkSkip[] = [];
  const seen = new Set<string>();
  for (const ref of refs) {
    let row: HouseRow;
    try {
      row = findHouse(tree, ref, rows);
    } catch {
      skipped.push({ house: ref.normalize("NFC").trim(), reasonCode: "house.unknown" });
      continue;
    }
    if (seen.has(row.key)) continue;
    seen.add(row.key);
    out.push(row);
  }
  return { rows: out, skipped };
}

/** So many sessions at what one takes: measured here, else `minutes` and no price. */
function perSession(tree: Tree, pick: (t: Task) => boolean, minutes: number): { minutes: number; usd?: number; measured: boolean } {
  const m = measured(tree, pick);
  return m ? { minutes: m.minutes, usd: m.usd, measured: true } : { minutes, measured: false };
}

const times = (per: { minutes: number; usd?: number; measured: boolean }, n: number): BulkEstimate => ({
  minutes: per.minutes * n,
  ...(per.usd !== undefined ? { usd: Math.round(per.usd * n * 100) / 100 } : {}),
  measured: per.measured,
});

// ---------------------------------------------------------------------------------------------------------------------
// Where houses stand (spec 145 T18 1, after T17): one task a municipality for the houses with no point good enough.

/** The houses (A… and keys) whose history is alive and not held while the history of houses is off: it runs, finding where they stand too. */
function historyAlive(tree: Tree): Set<string> {
  const hidden = houseHidden(tree, new Settings(tree.env, {}).houses(tree.config));
  return new Set(tree.list<Task>("task").filter((t) => !t.retracted && LIVE.has(t.state) && houseWork(t) === "house" && !hidden(t)).flatMap((t) => housesOfTask(t)));
}

/** The houses (A… and keys) whose history a task researched (a house's task or a takeover, done). */
function historyDone(tree: Tree): Set<string> {
  return new Set(tree.list<Task>("task").filter((t) => !t.retracted && t.state === "done" && (houseWork(t) === "house" || houseWork(t) === "takeover")).flatMap((t) => housesOfTask(t)));
}

/** The live tasks finding where houses stand. */
const liveLocate = (tree: Tree) => tree.list<Task>("task").filter((t) => !t.retracted && t.lookLocate && houseWork(t) === "look" && LIVE.has(t.state));

interface LocatePlan extends BulkPlan {
  rows: HouseRow[];
}

/**
 * Which houses would be located: skipped a house whose own point is good enough (house.located: the person's, the
 * research's of medium certainty or more), one not found before with nothing new since (house.locate.nonew: no house of
 * its street located, no record of its street, no map of its municipality since), a municipality's record or a house
 * whose municipality is no place record (house.town), one whose history is alive and not held (house.locate.history:
 * the research of its history finds where it stands as well — a task of its own would wait behind it and be paid
 * twice). One in a live task: alive. The tasks: one a municipality for LOCATE_MAX houses, the room of one alive and not
 * at work yet used first.
 */
function planLocate(tree: Tree, refs: string[], rows: HouseRow[]): LocatePlan {
  const found = lookUp(tree, refs, rows);
  const skipped = [...found.skipped];
  const live = liveLocate(tree);
  const held = new Set(live.flatMap((t) => housesOfTask(t)));
  const history = historyAlive(tree);
  const take: HouseRow[] = [];
  const alive: string[] = [];
  for (const row of found.rows) {
    const h = row.id ? tree.get<House>(row.id) : undefined;
    if (h?.town || !row.place.id || (!h && !row.tree?.place)) {
      skipped.push({ house: refOf(row), reasonCode: "house.town" });
      continue;
    }
    if (h && houseLocated(tree, h)) {
      skipped.push({ house: refOf(row), reasonCode: "house.located" });
      continue;
    }
    if (history.has(row.key) || (row.id && history.has(row.id))) {
      skipped.push({ house: refOf(row), reasonCode: "house.locate.history" });
      continue;
    }
    if (h && held.has(h.id)) {
      alive.push(h.id);
      continue;
    }
    if (h && !locateAgain(tree, h)) {
      skipped.push({ house: refOf(row), reasonCode: "house.locate.nonew" });
      continue;
    }
    take.push(row);
  }
  // the tasks to be made: by municipality, the room of its live ones not at work yet first
  let tasks = 0;
  const byTown = new Map<string, number>();
  for (const r of take) byTown.set(r.place.id!, (byTown.get(r.place.id!) ?? 0) + 1);
  for (const [place, n] of byTown) {
    const room = live
      .filter((t) => t.state === "open" && housesOfTask(t).some((id) => tree.get<House>(id)?.place === place))
      .reduce((s, t) => s + Math.max(0, LOCATE_MAX - housesOfTask(t).length), 0);
    tasks += Math.ceil(Math.max(0, n - room) / LOCATE_MAX);
  }
  const per = perSession(tree, (t) => !!t.lookLocate, LOCATE_MINUTES);
  return { houses: take.map(refOf), alive, skipped, tasks, estimate: times(per, tasks), rows: take };
}

/**
 * Where houses stand asked for (strom house locate, the bridge's POST /houses/locate): the tasks finding it, one a
 * municipality (up to LOCATE_MAX houses, by their streets), on top of the queue — one alive joined or moved there —, no
 * agent started; the searches for their pictures already waiting for them stay so. Inside the lock.
 */
export function askHousesLocate(tree: Tree, refs: string[]): { locate: { task: string; houses: string[]; made: boolean }[]; skipped: BulkSkip[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const plan = planLocate(tree, refs, rows);
    const records = [...plan.rows.map((r) => recordOf(tree, r)), ...plan.alive.map((id) => tree.get<House>(id)).filter((h): h is House => !!h)];
    const locate = records.length ? locateHouses(tree, records, { at: new Date().toISOString(), only: true }) : [];
    // one alive and already holding the house: given back as such (made false), moved on top by locateHouses
    for (const id of plan.alive)
      if (!locate.some((l) => l.houses.includes(id))) {
        const t = liveLocate(tree).find((x) => housesOfTask(x).includes(id));
        if (t) {
          const had = locate.find((l) => l.task === t.id && !l.made);
          if (had) had.houses.push(id);
          else locate.push({ task: t.id, houses: [id], made: false });
        }
      }
    // looked for and not found, nothing new known since (house.locate.nonew): the person sets it by hand — its task by
    // hand there, made where an older strom made none (spec 145 T31 Z3)
    for (const sk of plan.skipped) if (sk.reasonCode === "house.locate.nonew") locateHand(tree, sk.house);
    return { locate, skipped: plan.skipped };
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// The history of houses (spec 145 T18 2): the houses with none, neighbouring houses of one family together.

interface RequestPlan extends BulkPlan {
  /** The houses of each task to be made, in the order asked: the first and its neighbours of one family. */
  groups: string[][];
  /** The municipalities' skeletons to be made before their houses. */
  towns: number;
  /** The houses whose task is alive, as their rows (moved where asked). */
  aliveRows: HouseRow[];
  groupRows: HouseRow[][];
}

/** A live task of the history of a house. */
const liveHouseTask = (tasks: Task[], row: HouseRow) => tasks.find((t) => !t.retracted && LIVE.has(t.state) && houseWork(t) === "house" && housesOfTask(t).some((h) => h === row.id || h === row.key));

/**
 * Which houses would be researched: only a house where somebody of the tree lived (house.unknown), its municipality a
 * place record (house.town), its history not researched yet (house.done: a task of its history done — a done search
 * for its picture or its point is none —; asked again only one by one). One whose task is
 * alive: alive. The others in tasks as the research groups them by itself: the first asked, with up to HOUSE_GROUP_MAX −
 * 1 more of the same municipality where the same family lived (a surname shared) — neighbouring houses in one session,
 * as one house asked with them. Each municipality with no skeleton, done or begun: one before its houses.
 */
function planRequest(tree: Tree, refs: string[], rows: HouseRow[]): RequestPlan {
  const found = lookUp(tree, refs, rows);
  const skipped = [...found.skipped];
  const tasks = tree.list<Task>("task");
  const researched = historyDone(tree);
  const take: HouseRow[] = [];
  const aliveRows: HouseRow[] = [];
  for (const row of found.rows) {
    if (!row.tree?.persons.size) {
      skipped.push({ house: refOf(row), reasonCode: "house.unknown" });
      continue;
    }
    if (!row.place.id) {
      skipped.push({ house: refOf(row), reasonCode: "house.town" });
      continue;
    }
    if (liveHouseTask(tasks, row)) {
      aliveRows.push(row);
      continue;
    }
    if (researched.has(row.key) || (row.id && researched.has(row.id))) {
      skipped.push({ house: refOf(row), reasonCode: "house.done" });
      continue;
    }
    take.push(row);
  }
  const names = new Map(take.map((r) => [r.key, surnames(tree, [...r.tree!.persons])]));
  const taken = new Set<string>();
  const groupRows: HouseRow[][] = [];
  for (const r of take) {
    if (taken.has(r.key)) continue;
    const mine = names.get(r.key)!;
    const group = [r, ...take.filter((b) => b !== r && !taken.has(b.key) && b.place.id === r.place.id && [...names.get(b.key)!].some((n) => mine.has(n))).slice(0, HOUSE_GROUP_MAX - 1)];
    for (const g of group) taken.add(g.key);
    groupRows.push(group);
  }
  const towns = new Set([...groupRows.map((g) => g[0]!.place.id!), ...aliveRows.map((r) => r.place.id!)].filter((p) => !townBegun(tree, p))).size;
  const est = houseEstimate(tree);
  const house = { ...est.perHouse, measured: est.perHouse.usd !== undefined };
  const town = { ...est.perTown, measured: est.perTown.usd !== undefined };
  const a = times(house, groupRows.length);
  const b = times(town, towns);
  const priced = (groupRows.length === 0 || house.usd !== undefined) && (towns === 0 || town.usd !== undefined) && groupRows.length + towns > 0;
  return {
    houses: take.map(refOf),
    alive: aliveRows.map(refOf),
    skipped,
    tasks: groupRows.length,
    groups: groupRows.map((g) => g.map(refOf)),
    towns,
    estimate: { minutes: a.minutes + b.minutes, ...(priced ? { usd: Math.round(((a.usd ?? 0) + (b.usd ?? 0)) * 100) / 100 } : {}), measured: house.measured },
    aliveRows,
    groupRows,
  };
}

/**
 * The history of several houses asked for (strom house request with several houses or --town, the bridge's POST
 * /houses/request {houses}): each group of the plan its task (askHouse: its municipality's skeleton before it), each
 * live one given back — on top of the queue in the order asked where `top` (the app's "To the top of the queue"), else
 * asked in the queue's own order; no agent started. Inside the lock.
 */
export function askHousesRequest(
  tree: Tree,
  refs: string[],
  opts: { top?: boolean } = {},
): { tasks: { task: string; houses: string[]; made: boolean }[]; towns: { task: string; town: string }[]; skipped: BulkSkip[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const plan = planRequest(tree, refs, rows);
    const asks = [...plan.groupRows, ...plan.aliveRows.map((r) => [r])];
    // order asked: the first asked first (with top the newest "next" leads); a municipality's skeleton raised by the first
    // of its houses last, so it goes before all of them
    const order = new Map<string, number>(refs.map((r, i) => [r.normalize("NFC").trim(), i]));
    const pos = (g: HouseRow[]) => Math.min(...g.map((r) => order.get(r.id ?? "") ?? order.get(r.key) ?? refs.length));
    asks.sort((x, y) => pos(x) - pos(y));
    const base = Date.now();
    const done: { task: string; houses: string[]; made: boolean; town?: string; i: number }[] = [];
    for (let i = asks.length - 1; i >= 0; i--) {
      const g = asks[i]!;
      const at = new Date(base + 2 * (asks.length - i)).toISOString();
      const out = askHouse(tree, refOf(g[0]!), g.slice(1).map(refOf), undefined, { top: opts.top === true, at, rows });
      done.push({ task: out.task, houses: out.houses, made: out.made, ...(out.town ? { town: out.town } : {}), i });
    }
    done.sort((x, y) => x.i - y.i);
    // houses of one task alive given back once
    const once = done.filter((d, k) => done.findIndex((e) => e.task === d.task) === k);
    const towns = new Map<string, string>();
    for (const d of once) if (d.town && !towns.has(d.town)) towns.set(d.town, townOfTask(tree.get<Task>(d.town)!) ?? "");
    return {
      tasks: once.map(({ task, houses, made }) => ({ task, houses, made })),
      towns: [...towns].map(([task, town]) => ({ task, town })),
      skipped: plan.skipped,
    };
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// The stories of houses (spec 145 T18 3): the houses with a record and no story yet.

/**
 * Which houses would get their story: only a house with a record (house.story.none: nothing of it written), none with
 * a story already, a draft or approved (house.story.has: a new version asked one by one), none whose history was not
 * researched yet (house.story.early: no task of its history done; one by one it is asked whatever it tells). One whose
 * story's task is alive: alive.
 */
function planStory(tree: Tree, refs: string[], rows: HouseRow[]): BulkPlan & { rows: HouseRow[]; aliveRows: HouseRow[] } {
  const found = lookUp(tree, refs, rows);
  const skipped = [...found.skipped];
  const all = tree.list<Task>("task").filter((t) => !t.retracted);
  const live = new Set(all.filter((t) => LIVE.has(t.state)).map((t) => houseStoryOf(t)).filter(Boolean));
  const researched = historyDone(tree);
  const take: HouseRow[] = [];
  const aliveRows: HouseRow[] = [];
  for (const row of found.rows) {
    const h = row.id ? tree.get<House>(row.id) : undefined;
    if (!h || h.town) {
      skipped.push({ house: refOf(row), reasonCode: "house.story.none" });
      continue;
    }
    if (live.has(h.id)) {
      aliveRows.push(row);
      continue;
    }
    if (h.story) {
      skipped.push({ house: h.id, reasonCode: "house.story.has" });
      continue;
    }
    if (!researched.has(h.id)) {
      skipped.push({ house: h.id, reasonCode: "house.story.early" });
      continue;
    }
    take.push(row);
  }
  const per = perSession(tree, (t) => !!houseStoryOf(t), STORY_MINUTES);
  return { houses: take.map(refOf), alive: aliveRows.map(refOf), skipped, tasks: take.length, estimate: times(per, take.length), rows: take, aliveRows };
}

/**
 * The stories of several houses asked for (strom house story with several houses or --town, the bridge's POST
 * /houses/story {houses}): each its task on top of the queue in the order asked (one alive moved there), no agent
 * started. Inside the lock.
 */
export function askHousesStory(tree: Tree, refs: string[]): { tasks: { house: string; task: string; made: boolean }[]; skipped: BulkSkip[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive writes nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const plan = planStory(tree, refs, rows);
    const order = new Map<string, number>(refs.map((r, i) => [r.normalize("NFC").trim(), i]));
    const asks = [...plan.rows, ...plan.aliveRows].sort((x, y) => (order.get(x.id!) ?? order.get(x.key) ?? refs.length) - (order.get(y.id!) ?? order.get(y.key) ?? refs.length));
    const base = Date.now();
    const tasks = asks.map((r, i) => askHouseStory(tree, r.id!, { at: new Date(base + (asks.length - i)).toISOString(), rows }));
    return { tasks: tasks.map(({ house, task, made }) => ({ house, task, made })), skipped: plan.skipped };
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// The history of houses extended (spec 145 T35): the houses whose history was researched, one holder further.

/**
 * Which houses would have their history extended `dir`: as extendCheck says of each (house.unknown, house.town,
 * house.unresearched, house.window.none: nothing further that way); one whose task of history is alive: alive. Each
 * house its own task, as one researched.
 */
function planExtend(tree: Tree, refs: string[], rows: HouseRow[], dir: ExtendDir): BulkPlan & { rows: HouseRow[]; aliveRows: HouseRow[] } {
  const found = lookUp(tree, refs, rows);
  const skipped = [...found.skipped];
  const take: HouseRow[] = [];
  const aliveRows: HouseRow[] = [];
  for (const row of found.rows) {
    const check = extendCheck(tree, row, dir);
    if ("reasonCode" in check) skipped.push({ house: refOf(row), reasonCode: check.reasonCode });
    else (check.live ? aliveRows : take).push(row);
  }
  const est = houseEstimate(tree);
  const per = { ...est.perHouse, measured: est.perHouse.usd !== undefined };
  return { houses: take.map(refOf), alive: aliveRows.map(refOf), skipped, tasks: take.length, estimate: times(per, take.length), rows: take, aliveRows };
}

/**
 * The history of several houses extended (strom house extend with several houses or --town, the bridge's POST
 * /houses/extend {houses}): each its task (one alive given back) — on top of the queue in the order asked where `top`,
 * else in the queue's own order; no agent started. Inside the lock.
 */
export function askHousesExtend(tree: Tree, refs: string[], dir: ExtendDir, opts: { top?: boolean } = {}): { tasks: { house: string; task: string; dir: ExtendDir; made: boolean }[]; skipped: BulkSkip[] } {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing", { code: "house.archive" });
  return tree.withTreeLock(() => {
    const rows = houseRows(tree, { on: true });
    const plan = planExtend(tree, refs, rows, dir);
    const order = new Map<string, number>(refs.map((r, i) => [r.normalize("NFC").trim(), i]));
    const pos = (r: HouseRow) => order.get(r.id ?? "") ?? order.get(r.key) ?? refs.length;
    const asks = [...plan.rows, ...plan.aliveRows].sort((x, y) => pos(x) - pos(y));
    const base = Date.now();
    const tasks: { house: string; task: string; dir: ExtendDir; made: boolean }[] = [];
    for (let i = asks.length - 1; i >= 0; i--) tasks.unshift(askHouseExtend(tree, refOf(asks[i]!), dir, { top: opts.top === true, at: new Date(base + 2 * (asks.length - i)).toISOString(), rows }));
    return { tasks, skipped: plan.skipped };
  });
}

/**
 * What a request of several houses would do, nothing written (the bridge's preview: true, the terminal's question):
 * the houses, those alive already, those left out and why, the tasks and what they take. request: its groups and the
 * municipalities' skeletons too.
 */
export function previewHouses(tree: Tree, kind: BulkKind, refs: string[], dir: ExtendDir = "both"): BulkPlan & { groups?: string[][]; towns?: number } {
  const rows = houseRows(tree, { on: true });
  if (kind === "extend") {
    const { rows: _r, aliveRows: _a, ...p } = planExtend(tree, refs, rows, dir);
    return p;
  }
  if (kind === "locate") {
    const { rows: _r, ...p } = planLocate(tree, refs, rows);
    return p;
  }
  if (kind === "request") {
    const { aliveRows: _a, groupRows: _g, ...p } = planRequest(tree, refs, rows);
    return p;
  }
  const { rows: _r, aliveRows: _a, ...p } = planStory(tree, refs, rows);
  return p;
}

