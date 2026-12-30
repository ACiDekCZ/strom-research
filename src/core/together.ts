// More questions in one reading (spec 212 P2, read.together): before a book is read, the other tasks waiting for the
// same book and years are shown, their questions asked in the same reading, and each task gets a search of its own.
// Off by default; only the person turns it on. What an agent gives (a task, the wording of its question) is checked
// against what strom itself offers here, never taken as it is.

import type { Settings } from "./config.ts";
import type { Tree } from "./tree.ts";
import { aliasNow } from "../agents/models.ts";
import { loadAliases, modelId } from "./modelkey.ts";
import { firstReader } from "./secondreader.ts";
import { actsAsArchive } from "./state.ts";

/** The most questions of other tasks one reading takes (the Strom app says it in words: at most four). */
export const TOGETHER_MAX = 4;

/** Where the documentation says all of it. */
export const TOGETHER_DOC = "R8.3.8";

/** The reader it was tried with (spec 212, trial 3): nothing is known of another one. */
export const TOGETHER_TRIED = { agent: "claude", model: "claude-opus-5-6", effort: "medium" } as const;

/** Whether this research's reader (its agent, the model it runs on now, its effort) is the one it was tried with. */
export function togetherTried(tree: Tree, settings: Settings): boolean {
  const r = firstReader(tree, settings);
  if (r.agent !== TOGETHER_TRIED.agent || r.effort !== TOGETHER_TRIED.effort) return false;
  return modelId(r.agent, aliasNow(r.agent, r.model || undefined, loadAliases(tree.root)) ?? r.model) === TOGETHER_TRIED.model;
}

/** What /status says of it: on here, the most questions, tried with this reader. None where nobody researches. */
export function togetherStatus(tree: Tree, settings: Settings): { on: boolean; max: number; tried: boolean } | undefined {
  if (actsAsArchive(tree)) return undefined;
  return { on: settings.readTogether(tree.config), max: TOGETHER_MAX, tried: togetherTried(tree, settings) };
}
