// The small research of a task another strom handed over (spec 201 U3), here where the task is worked on. Two rules
// hold in it, both said here and nowhere else:
// 1. strom raises no work of its own in it: no frontier, stories, history, houses, places, verification. It is a cut of
//    another research — what lies outside the cut would look unknown, and would be looked for a second time.
// 2. The queue is the task handed over — or all of them, one file may bring several — and what came of it here (inHandedWork). Anything else is worked on only when
//    named (strom run --task T…).
//
// Light on purpose: the settings of the tree and the task alone.

import { HYPOTHESIS_BAPTISM_ORIGIN, INSTRUCTION_ORIGIN, LIST_ORIGIN, REVIEW_RUN_ORIGIN, type Task, type TreeConfig } from "./model.ts";
import { UsageError } from "./errors.ts";

type OfTree = { config: Pick<TreeConfig, "handover"> };

/** Whether the tree is the small research of a task handed over. */
export function isSmall(tree: OfTree): boolean {
  return !!tree.config.handover;
}

/** What the person or an agent here made by their own word: their session's, an instruction, a list, a run over tasks, a hypothesis decided. */
const MADE_HERE = [INSTRUCTION_ORIGIN, REVIEW_RUN_ORIGIN, HYPOTHESIS_BAPTISM_ORIGIN, LIST_ORIGIN];
const byHand = ({ origin = "" }: Task): boolean => /^(?:user|agent|N\d+)$/u.test(origin) || MADE_HERE.some((o) => origin.startsWith(o));

/** The tasks the small research is there for, the first of the file first; none: no such research. */
export function handedIds(tree: OfTree): string[] {
  const h = tree.config.handover;
  return h ? (h.tasks?.map((t) => t.id) ?? [h.task]) : [];
}

/** How they are called in a line: the number of the first, and how many more there are. */
export const handedName = (h: Pick<NonNullable<TreeConfig["handover"]>, "task" | "tasks">): string => `${h.task}${h.tasks ? ` +${h.tasks.length - 1}` : ""}`;

/** A task the small research is there for: its work whichever line is asked for. */
export function isTheHanded(tree: OfTree, t: Pick<Task, "id">): boolean {
  return handedIds(tree).includes(t.id);
}

/** How many answers came with the task, its first ones: whoever handed it over got them, not the person here. */
export function answersCame(tree: OfTree, id: string): number {
  const h = tree.config.handover;
  return (h?.tasks ? h.tasks.find((t) => t.id === id)?.answers : h?.task === id ? h.answers : 0) ?? 0;
}

/** What asks for work over the whole tree is refused in the small research: `strom review`, `strom frontier --apply`. */
export function refuseInSmall(tree: OfTree, command: string): void {
  const h = tree.config.handover;
  if (h)
    throw new UsageError(`${command}: this is the small research of a task handed over (${handedName(h)}), a cut of another research — the work over the whole tree is done there`, {
      hint: "what is to be looked into here as well: strom task add …",
      code: "taskpack.small",
      params: { task: handedName(h) },
    });
}

/**
 * Whether a task is work of the small research: the one handed over, one made here by the person or in a session, one
 * the person asked for by name or put first (strom task order next). A tree that is no small research: every task.
 */
export function inHandedWork(tree: OfTree, t: Task): boolean {
  const h = tree.config.handover;
  return !h || isTheHanded(tree, t) || !!t.asked || t.queueAt?.do === "next" || byHand(t);
}
