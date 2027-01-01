// Tasks to look at again after a change of the tree (spec 194 P1): a task is made with what strom knew the day it was
// made, and a hypothesis decided, a conflict resolved, people merged or taken off may leave it without sense. Strom marks
// such open tasks by fixed rules, at no cost and with no agent (`review` of the task: what changed, when); a marked task
// waits outside the queue (Q2) — the person's own tasks (their instruction, an intake, a request sent) keep their place —
// until the person keeps it, drops it, or takes what the agent proposed for it (strom task review). Where the person lets
// the agent decide (hypotheses.decide agent, spec 194 story 6), the agent's run decides at once, marked as the agent's and
// undone by the person — but the person's own tasks, what it is unsure of, and all the person decided or was left.
//
// How it hears of changes: Tree.onPut tells it of each record of the watched types written, with what it was before;
// what that changes is noted for the tree and written into the tasks at the command's commit (applyReviewMarks, called
// by cli/commit.ts autoCommit) — in the same commit, after everything the command wrote. An archive marks nothing.

import crypto from "node:crypto";
import { Tree, now, typeOfId } from "./tree.ts";
import type { AnyRecord, Conflict, Event, Family, Hypothesis, Person, RecordSet, Search, Source, Task } from "./model.ts";
import { INSTRUCTION_ORIGIN, REVIEW_RUN_ORIGIN } from "./model.ts";
import { aboutPeople, hypothesisPeople, namesId } from "./directions.ts";
import { familiesAsChild, familiesAsPartner } from "./people.ts";
import { isArchive } from "./mode.ts";
import { foldText } from "./text.ts";
import { phrase } from "./phrases.ts";
import { UsageError } from "./errors.ts";
import { create } from "./records.ts";
import { noteParts } from "./actions.ts";
import { Settings } from "./config.ts";
import { actsAsArchive } from "./state.ts";
import { idOrder } from "./idorder.ts";
import { isEditConflict } from "./conflicts.ts";
import { isHanded } from "./handover.ts";
import { isSmall } from "./smalltree.ts";

/** What changed (the bridge's ReviewChange.kind). `line` is known to the app, never given (Q6: a line restored only reorders). */
export const REVIEW_KINDS = ["hypothesis", "conflict", "merge", "detach", "duplicate", "proven", "searched", "line"] as const;
export type ReviewKind = (typeof REVIEW_KINDS)[number];
/** What the agent's run proposes for a marked task (restore: strom alone, a task dropped over a decision changed since). */
export const PROPOSAL_DOS = ["keep", "reword", "drop", "merge", "restore"] as const;
export type ProposalDo = (typeof PROPOSAL_DOS)[number];

/** One change that made the task worth a second look. */
export interface ReviewChange {
  kind: ReviewKind;
  /** The record changed: H… | X… | P… (merged / taken off) | T… (the same work) | E… (the fact proven) | Q… (the search). */
  ref: string;
  at: string;
  /** hypothesis: the variant chosen | "abandoned" | "reopened"; merge: the P… it went into. */
  outcome?: string;
  /** The record's title as the research has it (≤ 200): the question, the conflict, the book, the task. */
  title?: string;
}

/** The agent's proposal (strom task review T… --propose): data the person reads, never done by itself. */
export interface ReviewProposal {
  do: ProposalDo;
  /** One sentence of the agent's, in the research's language (≤ 300). */
  why: string;
  /** reword: the task's new wording (≤ 2000; its what keeps the first 200). */
  text?: string;
  /** merge: the open T… it is the same work as. */
  into?: string;
  at: string;
  /** The run of strom task review that proposed it. */
  run?: string;
  /** The agent said it is not sure (--unsure): the person decides, whoever decides the others. */
  unsure?: boolean;
}

/** The mark of a task to look at again (Task.review; optional, an older strom keeps it and does not read it). */
export interface TaskReview {
  at: string;
  /** 1–10, the latest last; a further change of the same task is added, the mark stays one. */
  changes: ReviewChange[];
  proposal?: ReviewProposal;
  /** The person undid the agent's decision on it: theirs alone from then on, the agent only proposes. */
  person?: boolean;
}

/** The decision on a marked task, so it can be undone: the task as it was before (all of it). */
export interface ReviewDone {
  undo: string;
  at: string;
  did: ReviewDid;
  before: Record<string, unknown>;
  /** The agent decided it (hypotheses.decide agent); none: the person. */
  by?: "agent";
  /** The agent's: why (≤ 300), the task it was merged into, its run. */
  why?: string;
  into?: string;
  run?: string;
  /** The task's `updated` when another decision wrote on it since (a merge into it, an undo of one): still as decided. */
  asOf?: string;
}

/**
 * What a merge of another task into this one wrote on it: beside the decision on the task itself (reviewDone), so neither
 * is lost and each has its own undo.
 */
export interface ReviewNoted {
  undo: string;
  at: string;
  /** The notes it added (their texts). */
  notes: string[];
  asOf?: string;
}

/** noted: a merge's note on the task it went into, as strom 1.46 wrote it (now ReviewNoted). */
export type ReviewDid = "kept" | "dropped" | "reworded" | "merged" | "restored" | "noted";

export const WHY_MAX = 300;
export const TEXT_MAX = 2000;
/** At most so many changes a mark keeps (the latest). */
export const CHANGES_MAX = 10;
/** At most so many tasks GET /review and strom task list --review --json give. */
export const LIST_MAX = 500;
/** As many marked tasks with no proposal as make strom run look at them first (Q3). */
export const AUTO_REVIEW_FROM = 3;

/** The task is the person's own: their instruction, an intake of their material, a request they sent (Q2 exception). */
export const isHumanTask = (t: Pick<Task, "origin" | "level" | "sent">): boolean => t.origin === INSTRUCTION_ORIGIN || t.level === "intake" || !!t.sent;

/** A task the queue does not take while it is marked (strom run, a line's run): marked, open, not the person's own. */
export const awaitsReview = (t: Task): boolean => !!t.review && t.state !== "dropped" && t.state !== "done" && !isHumanTask(t);

/** A change said as one key: the same change (kind, ref, outcome) never marks a task the person kept again. */
export const changeKey = (c: Pick<ReviewChange, "kind" | "ref" | "outcome">): string => `${c.kind}:${c.ref}:${c.outcome ?? ""}`;

/** The states a mark is given in: work not done (a task at work is the agent's now — never). */
const MARKED_STATES: ReadonlySet<string> = new Set(["open", "parked", "waiting"]);

/** Whether the agent's run decides the marked tasks itself (hypotheses.decide agent) — never in an archive. */
export const agentDecides = (tree: Tree): boolean => new Settings(tree.env, {}).hypothesesDecide(tree.config) === "agent" && !actsAsArchive(tree);

const clip = (s: string, n: number) => ([...s].length > n ? [...s].slice(0, n - 1).join("") + "…" : s);

// ---------------------------------------------------------------------------------------------------------------
// what a write changes, noted until the commit

/** A change noted at a write, made into marks at the commit (when everything the command wrote is there). */
type Pending =
  | { kind: "hypothesis"; id: string; outcome: string; was?: string }
  | { kind: "conflict"; id: string }
  | { kind: "merge"; from: string; into: string; tasks: string[] }
  | { kind: "detach"; person: string }
  /** What marked is no longer so: the person is in the tree again (restored, or in a family again), the conflict open again. */
  | { kind: "back"; of: "detach" | "conflict"; ref: string; restored?: true }
  | { kind: "task.done"; id: string }
  | { kind: "searched"; id: string }
  | { kind: "proven"; event: string; owner: string };

const pending = new WeakMap<Tree, Pending[]>();
/** While marks are written: their own writes note nothing. */
const writing = new WeakSet<Tree>();

const WATCHED: ReadonlySet<string> = new Set(["hypothesis", "conflict", "person", "family", "task", "search"]);

const note = (tree: Tree, p: Pending) => {
  const list = pending.get(tree) ?? (pending.set(tree, []), pending.get(tree)!);
  // a process that writes and never commits through the CLI (the bridge's own writes) keeps no more than so many
  if (list.length < 2000) list.push(p);
};

