// The whole list of what the agent decided of the tasks to look at again, a page at a time (GET /review/decided, feature
// task.review.decided): searched and narrowed here, so that the app never takes all of it. What can still be undone is
// looked at for the tasks of the page alone (it compares each task whole).

import type { Person, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { actsAsArchive } from "./state.ts";
import { taskKind } from "./taskkind.ts";
import { searchFold } from "./text.ts";
import { allDecidedByAgent, decidedItem, decidedListRev, taskPeople, type ReviewDecidedItem, type ReviewDid } from "./taskreview.ts";

/** What the agent did, as the list is narrowed by it (did=); noted is none of its decisions. */
export const DECIDED_DIDS = ["kept", "reworded", "dropped", "merged", "restored"] as const satisfies readonly ReviewDid[];
export type DecidedDid = (typeof DECIDED_DIDS)[number];

/** So many decisions a page gives unless asked otherwise, and at most. */
export const DECIDED_PAGE = 20;
export const DECIDED_PAGE_MAX = 100;
/** At most so many characters of what is searched for. */
const DECIDED_QUERY_MAX = 100;

export interface DecidedAsk {
  from: number;
  count: number;
  /** Only what the agent did so (any of them). */
  dids?: DecidedDid[];
  q?: string;
}

/** The query of GET /review/decided read, or why it is none (400 review.query). */
export function decidedAsk(q: URLSearchParams): DecidedAsk | { bad: string } {
  const shape = `?from=<0…>&count=<1…${DECIDED_PAGE_MAX}>&did=<${DECIDED_DIDS.join("|")}>[,<did>…]&q=<1…${DECIDED_QUERY_MAX} characters> (each optional)`;
  const known = new Set(["from", "count", "did", "q", "app", "poll"]);
  for (const k of q.keys()) if (!known.has(k)) return { bad: `unknown ${k}: ${shape}` };
  const int = (k: string, dflt: number, min: number, max: number): number | undefined => {
    const v = q.get(k);
    if (v === null || v === "") return dflt;
    if (!/^\d{1,9}$/u.test(v)) return undefined;
    const n = Number(v);
    return n < min || n > max ? undefined : n;
  };
  const from = int("from", 0, 0, 999_999_999);
  const count = int("count", DECIDED_PAGE, 1, DECIDED_PAGE_MAX);
  if (from === undefined || count === undefined) return { bad: shape };
  const ask: DecidedAsk = { from, count };
  const did = q.get("did");
  if (did !== null) {
    const dids: DecidedDid[] = [];
    for (const part of did.split(",")) {
      const d = DECIDED_DIDS.find((x) => x === part.trim());
      if (!d) return { bad: `did=: ${shape}` };
      if (!dids.includes(d)) dids.push(d);
    }
    ask.dids = dids;
  }
  // what to find: never said back in a refusal (nor in the log — masked)
  const find = q.get("q");
  if (find !== null) {
    const text = find.trim();
    if (!text || [...text].length > DECIDED_QUERY_MAX) return { bad: `q=<1…${DECIDED_QUERY_MAX} characters, not only spaces>: ${shape}` };
    ask.q = text;
  }
  return ask;
}

/** A task number as the person types it (T0123, t123, 123) and a person's (P12): the whole query, nothing else. */
const TASK_NUMBER = /^[Tt]?0*(\d{1,9})$/u;
const PERSON_NUMBER = /^[Pp]0*(\d{1,9})$/u;

/**
 * What the search reads of a decision, folded: the wording (now, and before a rewording), the agent's
 * reason, the names of its people — and apart, the numbers of the task, of the one it was merged into and of its people.
 */
function hayOf(tree: Tree, t: Task): { text: string; ids: string } {
  const d = t.reviewDone!;
  const fields = [t.what, typeof d.before.what === "string" ? d.before.what : "", d.why ?? ""];
  const ids = [t.id, d.into ?? ""];
  for (const id of taskPeople(tree, t)) {
    const p = tree.get<Person>(id);
    if (p?.type !== "person") continue;
    ids.push(p.id);
    for (const n of p.names) fields.push(`${n.given} ${n.surname}`);
  }
  const folded = (xs: string[]) => xs.filter(Boolean).map(searchFold).join("\u0001");
  return { text: folded(fields), ids: folded(ids) };
}

/**
 * The decisions that hold every word of q, the latest first. A task number (T0123, t123, 123): the decision on that
 * task first, then those merged into it, then the texts holding the number; a person's (P12): the decisions on tasks about them.
 */
function searchDecided(tree: Tree, all: Task[], q: string): { rows: Task[]; match: Map<string, "id" | "into" | "person"> } {
  const match = new Map<string, "id" | "into" | "person">();
  const person = PERSON_NUMBER.exec(q);
  if (person) {
    const id = `P${person[1]!.padStart(4, "0")}`;
    const rows = all.filter((t) => taskPeople(tree, t).has(id));
    for (const t of rows) match.set(t.id, "person");
    return { rows, match };
  }
  const words = searchFold(q).split(" ").filter(Boolean);
  const holds = (field: string) => words.length > 0 && words.every((w) => field.includes(w));
  const number = TASK_NUMBER.exec(q);
  if (!number)
    return {
      rows: all.filter((t) => {
        const h = hayOf(tree, t);
        return holds(`${h.text}\u0001${h.ids}`);
      }),
      match,
    };
  const id = `T${number[1]!.padStart(4, "0")}`;
  const own = all.filter((t) => t.id === id);
  const into = all.filter((t) => t.id !== id && t.reviewDone!.into === id);
  for (const t of own) match.set(t.id, "id");
  for (const t of into) match.set(t.id, "into");
  return { rows: [...own, ...into, ...all.filter((t) => !match.has(t.id) && holds(hayOf(tree, t).text))], match };
}

export interface DecidedPage {
  /** The whole list's fingerprint, as /status.review.decided.listRev: the same — the pages read before hold. */
  rev: string;
  /** How many the agent decided, whatever is asked. */
  all: number;
  /** How many q and did leave. */
  total: number;
  from: number;
  /** from of the next page; none: this is the last. */
  next?: number;
  /** How many of each did q leaves, whatever did is asked. */
  counts: { did: Partial<Record<DecidedDid, number>> };
  items: ReviewDecidedItem[];
  q?: string;
  /** The rows of the page found by their number alone. */
  match?: Record<string, "id" | "into" | "person">;
}

/** A page of what the agent decided, the latest first, to the oldest. An archive: none (it says nothing of an agent). */
export function decidedPage(tree: Tree, ask: DecidedAsk): DecidedPage {
  const all = actsAsArchive(tree) ? [] : allDecidedByAgent(tree);
  const found = ask.q === undefined ? undefined : searchDecided(tree, all, ask.q);
  const base = found?.rows ?? all;
  const did: Partial<Record<DecidedDid, number>> = {};
  for (const t of base) {
    const d = t.reviewDone!.did as DecidedDid;
    did[d] = (did[d] ?? 0) + 1;
  }
  const rows = ask.dids ? base.filter((t) => ask.dids!.includes(t.reviewDone!.did as DecidedDid)) : base;
  const page = rows.slice(ask.from, ask.from + ask.count);
  const end = ask.from + page.length;
  const match = Object.fromEntries(page.flatMap((t) => (found?.match.has(t.id) ? [[t.id, found.match.get(t.id)!]] : [])));
  return {
    rev: decidedListRev(all),
    all: all.length,
    total: rows.length,
    from: ask.from,
    ...(page.length && end < rows.length ? { next: end } : {}),
    counts: { did },
    items: page.map((t) => decidedItem(tree, t, taskKind(t))),
    ...(ask.q !== undefined ? { q: ask.q } : {}),
    ...(Object.keys(match).length ? { match } : {}),
  };
}
