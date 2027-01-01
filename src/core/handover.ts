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
export const BEFORE_FIELDS = ["state", "waitingOn", "awaits", "awaitsCheck", "awaitsPermission", "awaitsBrowser", "wait", "sent", "parkedUntil", "parkedReason", "parkedFor", "postponed", "putOff", "tried", "heldBy", "heldFrom"] as const satisfies readonly (keyof Task)[];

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

/** Of them those that brought this very task: a result of several handed over as one names whose it is (`tasks`). */
export const broughtResults = (t: Pick<Task, "id">, h: Handover | undefined): Taken[] => takenResults(h).filter((r) => !r.tasks || r.tasks.includes(t.id));

/** The tasks one file went with, each with its own part of the hand-over. */
export interface Handed {
  /** The first of them: it keeps what is of the whole file. */
  lead: Task;
  handover: Handover;
  /** All of them, the lead first, as the file has them. */
  tasks: { task: Task; handover: Handover }[];
}

/** The whole hand-over a part of it belongs to; undefined: its lead is not to be read. */
export function wholeHandover(tree: Pick<Tree, "get">, task: Task, h: Handover): Handed | undefined {
  const of = (t: Task | undefined) => (t?.type === "task" ? t.handovers?.find((x) => x.id === h.id) : undefined);
  const lead = h.lead === undefined ? task : tree.get<Task>(h.lead);
  const handover = of(lead);
  if (!lead || !handover || handover.lead !== undefined) return undefined;
  const others = (handover.tasks ?? []).filter((id) => id !== lead.id).flatMap((id) => ((t) => ((x) => (t && x?.lead === lead.id ? [{ task: t, handover: x }] : []))(of(t)))(tree.get<Task>(id)));
  return { lead, handover, tasks: [{ task: lead, handover }, ...others] };
}

/** Several tasks that went as one file, as it stands: how many, how many came back, when the last result was taken in. */
export interface HandedGroup {
  tasks: number;
  returned: number;
  /** Taken back by the person and never brought by a result. */
  back?: number;
  lastResultAt?: string;
  snoozed?: string;
}

/** The files of several tasks, by the number of their hand-over. */
export function handedGroups(tree: Pick<Tree, "get" | "list">): Map<string, HandedGroup> {
  const out = new Map<string, HandedGroup>();
  for (const t of tree.list<Task>("task"))
    for (const h of t.handovers ?? []) {
      const whole = h.tasks ? wholeHandover(tree, t, h) : undefined;
      if (!whole) continue;
      const results = takenResults(h);
      const came = new Set(results.flatMap((r) => r.tasks ?? [t.id]));
      const back = whole.tasks.filter((x) => x.handover.back && !came.has(x.task.id)).length;
      const last = results.map((r) => r.at).sort().at(-1);
      out.set(h.id, { tasks: h.tasks!.length, returned: came.size, ...(back ? { back } : {}), ...(last ? { lastResultAt: last } : {}), ...(h.snoozed ? { snoozed: h.snoozed } : {}) });
    }
  return out;
}

/** One file as the tasks handed over are listed: its tasks that still wait and those that came back. */
export interface HandedFile extends HandedGroup {
  handover: string;
  to: string;
  since: string;
  /** Each as it stands: handed over still, brought by a result (the last one's number), taken back. */
  of: { task: Task; state: "handed" | "returned" | "back"; result?: number }[];
}

/** The tasks handed over, one entry a file: of one that went alone `of` is that one. A file nobody owes anything of is none. */
export function handedFiles(tree: Pick<Tree, "get" | "list">): HandedFile[] {
  const groups = handedGroups(tree);
  const seen = new Set<string>();
  return tree.list<Task>("task").flatMap((t) => {
    const to = handedTo(t);
    if (!to || seen.has(t.handed!.id)) return [];
    const id = t.handed!.id;
    seen.add(id);
    const h = handoverOf(t);
    const whole = h && wholeHandover(tree, t, h);
    const of = (whole?.tasks ?? [{ task: t, handover: h }]).map(({ task, handover }): HandedFile["of"][number] => {
      const last = takenResults(whole?.handover ?? handover).filter((r) => !r.tasks || r.tasks.includes(task.id)).at(-1);
      return { task, state: isHanded(task) && task.handed!.id === id ? "handed" : last ? "returned" : "back", ...(last ? { result: last.seq } : {}) };
    });
    return [{ handover: id, to: to.to, since: to.since, ...(groups.get(id) ?? { tasks: 1, returned: to.results ? 1 : 0 }), of }];
  });
}

