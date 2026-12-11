// Many tasks of the queue changed at once by the person (spec 180 K1, the Strom app's selection; strom task bulk, POST
// <token>/queue {do, tasks[]}): their own turn (next, last, default, a turn put back as it was) or their state (put
// aside, given up, brought back) — what strom task order|park|drop|wake does for one, for each of them, as one logged
// operation: one commit, one line of the history ("12 tasks next"). A task the change does not take (at work, not in
// a state it takes, waiting for the person's decision about an archive, none) is skipped and said with the code the
// bridge gives for one; the others are written. "next" keeps the order given: the first of the list first, all of
// them before the tasks put next before (the last chosen first, core/queue.ts).

import { now, type Tree } from "./tree.ts";
import { normId } from "./records.ts";
import { UsageError } from "./errors.ts";
import { restoredTurn, turnWas } from "./queue.ts";
import type { Session, Task } from "./model.ts";

/** At most so many tasks in one bulk change (as the history's bulk, HISTORY_BULK_MAX). */
export const BULK_TASKS_MAX = 500;

export const BULK_DO = ["next", "last", "default", "restore", "park", "drop", "wake"] as const;
export type BulkDo = (typeof BULK_DO)[number];

/** A task named for a bulk change; with restore its turn as it was (none: back to the queue's order). */
export interface BulkItem {
  id: string;
  turn?: { do: "next" | "last"; at: string };
}

export interface BulkDone {
  task: string;
  /** Its state now. */
  state: Task["state"];
  /** Before: its own turn ({} or {own, at}, as strom task order gives it) — or, for a change of state, its state. */
  was: { own?: "next" | "last"; at?: string } | { state: Task["state"] };
}

export interface BulkSkipped {
  task: string;
  /** queue.none (no task, or none of the queue), queue.doing (at work), queue.state (not in a state it takes), queue.permission (put aside for the decision about an archive). */
  code: "queue.none" | "queue.doing" | "queue.state" | "queue.permission";
  state?: Task["state"];
  hosts?: string[];
}

/**
 * The tasks named (each a line or an argument: T…, with restore T…=<next|last>@<ISO time> for its turn as it was, a
 * bare T… for none), each once in the order given — or why not (the call's: nothing is written).
 */
export function bulkItems(how: BulkDo, words: string[], nowMs = Date.now()): BulkItem[] | { bad: string } {
  const out: BulkItem[] = [];
  const seen = new Set<string>();
  for (const raw of words) {
    const word = raw.trim();
    if (!word) continue;
    const eq = word.indexOf("=");
    const ref = eq < 0 ? word : word.slice(0, eq);
    if (!/^[Tt]?\d{1,9}$/u.test(ref)) return { bad: `"${word.slice(0, 40)}" is no task ID (T…)` };
    const id = normId(/^\d/u.test(ref) ? `T${ref}` : ref.toUpperCase(), "task");
    let turn: BulkItem["turn"];
    if (eq >= 0) {
      if (how !== "restore") return { bad: `"${word.slice(0, 40)}": a turn (=next@<time>) only with restore` };
      const spec = word.slice(eq + 1);
      const at = spec.indexOf("@");
      const r = restoredTurn(at < 0 ? spec : spec.slice(0, at), at < 0 ? undefined : spec.slice(at + 1), nowMs);
      if ("bad" in r) return { bad: `${id}: ${r.bad}` };
      turn = r;
    }
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ id, ...(turn ? { turn } : {}) });
  }
  if (!out.length) return { bad: "no task named" };
  if (out.length > BULK_TASKS_MAX) return { bad: `${out.length} tasks: at most ${BULK_TASKS_MAX} at once` };
  return out;
}

/**
 * A task in another state, as strom task park|drop|wake|done… writes it (commands/tasks.ts stateChange): what belongs
 * to the state it leaves goes with it.
 */
export function stateChanged(t: Task, state: Task["state"], fields: Partial<Task>, reason: string | undefined): Task {
  const next: Task = { ...t, state, ...fields };
  // a refusal park of strom run (parkedFor) goes with any change of the state
  delete next.parkedFor;
  if (state !== "dropped" || !fields.droppedBy) delete next.droppedBy;
  if (state !== "parked") {
    delete next.parkedUntil;
    delete next.parkedReason;
  } else if (reason) next.parkedReason = reason;
  // the archive's decision it waited for goes with any change but the one that says it
  if (!fields.awaitsPermission) delete next.awaitsPermission;
  // the agent's browser it waited for goes with any change but the one that says it
  if (!fields.awaitsBrowser) delete next.awaitsBrowser;
  if (state !== "waiting") {
    delete next.waitingOn;
    delete next.awaits;
    delete next.awaitsCheck;
    delete next.wait;
    delete next.sent;
  } else {
    // set waiting (again): what it waits for now, nothing of an earlier wait — a request sent went with it
    if (!fields.awaits) delete next.awaits;
    if (!fields.awaitsCheck) delete next.awaitsCheck;
    if (!fields.wait) delete next.wait;
    if (!fields.sent) delete next.sent;
  }
  return next;
}

