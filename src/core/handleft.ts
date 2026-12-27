// What a result taken in left to the person (spec 201 V3, 2.12): whether two people are one (kind `same`: over its
// hypothesis, decided as any other), and the rest of the result nobody decided yet (kind `result-left`: shown by its file
// again). The file lies in the shared folder till all of it is decided, a newer result is taken in or it is undone — half
// a year at most.

import fs from "node:fs";
import path from "node:path";
import { resultSessions, standingOf, type Standing } from "./acceptundo.ts";
import { takenResults, wholeHandover } from "./handover.ts";
import { yearLabel } from "./gdate.ts";
import { FILE_SHA, handInFile, keepHandIn } from "./handin.ts";
import type { Event, Hypothesis, ResultWritten, Session, Task } from "./model.ts";
import { birthEvent, deathEvent, displayName } from "./people.ts";
import { idOrder } from "./idorder.ts";
import { nowOf } from "./taskplan.ts";
import { clipText } from "./text.ts";
import { Tree, type Op } from "./tree.ts";
import type { Env } from "./paths.ts";
import { keptNames, reviewOf, reviewsDir, type ReviewKept } from "./resultreview.ts";

const KEEP_LEFT_MS = 180 * 24 * 3_600_000;
const NAME_MAX = 120;

export const oneLine = (s: string, max: number): string => clipText(s.normalize("NFC").replace(/[\s\p{Cc}]+/gu, " ").trim(), max).text;

/** A person as the app names one: the number and the name, with `years` when born and dead. */
export function personSaid(tree: Tree, id: string, years = false): { id: string; name: string; born?: string; died?: string } | undefined {
  const p = nowOf(tree, id);
  if (p?.type !== "person") return undefined;
  const year = (e: Event | undefined): string | undefined => (e?.date ? yearLabel(e.date) : undefined);
  const [born, died] = years ? [year(birthEvent(p)), year(deathEvent(p))] : [];
  return { id: p.id, name: oneLine(displayName(p), NAME_MAX) || "?", ...(born ? { born } : {}), ...(died ? { died } : {}) };
}

export interface FromSaid {
  name: string;
  kind: "person" | "computer";
}
export const fromSaid = (s: Standing): FromSaid => ({ name: oneLine(s.handover.to, NAME_MAX), kind: s.handover.own ? "computer" : "person" });

export interface AskedSame {
  hypothesis: Hypothesis;
  from: FromSaid;
  task: string;
  at: string;
  person: { id: string; name: string; born?: string };
  other: { id: string; name: string; born?: string };
}

const tasksWithResults = (tree: Tree): Task[] => tree.list<Task>("task").filter((t) => !t.retracted && t.handovers?.some((h) => h.results?.some((r) => !r.undone)));

/** Whether two people are one, asked as a result was taken in and open still: neither decided nor left open by the person. */
export function askedSame(tree: Tree): AskedSame[] {
  const out: AskedSame[] = [];
  const seen = new Set<string>();
  for (const task of tasksWithResults(tree))
    for (const handover of task.handovers!)
      for (const result of handover.results ?? [])
        for (const id of result.undone ? [] : (result.questions ?? [])) {
          const h = tree.get<Hypothesis>(id);
          if (!h || seen.has(id) || h.retracted || h.mergedInto || h.state !== "open" || h.leftOpen) continue;
          const persons = h.variants.flatMap((v) => v.links ?? []).flatMap((l) => (l.kind === "same" ? [l.persons] : []))[0] ?? [];
          const [person, other] = persons.length === 2 ? persons.map((p) => personSaid(tree, p, true)) : [];
          // (one of them gone, or both one by now: nothing to ask of two)
          if (!person || !other || person.id === other.id) continue;
          seen.add(id);
          const { died: _p, ...a } = person;
          const { died: _o, ...b } = other;
          out.push({ hypothesis: h, from: fromSaid({ handover, result }), task: task.id, at: h.created, person: a, other: b });
        }
  return out;
}

export interface ResultLeft {
  task: string;
  /** Of several handed over together those it holds. */
  tasks?: string[];
  result: string;
  from: FromSaid;
  at: string;
  items: number;
  /** Its file, by its SHA-256 (one taken in by the terminal: not known). */
  file?: string;
}

/** The results with something nobody decided: of each task the last one that stands (a newer one brings what was in it too). */
export function resultsLeft(tree: Tree): ResultLeft[] {
  const seen = new Set<string>();
  return tasksWithResults(tree).flatMap((task) => {
    const s = standingOf(tree, task);
    const items = s?.result.waits?.length ?? 0;
    if (!s || !items || seen.has(s.result.id)) return [];
    seen.add(s.result.id);
    return [{ task: s.lead.id, ...(s.result.tasks ? { tasks: s.result.tasks } : {}), result: s.result.id, from: fromSaid(s), at: s.result.at, items, ...(s.result.file && FILE_SHA.test(s.result.file) ? { file: s.result.file } : {}) }];
  });
}