/** The day of a moment on this computer's clock: YYYY-MM-DD. */
export function dayOf(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** The day `days` after that one: YYYY-MM-DD. */
export function dayAfter(day: string, days: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d! + days)).toISOString().slice(0, 10);
}

/** To whom a task is handed over, since which day, how many results came. None: it is not handed over. */
export function handedTo(t: Task): { to: string; since: string; results: number } | undefined {
  if (!isHanded(t)) return undefined;
  const h = handoverOf(t);
  return { to: h?.to ?? t.wait?.to ?? "", since: dayOf(h?.at ?? t.sent?.at ?? t.updated), results: broughtResults(t, h).length };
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

/** At most so many tasks go as one file. */
export const HAND_TASKS_MAX = 200;

/** The task as it waits for its result, what it was before kept in it. */
function handedAs(lang: string, t: Task, o: { id: string; to: string; own: boolean; since: string; by: string }): Task {
  const on = phrase(lang, "handed.on", { to: o.to, day: dayOf(o.since) });
  const before = { state: t.state, ...Object.fromEntries(BEFORE_FIELDS.filter((k) => t[k] !== undefined).map((k) => [k, t[k]])) };
  const next: Task = { ...t };
  for (const k of BEFORE_FIELDS) if (k !== "state") delete next[k];
  return Object.assign(next, {
    state: "waiting",
    waitingOn: on,
    // for an older strom and today's app: a wait of the person's, its request sent — never woken nor done by an agent
    wait: { kind: "other", to: o.to, human: true },
    sent: { at: o.since, by: o.by },
    handed: { id: o.id, on, ...(o.own ? { own: true as const } : {}), before },
  } satisfies Partial<Task>);
}

/**
 * Hand a task over: it waits for `to` from now on, what it was before is kept whole. `id`: the hand-over's, as its
 * package says it (core/taskpack.ts); `sent`: each person as they went, by the hash of the canonical text of
 * schema `schema`; `pack`: the hash of the package's records; `files`: whose files went;
 * `whatOut`, `fromName`: the title that went, whom the file says it is from; `dropped`: the texts that stayed here;
 * `again`: the hand-over this one is instead of, closed with it. Under the tree's lock; the caller commits.
 */
export function handTask(tree: Tree, id: string, o: HandOptions & { whatOut?: string }): Task {
  const { whatOut, ...rest } = o;
  return handTasks(tree, [{ id, ...(whatOut ? { whatOut } : {}) }], rest)[0]!;
}

export interface HandOptions {
  to: string;
  own?: boolean;
  id?: string;
  sent?: Record<string, string>;
  schema?: number;
  pack?: string;
  hidden?: string[];
  files?: string[];
  token?: string;
  fromName?: string;
  dropped?: string[];
  again?: string;
}

/** Several tasks handed over as one file, all of them or none: the first keeps what is of the whole file (model.ts). */
export function handTasks(tree: Tree, given: readonly { id: string; whatOut?: string }[], o: HandOptions): Task[] {
  return tree.withTreeLock(() => {
    const tasks = given.map(({ id }) => {
      const was = tree.get<Task>(id);
      const t = o.again !== undefined && was?.type === "task" && was.handed?.id === o.again ? beforeHanded(was) : was;
      if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id } });
      assertHandsOver(tree);
      assertHandable(t);
      return t;
    });
    if (tasks.length > HAND_TASKS_MAX) throw tooManyTasks(tasks.length);
    const to = handName(o.to);
    const at = now();
    const uuid = o.id ?? crypto.randomUUID();
    const head = git.head(tree.root);
    const several = tasks.length > 1;
    const next = tasks.map((t, i): Task => {
      const { whatOut } = given[i]!;
      const lead = !i;
      return Object.assign(handedAs(tree.lang, t, { id: uuid, to, own: !!o.own, since: at, by: tree.actor }), {
        handovers: [
          ...(t.handovers ?? []).map((h) => (h.id === o.again && !h.back ? { ...h, back: { at, by: tree.actor } } : h)),
          {
            id: uuid, ...(several ? (lead ? { tasks: tasks.map((x) => x.id) } : { lead: tasks[0]!.id }) : {}), to, at, by: tree.actor,
            ...(o.token && lead ? { token: o.token } : {}), ...(head && lead ? { head } : {}), ...(o.sent && lead ? { sent: o.sent } : {}), ...(o.schema && lead ? { schema: o.schema } : {}), ...(o.pack && lead ? { pack: o.pack } : {}), ...(o.hidden?.length && lead ? { hidden: o.hidden } : {}),
            ...(o.own ? { own: true as const } : {}), ...(o.files && lead ? { files: o.files } : {}), ...(whatOut ? { whatOut } : {}), ...(o.fromName ? { fromName: o.fromName } : {}), ...(o.dropped?.length && lead ? { dropped: o.dropped } : {}),
          },
        ],
        updated: at,
      } satisfies Partial<Task>);
    });
    if (several) tree.putMany(next, [], { op: "task.hand", targets: next.map((t) => t.id), summary: `${next.length} tasks handed to ${to}: ${next.map((t) => t.id).join(" ")}` }, undefined, { whole: true });
    else tree.put(next[0]!, { op: "task.hand", targets: [next[0]!.id], summary: `${next[0]!.id} handed to ${to}` });
    return next;
  });
}

