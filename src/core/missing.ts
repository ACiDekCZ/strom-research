// strom sync missing: many people a send of the Strom app lacks at once (spec neuplny-soubor). A file of a copy that is
// not whole looks like a deletion of all of them: they are one question — kept with the send (SyncInput.sync.missing),
// one item of What waits (W-N-I…) — and nothing goes before the person says. They keep all of them (each decided as a
// question of its own would be, so the next send of that window asks nothing), or go through them one by one (a question
// each). There is no "take all away". The answer can be taken back while none of it was decided since.

import type { Conflict, Person } from "./model.ts";
import { claimOf } from "./conflicts.ts";
import { UsageError } from "./errors.ts";
import { displayName, claimText, lifespan } from "./people.ts";
import { update } from "./records.ts";
import { now, type Tree } from "./tree.ts";
import { askRemoval, missingHere, missingOpen, missingWaiting, type Applied, type MissingWaiting, type SyncInput } from "./sync.ts";
import { ui } from "../cli/ui.ts";

/** Listed at most in the app's preview (`more`: how many are not). */
export const MISSING_LISTED = 500;

export interface MissingItem {
  id: string;
  name: string;
  /** A record gives them. */
  backed?: true;
}

const none = (input?: string) => new UsageError(input ? `${input} asks about no people missing from the Strom app's file` : "no question of people missing from the Strom app's file waits", { hint: "strom sync missing", code: "sync.missing.none" });

/** The question that waits — of this send, when named: another's is none of it. */
export function missingAsked(tree: Tree, input?: string): MissingWaiting | undefined {
  const w = missingWaiting(tree);
  return w && (!input || w.input === input) ? w : undefined;
}

/** Whom it asks about, as a person reads them. */
export function missingItems(tree: Tree, w: MissingWaiting, most = Infinity): MissingItem[] {
  return w.people.slice(0, most).map((x) => {
    const p = tree.get<Person>(x.id)!;
    return { id: x.id, name: `${displayName(p)}${lifespan(p) ? ` (${lifespan(p)})` : ""}`, ...(x.by === "record" ? { backed: true as const } : {}) };
  });
}

/** The person's answer to all of it: kept, or a question each. Call inside withTreeLock. */
export function answerMissing(tree: Tree, how: "keep" | "each", input?: string): { input: string; n: number } {
  const w = missingAsked(tree, input);
  if (!w) throw none(input);
  const at = now();
  const applied: Applied[] = [];
  const conflicts: string[] = [];
  for (const x of w.people) {
    const open = askRemoval(tree, applied, x, w.source);
    const id = open ?? applied.at(-1)!.id;
    conflicts.push(id);
    if (how === "each") continue;
    const c = tree.get<Conflict>(id)!;
    const said = claimOf(c, "research");
    update<Conflict>(tree, id, "conflict", (o) => ({ ...o, state: "resolved", resolution: said ? claimText(tree, c, said) : "", reasoning: ui(tree.lang, "ui.missing.kept.why"), decidedBy: "user", decidedAt: at, taken: "research" }), { op: "conflict.resolve", summary: `${id} resolved: kept with the others missing from the file (${w.input})` });
  }
  update<SyncInput>(tree, w.input, "input", (i) => ({ ...i, sync: { ...i.sync!, applied: [...i.sync!.applied, ...applied], missing: { ...i.sync!.missing!, answer: { do: how, at, conflicts } } } }), {
    op: "input.missing",
    summary: `${w.input} the people missing from the file: ${how === "keep" ? `all ${conflicts.length} kept` : `${conflicts.length} to go through one by one`} (sync missing)`,
  });
  return { input: w.input, n: conflicts.length };
}

/**
 * The answer taken back — of this send, else the last given: its questions close with no decision and the one of all
 * waits again. Not once any of them was decided since, nor when a later send asks. Call inside withTreeLock.
 */
export function undoMissing(tree: Tree, input?: string): { input: string; n: number } {
  const i = tree
    .list<SyncInput>("input")
    .filter((x) => x.sync?.missing?.answer && !x.sync.undone && (!input || x.id === input))
    .sort((a, b) => a.sync!.missing!.answer!.at.localeCompare(b.sync!.missing!.answer!.at))
    .at(-1);
  if (!i) throw none(input);
  const { answer, ...asked } = i.sync!.missing!;
  const changed = answer!.conflicts.filter((id) => {
    const c = tree.get<Conflict>(id);
    return !c || !!c.retracted || (answer!.do === "each" ? c.state !== "open" || !!c.leftToAgent : c.state !== "resolved" || c.taken !== "research" || c.decidedAt !== answer!.at);
  });
  const later = missingWaiting(tree);
  if (changed.length || later)
    throw new UsageError(changed.length ? `the answer cannot be taken back: ${changed.slice(0, 5).join(", ")} decided since` : `the answer cannot be taken back: ${later!.input}, a later send, asks about the people missing now`, {
      hint: changed.length ? `strom conflict show ${changed[0]}` : "strom sync missing",
      code: "missing.decided",
      params: { input: i.id },
    });
  const reason = ui(tree.lang, "ui.missing.undone.why");
  for (const id of answer!.conflicts)
    update<Conflict>(
      tree,
      id,
      "conflict",
      (c) => {
        const { taken: _t, decidedBy: _b, decidedAt: _a, reasoning: _r, ...rest } = c;
        return { ...rest, state: "resolved", resolution: reason };
      },
      { op: "conflict.resolve", summary: `${id} closed with no decision: the answer taken back` },
    );
  const gone = new Set(answer!.conflicts);
  update<SyncInput>(tree, i.id, "input", (x) => ({ ...x, sync: { ...x.sync!, applied: x.sync!.applied.filter((a) => a.do !== "conflict.add" || !gone.has(a.id)), missing: asked } }), {
    op: "input.missing",
    summary: `${i.id} the people missing from the file wait for the answer again (sync missing --undo)`,
  });
  const back = tree.get<SyncInput>(i.id)!;
  return { input: i.id, n: missingOpen(tree, back) ? missingHere(tree, back).length : 0 };
}
