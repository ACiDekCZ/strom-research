// A task handed over to another person or computer (spec 201): it waits, and nothing here works on it — neither the
// queue, an agent, an automatic step nor the person's own wake or answer — until it is taken back (takeBack). The one
// place that says whether a task is handed over (isHanded) and the one check where every record is written (Tree.put,
// Tree.putMany: refusedHanded). What it was before (its state, what it waited for) is kept in `handed.before`, out of
// sight of all that wakes tasks, and put back whole. Only the state is here: the package is core/taskpack.ts.
//
// Everything is in optional fields (the schema stays 4). An older strom sees a task that waits; one it changed (woken,
// waiting for something else) is no longer handed over here, and what still comes back counts as taken back.
//
// Light on purpose (core/tree.ts imports it): no records read, the callers give the task.

import crypto from "node:crypto";
import type { AnyRecord, Task } from "./model.ts";
import { now, type Tree } from "./tree.ts";
import { UsageError } from "./errors.ts";
import * as git from "./git.ts";
import { phrase } from "./phrases.ts";

/** The state of a task and all it waits for or was put aside with: kept in `handed.before`, put back by takeBack. */
export const BEFORE_FIELDS = ["state", "waitingOn", "awaits", "awaitsCheck", "awaitsPermission", "awaitsBrowser", "wait", "sent", "parkedUntil", "parkedReason", "parkedFor", "heldBy", "heldFrom"] as const satisfies readonly (keyof Task)[];

/** What nobody changes on a task handed over: what it was handed over with, and its end. */
const HELD_FIELDS = [...BEFORE_FIELDS, "handed", "droppedBy", "result", "retracted"] as const satisfies readonly (keyof Task)[];

/** The states a task is handed over from. */
const FROM: readonly Task["state"][] = ["open", "parked", "waiting"];

export type Handover = NonNullable<Task["handovers"]>[number];

/**
 * Whether a task is handed over now. The third part is for an older strom, which keeps `handed` and knows nothing of
 * it: a task it woke and set waiting for something else is not handed over any more.
 */
export function isHanded(t: Pick<Task, "state" | "waitingOn" | "handed">): boolean {
  return t.state === "waiting" && !!t.handed && t.waitingOn === t.handed.on;
}

/** The hand-over a task is in now: to whom, since when. None: it is not handed over. */
export function handoverOf(t: Task): Handover | undefined {
  return isHanded(t) ? t.handovers?.find((h) => h.id === t.handed!.id) : undefined;
}

type Taken = NonNullable<Handover["results"]>[number];

/** The results of a hand-over that were taken in and stand: never one undone since (core/acceptundo.ts). */
export const takenResults = (h: Handover | undefined): Taken[] => (h?.results ?? []).filter((r) => !r.undone);

/** The day of a moment on this computer's clock: YYYY-MM-DD. */
export function dayOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** To whom a task is handed over, since which day, how many results came. None: it is not handed over. */
export function handedTo(t: Task): { to: string; since: string; results: number } | undefined {
  if (!isHanded(t)) return undefined;
  const h = handoverOf(t);
  return { to: h?.to ?? t.wait?.to ?? "", since: dayOf(h?.at ?? t.sent?.at ?? t.updated), results: takenResults(h).length };
}

/** The refusal of a change of a task handed over (task.handed). */
export function handedError(t: Task): UsageError {
  const h = handedTo(t)!;
  return new UsageError(`${t.id} is handed to ${h.to} (${h.since})`, {
    hint: `take another task: strom task next — the person takes this one back: strom task hand ${t.id} --back`,
    code: "task.handed",
    params: { task: t.id, to: h.to, since: h.since },
  });
}

/** Before a command changes a task: one handed over is refused. */
export function assertNotHanded(t: Task | undefined): void {
  if (t?.type === "task" && isHanded(t)) throw handedError(t);
}

