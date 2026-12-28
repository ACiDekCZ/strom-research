// An archive: a research nobody researches. The user enters the data in the
// Strom app; the research keeps them (each sync a commit — the history of the
// tree), their sources and a backup (strom pack). No agent works on it: its
// tasks are put aside as they come, a conversation or a run is refused, and
// what the app sends is written as it is (the user's word wins, what the app no
// longer has is withdrawn with the reason). Switched by the person alone
// (strom mode), there and back: nothing is deleted, the tasks put aside come
// back to the queue.
//
// A research whose agent is not on this computer waits for it, acting as an archive meanwhile: core/state.ts.

import type { Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { phrase } from "./phrases.ts";
import { writableUnasked } from "./integrity.ts";
import { isHanded } from "./handover.ts";

export type Mode = "archive" | "research";

export const MODES = ["research", "archive"] as const;

export function modeOf(tree: { config: { mode?: string } }): Mode {
  return tree.config.mode === "archive" ? "archive" : "research";
}

export function isArchive(tree: { config: { mode?: string } }): boolean {
  return modeOf(tree) === "archive";
}

/** The sample research (strom demo, its strom.json demo: true): an agent may work on it, nothing offers one. */
export function isDemo(config: { demo?: unknown } | undefined): boolean {
  return config?.demo === true;
}

/** A task coming into an archive waits put aside (records.create): no agent takes it. */
export function heldInArchive(tree: Tree, task: Record<string, unknown>): Record<string, unknown> {
  if (!isArchive(tree) || task.state !== "open") return task;
  return { ...task, state: "parked", heldBy: "archive", parkedReason: phrase(tree.lang, "archive.held") };
}

/**
 * The research becomes an archive or a research again: its config, and its tasks — open (and begun, nobody at them)
 * ones put aside; back, those an archive put aside in the queue again. The caller holds the lock and commits.
 */
export function switchMode(tree: Tree, to: Mode): { tasks: string[] } {
  tree.updateConfig(
    (c) => {
      if (to === "archive") c.mode = "archive";
      else delete c.mode;
    },
    { op: "config.set", summary: to === "archive" ? "the research is an archive" : "the research works with an agent again" },
  );
  if (to === "archive") return { tasks: holdForArchive(tree) };
  return { tasks: wakeHeld(tree, "work with an agent again", "research switched on") };
}

/**
 * The tasks put aside where nobody researched (an archive, a research waiting for its agent) back to what they were:
 * in the queue, or waiting for the user. Each logged with the reason; the caller holds the lock and commits.
 */
export function wakeHeld(tree: Tree, why: string, reason: string): string[] {
  const touched: string[] = [];
  for (const t of tree.list<Task>("task")) {
    if (t.state === "parked" && t.heldBy === "archive") {
      const { heldBy: _h, parkedReason: _r, heldFrom, ...rest } = t;
      const back = heldFrom ?? "open";
      tree.put({ ...rest, state: back, updated: new Date().toISOString() } as Task, {
        op: "task.wake",
        targets: [t.id],
        summary: back === "waiting" ? `${t.id} waits for the user again: ${why}` : `${t.id} back in the queue: ${why}`,
        reason,
      });
      touched.push(t.id);
    }
  }
  return touched;
}

/**
 * A task an archive puts aside: open, begun or waiting — never one handed over (core/handover.ts): it stays with whom it went to.
 */
const loose = (t: Task) => t.state === "open" || t.state === "doing" || (t.state === "waiting" && !isHanded(t));

/**
 * An archive's tasks put aside — open, begun (nobody at them) and those that wait for the user (an archive asks the
 * person nothing; found 2026-10-03: "4 wait for you" in an archive, its waiting tasks never put aside before rc.17).
 * Each logged with the reason; back to what it was when research is switched on. The caller holds the lock.
 */
export function holdForArchive(tree: Tree): string[] {
  const touched: string[] = [];
  for (const t of tree.list<Task>("task")) {
    if (!loose(t)) continue;
    const held: Task = {
      ...t,
      state: "parked",
      heldBy: "archive",
      ...(t.state === "waiting" ? { heldFrom: "waiting" as const } : {}),
      parkedReason: phrase(tree.lang, "archive.held"),
      updated: new Date().toISOString(),
    };
    tree.put(held, { op: "task.park", targets: [t.id], summary: `${t.id} put aside: the research is an archive`, reason: "the research is an archive" });
    touched.push(t.id);
  }
  return touched;
}

/**
 * An archive with tasks not put aside (switched by an older strom, or written to since): they are, committed. Not while
 * strom may not write it unasked (another computer's seal waiting for the person's adoption, data changed outside
 * strom): next time; a failure on the way leaves nothing written.
 */
export function settleArchive(tree: Tree): string[] {
  if (!isArchive(tree) || tree.dryRun) return [];
  if (!tree.list<Task>("task").some(loose)) return [];
  if (!tree.key) return [];
  let held: string[] = [];
  tree.atomically(() => {
    if (!writableUnasked(tree)) return;
    held = holdForArchive(tree);
    if (held.length) tree.commit(`Tasks put aside: the research is an archive (${held.join(", ")})`);
  });
  return held;
}