/** A change of the history that took a result in, as the app shows it (/log `accept`). */
export interface AcceptLogged {
  result: string;
  n: number;
  from: FromSaid;
  tasks: string[];
  /** Who decided it: the agent only where the person chose so before (core/handoverdecide.ts). */
  by: "human" | "agent";
  /** How much this change wrote (one result may be taken in at several goes). */
  written?: ResultWritten;
  /** Of what an agent proposed (core/resultreview.ts), how much the person went by in this change and how much otherwise. */
  review?: { agent: number; human: number };
  /** How much of the result nobody decided yet, now. */
  left: number;
  /** The last one taken in that stands: its undo is offered here. */
  undo?: true;
  /** Undone since. */
  undone?: true;
}

/** What result a commit took in, as it is now; undefined: none. */
export function acceptOf(tree: Tree, ops: readonly Op[]): AcceptLogged | undefined {
  for (const op of ops) {
    if (op.op !== "task.accept") continue;
    const session = tree.get<Session>(op.by);
    const from = session?.from;
    const task = session?.task ? tree.get<Task>(session.task) : undefined;
    const own = from && task?.handovers?.find((h) => h.id === from.handover);
    // of several handed over as one: what is of the whole result is by the one that keeps it
    const handover = own && (wholeHandover(tree, task!, own)?.handover ?? own);
    // taken in, undone and taken in once more: an entry of its own each time, the last one begun before this session
    const result = handover?.results?.filter((r) => r.seq === from!.seq && (!r.session || idOrder(r.session, session!.id) <= 0)).at(-1);
    if (!from || !task || !handover || !result) continue;
    const s = { handover, result };
    const undo = standingOf(tree, task)?.result === result && resultSessions(tree, s).at(-1)?.id === session!.id;
    return {
      result: result.id, n: result.seq, from: fromSaid(s), tasks: from.tasks ?? [task.id], by: from.by ?? "human", ...(from.written ? { written: from.written } : {}), ...(from.review ? { review: from.review } : {}),
      left: result.undone ? 0 : (result.waits?.length ?? 0), ...(undo ? { undo: true as const } : {}), ...(result.undone ? { undone: true as const } : {}),
    };
  }
  return undefined;
}

/** Its file as it lies there; only looked at (asked about, one stays another day: core/handin.ts putAside). */
export const liesThere = (shared: string, sha: string): boolean => !!fs.lstatSync(path.resolve(handInFile(shared, sha)), { throwIfNoEntry: false })?.isFile();

/** The look at a result of a task handed over, as the tasks that wait for it say it (`waiting[].handed.review`). */
export interface HandedReview {
  file: string;
  result: string;
  state: string;
  auto: boolean;
  done: number;
  total: number;
}

let shown: { root: string; sig: string; of: Map<string, HandedReview> } | undefined;

/**
 * How the agent's looks stand, by the hand-over: the one at work, else the one of the last result that is not taken in,
 * while its file lies there. Asked at every /status: read again only when something of them moved (`head`: the research's).
 */
export function handedReviews(root: string, env: Env, shared: () => string, head: () => string): ReadonlyMap<string, HandedReview> {
  const names = keptNames(root);
  const none = new Map<string, HandedReview>();
  if (!names.length) return none;
  const sig = [head(), ...names.map((n) => `${n} ${fs.statSync(path.join(reviewsDir(root), `${n}.json`), { throwIfNoEntry: false })?.mtimeMs}`)].join("\n");
  const at = shared();
  if (shown?.root === root && shown.sig === sig && [...shown.of.values()].every((r) => r.state !== "running" && liesThere(at, r.file))) return shown.of;
  const tree = Tree.open(root, env);
  const takenIn = (r: ReviewKept): boolean => !!tree.get<Task>(r.tasks[0] ?? "")?.handovers?.some((h) => h.id === r.handover && takenResults(h).some((y) => y.id === r.result));
  const all = names.flatMap((n) => reviewOf(tree, n) ?? []).filter((r) => r.state === "running" || (liesThere(at, r.file) && !takenIn(r)));
  const last = (r: ReviewKept): number[] => [r.state === "running" ? 1 : 0, r.seq, r.started];
  all.sort((a, b) => last(a).map((x, i) => x - last(b)[i]!).find((d) => d) ?? 0);
  const of = new Map(all.map((r) => [r.handover, { file: r.file, result: r.result, state: r.state, auto: r.auto, done: r.done, total: r.total }]));
  shown = { root, sig, of };
  return of;
}

/** The files of this research's results that stay, and those that need not any more: as a result is taken in or undone, and once an hour. */
export function keepLeft(tree: Tree, shared: string): void {
  const needs = new Map<string, number>();
  for (const r of resultsLeft(tree)) if (r.file) needs.set(r.file, Date.parse(r.at) + KEEP_LEFT_MS);
  keepHandIn(shared, tree.config.id, needs);
}
