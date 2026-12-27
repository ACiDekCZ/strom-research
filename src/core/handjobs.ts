// The file of a task handed over through the Strom app, as it is made (spec 201 U1; the bridge: GET handover/jobs/<job>).
// A strom of its own makes it (commands/handoverapp.ts), detached from the bridge: the app closed or the bridge ended
// stop nothing. What it is at is one signed file in .strom/handover/jobs, written by that strom alone after each image;
// the bridge reads it.
//
// Called off at any time before it is saved: beside the job lies a marker with one name — `open` while it can be called
// off. The bridge renames it to `cancelled`, the strom at work to `saving`; a rename succeeds for one of them, so a job
// called off never saves and one that saves is never said to be called off.
//
// Ended by force (the computer switched off, the process killed): settleJobs looks whether the hand-over is in the
// research. It is: the job is done. It is not: what it left of the file is taken away, the task is as it was.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { StromError } from "./errors.ts";
import { forget, forgetOld, handoverDir, readSigned, writeSigned, type Keyed } from "./handkept.ts";
import { removeRetrying } from "./json.ts";
import { processAlive } from "./lock.ts";
import type { Task } from "./model.ts";
import { TASK_PACK_LIMITS, TASK_PACK_MANIFEST, TASK_PACK_ZIP } from "./taskpack.ts";
import type { Tree } from "./tree.ts";
import { readEntry, readZip } from "./zip.ts";

export type HandJobState = "running" | "done" | "failed" | "cancelled";
export type HandJobPhase = "reading" | "scans" | "saving" | "written";

/** A job as its strom keeps it. */
export interface HandJob {
  id: string;
  kind: "hand";
  tasks: string[];
  state: HandJobState;
  phase: HandJobPhase;
  done?: number;
  total?: number;
  started: number;
  /** Written last: one long silent is dead, whoever has its process number now. */
  beat: number;
  ended?: number;
  pid: number;
  /** The number the hand-over gets, chosen before anything is written. */
  handover: string;
  whatOut: string;
  /** The app's `ask` and what it asked (core/handkept.ts): the same one again finds this job. */
  ask?: string;
  what?: string;
  /** Where the file goes, and the half of it beside. */
  out: string;
  part?: string;
  folder: string;
  place: "desktop" | "home";
  bytes?: number;
  code?: string;
  params?: Record<string, unknown>;
}

const JOB = "handover-job";
export const JOB_ID = /^ho-[0-9a-f]{16}$/;
/** How long an ended job is among those of /status. */
export const JOB_SHOWN_MS = 10 * 60_000;
/** An image is 100 MB at most: a strom that wrote nothing for so long is not at it any more. */
const SILENT_MS = 10 * 60_000;
const KEPT_MS = 24 * 3_600_000;

export const newJobId = (): string => `ho-${crypto.randomBytes(8).toString("hex")}`;

const jobsDir = (root: string): string => path.join(handoverDir(root), "jobs");
const jobFile = (root: string, id: string): string => path.join(jobsDir(root), `${id}.json`);
const marker = (root: string, id: string, name: "open" | "saving" | "cancelled"): string => path.join(jobsDir(root), `${id}.${name}`);

export function saveJob(tree: Keyed, j: HandJob, nowMs = Date.now()): HandJob {
  j.beat = nowMs;
  writeSigned(tree, JOB, jobFile(tree.root, j.id), j);
  return j;
}

/** Said to be possible to call off, before the job is seen. */
export function openJob(tree: Keyed, j: HandJob): void {
  forgetOld(jobsDir(tree.root), KEPT_MS);
  fs.mkdirSync(jobsDir(tree.root), { recursive: true });
  fs.writeFileSync(marker(tree.root, j.id, "open"), "");
  saveJob(tree, j);
}

/** The one step from `open`: false where it was made already, by whoever. */
function step(root: string, id: string, to: "saving" | "cancelled"): boolean {
  try {
    fs.renameSync(marker(root, id, "open"), marker(root, id, to));
    return true;
  } catch {
    return false;
  }
}
/** From here on it is not called off any more; false: it was. */
export const startSaving = (root: string, id: string): boolean => step(root, id, "saving");
export const calledOff = (root: string, id: string): boolean => fs.existsSync(marker(root, id, "cancelled"));

/** A job as it is now; one called off is so at once, its strom stops at the next image. */
export function readJob(tree: Keyed, id: string): HandJob | undefined {
  if (!JOB_ID.test(id)) return undefined;
  const j = readSigned<HandJob>(tree, JOB, jobFile(tree.root, id));
  if (j?.id !== id) return undefined;
  return j.state === "running" && calledOff(tree.root, id) ? { ...j, state: "cancelled", ended: j.ended ?? j.beat } : j;
}

export function listJobs(tree: Keyed): HandJob[] {
  let names: string[];
  try {
    names = fs.readdirSync(jobsDir(tree.root)).filter((n) => n.endsWith(".json"));
  } catch {
    return [];
  }
  return names.flatMap((n) => readJob(tree, n.slice(0, -5)) ?? []).sort((a, b) => a.started - b.started || (a.id < b.id ? -1 : 1));
}

