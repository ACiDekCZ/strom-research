// Several tasks handed over as one file (spec 201 U7): which of them can go and why each other cannot, a whole line of
// the research, how big each would be alone. One of them at most says why it stays; the others go without it.

import { ofResearch } from "./directions.ts";
import { StromError, UsageError } from "./errors.ts";
import { assertHandable, assertHandsOver, beforeHanded, HAND_TASKS_MAX, tooManyTasks } from "./handover.ts";
import { idOrder } from "./idorder.ts";
import type { Research, Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { heldError, othersAtWork } from "./session.ts";
import { cutTasks, livingOfTree, whyNotCut, type TaskCut } from "./taskcut.ts";
import { packTask, type PackOptions, type TaskPack } from "./taskpack.ts";
import type { Tree } from "./tree.ts";

/** A task that cannot go, and why. */
export interface HandRefused {
  task: string;
  error: StromError;
}

/** Of several none can go. */
export class HandNone extends UsageError {
  readonly refused: readonly HandRefused[];
  constructor(refused: readonly HandRefused[]) {
    super(refused.length ? `none of these ${refused.length} tasks can be handed over: ${refused.map((r) => r.error.message).join("; ")}` : "no task is ahead there", {
      hint: "strom task list", code: refused.length ? "task.hand-none" : "task.hand-empty", params: { n: String(refused.length) }, details: { refused: refused.map((r) => ({ task: r.task, code: r.error.code, message: r.error.message })) },
    });
    this.refused = refused;
  }
}

export interface HandCut {
  cut: TaskCut;
  refused: HandRefused[];
}

/** The tasks of a line of the research that are ahead still: those that cannot go say why (cutHandable). */
export function lineTasks(tree: Tree, research: string): string[] {
  const line = tree.get<Research>(research);
  const mine = line?.type === "research" ? ofResearch(tree, line) : (t: Task) => t.research === research;
  return tree.list<Task>("task")
    .filter((t) => !t.retracted && !["done", "dropped", "parked"].includes(t.state) && mine(t))
    .map((t) => t.id).sort(idOrder);
}

/** Why each task cannot be handed over: its state, a session that works on it, nothing its work could begin with. */
export function whyNotHanded(tree: Tree, env: Env, ids: readonly string[], o: Pick<PackOptions, "audience"> & { again?: string }): HandRefused[] {
  assertHandsOver(tree);
  const living = livingOfTree(tree);
  const held = new Map(othersAtWork(tree, env).sessions.flatMap((s) => (s.task ? [[s.task, s] as const] : [])));
  return ids.flatMap((id): HandRefused[] => {
    try {
      const t = tree.get<Task>(id);
      if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id, task: id } });
      if (held.has(id)) throw heldError(tree, held.get(id)!, id);
      assertHandable(o.again !== undefined && t.handed?.id === o.again ? beforeHanded(t) : t);
    } catch (e) {
      if (!(e instanceof StromError)) throw e;
      return [{ task: id, error: e }];
    }
    const no = whyNotCut(tree, id, { audience: o.audience }, living);
    return no ? [{ task: id, error: no }] : [];
  });
}

/** What of the tasks goes as one file, those that cannot left out; refused when none can. */
export function cutHandable(tree: Tree, env: Env, given: readonly string[], o: PackOptions & { again?: string }): HandCut {
  const ids = [...new Set(given)];
  if (ids.length > HAND_TASKS_MAX) throw tooManyTasks(ids.length);
  const refused = whyNotHanded(tree, env, ids, o);
  let can = ids.filter((id) => !refused.some((r) => r.task === id));
  const living = o.living ?? livingOfTree(tree);
  let cut: TaskCut | undefined;
  if (can.length) {
    try {
      cut = cutTasks(tree, can, { ...o, living });
    } catch (e) {
      // a record that is not in order: only the tasks that need it stay
      if (can.length < 2 || !(e instanceof StromError) || e.code !== "task.hand-record") throw e;
      for (const id of can) {
        try {
          cutTasks(tree, [id], { audience: o.audience, living, ...(o.shared ? { shared: o.shared } : {}) });
        } catch (x) {
          if (!(x instanceof StromError) || x.code !== "task.hand-record") throw x;
          refused.push({ task: id, error: x });
        }
      }
      const left = can.filter((id) => !refused.some((r) => r.task === id));
      if (left.length === can.length) throw e;
      can = left;
      if (can.length) cut = cutTasks(tree, can, { ...o, living });
    }
  }
  refused.sort((a, b) => ids.indexOf(a.task) - ids.indexOf(b.task));
  if (cut) return { cut, refused };
  if (refused.length === 1) throw refused[0]!.error;
  throw new HandNone(refused);
}

/** What would go with each task, each handed over alone: with what the person added or left out of it. */
export function eachAlone(tree: Tree, ids: readonly string[], o: Omit<PackOptions, "cut">): Map<string, TaskPack> {
  const how = { ...o, living: o.living ?? livingOfTree(tree) };
  return new Map(ids.map((id) => {
    const cut = cutTasks(tree, [id], { ...how, with: [] });
    // (an image added may be another task's)
    const picks = cut.left.filter((l) => o.with?.includes(l.id)).map((l) => l.id);
    return [id, packTask(tree, id, { ...how, cut: picks.length ? cutTasks(tree, [id], { ...how, with: picks }) : cut })];
  }));
}

/** What more than one of them needs: it goes once. */
export function sharedOf(each: ReadonlyMap<string, TaskPack>): { people: number; sources: number; scans: number } {
  const twice = (of: (p: TaskPack) => string[]): number => {
    const n = new Map<string, number>();
    for (const p of each.values()) for (const id of new Set(of(p))) n.set(id, (n.get(id) ?? 0) + 1);
    return [...n.values()].filter((x) => x > 1).length;
  };
  return {
    people: twice((p) => [...p.cut.whole, ...p.cut.named]),
    sources: twice((p) => p.cut.records.filter((r) => r.type === "source").map((r) => r.id)),
    scans: twice((p) => p.cut.files.map((f) => f.id)),
  };
}

/** By how much smaller the file of them all is without each: its images nobody else needs. The biggest first. */
export function savedBy(each: ReadonlyMap<string, TaskPack>): { task: string; bytes: number }[] {
  const of = new Map<string, Set<string>>();
  for (const [task, p] of each) for (const f of p.cut.files) of.set(f.sha, (of.get(f.sha) ?? new Set()).add(task));
  return [...each].map(([task, p]) => ({ task, bytes: [...new Map(p.cut.files.filter((f) => of.get(f.sha)!.size === 1).map((f) => [f.sha, f.bytes])).values()].reduce((n, x) => n + x, 0) }))
    .sort((a, b) => b.bytes - a.bytes || idOrder(a.task, b.task));
}