/** The people of a task: its subject's, a family's partners, the people a conflict or a hypothesis it decides is about. */
export function taskPeople(tree: Tree, t: Pick<Task, "subject">): Set<string> {
  const out = new Set(aboutPeople(tree, t.subject));
  for (const id of t.subject) {
    const type = typeOfId(id);
    if (type === "hypothesis") {
      const h = tree.get<Hypothesis>(id);
      if (h) for (const p of aboutPeople(tree, h.subject)) out.add(p);
    } else if (type === "conflict") {
      const x = tree.get<Conflict>(id);
      if (x) for (const p of aboutPeople(tree, x.subject)) out.add(p);
    }
  }
  return out;
}

/** The books a task works in (where: B…). */
const booksOf = (t: Pick<Task, "where">): string[] => t.where.filter((w) => typeOfId(w) === "recordset");

function seen(tree: Tree, prev: AnyRecord | undefined, next: AnyRecord): void {
  if (writing.has(tree) || isArchive(tree)) return;
  switch (next.type) {
    case "hypothesis": {
      const h = next as Hypothesis;
      const was = prev as Hypothesis | undefined;
      if (!was) return;
      const outcome = h.state === "decided" ? (h.chosen ?? "") : h.state === "abandoned" ? "abandoned" : "reopened";
      const before = was.state === "decided" ? (was.chosen ?? "") : was.state === "abandoned" ? "abandoned" : "reopened";
      if (outcome && outcome !== before) note(tree, { kind: "hypothesis", id: h.id, outcome, ...(was.state !== "open" ? { was: before } : {}) });
      return;
    }
    case "conflict": {
      const x = next as Conflict;
      // (a question of an edit or a deletion of the app nobody decided, closed as the thing was put back there, changed
      // nothing: 1223 N4; decided in words with no side taken is a decision — it has its time)
      if (!x.decidedAt && isEditConflict(x)) return;
      // decided and open again (the decision taken back): what it changed is as it was
      if (x.state === "open" && (prev as Conflict | undefined)?.state === "resolved") note(tree, { kind: "back", of: "conflict", ref: x.id });
      if (x.state === "resolved" && (prev as Conflict | undefined)?.state === "open") note(tree, { kind: "conflict", id: x.id });
      return;
    }
    case "person": {
      const p = next as Person;
      const was = prev as Person | undefined;
      if (!was) return;
      if (p.mergedInto && !was.mergedInto) {
        // who named the person merged away, before strom points them at the one kept
        const tasks = tree.list<Task>("task").filter((t) => MARKED_STATES.has(t.state) && !t.retracted && t.subject.includes(p.id)).map((t) => t.id);
        note(tree, { kind: "merge", from: p.id, into: p.mergedInto, tasks });
        return;
      }
      if (p.retracted && !was.retracted) {
        note(tree, { kind: "detach", person: p.id });
        return;
      }
      if (was.retracted && !p.retracted) note(tree, { kind: "back", of: "detach", ref: p.id, restored: true });
      provenNow(tree, was.events, p.events, p.id);
      return;
    }
    case "family": {
      const f = next as Family;
      const was = prev as Family | undefined;
      if (!was) return;
      const now = new Set([...f.partners, ...f.children.map((c) => c.person)]);
      const before = new Set(was.retracted ? [] : [...was.partners, ...was.children.map((c) => c.person)]);
      if (!f.retracted) for (const id of now) if (!before.has(id)) note(tree, { kind: "back", of: "detach", ref: id });
      if (!f.retracted) for (const id of [...was.partners, ...was.children.map((c) => c.person)]) if (!now.has(id)) note(tree, { kind: "detach", person: id });
      if (f.retracted && !was.retracted) for (const id of now) note(tree, { kind: "detach", person: id });
      provenNow(tree, was.events ?? [], f.events ?? [], f.id);
      return;
    }
    case "task": {
      const t = next as Task;
      const was = prev as Task | undefined;
      // a task added for the same work as an open one: strom task add refuses it (its --anyway says it is other work) —
      // no mark; one done: the open ones of the same work marked
      if (was && t.state === "done" && was.state !== "done") note(tree, { kind: "task.done", id: t.id });
      return;
    }
    case "search": {
      const s = next as Search;
      if (!prev && s.result === "negative" && s.task && s.recordsets.length) note(tree, { kind: "searched", id: s.id });
      return;
    }
  }
}

function provenNow(tree: Tree, before: Event[], after: Event[], owner: string): void {
  const was = new Map(before.map((e) => [e.id, e.status]));
  for (const e of after) if (e.status === "proven" && !e.retracted && was.has(e.id) && was.get(e.id) !== "proven") note(tree, { kind: "proven", event: e.id, owner });
}

Tree.onPut.push({ types: WATCHED, seen });

// ---------------------------------------------------------------------------------------------------------------
// the marks

/** Open work (open, parked, waiting) of the research, not taken back. */
const openTasks = (tree: Tree): Task[] => tree.list<Task>("task").filter((t) => !t.retracted && MARKED_STATES.has(t.state));

