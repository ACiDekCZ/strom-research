// Taking the result of a task in (spec 201 U5b): what the plan (core/taskplan.ts) says comes together is written — new
// records under numbers of this research, new facts, what is filled in where nothing stood, what the task itself
// brought, its scans and its notes — as one sealed operation and one commit right after `head`, all of it or nothing.
// Everything is worked out in memory first (Tree.worked), looked at whole (no number of there left, no link to
// nothing), and only then written.
//
// What waits for the person's word — a changed value, what is to be taken back, words that would be a value — is
// written only when they say yes to it (`take`, `same`; core/taskdecide.ts): else its key stays in `results[].left` and
// the same file offers it again; what they said no to (`refused`) no later result does. A value the person gave, or one
// changed on both sides, becomes a conflict whatever is said, never another value. The writer is the session of the
// taking in (`from`), never the person: what the result says is somebody else's word.
//
// The plan is made again under the lock: another one than was looked at, or a session at work, and nothing is written.

import fs from "node:fs";
import path from "node:path";
import { makeNotes } from "./actions.ts";
import { keepBytes } from "./appmedia.ts";
import { removedByUser } from "./citeorder.ts";
import { StromError, UsageError } from "./errors.ts";
import { checkStatus } from "./evidence.ts";
import * as git from "./git.ts";
import { keptItem } from "./guard.ts";
import { saidAnew } from "./handedfrom.ts";
import { BEFORE_FIELDS, broughtResults, isHanded, takenResults } from "./handover.ts";
import { sharedMediaPath } from "./media.ts";
import type { AnyRecord, Citation, Event, Family, Name, Note, Person, PersonAnswer, RecordType, ResultDecided, ResultWritten, Session, Status, Task } from "./model.ts";
import { ownerOf, type FactPart, type NamePart } from "./origin.ts";
import { closesCircle, isBirthFamily } from "./people.ts";
import { phrase } from "./phrases.ts";
import { removeRetrying } from "./json.ts";
import { stateChanged } from "./queuebulk.ts";
import { heldError, openSessions } from "./session.ts";
import { heldWhereNobody } from "./state.ts";
import { FIELDS, type Table } from "./handfields.ts";
import { alignCopies } from "./household.ts";
import type { WentOut } from "./taskbase.ts";
import { askSame, backHere, changesHere, chosen, conflictsHere, factAgain, fieldWord, heldByCopy, saidWords, within, type AgentSaid, type Choice, type Chosen, type Desk } from "./taskdecide.ts";
import { noteFiles } from "./taskfound.ts";
import { factHere, numbered, recordHere, theirsIn, valueHere, wordsHere, type Taking } from "./tasknumbers.ts";
import { heldBack, type Held, type HeldWhy } from "./taskhold.ts";
import { hasWords, nowOf, planWork, scansOf, skippable, tasksOf, textKey, workKey, type Path, type PlanEntry, type PlanItem, type PlanTask, type PlanWork, type TaskPlan } from "./taskplan.ts";
import { RESULT_UNDO_OP } from "./taskchanges.ts";
import type { TaskResultManifest } from "./taskresult.ts";
import { isTheirs, type HandedOver, type TakenResult } from "./taskresultin.ts";
import { quotable, wordsKey, theirsHead } from "./theirs.ts";
import { now, opsOfFile, TREE_FILE, VERSION, type Tree } from "./tree.ts";
import { recordRefs } from "./validate.ts";

