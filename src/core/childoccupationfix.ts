// strom fixes child-occupations (D15a, 1211): before strom 1.43.0 an agent reading a form could write the column of
// occupations of a child — "v domácnosti" (at home) of a six-year-old on a home certificate — as a fact OCCU, and the
// Strom app's card showed it in the place of the occupation the person had later (core/childoccupation.ts). Found: a
// fact OCCU of the research whose value says no occupation (assets/terms/not-occupations.json) of a person certainly
// under 15 at its date (its own, else its record's), their birth known. Set right on a person's word alone: each such
// fact withdrawn with the reason naming the record it came from (its transcript keeps the words) — never deleted. The
// person's own value, one they confirmed against the scan, and an imported family tree's are left and said why; an
// adult's ("a woman in the household") is never found. Free, one operation, kept for its undo
// (CHILD_OCCUPATIONS_FILE): each fact back as it was where still as the fix left it.

import fs from "node:fs";
import path from "node:path";
import { childOccupation } from "./childoccupation.ts";
import type { Person, Status, TreeConfig } from "./model.ts";
import { phrase } from "./phrases.ts";
import { now, type Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/** The strom that sets them right. */
export const CHILD_OCCUPATIONS_SINCE = "1.43.0";
/** Where the fix keeps what it changed, for its undo (sealed like the rest of quality/). */
export const CHILD_OCCUPATIONS_FILE = "quality/child-occupations.json";

/** One fact withdrawn: whose, which, its value, the person's age then, the records it cites. */
export interface ChildOccupationFix {
  owner: string;
  event: string;
  value: string;
  date?: string;
  age: number;
  sources: string[];
  /** Its status before it was withdrawn (kept by the run, for the undo). */
  status?: Status;
}

/** One left as it is: the person's own value (or one they confirmed against the scan), an imported family tree's. */
export interface ChildOccupationLeft {
  owner: string;
  event: string;
  value: string;
  age: number;
  why: "user" | "import";
}

export interface ChildOccupationFindings {
  fixes: ChildOccupationFix[];
  left: ChildOccupationLeft[];
}

interface ChildOccupationFile {
  v: 1;
  runs: { at: string; version: string; items: ChildOccupationFix[] }[];
}

/** The facts OCCU of children that are a form's column: those to withdraw and those left, each once. */
export function childOccupationFixes(tree: Tree): ChildOccupationFindings {
  const fixes: ChildOccupationFix[] = [];
  const left: ChildOccupationLeft[] = [];
  for (const p of tree.list<Person>("person")) {
    if (p.retracted || p.mergedInto) continue;
    for (const e of p.events) {
      if (e.kind !== "OCCU" || e.retracted || e.status === "retracted" || e.status === "disproven") continue;
      const age = childOccupation(tree, p, e);
      if (age === undefined) continue;
      const value = e.value ?? "";
      const why = e.confirmed || e.origin?.by === "user" ? "user" : e.origin?.by === "import" ? "import" : undefined;
      if (why) {
        left.push({ owner: p.id, event: e.id, value, age, why });
        continue;
      }
      fixes.push({ owner: p.id, event: e.id, value, ...(e.date ? { date: e.date } : {}), age, sources: [...new Set(e.citations.map((c) => c.source))] });
    }
  }
  return { fixes, left };
}

function readFile(tree: Tree): ChildOccupationFile {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(tree.root, ...CHILD_OCCUPATIONS_FILE.split("/")), "utf8")) as Partial<ChildOccupationFile>;
    return { v: 1, runs: Array.isArray(f.runs) ? f.runs : [] };
  } catch {
    return { v: 1, runs: [] };
  }
}

const fileContent = (f: ChildOccupationFile) => JSON.stringify(f, null, 2) + "\n";

/** Why a fact is withdrawn, in the research's language: the record that keeps the words named. */
export function childOccupationReason(lang: string, it: Pick<ChildOccupationFix, "value" | "age" | "sources">): string {
  return it.sources.length
    ? phrase(lang, "fix.childocc.retracted", { value: it.value, age: it.age, sources: it.sources.join(", ") })
    : phrase(lang, "fix.childocc.retracted.none", { value: it.value, age: it.age });
}

/**
 * The fix: each fact found withdrawn with its reason — one changed since it was found (withdrawn, its value another)
 * is left and counted. One operation, what it changed kept for its undo. Inside withTreeLock.
 */
export function applyChildOccupations(tree: Tree, items: ChildOccupationFix[], version: string, config?: (c: TreeConfig) => void): { changed: number; records: number; left: number } {
  const at = now();
  const records = new Map<string, Person>();
  const done: ChildOccupationFix[] = [];
  let left = 0;
  for (const it of items) {
    const was = records.get(it.owner) ?? tree.get<Person>(it.owner);
    if (!was || was.retracted) {
      left++;
      continue;
    }
    const p = records.get(it.owner) ?? structuredClone(was);
    const e = p.events.find((x) => x.id === it.event);
    if (!e || e.retracted || e.status === "retracted" || (e.value ?? "") !== it.value) {
      left++;
      continue;
    }
    done.push({ ...it, status: e.status });
    e.retracted = { at, reason: childOccupationReason(tree.lang, it) };
    e.status = "retracted";
    records.set(p.id, p);
  }
  if (!done.length) return { changed: 0, records: 0, left };
  const file = readFile(tree);
  file.runs.push({ at, version, items: done });
  tree.putMany(
    [...records.values()],
    [{ rel: CHILD_OCCUPATIONS_FILE, content: fileContent(file) }],
    {
      op: "childocc.fix",
      targets: [...records.keys()].sort(idOrder),
      summary: `columns of occupations of children withdrawn: ${done.length} in ${records.size} records (fix child-occupations)`,
      reason: "fix child-occupations",
    },
    config,
  );
  return { changed: done.length, records: records.size, left };
}

/** What the fix withdrew and is not undone yet. */
export function childOccupationsDone(tree: Tree): ChildOccupationFix[] {
  return readFile(tree).runs.flatMap((r) => r.items);
}

/**
 * The fix undone: each fact back as it was (its status) where still withdrawn by the fix — one changed since is left
 * and counted. One operation; what the fix kept is emptied.
 */
export function undoChildOccupations(tree: Tree, config?: (c: TreeConfig) => void): { restored: number; records: number; left: number } {
  const file = readFile(tree);
  if (!file.runs.length) return { restored: 0, records: 0, left: 0 };
  const records = new Map<string, Person>();
  let restored = 0;
  let left = 0;
  for (const run of [...file.runs].reverse()) {
    for (const it of [...run.items].reverse()) {
      const was = records.get(it.owner) ?? tree.get<Person>(it.owner);
      const p = was && !was.retracted ? (records.get(it.owner) ?? structuredClone(was)) : undefined;
      const e = p?.events.find((x) => x.id === it.event);
      if (!p || !e || e.retracted?.at !== run.at) {
        left++;
        continue;
      }
      delete e.retracted;
      e.status = it.status ?? "lead";
      records.set(p.id, p);
      restored++;
    }
  }
  tree.putMany(
    [...records.values()],
    [{ rel: CHILD_OCCUPATIONS_FILE, content: fileContent({ v: 1, runs: [] }) }],
    {
      op: "childocc.unfix",
      targets: [...records.keys()].sort(idOrder),
      summary: `columns of occupations of children put back as they were: ${restored} in ${records.size} records${left ? `, ${left} changed since left` : ""} (fix child-occupations undone)`,
    },
    config,
  );
  return { restored, records: records.size, left };
}
