// Sessions of strom run that recorded nothing for their task, and what a task parked over them is: two in a row park it
// for the person to look at. Never a task whose images its agent's browser did not save: that one goes by the times of
// core/saveagain.ts alone, whatever order its sessions came in — one that ended with an image not saved is no idle one,
// now or later. Here is what says so of a task and of its sessions, an older strom's too (the notes it left).

import fs from "node:fs";
import type { Media, RecordSet, Session, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { opsLogsOf } from "./opslog.ts";
import { activeFetches } from "./fetching.ts";
import { browserNext } from "./browsernext.ts";
import { allSaves } from "./browser.ts";
import { consentOver } from "./signedsave.ts";
import { registeredImages } from "./inboxwait.ts";
import { parseImageList } from "./media.ts";
import { keptPages } from "./imageat.ts";
import { runs } from "../cli/format.ts";

/** Sessions in a row that worked on a task without writing anything to the research before it is parked. */
export const MAX_IDLE_SESSIONS = 2;

/** Why strom run parked a task over its idle sessions. */
export const idleParkReason = (n: number, task: string): string => `${n} sessions in a row recorded nothing for it — needs a look (strom task show ${task})`;

/** Whether a task lies put aside over its idle sessions alone, with no time it comes back at. */
export function parkedIdle(t: Task): boolean {
  return t.state === "parked" && !t.parkedUntil && !t.parkedFor && !t.awaitsPermission && /^\d+ sessions in a row recorded nothing for it — needs a look \(strom task show T\d+\)$/u.test(t.parkedReason ?? "");
}

/** How many research writes a session made (bookkeeping of sessions and tasks does not count). */
export function sessionWrites(tree: Tree, sessionId: string): number {
  let n = 0;
  for (const line of opsLogsOf(tree.dataDir, sessionId).flatMap((file) => fs.readFileSync(file, "utf8").split("\n"))) {
    const op = /"op":"([^"]+)"/.exec(line)?.[1];
    if (op && !op.startsWith("session.") && !op.startsWith("task.")) n++;
  }
  return n;
}

/** Sessions ended from outside: not the agent's failure to make progress. */
const BY_USER = "stopped by the user";
const RUN_GONE = "the run stopped before the session ended (interrupted, or the computer went down)";

/** Ended from outside (the user, the run gone); the English summaries are of older sessions. */
export const endedOutside = (x: Session): boolean => x.endedBy === "user" || x.endedBy === "run" || x.endedBy === "chat" || x.summary === BY_USER || x.summary === RUN_GONE;

/** The ended sessions of a task, newest first. */
export function endedSessions(tree: Tree, taskId: string): Session[] {
  return tree
    .list<Session>("session")
    .filter((x) => x.task === taskId && x.state !== "open")
    .sort((a, b) => (b.ended ?? b.updated).localeCompare(a.ended ?? a.updated));
}

/** What closeSession (core/session.ts) says at the task of images the session's browser did not save. */
export const unsavedSaid = (images: string, recordset: string): string => `image ${images} of ${recordset} still to be saved through the browser (strom media save) — nothing came`;
const UNSAVED = /^(?:interrupted|closed) in (N\d+): image (.+?) of (B\d+) still to be saved through the browser \(strom media save\) — nothing came/u;

interface UnsavedNote {
  session: string;
  images: string;
  recordset: string;
  at: string;
}

const unsavedNotes = (t: Task | undefined): UnsavedNote[] =>
  (t?.notes ?? []).flatMap((n) => {
    const m = UNSAVED.exec(n.text);
    return m ? [{ session: m[1]!, images: m[2]!, recordset: m[3]!, at: n.at }] : [];
  });

