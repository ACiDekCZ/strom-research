// Whose work each record of a small research is, where several tasks came into it in one file (spec 201 U7): told from the
// sessions that wrote it. What the person wrote outside a session is of no one task: it goes with whichever goes back.
// Read only.

import path from "node:path";
import { RECORD_TYPES, TASK_PACK_IDS_FROM, type AnyRecord, type Session, type Task } from "./model.ts";
import { opsLogs } from "./opslog.ts";
import { handedIds } from "./smalltree.ts";
import { factIds, opsOfFile, type Tree } from "./tree.ts";

export interface HandedWork {
  /** The tasks whose sessions wrote the record, or the fact (E…); none: nobody's in particular. A task handed over is its own. */
  of(id: string): readonly string[];
  /** The sessions that ended, by the task they worked for (one made here is of the task it was made for), oldest first. */
  sessions(task: string): readonly Session[];
}

const DIRS: ReadonlySet<string> = new Set(Object.values(RECORD_TYPES).map((t) => `data/${t.dir}`));
const idOf = (rel: string): string | undefined => (rel.endsWith(".json") && DIRS.has(path.posix.dirname(rel)) ? path.posix.basename(rel, ".json") : undefined);

export function handedWork(tree: Tree): HandedWork {
  const handed = new Set(handedIds(tree));
  const sessions = tree.list<Session>("session");
  // who wrote what: under the session's name, or in the log its commit saved
  const wrote = new Map<string, Set<string>>();
  const first = new Map<string, { at: string; by?: string }>();
  const known = new Set(sessions.map((s) => s.id));
  for (const file of opsLogs(tree.dataDir)) {
    const log = path.basename(file).split(".")[0]!;
    for (const op of opsOfFile(file)) {
      const by = known.has(op.by) ? op.by : known.has(log) ? log : undefined;
      // a fact is no file of its own: the operation names it
      if (by) for (const id of op.targets) if (/^E\d+$/u.test(id)) wrote.set(id, (wrote.get(id) ?? new Set()).add(by));
      for (const f of op.files) {
        const id = idOf(f.path);
        if (!id) continue;
        if (by) wrote.set(id, (wrote.get(id) ?? new Set()).add(by));
        const was = first.get(id);
        if (!was || op.at < was.at) first.set(id, { at: op.at, ...(by ? { by } : {}) });
      }
    }
  }
  const taskOf = new Map(sessions.map((s) => [s.id, s.task]));
  /** The task handed over a task is of: itself, or the one in whose session it was made. */
  const root = (id: string | undefined, seen: ReadonlySet<string> = new Set()): string | undefined => {
    if (!id || handed.has(id)) return id;
    const by = first.get(id)?.by;
    return by && !seen.has(id) ? root(taskOf.get(by), new Set([...seen, id])) : undefined;
  };
  const its = new Map<string, Session[]>();
  for (const s of sessions) {
    const t = root(s.task);
    if (t && s.state === "closed") its.set(t, [...(its.get(t) ?? []), s]);
  }
  const end = (s: Session): string => s.ended ?? s.started;
  for (const list of its.values()) list.sort((a, b) => (end(a) < end(b) ? -1 : end(a) > end(b) ? 1 : Number(a.id.slice(1)) - Number(b.id.slice(1))));
  const order = [...handed];
  return {
    of(id) {
      if (handed.has(id)) return [id];
      const of = new Set([...(wrote.get(id) ?? [])].map((s) => root(taskOf.get(s))));
      return order.filter((t) => of.has(t));
    },
    sessions: (task) => its.get(task) ?? [],
  };
}

/** Every number a record names as a link (not the words of its texts). */
function linksOf(v: unknown, out: Set<string>): void {
  if (typeof v === "string") return void (/^[A-Z]{1,2}\d{4,}$/u.test(v) && out.add(v));
  if (Array.isArray(v)) return v.forEach((x) => linksOf(x, out));
  if (v && typeof v === "object") for (const x of Object.values(v)) linksOf(x, out);
}

/**
 * What of `records` goes when only these tasks do: what their work or nobody's in particular wrote, and whatever of
 * another's work that leans on. A task handed over that does not go never does.
 */
export function goesWith(work: HandedWork, records: ReadonlyMap<string, AnyRecord>, tasks: ReadonlySet<string>, others: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  const madeHere = (id: string): boolean => Number(id.replace(/^\D+/u, "")) >= TASK_PACK_IDS_FROM;
  // a fact found here goes in the record it is of
  const owner = new Map([...records.values()].flatMap((r) => factIds(r).filter(madeHere).map((f) => [f, r.id] as const)));
  const next = [...records.keys()].filter((id) => ((of) => !others.has(id) && (!of.length || of.some((t) => tasks.has(t))))(work.of(id)));
  while (next.length) {
    const id = next.pop()!;
    if (out.has(id)) continue;
    out.add(id);
    const links = new Set<string>();
    linksOf({ ...records.get(id)!, id: "" }, links);
    for (const l of links) {
      const its = owner.get(l) ?? l;
      if (madeHere(l) && !out.has(its) && !others.has(its) && records.has(its)) next.push(its);
    }
  }
  return out;
}

/** Whether a task is over with here. */
export const isOver = (t: Task | undefined): boolean => !t || !!t.retracted || t.state === "done" || t.state === "dropped";
