// When a task put aside until a time is back (core/queue.ts effectiveState, and what reads tasks beside it): by its day —
// the whole of it —, and one whose images are tried again later (core/saveagain.ts) at its very minute. An older strom
// reads the day alone: it takes the task that day, never later.

import type { Task } from "./model.ts";

/** Whether the time a task put aside waits for has come (`today`: the day as the caller reads it). */
export function timeUp(t: Pick<Task, "parkedUntil" | "postponed">, today: string, now = Date.now()): boolean {
  if (!t.parkedUntil) return false;
  const at = retryAt(t);
  return at !== undefined ? at <= now : t.parkedUntil <= today;
}

/** Whether it lies put aside over images its agent's browser did not save: the person may save them by hand meanwhile. */
export function awaitsNextTry(t: Pick<Task, "state" | "postponed" | "retracted">): boolean {
  return t.state === "parked" && !!t.postponed && !t.retracted;
}

/** When its images are tried again (ms): of a task put aside over them alone — its day another's since, none. */
export function retryAt(t: Pick<Task, "parkedUntil" | "postponed">): number | undefined {
  const until = t.postponed?.until;
  if (!until || !t.parkedUntil || until.slice(0, 10) !== t.parkedUntil) return undefined;
  const at = Date.parse(until);
  return Number.isFinite(at) ? at : undefined;
}
