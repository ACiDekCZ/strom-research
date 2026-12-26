// What the research of a house went through in time (spec 145 T35): its window — the family's time there (the facts of
// the tree's people) with its holders and residents then, one holder before and one after. Written when a task of its
// history closes done and only ever widened; a task of its history that only extends it (Task.extend) goes one holder
// further into the past or the future, never inside it again. A house researched before (no window written) has one
// computed when read, never written: that research was not bounded, nothing further either way.

import type { House, Session, Task } from "./model.ts";
import { housesOfTask, houseWork, setHouse, type HouseRow } from "./houses.ts";
import { HOUSE_AGE } from "./houseauto.ts";
import { actsAsArchive } from "./state.ts";
import { now, type Tree } from "./tree.ts";

/** Which way a house's window is extended. */
export type ExtendDir = NonNullable<Task["extend"]>;
export const EXTEND_DIRS = ["past", "future", "both"] as const;

/** A house's window as it holds now: written, or computed for a house researched before T35 (computed). */
export interface HouseWindow {
  from: number;
  to: number;
  past?: "none";
  future?: "none";
  computed?: true;
}

const LIVE = new Set<Task["state"]>(["open", "doing", "parked", "waiting"]);

/** The year of a date as written ("1858", "1868-05", "ABT 1870"): its first number of three or four digits. */
export function yearIn(date: string | undefined): number | undefined {
  const m = date ? /(?<![0-9])([0-9]{3,4})(?![0-9])/u.exec(date) : null;
  return m ? Number(m[1]) : undefined;
}

const ofRow = (row: Pick<HouseRow, "id" | "key">) => (t: Task) => housesOfTask(t).some((h) => h === row.id || h === row.key);

/** Whether a task of the house's history (or a takeover of it) is done: its history researched. */
export function historyDoneOf(tree: Tree, row: Pick<HouseRow, "id" | "key">): boolean {
  return tree.list<Task>("task").some((t) => !t.retracted && t.state === "done" && (houseWork(t) === "house" || houseWork(t) === "takeover") && ofRow(row)(t));
}

/** The live task of the house's history (its research, or one extending it). */
export function liveHistoryOf(tree: Tree, row: Pick<HouseRow, "id" | "key">): Task | undefined {
  return tree.list<Task>("task").find((t) => !t.retracted && LIVE.has(t.state) && houseWork(t) === "house" && ofRow(row)(t));
}

/** The years of a house's holders and residents (from, until), of those given. */
function itemYears(items: { from?: string; to?: string }[]): number[] {
  return items.flatMap((x) => [yearIn(x.from), yearIn(x.to)]).filter((y): y is number => y !== undefined);
}

/** Nothing later of a house is looked for once its window reaches the last HOUSE_AGE years (today's holders never). */
const futureClosed = (to: number): boolean => to >= new Date().getFullYear() - HOUSE_AGE;

/**
 * A house's window now: the one written, or — a house whose history was researched before T35 — the span of the family's
 * facts and of all its holders and residents, nothing further either way (that research was not bounded). None for a
 * house whose history was not researched, a municipality's record, a house of the tree's facts alone.
 */
export function houseWindowOf(tree: Tree, row: HouseRow): HouseWindow | undefined {
  const h = row.id ? tree.get<House>(row.id) : undefined;
  if (!h || h.retracted || h.town) return undefined;
  if (h.window) {
    const { from, to, past, future } = h.window;
    return { from, to, ...(past ? { past } : {}), ...(future === "none" || futureClosed(to) ? { future: "none" as const } : {}) };
  }
  if (!historyDoneOf(tree, row)) return undefined;
  const years = [...(row.years ? [row.years.from, row.years.to] : []), ...itemYears([...h.holders, ...h.residents])];
  if (!years.length) return undefined;
  return { from: Math.min(...years), to: Math.max(...years), past: "none", future: "none", computed: true };
}

/**
 * The way a house's window can still be extended as asked: both narrowed to the one still open; none where nothing
 * further is that way (past|future none, both: each).
 */