/** The last sessions on a task that ended without a single research write, newest first. */
export function idleSessions(tree: Tree, taskId: string): number {
  // the sessions whose fetch in the background is at work: their images come — nothing recorded yet is no failure (1207)
  const fetching = new Set(activeFetches(tree.root).filter((f) => f.background && f.session).map((f) => f.session!));
  const handed = Object.values(browserNext(tree.root, taskId)?.hosts ?? {}).map((h) => h.by);
  const unsaved = new Set(unsavedNotes(tree.get<Task>(taskId)).map((x) => x.session));
  let n = 0;
  for (const x of endedSessions(tree, taskId)) {
    if (sessionWrites(tree, x.id) > 0) break;
    // ended from outside is no failure of the agent
    if (endedOutside(x)) continue;
    // strom itself kept from the agent (its permissions, its sandbox): the run's stop says it, the task waits as it was
    if ((x.metrics?.stromDenied ?? 0) > 0) continue;
    // cut off by the plan's limit: no failure of the agent (a run under a gate waits for it, K036)
    if (x.metrics?.limit) continue;
    // it started a fetch in the background that is at work: its images still come (an archive's limit, 1207)
    if (fetching.has(x.id)) continue;
    // it had no browser and handed the task over to one that has it (core/browsernext.ts)
    if (handed.includes(x.id)) continue;
    // its browser did not save the images it was given: tried again by their own times (core/saveagain.ts)
    if (x.unsaved || unsaved.has(x.id)) continue;
    n++;
  }
  return n;
}

/** Images of a task its agent's browser was to save and did not, still to come: which, the tries so far, since when. */
export type Unsaved = Omit<NonNullable<Task["postponed"]>, "until">;

/**
 * Whether images of a task not at work are still to be saved through its agent's browser, by what strom recorded: the
 * tries kept on it, the note a session left (none of its sessions recorded anything since), a save given and never
 * taken. Nothing recorded: undefined, never guessed.
 */
export function stillUnsaved(tree: Tree, t: Task): Unsaved | undefined {
  if (t.postponed) {
    const { until: _u, ...rest } = t.postponed;
    const want = parseImageList(rest.images) ?? [];
    // (registered since it was put aside: here already)
    const came = tree.list<Media>("media").filter((m) => m.recordset === rest.recordset && m.image !== undefined && want.includes(m.image) && m.created >= rest.since);
    return want.length && want.every((n) => came.some((m) => m.image === n)) ? undefined : rest;
  }
  const left = (recordset: string, ns: number[]): string | undefined => {
    if (!tree.get<RecordSet>(recordset)) return undefined;
    const have = registeredImages(tree, recordset);
    const missing = [...new Set(ns)].filter((n) => !have.has(n)).sort((a, b) => a - b);
    return missing.length ? runs(missing) : undefined;
  };
  // (their pages as the saves of them say, where they are still kept)
  const pages = (recordset: string, images: string): { at?: string[] } => {
    const at = keptPages(parseImageList(images) ?? [], allSaves(tree.root).filter((r) => r.task === t.id && r.recordset === recordset).sort((a, b) => b.at - a.at));
    return at ? { at } : {};
  };
  const note = unsavedNotes(t).at(-1);
  if (note) {
    const images = left(note.recordset, parseImageList(note.images) ?? []);
    const sessions = endedSessions(tree, t.id);
    const at = sessions.findIndex((x) => x.id === note.session);
    if (images && at >= 0 && !sessions.slice(0, at).some((x) => sessionWrites(tree, x.id) > 0)) return { since: note.at, tries: 0, recordset: note.recordset, images, why: "stopped", ...pages(note.recordset, images) };
  }
  const saves = allSaves(tree.root).filter((r) => r.task === t.id && r.taken === undefined && !consentOver(tree, r));
  const last = saves.reduce<(typeof saves)[number] | undefined>((a, b) => (a && a.at >= b.at ? a : b), undefined);
  const images = last && left(last.recordset, saves.filter((r) => r.recordset === last.recordset).map((r) => r.n));
  return last && images ? { since: new Date(last.at).toISOString(), tries: 0, recordset: last.recordset, images, why: "stopped", ...pages(last.recordset, images) } : undefined;
}
