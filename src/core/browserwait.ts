// Tasks that wait for the agent's browser (strom task wait --browser; Task.awaitsBrowser): none connected — put aside and
// tried again by themselves (core/putaside.ts), the person's only once every try is gone; back at once when the agent's
// browser opens a page in the research (the browser's hook after a navigate went through), or the person returns them
// from What waits; several connected, none of this computer — the person's choice of one,
// their answer (strom task wake --answer, What waits, the Strom app) kept for this computer as browser.name, and every
// task of the research that waited for the choice back with it. The agent never picks one of them itself.
//
// Any script, any accent: the names compared through foldText.

import type { Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { now, newerTree, Tree } from "./tree.ts";
import { isArchive } from "./mode.ts";
import { foldText } from "./text.ts";
import { bare } from "./putoff.ts";
import { phrase } from "./phrases.ts";

/** A task that waits for the agent's browser to be connected (no names), or for the person's choice of one (names). */
export const waitsForBrowser = (t: Task, choice?: boolean): boolean =>
  t.state === "waiting" && !!t.awaitsBrowser && (choice === undefined || !!t.awaitsBrowser.names?.length === choice);

/** A task that found no browser connected: put aside until the next try, or waiting for the person to connect one. */
const withoutBrowser = (t: Task): boolean => waitsForBrowser(t, false) || (t.state === "parked" && t.putOff?.why === "browser" && !t.awaitsPermission);

/** One back in the queue that still counts the tries for a browser. */
const countsTries = (t: Task): boolean => (t.state === "open" || t.state === "doing") && t.putOff?.why === "browser";

/** The names of the browsers as a person reads them in the question: "A / B". */
export const browserNames = (names: readonly string[]): string => names.join(" / ");

/** What a task waiting for the agent's browser says, in the research language (impersonal). */
export function browserWaitSaid(lang: string, names?: readonly string[]): string {
  return names?.length ? phrase(lang, "browser.which", { names: browserNames(names) }) : phrase(lang, "browser.none");
}

/**
 * The browser the person's answer names, of those the task asked about: the same name (folded), else the one name the
 * answer holds whole or that holds it (a part of it written) — undefined when none or more than one.
 */
export function chosenBrowser(names: readonly string[], answer: string): string | undefined {
  const a = foldText(answer).trim();
  if (!a) return undefined;
  const same = names.filter((n) => foldText(n).trim() === a);
  if (same.length === 1) return same[0];
  const within = names.filter((n) => {
    const f = foldText(n).trim();
    return !!f && (a.includes(f) || f.includes(a));
  });
  return within.length === 1 ? within[0] : undefined;
}

/**
 * The agent's browser opened a page in this research: the tasks that waited for one to be connected come back to the
 * queue, under the tree's lock, committed. Nothing in an archive, a tree a newer strom wrote, one strom cannot open now.
 */
export function wakeBrowserWaits(root: string, env: Env, actor?: string): string[] {
  try {
    if (newerTree(root, env)) return [];
    const tree = Tree.open(root, env);
    if (isArchive(tree) || tree.dryRun) return [];
    // as the page's session (or "agent"): never the person's
    if (actor) tree.actor = actor;
    if (!tree.list<Task>("task").some((t) => withoutBrowser(t) || countsTries(t))) return [];
    return tree.withTreeLock(() => {
      const ids = tree.list<Task>("task").filter(withoutBrowser).map((t) => t.id);
      // the browser is there: one missing another day is counted anew
      for (const t of tree.list<Task>("task").filter(countsTries)) {
        const { putOff: _p, ...rest } = t;
        tree.put({ ...rest, updated: now() } as Task, { op: "task.edit", targets: [t.id], summary: `${t.id}: the agent's browser is connected, no try of it counted any more` });
      }
      if (!ids.length) return [];
      for (const id of ids) {
        const t = tree.get<Task>(id)!;
        tree.put({ ...bare(t), state: "open", updated: now() } as Task, { op: "task.wake", targets: [id], summary: `${id} wake: the agent's browser is connected` });
      }
      tree.commit(`Tasks back in the queue: the agent's browser is connected (${ids.join(", ")})`);
      return ids;
    });
  } catch {
    // a tree busy or broken now: they come back with the next page, or the person returns them
    return [];
  }
}