export function extendWay(win: HouseWindow, dir: ExtendDir): ExtendDir | undefined {
  const past = (dir === "past" || dir === "both") && win.past !== "none";
  const future = (dir === "future" || dir === "both") && win.future !== "none";
  return past && future ? "both" : past ? "past" : future ? "future" : undefined;
}

/**
 * A house's window for the app (GET /houses/<ref>, strom house show; feature house.window): from, to, past|future more
 * or none, and its live task extending it (extending: dir, queued|running|waiting, task) — never in an archive.
 */
export function houseWindowView(tree: Tree, row: HouseRow): Record<string, unknown> | undefined {
  const win = houseWindowOf(tree, row);
  if (!win) return undefined;
  const live = actsAsArchive(tree) ? undefined : liveHistoryOf(tree, row);
  return {
    from: win.from,
    to: win.to,
    past: win.past ?? "more",
    future: win.future ?? "more",
    ...(live?.extend ? { extending: { dir: live.extend, status: live.state === "doing" ? "running" : live.state === "waiting" ? "waiting" : "queued", task: live.id } } : {}),
  };
}

/**
 * A task of houses' history closed done (spec 145 T35): each house's window written — the family's time there and the
 * years of the holders and residents written in the task's sessions, with the window it had, only ever widened; nothing
 * later once it reaches the last HOUSE_AGE years. Inside the lock (the caller's).
 */
export function recordWindows(tree: Tree, t: Task, rows: HouseRow[]): void {
  if (houseWork(t) !== "house") return;
  const since = (tree.list<Session>("session").filter((s) => s.task === t.id && !s.from).map((s) => s.started).sort()[0] ?? t.created).slice(0, 10);
  for (const id of housesOfTask(t)) {
    const h = tree.get<House>(id);
    if (!h || h.retracted || h.town) continue;
    const row = rows.find((r) => r.id === id);
    const found = itemYears([...h.holders, ...h.residents].filter((x) => (x.at ?? "") >= since));
    const prev = h.window;
    const years = [...(row?.years ? [row.years.from, row.years.to] : []), ...found, ...(prev ? [prev.from, prev.to] : [])];
    if (!years.length) continue;
    const from = Math.min(...years);
    const to = Math.max(...years);
    if (prev && prev.from === from && prev.to === to && (prev.future === "none" || !futureClosed(to))) continue;
    setHouse(
      tree,
      id,
      (x) => void (x.window = { from, to, ...(prev?.past ? { past: prev.past } : {}), ...(prev?.future === "none" || futureClosed(to) ? { future: "none" as const } : {}), at: now(), task: t.id }),
      `studied ${from}–${to}`,
    );
  }
}

/**
 * Nothing further of a house that way (strom house add window-end): its window's past or future none — the window as it
 * holds now kept (or begun from the family's time and the holders and residents written so far).
 */
export function endWindow(tree: Tree, row: HouseRow, dir: "past" | "future", task?: string): House {
  const h = tree.get<House>(row.id ?? "")!;
  const win = houseWindowOf(tree, row);
  const years = win ? [win.from, win.to] : [...(row.years ? [row.years.from, row.years.to] : []), ...itemYears([...h.holders, ...h.residents])];
  const from = Math.min(...years);
  const to = Math.max(...years);
  const past = dir === "past" || win?.past === "none";
  const future = dir === "future" || win?.future === "none";
  return setHouse(tree, h.id, (x) => void (x.window = { from, to, ...(past ? { past: "none" as const } : {}), ...(future ? { future: "none" as const } : {}), at: now(), ...(task ? { task } : {}) }), `nothing ${dir === "past" ? "earlier" : "later"} of it`);
}

/** Whether endWindow has years to bound the window by (the family's facts, its holders and residents, a window). */
export function windowYearsKnown(tree: Tree, row: HouseRow): boolean {
  const h = row.id ? tree.get<House>(row.id) : undefined;
  return !!h && (!!houseWindowOf(tree, row) || !!row.years || itemYears([...h.holders, ...h.residents]).length > 0);
}