export const tooManyTasks = (n: number): UsageError =>
  new UsageError(`${n} tasks at once: at most ${HAND_TASKS_MAX} go as one file`, { hint: "fewer of them, the rest as another file", code: "task.hand-many", params: { n: String(n), max: String(HAND_TASKS_MAX) } });

/** A task handed over as it was before; any other as it is. */
export function beforeHanded(t: Task): Task {
  if (!isHanded(t) || !t.handed) return t;
  const next: Task = { ...t };
  for (const k of BEFORE_FIELDS) if (k !== "state") delete next[k];
  delete next.handed;
  return Object.assign(next, t.handed.before);
}

/** Take a task handed over back: as it was before, its hand-over kept (with when it ended). Under the tree's lock. */
export const takeBack = (tree: Tree, id: string): Task => takeTasksBack(tree, [id])[0]!;

/** Several at once, all of them or none: of one file or of more. */
export function takeTasksBack(tree: Tree, ids: readonly string[]): Task[] {
  return tree.withTreeLock(() => {
    const at = now();
    const was = [...new Set(ids)].map((id) => {
      const t = tree.get<Task>(id);
      if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id } });
      if (!isHanded(t)) throw new UsageError(`${t.id} is not handed over (it is ${t.state})`, { hint: "the tasks handed over: strom task list --handed", code: "task.not-handed", params: { task: t.id } });
      return t;
    });
    const next = was.map((t): Task => {
      const uuid = t.handed!.id;
      return Object.assign(beforeHanded(t), { handovers: (t.handovers ?? []).map((h) => (h.id === uuid ? { ...h, back: { at, by: tree.actor } } : h)), updated: at });
    });
    const from = [...new Set(was.map((t) => handedTo(t)!.to))].join(", ");
    if (next.length > 1) tree.putMany(next, [], { op: "task.back", targets: next.map((t) => t.id), summary: `${next.length} tasks taken back from ${from}: ${next.map((t) => t.id).join(" ")}` }, undefined, { whole: true });
    else tree.put(next[0]!, { op: "task.back", targets: [next[0]!.id], summary: `${next[0]!.id} taken back from ${from}` });
    return next;
  });
}

