// What one task changed in the research (spec 173 V4): the operations of its sessions (each logged under its session's
// ID, data/ops/…/<N…>.<time>-<random>.jsonl — one log per commit), the records they wrote, and each record as it was
// before the task's first write of it (the commit before the one that took that write, from git). The overview the
// person reads (strom task show, GET /tasks/<T…>/changes) and what an undo works from (core/taskundo.ts). Read only.

import path from "node:path";
import * as git from "./git.ts";
import { RECORD_TYPES, type AnyRecord, type Conflict, type Event, type Family, type Hypothesis, type Person, type Place, type RecordType, type Session, type Source, type Task } from "./model.ts";
import { opsLogs } from "./opslog.ts";
import { opsOfFile, type Op, type Tree } from "./tree.ts";
import { changeLines } from "./changelog.ts";
import { displayName, lifespan } from "./people.ts";
import { livingBorn } from "./review.ts";
import { idOrder } from "./idorder.ts";

/** The records a task's work may write and an undo returns (as strom history back does). */
export const TASK_RECORD_TYPES: RecordType[] = ["person", "family", "source", "repository", "recordset", "place", "search", "conflict", "hypothesis", "input", "media", "house", "task"];
const DIR_TYPE = new Map<string, RecordType>(TASK_RECORD_TYPES.map((t) => [`data/${RECORD_TYPES[t].dir}/`, t]));

export function recordOfPath(rel: string): { type: RecordType; id: string } | undefined {
  const at = rel.lastIndexOf("/");
  const type = DIR_TYPE.get(rel.slice(0, at + 1));
  if (!type || !rel.endsWith(".json")) return undefined;
  return { type, id: rel.slice(at + 1, -".json".length) };
}

/** An operation and the log it is in (the research's root-relative path). */
export interface LoggedOp {
  op: Op;
  log: string;
}

/** A record the task wrote: its first and last write of it, the log of the first, and what it was before (none: made by it). */
export interface Touched {
  rel: string;
  type: RecordType;
  id: string;
  firstAt: string;
  lastSha: string;
  firstLog: string;
  /** The commit before the first write (none: the write not in the history yet). */
  beforeAt?: string;
  /** Its content then (undefined: there was none — the task made it). Unknown while not committed: `known` false. */
  before?: string;
  known: boolean;
}

export interface Footprint {
  task: Task;
  sessions: Session[];
  /** The task's operations, oldest first. */
  ops: LoggedOp[];
  /** Every operation of the research (whoever's) since the task's first, oldest first. */
  since: LoggedOp[];
  touched: Touched[];
  /** The change of the history a log of the research was saved in (each commit has a log of its own); none: not saved yet. */
  savedIn: (log: string) => string | undefined;
  /** The commits of its work (one per log), oldest first. */
  commits: { head: string; at: string }[];
}

/** The sessions of a task, oldest first. */
export function taskSessions(tree: Tree, id: string): Session[] {
  return tree
    .list<Session>("session")
    .filter((s) => s.task === id)
    .sort((a, b) => a.started.localeCompare(b.started) || idOrder(a.id, b.id));
}

/** The logs' commits (the commit that added each), from `since` on: log → {hash, at}. */
function logCommits(root: string, since: string): Map<string, { hash: string; at: string }> {
  const out = new Map<string, { hash: string; at: string }>();
  const day = new Date(Date.parse(since) - 2 * 86_400_000).toISOString();
  const r = git.runGit(root, ["log", "--diff-filter=A", "--no-renames", `--since=${day}`, "--format=@%H %cI", "--name-only", "--", "data/ops/"]);
  if (r.status !== 0) return out;
  let cur: { hash: string; at: string } | undefined;
  for (const line of r.stdout.split("\n")) {
    if (line.startsWith("@")) {
      const [hash, at] = line.slice(1).split(" ");
      cur = { hash: hash!, at: at ?? "" };
    } else if (line.trim() && cur) out.set(line.trim(), cur);
  }
  return out;
}

