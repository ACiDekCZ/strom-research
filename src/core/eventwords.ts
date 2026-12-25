// From strom 1.47.0 the file for the Strom app has the words of an event with a name, and of a military service, in the
// event's note (gedcom/export.ts). A send says nothing of the strom its file came from, so the research says it itself:
// a mark in its settings, read at the commit the app was given (core/sync.ts wordsGivenAt) — a new research has it from
// the start, an older one once. Without it a file with no such words would read as the person having deleted each.

import { freshConfig, quiet } from "./hypolinks.ts";
import { writableUnasked } from "./integrity.ts";
import type { Tree } from "./tree.ts";

/** strom.json `settled`: from this commit on the file for the app has those words. */
export const EVENT_WORDS_SETTLED = "event-words-1";

/** Once per research, at the first start of this strom and at a bridge's start: the mark alone, in one commit. Skipped as settleNameStatus is. */
export function settleEventWords(tree: Tree): boolean {
  const settled = () => !!tree.config.settled?.includes(EVENT_WORDS_SETTLED);
  if (tree.dryRun || settled() || !quiet(tree)) return false;
  let done = false;
  tree.atomically(() => {
    if (!freshConfig(tree) || settled() || !writableUnasked(tree)) return;
    tree.updateConfig((c) => void (c.settled = [...new Set([...(c.settled ?? []), EVENT_WORDS_SETTLED])]), { op: "tree.settle", summary: "the words of an event with a name go to the Strom app in the event's note" });
    tree.commit("The words of an event with a name: in the event's note for the Strom app from now on");
    done = true;
  });
  return done;
}
