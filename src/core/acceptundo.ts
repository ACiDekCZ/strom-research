// What a result taken in (core/taskaccept.ts) did to its task and to the files of notes/, for the undo of that taking
// in as a whole (spec 201 U6, core/taskundo.ts): only the sessions of the taking in, never the work done on the task
// here before or since. One result at a time, the last that stands: undone, the research is as after the one before.
//
// The task itself is no record simply put back: a note, a priority written on it since is somebody's own. What the
// taking in changed of it goes back value by value; one changed again since holds the whole undo.

import fs from "node:fs";
import path from "node:path";
import * as git from "./git.ts";
import type { Session, Task } from "./model.ts";
import { RECORD_TYPES } from "./model.ts";
import { broughtResults, takenResults, wholeHandover, type Handover } from "./handover.ts";
import { idOrder } from "./idorder.ts";
import { entryAt, inNotes } from "./taskaccept.ts";
import type { Footprint } from "./taskchanges.ts";
import { sha256 } from "./seal.ts";
import { stringifyCanonical } from "./json.ts";
import type { Tree } from "./tree.ts";
import { settledRecord } from "./validate.ts";

type Result = NonNullable<Handover["results"]>[number];
type Obj = Record<string, unknown>;

/** A result taken in and the hand-over it belongs to. */
export interface Standing {
  handover: Handover;
  result: Result;
}

/**
 * The result an undo of the task is of, with the task that keeps what is of the whole file: of several handed over as
 * one the last one of them all, whichever of them it brought (each brings what came before it too).
 */
export function standingOf(tree: Pick<Tree, "get">, task: Task): (Standing & { lead: Task }) | undefined {
  const own = standingResult(task);
  const whole = own && wholeHandover(tree, task, own.handover);
  const result = whole && takenResults(whole.handover).sort((a, b) => a.at.localeCompare(b.at) || a.seq - b.seq).at(-1);
  return whole && result ? { lead: whole.lead, handover: whole.handover, result } : own && { lead: task, ...own };
}

/** The tasks a result is of, as its lead says: those it holds, the lead itself for what is kept with it. */
export const tasksOfResult = (tree: Pick<Tree, "get">, lead: Task, r: Result): Task[] =>
  [...new Set([lead.id, ...(r.tasks ?? [])])].flatMap((id) => (id === lead.id ? lead : (tree.get<Task>(id) ?? [])));

/** The result taken in last that stands (never undone) and brought the task; undefined: none does. */
export function standingResult(task: Task): Standing | undefined {
  return (task.handovers ?? [])
    .flatMap((handover) => broughtResults(task, handover).map((result) => ({ handover, result })))
    .sort((a, b) => a.result.at.localeCompare(b.result.at) || a.result.seq - b.result.seq)
    .at(-1);
}

/** The result of the task undone last; undefined: none was. */
export const undoneResult = (task: Task): Standing | undefined =>
  (task.handovers ?? [])
    .flatMap((handover) => (handover.results ?? []).filter((r) => r.undone && (!r.tasks || r.tasks.includes(task.id))).map((result) => ({ handover, result })))
    .sort((a, b) => a.result.undone!.at.localeCompare(b.result.undone!.at) || a.result.seq - b.result.seq)
    .at(-1);

/** When the last undo of a result of the task was; undefined: none was. */
export const lastUndone = (task: Task): string | undefined => undoneResult(task)?.result.undone!.at;

/** The sessions that took it in: one file may be taken in at several goes; those of the same file undone before are not among them. */
export function resultSessions(tree: Tree, s: Standing): Session[] {
  return tree
    .list<Session>("session")
    .filter((x) => x.from?.handover === s.handover.id && x.from.seq === s.result.seq && (!s.result.session || idOrder(x.id, s.result.session) >= 0))
    .sort((a, b) => idOrder(a.id, b.id));
}

const same = (a: unknown, b: unknown): boolean => a === b || (a !== undefined && b !== undefined && stringifyCanonical(a) === stringifyCanonical(b));
/** Kept beside the values: lists others write on, and what the undo writes itself. */
const APART = new Set(["notes", "answers", "handovers", "updated", "created", "id", "type"]);

