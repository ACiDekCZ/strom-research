// The whole book at once, as the person has it (spec 105 K6.1–K6.4). An archive's terms may offer the whole book (a
// ZIP, after logging in: assets/archives.json wholeBook) — and a person may not have that download yet (a new account
// the archive has not approved). Their word on it is a setting of the archive, both ways ("not there" / "there again"),
// for every book of it, on this computer: kept beside the archive's permission in the user's settings folder
// (core/terms.ts ArchiveRecord.wholeBook), where an agent writes nothing — and set by the person alone (their terminal,
// the Strom app), never by an agent (commands/tasks.ts strom task books whole).
//
// After a switch, the waiting tasks of the archive's books whose words say the other way of getting the images can be
// set right — shown first, written only by the person's action, each undone again (strom task books fix):
//   - the whole book there: a task waiting for images by their numbers gets the way of the whole book first (its images
//     stay what it waits for — a ZIP of the book holds them);
//   - not there: a task whose words say the whole book (a ZIP, "the whole book") and that waits for images by their
//     numbers gets the way image by image first (those numbers); one waiting for a book's site with no numbers is left
//     as it is and said (which images, strom does not know — the agent finds them);
//   - a task this set right before and nobody changed since goes back to its own words (its undoing).
// Nothing else of a task changes: what it waits for, its book, its folder.

import crypto from "node:crypto";
import type { RecordSet, Repository, Task } from "./model.ts";
import type { Env } from "./paths.ts";
import type { Tree } from "./tree.ts";
import { now } from "./tree.ts";
import { UsageError } from "./errors.ts";
import { foldText } from "./text.ts";
import { normId } from "./records.ts";
import { phrase } from "./phrases.ts";
import { hostOf, wholeBookFor } from "./terms.ts";
import { liveBook, bookOfTask } from "./books.ts";
import { inboxFolderFor } from "./media.ts";
import { wholeState, type WholeState } from "./wholestate.ts";
import { idOrder } from "./idorder.ts";
import { isHanded } from "./handover.ts";

export { setWhole, wholeState, wholeWords, type WholeState, type WholeWords } from "./wholestate.ts";

/** The host of a book: its own address's, else its archive's. */
export function bookHost(tree: Tree, b: RecordSet): string | undefined {
  const repo = b.repository ? tree.get<Repository>(b.repository) : undefined;
  const url = b.url ?? (repo && !repo.retracted ? repo.url : undefined);
  return url ? hostOf(url) : undefined;
}

/**
 * The archive a person names: a book (B…), an archive of the research (R…), an address or a host — the host of
 * strom's list whose terms offer or allow the whole book. Undefined: none such.
 */
export function wholeOfArg(tree: Tree | undefined, env: Env, arg: string): { host: string; state: WholeState | undefined; asked: string } {
  const a = arg.trim();
  let host: string | undefined;
  if (tree && /^[Bb]\d{1,9}$/u.test(a)) {
    const b = liveBook(tree, normId(a, "recordset"));
    if (!b) throw new UsageError(`no record set ${a}`, { hint: "strom task books --all", code: "books.whole.archive", params: { archive: a } });
    host = bookHost(tree, b);
    if (!host) throw new UsageError(`${b.id} has no address, nor its archive: which archive is not known`, { hint: `strom recordset edit ${b.id} --url <its address>`, code: "books.whole.archive", params: { archive: a } });
  } else if (tree && /^[Rr]\d{1,9}$/u.test(a)) {
    const r = tree.get<Repository>(normId(a, "repository"));
    if (!r || r.type !== "repository" || r.retracted) throw new UsageError(`no archive ${a}`, { hint: "strom repo list", code: "books.whole.archive", params: { archive: a } });
    if (!r.url) throw new UsageError(`${r.id} has no address: which archive is not known`, { hint: `strom repo edit ${r.id} --url <its address>`, code: "books.whole.archive", params: { archive: a } });
    host = hostOf(r.url);
  } else host = hostOf(a);
  if (!host || !/[\p{L}\p{N}]\.[\p{L}\p{N}]/u.test(host)) throw new UsageError(`${a}: a book (B…), an archive (R…), an address or a host`, { hint: "strom task books whole ebadatelna.soapraha.cz no", code: "books.whole.archive", params: { archive: a } });
  const state = wholeState(env, host);
  return { host: state?.host ?? host, state, asked: a };
}

// ---------------------------------------------------------------------------------------------------------------------
// K6.4: the waiting tasks of an archive's books set right after the switch

/**
 * Words that say the whole book at once (folded: no marks, lower case; whole words): a ZIP; the whole book, register
 * or volume in cs/sk, en, de, pl. Kept narrow — "the whole entry" says nothing of it.
 */
