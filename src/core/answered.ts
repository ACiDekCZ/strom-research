// The person's answer to a waiting task that no session has taken up yet (spec 185): "answered, the agent takes it at its
// next session" — the Strom app's label in its queue, strom task show/list in the terminal. It holds while the task is
// open or put aside, its last answer of the person has words (never a check of a site: works, view, no) and no session
// on the task started at or after the answer. A session that took the task (claimTask, however short, ended or broken
// off) has it: the answer is worked, and from then on it is neither set right nor taken back (answer.taken).
//
// Set right (strom task answer --edit) and taken back (--undo) are the person's while it holds. Taking back sets the
// task waiting again as it waited when the answer came: kept on the answer itself (PersonAnswer.waited), never read from
// the history — an answer without it (an older strom's, a choice of the agent's browser) is only set right.

import type { AppClient, PersonAnswer, Session, Task } from "./model.ts";
import { clipText } from "./text.ts";
import { isTheHanded } from "./smalltree.ts";
import type { Tree } from "./tree.ts";

/** The most characters of the answer the queue's label carries (whole characters as people see them). */
export const ANSWERED_TEXT_MAX = 200;

/** The answer waiting for the agent, as the bridge and strom task show --json say it. */
export interface Answered {
  at: string;
  /** Its words, NFC, at most ANSWERED_TEXT_MAX characters, cut at a whole character with "…". */
  text: string;
  cut?: true;
  /** The Strom app (its bridge), or the research's own terminal, menu or a window of the system. */
  givenIn: "app" | "terminal";
  device?: AppClient;
  by: "person";
  /** It can be taken back (the wait before it is kept on it); false: only set right. */
  undo: boolean;
}

/** The latest session on each task: its ID and when it started. */
export type SessionStarts = Map<string, { id: string; started: string }>;

/** The latest session started on each task — worked out once for many tasks of one tree. */
export function sessionStarts(tree: Tree): SessionStarts {
  const out: SessionStarts = new Map();
  for (const s of tree.list<Session>("session")) {
    // the taking in of a result works on nothing (Session.from)
    if (!s.task || !s.started || s.from) continue;
    const had = out.get(s.task);
    if (!had || s.started > had.started) out.set(s.task, { id: s.id, started: s.started });
  }
  return out;
}

/** The person's last answer of the task when it has words (no answer of a check of a site). */
export function lastWords(t: Task): PersonAnswer | undefined {
  const a = t.answers?.at(-1);
  if (!a || a.by !== "person" || a.check || !(a.whole ?? a.answer)?.trim()) return undefined;
  return a;
}

/** The session that took the task at or after `at`, if any. */
export function takenSince(t: Task, at: string, starts: SessionStarts): { id: string; started: string } | undefined {
  const s = starts.get(t.id);
  return s && s.started >= at ? s : undefined;
}

/** The person's answer the task holds for the agent's next session: none once a session took it, or it waits, is done… */
export function answeredOf(tree: Tree, t: Task, starts?: SessionStarts): Answered | undefined {
  if (t.type !== "task" || t.retracted || (t.state !== "open" && t.state !== "parked")) return undefined;
  const a = lastWords(t);
  if (!a) return undefined;
  // it came with the task handed over: the sender's, never the word of the person here (spec 201)
  if (isTheHanded(tree, t) && t.answers!.length <= (tree.config.handover!.answers ?? 0)) return undefined;
  if (takenSince(t, a.at, starts ?? sessionStarts(tree))) return undefined;
  const { text, cut } = clipText((a.whole ?? a.answer ?? "").normalize("NFC"), ANSWERED_TEXT_MAX);
  return {
    at: a.at,
    text,
    ...(cut ? { cut: true as const } : {}),
    givenIn: a.givenIn === "app" ? "app" : "terminal",
    ...(a.device ? { device: a.device } : {}),
    by: "person",
    undo: !!a.waited,
  };
}

/**
 * The answer the task holds, its words whole (NFC, up to ANSWER_MAX: what the person wrote) — for setting it right
 * without losing what the queue's label leaves out (GET /tasks/<T…>/answer, 1219). `at` is the `expect` of an edit.
 */
export function answerWhole(tree: Tree, t: Task, starts?: SessionStarts): (Omit<Answered, "text" | "cut"> & { task: string; whole: string }) | undefined {
  const held = answeredOf(tree, t, starts);
  const a = held && lastWords(t);
  if (!held || !a) return undefined;
  const { text: _text, cut: _cut, ...rest } = held;
  return { task: t.id, ...rest, whole: (a.whole ?? a.answer ?? "").normalize("NFC") };
}

/** How long after its file from the Strom app woke a task the app's text is still taken as its answer (spec 185 V4). */
export const AFTER_FILE_MS = 10 * 60_000;

/**
 * A task its file from the Strom app woke a moment before, the app's text for it still to come (today's app sends the
 * file, then the text): open, its last file the app's within AFTER_FILE_MS, no answer since and no session on it since.
 */
export function fileAnswerable(tree: Tree, t: Task, nowMs: number, starts?: SessionStarts): boolean {
  if (t.type !== "task" || t.retracted || t.state !== "open") return false;
  const f = t.files?.at(-1);
  if (!f || f.by !== "app") return false;
  const ago = nowMs - Date.parse(f.at);
  if (!(ago >= -60_000 && ago <= AFTER_FILE_MS)) return false;
  if ((t.answers ?? []).some((a) => a.at >= f.at)) return false;
  return !takenSince(t, f.at, starts ?? sessionStarts(tree));
}
