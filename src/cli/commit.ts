// Automatic commit after a writing command. Git is invisible to the user:
// every change is committed by strom, behind the check + guard gate.

import { applyReviewMarks } from "../core/taskreview.ts";
import { hasErrors } from "../core/check.ts";
import { freeLeftIndexLock } from "../core/git.ts";
import { giveNotesBack, guard } from "../core/guard.ts";
import { snapshot, verifyFast } from "../core/integrity.ts";
import { isArchive } from "../core/mode.ts";
import type { AppClient } from "../core/model.ts";
import type { Context } from "./context.ts";
import type { CommandDef } from "./registry.ts";
import { counted } from "./format.ts";

export function commitMessage(summaries: string[], command: string, via?: AppClient, note?: string): string {
  const unique = [...new Set(summaries)];
  const subject = unique.length === 1 ? unique[0]! : `${command}: ${unique.length} changes`;
  const body = (unique.length > 1 ? "\n\n" + unique.map((s) => `- ${s}`).join("\n") : "") + (note ? `\n\n${note}` : "");
  // the device of the Strom app whose send it is (spec 094): one line after the rest, the format otherwise as it was
  const device = via ? `\n\nVia: ${via.name ?? via.id} (${via.id})` : "";
  return subject + body + device;
}

/** A commit's word that it took away a lock of git's index left by a git that ended mid-way (K072), and committed its work. */
export const LOCK_FREED_NOTE = "A lock of git's index a git that ended mid-way left taken away; the sealed work its write left uncommitted committed with this.";

export interface NotCommitted {
  message: string;
  problems: { id?: string; file?: string; message: string }[];
}

/** Commit the changes of this command. Returns what blocked the commit, if anything did. */
export function autoCommit(ctx: Context, def: CommandDef): NotCommitted | undefined {
  const tree = ctx.current();
  // what an earlier commit of the same command holds already (strom fetch commits each batch of images) is not again
  const ops = tree?.uncommitted() ?? [];
  if (!tree || tree.dryRun || ops.length === 0) return undefined;
  // The check and the commit under one hold of the tree (a command that locks only while it writes reaches here
  // without it): another strom in the middle of its commit — staged, its log not yet in HEAD — would otherwise be seen
  // half done, its records as edited outside strom (found: a fetch in the foreground ending while one in the
  // background committed its last batch).
  // (timed: its check, then git — ctx.clock)
  let from = 0;
  let gitFrom = 0;
  const blocked = ctx.clock.locked<NotCommitted | undefined>((fn) => tree.withTreeLock(fn), "commit", () => {
    from = performance.now();
    // Incremental gate: records were validated when written; here only what
    // changed since the last commit is checked, so the cost stays flat.
    // open tasks a change of this command leaves to look at again (spec 194, core/taskreview.ts): marked in its commit
    const marked = applyReviewMarks(tree) > 0;
    let snap = snapshot(tree);
    // a note of the material a send of the app took off with no reason (1.35.0): given back, logged — its commit
    // and every one after it went through again, nothing of anybody's work lost (found: a research stuck for an hour)
    const gave = giveNotesBack(tree, snap) > 0;
    if (gave) snap = snapshot(tree);
    const more = gave || marked;
    const fast = verifyFast(tree, snap);
    const findings = [...fast.findings, ...guard(tree, snap)];
    if (hasErrors(findings)) {
      const errors = findings.filter((f) => f.level === "error");
      return {
        message: [
          `error: written but NOT committed — ${counted(errors.length, "problem")} in the data:`,
          ...errors.slice(0, 5).map((f) => `  ${f.id ?? f.file ?? ""} ${f.message}`),
          "→ strom check",
        ].join("\n"),
        problems: errors.map((f) => ({ ...(f.id ? { id: f.id } : {}), ...(f.file ? { file: f.file } : {}), message: f.message })),
      };
    }
    gitFrom = performance.now();
    // a lock of git's index a git that ended mid-way left (K072: a commit killed with the command that ran it): taken
    // away, and what strom sealed and that write never committed taken with this commit — the check above found every
    // change sealed — never left for strom repair, which would return it to the sealed state
    const freed = !!freeLeftIndexLock(tree.root).freed;
    const message = commitMessage(
      (more ? tree.uncommitted() : ops).map((o) => o.summary),
      `strom ${def.path.join(" ")}`,
      ops.find((o) => o.via)?.via,
      freed ? LOCK_FREED_NOTE : undefined,
    );
    // Only the files this command wrote, plus the free-form folders the agent
    // may edit — `git add` then never has to scan the whole data/ tree.
    const written = new Set<string>(["data/_counters.json"]);
    for (const op of more ? tree.uncommitted() : ops) for (const f of op.files) written.add(f.path);
    for (const f of [...tree.opsFilesTouched(), ...tree.removedFiles]) written.add(f);
    // what an interrupted write left in git's index (core/integrity.ts leftoverOf): its paths with the commit's own, so
    // the commit takes the folder as it is there — never a record or log of nobody's into the history
    for (const f of snap.leftovers) written.add(f);
    // files an earlier commit left behind although the operation that wrote them is in the history (verifyFast
    // sealedBefore): taken now, so the research is whole in git again
    for (const f of fast.sealedBefore ?? []) written.add(f);
    // and a write whose commit never came (its log untouched for long, its process gone): its log and files with it
    for (const f of fast.leftBehind ?? []) written.add(f);
    if (freed) for (const c of snap.changes) written.add(c.path);
    // an archive: no agent edits its free-form folders — a person's own file in notes/ is theirs, never swept into a
    // commit of something else (found on Windows: strom mode committed a file of the user's) — nor by the switch itself
    const free = isArchive(tree) || def.path[0] === "mode" ? ["inputs", "output"] : ["notes", "tools", "inputs", "output"];
    tree.commit(message, [...written, ...free]);
    return undefined;
  });
  ctx.clock.add("commit", (gitFrom || performance.now()) - from, "check");
  if (blocked) return blocked;
  tree.markCommitted();
  tree.settle();
  ctx.clock.add("commit", performance.now() - gitFrom, "git");
  return undefined;
}
