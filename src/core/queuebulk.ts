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
import { heldCauses, restoredTurn, turnWas } from "./queue.ts";
import { backAgain, causeOf, type Cause } from "./putaside.ts";
import { isHanded } from "./handover.ts";
import type { Session, Task } from "./model.ts";

/** At most so many tasks in one bulk change (as the history's bulk, HISTORY_BULK_MAX). */
export const BULK_TASKS_MAX = 500;

export const BULK_DO = ["next", "last", "default", "restore", "park", "drop", "wake"] as const;
export type BulkDo = (typeof BULK_DO)[number];

/** A task named for a bulk change; with restore its turn as it was (none: back to the queue's order). */
export interface BulkItem {
  id: string;
  turn?: { do: "next" | "last"; at: string };
  /** With restore: its state as it was before a change of state (park, drop, wake) — the was the change gave. */
  back?: StateWas;
}

/** The states a bulk change of state leaves a task in, or takes it from — what restore takes it back to. */
const BACK_STATES = ["open", "parked", "dropped"] as const;

/** At most so many characters of the reason a task was put aside, given back (as the bridge's QUEUE_REASON_MAX). */
const BACK_REASON_MAX = 300;

/**
 * A task's state before a change of state, as restore takes it back exactly: put aside — until a date (parkedUntil),
 * the reason (parkedReason); given up by the person (droppedBy). What a park of strom run's own (parkedFor) or a
 * decision about an archive (awaitsPermission) puts aside is not given back: such a task is no part of a bulk wake.
 */
export interface StateWas {
  state: (typeof BACK_STATES)[number];
  until?: string;
  reason?: string;
  by?: "person";
}

/** A task's state as a change of state's was says it (what restore takes). */
function stateWas(t: Task): StateWas | { state: Task["state"] } {
  if (t.state === "parked") return { state: "parked", ...(t.parkedUntil ? { until: t.parkedUntil } : {}), ...(t.parkedReason ? { reason: t.parkedReason } : {}) };
  if (t.state === "dropped") return { state: "dropped", ...(t.droppedBy ? { by: t.droppedBy } : {}) };
  return { state: t.state };
}

/**
 * A word of restore given as JSON (a line of --tasks-from, the bridge's was[]): {"task": "T…", "state"?, "until"?,
 * "reason"?, "by"?, "own"?, "at"?} — a state as a change of state's was gave it, a turn as an order's was gave it.
 */
function backItem(word: string, nowMs: number): BulkItem | { bad: string } {
  let x: unknown;
  try {
    x = JSON.parse(word);
  } catch {
    return { bad: `"${word.slice(0, 40)}" is no JSON` };
  }
  const shape = `{"task": "T…", "state"?: "open"|"parked"|"dropped", "until"?: "YYYY-MM-DD", "reason"?: "…", "by"?: "person", "own"?: "next"|"last", "at"?: "<ISO time>"}`;
  if (!x || typeof x !== "object" || Array.isArray(x)) return { bad: shape };
  const o = x as Record<string, unknown>;
  if (Object.keys(o).some((k) => !["task", "state", "until", "reason", "by", "own", "at"].includes(k))) return { bad: shape };
  if (typeof o.task !== "string" || !/^[Tt]?\d{1,9}$/u.test(o.task)) return { bad: shape };
  const id = normId(/^\d/u.test(o.task) ? `T${o.task}` : o.task.toUpperCase(), "task");
  let back: StateWas | undefined;
  if (o.state !== undefined) {
    if (!(BACK_STATES as readonly unknown[]).includes(o.state)) return { bad: `${id}: the state is one of ${BACK_STATES.join(", ")}` };
    const state = o.state as StateWas["state"];
    if (o.until !== undefined && (state !== "parked" || typeof o.until !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(o.until))) return { bad: `${id}: until (YYYY-MM-DD) only with parked` };
    if (o.reason !== undefined && (state !== "parked" || typeof o.reason !== "string" || [...o.reason].length > BACK_REASON_MAX)) return { bad: `${id}: reason (at most ${BACK_REASON_MAX} characters) only with parked` };
    if (o.by !== undefined && (state !== "dropped" || o.by !== "person")) return { bad: `${id}: by ("person") only with dropped` };
    const reason = typeof o.reason === "string" ? o.reason.trim().normalize("NFC") : "";
    back = { state, ...(typeof o.until === "string" ? { until: o.until } : {}), ...(reason ? { reason } : {}), ...(o.by === "person" ? { by: "person" as const } : {}) };
  } else if (o.until !== undefined || o.reason !== undefined || o.by !== undefined) return { bad: `${id}: until, reason and by only with a state` };
  let turn: BulkItem["turn"];
  if (o.own !== undefined || o.at !== undefined) {
    if (back && back.state !== "open") return { bad: `${id}: a turn (own, at) only with an open task` };
    const r = restoredTurn(o.own, o.at, nowMs);
    if ("bad" in r) return { bad: `${id}: ${r.bad}` };
    turn = r;
  }
  return { id, ...(turn ? { turn } : {}), ...(back ? { back } : {}) };
}

export interface BulkDone {
  task: string;
  /** Its state now. */
  state: Task["state"];
  /**
   * Before: its own turn ({} or {own, at}, as strom task order gives it) — or, for a change of state, its state with
   * what restore gives back ({state, until?, reason?, by?}: StateWas).
   */
  was: { own?: "next" | "last"; at?: string } | StateWas | { state: Task["state"] };
}