/** What the task did, read from its sessions' logs (or of `sessions` alone) and the history (nothing written). */
export function taskFootprint(tree: Tree, task: Task, o: { sessions?: Session[] } = {}): Footprint {
  const sessions = o.sessions ?? taskSessions(tree, task.id);
  const ids = new Set(sessions.map((s) => s.id));
  const all: LoggedOp[] = [];
  for (const f of opsLogs(tree.dataDir)) {
    const log = path.relative(tree.root, f).split(path.sep).join("/");
    for (const op of opsOfFile(f)) all.push({ op, log });
  }
  all.sort((a, b) => a.op.at.localeCompare(b.op.at));
  const mine = (o: LoggedOp) => ids.has(o.op.by) || (/^N\d+$/u.test(path.basename(o.log).split(".")[0] ?? "") && ids.has(path.basename(o.log).split(".")[0]!));
  const ops = all.filter(mine);
  const start = ops[0]?.op.at;
  const since = start ? all.filter((o) => o.op.at >= start) : [];
  const commitsOf = start ? logCommits(tree.root, start) : new Map<string, { hash: string; at: string }>();
  const byRel = new Map<string, Touched>();
  for (const o of ops)
    for (const f of o.op.files) {
      const rec = recordOfPath(f.path);
      if (!rec) continue;
      const t = byRel.get(f.path);
      if (t) t.lastSha = f.sha;
      else byRel.set(f.path, { rel: f.path, type: rec.type, id: rec.id, firstAt: o.op.at, lastSha: f.sha, firstLog: o.log, known: false });
    }
  // what each was before: one git process per commit the task's first writes went into
  const byCommit = new Map<string, Touched[]>();
  for (const t of byRel.values()) {
    const c = commitsOf.get(t.firstLog);
    if (!c) continue;
    t.beforeAt = `${c.hash}^`;
    byCommit.set(c.hash, [...(byCommit.get(c.hash) ?? []), t]);
  }
  for (const [hash, list] of byCommit) {
    const then = git.showFiles(tree.root, `${hash}^`, list.map((t) => t.rel));
    for (const t of list) {
      const v = then.get(t.rel);
      if (v !== undefined) t.before = v;
      t.known = true;
    }
  }
  const commits = [...new Map(ops.map((o) => [o.log, commitsOf.get(o.log)])).values()].filter((c): c is { hash: string; at: string } => !!c).map((c) => ({ head: c.hash, at: c.at }));
  return { task, sessions, ops, since, touched: [...byRel.values()], savedIn: (log) => commitsOf.get(log)?.hash, commits: [...new Map(commits.map((c) => [c.head, c])).values()] };
}

/** The operation of an undo of a task as a whole (core/taskundo.ts). */
export const UNDO_OP = "task.undo";
/** The operation of an undo of a result taken in (core/acceptundo.ts). */
export const RESULT_UNDO_OP = "task.accept.undo";

/** The sessions that took in a result undone since. */
function undoneTakings(tree: Tree): Set<string> {
  const undone = tree.list<Task>("task").flatMap((t) => (t.handovers ?? []).flatMap((h) => (h.results ?? []).filter((r) => r.undone).map((r) => ({ task: t.id, handover: h.id, seq: r.seq, until: r.undone!.at }))));
  if (!undone.length) return new Set();
  return new Set(tree.list<Session>("session").filter((s) => s.from && undone.some((u) => u.task === s.task && u.handover === s.from!.handover && u.seq === s.from!.seq && s.started <= u.until)).map((s) => s.id));
}

/**
 * The operations that came to nothing since: of the other tasks of the person's instruction undone (their sessions'
 * writes and their undo), of the results taken in and undone, of whichever task.
 */
function undoneWork(tree: Tree, self: string): (o: LoggedOp) => boolean {
  const tasks = new Set(tree.list<Task>("task").filter((t) => t.id !== self && t.undone).map((t) => t.id));
  const takings = undoneTakings(tree);
  if (!tasks.size && !takings.size) return () => false;
  const sessions = new Set([...tree.list<Session>("session").filter((s) => s.task && tasks.has(s.task)).map((s) => s.id), ...takings]);
  const logOf = (o: LoggedOp) => path.basename(o.log).split(".")[0] ?? "";
  return (o) => sessions.has(o.op.by) || sessions.has(logOf(o)) || o.op.op === RESULT_UNDO_OP || (o.op.op === UNDO_OP && tasks.has(o.op.targets[0] ?? ""));
}

/**
 * What anyone else wrote since the task's first operation (the person, a send of the app, another session), oldest
 * first — never what a later task's undo took back already (its sessions' writes, the undo itself).
 */
export function othersSince(tree: Tree, fp: Footprint): LoggedOp[] {
  const mine = new Set(fp.ops);
  const gone = undoneWork(tree, fp.task.id);
  return fp.since.filter((o) => !mine.has(o) && !gone(o));
}

/**
 * A record of the research as it was before the task's first write of it (core/addonly.ts: what the instruction's own
 * sessions made of a record of before is theirs to change): its content then, or undefined — the task never wrote it,
 * made it, or anyone else wrote it after the task's first write of it (what the person, a send of the app or another
 * session wrote in it since is never the instruction's: the record held as it is). A first write not in the history
 * yet (this command's): the record as the history holds it.
 */