const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  const keys = (o: object) => Object.keys(o).filter((k) => (o as Record<string, unknown>)[k] !== undefined);
  const ka = keys(a);
  return Array.isArray(a) === Array.isArray(b) && ka.length === keys(b).length && ka.every((k) => same((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
};

/**
 * The refusal of a write that would move a task handed over, whoever writes it: only its taking back does (its
 * hand-over then says so: `back`), or the result of that hand-over taken in (`results`: core/taskaccept.ts). Notes, the priority, what a merge renames go through. None: the write may go.
 */
export function refusedHanded(prev: AnyRecord | undefined, next: AnyRecord): UsageError | undefined {
  if (prev?.type !== "task" || next.type !== "task" || !isHanded(prev)) return undefined;
  const known = new Set(takenResults(prev.handovers?.find((h) => h.id === prev.handed!.id)).map((x) => x.id));
  if (next.handovers?.some((h) => h.id === prev.handed!.id && (h.back || takenResults(h).some((x) => !known.has(x.id))))) return undefined;
  return HELD_FIELDS.every((k) => same(prev[k], next[k])) ? undefined : handedError(prev);
}

/** Why a task cannot be handed over, and the person's sentence of it (ui.error.task.hand-state.…); none: it can. */
function notHandable(t: Task): { why: string; text: "doing" | "over" | "person" } | undefined {
  if (t.state === "doing") return { why: `${t.id} is in progress: its session decides it`, text: "doing" };
  if (!FROM.includes(t.state) || t.retracted) return { why: `${t.id} is ${t.retracted ? "taken back" : t.state}: only a task still to be done is handed over`, text: "over" };
  // the person's own decisions and work by hand: nobody else's
  if (t.proposal || t.shorterNote || t.wait?.human || t.awaitsCheck || t.origin === "census:propose") return { why: `${t.id} is the person's own decision or work by hand: it is not handed over`, text: "person" };
  return undefined;
}

/** Before a task is handed over, or the preview of it shown: one that cannot be is refused. */
export function assertHandable(t: Task): void {
  assertNotHanded(t);
  const no = notHandable(t);
  if (no) throw new UsageError(no.why, { hint: `strom task show ${t.id}`, code: "task.hand-state", textCode: `task.hand-state.${no.text}`, hintCode: "task.hand-state", params: { task: t.id } });
}

/** A research opened from the package of a task hands nothing on: its result goes back to whom it came from, and only there is it known. */
export function assertHandsOver(tree: Tree): void {
  if (tree.config.handover) throw new UsageError("this research was opened from a task handed over: nothing of it is handed on", { hint: "what was done in it goes back to who sent it: strom task return", code: "task.hand-on" });
}

/** To whom, as it is kept: one line of text. */
export function handName(to: string): string {
  const name = to.normalize("NFC").replace(/\s+/gu, " ").trim();
  if (!name) throw new UsageError("to whom — the name of the person or the computer", { code: "task.hand-to" });
  return name;
}

/**
 * Hand a task over: it waits for `to` from now on, what it was before is kept whole. `id`: the hand-over's, as its
 * package says it (core/taskpack.ts); `sent`: each person as they went, by the hash of the canonical text of
 * schema `schema`; `pack`: the hash of the package's records; `files`: whose files went;
 * `whatOut`, `fromName`: the title that went, whom the file says it is from. Under the tree's lock; the caller commits.
 */
export function handTask(tree: Tree, id: string, o: { to: string; own?: boolean; id?: string; sent?: Record<string, string>; schema?: number; pack?: string; hidden?: string[]; files?: string[]; token?: string; whatOut?: string; fromName?: string }): Task {
  return tree.withTreeLock(() => {
    const t = tree.get<Task>(id);
    if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id } });
    assertHandsOver(tree);
    assertHandable(t);
    const to = handName(o.to);
    const at = now();
    const on = phrase(tree.lang, "handed.on", { to, day: dayOf(at) });
    const uuid = o.id ?? crypto.randomUUID();
    const head = git.head(tree.root);
    const before = { state: t.state, ...Object.fromEntries(BEFORE_FIELDS.filter((k) => t[k] !== undefined).map((k) => [k, t[k]])) };
    const next: Task = { ...t };
    for (const k of BEFORE_FIELDS) if (k !== "state") delete next[k];
    Object.assign(next, {
      state: "waiting",
      waitingOn: on,
      // for an older strom and today's app: a wait of the person's, its request sent — never woken nor done by an agent
      wait: { kind: "other", to, human: true },
      sent: { at, by: tree.actor },
      handed: { id: uuid, on, ...(o.own ? { own: true } : {}), before },
      handovers: [...(t.handovers ?? []), { id: uuid, to, at, by: tree.actor, ...(o.token ? { token: o.token } : {}), ...(head ? { head } : {}), ...(o.sent ? { sent: o.sent } : {}), ...(o.schema ? { schema: o.schema } : {}), ...(o.pack ? { pack: o.pack } : {}), ...(o.hidden?.length ? { hidden: o.hidden } : {}), ...(o.own ? { own: true as const } : {}), ...(o.files ? { files: o.files } : {}), ...(o.whatOut ? { whatOut: o.whatOut } : {}), ...(o.fromName ? { fromName: o.fromName } : {}) }],
      updated: at,
    } satisfies Partial<Task>);
    tree.put(next, { op: "task.hand", targets: [t.id], summary: `${t.id} handed to ${to}` });
    return next;
  });
}

/** Take a task handed over back: as it was before, its hand-over kept (with when it ended). Under the tree's lock. */
export function takeBack(tree: Tree, id: string): Task {
  return tree.withTreeLock(() => {
    const t = tree.get<Task>(id);
    if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id } });
    if (!isHanded(t)) throw new UsageError(`${t.id} is not handed over (it is ${t.state})`, { hint: "the tasks handed over: strom task list --handed", code: "task.not-handed", params: { task: t.id } });
    const { id: uuid, before } = t.handed!;
    const at = now();
    const next: Task = { ...t };
    for (const k of BEFORE_FIELDS) if (k !== "state") delete next[k];
    delete next.handed;
    Object.assign(next, before, { handovers: (t.handovers ?? []).map((h) => (h.id === uuid ? { ...h, back: { at, by: tree.actor } } : h)), updated: at });
    tree.put(next, { op: "task.back", targets: [t.id], summary: `${t.id} taken back from ${handedTo(t)!.to}` });
    return next;
  });
}

/** After how many days a task handed over with no result is said again (as a request sent: core/health.ts SENT_OLD_DAYS). */
export const HANDED_LONG_DAYS = 30;

/** Whole days since a task was handed over, by the calendar of this computer. */
export function handedDays(t: Task, nowMs = Date.now()): number {
  const since = handedTo(t)?.since;
  if (!since) return 0;
  return Math.max(0, Math.round((Date.parse(dayOf(new Date(nowMs).toISOString())) - Date.parse(since)) / 86_400_000));
}

/** Handed over long ago, no result back: the person hears of it again. */
export function handedLong(t: Task, nowMs = Date.now()): boolean {
  const h = handedTo(t);
  return !!h && !takenResults(handoverOf(t)).length && handedDays(t, nowMs) > HANDED_LONG_DAYS;
}
