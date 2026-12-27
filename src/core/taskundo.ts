// The changes of one task of the person's instruction undone as a whole (spec 173 V5) — the person's alone (their
// terminal, the Strom app on the computer), never an agent's. Record by record, as strom history back returns (never a
// git revert): each record the task's sessions wrote goes back to what it was before the task's first write of it; a
// record the task made is retracted (nothing deleted); a task it made that nobody began is dropped. One logged, sealed
// operation (task.undo); the history before it stays whole — the way back to the changes is strom history back <head>.
//
// Refused as a whole, nothing half undone, when anything built on the task's work since (task.undo.blocked, each with
// what, by whom and when): a record the task wrote changed since by anyone else (another session, the person, a send of
// the app), or a record written since that names one the task made — never what a later task's undo took back already
// (its sessions' writes, the undo itself). Also refused: a task still at work
// (task.undo.running), undone already (task.undo.done), one that wrote nothing (task.undo.state), changes not saved in
// the history yet (task.undo.unsaved), a send of the app waiting in the inbox unwritten (task.undo.inbox).
//
// A task whose result was taken in (spec 201 U6, core/acceptundo.ts) — of an instruction or not: that taking in goes
// first and alone, the last one that stands; what was done on the task here before it stays, the task is handed over
// again. By the same rules, under an operation of its own (task.accept.undo).

import fs from "node:fs";
import path from "node:path";
import * as git from "./git.ts";
import { StromError, UsageError } from "./errors.ts";
import type { AnyRecord, Person, Session, Task } from "./model.ts";
import { now, TREE_FILE, type Tree } from "./tree.ts";
import { isHanded } from "./handover.ts";
import { isInstruction } from "./instruction.ts";
import { recordLabel } from "./find.ts";
import { displayName } from "./people.ts";
import { receivedPending } from "./sync.ts";
import { changeLines } from "./changelog.ts";
import { phrase } from "./phrases.ts";
import { factsOf, lastUndone, notesOf, resultSessions, sameWritten, standingOf, standingResult, taskBefore, tasksOfResult, undoneResult, type Standing } from "./acceptundo.ts";
import { othersSince, taskFootprint, taskSessions, recordOfPath, RESULT_UNDO_OP, UNDO_OP, type Footprint, type LoggedOp } from "./taskchanges.ts";

export { UNDO_OP } from "./taskchanges.ts";

export type UndoCode = "task.none" | "task.undo.running" | "task.undo.done" | "task.undo.state" | "task.undo.unsaved" | "task.undo.inbox" | "task.undo.blocked";

export interface UndoBlock {
  /** The record that holds it (P…, F…, S…; the research's settings: strom.json). */
  id: string;
  /** What was written, a short line in the research's language (as the history says it). */
  what: string;
  /**
   * Who wrote it; the person's write also where (`via`): the Strom app (its bridge, a send of it, a device of the home
   * network) or their terminal — none when not known (an older strom, a script).
   */
  by: { session?: string; task?: string; user?: true; send?: true; agent?: true; via?: "app" | "terminal" };
  at: string;
  /** What the record is called: a person's name, the couple of a family, a source as it is quoted; none of a task and the settings. */
  name?: string;
  /** The change of the history that wrote it, as /log says it (spec 201 V3); none: not saved in it yet. */
  head?: string;
}

export interface UndoPlan {
  task: string;
  head: string;
  can: boolean;
  reasonCode?: UndoCode;
  counts: { back: number; out: number; tasks: number };
  records: { id: string; type: string; how: "back" | "out" | "drop" }[];
  blocked: UndoBlock[];
  /** The result taken in that is undone (its number, whose it is, whether the task is handed over again); none: the changes of an instruction. */
  result?: { id: string; seq: number; from: string; handed: boolean };
  /** Of a result of several tasks handed over together those it holds: undone with it, all of them. */
  tasks?: string[];
  /** Its files in notes/: those that go, those written in since that stay. */
  notes?: { gone: string[]; kept: string[] };
}

const OPEN = new Set<Task["state"]>(["open", "parked", "waiting"]);

function who(tree: Tree, o: LoggedOp): UndoBlock["by"] {
  const by = o.op.by;
  if (/^N\d+$/u.test(by)) {
    const s = tree.get<Session>(by);
    return { session: by, ...(s?.task ? { task: s.task } : {}) };
  }
  if (by === "agent") return { agent: true };
  const send = /^sync\b|^input\.sync|^tree\.sync/u.test(o.op.op);
  const via = send || o.op.via || o.op.from === "app" ? "app" : o.op.from === "terminal" ? "terminal" : undefined;
  return { user: true, ...(send ? { send: true } : {}), ...(via ? { via } : {}) };
}

