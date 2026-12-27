// What a result taken in left to the person (spec 201 V3, 2.12): whether two people are one (kind `same`: over its
// hypothesis, decided as any other), and the rest of the result nobody decided yet (kind `result-left`: shown by its file
// again). The file lies in the shared folder till all of it is decided, a newer result is taken in or it is undone — half
// a year at most.

import fs from "node:fs";
import path from "node:path";
import { standingResult, type Standing } from "./acceptundo.ts";
import { yearLabel } from "./gdate.ts";
import { FILE_SHA, handInFile, keepHandIn } from "./handin.ts";
import type { Event, Hypothesis, Task } from "./model.ts";
import { birthEvent, deathEvent, displayName } from "./people.ts";
import { nowOf } from "./taskplan.ts";
import { clipText } from "./text.ts";
import type { Tree } from "./tree.ts";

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
  result: string;
  from: FromSaid;
  at: string;
  items: number;
  /** Its file, by its SHA-256 (one taken in by the terminal: not known). */
  file?: string;
}

/** The results with something nobody decided: of each task the last one that stands (a newer one brings what was in it too). */
export function resultsLeft(tree: Tree): ResultLeft[] {
  return tasksWithResults(tree).flatMap((task) => {
    const s = standingResult(task);
    const items = s?.result.waits?.length ?? 0;
    return !s || !items ? [] : [{ task: task.id, result: s.result.id, from: fromSaid(s), at: s.result.at, items, ...(s.result.file && FILE_SHA.test(s.result.file) ? { file: s.result.file } : {}) }];
  });
}

/** Its file as it lies there; only looked at (asked about, one stays another day: core/handin.ts putAside). */
export const liesThere = (shared: string, sha: string): boolean => !!fs.lstatSync(path.resolve(handInFile(shared, sha)), { throwIfNoEntry: false })?.isFile();

/** The files of this research's results that stay, and those that need not any more: as a result is taken in or undone, and once an hour. */
export function keepLeft(tree: Tree, shared: string): void {
  const needs = new Map<string, number>();
  for (const r of resultsLeft(tree)) if (r.file) needs.set(r.file, Date.parse(r.at) + KEEP_LEFT_MS);
  keepHandIn(shared, tree.config.id, needs);
}