/** `now` without what `after` has more than `before`. */
function without<T>(now: T[] | undefined, before: T[] | undefined, after: T[] | undefined): T[] {
  const old = (before ?? []).map((x) => stringifyCanonical(x));
  const added: string[] = [];
  for (const x of (after ?? []).map((y) => stringifyCanonical(y))) {
    const i = old.indexOf(x);
    if (i < 0) added.push(x);
    else old.splice(i, 1);
  }
  return (now ?? []).filter((x) => {
    const i = added.indexOf(stringifyCanonical(x));
    if (i >= 0) added.splice(i, 1);
    return i < 0;
  });
}

/**
 * The task as it was before the result, with what others wrote on it since; `held`: a value the taking in changed was
 * changed again. `out`: the records the undo retracts — only of those the evidence still says whose they are.
 */
export function taskBefore(tree: Tree, task: Task, s: Standing, fp: Footprint, out: ReadonlySet<string>, at: string, counts?: { back: number; out: number; tasks: number }): { task: Task; held: boolean } {
  const rel = `data/${RECORD_TYPES.task.dir}/${task.id}.json`;
  const read = (rev: string): Task | undefined => {
    const text = git.showFile(tree.root, rev, rel);
    return text === undefined ? undefined : settledRecord(JSON.parse(text) as Task);
  };
  const next = structuredClone(task) as Task & Obj;
  let held = false;
  for (const c of [...fp.commits].reverse()) {
    const [before, after] = [read(`${c.head}^`), read(c.head)] as [(Task & Obj) | undefined, (Task & Obj) | undefined];
    if (!before || !after) continue;
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (APART.has(k) || same(before[k], after[k])) continue;
      if (!same(next[k], after[k])) held = true;
      else if (before[k] === undefined) delete next[k];
      else (next as Obj)[k] = before[k];
    }
    next.notes = without(next.notes, before.notes, after.notes);
    const answers = without(next.answers, before.answers, after.answers);
    if (answers.length || before.answers) next.answers = answers;
    else delete next.answers;
  }
  const undone = (r: Result): Result => {
    const { left: _l, refused: _r, conflicts: _c, joined: _j, waits: _w, questions: _q, of: _o, ids, words, ...was } = r;
    // what is retracted is somebody else's still; what stands as before is of here, its words written again here too
    const kept = Object.entries(ids ?? {}).filter(([, id]) => out.has(id));
    const said = (words ?? []).filter((k) => out.has(k.split(":")[0]!));
    return { ...was, ...(kept.length ? { ids: Object.fromEntries(kept) } : {}), ...(said.length ? { words: said } : {}), undone: { at, by: tree.actor, ...(r.tasks || !s.result.tasks ? counts : {}) } };
  };
  next.handovers = task.handovers!.map((h) => (h.id === s.handover.id ? { ...h, results: h.results!.map((r) => (r.id === s.result.id && !r.undone ? undone(r) : r)) } : h));
  next.updated = at;
  return { task: next, held };
}

/** Whether a file says what was written, however its lines end (another program on Windows). */
export function sameWritten(content: string, sha: string): boolean {
  return sha256(content) === sha || (content.includes("\r\n") && sha256(content.replaceAll("\r\n", "\n")) === sha);
}

/**
 * The files the result brought to notes/ — each as strom wrote it, whose it is at its head: `gone` untouched since (the
 * history keeps them), `kept` written in since, the person's own now.
 */
export function notesOf(tree: Tree, fp: Footprint): { gone: string[]; kept: string[] } {
  const came = new Map(fp.ops.flatMap((o) => o.op.files).filter((f) => f.path.startsWith("notes/")).map((f) => [f.path, f.sha]));
  const out = { gone: [] as string[], kept: [] as string[] };
  for (const [rel, sha] of came) {
    const file = path.join(tree.root, ...rel.split("/"));
    if (!inNotes(path.join(tree.root, "notes"), rel.slice("notes/".length)) || !entryAt(file)?.isFile()) continue;
    out[sameWritten(fs.readFileSync(file, "utf8"), sha) ? "gone" : "kept"].push(rel);
  }
  return out;
}

/** The facts the result brought into records of here, by their numbers. */
export function factsOf(s: Standing, befores: readonly (string | undefined)[]): string[] {
  return Object.values(s.result.ids ?? {}).filter((id) => /^E\d/u.test(id) && !befores.some((b) => b?.includes(`"${id}"`)));
}