/**
 * What was written, a line in the research's language as its history says it ("Name recorded: … – Anna Lhoták (*1918)
 * [P0002]"), never the operation's own words (a GEDCOM name with its slashes: 1206 finding 3); `names` the record of the
 * task it names. Said by the kind of the record when the history has no line of it.
 */
function written(tree: Tree, id: string, o: LoggedOp, names?: string): string {
  const lang = tree.lang;
  const line = changeLines(tree, [o.op], "", lang, undefined, true)[0]?.text ?? phrase(lang, "log.record.edit", { name: id });
  return names ? phrase(lang, "log.undo.names", { line, id: names }) : line;
}

/** The refusal of an undo with its code (the bridge says it in the research's language). */
export function undoRefused(code: UndoCode, message: string, params: Record<string, string> = {}, details?: unknown): UsageError {
  // a person reads it in the research's language (ui.error.task.undo.*): the code a program reads stays
  const blocked = code === "task.undo.blocked";
  return new UsageError(message, {
    code,
    params,
    hint: blocked ? "the changes that built on it first (or keep the task's changes)" : `strom task show ${params.task ?? "T…"}`,
    ...(code === "task.none" ? { textCode: "task.undo.none" } : {}),
    ...(blocked ? {} : { hintCode: "task.undo.show" }),
    ...(details ? { details } : {}),
  });
}

/** What an undo works from: the sessions of the last result taken in that stands, else those that worked on the task here. */
function printOf(tree: Tree, task: Task): { fp: Footprint; taken?: Standing; own: Task[] } {
  const taken = standingOf(tree, task);
  return { fp: taskFootprint(tree, task, { sessions: taken ? resultSessions(tree, taken) : taskSessions(tree, task.id).filter((s) => !s.from) }), ...(taken ? { taken } : {}), own: taken ? tasksOfResult(tree, taken.lead, taken.result) : [task] };
}

/** Why the task's changes cannot be undone at all (before looking at what built on them), else undefined. */
function stateRefusal(tree: Tree, task: Task, { fp, taken, own }: ReturnType<typeof printOf>): { code: UndoCode; message: string } | undefined {
  if (!taken && !isInstruction(task)) return { code: "task.undo.done", message: `the result of ${task.id} was undone already (${lastUndone(task)?.slice(0, 10)})` };
  if (!taken && task.undone) return { code: "task.undo.done", message: `the changes of ${task.id} were undone already (${task.undone.at.slice(0, 10)})` };
  const busy = own.find((t) => t.state === "doing" || (taken ? taskSessions(tree, t.id) : fp.sessions).some((s) => s.state === "open"));
  if (busy) return { code: "task.undo.running", message: `${busy.id} is at work now: its changes are undone once its session ends` };
  if (taken ? !fp.ops.length : !fp.ops.some((o) => o.op.files.some((f) => { const r = recordOfPath(f.path); return !!r && r.id !== task.id; })))
    return { code: "task.undo.state", message: `${task.id} changed nothing in the research yet${OPEN.has(task.state) ? " — to stop it: drop it" : ""}` };
  if (git.changes(tree.root, ["data/", TREE_FILE]).length || fp.touched.some((t) => (taken || t.id !== task.id) && !t.known))
    return { code: "task.undo.unsaved", message: "the research holds changes not saved in its history yet: nothing undone" };
  if (receivedPending(tree.root).length) return { code: "task.undo.inbox", message: "a send of the Strom app waits in the inbox unwritten: written (or thrown away) first, then the undo" };
  return undefined;
}

/** The name of a record a change since holds, as the person knows it. */
function nameOf(tree: Tree, id: string): { name?: string } {
  const r = tree.get<AnyRecord>(id);
  const name = !r || r.type === "task" ? "" : r.type === "person" ? displayName(r as Person) : recordLabel(tree, r);
  return name ? { name } : {};
}