export interface BulkSkipped {
  task: string;
  /** queue.none (no task, or none of the queue), queue.doing (at work), queue.state (not in a state it takes), queue.permission (put aside for the decision about an archive), task.handed (handed over: core/handover.ts). */
  code: "queue.none" | "queue.doing" | "queue.state" | "queue.permission" | "task.handed";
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
    if (word.startsWith("{")) {
      if (how !== "restore") return { bad: `"${word.slice(0, 40)}": a task as it was (JSON) only with restore` };
      const b = backItem(word, nowMs);
      if ("bad" in b) return b;
      if (seen.has(b.id)) continue;
      seen.add(b.id);
      out.push(b);
      continue;
    }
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
  // images tried again later (core/saveagain.ts): another word on the task begins their count anew
  if (!fields.postponed) delete next.postponed;
  // …and what was to go later by itself (core/putaside.ts)
  if (!fields.putOff) delete next.putOff;
  // (its own tries go on through any change but its end: core/session.ts once a session of it recorded something)
  if (state === "done" || state === "dropped" || ("tried" in fields && !fields.tried)) delete next.tried;
  // handed over once and changed by an older strom since (core/handover.ts): no longer
  delete next.handed;
  if (state !== "dropped" || !fields.droppedBy) delete next.droppedBy;
  // done or given up: nothing of it waits for the person again (core/signedwait.ts)
  if (state === "done" || state === "dropped" || !next.taken) delete next.taken;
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
    // (what it took over from the person is the person's again: nothing more to give back)
    if (next.taken?.was) next.taken = { at: next.taken.at, url: next.taken.url, signedAt: next.taken.signedAt };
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
export const BULK_SUMMARY = /^bulk (next|last|default|restore|back|park|drop|wake): (\d+) /u;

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
    // returned by the person: what stopped them is looked at anew, for every task it stopped (core/putaside.ts backAgain)
    const held = how === "wake" && opts.person ? heldCauses(tree) : () => undefined;
    const causes = new Map<string, Cause>();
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
      // handed over: nothing here moves it, only its taking back
      if (isHanded(t)) {
        skipped.push({ task: t.id, code: "task.handed", state: t.state });
        return [];
      }
      // a state given back (restore of a change of state): from any state a bulk change of state leaves
      if (it.back) {
        if (!(BACK_STATES as readonly string[]).includes(t.state)) {
          skipped.push({ task: t.id, code: "queue.state", state: t.state });
          return [];
        }
        return [{ it, t }];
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
      const cause = how === "wake" && opts.person ? (causeOf(t) ?? held(t)) : undefined;
      if ((!FROM[verb].includes(t.state) && !(cause && t.state === "open")) || (verb === "wake" && t.proposal)) {
        skipped.push({ task: t.id, code: "queue.state", state: t.state });
        return [];
      }
      // put aside for the person's decision about an archive: that decision brings it back (the computer's)
      if (verb === "wake" && t.awaitsPermission) {
        skipped.push({ task: t.id, code: "queue.permission", state: t.state, hosts: t.awaitsPermission.hosts });
        return [];
      }
      if (cause) causes.set(cause.why === "archive" ? cause.host : "", cause);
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
      if (it.back) {
        // exactly as it was: its state, the date and reason it was put aside, who gave it up; its turn where given
        const b = it.back;
        const fields: Partial<Task> = b.state === "parked" && b.until ? { parkedUntil: b.until } : b.state === "dropped" && b.by ? { droppedBy: b.by } : {};
        const back = stateChanged(t, b.state, fields, undefined);
        if (b.state === "parked") {
          delete back.parkedReason;
          if (b.reason) back.parkedReason = b.reason;
        }
        if (it.turn) back.queueAt = it.turn;
        changed.push({ ...back, updated: stamp });
        done.push({ task: t.id, state: b.state, was: stateWas(t) });
        continue;
      }
      if (order) {
        const { queueAt: _old, ...rest } = t;
        const turn = how === "restore" ? it.turn : how === "default" ? undefined : { do: how as "next" | "last", at: new Date(how === "next" ? top - i : nowMs).toISOString() };
        changed.push({ ...rest, ...(turn ? { queueAt: turn } : {}), updated: stamp } as Task);
        done.push({ task: t.id, state: t.state, was: turnWas(t, ended) });
        continue;
      }
      const state: Task["state"] = how === "park" ? "parked" : how === "drop" ? "dropped" : "open";
      const fields: Partial<Task> = how === "park" && opts.until ? { parkedUntil: opts.until } : how === "drop" && opts.person ? { droppedBy: "person" } : {};
      changed.push({ ...stateChanged(t, state, how === "wake" && opts.person ? { ...fields, tried: undefined } : fields, opts.reason?.trim()), updated: stamp });
      done.push({ task: t.id, state, was: stateWas(t) });
    }
    if (!changed.length) return { done, skipped };
    // a state given back is a change of state (the diary, the history): its own operation
    const op = taken.some((x) => x.it.back) ? "task.restore" : order ? "task.order" : `task.${how}`;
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
    // states given back: said so (not "their turn as it was")
    const back = op === "task.restore";
    tree.putMany(changed, [], { op, targets: ids, summary: back ? `bulk back: ${ids.length} tasks back as they were, the person's choice (${named})` : `bulk ${how}: ${ids.length} tasks ${said[how]} (${named})`, ...(opts.reason?.trim() && !order ? { reason: opts.reason.trim() } : {}) });
    for (const c of causes.values()) backAgain(tree, c, { why: "the person returned one of its tasks", person: true });
    return { done, skipped };
  });
}
