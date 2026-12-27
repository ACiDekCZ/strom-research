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
  /**
   * Whether the sessions of these tasks alone wrote the fact of a record: one made here added by them, one that came
   * changed by them, and nobody else since. What cannot be told — an operation of somebody else on the record that does
   * not say which of its facts it wrote — is no.
   */
  factOnlyOf(record: string, fact: string, tasks: ReadonlySet<string>): boolean;
  /** The sessions that ended, by the task they worked for (one made here is of the task it was made for), oldest first. */
  sessions(task: string): readonly Session[];
}

const isFact = (id: string): boolean => /^E\d+$/u.test(id);
/** Operations on a person or a family that name no fact and write none. */
const NO_FACT: ReadonlySet<string> = new Set(["note.add", "person.edit", "person.name", "family.child", "story.set", "story.approve"]);
/** The one that put in place what came. */
const OPENED = "task.open";

const DIRS: ReadonlySet<string> = new Set(Object.values(RECORD_TYPES).map((t) => `data/${t.dir}`));
const idOf = (rel: string): string | undefined => (rel.endsWith(".json") && DIRS.has(path.posix.dirname(rel)) ? path.posix.basename(rel, ".json") : undefined);

export function handedWork(tree: Tree): HandedWork {
  const handed = new Set(handedIds(tree));
  const sessions = tree.list<Session>("session");
  // who wrote what: under the session's name, or in the log its commit saved
  const wrote = new Map<string, Set<string>>();
  const first = new Map<string, { at: string; by?: string }>();
  const known = new Set(sessions.map((s) => s.id));
  // what was done to each person and family, for the facts in them
  interface Done { at: string; op: string; by?: string; facts: string[] }
  const done = new Map<string, Done[]>();
  for (const file of opsLogs(tree.dataDir)) {
    const log = path.basename(file).split(".")[0]!;
    for (const op of opsOfFile(file)) {
      const by = known.has(op.by) ? op.by : known.has(log) ? log : undefined;
      // a fact is no file of its own: the operation names it
      if (by) for (const id of op.targets) if (isFact(id)) wrote.set(id, (wrote.get(id) ?? new Set()).add(by));
      for (const f of op.files) {
        const id = idOf(f.path);
        if (!id) continue;
        if (by) wrote.set(id, (wrote.get(id) ?? new Set()).add(by));
        const was = first.get(id);
        if (!was || op.at < was.at) first.set(id, { at: op.at, ...(by ? { by } : {}) });
        if (/^[PF]/u.test(id) && op.op !== OPENED) done.set(id, [...(done.get(id) ?? []), { at: op.at, op: op.op, ...(by ? { by } : {}), facts: op.targets.filter(isFact) }]);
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
    factOnlyOf(record, fact, tasks) {
      const all = [...(done.get(record) ?? [])].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
      const named = all.find((d) => d.facts.includes(fact));
      if (!named) return false;
      const here = madeHere(fact);
      if (here && named.op !== "event.add") return false;
      const theirs = (d: Done): boolean => tasks.has(root(d.by && taskOf.get(d.by)) ?? "");
      // (one made here: nothing of before it can have written it)
      return all.every((d) => theirs(d) || (here && d.at < named.at) || (d.facts.length ? !d.facts.includes(fact) : NO_FACT.has(d.op)));
    },
    sessions: (task) => its.get(task) ?? [],
  };
}

/** A record, or a fact, made in the small research, not one that came. */
export const madeHere = (id: string): boolean => Number(id.replace(/^\D+/u, "")) >= TASK_PACK_IDS_FROM;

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
function goesWith(work: HandedWork, records: ReadonlyMap<string, AnyRecord>, tasks: ReadonlySet<string>, others: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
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

/**
 * What goes when only these tasks do, and the facts that stay (`apart`): those the work of a task that does not go wrote
 * alone, in a record that goes for something else. One that anything going names goes with it.
 */
export function partOf(
  work: HandedWork, records: ReadonlyMap<string, AnyRecord>, tasks: ReadonlySet<string>, others: ReadonlySet<string>,
  o: { sent: ReadonlySet<string>; without: (r: AnyRecord, apart: ReadonlySet<string>) => AnyRecord },
): { goes: Set<string>; apart: Set<string> } {
  const apart = new Set([...records.values()].flatMap((r) => factIds(r).filter((f) => !o.sent.has(f) && !(!madeHere(f) && o.sent.has(r.id)) && work.factOnlyOf(r.id, f, others))));
  for (;;) {
    const left = apart.size ? new Map([...records].map(([id, r]) => [id, factIds(r).some((f) => apart.has(f)) ? o.without(r, apart) : r])) : records;
    const goes = goesWith(work, left, tasks, others);
    const links = new Set<string>();
    if (apart.size) for (const id of goes) linksOf(withoutFactNumbers(left.get(id)), links);
    const named = [...apart].filter((f) => madeHere(f) && links.has(f));
    if (!named.length) return { goes, apart };
    for (const f of named) apart.delete(f);
  }
}

/** A record whose facts do not say their own numbers: what is left names others. */
const withoutFactNumbers = (r: AnyRecord | undefined): unknown => (r && factIds(r).length ? { ...r, events: (r as { events: object[] }).events.map((e) => ({ ...e, id: "" })) } : r);

/** Whether a task is over with here. */
export const isOver = (t: Task | undefined): boolean => !t || !!t.retracted || t.state === "done" || t.state === "dropped";