const L = "[\\p{L}\\p{M}\\p{N}]";
const WHOLE_WORDS = new RegExp(
  `(?<!${L})(?:zip(?!${L})|` +
    `cel(?:a|ou|e|y|eho|ym|ych)\\s+(?:knih|matrik|archival|svazk|svazek)|` +
    `whole\\s+(?:book|register|volume)|entire\\s+(?:book|register|volume)|` +
    `(?:ganz|gesamt|komplett|vollstandig)(?:e|en|er|es)?\\s+(?:buch|kirchenbuch|band|matrikel|register)|` +
    `(?:cal|cala|cale|calej|calosc|calosci)\\s+(?:ksieg|ksiaz|tom))`,
  "u",
);

/** Whether a wait's words say the whole book at once. */
export function saysWhole(text: string | undefined): boolean {
  return !!text && WHOLE_WORDS.test(foldText(text.normalize("NFC")).toLowerCase());
}

export interface WholeFixChange {
  task: string;
  book: string;
  /** The way its words say after it: the whole book at once, or image by image. */
  to: "whole" | "images";
  /** Its own words again (the undoing of a fix of this before), or strom's words first. */
  by: "words" | "undo";
  images?: string;
  /** Its words now and after it. */
  was: string;
  text: string;
}

export interface WholeFixLeft {
  task: string;
  book: string;
  /** images-unknown: its words say the whole book, it waits for no numbers — which images, strom does not know. */
  why: "images-unknown";
}

export interface WholeFixPlan {
  host: string;
  have: boolean;
  changes: WholeFixChange[];
  left: WholeFixLeft[];
  /** What the plan was made of: given back by the person's action, another — something changed since. */
  stamp: string;
}

/** The ways of the whole book said in the research language: as one ZIP, after logging in. */
function wholeWay(lang: string, s: WholeState): string {
  return s.zip && s.login ? phrase(lang, "wait.get.whole.zip.login") : s.zip ? phrase(lang, "wait.get.whole.zip") : s.login ? phrase(lang, "wait.get.whole.login") : "";
}

/** A task's words as this module set them right, still as written (nobody changed them since). */
function fixedHolds(t: Task): boolean {
  return !!t.wholeFix && t.waitingOn === t.wholeFix.after;
}

/**
 * The waiting tasks of the archive's books (`host`, as wholeState names it) whose words say the other way of getting the
 * images than the person has now — what setting them right changes, and those left as they are. Read, nothing written.
 */
export function wholeFixPlan(tree: Tree, host: string, o: { state?: WholeState } = {}): WholeFixPlan {
  const state = o.state ?? wholeState(tree.env, host);
  if (!state) throw new UsageError(`strom's list of archives says no whole book of ${host} — nothing to set right`, { hint: "strom task books --all", code: "books.whole.none", params: { archive: host } });
  const have = state.have;
  const changes: WholeFixChange[] = [];
  const left: WholeFixLeft[] = [];
  const byId = (a: { task: string }, b: { task: string }) => a.task.localeCompare(b.task, undefined, { numeric: true });
  for (const t of tree.list<Task>("task")) {
    if (t.state !== "waiting" || t.proposal || t.retracted || isHanded(t)) continue;
    const bookId = t.awaits?.recordset ? liveBook(tree, t.awaits.recordset)?.id : bookOfTask(tree, t);
    const b = bookId ? liveBook(tree, bookId) : undefined;
    if (!b || (b.access !== "online-free" && b.access !== "online-login")) continue;
    const h = bookHost(tree, b);
    if (!h || wholeBookFor(tree.env, h)?.host !== state.host) continue;
    const words = t.waitingOn ?? "";
    // set right before and still as written: its way is the one it was set to; back to its own words when that is
    // the way again
    if (fixedHolds(t)) {
      if ((t.wholeFix!.to === "whole") !== have) changes.push({ task: t.id, book: b.id, to: have ? "whole" : "images", by: "undo", ...(t.awaits ? { images: t.awaits.images } : {}), was: words, text: t.wholeFix!.before });
      continue;
    }
    const whole = saysWhole(words);
    if (have && !whole && t.awaits) {
      const text = `${phrase(tree.lang, "wait.get.whole", { book: b.title, way: wholeWay(tree.lang, state), images: t.awaits.images, folder: t.awaits.folder || inboxFolderFor(b) })}\n${words}`.trim();
      changes.push({ task: t.id, book: b.id, to: "whole", by: "words", images: t.awaits.images, was: words, text });
    } else if (!have && whole) {
      if (!t.awaits) {
        left.push({ task: t.id, book: b.id, why: "images-unknown" });
        continue;
      }
      const text = `${phrase(tree.lang, "wait.get.images", { book: b.title, images: t.awaits.images, folder: t.awaits.folder || inboxFolderFor(b) })}\n${words}`.trim();
      changes.push({ task: t.id, book: b.id, to: "images", by: "words", images: t.awaits.images, was: words, text });
    }
  }
  changes.sort(byId);
  left.sort(byId);
  const stamp = crypto
    .createHash("sha256")
    .update(JSON.stringify([state.host, have, changes.map((c) => [c.task, c.to, c.by, c.was])]))
    .digest("hex")
    .slice(0, 12);
  return { host: state.host, have, changes, left, stamp };
}