type Obj = Record<string, unknown>;
type Result = NonNullable<NonNullable<Task["handovers"]>[number]["results"]>[number];
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const nothing = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length);
const last = (field: string): string => field.slice(field.lastIndexOf(".") + 1);
const cut = (s: string, max: number): string => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/u, "")}…`);

/** What a result is taken in by. */
export interface AcceptOptions extends Choice {
  manifest: TaskResultManifest;
  /** Whose the result is and what it brought, read of this research as it is under the lock. */
  read(tree: Tree): { h: HandedOver; r: TakenResult; base: WentOut };
  /** The hash of the plan the person looked at: another one now, and nothing is written. */
  plan?: string;
  /** The store of the images and files. */
  shared: string;
  /** The SHA-256 of its file, given in the Strom app: what is left of it is shown by it again. */
  sha?: string;
  /** What the person said, read against the plan as it is under the lock (instead of `take`, `same`…); throws where it is another one. */
  choose?(plan: TaskPlan, h: HandedOver, r: TakenResult): Choice;
  /** How many new things the person was shown (`Accepted.said`); else what comes without a word. */
  news?(plan: TaskPlan, h: HandedOver, r: TakenResult): number;
  /** Before each image is kept, and before the research is written. */
  at?(step: "image" | "saving", done: number, total: number): void;
  /** Saves the research (cli/commit.ts); throws when it cannot be: then nothing is left of it. */
  commit(): void;
}

export interface Accepted {
  /** The plan as it was under the lock. */
  plan: TaskPlan;
  /** Another plan than the one looked at: nothing was written. */
  changed?: true;
  /** The session of the taking in; none: there was nothing to write. */
  session?: string;
  /** The new records by their numbers here. */
  created: string[];
  facts: number;
  filled: number;
  /** Values changed by the person's yes, facts written again among them. */
  changes: number;
  /** What the result says otherwise than the person or than this research since: the new conflicts by their numbers, and how many stand in a note. */
  conflicts: string[];
  noted: number;
  /** Proposed to be taken back, said yes to: words at the record, nothing taken back. */
  back: number;
  /** Whether two people are one, asked now (of one's own computer). */
  asked: number;
  texts: string[];
  images: number;
  /** What became of the task. */
  state?: "done" | "back";
  /** Of several what became of each it wrote of (none: its state is as it was). */
  tasks?: { id: string; state?: "done" | "back" }[];
  /** What waits for the person's word, shown by the same file again: how many. */
  left: number;
  /** The same as the person counts it, by the plan they saw. */
  said?: ResultWritten;
  /** What of `left` nobody said anything of yet. */
  waits: number;
  /** Of `waits` why each waits, by its key as the next reading has it: what the agent did not decide (core/taskhold.ts). */
  held?: { key: string; why: HeldWhy }[];
  /** Of what an agent proposed: how much the person went by, how much they decided otherwise. */
  review?: { agent: number; human: number };
}

/** Whoever is at work now on a task the result is of. */
export const busyWith = (tree: Tree, h: HandedOver): Session | undefined => ((ids) => openSessions(tree).find((s) => !!s.task && ids.has(s.task)))(new Set((h.tasks ?? [h.task]).map((t) => t.id)));

/** How long a result waits for another strom to save what it has written, and between two looks. */
const SAVED_WAIT_MS = 15_000;
const SAVED_LOOK_MS = 150;

const unsaved = (tree: Tree): git.Change[] => git.changes(tree.root, ["data/", TREE_FILE]);

/**
 * Another strom between its write and its commit (one that locks only while it writes: a send of the Strom app written
 * by the bridge, images taken in): what it wrote is in data/ and in its log, nobody at the lock — the very moment one
 * waiting for the lock gets it. Its commit is waited for, never the result refused for it (28 Dec 2026). What nobody is
 * saving — a file changed by hand, a log left untouched a while — is refused at once, as before.
 */
function waitSaved(tree: Tree): void {
  if (tree.dryRun) return;
  const saving = (): boolean => tree.withTreeLock(() => unsaved(tree).some((c) => {
    if (!c.path.startsWith("data/ops/")) return false;
    const log = path.join(tree.root, ...c.path.split("/"));
    const at = fs.statSync(log, { throwIfNoEntry: false })?.mtimeMs;
    // (a result taken in, or its undo, is written and saved under one hold of the tree: this one ended before, finishAccept)
    return at !== undefined && Date.now() - at < SAVED_WAIT_MS && !opsOfFile(log).some((op) => op.op === "task.accept" || op.op === RESULT_UNDO_OP);
  }));
  const until = Date.now() + SAVED_WAIT_MS;
  while (saving() && Date.now() < until && tree.giveWay(SAVED_LOOK_MS));
}

/** Take a result in. Under the tree's lock from the first read to the commit. */
export function acceptResult(tree: Tree, o: AcceptOptions): Accepted {
  waitSaved(tree);
  return tree.withTreeLock(() => {
    const { h, r, base } = o.read(tree);
    // whoever works on it, the person's own session too: what it writes meanwhile would be no part of the plan
    const busy = busyWith(tree, h);
    if (busy) throw heldError(tree, busy, busy.task!, "the result can wait: the same command again once the session has ended", "task.accept-held");
    if (!tree.dryRun) finishAccept(tree, h.task.id, o.commit);
    const w = planWork(tree, h, o.manifest, r, base);
    if (o.plan !== undefined && o.plan !== w.plan.hash)
      return { plan: w.plan, changed: true, created: [], facts: 0, filled: 0, changes: 0, conflicts: [], noted: 0, back: 0, asked: 0, texts: [], images: 0, left: 0, waits: 0 };
    const said = chosen(w.plan, o.choose?.(w.plan, h, r) ?? o);
    // a new person who is one of here: what they came with is laid beside that one
    const on = said.same.size ? planWork(tree, h, o.manifest, r, base, said.same) : w;
    // what an earlier result wrote is read between two commits (core/taskbase.ts takenIn): nothing of anyone else's in it
    if (!tree.dryRun && (tree.uncommitted().length || unsaved(tree).length))
      throw new StromError("the research holds changes not saved in its history yet: nothing of the result was taken", { hint: "strom check", code: "task.accept-unsaved" });
    const actor = tree.actor;
    const person = tree.personWrites;
    try {
      tree.personWrites = false;
      return { ...new Taker(tree, h, r, on, o, decisions(w.plan, on.plan, said)).take(), plan: w.plan };
    } finally {
      tree.actor = actor;
      tree.personWrites = person;
    }
  });
}

/**
 * A result an ended strom wrote whole, or its undo (`undone`), and never saved in the history (killed before its commit; whoever writes it holds
 * the lock till then, so nobody is at it now): saved, before anything is read against it.
 */
export function finishAccept(tree: Tree, task: string, commit: () => void, undone = false): void {
  const kind = undone ? RESULT_UNDO_OP : "task.accept";
  const logs = git.changes(tree.root, ["data/ops/"]).map((c) => c.path).filter((p) => p.endsWith(".jsonl") && opsOfFile(path.join(tree.root, ...p.split("/"))).some((op) => op.op === kind && op.targets.includes(task)));
  if (!logs.length) return;
  for (const l of logs) tree.endedLogs.add(l);
  // something of this command's own for a commit to hold
  tree.put(tree.get<Task>(task)!, { op: kind, targets: [task], summary: `${task}: a result ${undone ? "undone" : "taken in"} that ended on the way brought to its end` });
  commit();
}

/** Another plan of the same file (somebody joined): an item is the one looked at when it stands at the same place; what only came up now was never asked. */
function decisions(looked: TaskPlan, on: TaskPlan, said: Chosen): Chosen {
  if (looked === on) return said;
  const place = (x: PlanItem): string => JSON.stringify([x.sort, x.id, x.fact, x.field, x.at, x.like, x.into]);
  const pick = (from: ReadonlySet<PlanItem>): Set<PlanItem> => {
    const keys = new Set([...from].map((x) => x.key));
    const places = new Set([...from].map(place));
    return new Set(on.items.filter((x) => keys.has(x.key) || places.has(place(x))));
  };
  // a new detail by its key, or by where it stands: one left out and not found would be written after all
  const spot = (x: PlanEntry): string => JSON.stringify([x.id, x.fact, x.field, x.at]);
  const [was, is] = [skippable(looked), skippable(on)];
  const places = new Map([...is].map(([k, x]) => [spot(x), k]));
  const skip = new Set([...said.skip].map((k) => {
    const now = is.has(k) ? k : places.get(spot(was.get(k)!));
    if (!now) throw new UsageError(`${k} cannot be left out once those people are one`, { hint: "the same without it, or without --same", code: "task.accept-skip", params: { key: k } });
    return now;
  }));
  const items = new Map(looked.items.map((x) => [x.key, x]));
  const agent = new Map([...said.agent].flatMap(([k, a]) => {
    const x = items.get(k);
    const now = x ? (x.sort === "possible" ? x : on.items.find((y) => y.key === k || place(y) === place(x)))?.key : is.has(k) ? k : places.get(spot(was.get(k) ?? ({} as PlanEntry)));
    return now ? [[now, a] as const] : [];
  }));
  const at = (y: TaskPlan["facts"][number] | PlanEntry): string => ("field" in y ? spot(y) : JSON.stringify([y.id, y.fact.id]));
  const hold = said.hold && new Map([...said.hold].flatMap(([k, why]): [string, HeldWhy][] => {
    const x = items.get(k);
    // (a pair whose new person became the one of here is no question any more, nor is that person a new one)
    if (x) return on.items.filter((y) => y.key === k || (x.sort !== "possible" && place(y) === place(x))).map((y) => [y.key, why]);
    if (looked.fresh.some((r) => r.id === k)) return [[k, why]];
    const f = [...looked.facts, ...looked.added].find((y) => y.key === k);
    const now = f && [...on.facts, ...on.added].find((y) => y.key === k || at(y) === at(f));
    // written after all it must never be
    if (!now) throw new UsageError(`${k} cannot wait once those people are one`, { hint: "the person decides this result", code: "task.accept-skip", params: { key: k } });
    return [[now.key, why]];
  }));
  // what stands at the one here only since they are one person
  const stood = new Set([...looked.facts, ...looked.added].map(at));
  const joined = new Set(said.same.values());
  const came = new Set([...on.facts, ...on.added].filter((y) => joined.has(y.id) && !stood.has(at(y))).map((y) => y.key));
  return { ...said, ...(hold ? { hold } : {}), came, yes: pick(said.yes), no: pick(said.no), ask: pick(said.ask), seen: pick(said.seen), skip, agent };
}

/**
 * A task proposed there as one of here: what only the research that settled it knows of a task is not taken. Of somebody
 * else an instruction and an answer are no word of the person of here: said in its notes, the task is any other one.
 */
function proposed(tree: Tree, t: Task, own: boolean, to: string, by: string): AnyRecord {
  const rules = FIELDS.task as Table;
  const kept = Object.fromEntries(Object.entries(t).filter(([k]) => rules[k] !== "-" && (own || (rules[k] !== "V" && k !== "instruction" && k !== "answers"))));
  if (!own) {
    const said = [
      ...(t.instruction?.text ? [phrase(tree.lang, "handed.words", { to, words: t.instruction.text })] : []),
      ...(t.answers ?? []).map((a) => phrase(tree.lang, "handed.answer", { to, asked: a.asked, answer: a.whole ?? a.answer ?? a.check ?? "–" })),
    ];
    kept.notes = [...(t.notes ?? []), ...said.flatMap((text) => makeNotes(tree, text)).map((n) => ({ ...n, by }))];
    if (t.instruction) kept.origin = "research";
  }
  return heldWhereNobody(tree, { ...kept, state: "open" }) as unknown as AnyRecord;
}

/** One taking in. */
class Taker implements Desk {
  readonly tree: Tree;
  readonly h: HandedOver;
  readonly r: TakenResult;
  readonly w: PlanWork;
  readonly o: AcceptOptions;
  readonly d: Chosen;
  readonly at = now();
  readonly left = new Set<string>();
  /** Of what is left, what the person said no to. */
  readonly refused = new Set<string>();
  /** Conclusions written as leads: said in the evidence with what is left, no question to anybody and never shown again. */
  readonly leads = new Set<string>();
  /** Of what is left, what they said yes to and is theirs to do (a fact proposed to be taken back). */
  readonly answered = new Set<string>();
  /** The records and the places in their lists a value was written over, by what is said yes to or was empty. */
  readonly written: { id: string; path: Path }[] = [];
  /** The new details the person left out, each as the next reading will know it: never offered again, by whatever result. */
  readonly skipped: { x: PlanEntry; key: string }[] = [];
  /** ResultDecided by the taking in itself: words that became a note, a file of notes. */
  readonly settled: string[] = [];
  /** What nobody decided and what stands on it: of the plan no more, left for the person. */
  private readonly held?: Held;
  /** The plan with it. */
  private readonly whole0: TaskPlan;
  ids: ReadonlyMap<string, string> = new Map();
  t!: Taking;
  /** The plan without the tasks said yes to. */
  readonly plain: TaskPlan;
  wrote?: ResultWritten;
  /** The questions it asked: whether two people are one. */
  private questions: string[] = [];
  /** What strom said of whose something is: no words of the result. */
  private readonly proposals = new Set<string>();
  /** What became of each task it wrote of. */
  private readonly became: { id: string; state?: "done" | "back" }[] = [];
  filled = 0;
  facts = 0;

  /** The new details the person left out: of the plan no more. */
  private readonly out: PlanEntry[];
  /** The new details taken that an agent spoke of. */
  private readonly spoken: PlanEntry[];

  constructor(tree: Tree, h: HandedOver, r: TakenResult, whole: PlanWork, o: AcceptOptions, d: Chosen) {
    const single = skippable(whole.plan);
    this.out = [...d.skip].map((k) => single.get(k)!);
    this.whole0 = whole.plan;
    const contested = (x: PlanItem): boolean => x.sort === "user" || x.sort === "both";
    const held = d.hold && heldBack(whole.plan, d.hold, [...d.yes, ...d.ask, ...[...d.seen].filter(contested)]);
    if (held) {
      this.held = held;
      const free = (all: ReadonlySet<PlanItem>): Set<PlanItem> => new Set([...all].filter((x) => !held.items.has(x)));
      d = { ...d, yes: free(d.yes), ask: free(d.ask), seen: free(d.seen) };
    }
    const stays = (x: { key: string }): boolean => !d.skip.has(x.key) && !held?.facts.has(x.key) && !held?.added.has(x.key);
    const w = held || d.skip.size ? { ...whole, plan: { ...whole.plan, fresh: held ? whole.plan.fresh.filter((x) => !held.fresh.has(x.id)) : whole.plan.fresh, facts: whole.plan.facts.filter(stays), added: whole.plan.added.filter(stays) } } : whole;
    this.tree = tree;
    this.h = h;
    this.r = r;
    // a task said yes to is a new record like any other
    const tasks = w.plan.items.filter((x) => x.sort === "task" && d.yes.has(x)).map((x) => x.to as AnyRecord);
    this.w = tasks.length ? { ...w, plan: { ...w.plan, fresh: [...w.plan.fresh, ...tasks] } } : w;
    const own = (x: { key: string }): boolean => !d.came?.has(x.key);
    this.plain = { ...w.plan, facts: w.plan.facts.filter(own), added: w.plan.added.filter(own) };
    this.o = o;
    this.d = d;
    this.spoken = [...single.values()].filter((x) => d.agent.has(x.key) && stays(x));
  }

  take(): Accepted {
    const { tree, w } = this;
    const { plan } = w;
    const head = git.head(tree.root);
    const session = tree.allocate("N");
    tree.actor = session;
    const at = (id: string): string => nowOf(tree, id)?.id ?? id;
    this.ids = numbered(w, { next: (prefix) => tree.allocate(prefix), now: at });
    this.t = { ids: this.ids, now: at, audience: this.h.audience, by: session, at: this.at };
    const { seen, yes, no } = this.d;
    const said = (...sorts: PlanItem["sort"][]): PlanItem[] => plan.items.filter((x) => sorts.includes(x.sort) && yes.has(x));
    const against = plan.items.filter((x) => (x.sort === "user" || x.sort === "both") && seen.has(x));
    const ask = [...this.d.ask];
    for (const x of plan.items) if (!yes.has(x) && !against.includes(x) && !this.d.ask.has(x)) this.later(x);
    for (const x of no) this.refused.add(this.w.later(x, this.ids));
    for (const k of this.heldKeys().keys()) this.left.add(k);
    for (const x of this.out) {
      const key = x.field === "events" ? w.laterFact({ key: x.key, id: x.id, fact: x.to as Event }, this.ids) : w.later(x, this.ids);
      this.skipped.push({ x, key });
      this.settled.push(key);
    }
    for (const x of plan.lowered) this.leads.add(`${x.id}${x.fact ? `/${x.fact}` : ""}/status=${x.from}`);
    const files = this.texts();
    let state: Accepted["state"];
    let wrote = false;
    let changes = 0;
    let back = 0;
    let conflicts: string[] = [];
    let noted = 0;
    const made = tree.worked(() => {
      const fresh = plan.fresh.map((r) => recordHere(r, this.t)).map((r) => (r.type === "task" ? proposed(tree, r as Task, this.h.audience === "own", this.h.handover.to, this.t.by) : r));
      for (const r of fresh) if (r.type !== "family") this.put(r);
      const held = this.fill();
      for (const [i, r] of fresh.entries()) if (r.type === "family") this.family(r, plan.fresh[i]!.id);
      const changed = changesHere(this, said("change"));
      changes = changed.written;
      for (const x of said("gone"))
        if (factAgain(this, x)) {
          changes++;
          this.settle(x);
        } else this.later(x);
      const contested = [...against, ...held, ...changed.contested];
      if (this.d.said.unseen) for (const x of contested) this.later(x);
      else ({ conflicts, notes: noted } = conflictsHere(this, contested));
      // offered till it is taken back here, or refused
      for (const x of said("back")) {
        if (backHere(this, x)) back++;
        this.later(x);
        this.answered.add(w.later(x, this.ids));
      }
      for (const x of ask) {
        const question = askSame(this, at(this.ids.get(x.id) ?? x.id), at(this.ids.get(x.like!) ?? x.like!));
        if (question) this.questions.push(question);
        this.settle(x);
      }
      wrote = !!fresh.length || !!this.facts || !!this.filled || !!files.length || !!changes || !!back || !!this.settled.length || !!plan.notes.length || this.refuses();
      if (plan.again && !wrote) return;
      const kept = (x: PlanItem): boolean => ((k) => !this.left.has(k) || this.answered.has(k))(w.later(x, this.ids));
      this.wrote = {
        new: this.o.news?.(this.plain, this.h, this.r) ?? this.plain.fresh.length + this.plain.facts.length + this.plain.added.length,
        changes: [...yes].filter((x) => !changed.contested.includes(x) && kept(x)).length,
        conflicts: this.d.said.unseen ? 0 : new Set([...against, ...held, ...changed.contested]).size,
        scans: this.r.files.filter((f) => plan.fresh.some((r) => r.id === f.id)).length,
      };
      state = this.task(session, head);
      this.put(this.session(session));
    });
    const accepted: Accepted = {
      plan, created: plan.fresh.map((r) => this.ids.get(r.id)!), facts: this.facts, filled: this.filled, changes, conflicts, noted, back, asked: ask.length, texts: files.map((f) => f.rel), images: 0, left: this.left.size, waits: this.waits().length,
      ...(this.wrote ? { said: this.wrote } : {}), ...(this.d.review ? { review: this.d.review } : {}), ...(this.d.hold ? { held: this.heldWhy() } : {}),
      ...(state ? { state } : {}), ...(plan.tasks ? { tasks: this.became } : {}),
    };
    // the same result again and nothing of it to write
    if (!made.records.length) {
      // nor a number given
      if (!tree.dryRun) tree.unallocate();
      return accepted;
    }
    this.whole(made.records);
    this.unlocked(made.records);
    this.foreign(made.records);

    const replaced = this.replaced(made.records);
    const kept: string[] = [];
    try {
      const come = new Set(plan.fresh.map((r) => r.id));
      const comes = this.r.files.filter((f) => come.has(f.id));
      for (const f of comes) {
        this.o.at?.("image", accepted.images, comes.length);
        accepted.images++;
        const file = sharedMediaPath(this.o.shared, f.sha, f.ext);
        if (tree.dryRun || fs.existsSync(file)) continue;
        const bytes = this.r.read(f);
        kept.push(file);
        keepBytes(this.o.shared, f.sha, f.ext, bytes);
      }
      const { task, handover } = this.h;
      this.o.at?.("saving", comes.length, comes.length);
      tree.putMany(made.records, files, { op: "task.accept", targets: [...new Set([task.id, ...this.became.map((t) => t.id)])], summary: `${plan.tasks ? this.parts().map((t) => t.id).join(" ") : task.id}: result ${plan.result.seq} from ${handover.to} taken in`, ...(replaced.length ? { replaced } : {}) }, undefined, { whole: true });
      if (!tree.dryRun) this.o.commit();
    } catch (e) {
      // nothing names them
      for (const file of kept)
        try {
          removeRetrying(file);
        } catch {
          // held by another program: what is said is why the result was not taken
        }
      throw e;
    }
    return { ...accepted, session };
  }

  put(r: AnyRecord): void {
    this.tree.put(r, { op: "task.accept", targets: [r.id], summary: r.id });
  }

  /** Not written: offered again with the same file. */
  later(x: PlanEntry): void {
    this.left.add(this.w.later(x, this.ids));
  }

  /** The tasks this result says something new of; none (the same again): all it holds. */
  private parts(): readonly PlanTask[] {
    const { tasks = [] } = this.w.plan;
    const fresh = tasks.filter((t) => !t.told || hasWords(t));
    return fresh.length ? fresh : tasks;
  }

  of(x: PlanEntry): string {
    const all = this.w.plan.tasks ? ((own) => (own.length ? own : this.parts().map((t) => t.id)))(tasksOf(this.w.plan, x)) : [this.h.task.id];
    const said = all.slice(0, 3).join(", ") + (all.length > 3 ? ` +${all.length - 3}` : "");
    this.proposals.add(phrase(this.tree.lang, "handed.proposal", { n: this.w.plan.result.seq, task: said }));
    return said;
  }

  over(x: PlanEntry): void {
    const path = this.w.paths.get(x);
    if (path) this.written.push({ id: x.id, path });
  }

  settle(x: PlanEntry): void {
    this.settled.push(this.w.later(x, this.ids));
  }

  /** What of `left` is refused, this time or before: a yes said since takes it back. */
  private refusals(was: readonly string[] = []): string[] {
    const yes = new Set([...this.d.yes].map((x) => this.w.later(x, this.ids)));
    return [...new Set([...was, ...this.refused])].filter((k) => this.left.has(k) && !yes.has(k));
  }

  /** What of `left` is still to be decided: said neither yes nor no to, and no lead. */
  private waits(): string[] {
    const no = new Set(this.refusals(this.before()?.refused));
    // a new person who waits for whether they are one of here waits for that alone
    const asked = new Set(this.whole0.items.flatMap((x) => (x.sort === "possible" && (this.held?.items.has(x) || this.d.hold?.has(x.key)) ? [x.id] : [])));
    const wait = [...this.left].filter((k) => !no.has(k) && !this.leads.has(k) && !this.answered.has(k) && !asked.has(k));
    // the scan of a source that waits is said with it, as in the plan the app shows: no item of its own
    const scans = scansOf(this.whole0.fresh.filter((r) => wait.includes(r.id)));
    return wait.filter((k) => !scans.has(k));
  }

  /** What is held back out of the new, by the keys of the next reading. */
  private heldKeys(): Map<string, HeldWhy> {
    const { held, whole0: plan, w } = this;
    if (!held) return new Map();
    return new Map<string, HeldWhy>([
      ...held.fresh,
      ...plan.facts.flatMap((f): [string, HeldWhy][] => ((why) => (why ? [[w.laterFact(f, this.ids), why]] : []))(held.facts.get(f.key))),
      ...plan.added.flatMap((x): [string, HeldWhy][] => ((why) => (why ? [[w.later(x, this.ids), why]] : []))(held.added.get(x.key))),
    ]);
  }

  /** Why each thing that waits waits. */
  private heldWhy(): NonNullable<Accepted["held"]> {
    const why = this.heldKeys();
    for (const x of this.whole0.items) {
      const is = this.held!.items.get(x) ?? this.d.hold!.get(x.key);
      if (is) why.set(this.w.later(x, this.ids), is);
    }
    return this.waits().map((key) => ({ key, why: why.get(key) ?? "unreviewed" }));
  }

  /** What is remembered of this very result, taken in before. */
  private before(): Result | undefined {
    return takenResults(this.h.handover).find((x) => x.id === this.w.plan.result.id);
  }

  /** What the person said, one by one: no words of the result, only what it was about here. */
  private decided(): ResultDecided[] {
    const { yes, no, ask, same } = this.d;
    const about = (x: PlanEntry, choice: ResultDecided["choice"]): ResultDecided => {
      const here = (id: string | undefined): string | undefined => ((now) => (now && !isTheirs(now) ? now : undefined))(id && (this.ids.get(id) ?? id));
      const [id, like, source] = [here(x.id), here((x as Partial<PlanItem>).like), here(x.cites?.[0]?.source)];
      return { key: this.skipped.find((y) => y.x === x)?.key ?? this.w.later(x, this.ids), choice, type: x.field === "events" ? (this.tree.get(x.id)?.type ?? x.type) : x.type, ...(id ? { id } : {}), ...(like ? { like } : {}), ...(x.kind ? { kind: x.kind } : {}), ...(x.field ? { field: x.field } : {}), ...(source ? { source } : {}), ...proposed(x.key) };
    };
    const proposed = (key: string): Pick<ResultDecided, "agent" | "by"> => ((a) => (a ? { ...(this.d.by ? { by: this.d.by } : {}), agent: { choice: a.choice, reason: a.reason, ...(a.source ? { source: a.source } : {}) } } : {}))(this.d.agent.get(key));
    if (this.d.said.unseen) return [];
    return [
      ...(this.d.said.take ? [...yes].map((x) => about(x, "take")) : []),
      ...[...no].map((x) => about(x, x.sort === "possible" ? "other" : "skip")),
      // (asked by itself, of one's own computer: nobody said so)
      ...(this.d.said.ask ? [...ask].map((x) => about(x, "later")) : []),
      ...[...same].map(([id, like]): ResultDecided => ({ key: `same:${like}`, choice: "same", type: "person", id: this.ids.get(id) ?? like, like, ...proposed(`${id}~${like}`) })),
      ...this.skipped.map(({ x }) => about(x, "skip")), ...this.spoken.map((x) => about(x, "take")),
    ];
  }

  agent(x: PlanEntry): AgentSaid | undefined {
    return this.d.agent.get(x.key);
  }

  /** Whether that is another word than the one kept with this very result. */
  private refuses(): boolean {
    const was = this.before()?.refused ?? [];
    return JSON.stringify([...was].sort()) !== JSON.stringify(this.refusals(was).sort());
  }

  // ------------------------------------------------------------------------------------------- the records of here

  /** What is filled in and the new facts, into the records of this research; returned: what the person's copy of a household's fact holds back. */
  private fill(): PlanEntry[] {
    const { plan, paths } = this.w;
    const of = new Map<string, { type: RecordType; added: PlanEntry[]; facts: TaskPlan["facts"] }>();
    const at = (id: string, type: RecordType) => of.get(id) ?? of.set(id, { type, added: [], facts: [] }).get(id)!;
    for (const x of plan.added) at(x.id, x.type).added.push(x);
    for (const x of plan.facts) at(x.id, this.tree.get<AnyRecord>(x.id)!.type).facts.push(x);
    const held: PlanEntry[] = [];
    const shared = new Set<string>();
    for (const [id, { type, added, facts }] of of) {
      const r = structuredClone(this.tree.get<AnyRecord>(id)!) as AnyRecord & Obj;
      const before = JSON.stringify(r);
      const children: PlanEntry[] = [];
      const asked = new Set<string>();
      for (const x of added) {
        const p = paths.get(x);
        const e = p?.[0] === "events" && type === "person" ? (r as Person).events[p[1] as number] : undefined;
        if (p && type === "family" && p[0] === "children" && p[1] === -1) children.push(x);
        else if (e && heldByCopy(this.tree, e, added.filter((y) => y.fact === x.fact).map((y) => last(y.field)))) held.push(x);
        else if (p && this.value(r, x, p, asked)) {
          this.filled++;
          this.over(x);
          if (e?.share) shared.add(e.id);
        } else this.later(x);
      }
      for (const x of facts) {
        const e = factHere(type, x.fact, this.t) as Event | undefined;
        if (!e) this.left.add(x.key);
        else {
          ((r as Person | Family).events ??= []).push(e);
          this.facts++;
        }
      }
      if (JSON.stringify(r) !== before) this.put({ ...r, updated: this.at } as AnyRecord);
      for (const x of children) {
        const link = valueHere("family", ["children", 0], x.to, this.t) as Family["children"][number] | undefined;
        if (link && this.child(id, link)) this.filled++;
        else this.later(x);
      }
    }
    // once every copy has what came for it
    for (const id of shared) alignCopies(this.tree, id);
    return held;
  }

  /** One value where nothing stands; false: it is not written. */
  private value(r: AnyRecord & Obj, x: PlanEntry, p: Path, asked: Set<string>): boolean {
    const value = valueHere(x.type, p, x.to, this.t);
    if (nothing(value)) return false;
    const owner = (p[0] === "events" || p[0] === "names") && typeof p[1] === "number" && p[1] >= 0 ? ((r[p[0]] as (Event | Name)[])[p[1]] as (Event | Name) & Obj) : undefined;
    const field = last(x.field);
    // an import's value: whose it is after that is a question of its own
    if (owner && ["date", "place", "value", "given", "surname"].includes(field) && ownerOf(owner.origin as Event["origin"], field as FactPart & NamePart) === "import") return false;
    if (field === "sex" && (r as Person).sexOrigin) return false;
    if (field === "citations" && owner) return this.cite(owner, value as Citation);
    if (field === "story") {
      const was = (r as Obj).story as Obj | undefined;
      if (was?.text || !(value as Obj).text) return false;
      (r as Obj).story = { facts: [], ...was, ...(value as Obj), status: "draft", at: this.at, by: this.t.by };
      return true;
    }
    const cites = (x.cites ?? []).map((c) => valueHere(x.type, [p[0]!, 0, "citations", 0], c, this.t) as Citation | undefined).filter((c) => !!c);
    // it rests only on a record the person took off this fact
    if (owner && x.cites?.length && !cites.some((c) => this.citable(owner, c))) return false;
    if (field === "status" && owner && !this.carries(owner, value as Status)) return false;
    // one name is the one a person is shown by
    const put = p[0] === "names" && p[1] === -1 && (r as Person).names.some((n) => n.primary) ? { ...(value as Obj), primary: undefined } : value;
    if (!into(r, p, p[0] === "names" && isObj(put) ? JSON.parse(JSON.stringify(put)) : put)) return false;
    // a place would be a part of itself
    if (r.type === "place" && field === "parent" && within(this.tree, r)) {
      delete r.parent;
      return false;
    }
    if (!owner) return true;
    for (const c of cites) this.cite(owner, c);
    if (x.status && !asked.has(`${p[0]}/${p[1]}`)) {
      asked.add(`${p[0]}/${p[1]}`);
      const open = this.w.plan.items.some((i) => i.id === x.id && (x.fact ? i.fact === x.fact : i.field.startsWith("names.")));
      if (!open && !owner.confirmed && owner.status === x.status.from && this.carries(owner, x.status.to as Status)) owner.status = x.status.to as Status;
      else if (owner.status !== x.status.to) this.left.add(this.w.laterStatus(x));
    }
    return true;
  }

  citable(e: (Event | Name) & Obj, c: Citation): boolean {
    return !("uncited" in e) || !removedByUser(e as Event, c.source, c.locator ?? "");
  }

  /** The record a value rests on, once; never one the person took off the fact. */
  cite(e: (Event | Name) & Obj, c: Citation): boolean {
    if (!this.citable(e, c)) return false;
    const list = (e.citations ??= []) as Citation[];
    if (!list.some((x) => x.source === c.source && (x.locator ?? "") === (c.locator ?? ""))) list.push(c);
    return true;
  }

  carries(e: (Event | Name) & Obj, status: Status): boolean {
    try {
      checkStatus(this.tree, status, (e.citations as Citation[] | undefined) ?? []);
      return true;
    } catch {
      return false;
    }
  }

  /** A new family, its children one by one: a link that would make somebody their own ancestor, or the child of two couples, is left out. */
  private family(f: Family, theirs: string): void {
    this.put({ ...f, children: [] });
    for (const link of f.children) if (!this.child(f.id, link)) this.left.add(this.w.laterChild(theirs, link, this.ids));
  }

  private child(family: string, link: Family["children"][number]): boolean {
    const f = this.tree.get<Family>(family)!;
    if (f.children.some((c) => c.person === link.person)) return true;
    const next: Family = { ...f, children: [...f.children, link], updated: this.at };
    if (closesCircle(this.tree, f.partners, link.person)) return false;
    if (isBirthFamily(next, link.person) && this.tree.list<Family>("family").some((x) => x.id !== f.id && !x.retracted && isBirthFamily(x, link.person))) return false;
    this.put(next);
    return true;
  }

  // ------------------------------------------------------------------------------------------------- the task itself

  /** The tasks with what each brought, what became of it, and what a later result is read against (kept once, by the lead of several). */
  private task(session: string, head: string | undefined): Accepted["state"] {
    const { tree, h, w } = this;
    const { plan } = w;
    const one: PlanTask = { id: h.task.id, finished: plan.result.finished, summary: plan.result.summary, left: plan.result.left, ...(plan.meanwhile ? { meanwhile: plan.meanwhile } : {}), ...plan.work };
    // words that would be no value stand at the task they came with, else at the first one said anything of
    const home = (x: PlanEntry): string => tasksOf(plan, x).find((id) => plan.tasks!.some((t) => t.id === id)) ?? this.parts()[0]!.id;
    const words = new Map<string, TaskPlan["notes"][number][]>();
    for (const x of plan.notes) {
      const at = plan.tasks ? home(x) : h.task.id;
      words.set(at, [...(words.get(at) ?? []), x]);
    }
    let lead = structuredClone(tree.get<Task>(h.task.id)!);
    for (const p of plan.tasks ?? [one]) {
      if (p.told && !words.has(p.id) && !hasWords(p)) continue;
      const { task, state } = this.part(p, words.get(p.id) ?? []);
      if (!p.told) this.became.push({ id: p.id, ...(state ? { state } : {}) });
      if (p.id === lead.id) lead = task;
      else this.put(p.told ? task : this.lightly(task, { id: plan.result.id, seq: plan.result.seq, at: this.at, session, ...(p.finished ? {} : { unfinished: wordsHere(p.left, this.t) }) }));
    }
    this.put({ ...lead, handovers: this.kept(lead, session, head), updated: this.at });
    return plan.tasks ? undefined : this.became[0]?.state;
  }

  /** One of several tasks but their lead: that this result brought it, the rest is by the lead. */
  private lightly(t: Task, r: Result): Task {
    const standing = (y: Result): boolean => y.id === r.id && !y.undone;
    return { ...t, handovers: t.handovers!.map((x) => (x.id !== this.h.handover.id || x.results?.some(standing) ? x : { ...x, results: [...(x.results ?? []), r] })) };
  }

  /** One task with what it brought and what became of it; `words`: what would be no value here. */
  private part(p: PlanTask, words: readonly TaskPlan["notes"][number][]): { task: Task; state: Accepted["state"] } {
    const { tree, h, w } = this;
    const { plan } = w;
    const quiet = !!plan.again || !!p.told;
    let t = structuredClone(tree.get<Task>(p.id)!);
    const own = t.handovers?.find((x) => x.id === h.handover.id);
    const say = (key: Parameters<typeof phrase>[1], params: Record<string, string | number>): Note[] => makeNotes(tree, phrase(tree.lang, key, params));
    const notes: Note[] = p.notes.flatMap((n) => (valueHere("task", ["notes", 0], n, this.t) as Note | undefined) ?? []);
    const answers = p.answers as PersonAnswer[];
    if (h.audience === "own") t.answers = [...(t.answers ?? []), ...answers.flatMap((a) => (valueHere("task", ["answers", 0], a, this.t) as PersonAnswer | undefined) ?? [])];
    // what somebody else answered is no word of the person of this research
    else
      for (const a of answers) {
        notes.push(...say("handed.answer", { to: h.handover.to, asked: wordsHere(a.asked, this.t), answer: wordsHere(a.whole ?? a.answer ?? a.check ?? "–", this.t) }));
        this.settled.push(workKey(t.id, "answers", a));
      }
    if (!t.answers?.length) delete t.answers;
    // words that would be no value here — a decision, a lesson, another reading of a record: one note at the task
    if (words.length) {
      // a lesson of there got no number here
      const about = (id: string): string => ((here) => (isTheirs(here) ? "" : `${here} `))(this.ids.get(id) ?? id);
      const all = words.map((x) => `${about(x.id)}${fieldWord(tree.lang, x.field)}: ${wordsHere(saidWords(tree, x.to), this.t)}`);
      notes.push(...say("handed.words", { to: h.handover.to, words: all.join("\n") }));
      for (const x of words) this.settle(x);
    }

    // its state: only while it waits for this very hand-over, or for what an earlier result of it left to do
    const result = p.result === undefined ? undefined : wordsHere(p.result, this.t);
    const here = isHanded(t) && t.handed!.id === h.handover.id;
    const goesOn = !isHanded(t) && !!broughtResults(t, own).length;
    let state: Accepted["state"];
    if (!quiet && !p.meanwhile && p.finished && (here || goesOn)) {
      const produced = plan.fresh.filter((r) => r.type !== "search" && r.type !== "media" && r.type !== "task" && (!plan.tasks || tasksOf(plan, r).includes(p.id))).map((r) => this.ids.get(r.id)!);
      t = stateChanged(t, "done", { result: result ?? t.result ?? (cut(wordsHere(p.summary, this.t), 1000) || phrase(tree.lang, "handed.done", { to: h.handover.to })), produced: [...new Set([...(t.produced ?? []), ...produced])] }, undefined);
      if (!t.produced?.length) delete t.produced;
      state = "done";
    } else {
      if (result !== undefined) {
        notes.push(...say("handed.result", { to: h.handover.to, result }));
        this.settled.push(workKey(t.id, "result", p.result));
      }
      if (!quiet && !p.meanwhile && here) {
        const { before } = t.handed!;
        for (const k of BEFORE_FIELDS) if (k !== "state") delete t[k];
        delete t.handed;
        Object.assign(t, before);
        state = "back";
      }
      const left = quiet || p.finished ? "" : wordsHere(p.left || p.summary, this.t);
      if (left) notes.push(...say("handed.left", { to: h.handover.to, left }));
    }
    return { task: { ...t, notes: [...t.notes, ...notes], updated: this.at }, state };
  }

  /** The hand-overs of the task with this result among those taken in. */
  private kept(t: Task, session: string, head: string | undefined): NonNullable<Task["handovers"]> {
    const { h, w } = this;
    const { plan } = w;
    // of several: what the result holds of the lead itself, said already or not
    const own = plan.tasks ? plan.tasks.find((x) => x.id === t.id) : plan.result;
    const holds = plan.tasks?.map((x) => x.id);
    const of: Record<string, string[]> | undefined = plan.tasks && Object.fromEntries([
      ...plan.fresh.flatMap((r) => [[r.id, r.id] as const, ...((r as { events?: Event[] }).events ?? []).map((e) => [e.id, r.id] as const)]),
      ...plan.facts.map((f) => [f.fact.id, f.id] as const), ...[...plan.added, ...this.d.yes].flatMap((x) => [[x.id, x.id] as const, ...(x.fact ? [[x.fact, x.id] as const] : [])]),
    ].flatMap(([id, r]) => ((tasks) => (tasks.length ? [[this.ids.get(id) ?? id, [...tasks]] as const] : []))(tasksOf(plan, { id: r, fact: id }))));

    const given = Object.fromEntries([...plan.fresh.flatMap((r) => [r.id, ...((r as { events?: Event[] }).events ?? []).map((e) => e.id)]), ...plan.facts.map((f) => f.fact.id)].filter(isTheirs).map((id) => [id, this.ids.get(id)!]));
    const same = [...this.d.same].map(([id]) => this.ids.get(id)!);
    for (const [id] of this.d.same) given[id] = this.ids.get(id)!;
    const entry = (x: Result | undefined): Result => {
      const ids = { ...x?.ids, ...given };
      const joined = [...new Set([...(x?.joined ?? []), ...same])];
      const conflicts = [...new Set([...(x?.conflicts ?? []), ...this.settled])];
      const refused = this.refusals(x?.refused);
      const waits = this.waits();
      const said = this.decided();
      const decided = [...(x?.decided ?? []).filter((y) => !said.some((z) => z.key === y.key)), ...said];
      const wrote = this.wrote!;
      const questions = [...new Set([...(x?.questions ?? []), ...this.questions])];
      const written = x?.written ? { new: x.written.new + wrote.new, changes: x.written.changes + wrote.changes, conflicts: x.written.conflicts + wrote.conflicts, scans: x.written.scans + wrote.scans } : wrote;
      const { refused: _r, waits: _w, ...was } = x ?? { id: plan.result.id, seq: plan.result.seq, at: this.at, session, ...(head ? { head } : {}) } as Result;
      return {
        ...was,
        ...(x || !own || own.finished ? {} : { unfinished: wordsHere(own.left ?? "", this.t) }),
        ...(holds ? { tasks: holds, of: { ...x?.of, ...of } } : {}),
        ...(Object.keys(ids).length ? { ids } : {}), ...(joined.length ? { joined } : {}), left: [...new Set([...this.left, ...this.leads])], ...(refused.length ? { refused } : {}), ...(conflicts.length ? { conflicts } : {}),
        written, ...(waits.length ? { waits } : {}), ...(decided.length ? { decided } : {}), ...(questions.length ? { questions } : {}), ...(this.o.sha ? { file: this.o.sha } : {}),
        ...(this.d.review ? { review: { agent: (x?.review?.agent ?? 0) + this.d.review.agent, human: (x?.review?.human ?? 0) + this.d.review.human } } : {}),
      };
    };
    return (t.handovers ?? []).map((x) => {
      if (x.id !== h.handover.id) return x;
      const results = x.results ?? [];
      // undone before, it is taken in as for the first time: an entry of its own
      const standing = (y: Result): boolean => y.id === plan.result.id && !y.undone;
      return { ...x, results: results.some(standing) ? results.map((y) => (standing(y) ? entry(y) : y)) : [...results, entry(undefined)] };
    });
  }

  private session(id: string): Session {
    const { plan } = this.w;
    const { handover, task } = this.h;
    const parts = plan.tasks ? this.parts() : undefined;
    const summary = parts ? parts.filter((t) => !t.told && t.summary).map((t) => `${t.id}: ${t.summary}`).join("\n") : plan.result.summary;
    const said = plan.again ? "" : wordsHere(summary, this.t);
    return {
      id, type: "session", state: "closed", task: parts?.[0]!.id ?? task.id, strom: VERSION, started: this.at, ended: this.at,
      from: { name: handover.to, handover: handover.id, seq: plan.result.seq, ...(this.wrote ? { written: this.wrote } : {}), ...(this.d.by ? { by: this.d.by } : {}), ...(this.d.review ? { review: this.d.review } : {}), ...(parts ? { tasks: parts.map((t) => t.id) } : {}) },
      ...(said ? { summary: cut(said, 2000) } : {}), notes: [], created: this.at, updated: this.at,
    };
  }

  // ------------------------------------------------------------------------------------------------- files of notes

  /** The notes kept beside the sources, each under a name nothing here has: a file of this research is never written over. */
  private texts(): { rel: string; content: string }[] {
    if (!this.w.plan.texts.length) return [];
    const wanted = new Set(this.w.plan.texts.map((x) => x.name));
    const root = path.join(this.tree.root, "notes");
    const out: { rel: string; content: string }[] = [];
    const texts = this.r.notes.filter((n) => wanted.has(n.name));
    for (const [i, n] of noteFiles(texts).entries()) {
      // whose it is stands in the file itself: it is read by itself, and by strom grep
      const head = /\.(?:md|markdown|txt)$/iu.test(n.name) ? `${theirsHead({ name: this.h.handover.to, task: this.w.plan.tasks ? this.parts()[0]!.id : this.h.task.id })}\n\n` : "";
      const said = wordsHere(n.text, this.t);
      const content = head + said;
      this.settled.push(textKey(texts[i]!));
      const name = inNotes(root, n.name) ? n.name : path.posix.basename(n.name);
      const ext = path.posix.extname(name);
      for (let k = 1; ; k++) {
        const as = k === 1 ? name : `${name.slice(0, name.length - ext.length)} (${k})${ext}`;
        const file = path.join(root, ...as.split("/"));
        const rel = `notes/${as}`;
        const there = entryAt(file);
        if (there?.isFile() && [content, said].includes(fs.readFileSync(file, "utf8"))) break; // here already
        if (there || out.some((x) => x.rel.toLowerCase() === rel.toLowerCase())) continue;
        out.push({ rel, content });
        break;
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------------------------- before it is written

  /** Its words put into records of this research, or made a conflict or a question of, are kept as somebody else's (core/theirs.ts). */
  private foreign(records: readonly AnyRecord[]): void {
    const { tree, h, w } = this;
    const fresh = new Set(w.plan.fresh.map((r) => this.ids.get(r.id)!));
    // what strom itself says of it, the same for every result
    const ours = new Set([
      phrase(tree.lang, "handed.done", { to: h.handover.to }), phrase(tree.lang, "handed.same.one"), phrase(tree.lang, "handed.same.two"),
      ...this.proposals,
    ]);
    const words = new Set<string>();
    for (const r of records) {
      if (r.type === "session" || fresh.has(r.id)) continue;
      const was = tree.get<AnyRecord>(r.id);
      // a conflict or a question is new: what its subject said before is of here
      const before = was ? [was] : (((r as { subject?: string[] }).subject ?? []).flatMap((id) => tree.get<AnyRecord>(id) ?? []));
      const had = new Set(before.flatMap((x) => [...allTexts(x)]));
      // the first claim of a conflict made here is the value of here, the notes beside the claims are strom's
      if (!was && r.type === "conflict") for (const text of allTexts([r.claims[0], r.claims.map((c) => c.note)])) had.add(text);
      for (const text of quotable(r)) if (!had.has(text) && !ours.has(text)) words.add(wordsKey(r.id, text));
    }
    const task = records.find((r): r is Task => r.id === h.task.id);
    const entry = takenResults(task?.handovers?.find((x) => x.id === h.handover.id)).find((x) => x.id === w.plan.result.id);
    // (what is left of the task, said at the hand-over itself: theirs as any other of their words)
    if (entry?.unfinished) words.add(wordsKey(task!.id, entry.unfinished));
    for (const r of records)
      for (const x of r.type === "task" && r.id !== h.task.id ? takenResults(r.handovers?.find((y) => y.id === h.handover.id)) : []) if (x.id === w.plan.result.id && x.unfinished) words.add(wordsKey(r.id, x.unfinished));
    const says = entry ? saidAnew(tree, records) : {};
    if (entry && Object.keys(says).length) entry.says = { ...entry.says, ...says };
    if (entry && words.size) entry.words = [...new Set([...(entry.words ?? []), ...words])];
  }

  /**
   * What a list of a record held before and is known by its words — a name, a note, a partner — where another value was
   * written over it: said in the operation, or the check before the commit would call it lost (core/guard.ts). Only
   * those places: anything else missing in the record still stops the commit.
   */
  private replaced(records: readonly AnyRecord[]): string[] {
    const after = new Map(records.map((r) => [r.id, r as AnyRecord & Obj]));
    const out = new Set<string>();
    for (const { id, path: [list, i] } of this.written) {
      const [was, is] = [this.tree.get<AnyRecord>(id) as (AnyRecord & Obj) | undefined, after.get(id)].map((r) => r?.[list as string]);
      if (!Array.isArray(was) || !Array.isArray(is) || !["names", "notes", "partners"].includes(list as string)) continue;
      const stays = new Set(is.map((x) => keptItem(id, list as string, x)));
      for (const x of list === "partners" ? was : typeof i === "number" && i >= 0 && i < was.length ? [was[i]] : []) {
        const item = keptItem(id, list as string, x);
        if (!stays.has(item)) out.add(item);
      }
    }
    return [...out];
  }

  /** Where somebody else put a place is no hand of the person of here (core/placeid.ts personsHand): the research may set it right. */
  private unlocked(records: readonly AnyRecord[]): void {
    if (this.h.audience === "own") return;
    for (const p of records) {
      if (p.type !== "place" || !p.coords || p.locating) continue;
      const was = (this.tree.get(p.id) as typeof p | undefined)?.coords;
      if (was?.lat !== p.coords.lat || was.lon !== p.coords.lon) p.locating = { by: "research", at: this.at };
    }
  }

  /** Refused whole, nothing written: a number of there left in it, a link to nothing. */
  private whole(records: readonly AnyRecord[]): void {
    const written = new Set(records.map((r) => r.id));
    for (const r of records) {
      const was = this.tree.get<AnyRecord>(r.id);
      // the evidence of the results names the numbers of there by itself
      const bare = (x: AnyRecord): AnyRecord => (x.type === "task" ? ({ ...x, handovers: undefined } as unknown as AnyRecord) : x);
      const had = new Set(was ? theirsIn(bare(was)) : []);
      const refs = new Set(was ? recordRefs(was).map((x) => x.id) : []);
      const lost = [...theirsIn(bare(r)).filter((id) => !had.has(id)), ...recordRefs(r).map((x) => x.id).filter((id) => !refs.has(id) && !written.has(id) && !this.tree.get(id))];
      if (lost.length)
        throw new StromError(`the result names what does not come with it (${[...new Set(lost)].slice(0, 5).join(", ")} in ${r.id}) — nothing of it was taken`, {
          hint: "ask for the file again, sent as a file as it is", code: "task.accept-bad", params: { what: this.h.task.id }, details: { record: r.id, lost },
        });
    }
  }
}

/** Every text of a record. */
function allTexts(v: unknown, out = new Set<string>()): Set<string> {
  if (typeof v === "string") out.add(v);
  else if (v && typeof v === "object") for (const x of Object.values(v)) allTexts(x, out);
  return out;
}

/** Puts a value where nothing stands; false: something does, or there is no such place. */
function into(r: Obj, p: Path, value: unknown): boolean {
  let at: unknown = r;
  for (const [i, k] of p.slice(0, -1).entries()) {
    if (k === -1 || (!isObj(at) && !Array.isArray(at))) return false;
    const held = at as Record<string | number, unknown>;
    if (held[k] === undefined) {
      if (typeof k === "number") return false;
      held[k] = typeof p[i + 1] === "number" ? [] : {};
    }
    at = held[k];
  }
  const k = p.at(-1)!;
  if (k === -1) {
    if (!Array.isArray(at)) return false;
    if (!at.some((x) => JSON.stringify(x) === JSON.stringify(value))) at.push(value);
    return true;
  }
  if (!isObj(at) && !Array.isArray(at)) return false;
  const held = at as Record<string | number, unknown>;
  if (!nothing(held[k])) return false;
  held[k] = value;
  return true;
}

export function entryAt(file: string): fs.Stats | undefined {
  try {
    return fs.lstatSync(file);
  } catch {
    return undefined;
  }
}

/** Whether a name leads into notes/ itself: no folder on its way is a file or leads elsewhere. */
export function inNotes(root: string, name: string): boolean {
  const dirs = name.split("/").slice(0, -1);
  return dirs.every((_, i) => {
    const at = entryAt(path.join(root, ...dirs.slice(0, i + 1)));
    return !at || at.isDirectory();
  });
}