/** The tasks of the same file as this one that wait for its result still, this one among them. */
export function handedWith(tree: Pick<Tree, "get">, t: Task): Task[] {
  const h = handoverOf(t);
  const whole = h && wholeHandover(tree, t, h);
  return whole ? whole.tasks.map((x) => x.task).filter((x) => isHanded(x) && x.handed!.id === h.id) : [t];
}

/** The task of a hand-over, and that hand-over; of several tasks their lead. */
export function taskOfHandover(tree: Tree, handover: string): { task: Task; handover: NonNullable<Task["handovers"]>[number] } | undefined {
  for (const t of tree.list<Task>("task")) {
    const h = t.handovers?.find((x) => x.id === handover);
    if (h && h.lead === undefined) return { task: t, handover: h };
  }
  return undefined;
}

/**
 * Whether a taking back can itself be taken back (the app's „undo"): the task is as the taking back left it — nothing
 * wrote into it since — and it is its last hand-over.
 */
export function canHandAgain(t: Task, handover: string): boolean {
  const h = t.handovers?.at(-1);
  return !!h?.back && h.id === handover && !isHanded(t) && t.updated === h.back.at && !t.retracted;
}

/** The task handed over again to whom it was, by the same file: the taking back undone. Under the tree's lock. */
export const handBackAgain = (tree: Tree, id: string, handover: string): Task => handTasksAgain(tree, [id], handover)[0]!;

/** Several of the same file at once, all of them or none. */
export function handTasksAgain(tree: Tree, ids: readonly string[], handover: string): Task[] {
  return tree.withTreeLock(() => {
    assertHandsOver(tree);
    const at = now();
    const next = [...new Set(ids)].map((id): Task => {
      const t = tree.get<Task>(id);
      if (t?.type !== "task") throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { id } });
      if (!canHandAgain(t, handover)) throw new UsageError(`${t.id} was changed since it was taken back: it is handed over with a new file`, { hint: `strom task hand ${t.id}`, code: "task.hand-state", textCode: "task.hand-state.over", hintCode: "task.hand-state", params: { task: t.id } });
      assertHandable(t);
      const h = t.handovers!.at(-1)!;
      const { back: _b, ...stands } = h;
      return { ...handedAs(tree.lang, t, { id: h.id, to: h.to, own: !!h.own, since: h.at, by: h.by }), handovers: [...t.handovers!.slice(0, -1), stands], updated: at };
    });
    const to = next[0]!.handovers!.at(-1)!.to;
    if (next.length > 1) tree.putMany(next, [], { op: "task.hand", targets: next.map((t) => t.id), summary: `${next.length} tasks handed to ${to} still, their taking back undone: ${next.map((t) => t.id).join(" ")}` }, undefined, { whole: true });
    else tree.put(next[0]!, { op: "task.hand", targets: [next[0]!.id], summary: `${next[0]!.id} handed to ${to} still: its taking back undone` });
    return next;
  });
}

/** Not said again as long without a word for HANDED_LONG_DAYS from today. Under the tree's lock. */
export function snoozeHanded(tree: Tree, id: string, handover: string, nowMs = Date.now()): { task: Task; until: string } {
  return tree.withTreeLock(() => {
    const t = tree.get<Task>(id);
    if (t?.type !== "task" || !isHanded(t) || t.handed!.id !== handover) throw new UsageError(`${id} is not handed over by ${handover}`, { hint: "the tasks handed over: strom task list --handed", code: "task.not-handed", params: { task: id } });
    const until = dayAfter(dayOf(new Date(nowMs).toISOString()), HANDED_LONG_DAYS);
    // of several it is kept once, at their lead: the word is of the whole file
    const { lead, handover: h } = wholeHandover(tree, t, handoverOf(t)!) ?? { lead: t, handover: handoverOf(t)! };
    if (h.snoozed === until) return { task: t, until };
    const kept: Task = { ...lead, handovers: lead.handovers!.map((x) => (x.id === handover ? { ...x, snoozed: until } : x)), updated: now() };
    if (lead.id !== t.id) {
      tree.put(kept, { op: "task.snooze", targets: [lead.id], summary: `${lead.id} handed to ${h.to}: not said again before ${until}` });
      return { task: t, until };
    }
    const next = kept;
    tree.put(next, { op: "task.snooze", targets: [t.id], summary: `${t.id} handed to ${h.to}: not said again before ${until}` });
    return { task: next, until };
  });
}