/** What an undo of the task's changes would do, and what holds it (nothing written). */
export function planTaskUndo(tree: Tree, task: Task): UndoPlan {
  if (!isInstruction(task) && !standingResult(task) && !lastUndone(task))
    throw undoRefused("task.none", `${task.id} is no task of the person's instruction and no result of it was taken in: only those are undone as a whole`, { task: task.id });
  const head = git.runGit(tree.root, ["rev-parse", "HEAD"]).stdout.trim();
  const print = printOf(tree, task);
  const { fp, taken } = print;
  const own = new Map(print.own.map((t) => [t.id, t]));
  // (undone already: which one was, for the app to say so)
  const of = taken ?? (isInstruction(task) ? undefined : undoneResult(task));
  const base: UndoPlan = { task: task.id, head, can: false, counts: { back: 0, out: 0, tasks: 0 }, records: [], blocked: [], ...(of ? { result: { id: of.result.id, seq: of.result.seq, from: of.handover.to, handed: false } } : {}), ...(of?.result.tasks ? { tasks: of.result.tasks } : {})};
  const stop = stateRefusal(tree, task, print);
  if (stop) return { ...base, reasonCode: stop.code };
  // what a later task's undo took back builds on nothing any more: its sessions' writes and the undo itself (spec 173 V5)
  const others = othersSince(tree, fp);
  const touched = fp.touched.filter((t) => !own.has(t.id));
  const blocked: UndoBlock[] = [];
  const held = (id: string, what: string, o: LoggedOp): void => {
    const head = fp.savedIn(o.log);
    blocked.push({ id, ...nameOf(tree, id), what, by: who(tree, o), at: o.op.at, ...(head ? { head } : {}) });
  };
  const records: UndoPlan["records"] = [];
  const counts = { back: 0, out: 0, tasks: 0 };
  const made = new Set<string>();
  for (const t of touched) {
    if (t.before === undefined) made.add(t.id);
    // written by anyone else after the task's first write of it
    const later = others.find((o) => o.op.at > t.firstAt && o.op.files.some((f) => f.path === t.rel));
    if (later) {
      held(t.id, written(tree, t.id, later), later);
      continue;
    }
    let content: string | undefined;
    try {
      content = fs.readFileSync(path.join(tree.root, ...t.rel.split("/")), "utf8");
    } catch {
      content = undefined;
    }
    if (content === undefined || !sameWritten(content, t.lastSha)) {
      blocked.push({ id: t.id, ...nameOf(tree, t.id), what: phrase(tree.lang, "log.undo.outside", { id: t.id }), by: {}, at: "" });
      continue;
    }
    const rec = JSON.parse(content) as AnyRecord;
    if (t.before === undefined) {
      if (rec.type === "task") {
        if (OPEN.has((rec as Task).state)) {
          records.push({ id: t.id, type: t.type, how: "drop" });
          counts.tasks++;
        }
        continue;
      }
      if (rec.retracted) continue;
      records.push({ id: t.id, type: t.type, how: "out" });
      counts.out++;
    } else if (t.before !== content) {
      records.push({ id: t.id, type: t.type, how: "back" });
      counts.back++;
    }
  }
  // a record written since by someone else that names one the task made
  const touchedRels = new Set(touched.map((t) => t.rel));
  const seen = new Set<string>();
  const madeIds = [...made, ...(taken ? factsOf(taken, touched.map((t) => t.before)) : [])];
  if (madeIds.length)
    for (const o of others)
      for (const f of o.op.files) {
        const r = recordOfPath(f.path);
        if (!r || own.has(r.id) || touchedRels.has(f.path) || seen.has(f.path)) continue;
        seen.add(f.path);
        let content = "";
        try {
          content = fs.readFileSync(path.join(tree.root, ...f.path.split("/")), "utf8");
        } catch {
          continue;
        }
        const named = madeIds.find((id) => content.includes(`"${id}"`));
        if (named) held(r.id, written(tree, r.id, o, named), o);
      }
  // the research's data brought to a newer format since: what was before is of the older one
  const first = touched.map((t) => t.beforeAt).find(Boolean);
  if (first) {
    const cfg = git.showFiles(tree.root, first, [TREE_FILE]).get(TREE_FILE);
    const then = cfg ? (JSON.parse(cfg) as { schema?: number }).schema : undefined;
    if (then !== undefined && then !== tree.config.schema) blocked.push({ id: TREE_FILE, what: phrase(tree.lang, "log.undo.schema"), by: {}, at: "" });
  }
  if (taken) {
    base.notes = notesOf(tree, fp);
    for (const task of own.values()) {
      const was = taskBefore(tree, task, taken, fp, retractedBy(records), task.updated);
      if (isHanded(was.task) && !isHanded(task)) base.result!.handed = true;
      if (!was.held) continue;
      const rel = fp.touched.find((t) => t.id === task.id)?.rel;
      const later = others.filter((o) => o.op.at > fp.ops[0]!.op.at && o.op.files.some((f) => f.path === rel)).at(-1);
      if (later) held(task.id, written(tree, task.id, later), later);
      else blocked.push({ id: task.id, what: phrase(tree.lang, "log.undo.outside", { id: task.id }), by: {}, at: "" });
    }
  }
  const can = blocked.length === 0;
  return { ...base, can, ...(can ? {} : { reasonCode: "task.undo.blocked" as const }), counts, records, blocked };
}

