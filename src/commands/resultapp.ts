// The result of a task taken in from the Strom app, and what became of it (spec 201 U5; the plan before it:
// acceptapp.ts). The person decided by the keys of a plan they saw: they are read against the plan as it is under the
// research's lock, and another one by then refuses the whole with what it is now. Of the person's own computer nobody
// is asked: all of it is written but what the two sides say differently and what is to be taken back — that waits.
//
// What was decided is kept with the result (`decided`): what it was about here, never words of the result.

import { eventName } from "../cli/human.ts";
import { ui } from "../cli/ui.ts";
import { standingResult } from "../core/acceptundo.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { yearLabel } from "../core/gdate.ts";
import { fileRefusal } from "../core/handin.ts";
import { isHanded } from "../core/handover.ts";
import type { Event, ResultDecided, ResultWritten, Source, Task } from "../core/model.ts";
import { birthEvent, deathEvent, displayName } from "../core/people.ts";
import { recordLabel } from "../core/find.ts";
import { acceptResult, type AcceptOptions } from "../core/taskaccept.ts";
import { fieldWord, type Choice } from "../core/taskdecide.ts";
import { nowOf } from "../core/taskplan.ts";
import { applyTaskUndo } from "../core/taskundo.ts";
import { clipText } from "../core/text.ts";
import type { KnownTree, Tree } from "../core/tree.ts";
import { appPlan, isOffered, keySaid, movedError, resultAside } from "./acceptapp.ts";

type Json = Record<string, unknown>;

export const SAME = ["same", "other", "later"] as const;

/** What the app asks for, as the bridge checked it (core/live-handover.ts acceptBody). */
export interface AcceptAsk {
  /** The SHA-256 of the file put aside. */
  file: string;
  /** A result of the person's own computer, taken in as it was opened: nobody looked at its plan. */
  own?: true;
  base?: string;
  take?: string[];
  same?: Record<string, (typeof SAME)[number]>;
}

export interface AcceptWith {
  known: KnownTree[];
  shared: string;
  commit: () => void;
  /** Nothing refuses it any more: what is taken in, and how many images it brings. */
  begin: (of: { task: string; handover: string; result: string; scans: number }) => void;
  at: AcceptOptions["at"];
}

const bad = (what: string, field: string): StromError => new StromError(what, { code: "handover.body", params: { field } });

/** A task as the app knows it: one that waits for its result is `handed`. */
export const taskSaid = (t: Task): { id: string; state: string } => ({ id: t.id, state: isHanded(t) ? "handed" : t.state });

const NOTHING: ResultWritten = { new: 0, changes: 0, conflicts: 0, scans: 0 };

/** Take in the result of a file put aside, as the person decided; what the app reads of it. */
export function acceptAside(tree: Tree, ask: AcceptAsk, o: AcceptWith): Json {
  const aside = resultAside(o.known, o.shared, ask.file);
  const { manifest } = aside.file;
  let done;
  try {
    done = acceptResult(tree, {
      manifest, shared: o.shared, commit: o.commit, at: o.at, read: (now) => aside.read(now),
      choose(plan, h, r): Choice {
        if (ask.own && h.audience !== "own") throw bad('"own": the task was handed to somebody else, the person decides', "own");
        let choice: Choice = { ask: true, unseen: true };
        if (!ask.own) {
          if (plan.hash !== ask.base) throw movedError(appPlan(tree, plan, h.handover, r));
          const items = new Map(plan.items.map((x) => [keySaid(x.key), x]));
          const take = (ask.take ?? []).map((k) => {
            const x = items.get(k);
            if (!x || !["change", "gone", "back", "task"].includes(x.sort)) throw bad(`"take": ${k} is no change of the plan`, "take");
            return x.n;
          });
          const said = Object.entries(ask.same ?? {}).map(([k, is]) => {
            const x = items.get(k);
            if (!x || !isOffered(x)) throw bad(`"same": ${k} is no person the plan asks about`, "same");
            return { n: x.n, is };
          });
          const of = (is: string): number[] => said.filter((x) => x.is === is).map((x) => x.n);
          choice = { take, same: of("same"), other: of("other"), ask: true };
        }
        const come = new Set(plan.fresh.map((x) => x.id));
        o.begin({ task: h.task.id, handover: h.handover.id, result: manifest.result.id, scans: r.files.filter((f) => come.has(f.id)).length });
        return choice;
      },
      news: (plan, h, r) => appPlan(tree, plan, h.handover, r).counts.new,
    });
  } catch (e) {
    // two pairs said to be the same person
    if (e instanceof StromError && e.code === "task.accept-number") throw bad(e.message, "same");
    throw fileRefusal(e);
  }
  const task = tree.get<Task>(done.plan.task)!;
  return {
    result: manifest.result.id, written: done.said ?? NOTHING, left: done.waits, tasks: [taskSaid(task)],
    ...(standingResult(task)?.result.id === manifest.result.id ? { undo: true } : {}),
  };
}