/**
 * The plan written (strom task books fix … --apply, POST /books/fix): one operation under the tree's lock — each task's
 * words as the plan says, the words before kept on it for undoing it. `expect`: the stamp the plan was shown with;
 * another — something changed since: refused. `tasks`: only these of the plan.
 */
export function applyWholeFix(tree: Tree, host: string, o: { by: string; givenIn?: "app"; expect?: string; tasks?: string[] }): { done: WholeFixChange[]; plan: WholeFixPlan; summary: string } {
  return tree.atomically(() => {
    const plan = wholeFixPlan(tree, host);
    if (o.expect !== undefined && o.expect !== plan.stamp)
      throw new UsageError(`the tasks of ${plan.host} changed since they were shown (${o.expect}, now ${plan.stamp})`, { hint: `strom task books fix ${plan.host}`, code: "books.fix.changed", params: { archive: plan.host, stamp: plan.stamp } });
    const only = o.tasks?.length ? new Set(o.tasks.map((x) => x.trim().toUpperCase())) : undefined;
    if (only) for (const id of only) if (!plan.changes.some((c) => c.task === id)) throw new UsageError(`${id}: nothing to set right of it for ${plan.host}`, { hint: `strom task books fix ${plan.host}`, code: "books.fix.none", params: { archive: plan.host, task: id } });
    const done = plan.changes.filter((c) => !only || only.has(c.task));
    if (!done.length) throw new UsageError(`no waiting task of ${plan.host} to set right`, { hint: `strom task books fix ${plan.host}`, code: "books.fix.none", params: { archive: plan.host } });
    const at = now();
    const summary = `${done.length} waiting task${done.length > 1 ? "s" : ""} of ${plan.host} set right for the whole book ${plan.have ? "there" : "not there"}: ${done.map((c) => `${c.task} → ${c.to === "whole" ? "the whole book" : "image by image"}`).join(", ")}`;
    const op = { op: "task.whole-fix", targets: done.map((c) => c.task), summary };
    for (const c of done) {
      const t = tree.get<Task>(c.task)!;
      const next: Task = { ...t, waitingOn: c.text, updated: at };
      if (c.by === "undo") delete next.wholeFix;
      else next.wholeFix = { at, by: o.by, ...(o.givenIn ? { givenIn: o.givenIn } : {}), host: plan.host, to: c.to, before: c.was, after: c.text };
      tree.put(next, op);
    }
    return { done, plan, summary };
  });
}

/**
 * The fixes of an archive's tasks undone (strom task books fix … --undo): each task whose words are still as the fix
 * wrote them gets its own back; one changed since is left and said.
 */
export function undoWholeFix(tree: Tree, host: string, o: { tasks?: string[] } = {}): { undone: string[]; changed: string[]; summary: string } {
  return tree.atomically(() => {
    const only = o.tasks?.length ? new Set(o.tasks.map((x) => x.trim().toUpperCase())) : undefined;
    const fixed = tree.list<Task>("task").filter((t) => t.wholeFix && t.wholeFix.host === host && !t.retracted && (!only || only.has(t.id)));
    if (!fixed.length) throw new UsageError(`no task of ${host} set right to undo`, { hint: `strom task books fix ${host}`, code: "books.fix.none", params: { archive: host } });
    const undone = fixed.filter(fixedHolds).map((t) => t.id);
    const changed = fixed.filter((t) => !fixedHolds(t)).map((t) => t.id);
    if (!undone.length) return { undone, changed, summary: "" };
    const at = now();
    const summary = `the whole book's fix undone for ${undone.length} task${undone.length > 1 ? "s" : ""} of ${host}: ${undone.join(", ")}`;
    const op = { op: "task.whole-unfix", targets: undone, summary };
    for (const id of undone) {
      const t = tree.get<Task>(id)!;
      const next: Task = { ...t, waitingOn: t.wholeFix!.before, updated: at };
      delete next.wholeFix;
      tree.put(next, op);
    }
    return { undone, changed, summary };
  });
}

/** The tasks of an archive set right and still undoable (their words as written then). */
export function wholeFixed(tree: Tree, host: string): string[] {
  return tree
    .list<Task>("task")
    .filter((t) => t.wholeFix?.host === host && !t.retracted && fixedHolds(t))
    .map((t) => t.id)
    .sort(idOrder);
}

/** An archive's whole book as the bridge and --json give it. */
export function wholeData(s: WholeState): { host: string; name?: string; how: string; zip: boolean; login: boolean; have: boolean; own: { have: boolean; at: string; by: string } | null } {
  return { host: s.host, ...(s.name ? { name: s.name } : {}), how: s.how, zip: !!s.zip, login: !!s.login, have: s.have, own: s.own ?? null };
}

/** The plan of setting an archive's tasks right as the bridge and --json give it. */
export function fixData(p: WholeFixPlan): { have: boolean; stamp: string; changes: WholeFixPlan["changes"]; left: WholeFixPlan["left"] } {
  return { have: p.have, stamp: p.stamp, changes: p.changes, left: p.left };
}