/**
 * What an undo counts, as the Strom app reads it: of a result of several tasks `tasks` is how many of them it takes back
 * at once (spec 201, 2.13), the tasks it had founded and that are dropped said apart. Everywhere else as it always was.
 */
export const undoCounts = (counts: { back: number; out: number; tasks: number }, of: number): { back: number; out: number; tasks: number; dropped?: number } =>
  of > 1 ? { back: counts.back, out: counts.out, tasks: of, dropped: counts.tasks } : counts;

const retractedBy = (records: UndoPlan["records"]): Set<string> => new Set(records.filter((r) => r.how !== "back").map((r) => r.id));

/**
 * Undo the task's changes (call inside withTreeLock; the person's): planned again, refused as a whole when anything
 * holds it, else written as one operation — the task marked undone with the head before.
 */
export function applyTaskUndo(tree: Tree, task: Task, o: { givenIn?: "app" } = {}): { plan: UndoPlan; backup: { head: string; at: string } } {
  const plan = planTaskUndo(tree, task);
  if (!plan.can) {
    const code = plan.reasonCode ?? "task.undo.blocked";
    const said = code === "task.undo.blocked" ? undefined : stateRefusal(tree, task, printOf(tree, task))?.message;
    throw undoRefused(code, said ?? `the changes of ${task.id} are not undone: ${plan.blocked.length} change(s) since built on them — ${plan.blocked.slice(0, 3).map((b) => (b.what.includes(`[${b.id}]`) ? b.what : `${b.id} ${b.what}`)).join("; ")}`, { task: task.id, count: String(plan.blocked.length) }, { blocked: plan.blocked });
  }
  const at = now();
  const { fp, taken, own } = printOf(tree, task);
  const named = plan.tasks?.join(" ") ?? task.id;
  const from = taken ? `result ${taken.result.seq} of ${named} from ${taken.handover.to}` : "";
  const reason = taken ? `${from} undone by the person` : `the changes of ${task.id} undone by the person`;
  const before = new Map(fp.touched.map((t) => [t.id, t.before]));
  const inputs: AnyRecord[] = [];
  for (const r of plan.records) {
    const rec = tree.get<AnyRecord>(r.id);
    if (!rec) continue;
    if (r.how === "back") inputs.push(JSON.parse(before.get(r.id)!) as AnyRecord);
    else if (r.how === "out") inputs.push({ ...rec, retracted: { at, reason } } as AnyRecord);
    else inputs.push({ ...(rec as Task), state: "dropped", result: `undone with ${task.id}`, updated: at } as AnyRecord);
  }
  if (!plan.head) throw new StromError("the research has no history to undo from");
  const targets = [...(taken ? own.map((t) => t.id) : [task.id]), ...plan.records.map((r) => r.id)];
  if (taken) {
    const wrote = new Set(fp.touched.map((t) => t.id));
    for (const t of own) if (wrote.has(t.id)) inputs.push(taskBefore(tree, t, taken, fp, retractedBy(plan.records), at, plan.counts).task);
    const summary = `${from} undone: ${plan.counts.back} record(s) as they were, ${plan.counts.out} it added retracted, ${plan.counts.tasks} task(s) of it dropped`;
    tree.putMany(inputs, [], { op: RESULT_UNDO_OP, targets, summary, reason }, undefined, { whole: true });
    for (const rel of plan.notes!.gone) tree.removeFile(rel);
    return { plan, backup: { head: plan.head, at } };
  }
  const undone: NonNullable<Task["undone"]> = { at, by: tree.actor, ...(o.givenIn ? { givenIn: o.givenIn } : {}), head: plan.head, ...plan.counts };
  const fresh = tree.get<Task>(task.id) ?? task;
  inputs.push({ ...fresh, undone, updated: at });
  const summary = `${task.id} undone: ${plan.counts.back} record(s) as they were, ${plan.counts.out} it added retracted, ${plan.counts.tasks} task(s) of it dropped`;
  tree.putMany(inputs, [], { op: UNDO_OP, targets, summary, reason });
  return { plan, backup: { head: plan.head, at } };
}