// ------------------------------------------------------------------------------------------------------ what became of it

type Result = NonNullable<ReturnType<typeof standingResult>>["result"];

export interface FoundResult {
  task: Task;
  handover: NonNullable<Task["handovers"]>[number];
  result: Result;
}

/** A result taken in here by its number: the one that stands, else the last one undone. */
export function resultOf(tree: Tree, id: string): FoundResult | undefined {
  const all = tree.list<Task>("task").flatMap((task) => (task.handovers ?? []).flatMap((handover) => (handover.results ?? []).filter((r) => r.id === id).map((result) => ({ task, handover, result }))));
  return all.find((x) => !x.result.undone) ?? all.sort((a, b) => a.result.undone!.at.localeCompare(b.result.undone!.at)).at(-1);
}

/** GET handover/results/<r>: whether it is taken in, how much of it was written, what the person decided. */
export function resultSaid(tree: Tree, id: string): Json {
  const found = resultOf(tree, id);
  if (!found) return { result: id, state: "none" };
  const { task, result: r } = found;
  const left = r.waits?.length ?? 0;
  return {
    result: id, state: r.undone ? "undone" : "accepted", at: r.undone?.at ?? r.at, tasks: [taskSaid(task)],
    ...(r.written ? { written: r.written } : {}), left,
    ...(!r.undone && standingResult(task)?.result === r ? { undo: true } : {}),
    decisions: (r.decided ?? []).map((d) => decisionSaid(tree, d)),
  };
}

/**
 * Its taking in undone, as the person asks by its number (strom handover do undo): the one that stands, no other. Undone
 * by now — the same said twice, a strom ended before it answered —, what was done then.
 */
export function undoResult(tree: Tree, id: string, save: (task: string) => void): Json {
  const found = resultOf(tree, id);
  if (!found) throw new UsageError("no such result taken in here", { hint: "strom task list --handed", code: "handover.none" });
  const said = (undone: Json, more: Json = {}): Json => ({ undone, tasks: [taskSaid(tree.get<Task>(found.task.id)!)], ...more });
  if (found.result.undone) {
    save(found.task.id);
    const { back = 0, out = 0, tasks = 0 } = found.result.undone;
    return said({ back, out, tasks });
  }
  if (standingResult(found.task)?.result !== found.result)
    throw new UsageError(`another result of ${found.task.id} was taken in after it: that one first`, { hint: `strom task undo ${found.task.id}`, code: "task.undo.state", params: { task: found.task.id } });
  const { plan, backup } = applyTaskUndo(tree, found.task, { givenIn: "app" });
  return said(plan.counts, { backup });
}

const NAME_MAX = 120;
const TITLE_MAX = 200;
const oneLine = (s: string, max: number): string => clipText(s.normalize("NFC").replace(/[\s\p{Cc}]+/gu, " ").trim(), max).text;

export function personSaid(tree: Tree, id: string, years = false): Json | undefined {
  const p = nowOf(tree, id);
  if (p?.type !== "person") return undefined;
  const year = (e: Event | undefined): string | undefined => (e?.date ? yearLabel(e.date) : undefined);
  const [born, died] = years ? [year(birthEvent(p)), year(deathEvent(p))] : [];
  return { id: p.id, name: oneLine(displayName(p), NAME_MAX) || "?", ...(born ? { born } : {}), ...(died ? { died } : {}) };
}

function decisionSaid(tree: Tree, d: ResultDecided): Json {
  const { lang } = tree;
  const pair = ["same", "other", "later"].includes(d.choice);
  const person = personSaid(tree, (pair ? d.like : d.id) ?? "");
  const on = (d.id === undefined ? undefined : nowOf(tree, d.id));
  const field = d.field ? fieldWord(lang, d.field) : undefined;
  const kind = d.kind ? eventName(d.kind as Event["kind"], lang) : undefined;
  const whole = d.field === "events" || field === undefined;
  const what = kind ? (whole ? kind : `${kind}: ${field}`) : field;
  const title = pair ? (person?.name as string | undefined) : person || !on ? what : [oneLine(recordLabel(tree, on), TITLE_MAX), what].filter(Boolean).join(": ");
  const s = (d.source === undefined ? undefined : nowOf(tree, d.source)) as Source | undefined;
  const [first = "", ...rest] = [...(title || ui(lang, d.type === "task" ? "ui.result.task" : "ui.result.other"))];
  return {
    title: first.toLocaleUpperCase(lang) + rest.join(""), ...(person ? { person } : {}), choice: d.choice, by: "human",
    ...(s?.type === "source" ? { source: { title: oneLine(recordLabel(tree, s), TITLE_MAX), ...(s.folio ?? s.locator ? { page: oneLine(String(s.folio ?? s.locator), 80) } : {}) } } : {}),
  };
}
