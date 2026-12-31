// The fix sharper-waits (1202): before strom 1.40.0 `strom task wait --images` over images registered already wrote a
// wait for them as for images missing — the images were there, so the wait counted "2 of 2 saved" and nothing it took
// woke the task: it hung (the agent asked the person for a sharper scan of an image it had, its own copy too weak to
// read). Since then such a wait waits for a sharper copy of them (awaits.again: counted missing until a new copy or a
// part comes). The waits an older strom wrote are set right once by rules:
// - a task waiting for images of a book (awaits), with no images of it waited for as a sharper copy (no awaits.again),
//   each image it waits for registered, none of them a copy registered after it began to wait: it waits for a sharper
//   copy of them all (awaits.again its images);
// - the same with a copy of one of them registered after it began to wait (that copy came, the task never woke): back
//   in the queue, with a note of what came;
// - never a wait the person wrote (its last task.wait by "user"), nor one with an image not registered (what it waits
//   for is missing indeed, it wakes when it comes), nor one with awaits.again already.
// It began to wait at its awaits.since, else at its last task.wait, else at its last change.
//
// Applied by itself once (settleSharperWaits: the first start of this strom, a bridge's start), the research backed up
// first when there is a wait to set right (the backup of a change of channel, core/backup.ts backupTreeOnce), each task
// in an operation of its own (task.wait, task.wake), the marker in strom.json with the last — one commit. Nothing
// found: nothing written (the person's own waits alone: the marker, so their history is not read at every start). Skipped as settleNotes is (somebody at work, another computer's seal, data changed outside
// strom, a dry run).

import type { Media, Task, TreeConfig } from "./model.ts";
import { now, VERSION, type Tree } from "./tree.ts";
import { liveBook } from "./books.ts";
import { registeredImages } from "./inboxwait.ts";
import { parseImageList } from "./media.ts";
import { makeNote } from "./actions.ts";
import { freshConfig, quiet } from "./hypolinks.ts";
import { writableUnasked } from "./integrity.ts";
import { backupTreeOnce, type BackupRecord } from "./backup.ts";
import { Settings } from "./config.ts";
import { ui } from "../cli/ui.ts";
import { runs } from "../cli/format.ts";
import { idOrder } from "./idorder.ts";

/** The strom version from which a wait for images registered waits for a sharper copy of them. */
export const SHARPER_WAITS_SINCE = "1.40.0";
/** The marker in strom.json: the waits of an older research set right once. */
export const SHARPER_WAITS_SETTLED = "sharper-waits-1";

/** One task found: which, its book, the images it waits for, and what becomes of it. */
export interface SharperWaitFix {
  task: string;
  recordset: string;
  images: string;
  /** again: waits for a sharper copy of its images; wake: a copy of them came after it began to wait. */
  to: "again" | "wake";
  /** The images a copy of which came after it began to wait (to: wake). */
  came?: string;
  /** The task's `updated` when found (one changed since is left). */
  updated: string;
}

/** When each task began to wait: its awaits.since, else its last task.wait (and who wrote it). */
function lastWaits(tree: Tree, ids: ReadonlySet<string>): Map<string, { at: number; by: string }> {
  const out = new Map<string, { at: number; by: string }>();
  for (const o of tree.opsKept("task-waits-1", (x) => x.op === "task.wait")) {
    for (const id of o.targets) if (ids.has(id)) out.set(id, { at: Date.parse(o.at), by: o.by });
  }
  return out;
}

/**
 * The waiting tasks whose wait for images registered an older strom wrote as for images missing (`fixes`), and those of
 * them the person wrote, left as they are (`left`).
 */
export function sharperWaitFixes(tree: Tree): { fixes: SharperWaitFix[]; left: string[] } {
  const candidates = tree.list<Task>("task").filter((t) => {
    const aw = t.awaits;
    if (t.state !== "waiting" || t.retracted || !aw?.recordset || !aw.images || aw.again) return false;
    const want = parseImageList(aw.images) ?? [];
    if (!want.length) return false;
    const b = liveBook(tree, aw.recordset);
    if (!b) return false;
    const have = new Set([...registeredImages(tree, aw.recordset), ...registeredImages(tree, b.id)]);
    return want.every((n) => have.has(n));
  });
  if (!candidates.length) return { fixes: [], left: [] };
  const waits = lastWaits(tree, new Set(candidates.map((t) => t.id)));
  const media = tree.list<Media>("media").filter((m) => !m.retracted && m.recordset && m.image !== undefined);
  const out: SharperWaitFix[] = [];
  const left: string[] = [];
  for (const t of candidates.sort((a, b) => idOrder(a.id, b.id))) {
    const aw = t.awaits!;
    const w = waits.get(t.id);
    // the person's own wait: never changed
    if (w?.by === "user") {
      left.push(t.id);
      continue;
    }
    const since = aw.since ? Date.parse(aw.since) : (w?.at ?? Date.parse(t.updated));
    if (!Number.isFinite(since)) continue;
    const b = liveBook(tree, aw.recordset)!;
    const want = parseImageList(aw.images) ?? [];
    const came = want.filter((n) => media.some((m) => m.image === n && liveBook(tree, m.recordset!)?.id === b.id && Date.parse(m.created) > since));
    out.push({
      task: t.id,
      recordset: aw.recordset,
      images: aw.images,
      to: came.length ? "wake" : "again",
      ...(came.length ? { came: runs(came) } : {}),
      updated: t.updated,
    });
  }
  return { fixes: out, left };
}

const settledWith = (c: TreeConfig) => {
  c.settled = [...new Set([...(c.settled ?? []), SHARPER_WAITS_SETTLED])];
};

