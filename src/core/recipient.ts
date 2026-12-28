// What the Strom app shows over the small research of a task somebody sent (spec 201 U9): /status `handover.from` — whom
// it is from, how far the work here is, and what was returned. Read at each making of /status (on its own thread, only
// in such a research); whether anything is new since the last result is the result's own word (core/taskresult.ts).

import type { ArchivesView } from "./archivesview.ts";
import { TASK_PACK_IDS_FROM, type Family, type Person, type Session, type Task } from "./model.ts";
import { openSessions } from "./session.ts";
import { handedIds } from "./smalltree.ts";
import type { FoundHandover } from "./taskfound.ts";
import { LEFT_MAX, packResult } from "./taskresult.ts";
import { isOver } from "./taskwork.ts";
import { oneLineName } from "./text.ts";
import type { Tree } from "./tree.ts";

/**
 * One task of the small research: not begun, being worked on, ended here, or gone back — `returnedIn`: the last result
 * it was in. `begun`: worked on before and not ended, nobody is at it now (`state` says working of it too: an app of
 * before knows no other word).
 */
export interface HandedTaskSaid {
  id: string;
  what: string;
  state: "open" | "working" | "done" | "returned";
  begun?: true;
  returnedIn?: { n: number; at: string; finished: boolean; left?: string };
}

export interface RecipientSaid {
  /** Whom the file said it is from; left out where it carries no name. */
  name?: string;
  /** The day the file was made. */
  since: string;
  task: { id: string; what: string };
  /** All of several handed over in one file (`task`: the first of them), each with how far it is. */
  tasks?: HandedTaskSaid[];
  /** The archives the person here let strom go to: nothing of it came in the file. */
  archives: number;
  started: boolean;
  working: boolean;
  found: { sources: number; facts: number; searches: number };
  returned?: { n: number; at: string; finished?: boolean };
  changedSince: boolean;
  left?: string;
}

const WHAT_MAX = 500;
/** The last result a task was in: of one handed over alone every result is its. */
function lastResult(h: FoundHandover, id: string): HandedTaskSaid["returnedIn"] {
  const r = h.tasks ? h.tasks.find((t) => t.id === id)?.returned : h.returned;
  return r && { n: r.seq, at: r.at, finished: !!r.finished, ...(r.left && !r.finished ? { left: r.left } : {}) };
}

/**
 * How far each task handed over is, the first of the file first. Work begun after its last result is work again: what
 * went back is not all of it any more (`returnedIn` still says what went).
 */
export function handedTasks(tree: Tree): HandedTaskSaid[] {
  const h = tree.config.handover;
  if (!h) return [];
  const sessions = tree.list<Session>("session");
  return handedIds(tree).map((id) => {
    const t = tree.get<Task>(id);
    const last = lastResult(h, id);
    const its = sessions.filter((s) => s.task === id);
    const over = isOver(t);
    const since = !!last && its.some((s) => (s.ended ?? s.started) > last.at);
    const now = its.some((s) => s.state === "open");
    const state = now ? "working" : last && !since ? "returned" : over ? "done" : its.some((s) => s.state === "closed" && (!last || (s.ended ?? "") > last.at)) ? "working" : "open";
    return { id, what: oneLineName(t?.what ?? "", WHAT_MAX), state, ...(state === "working" && !now ? { begun: true as const } : {}), ...(last ? { returnedIn: last } : {}) };
  });
}

const isDay = (s: string | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}/.test(s);
const madeHere = (id: string | undefined): boolean => !!id && Number(id.slice(1)) >= TASK_PACK_IDS_FROM;

/**
 * The archives the person decided for on this computer, where strom may go by it: those this research uses, else — none
 * named in it yet — any. The way strom takes without a decision is none of the person's.
 */
export function archivesLet(v: ArchivesView): number {
  const used = v.rows.filter((r) => r.item.used);
  return (used.length ? used : v.rows).filter(({ item }) => item.by === "person" && item.route !== "manual" && item.route !== "none").length;
}

/** Whether anything would go that the last result did not hold: told as the preview of a result tells it (an undo too). */
function changedSince(tree: Tree, shared: string | undefined): boolean {
  if (!tree.config.handover!.returned) return false;
  try {
    const r = packResult(tree, shared ? { shared } : {});
    return !r.same && !r.nothing;
  } catch {
    // a session at work: what it wrote so far is new
    return true;
  }
}

/** /status handover.from; undefined in a research that is no such one. */
export function recipientSaid(tree: Tree, o: { archives: () => number; shared?: string }): RecipientSaid | undefined {
  const h = tree.config.handover;
  if (!h) return undefined;
  const sessions = tree.list<Session>("session");
  const facts = [...tree.list<Person>("person"), ...tree.list<Family>("family")].reduce((n, r) => n + r.events.filter((e) => madeHere(e.id)).length, 0);
  const last = h.returned;
  const changed = changedSince(tree, o.shared);
  const ended = sessions.filter((s) => s.state === "closed").sort((a, b) => ((a.ended ?? a.started) < (b.ended ?? b.started) ? -1 : 1)).at(-1);
  // what is left as it was last said: of a result nothing changed since, the person's words (done: nothing is left)
  // of several each has its own words (`tasks`)
  const left = h.tasks ? undefined : (last && !changed ? (last.finished ? undefined : last.left) : ended?.next)?.trim().slice(0, LEFT_MAX);
  const name = oneLineName(h.from ?? "", WHAT_MAX);
  const day = isDay(h.since) ? h.since : tree.config.created;
  const tasks = h.tasks && handedTasks(tree);
  return {
    ...(name ? { name } : {}), since: (day ?? "").slice(0, 10),
    task: { id: h.task, what: oneLineName(tree.get<Task>(h.task)?.what ?? "", WHAT_MAX) },
    ...(tasks ? { tasks } : {}),
    archives: o.archives(), started: sessions.length > 0, working: openSessions(tree).length > 0,
    found: {
      sources: tree.list("source").filter((r) => madeHere(r.id)).length, facts,
      searches: tree.list("search").filter((r) => madeHere(r.id)).length,
    },
    ...(last ? { returned: { n: last.seq, at: last.at, ...(last.finished === undefined ? {} : { finished: last.finished }) } } : {}),
    changedSince: changed, ...(left ? { left } : {}),
  };
}