/** Words of a text, any script, accents aside. */
const words = (t: string) => new Set(foldText(t).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
/** How alike two task texts are (0–1): as strom task add measures the same work. */
function alike(a: string, b: string): number {
  const [x, y] = [words(a), words(b)];
  if (!x.size || !y.size) return 0;
  const common = [...x].filter((w) => y.has(w)).length;
  return common / (x.size + y.size - common);
}
/** As alike as the same question (strom task add's SAME_TEXT). */
const SAME_QUESTION = 0.75;
/** As alike as the same question in the same book (strom task add's SAME_TEXT_IN_BOOK). */
const SAME_QUESTION_IN_BOOK = 0.6;

/**
 * Whether an open task is the same work as another (spec 194 P2): the same level, a person of both, and the question as
 * strom task add judges it — as alike as the same question, or nearly so in a book of both. Several questions of one
 * person in one book (a baptism, a marriage) are no duplicate.
 */
function sameWork(tree: Tree, a: Task, b: Task, people = taskPeople(tree, a), books = booksOf(a)): boolean {
  if (a.id === b.id || a.level !== b.level || ![...taskPeople(tree, b)].some((x) => people.has(x))) return false;
  const like = alike(a.what, b.what);
  return like >= SAME_QUESTION || (like >= SAME_QUESTION_IN_BOOK && booksOf(b).some((x) => books.includes(x)));
}

const titleOf = (tree: Tree, id: string): string | undefined => {
  const r = tree.get<AnyRecord>(id) as (AnyRecord & { question?: string; title?: string; what?: string }) | undefined;
  const t = r?.type === "hypothesis" ? r.question : r?.type === "conflict" || r?.type === "recordset" ? r.title : r?.type === "task" ? r.what : undefined;
  return t ? clip(t.normalize("NFC"), 200) : undefined;
};

/** The tasks marked over a change that is no longer so, that change taken off: with no other left the mark goes. */
function unmarked(tree: Tree, p: Extract<Pending, { kind: "back" }>, at: string): Task[] {
  if (p.of === "conflict") {
    if (tree.get<Conflict>(p.ref)?.state !== "open") return [];
  } else {
    const person = tree.get<Person>(p.ref);
    if (!person || person.retracted || person.mergedInto) return [];
    if (!p.restored && !familiesAsChild(tree, p.ref).length && !familiesAsPartner(tree, p.ref).length) return [];
  }
  const its = (c: ReviewChange) => c.kind === p.of && c.ref === p.ref;
  return tree
    .list<Task>("task")
    .filter((t) => !t.retracted && MARKED_STATES.has(t.state) && t.review?.changes.some(its))
    .map((t) => {
      const { review, ...bare } = t;
      const changes = review!.changes.filter((c) => !its(c));
      // (what the agent proposed weighed the change that is gone: proposed again over what is left)
      return { ...bare, ...(changes.length ? { review: { at: review!.at, changes, ...(review!.person ? { person: true as const } : {}) } } : {}), updated: at } as Task;
    });
}

/** What to mark for one change noted: the tasks and the change each gets. */
function marksOf(tree: Tree, p: Exclude<Pending, { kind: "back" }>, at: string): { tasks: Task[]; change: ReviewChange; restore?: Task[] }[] {
  const open = () => openTasks(tree);
  const touching = (people: Iterable<string>, also?: string) => {
    const set = new Set(people);
    return open().filter((t) => (also && t.subject.includes(also)) || [...taskPeople(tree, t)].some((x) => set.has(x)));
  };
  switch (p.kind) {
    case "hypothesis": {
      const h = tree.get<Hypothesis>(p.id);
      if (!h) return [];
      const change: ReviewChange = { kind: "hypothesis", ref: h.id, at, outcome: p.outcome, ...(titleOf(tree, h.id) ? { title: titleOf(tree, h.id) } : {}) };
      // the tasks dropped over an earlier outcome of it, now changed (spec, edge cases): proposed back, still dropped
      const restore = tree
        .list<Task>("task")
        .filter((t) => !t.retracted && t.state === "dropped" && t.reviewDropped?.some((c) => c.kind === "hypothesis" && c.ref === h.id && c.outcome !== p.outcome));
      return [{ tasks: touching(hypothesisPeople(tree, h), h.id).filter((t) => !restore.includes(t)), change, restore }];
    }
    case "conflict": {
      const x = tree.get<Conflict>(p.id);
      if (!x) return [];
      return [{ tasks: touching(aboutPeople(tree, x.subject), x.id), change: { kind: "conflict", ref: x.id, at, ...(titleOf(tree, x.id) ? { title: titleOf(tree, x.id) } : {}) } }];
    }
    case "merge": {
      const ids = new Set(p.tasks);
      return [{ tasks: open().filter((t) => ids.has(t.id)), change: { kind: "merge", ref: p.from, at, outcome: p.into } }];
    }
    case "detach": {
      const person = tree.get<Person>(p.person);
      // taken off one family into another (a child moved): still in the tree, nothing to look at again
      if (person && !person.retracted && !person.mergedInto && (familiesAsChild(tree, p.person).length || familiesAsPartner(tree, p.person).length)) return [];
      return [{ tasks: open().filter((t) => t.subject.includes(p.person) || taskPeople(tree, t).has(p.person)), change: { kind: "detach", ref: p.person, at } }];
    }
    case "task.done": {
      const t = tree.get<Task>(p.id);
      if (!t) return [];
      const tasks = openLikeDone(tree, t);
      // outcome done: another change than its being open (a task kept as no duplicate of it is marked again when it is done)
      return [{ tasks, change: { kind: "duplicate", ref: t.id, outcome: "done", at, ...(titleOf(tree, t.id) ? { title: titleOf(tree, t.id) } : {}) } }];
    }
    case "searched": {
      const s = tree.get<Search>(p.id);
      const of = s?.task ? tree.get<Task>(s.task) : undefined;
      if (!s || !of) return [];
      const people = taskPeople(tree, of);
      if (!people.size) return [];
      const book = s.recordsets[0]!;
      const tasks = open().filter((o) => o.id !== of.id && booksOf(o).some((b) => s.recordsets.includes(b)) && [...taskPeople(tree, o)].some((x) => people.has(x)));
      const title = tree.get<RecordSet>(book)?.title;
      return [{ tasks, change: { kind: "searched", ref: s.id, at, ...(title ? { title: clip(title, 200) } : {}) } }];
    }
    case "proven": {
      const tasks = open().filter((t) => [t.what, t.why, t.doneWhen, ...t.where].some((x) => namesId(x, p.event)));
      return [{ tasks, change: { kind: "proven", ref: p.event, at } }];
    }
  }
}

/** A task with a change added to its mark (undefined: it has the change already, or the person kept it once). */
export function withChange(t: Task, change: ReviewChange, proposal?: ReviewProposal): Task | undefined {
  const key = changeKey(change);
  if (t.reviewKept?.includes(key)) return undefined;
  const had = t.review?.changes ?? [];
  if (had.some((c) => changeKey(c) === key) && (!proposal || t.review?.proposal?.do === proposal.do)) return undefined;
  const changes = [...had.filter((c) => changeKey(c) !== key), change].slice(-CHANGES_MAX);
  // a new change: what the agent proposed before it is no longer the whole answer — strom's own proposal (restore) stays
  const kept = proposal ?? (t.review?.proposal?.do === "restore" ? t.review.proposal : undefined);
  return { ...t, review: { at: t.review?.at ?? change.at, changes, ...(kept ? { proposal: kept } : {}), ...(t.review?.person ? { person: true } : {}) } };
}

/**
 * The changes the command noted written into the tasks they touch (one operation each change), in the command's commit.
 * Call inside the tree's lock (autoCommit holds it). Returns how many tasks were written — marked,
 * a mark taken off, put back in the queue — their files belong to that commit.
 */
export function applyReviewMarks(tree: Tree): number {
  const list = pending.get(tree);
  if (!list?.length) return 0;
  pending.delete(tree);
  if (isArchive(tree) || tree.dryRun) return 0;
  const at = now();
  let wrote = 0;
  writing.add(tree);
  try {
    // one change noted twice in one command (a family edited in several steps) marks once
    const done = new Set<string>();
    for (const p of list) {
      const key = JSON.stringify(p);
      if (done.has(key)) continue;
      done.add(key);
      if (p.kind === "back") {
        const out = unmarked(tree, p, at);
        wrote += out.length;
        if (out.length)
          tree.putMany(out, [], {
            op: "task.mark",
            targets: [p.ref, ...out.map((t) => t.id)],
            summary: `${out.length === 1 ? out[0]!.id : `${out.length} tasks`} no longer to look at again over ${p.ref}: ${p.of === "detach" ? "in the tree again" : "open again"}`,
          });
        continue;
      }
      for (const m of marksOf(tree, p, at)) {
        const out: Task[] = [];
        const restored: Task[] = [];
        for (const t of m.tasks) {
          const next = withChange(tree.get<Task>(t.id) ?? t, m.change);
          if (next) out.push({ ...next, updated: at });
        }
        for (const was of m.restore ?? []) {
          const why = clip(phrase(tree.lang, "review.restore.why", { ref: m.change.ref, outcome: m.change.outcome ?? "" }), WHY_MAX);
          const t = tree.get<Task>(was.id) ?? was;
          // dropped by the agent's own decision, and the agent still decides: back in the queue at once — one the person
          // dropped is only proposed back to them (spec 194 K6.3)
          if (agentDropped(t) && agentDecides(tree)) {
            restored.push(written(t, { ...putBack(t), reviewDone: { undo: undoId(), at, did: "restored", before: snapshot(t), by: "agent", why }, updated: at }));
            continue;
          }
          const next = withChange(t, m.change, { do: "restore", why, at });
          if (next) out.push({ ...next, updated: at });
        }
        wrote += restored.length;
        if (restored.length)
          tree.putMany(restored, [], {
            op: "task.review",
            targets: [m.change.ref, ...restored.map((t) => t.id)],
            summary: `${restored.map((t) => t.id).join(", ")} put back: the agent dropped ${restored.length === 1 ? "it" : "them"} over an earlier decision of ${m.change.ref} — the agent's (undo ${restored.map((t) => t.reviewDone!.undo).join(", ")})`,
          });
        if (!out.length) continue;
        wrote += out.length;
        tree.putMany(out, [], {
          op: "task.mark",
          targets: [m.change.ref, ...out.map((t) => t.id)],
          summary: `${out.length === 1 ? out[0]!.id : `${out.length} tasks`} to look at again: ${m.change.kind} ${m.change.ref}${m.change.outcome ? ` (${m.change.outcome})` : ""}`,
        });
      }
    }
  } finally {
    writing.delete(tree);
  }
  return wrote;
}

/** Forget what this process noted (a write undone before its commit). */
export function forgetReviewMarks(tree: Tree): void {
  pending.delete(tree);
}

// ---------------------------------------------------------------------------------------------------------------
// the list

/** A marked task as the bridge and strom task list --review --json give it (ReviewItem). */
export interface ReviewItem {
  task: string;
  text: string;
  state: "open" | "parked" | "waiting" | "dropped";
  taskKind?: string;
  human?: true;
  persons?: string[];
  book?: string;
  research?: string;
  created: string;
  review: TaskReview;
}

/** The marked tasks: the latest change first, then by T…. Dropped ones only with strom's proposal to restore them; one handed over not until it is back. */
export function markedTasks(tree: Tree): Task[] {
  const latest = (t: Task) => t.review!.changes.at(-1)?.at ?? t.review!.at;
  return tree
    .list<Task>("task")
    .filter((t) => !t.retracted && t.review && !isHanded(t) && (MARKED_STATES.has(t.state) || (t.state === "dropped" && t.review.proposal?.do === "restore")))
    .sort((a, b) => latest(b).localeCompare(latest(a)) || idOrder(a.id, b.id));
}

export function reviewItem(tree: Tree, t: Task, kind?: string): ReviewItem {
  const persons = [...taskPeople(tree, t)].filter((id) => typeOfId(id) === "person").slice(0, 10);
  const book = booksOf(t)[0];
  return {
    task: t.id,
    text: t.what,
    state: t.state as ReviewItem["state"],
    ...(kind ? { taskKind: kind } : {}),
    ...(isHumanTask(t) ? { human: true as const } : {}),
    ...(persons.length ? { persons } : {}),
    ...(book ? { book } : {}),
    ...(t.research ? { research: t.research } : {}),
    created: t.created,
    review: t.review!,
  };
}

/** A version of the marks and proposals (/status.review.rev): changes with each mark, proposal and decision. */
export function reviewRev(tree: Tree, tasks: Task[] = markedTasks(tree)): string {
  const h = crypto.createHash("sha256");
  for (const t of tasks) h.update(`${t.id}\u0000${t.state}\u0000${JSON.stringify(t.review)}\u0001`);
  return h.digest("hex").slice(0, 16);
}

/** How many are marked, of them the person's own, and with a proposal (/status.review). */
/** Whether the agent's own decision dropped it (merged too), and nobody decided on it since. */
const agentDropped = (t: Task): boolean => t.state === "dropped" && t.droppedBy !== "person" && t.reviewDone?.by === "agent" && (t.reviewDone.did === "dropped" || t.reviewDone.did === "merged");

export function reviewCounts(tasks: Task[]): { count: number; human: number; proposed: number } {
  return { count: tasks.length, human: tasks.filter(isHumanTask).length, proposed: tasks.filter((t) => t.review?.proposal).length };
}

/** Marked tasks no proposal speaks of yet (what an agent's run looks at). */
export const unproposed = (tasks: Task[]): Task[] => tasks.filter((t) => !t.review?.proposal && t.state !== "dropped");

// ---------------------------------------------------------------------------------------------------------------
// the agent's proposal

/** Control and format characters out of a text the agent gives (Cc, Cf; a line break of a reworded text stays). */
const cleanText = (s: string, lines: boolean): string =>
  s
    .normalize("NFC")
    .replace(lines ? /[^\P{Cc}\n]|\p{Cf}/gu : /\p{Cc}|\p{Cf}/gu, " ")
    .replace(/[ \t]+/g, " ")
    .trim();

/**
 * The agent's proposal for a marked task (strom task review T… --propose): checked as data — its lengths, no control
 * characters, merge only into another open task, restore never (strom's alone). Written; nothing done to the task.
 */
export function proposeReview(tree: Tree, id: string, ask: ReviewAsk): Task {
  const { t, proposal } = checkedProposal(tree, id, ask);
  const into = proposal.into;
  const next: Task = { ...t, review: { ...t.review!, proposal }, updated: proposal.at };
  writing.add(tree);
  try {
    tree.putMany([next], [], { op: "task.propose", targets: [t.id, ...(into ? [into] : [])], summary: `${t.id} proposed: ${proposal.do}${into ? ` into ${into}` : ""}${proposal.unsure ? " (not sure)" : ""}` });
  } finally {
    writing.delete(tree);
  }
  return next;
}

/** What the agent says of a marked task (strom task review T… --propose). */
export interface ReviewAsk {
  do: string;
  why: string;
  text?: string;
  into?: string;
  run?: string;
  unsure?: boolean;
}

/** Why a task stays the person's although the agent decides the others (spec 194 K6.3, K6.4). */
export type LeftToPerson = "own" | "unsure" | "undone" | "into" | "changed";

/**
 * What the agent says of a task of its run (`run`: the run's task, the one of the agent's own open session, begun at
 * `since`) where the person lets it decide: done at once as the agent's — or, for what stays the person's, only proposed
 * (`left` says why). A task with a proposal waits for the person already, one not of the run for another run: refused.
 * Call inside the tree's lock.
 */
export function agentReview(tree: Tree, id: string, ask: ReviewAsk, run: Task, since: string): { task: Task; left: LeftToPerson } | { task: Task; decided: ReviewDone; into?: string } {
  const { t, proposal } = checkedProposal(tree, id, { ...ask, run: reviewRunOf(run) });
  if (t.review!.proposal) throw new UsageError(`${id} waits for the person already: its proposal is theirs to decide`, { code: "review.waits", hint: "leave it: go on with the next task of the brief" });
  if (!runTaskIds(run).includes(id)) throw new UsageError(`${id} is not of this run (${run.id})`, { code: "review.not-in-run", hint: "leave it: another run looks at it" });
  const other = proposal.into ? tree.get<Task>(proposal.into) : undefined;
  const left: LeftToPerson | undefined = isHumanTask(t)
    ? "own"
    : proposal.unsure
      ? "unsure"
      : t.review!.person
        ? "undone"
        : other && isHumanTask(other)
          ? "into"
          : // changed after the agent began: its brief did not say it
            t.review!.changes.some((c) => c.at > since)
            ? "changed"
            : undefined;
  if (left) return { task: proposeReview(tree, id, { ...ask, run: reviewRunOf(run) }), left };
  const r = decideReview(tree, { do: "proposal", tasks: [id], by: tree.actor, agent: proposal });
  if (!r.done.length) throw new UsageError(`${id}: not decided (${r.skipped[0]?.code ?? "review.none"})`, { code: r.skipped[0]?.code ?? "review.none", hint: "leave it: go on with the next task of the brief" });
  const task = tree.get<Task>(id)!;
  return { task, decided: task.reviewDone!, ...(proposal.into ? { into: proposal.into } : {}) };
}

/** The agent's words for a task checked as data: the task and the proposal they make. */
function checkedProposal(tree: Tree, id: string, ask: ReviewAsk): { t: Task; proposal: ReviewProposal } {
  const t = tree.get<Task>(id);
  if (!t || t.type !== "task") throw new UsageError(`no task ${id}`, { code: "review.none", hint: "strom task list --review" });
  if (!t.review || t.state === "dropped" || t.state === "done") throw new UsageError(`${id} is not to look at again`, { code: "review.none", hint: "strom task list --review" });
  if (!["keep", "reword", "drop", "merge"].includes(ask.do)) throw new UsageError(`--propose: keep, reword, drop or merge`, { code: "review.body" });
  const why = cleanText(ask.why ?? "", false);
  if (!why) throw new UsageError(`--why: one sentence why (in the research's language)`, { code: "review.body" });
  if ([...why].length > WHY_MAX) throw new UsageError(`--why: at most ${WHY_MAX} characters`, { code: "review.body" });
  const text = ask.text !== undefined ? cleanText(ask.text, true) : undefined;
  if (ask.do === "reword" && !text) throw new UsageError(`reword: --text, the task's new wording`, { code: "review.body" });
  if (text && [...text].length > TEXT_MAX) throw new UsageError(`--text: at most ${TEXT_MAX} characters`, { code: "review.body" });
  if (ask.do !== "reword" && text) throw new UsageError(`--text goes with reword only`, { code: "review.body" });
  let into: string | undefined;
  if (ask.do === "merge") {
    into = (ask.into ?? "").trim().toUpperCase();
    const other = /^T\d{4,}$/u.test(into) ? tree.get<Task>(into) : undefined;
    if (!other || other.id === t.id || other.retracted || !MARKED_STATES.has(other.state) && other.state !== "doing")
      throw new UsageError(`merge: --into, another open task (T…)`, { code: "review.body" });
  } else if (ask.into) throw new UsageError(`--into goes with merge only`, { code: "review.body" });
  const at = now();
  const proposal: ReviewProposal = { do: ask.do as ProposalDo, why, ...(text ? { text } : {}), ...(into ? { into } : {}), at, ...(ask.run ? { run: ask.run } : {}), ...(ask.unsure ? { unsure: true } : {}) };
  return { t, proposal };
}

// ---------------------------------------------------------------------------------------------------------------
// the decision: the person's, or the agent's where the person lets it decide

export type ReviewDo = "keep" | "drop" | "proposal";

export interface ReviewDecided {
  done: { task: string; did: ReviewDid; into?: string }[];
  skipped: { task: string; code: string }[];
  undo?: string;
}

/** The reason a task dropped over its changes carries, in the research's language (the latest change says it). */
export function dropReason(tree: Tree, t: Task): string {
  const c = t.review?.changes.at(-1);
  if (!c) return phrase(tree.lang, "review.drop.other");
  const values = { ref: c.ref, outcome: c.outcome ?? "" };
  const key =
    c.kind === "hypothesis"
      ? c.outcome === "abandoned"
        ? "review.drop.hypothesis.abandoned"
        : c.outcome === "reopened"
          ? "review.drop.hypothesis.reopened"
          : "review.drop.hypothesis"
      : (`review.drop.${c.kind}` as const);
  return phrase(tree.lang, key as Parameters<typeof phrase>[1], values);
}

const undoId = () => `rv-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;

/** The task as it was, kept for an undo (its earlier undo and the merges into it aside: they have undos of their own). */
const snapshot = (t: Task): Record<string, unknown> => {
  const { reviewDone: _d, reviewNoted: _n, ...rest } = t;
  return structuredClone(rest) as Record<string, unknown>;
};

/** The decision on the task itself and what merges into it wrote (one of strom 1.46, a decision "noted", among them). */
function decisionsOn(t: Task): { own?: ReviewDone; noted: ReviewNoted[] } {
  const d = t.reviewDone;
  const noted = t.reviewNoted ?? [];
  if (d?.did !== "noted") return { ...(d ? { own: d } : {}), noted };
  return { noted: [{ undo: d.undo, at: d.at, notes: t.notes.filter((n) => n.at === d.at).map((n) => n.text), ...(d.asOf ? { asOf: d.asOf } : {}) }, ...noted] };
}

/** Whether the task is still as this decision left it (other decisions and their undos aside). */
const unchanged = (t: Task, x: { at: string; asOf?: string }): boolean => t.updated === (x.asOf ?? x.at);

/** The task written by a decision or an undo (`next.updated` set): the others on it that could be undone still can. */
function written(was: Task, next: Task): Task {
  const on = <T extends { at: string; asOf?: string }>(x: T): T => (unchanged(was, x) && !unchanged(next, x) ? { ...x, asOf: next.updated } : x);
  const { own, noted } = decisionsOn(next);
  const { reviewDone: _d, reviewNoted: _n, ...rest } = next;
  return { ...rest, ...(own ? { reviewDone: on(own) } : {}), ...(noted.length ? { reviewNoted: noted.map(on) } : {}) };
}

/** The task's notes changed, in the state its own decision's undo brings back too: that undo neither loses nor returns one. */
function withNotes(t: Task, change: (notes: Task["notes"]) => Task["notes"]): Task {
  const own = decisionsOn(t).own;
  return { ...t, notes: change(t.notes), ...(own ? { reviewDone: { ...own, before: { ...own.before, notes: change((own.before.notes ?? []) as Task["notes"]) } } } : {}) };
}

/** The notes without those a merge added. */
const without = (notes: Task["notes"], x: ReviewNoted): Task["notes"] => {
  const left = [...x.notes];
  return notes.filter((n) => {
    const i = n.at === x.at ? left.indexOf(n.text) : -1;
    if (i >= 0) left.splice(i, 1);
    return i < 0;
  });
};

/** A dropped task open again, what its dropping wrote off it. */
function putBack(t: Task): Task {
  const { droppedBy: _d, result: _r, reviewDropped: _c, review: _v, ...rest } = t;
  return { ...rest, state: "open" };
}

/**
 * The person's decision on marked tasks (strom task review --keep|--drop|--apply, POST /review): keep — the mark goes,
 * the change remembered (never marks it again); drop — given up with the reason its change says (the person's,
 * droppedBy); proposal — what the proposal says (keep, drop, reword, merge, restore). All in one operation (one commit),
 * undone as one (undoReview). `tasks` none: every marked (proposal only). The person's own task with a proposal to drop
 * or merge is done only asked for alone (review.human). `agent`: the agent's own decision on one task, as it says here
 * (agentReview alone calls it so) — written as the agent's; undone, the task waits for the person with that proposal.
 * Call inside the tree's lock.
 */
export function decideReview(tree: Tree, o: { do: ReviewDo; tasks?: string[]; expect?: string; by: string; givenIn?: "app"; agent?: ReviewProposal }): ReviewDecided & { rev: string } {
  const marked = markedTasks(tree);
  if (o.expect !== undefined && o.expect !== reviewRev(tree, marked))
    throw new UsageError(`the tasks to look at again changed meanwhile — nothing written; read them again (strom task list --review)`, { code: "review.changed", params: { rev: reviewRev(tree, marked) } });
  if (!o.tasks && o.do !== "proposal") throw new UsageError(`keep and drop name their tasks (all at once: --apply, as proposed)`, { code: "review.tasks" });
  const ids = o.tasks ? [...new Set(o.tasks.map((x) => x.trim().toUpperCase()))] : marked.map((t) => t.id);
  const alone = ids.length === 1 && !!o.tasks;
  const at = now();
  const undo = undoId();
  const out: Task[] = [];
  const touched = new Map<string, Task>();
  const done: ReviewDecided["done"] = [];
  const skipped: ReviewDecided["skipped"] = [];
  const agent = o.agent;
  const doneMark = (t: Task, did: ReviewDid, into?: string): ReviewDone => ({ undo, at, did, before: snapshot(t), ...(agent ? { by: "agent" as const, why: agent.why, ...(into ? { into } : {}), ...(agent.run ? { run: agent.run } : {}) } : {}) });
  // whose drop it is: the person's is marked so; the agent's never (an older strom knows no other mark)
  const dropper: Partial<Task> = agent ? {} : { droppedBy: "person" };
  const dropped = (reason: string) => clip(agent ? `${reason} – ${agent.why}` : reason, 1000);
  // whole: a text over the limit of one note in several, never refused (a proposal holds TEXT_MAX)
  const noted = (text: string): Task["notes"] => noteParts(text).map((x) => ({ text: x, at, by: o.by }));
  const keptKeys = (t: Task) => [...new Set([...(t.reviewKept ?? []), ...(t.review?.changes ?? []).map(changeKey)])].slice(-50);
  for (const id of ids) {
    const found = touched.get(id) ?? tree.get<Task>(id);
    if (!found || found.type !== "task" || !found.review || found.retracted) {
      skipped.push({ task: id, code: "review.none" });
      continue;
    }
    if (isHanded(found)) {
      skipped.push({ task: id, code: "task.handed" });
      continue;
    }
    const review: TaskReview = agent ? { ...found.review, proposal: agent } : found.review;
    const t = { ...found, review };
    if (t.state === "doing") {
      skipped.push({ task: id, code: "queue.doing" });
      continue;
    }
    const p = t.review.proposal;
    const act = o.do === "proposal" ? p?.do : o.do;
    if (!act) {
      skipped.push({ task: id, code: "review.no-proposal" });
      continue;
    }
    if (o.do === "proposal" && (act === "drop" || act === "merge") && isHumanTask(t) && !alone) {
      skipped.push({ task: id, code: "review.human" });
      continue;
    }
    if (t.state === "dropped" && act !== "restore" && act !== "keep") {
      skipped.push({ task: id, code: "review.none" });
      continue;
    }
    const { review: _r, ...rest } = t;
    const base = { ...rest, reviewDone: doneMark(t, "kept"), updated: at } as Task;
    let next: Task;
    let did: ReviewDid;
    let into: string | undefined;
    switch (act) {
      case "keep":
        next = { ...base, reviewKept: keptKeys(t) };
        did = "kept";
        break;
      case "drop":
        next = { ...base, state: "dropped", ...dropper, result: dropped(dropReason(tree, t)), reviewDropped: t.review.changes.map((c) => ({ kind: c.kind, ref: c.ref, ...(c.outcome ? { outcome: c.outcome } : {}) })) };
        delete next.parkedUntil;
        delete next.postponed;
        delete next.putOff;
        delete next.parkedReason;
        delete next.parkedFor;
        delete next.waitingOn;
        delete next.awaits;
        delete next.awaitsCheck;
        delete next.awaitsPermission;
        delete next.awaitsBrowser;
        delete next.wait;
        delete next.sent;
        did = "dropped";
        break;
      case "reword": {
        const text = (p!.text ?? t.what).trim();
        const what = clip(text.split("\n")[0]!.trim(), 200);
        next = { ...base, what, ...(text !== what ? { notes: [...t.notes, ...noted(text)] } : {}), reviewKept: keptKeys(t) };
        did = "reworded";
        break;
      }
      case "merge": {
        into = p!.into!;
        const other = touched.get(into) ?? tree.get<Task>(into);
        if (!other || other.retracted || other.state === "done" || other.state === "dropped") {
          skipped.push({ task: id, code: "review.none" });
          continue;
        }
        next = { ...base, state: "dropped", ...dropper, result: dropped(phrase(tree.lang, "review.drop.merged", { into })), reviewDropped: t.review.changes.map((c) => ({ kind: c.kind, ref: c.ref, ...(c.outcome ? { outcome: c.outcome } : {}) })) };
        delete next.waitingOn;
        delete next.wait;
        delete next.sent;
        delete next.awaits;
        const said = noted(phrase(tree.lang, "review.merged.note", { task: t.id, what: t.what }));
        // beside the decision on that task itself, never in its place: each stays listed and undone on its own
        const own = withNotes(written(other, { ...other, updated: at }), (notes) => [...notes, ...said]);
        touched.set(into, { ...own, reviewNoted: [...(own.reviewNoted ?? []), { undo, at, notes: said.map((n) => n.text) }] });
        did = "merged";
        break;
      }
      case "restore":
        next = putBack(base);
        did = "restored";
        break;
      default:
        skipped.push({ task: id, code: "review.no-proposal" });
        continue;
    }
    if (agent) delete next.droppedBy;
    next.reviewDone = doneMark(t, did, into);
    const { noted: merged } = decisionsOn(found);
    if (merged.length) next.reviewNoted = merged;
    touched.set(id, written(found, next));
    done.push({ task: id, did, ...(into ? { into } : {}) });
  }
  for (const t of touched.values()) out.push(t);
  if (out.length) {
    writing.add(tree);
    try {
      tree.putMany(out, [], {
        op: "task.review",
        targets: out.map((t) => t.id),
        summary: `${done.length === 1 ? `${done[0]!.task} ${done[0]!.did}` : `${done.length} tasks looked at again (${[...new Set(done.map((d) => d.did))].join(", ")})`} — the ${agent ? "agent's" : "person's"}${o.givenIn === "app" ? " in the Strom app" : ""} (undo ${undo})`,
      });
    } finally {
      writing.delete(tree);
    }
  }
  return { done, skipped, ...(out.length ? { undo } : {}), rev: reviewRev(tree) };
}

/**
 * A decision on marked tasks undone (strom task review --undo, POST /review/undo): every task it wrote as it was before,
 * marks and proposals too — refused whole (review.undo-late) when any of them changed since. A decision of the agent's
 * undone: the task waits for the person with the agent's proposal, never decided by the agent again. Other decisions on
 * the same tasks (a merge into one, the decision on the one merged into) stay, with their undos. Call inside the tree's
 * lock.
 */
export function undoReview(tree: Tree, undo: string, by: string, givenIn?: "app"): { tasks: string[]; rev: string } {
  const of = (t: Task) => {
    const { own, noted } = decisionsOn(t);
    return { own: own?.undo === undo ? own : undefined, noted: noted.filter((x) => x.undo === undo) };
  };
  const tasks = tree.list<Task>("task").filter((t) => of(t).own || of(t).noted.length);
  if (!tasks.length) throw new UsageError(`no decision ${undo} to undo`, { code: "review.undo-none", hint: "strom task list --review" });
  const late = tasks.filter((t) => [of(t).own, ...of(t).noted].some((x) => x && !unchanged(t, x)));
  if (late.length)
    throw new UsageError(`${late.map((t) => t.id).join(", ")} changed since — the decision is not undone (each task: strom task wake T… for one dropped)`, { code: "review.undo-late", params: { tasks: late.map((t) => t.id).join(", ") } });
  // (the reason: a note the decision wrote goes with it — else the commit refuses a note removed)
  const at = now();
  const out = tasks.map((t) => {
    const { noted } = of(t);
    // the notes its merge added, out of the task and of the state its own decision's undo brings back
    const { reviewNoted: _n, ...bare } = noted.reduce((x, n) => withNotes(x, (notes) => without(notes, n)), t);
    const left = decisionsOn(t).noted.filter((x) => x.undo !== undo);
    const own = decisionsOn(bare).own;
    const { reviewDone: _d, ...rest } = bare;
    const was = own?.undo === undo ? (own.before as unknown as Task) : { ...rest, ...(own ? { reviewDone: own } : {}) };
    const person = own?.undo === undo && own.by === "agent" && was.review ? { review: { ...was.review, person: true } } : {};
    return written(t, { ...was, ...person, ...(left.length ? { reviewNoted: left } : {}), updated: at });
  });
  writing.add(tree);
  try {
    tree.putMany(out, [], { op: "task.review-undo", targets: out.map((t) => t.id), reason: `the decision ${undo} undone`, summary: `the decision ${undo} undone: ${out.map((t) => t.id).join(", ")} as before — ${by}${givenIn === "app" ? " in the Strom app" : ""}` });
  } finally {
    writing.delete(tree);
  }
  return { tasks: out.map((t) => t.id), rev: reviewRev(tree) };
}

/** At most so many of the agent's decisions GET /review and /status.review.decided speak of (the latest; all: GET /review/decided). */
export const DECIDED_MAX = 100;

/** A decision of the agent's as the bridge and strom task list --review --json give it (ReviewDecidedItem). */
export interface ReviewDecidedItem extends Omit<ReviewItem, "state" | "created" | "review" | "human"> {
  state: Task["state"];
  did: ReviewDid;
  why: string;
  at: string;
  into?: string;
  /** reworded: the wording before. */
  was?: string;
  run?: string;
  /** Its undo, while it can be undone (the task not changed since). */
  undo?: string;
}

/** Whether undoReview takes it back now: the task not changed since, nor the one it was merged into (its note). */
function undoable(tree: Tree, t: Task): boolean {
  const d = t.reviewDone!;
  const other = d.into ? tree.get<Task>(d.into) : undefined;
  return unchanged(t, d) && (!other || decisionsOn(other).noted.every((x) => x.undo !== d.undo || unchanged(other, x)));
}

/** What the agent decided (each task's last decision, the agent's), the latest first: all of it (core/decidedlist.ts). */
export function allDecidedByAgent(tree: Tree): Task[] {
  return tree
    .list<Task>("task")
    .filter((t) => !t.retracted && t.reviewDone?.by === "agent" && t.reviewDone.did !== "noted")
    .sort((a, b) => b.reviewDone!.at.localeCompare(a.reviewDone!.at) || idOrder(a.id, b.id));
}

export function decidedItem(tree: Tree, t: Task, kind?: string): ReviewDecidedItem {
  const { created: _c, review: _r, human: _h, state: _s, ...item } = reviewItem(tree, t, kind);
  const d = t.reviewDone!;
  const was = d.did === "reworded" && typeof d.before.what === "string" ? d.before.what : undefined;
  return { ...item, state: t.state, did: d.did, why: d.why ?? "", at: d.at, ...(d.into ? { into: d.into } : {}), ...(was ? { was } : {}), ...(d.run ? { run: d.run } : {}), ...(undoable(tree, t) ? { undo: d.undo } : {}) };
}

/** The whole list's fingerprint: what was decided, not whether it can still be undone (that costs a look at each task). */
export function decidedListRev(all: Task[]): string {
  const h = crypto.createHash("sha256");
  for (const t of all) h.update(`${t.id}\u0000${t.reviewDone!.undo}\u0001`);
  return h.digest("hex").slice(0, 16);
}

/**
 * The latest DECIDED_MAX of all the agent decided: their fingerprint (what was decided, and which of it can still be
 * undone), how many, how many with an undo — as an app before task.review.decided reads them; and of the whole list how
 * many (total) and its fingerprint (listRev, as GET /review/decided rev).
 */
export function decidedStatus(tree: Tree, all: Task[]): { rev: string; count: number; undoable: number; total: number; listRev: string } {
  const tasks = all.slice(0, DECIDED_MAX);
  const h = crypto.createHash("sha256");
  const can = new Map(tasks.map((t) => [t.id, undoable(tree, t)]));
  for (const t of tasks) h.update(`${t.id}\u0000${t.reviewDone!.undo}\u0000${can.get(t.id)}\u0001`);
  return { rev: h.digest("hex").slice(0, 16), count: tasks.length, undoable: tasks.filter((t) => can.get(t.id)).length, total: all.length, listRev: decidedListRev(all) };
}

// ---------------------------------------------------------------------------------------------------------------
// the session's brief (P2): what changed since the task was made

/**
 * What changed of the task's matter since it was made (the session's brief, spec 194 P2): hypotheses about its people
 * decided, conflicts resolved, facts of its people proven — the latest first, at most `max` lines. English (the agent's).
 */
export function changedSince(tree: Tree, t: Task, max = 8): string[] {
  const people = taskPeople(tree, t);
  if (!people.size && !t.subject.length) return [];
  const since = t.created;
  const out: { at: string; line: string }[] = [];
  for (const h of tree.list<Hypothesis>("hypothesis")) {
    if (h.retracted || h.state === "open" || !h.decidedAt || h.decidedAt <= since) continue;
    if (!t.subject.includes(h.id) && !hypothesisPeople(tree, h).some((p) => people.has(p))) continue;
    out.push({ at: h.decidedAt, line: `${h.id} ${h.state === "abandoned" ? "abandoned" : `decided: ${h.chosen}`} (${h.decidedAt.slice(0, 10)}) — ${clip(h.question, 120)}` });
  }
  for (const x of tree.list<Conflict>("conflict")) {
    if (x.retracted || x.state !== "resolved" || x.updated <= since) continue;
    if (!t.subject.includes(x.id) && !aboutPeople(tree, x.subject).some((p) => people.has(p))) continue;
    out.push({ at: x.decidedAt ?? x.updated, line: `${x.id} resolved (${(x.decidedAt ?? x.updated).slice(0, 10)}) — ${clip(x.title, 100)}${x.resolution ? `: ${clip(x.resolution, 120)}` : ""}` });
  }
  // a fact of its people proven by a record found since (a source of it made after the task)
  for (const id of people) {
    const p = tree.get<Person>(id);
    if (!p || p.updated <= since) continue;
    for (const e of p.events) {
      if (e.retracted || e.status !== "proven") continue;
      const found = e.citations
        .map((c) => tree.get<Source>(c.source))
        .filter((s): s is Source => !!s && s.created > since)
        .sort((a, b) => a.created.localeCompare(b.created))[0];
      if (found) out.push({ at: found.created, line: `${e.id} ${e.kind} of ${id} proven by ${found.id} (${found.created.slice(0, 10)})` });
    }
  }
  return out
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, max)
    .map((x) => x.line);
}

/** For the queue item of the person's own marked task (/status.queue[].review). */
export const queueMark = (t: Task): { count: number } | undefined => (t.review && isHumanTask(t) ? { count: t.review.changes.length } : undefined);

/** Of these tasks, the marked ones the queue leaves out (queueCounts.review). */
export const waitingForReview = (tasks: Task[]): number => tasks.filter(awaitsReview).length;

/** The record types a change of which marks tasks (for tests and the docs). */
export const REVIEW_TYPES = WATCHED;

/** A person record ID as a task's subject may give it. */
export const isPersonId = (id: string): boolean => typeOfId(id) === "person";

/**
 * The open tasks a done one leaves without sense (spec 194 P2): the same level and one of its people, in one of its
 * books or asking nearly the same. Said when it is done (strom task done) and marked to be looked at again.
 */
export function openLikeDone(tree: Tree, t: Task): Task[] {
  const people = taskPeople(tree, t);
  if (!people.size) return [];
  const books = booksOf(t);
  return openTasks(tree).filter((o) => sameWork(tree, t, o, people, books));
}

// ---------------------------------------------------------------------------------------------------------------
// the agent's run over the marked tasks (strom task review, POST /review/run; before strom run by itself, Q3)

export { REVIEW_RUN_ORIGIN };
/** At most so many marked tasks one run looks at (the rest: the next run). */
export const RUN_TASKS_MAX = 60;

/**
 * A marked task given up past strom task review by the agent of its run (strom task drop): refused — its drop would be in
 * no list of the agent's decisions and would have no undo.
 */
export function refuseDropPastReview(t: Task | undefined): void {
  if (t?.review && t.state !== "dropped" && t.state !== "done")
    throw new UsageError(`${t.id} is to look at again: in this session it is given up only through strom task review`, { code: "review.drop", hint: `strom task review ${t.id} --propose drop --why "…"` });
}

export const isReviewRunTask = (t: Pick<Task, "origin"> | undefined): boolean => !!t && typeof t.origin === "string" && t.origin.startsWith(REVIEW_RUN_ORIGIN);
export const reviewRunOf = (t: Pick<Task, "origin">): string | undefined => (isReviewRunTask(t) ? t.origin.slice(REVIEW_RUN_ORIGIN.length) : undefined);

/** The state of a run of strom task review (ReviewRunInfo). */
export interface ReviewRunInfo {
  id: string;
  state: "queued" | "running" | "done" | "stopped" | "failed";
  done: number;
  total: number;
  at: string;
  reason?: string;
  /** The marked task the agent is at now (running only). */
  current?: string;
  /** Its task (T…). */
  task: string;
}

/** The tasks of runs of strom task review, the latest first. */
const runTasks = (tree: Tree): Task[] =>
  tree
    .list<Task>("task")
    .filter((t) => !t.retracted && isReviewRunTask(t))
    .sort((a, b) => b.created.localeCompare(a.created));

/** The marked tasks a run was given (its task's where after the first line: T…). */
export const runTaskIds = (t: Task): string[] => t.where.filter((w) => /^T\d{4,}$/u.test(w));

/** The last run of strom task review and how far it is (undefined: none ever). */
export function reviewRunInfo(tree: Tree, run?: Task): ReviewRunInfo | undefined {
  const t = run ?? runTasks(tree)[0];
  if (!t) return undefined;
  const id = reviewRunOf(t)!;
  const ids = runTaskIds(t);
  const tasks = ids.map((x) => tree.get<Task>(x)).filter((x): x is Task => !!x);
  // a task the run had: proposed for in it, or looked at otherwise since (kept, dropped by the person meanwhile)
  const settled = (x: Task) => x.review?.proposal?.run === id || x.reviewDone?.run === id || (x.review?.proposal && x.review.proposal.at >= t.created) || !x.review;
  const done = tasks.filter(settled).length;
  const state: ReviewRunInfo["state"] =
    t.state === "open" ? "queued" : t.state === "doing" ? "running" : t.state === "done" ? (done || !tasks.length ? "done" : "failed") : t.state === "dropped" || t.state === "parked" ? "stopped" : "failed";
  const current = state === "running" ? tasks.find((x) => !settled(x))?.id : undefined;
  const reason = state === "stopped" ? t.parkedReason ?? t.result : state === "failed" ? t.result ?? t.waitingOn : undefined;
  return { id, state, done, total: ids.length, at: t.created, ...(reason ? { reason: clip(reason, 500) } : {}), ...(current ? { current } : {}), task: t.id };
}

/** A run of strom task review not ended (queued or at work). */
export const liveReviewRun = (tree: Tree): Task | undefined => runTasks(tree).find((t) => t.state === "open" || t.state === "doing" || t.state === "waiting");

/** The words of a run's task, in the research's language (the queue and the app show them). */
function runWords(tree: Tree, n: number) {
  const agent = agentDecides(tree);
  return {
    what: clip(phrase(tree.lang, agent ? "review.run.what.agent" : "review.run.what", { n }), 200),
    where: clip(phrase(tree.lang, "review.run.where"), 500),
    why: clip(phrase(tree.lang, agent ? "review.run.why.agent" : "review.run.why"), 1000),
    doneWhen: clip(phrase(tree.lang, agent ? "review.run.done.agent" : "review.run.done"), 500),
  };
}

/**
 * A run of strom task review asked for: its task first in the queue, with the marked tasks no proposal speaks of yet
 * (at most RUN_TASKS_MAX). Refused while one is not ended (review.running) or with nothing to look at (review.empty),
 * in an archive (review.agentless). Call inside the tree's lock.
 */
export function startReviewRun(tree: Tree, o: { auto?: boolean; tasks?: Task[] } = {}): { task: Task; run: string; tasks: string[] } {
  if (isArchive(tree)) throw new UsageError("an archive has no agent to look at tasks again", { code: "review.agentless" });
  const live = liveReviewRun(tree);
  if (live) throw new UsageError(`a run of strom task review is queued or at work: ${live.id}`, { code: "review.running", params: { task: live.id, run: reviewRunOf(live)! } });
  const todo = (o.tasks ?? unproposed(markedTasks(tree))).slice(0, RUN_TASKS_MAX);
  if (!todo.length) throw new UsageError("no marked task without a proposal: nothing to look at again", { code: "review.empty", hint: "strom task list --review" });
  const run = `rr-${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}`;
  const at = now();
  const w = runWords(tree, todo.length);
  const task = create<Task>(
    tree,
    "task",
    {
      level: "verify",
      priority: 5,
      what: w.what,
      where: [w.where, ...todo.map((t) => t.id)],
      why: w.why,
      doneWhen: w.doneWhen,
      subject: [],
      state: "open",
      origin: `${REVIEW_RUN_ORIGIN}${run}`,
      queueAt: { do: "next", at },
      asked: at,
    },
    (id) => `+${id} task "look at ${todo.length} tasks again" (${o.auto ? "before strom run, by itself" : "asked"}; run ${run})`,
  );
  return { task, run, tasks: todo.map((t) => t.id) };
}

const changedAt = (t: Task): string => t.review!.changes.at(-1)?.at ?? t.review!.at;

/**
 * The marked tasks a run started by itself is for. The person decides: those marked since the last run. The agent decides
 * (spec 194 K6.5: none stays outside the queue): those no run was given since their last change — or one alone that ended
 * without a word of them; a run stopped by the person is not begun again for its tasks, and none is given three times.
 */
function dueForRun(tree: Tree, marked: Task[]): Task[] {
  const runs = runTasks(tree);
  // the small research of a task handed over: no run raised by itself — the person decides them, or starts one
  if (isSmall(tree)) return [];
  const todo = unproposed(marked);
  if (!agentDecides(tree)) return todo.filter((t) => !runs[0] || changedAt(t) > runs[0].created);
  return todo.filter((t) => {
    const had = runs.filter((r) => r.created >= changedAt(t) && runTaskIds(r).includes(t.id));
    return !had.length || (had.length === 1 && had[0]!.state === "done");
  });
}

/**
 * Before strom run (Q3): AUTO_REVIEW_FROM or more marked tasks a run is due for (dueForRun), and none queued or at work: a
 * run queued first by itself. `idle`: the queue has nothing to take — where the agent decides, one task outside it is
 * enough (K6.5). Undefined when none was due.
 */
export function autoReviewRun(tree: Tree, o: { idle?: boolean } = {}): { task: Task; run: string; tasks: string[]; decides: boolean } | undefined {
  if (isArchive(tree) || liveReviewRun(tree)) return undefined;
  const decides = agentDecides(tree);
  const due = dueForRun(tree, markedTasks(tree));
  if (!(due.length >= AUTO_REVIEW_FROM || (o.idle && decides && due.some(awaitsReview)))) return undefined;
  return { ...tree.withTreeLock(() => startReviewRun(tree, { auto: true, ...(decides ? { tasks: due } : {}) })), decides };
}

/** The marked tasks that wait for the person: all of them, but those a run where the agent decides has now or is due to have. */
export function forPerson(tree: Tree, marked: Task[] = markedTasks(tree)): Task[] {
  if (!agentDecides(tree)) return marked;
  const live = liveReviewRun(tree);
  const agents = new Set([...(live ? runTaskIds(live) : []), ...dueForRun(tree, marked).map((t) => t.id)]);
  return marked.filter((t) => isHumanTask(t) || !!t.review!.person || !!t.review!.proposal || !agents.has(t.id));
}

/** A run of strom task review stopped: queued — its task put aside; at work — the session it is in (to be asked to finish). */
export function stopReviewRun(tree: Tree): { info: ReviewRunInfo; session?: string } {
  const t = liveReviewRun(tree);
  if (!t) throw new UsageError("no run of strom task review is queued or at work", { code: "review.none" });
  let session: string | undefined;
  if (t.state === "open" || t.state === "waiting") {
    const { queueAt: _q, ...rest } = t;
    const at = now();
    writing.add(tree);
    try {
      tree.putMany([{ ...rest, state: "parked", parkedReason: phrase(tree.lang, "review.run.stopped"), updated: at } as Task], [], { op: "task.park", targets: [t.id], summary: `${t.id} put aside: the review stopped by the person` });
    } finally {
      writing.delete(tree);
    }
  } else session = tree.list<{ id: string; state: string; task?: string } & AnyRecord>("session").find((s) => s.state === "open" && s.task === t.id)?.id;
  return { info: reviewRunInfo(tree, tree.get<Task>(t.id))!, ...(session ? { session } : {}) };
}

/** Of a run: how long it may take, in minutes (from–to) — the agent's minutes, no price (Q10). */
export function reviewEstimate(tasks: number): { minutes: [number, number]; tasks: number } {
  const n = Math.min(tasks, RUN_TASKS_MAX);
  return { minutes: [Math.max(2, Math.ceil(n * 0.3)), Math.max(5, Math.ceil(n * 0.8) + 3)], tasks: n };
}

/**
 * /status.review (spec 194 V2): the fingerprint of the marks and proposals, how many, the last run of the agent; who
 * decides them, how many wait for the person, and what the agent decided (feature task.review.agent).
 */
export function reviewStatus(tree: Tree): { rev: string; count: number; human: number; proposed: number; decides: "agent" | "person"; person: number; decided: ReturnType<typeof decidedStatus>; run?: ReviewRunInfo } {
  const tasks = markedTasks(tree);
  const run = reviewRunInfo(tree);
  return { rev: reviewRev(tree, tasks), ...reviewCounts(tasks), decides: agentDecides(tree) ? "agent" : "person", person: forPerson(tree, tasks).length, decided: decidedStatus(tree, allDecidedByAgent(tree)), ...(run ? { run } : {}) };
}
