// When a task put aside until a time is back (core/queue.ts effectiveState, and what reads tasks beside it): by its day —
// the whole of it —, and one that is tried again later (its images: core/saveagain.ts; no browser connected, an archive
// that did not answer: core/putaside.ts) at its very minute. An older strom
// reads the day alone: it takes the task that day, never later.

import type { Task } from "./model.ts";

/** Whether the time a task put aside waits for has come (`today`: the day as the caller reads it). */
export function timeUp(t: Pick<Task, "parkedUntil" | "postponed" | "putOff">, today: string, now = Date.now()): boolean {
  if (!t.parkedUntil) return false;
  const at = retryAt(t);
  return at !== undefined ? at <= now : t.parkedUntil <= today;
}

/**
 * The images a task lies put aside over: those its agent's browser did not save, or those it asked for while the agent
 * had no browser (core/putaside.ts). Undefined: put aside over none, or not put aside.
 */
export function imagesAside(t: Pick<Task, "state" | "postponed" | "putOff" | "awaits">): Pick<NonNullable<Task["postponed"]>, "recordset" | "images" | "at"> | undefined {
  if (t.state !== "parked") return undefined;
  return t.postponed ?? (t.putOff ? t.awaits : undefined);
}

/** Whether it lies put aside over images (imagesAside): the person may save them by hand meanwhile. */
export function awaitsNextTry(t: Pick<Task, "state" | "postponed" | "putOff" | "awaits" | "retracted">): boolean {
  return !!imagesAside(t) && !t.retracted;
}

/** When it is tried again (ms): of a task put aside over its images or over what did not go just now — its day another's since, none. */
export function retryAt(t: Pick<Task, "parkedUntil" | "postponed" | "putOff">): number | undefined {
  const until = t.postponed?.until ?? t.putOff?.until;
  if (!until || !t.parkedUntil || until.slice(0, 10) !== t.parkedUntil) return undefined;
  const at = Date.parse(until);
  return Number.isFinite(at) ? at : undefined;
}

/** A task without what its wait or its park kept. */
export function bare(t: Task): Omit<Task, "state"> {
  const { state: _st, waitingOn: _w, awaits: _a, awaitsCheck: _c, awaitsPermission: _p, awaitsBrowser: _b, wait: _x, sent: _s, parkedFor: _f, parkedUntil: _u, parkedReason: _r, postponed: _pp, putOff: _po, ...rest } = t;
  return rest;
}
