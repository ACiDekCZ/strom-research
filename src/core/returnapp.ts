// The result of a task somebody sent, as the Strom app shows it before the person returns it (spec 201 U9, K3.7): what
// would go, what of it is new since the last result, what stays here, and the words the session here ended it with. Read
// only; the terminal says the same by strom task return --dry-run (core/taskresult.ts holds what goes).
//
// What the preview says is all the file holds: its counts are of every record in it, `living` of the people in it who
// may be living, `summary` and `left` the very words that go.

import { eventName, humanDate } from "../cli/human.ts";
import { StromError, UsageError } from "./errors.ts";
import { recordLabel } from "./find.ts";
import * as git from "./git.ts";
import { scanTitle } from "./handapp.ts";
import type { AnyRecord, Family, Person } from "./model.ts";
import { handedIds, handedName } from "./smalltree.ts";
import { livingOfTree } from "./taskcut.ts";
import { assertReturnable, notSmall, packResult, type TaskResult } from "./taskresult.ts";
import { oneLineName } from "./text.ts";
import type { Tree } from "./tree.ts";

/** The most examples said, and of one kind. */
const EXAMPLES = 24;
const OF_KIND = 8;
const TITLE_MAX = 200;

export interface Example {
  kind: "source" | "person" | "fact" | "change" | "search" | "scan" | "record";
  id: string;
  title: string;
}

const isPerson = (r: AnyRecord | undefined): r is Person => r?.type === "person";

function examples(tree: Tree, r: TaskResult): Example[] {
  const lang = tree.lang;
  const by = new Map<Example["kind"], Example[]>((["source", "person", "fact", "change", "search", "scan", "record"] as const).map((k) => [k, []]));
  const add = (kind: Example["kind"], id: string, title: string): void => {
    const line = oneLineName(title, TITLE_MAX);
    const list = by.get(kind)!;
    if (line && list.length < OF_KIND) list.push({ kind, id, title: line });
  };
  for (const id of r.new) {
    const x = tree.get<AnyRecord>(id);
    if (!x) continue;
    if (x.type === "media") add("scan", id, scanTitle(tree, id));
    else add(x.type === "source" || x.type === "person" || x.type === "search" ? x.type : "record", id, recordLabel(tree, x));
  }
  for (const f of r.facts) {
    const of = tree.get<Person | Family>(f.of);
    if (!of) continue;
    const e = of.events.find((x) => x.id === f.id);
    const what = e ? [eventName(e.kind, lang, e.label), humanDate(e.date, lang), e.value].filter(Boolean).join(" ") : "";
    add(f.changed ? "change" : "fact", f.id ?? f.of, [recordLabel(tree, of), what].filter(Boolean).join(": "));
  }
  return [...by.values()].flat().slice(0, EXAMPLES);
}

/** The people in the file who may be living: those found here, and those whose record goes changed. */
function livingIn(tree: Tree, r: TaskResult): number {
  const people = [...r.new, ...Object.keys(r.changed)].filter((id) => isPerson(tree.get<AnyRecord>(id)));
  if (!people.length) return 0;
  const { ids } = livingOfTree(tree);
  const hidden = new Set(r.handover.hidden);
  return people.filter((id) => ids.has(id) && !hidden.has(id)).length;
}

/** What is new since the last result, as a result of that alone: told from the research as it stood then; undefined where its history lacks it. */
function sincePrev(tree: Tree, shared: string | undefined, tasks: Asked): TaskResult | undefined {
  const head = tree.config.handover?.returned?.head;
  if (!head || !git.hasCommit(tree.root, head)) return undefined;
  try {
    return packResult(tree, { ...(shared ? { shared } : {}), since: head, ...tasks });
  } catch {
    return undefined;
  }
}

/** The task a small research returns (of several the first, whichever of them are asked for); another one is none of it. */
export function returnedTask(tree: Tree, asked: readonly string[]): string {
  const h = tree.config.handover;
  if (!h) throw notSmall();
  const ids = handedIds(tree);
  const other = asked.find((id) => !ids.includes(id));
  if (other) throw new UsageError(`${other} did not come into this research as a task handed over`, { hint: `it is ${handedName(h)}`, code: "handover.none", params: { task: other } });
  return h.task;
}

type Asked = { tasks?: { id: string }[] };
/** Of several handed over in one file the ones asked for; none named: those done here. */
const askedOf = (tree: Tree, asked: readonly string[]): Asked => (tree.config.handover?.tasks && asked.length ? { tasks: asked.map((id) => ({ id })) } : {});

const REFUSED = /^task\.return-/;

/** GET handover/return/preview. */
export function returnPreview(tree: Tree, asked: readonly string[], shared: string | undefined): Record<string, unknown> {
  const task = returnedTask(tree, asked);
  const h = tree.config.handover!;
  const last = h.returned;
  const base = {
    n: (last?.seq ?? 0) + 1, task, ...(last ? { prev: { n: last.seq, at: last.at } } : {}),
    to: h.from ?? "", for: h.for === "own" ? "computer" : "person",
  };
  try {
    const tasks = askedOf(tree, asked);
    const r = packResult(tree, { ...(shared ? { shared } : {}), ...tasks });
    const nothing = r.nothing || r.same;
    if (!nothing) assertReturnable(tree, r);
    const since = last && sincePrev(tree, shared, tasks);
    return {
      ...base, can: true, nothing,
      // each of several with its own words
      ...(r.tasks ? { tasks: r.tasks.map((t) => ({ id: t.id, n: t.n, done: t.finished, left: t.left || null, summary: t.summary })), waits: r.waits } : {}),
      bytes: r.bytes, state: r.work,
      counts: { ...r.counts, notes: r.notes.length }, ...(since ? { sincePrev: { ...since.counts, notes: since.notes.length } } : {}),
      // (of a further result what is new in it: the rest went before)
      examples: examples(tree, since ?? r), living: livingIn(tree, r),
      stays: r.stays, unused: r.unused.length, summary: r.summary, done: r.finished, left: r.left || null,
    };
  } catch (e) {
    if (!(e instanceof StromError) || !e.code || !REFUSED.test(e.code)) throw e;
    return { ...base, can: false, code: e.code, why: e.message, ...(e.params ? { params: e.params } : {}) };
  }
}