/** Whether there is a job at all (nothing of the tree is opened for it). */
export function anyJobs(root: string): boolean {
  try {
    return fs.readdirSync(jobsDir(root)).some((n) => n.endsWith(".json"));
  } catch {
    return false;
  }
}

export const jobRuns = (j: HandJob, nowMs = Date.now()): boolean => j.state === "running" && processAlive(j.pid) && nowMs - j.beat < SILENT_MS;

/** Call a job off: `late` once it saves, its state where it ended before. */
export function cancelJob(tree: Keyed, id: string): { job: HandJob; late?: true } | undefined {
  const j = readJob(tree, id);
  if (!j) return undefined;
  if (j.state === "cancelled") return { job: j };
  if (j.state !== "running") return { job: j, late: true };
  if (step(tree.root, id, "cancelled") || calledOff(tree.root, id)) return { job: readJob(tree, id) ?? { ...j, state: "cancelled" } };
  return { job: j, late: true };
}

/** A job as the app reads it. */
export function jobSaid(j: HandJob): Record<string, unknown> {
  const counted = j.phase !== "reading" && j.total !== undefined;
  return {
    id: j.id, kind: j.kind, tasks: j.tasks, state: j.state, phase: j.phase,
    ...(counted ? { done: j.done ?? 0, total: j.total } : {}),
    ...(j.state === "running" && j.phase === "saving" ? { cancel: false } : {}),
    ...(j.state === "done"
      ? {
          file: { name: path.basename(j.out), bytes: j.bytes ?? 0, folder: j.folder, place: j.place, here: !!fs.statSync(j.out, { throwIfNoEntry: false })?.isFile() },
          handover: j.handover, whatOut: j.whatOut,
        }
      : {}),
    ...(j.state === "failed" ? { code: j.code ?? "handover.interrupted", ...(j.params ? { params: j.params } : {}) } : {}),
  };
}

/** Those /status says: at work, and ended less than ten minutes ago. */
export const jobsShown = (tree: Keyed, nowMs = Date.now()): Record<string, unknown>[] =>
  listJobs(tree).filter((j) => j.state === "running" || nowMs - (j.ended ?? j.beat) < JOB_SHOWN_MS).map(jobSaid);

const PART = /^\.[0-9a-f]{12}\.strom-part$/;

/** What a job left of its file: the half beside it, by the name only strom gives one. */
export function clearPart(j: HandJob): void {
  if (j.part && PART.test(path.basename(j.part)) && path.dirname(j.part) === path.dirname(j.out)) forget(j.part);
}

/** Whether a file is the package of that hand-over: nothing else is ever taken away. */
function isOf(file: string, handover: string): boolean {
  try {
    const said = readZip(file, TASK_PACK_ZIP).find((e) => e.name === TASK_PACK_MANIFEST);
    return !!said && said.size <= TASK_PACK_LIMITS.manifest && (JSON.parse(readEntry(file, said).toString("utf8")) as { handover?: { id?: unknown } }).handover?.id === handover;
  } catch {
    return false;
  }
}

/** The jobs whose strom ended before them: done where the hand-over is in the research, else failed and nothing of them left. */
export function settleJobs(tree: Tree, note: (text: string) => void = () => {}, nowMs = Date.now()): void {
  for (const j of listJobs(tree)) {
    const at = readSigned<HandJob>(tree, JOB, jobFile(tree.root, j.id));
    if (!at || at.state !== "running" || jobRuns(at, nowMs)) continue;
    // under the lock: a write cut off is put back before the task is looked at
    tree.withTreeLock(() => {
      const kept = at.tasks.some((id) => tree.get<Task>(id)?.handovers?.some((h) => h.id === at.handover));
      if (kept) {
        const bytes = fs.statSync(at.out, { throwIfNoEntry: false })?.size;
        saveJob(tree, { ...at, state: "done", phase: "written", ended: nowMs, ...(bytes !== undefined ? { bytes } : {}) }, nowMs);
        return note(`${at.id}: its strom ended as it was done; ${at.tasks.join(", ")} is handed over`);
      }
      clearPart(at);
      if (isOf(at.out, at.handover)) {
        try {
          removeRetrying(at.out);
        } catch {
          return; // held by another program: taken away next time
        }
      }
      const off = calledOff(tree.root, at.id);
      saveJob(tree, { ...at, state: off ? "cancelled" : "failed", ended: nowMs, ...(off ? {} : { code: "handover.interrupted" }) }, nowMs);
      note(`${at.id}: its strom ended before it was done (${at.phase}): nothing is left of the file, ${at.tasks.join(", ")} is not handed over`);
    });
  }
}

/** The error a job called off ends with. */
export class CalledOff extends StromError {
  constructor() {
    super("called off", { code: "handover.cancelled" });
  }
}
