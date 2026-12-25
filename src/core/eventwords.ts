// From strom 1.47.0 the file for the Strom app has the words of an event with a name, and of a military service, in the
// event's note (gedcom/export.ts). An older strom leaves them out, and a send says nothing of the strom its file came
// from: a file without them reads as the person having deleted each. So they are taken off only with a proof that the
// app had them: the state its file names (_STROM_HEAD) is one no older strom could have given.
//
// The proof is kept beside the research (.strom/event-words.json): the commit up to which an older strom may have given
// the app its file — a later state came from this one alone. It holds as long as no other bridge ran meanwhile: each
// writes its start into .strom/live-last.json, one of an older strom without a word here. Then (and at the first start
// after an older version) it begins again at HEAD, with one commit that moves the app on from the states before. No
// proof: the words stay.

import fs from "node:fs";
import path from "node:path";
import * as git from "./git.ts";
import { freshConfig, quiet } from "./hypolinks.ts";
import { writableUnasked } from "./integrity.ts";
import { writeJson } from "./json.ts";
import type { Family, Person } from "./model.ts";
import { compareVersions } from "./semver.ts";
import { foldText } from "./text.ts";
import type { Tree } from "./tree.ts";

/** The first strom that keeps the proof; one before it gave the app no such words, or said nothing of it. */
export const EVENT_WORDS_SINCE = "1.47.0-beta.4";
/** strom.json `settled`: "event-words-<n>", one more each time the proof begins again (what the commit writes). */
const MARK = /^event-words-(\d+)$/u;

interface Given {
  /** An older strom may have given the app any state up to this commit; none: a research made by this strom (Tree.create). */
  after?: string;
  /** The start of the last bridge known here (live-last.json); null: none ran yet. */
  bridge: string | null;
}

const fileOf = (root: string) => path.join(root, ".strom", "event-words.json");

function readNote<T>(root: string, name: string): T | undefined {
  try {
    const v = JSON.parse(fs.readFileSync(path.join(root, ".strom", name), "utf8")) as unknown;
    return v && typeof v === "object" ? (v as T) : undefined;
  } catch {
    return undefined;
  }
}

const lastBridge = (root: string): string | null => readNote<{ started?: string }>(root, "live-last.json")?.started ?? null;

/** What is kept, while no bridge ran that did not say so here. */
function kept(root: string): Given | undefined {
  const g = readNote<Given>(root, "event-words.json");
  return g && g.bridge === lastBridge(root) ? g : undefined;
}

/** A bridge at work now that the proof knows nothing of (an older strom's, before it is renewed): it still gives files. */
function unknownBridge(root: string): boolean {
  const pid = readNote<{ pid?: number }>(root, "live.json")?.pid;
  if (!pid || pid === process.pid || kept(root)) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

/**
 * A bridge of this strom starts (just before live-last.json says so): the proof goes on, or begins again at HEAD — true
 * then (taken over from an older strom's still at work: settleEventWords did nothing before).
 */
export function eventWordsBridge(root: string, started: string): boolean {
  const before = kept(root);
  const after = before ? before.after : git.headCommit(root);
  // (no commit yet, git not read: nothing proven)
  if (!before && !after) fs.rmSync(fileOf(root), { force: true });
  else writeJson(fileOf(root), { ...(after ? { after } : {}), bridge: started } satisfies Given);
  return !before && !!after;
}

/** The note of the last bridge is about to go (strom live stop --forget): what is proven stays. */
export function eventWordsNoBridge(root: string): void {
  const g = kept(root);
  if (g) writeJson(fileOf(root), { ...g, bridge: null } satisfies Given);
}

const follows = (root: string, before: string, commit: string): boolean => git.runGit(root, ["merge-base", "--is-ancestor", before, commit]).status === 0;

/** Whether the app's file of this state (_STROM_HEAD) had those words: only a strom that gives them can have given it. */
export function eventWordsGiven(root: string, head: string | undefined): boolean {
  const g = head && /^[0-9a-f]{7,64}$/iu.test(head) ? kept(root) : undefined;
  if (!g) return false;
  if (!g.after) return true;
  return !g.after.startsWith(head!.toLowerCase()) && follows(root, g.after, head!);
}

/** Whether the file for the app has an event's words in its note now. */
function anyWords(tree: Tree): boolean {
  const has = (r: Person | Family) => !r.retracted && r.events.some((e) => !e.retracted && !!e.value && (e.kind === "MILI" || (e.kind === "EVEN" && !!e.label && foldText(e.label) !== foldText(e.value))));
  return tree.list<Person>("person").some(has) || tree.list<Family>("family").some(has);
}

/**
 * At a start of this strom, a bridge's too: the proof begun where there is none, or again after an older strom (`from`:
 * the version that ran here before) — and HEAD moved on by one commit where the research has such words, so the app
 * loads them. The commit is skipped as settleNameStatus is; any later one does as well.
 */
export function settleEventWords(tree: Tree, opts: { from?: string } = {}): boolean {
  if (tree.dryRun || unknownBridge(tree.root)) return false;
  const now = git.headCommit(tree.root);
  if (!now) return false;
  let g = kept(tree.root);
  const again = !!opts.from && compareVersions(opts.from, EVENT_WORDS_SINCE) < 0;
  // (…or where its commit is no more in the history)
  if (!g || (g.after !== now && (again || (!!g.after && !follows(tree.root, g.after, now))))) {
    g = { after: now, bridge: lastBridge(tree.root) };
    writeJson(fileOf(tree.root), g);
  }
  if (g.after !== now || !anyWords(tree) || !quiet(tree)) return false;
  let done = false;
  tree.atomically(() => {
    if (!freshConfig(tree) || git.headCommit(tree.root) !== now || !writableUnasked(tree)) return;
    const last = Math.max(0, ...(tree.config.settled ?? []).map((s) => Number(MARK.exec(s)?.[1] ?? 0)));
    tree.updateConfig((c) => void (c.settled = [...(c.settled ?? []).filter((s) => !MARK.test(s)), `event-words-${last + 1}`]), { op: "tree.settle", summary: "the words of an event with a name go to the Strom app in the event's note" });
    tree.commit("The words of an event with a name: in the event's note for the Strom app from now on");
    done = true;
  });
  return done;
}