/** After how many days a task handed over with no result is said again (as a request sent: core/health.ts SENT_OLD_DAYS). */
export const HANDED_LONG_DAYS = 30;

/** Whole days since a task was handed over, by the calendar of this computer; of several handed over as one (`group`) since the last word of any. */
export function handedDays(t: Task, nowMs = Date.now(), group?: HandedGroup): number {
  const to = handedTo(t);
  if (!to) return 0;
  const since = group?.lastResultAt ? dayOf(group.lastResultAt) : to.since;
  return Math.max(0, Math.round((Date.parse(dayOf(new Date(nowMs).toISOString())) - Date.parse(since)) / 86_400_000));
}

/**
 * Handed over long ago — or its last result came long ago — and not put off (`snoozed`): the person hears of it again.
 * Of several handed over as one (`group`: handedGroups) all at once: a result of any of them is a word of all.
 */
export function handedLong(t: Task, nowMs = Date.now(), group?: HandedGroup): boolean {
  if (!isHanded(t)) return false;
  const h = handoverOf(t);
  const today = dayOf(new Date(nowMs).toISOString());
  const last = [dayOf(h?.at ?? t.sent?.at ?? t.updated), ...takenResults(h).map((r) => dayOf(r.at)), ...(group?.lastResultAt ? [dayOf(group.lastResultAt)] : [])].sort().at(-1)!;
  return today > dayAfter(last, HANDED_LONG_DAYS) && today >= (group?.snoozed ?? h?.snoozed ?? "");
}

/** A task handed over as /status says it among what waits (`waiting[].handed`, feature task.handover). */
export interface HandedSaid {
  to: string;
  kind: "person" | "computer";
  since: string;
  results: number;
  /** Long without a word: the person is told again (never by its phase — an older app would show a step with no button). */
  remind: boolean;
  /** The number of the hand-over: what every action on it names. */
  handover: string;
  whatOut?: string;
  fromName?: string;
  /** Of several tasks handed over as one file: how many, how many came back, when the last result was taken in. */
  group?: Omit<HandedGroup, "snoozed">;
}

/** None: it is not handed over. `groups`: handedGroups. */
export function handedSaid(t: Task, nowMs = Date.now(), groups?: ReadonlyMap<string, HandedGroup>): HandedSaid | undefined {
  const to = handedTo(t);
  if (!to) return undefined;
  const h = handoverOf(t);
  const group = groups?.get(t.handed!.id);
  const { snoozed: _s, ...said } = group ?? { tasks: 0, returned: 0 };
  return { to: to.to, kind: t.handed!.own ? "computer" : "person", since: to.since, results: to.results, remind: handedLong(t, nowMs, group), handover: t.handed!.id, ...(h?.whatOut ? { whatOut: h.whatOut } : {}), ...(h?.fromName ? { fromName: h.fromName } : {}), ...(group ? { group: said } : {}) };
}

/** What the last result taken in left of a task that came back not done: `n` its number, `left` somebody else's words. */
export function leftByResult(t: Task): { n: number; from: string; at: string; left?: string } | undefined {
  if (isHanded(t) || t.state === "done" || t.state === "dropped") return undefined;
  const last = (t.handovers ?? []).flatMap((h) => broughtResults(t, h).map((r) => ({ h, r }))).sort((a, b) => (a.r.at < b.r.at ? -1 : a.r.at > b.r.at ? 1 : 0)).at(-1);
  if (last?.r.unfinished === undefined) return undefined;
  return { n: last.r.seq, from: last.h.to, at: last.r.at, ...(last.r.unfinished ? { left: last.r.unfinished } : {}) };
}