/** A local date and time for the backup's README. */
function when(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** The backup of this research before its waits are set right: as settleNotes's (core/notefix.ts backupBeforeNotes). */
function backupBeforeWaits(tree: Tree, from?: string): BackupRecord | undefined {
  const settings = new Settings(tree.env, {});
  const home = settings.home()?.value;
  if (!home) return undefined;
  const lang = settings.lang(tree.config).value;
  const r = backupTreeOnce({
    home,
    env: tree.env,
    root: tree.root,
    id: tree.config.id,
    transition: { from: from ?? VERSION, to: VERSION },
    readme: ui(lang, "ui.backup.readme.sharper", { date: when(new Date()), to: VERSION, since: SHARPER_WAITS_SINCE, tree: tree.config.name }),
    research: [settings.trees()?.value, settings.shared()?.value].filter((p): p is string => !!p),
    record: (made, before) => {
      settings.reload();
      settings.config.backups = [...before, made];
      settings.save();
    },
  });
  // the one made now (a backup of the last day that holds it already: none made, none said)
  return r.made ? r.backup : undefined;
}

/** The fix applied: each task still as found set right, in an operation of its own; the marker with the last. Inside withTreeLock. */
export function applySharperWaits(tree: Tree, items: SharperWaitFix[]): SharperWaitFix[] {
  const at = now();
  const done: SharperWaitFix[] = [];
  const recs: { rec: Task; op: { op: string; targets: string[]; summary: string; reason: string } }[] = [];
  for (const it of items) {
    const t = tree.get<Task>(it.task);
    if (!t || t.state !== "waiting" || !t.awaits || t.awaits.again || t.updated !== it.updated || t.awaits.images !== it.images) continue;
    const reason = `strom ${SHARPER_WAITS_SINCE}: a wait for images registered already waits for a sharper copy of them — an older strom counted them saved and the task hung`;
    if (it.to === "again") {
      recs.push({
        rec: { ...structuredClone(t), awaits: { ...t.awaits, again: it.images }, updated: at },
        op: { op: "task.wait", targets: [t.id], summary: `${t.id} wait: images ${it.images} of ${it.recordset} registered already — waited for as a sharper copy (fix sharper-waits)`, reason },
      });
    } else {
      const { awaits: _a, wait: _w, sent: _s, ...rest } = structuredClone(t);
      const many = (parseImageList(it.came!) ?? []).length > 1;
      const note = `image${many ? "s" : ""} ${it.came} of ${it.recordset} registered after it began to wait (it waited for images ${it.images}) — the task never woke; back to the agent (fix sharper-waits)`;
      recs.push({
        rec: { ...rest, state: "open", notes: [...t.notes, makeNote(tree, note)], updated: at },
        op: { op: "task.wake", targets: [t.id], summary: `${t.id} wake: images of ${it.recordset} arrived before strom ${SHARPER_WAITS_SINCE} without waking it (fix sharper-waits)`, reason },
      });
    }
    done.push(it);
  }
  if (!recs.length) {
    tree.updateConfig(settledWith, { op: "tree.settle", summary: "waits for images registered already: waited for as a sharper copy from now on (nothing to set right, the person's own left as they are)" });
    return [];
  }
  recs.forEach(({ rec, op }, i) => tree.putMany([rec], [], op, i === recs.length - 1 ? settledWith : undefined));
  return done;
}

/** What settleSharperWaits did: the tasks set right and the backup made first. */
export interface SharperWaitsSettled {
  again: string[];
  woken: string[];
  /** The person's own waits, left as they are. */
  left: string[];
  backup?: BackupRecord;
}

/**
 * Once per research, at the first start of this strom and at a bridge's start: the waits set right by themselves, in
 * one commit — the research backed up first when there is one to set right (`from`: the strom that ran before, for the
 * backup's name). Skipped while somebody is at work on the tree or holds its lock, while strom may not write it unasked,
 * in a dry run; a backup that cannot be made writes nothing (it throws: tried again next time). What it did, else
 * undefined.
 */
export function settleSharperWaits(tree: Tree, opts: { from?: string } = {}): SharperWaitsSettled | undefined {
  const settled = () => !!tree.config.settled?.includes(SHARPER_WAITS_SETTLED);
  if (tree.dryRun || settled() || !quiet(tree)) return undefined;
  // nothing found: nothing written (looked at again next time, cheaply: the waiting tasks and the images' index)
  const first = sharperWaitFixes(tree);
  if (!first.fixes.length && !first.left.length) return undefined;
  // a wait to set right: the research backed up first (outside its lock — the backup takes it to copy)
  const backedUp = first.fixes.length > 0 && writableUnasked(tree);
  const backup = backedUp ? backupBeforeWaits(tree, opts.from) : undefined;
  let out: SharperWaitsSettled | undefined;
  tree.atomically(() => {
    if (!freshConfig(tree) || settled() || !writableUnasked(tree)) return;
    const found = sharperWaitFixes(tree);
    if (!found.fixes.length && !found.left.length) return;
    // one to set right found only now (written meanwhile): none set right without the backup — next time
    if (found.fixes.length && !backedUp) return;
    const done = applySharperWaits(tree, found.fixes);
    const again = done.filter((d) => d.to === "again").map((d) => d.task);
    const woken = done.filter((d) => d.to === "wake").map((d) => d.task);
    tree.commit(
      done.length
        ? `Waits for images registered already set right: ${[again.length ? `waiting for a sharper copy ${again.join(", ")}` : "", woken.length ? `back in the queue ${woken.join(", ")}` : ""].filter(Boolean).join("; ")}`
        : `Waits for images registered already: the person's own left as they are (${found.left.join(", ")})`,
    );
    out = { again, woken, left: found.left, ...(backup ? { backup } : {}) };
  });
  return out;
}