/** The states each change of state takes a task from (as the bridge's POST /queue/<T…>). */
const FROM: Record<"park" | "drop" | "wake", Task["state"][]> = { park: ["open"], drop: ["open", "parked"], wake: ["parked", "dropped"] };

/** How a line of the history says a bulk change (its summary begins so; core/changelog.ts folds it into one line). */
export const BULK_SUMMARY = /^bulk (next|last|default|restore|park|drop|wake): (\d+) /u;

/**
 * The bulk change written, as one operation (one commit): the tasks it took, those it skipped and why. With `person`
 * a task given up is the person's (droppedBy, as strom task drop from their terminal or the app). Nothing taken:
 * nothing written. Call with the tree's lock free or held (it takes it).
 */
export function bulkQueue(
  tree: Tree,
  how: BulkDo,
  items: BulkItem[],
  opts: { reason?: string; until?: string; person?: boolean; nowMs?: number } = {},
): { done: BulkDone[]; skipped: BulkSkipped[] } {
  if (how === "park" && opts.until !== undefined && !/^\d{4}-\d{2}-\d{2}$/u.test(opts.until)) throw new UsageError("--until must be YYYY-MM-DD", { code: "queue.body" });
  if ((how === "park" || how === "drop" || how === "wake") && !opts.reason?.trim()) throw new UsageError("--reason is required", { code: "queue.body" });
  return tree.withTreeLock(() => {
    const done: BulkDone[] = [];
    const skipped: BulkSkipped[] = [];
    const changed: Task[] = [];
    const stamp = now();
    const ended = tree.list<Session>("session").filter((s) => s.state !== "open" && s.task);
    const order = how === "next" || how === "last" || how === "default" || how === "restore";
    const taken = items.flatMap((it) => {
      const t = tree.get<Task>(it.id);
      if (!t || t.type !== "task" || t.retracted) {
        skipped.push({ task: it.id, code: "queue.none" });
        return [];
      }
      if (t.state === "doing") {
        skipped.push({ task: t.id, code: "queue.doing", state: t.state });
        return [];
      }
      if (order) {
        if (t.state !== "open") {
          skipped.push({ task: t.id, code: "queue.none", state: t.state });
          return [];
        }
        return [{ it, t }];
      }
      const verb = how as "park" | "drop" | "wake";
      // a new wording proposed for a transcript: the person's decision takes it up, never a wake
      if (!FROM[verb].includes(t.state) || (verb === "wake" && t.proposal)) {
        skipped.push({ task: t.id, code: "queue.state", state: t.state });
        return [];
      }
      // put aside for the person's decision about an archive: that decision brings it back (the computer's)
      if (verb === "wake" && t.awaitsPermission) {
        skipped.push({ task: t.id, code: "queue.permission", state: t.state, hosts: t.awaitsPermission.hosts });
        return [];
      }
      return [{ it, t }];
    });
    // next in the order given: the first the newest choice (the last chosen first), all of them after any choice before
    const nowMs = opts.nowMs ?? Date.now();
    let top = nowMs;
    if (how === "next") {
      const ids = new Set(taken.map((x) => x.t.id));
      const before = tree.list<Task>("task").filter((x) => !ids.has(x.id) && (x.state === "open" || x.state === "doing") && x.queueAt?.do === "next").map((x) => Date.parse(x.queueAt!.at));
      top = Math.max(nowMs, ...before.filter((ms) => !Number.isNaN(ms)).map((ms) => ms + taken.length));
    }
    for (const [i, { it, t }] of taken.entries()) {
      if (order) {
        const { queueAt: _old, ...rest } = t;
        const turn = how === "restore" ? it.turn : how === "default" ? undefined : { do: how as "next" | "last", at: new Date(how === "next" ? top - i : nowMs).toISOString() };
        changed.push({ ...rest, ...(turn ? { queueAt: turn } : {}), updated: stamp } as Task);
        done.push({ task: t.id, state: t.state, was: turnWas(t, ended) });
        continue;
      }
      const state: Task["state"] = how === "park" ? "parked" : how === "drop" ? "dropped" : "open";
      const fields: Partial<Task> = how === "park" && opts.until ? { parkedUntil: opts.until } : how === "drop" && opts.person ? { droppedBy: "person" } : {};
      changed.push({ ...stateChanged(t, state, fields, opts.reason?.trim()), updated: stamp });
      done.push({ task: t.id, state, was: { state: t.state } });
    }
    if (!changed.length) return { done, skipped };
    const op = order ? "task.order" : `task.${how}`;
    const ids = changed.map((t) => t.id);
    const said: Record<BulkDo, string> = {
      next: "next in the queue in the order given, the person's choice",
      last: "last in the queue, the person's choice",
      default: "back to the queue's order",
      restore: "their turn in the queue as it was, the person's choice",
      park: "put aside",
      drop: "given up",
      wake: "back in the queue",
    };
    const named = ids.length > 12 ? `${ids.slice(0, 12).join(", ")} …` : ids.join(", ");
    tree.putMany(changed, [], { op, targets: ids, summary: `bulk ${how}: ${ids.length} tasks ${said[how]} (${named})`, ...(opts.reason?.trim() && !order ? { reason: opts.reason.trim() } : {}) });
    return { done, skipped };
  });
}