export function recordBeforeTask(tree: Tree, task: Task, type: RecordType, id: string): string | undefined {
  const rel = `data/${RECORD_TYPES[type].dir}/${id}.json`;
  const fp = taskFootprint(tree, task);
  const t = fp.touched.find((x) => x.rel === rel);
  if (!t) return undefined;
  if (othersSince(tree, fp).some((o) => o.op.at > t.firstAt && o.op.files.some((f) => f.path === rel))) return undefined;
  return t.known ? t.before : git.showFiles(tree.root, "HEAD", [rel]).get(rel);
}

export interface ChangeGroups {
  persons?: { id: string; name: string; span?: string; living?: true; added: boolean; retracted?: true }[];
  families?: { id: string; partners: string[]; children: string[]; added: boolean; retracted?: true }[];
  facts?: { id: string; owner: string; kind: string; date?: string; place?: string; value?: string; status: string; text: string }[];
  sources?: { id: string; title: string; added: boolean; retracted?: true }[];
  hypotheses?: { id: string; title: string; state: string; added: boolean }[];
  conflicts?: { id: string; title: string; added: boolean }[];
  places?: { id: string; name: string; added: boolean }[];
  tasks?: { id: string; what: string; state: string }[];
}

export interface TaskChanges {
  task: string;
  state: Task["state"];
  sessions: string[];
  groups: ChangeGroups;
  /** What changed, line by line as the research's diary says it (its language). */
  text: string[];
  /** The agent's close of its last session. */
  summary?: string;
  commits: { head: string; at: string }[];
  undone?: Task["undone"];
}

const parse = (s: string | undefined): AnyRecord | undefined => {
  if (s === undefined) return undefined;
  try {
    return JSON.parse(s) as AnyRecord;
  } catch {
    return undefined;
  }
};

function factText(e: Event): string {
  return [e.kind, e.date, e.place, e.value].filter((x) => !!x && String(x).trim()).join(" ");
}

/** The overview of a task's changes, grouped, in the research's language where it says something. */
export function taskChanges(tree: Tree, task: Task, fp: Footprint = taskFootprint(tree, task)): TaskChanges {
  const groups: ChangeGroups = {};
  const push = <K extends keyof ChangeGroups>(k: K, v: NonNullable<ChangeGroups[K]>[number]) => {
    ((groups[k] ??= [] as never) as unknown[]).push(v);
  };
  for (const t of fp.touched) {
    const now = tree.get<AnyRecord>(t.id);
    if (!now) continue;
    const was = parse(t.before);
    const added = t.known ? t.before === undefined : now.created >= (fp.ops[0]?.op.at ?? task.created);
    const gone = now.retracted ? { retracted: true as const } : {};
    if (now.type === "person") {
      const p = now as Person;
      const span = lifespan(p);
      push("persons", { id: p.id, name: displayName(p), ...(span ? { span } : {}), ...(livingBorn(tree, p) !== undefined ? { living: true as const } : {}), added, ...gone });
    }
    if (now.type === "family") {
      const f = now as Family;
      push("families", { id: f.id, partners: f.partners, children: f.children.map((c) => c.person), added, ...gone });
    }
    if (now.type === "person" || now.type === "family") {
      const before = new Set(((was as Person | Family | undefined)?.events ?? []).map((e) => e.id));
      for (const e of (now as Person | Family).events)
        if (!e.retracted && !before.has(e.id)) push("facts", { id: e.id, owner: now.id, kind: e.kind, ...(e.date ? { date: e.date } : {}), ...(e.place ? { place: e.place } : {}), ...(e.value ? { value: e.value } : {}), status: e.status, text: factText(e) });
    }
    if (now.type === "source") push("sources", { id: now.id, title: (now as Source).title, added, ...gone });
    if (now.type === "hypothesis") push("hypotheses", { id: now.id, title: (now as Hypothesis).question, state: (now as Hypothesis).state, added });
    if (now.type === "conflict") push("conflicts", { id: now.id, title: (now as Conflict).title, added });
    if (now.type === "place") push("places", { id: now.id, name: (now as Place).names?.[0]?.name ?? now.id, added });
    if (now.type === "task" && now.id !== task.id && added) push("tasks", { id: now.id, what: (now as Task).what, state: (now as Task).state });
  }
  const text = changeLines(tree, fp.ops.map((o) => o.op), "", tree.lang).map((l) => l.text);
  const last = [...fp.sessions].reverse().find((s) => s.summary);
  return {
    task: task.id,
    state: task.state,
    sessions: fp.sessions.map((s) => s.id),
    groups,
    text,
    ...(last?.summary ? { summary: last.summary } : {}),
    commits: fp.commits,
    ...(task.undone ? { undone: task.undone } : {}),
  };
}
