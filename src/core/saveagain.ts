// Images the agent's own browser was to save (strom media save) and did not: never the person's at once. Most of it
// passes by itself — a tab closed, a browser tool that failed, a session at its end, a browser that holds the files
// back a while. So the first time its script never ran the task is tried again at once; then, and whenever the browser
// held the files back, it is put aside and comes back by itself after an hour, six hours and a day (browser.again).
// Only when the last of these tries saves nothing either is it the person's (a file saved by hand, the site's downloads
// allowed), with how many tries there were and since when. One image saved begins the count anew. What a person alone
// does — a refusal, a login, a bot check, an archive's consent, a letter, a wait handed over in the agent's words — is
// none of this (core/retry.ts, core/archivetrouble.ts).

import type { RecordSet, Task } from "./model.ts";
import { now as isoNow, type Tree } from "./tree.ts";
import type { AgentSaveWait } from "./ownsave.ts";
import { saveNeverOpened } from "./ownsave.ts";
import { HELD_AFTER_MS, allSaves, storeSaves, type SaveRecord } from "./browser.ts";
import { registeredImages } from "./inboxwait.ts";
import { inboxFolderFor, parseImageList } from "./media.ts";
import { pageToSave } from "./imagepages.ts";
import { keptPages } from "./imageat.ts";
import type { Unsaved } from "./idlesessions.ts";
import { askTrouble, levelAt } from "./archivetrouble.ts";
import { bare, oneMore, triesGone } from "./putoff.ts";
import { phrase } from "./phrases.ts";
import { runs } from "../cli/format.ts";
import { humanWhen } from "../cli/human.ts";

export interface AfterUnsaved {
  /** open: the agent goes on at once; later: put aside until its time; hand: the person's from now on. */
  how: "open" | "later" | "hand";
  /** The task as it is from now on (its note is the caller's to add). */
  task: Task;
  /** hand, the browser held the files back: one of them, for the archive's question (askHeld). */
  held?: SaveRecord;
  /** The tries so far with nothing saved, since when. */
  tries: number;
  since: string;
  /** later: when (ISO). */
  until?: string;
  /** None of their pages opened since the scripts were given: no try of the browser's. */
  unopened?: true;
}

const MINUTE = 60_000;

/** Images of the book saved for the task since `since` (ms), or of those it was put aside over: the count begins anew. */
function savedSince(tree: Tree, t: Task, own: AgentSaveWait, since: number): boolean {
  const have = registeredImages(tree, own.recordset);
  const again = new Set(own.saves.filter((r) => r.again).map((r) => r.n));
  const came = (n: number) => have.has(n) && !again.has(n);
  if (t.postponed?.recordset === own.recordset && (parseImageList(t.postponed.images) ?? []).some(came)) return true;
  return allSaves(tree.root).some((r) => r.task === t.id && r.recordset === own.recordset && !r.later && (r.taken !== undefined ? r.taken >= since : r.at >= since && !r.again && came(r.n)));
}

/**
 * What becomes of a task whose images its agent's browser did not save (`own`: core/ownsave.ts), its session over.
 * `steps`: after how many minutes each try follows (Settings.saveAgainMinutes). `from`: when this try ended (default
 * now), `since`: when it began. `uncounted`: no try of the browser's (its files lie there, only to be taken).
 * `unopened`: the session before ended with none of its pages opened too — put aside until the next time, no try of it
 * counted: never session after session for a page that does not open.
 */
export function afterUnsaved(tree: Tree, t: Task, own: AgentSaveWait, o: { steps: number[]; now: number; from?: number; since?: number; uncounted?: boolean; unopened?: boolean }): AfterUnsaved {
  const was = t.postponed;
  const rest = bare(t);
  const began = Math.min(...own.saves.map((r) => r.at));
  const images = runs(own.missing);
  // (its script answered a while ago that it saved it and no file came: held back, said so already or not)
  const held = own.held[0] ?? own.saves.find((r) => r.answer?.saved && o.now - r.answer.at >= HELD_AFTER_MS);
  const saved = savedSince(tree, t, own, o.since ?? began);
  const base = was?.recordset === own.recordset && !saved ? was : undefined;
  const since = base?.since ?? new Date(began).toISOString();
  // (their pages kept with them: the saves go with the session, and a person may save them by hand meanwhile)
  const at = keptPages(own.missing, own.saves);
  const kept = (tries: number): NonNullable<Task["postponed"]> => ({ since, tries, recordset: own.recordset, images, why: held ? "held" : "stopped", ...(at ? { at } : {}) });
  const open = (tries: number | undefined): AfterUnsaved => ({ how: "open", task: { ...rest, state: "open", ...(tries !== undefined ? { postponed: kept(tries) } : {}) } as Task, tries: tries ?? 0, since });
  // no try at all: its pages kept back by the site's pace (the run waits for that itself), or its files lie there
  if (o.uncounted) return open(base?.tries);
  if (!held && own.saves.every((r) => r.later || saveNeverOpened(tree, r))) {
    const unopened = saved || own.saves.every((r) => r.later) ? {} : { unopened: true as const };
    return o.unopened && unopened.unopened ? { ...putAside(tree, t, kept(base?.tries ?? 0), o, own.saves[0]!.host), ...unopened } : { ...open(base?.tries), ...unopened };
  }
  // going on, a part of them saved
  if (!held && saved) return open(undefined);
  // its script never ran, the first time: once more at once — unless its session tried it again itself
  if (!held && !base && !own.saves.some((r) => (r.given ?? 1) > 1)) return open(0);
  const tries = (base?.tries ?? 0) + 1;
  const from = Math.min(o.from ?? o.now, o.now);
  // the task's own tries beside those of these images: no browser the time before, its images not saved now (core/putaside.ts)
  const own1 = oneMore(saved ? {} : t, o.now);
  const b = tree.get<RecordSet>(own.recordset);
  const book = b ? `${b.id} ${b.title}` : own.recordset;
  // all the tries gone, and the time between them (one returned before its time gives nothing up early)
  if (triesGone({ since, tries }, o.steps, o.now) || triesGone(own1, o.steps, o.now)) {
    // from the page of the first image missing, whichever of them the browser held back
    const first = own.saves.find((r) => r.n === own.missing[0]) ?? held ?? own.saves[0]!;
    const waitingOn = phrase(tree.lang, held ? "browser.gaveup.held" : "browser.gaveup", { images, book, url: first.url, host: held?.host ?? first.host, n: tries, since: humanWhen(since, tree.lang) });
    return { how: "hand", task: { ...rest, state: "waiting", awaits: t.awaits, waitingOn, tried: own1 } as Task, ...(held ? { held } : {}), tries, since };
  }
  const counted = { ...t, tried: own1 };
  if (from + o.steps[Math.min(Math.max(tries, own1.tries), o.steps.length) - 1]! * MINUTE <= o.now) return ((x) => ({ ...x, task: { ...x.task, tried: own1 } as Task }))(open(tries));
  return putAside(tree, counted, kept(tries), { steps: o.steps, now: from }, own.saves[0]!.host);
}

/** Put aside until the next try's time, from `now`: after so many tries so far. */
function putAside(tree: Tree, t: Task, p: Unsaved, o: { steps: number[]; now: number }, host: string): AfterUnsaved {
  const until = new Date(o.now + o.steps[Math.min(Math.max(p.tries, t.tried?.tries ?? 0, 1), o.steps.length) - 1]! * MINUTE).toISOString();
  const b = tree.get<RecordSet>(p.recordset);
  const parkedReason = phrase(tree.lang, p.why === "held" && host ? "browser.later.held" : "browser.later", { images: p.images, book: b ? `${b.id} ${b.title}` : p.recordset, host, n: p.tries, time: humanWhen(until, tree.lang) });
  return { how: "later", task: { ...bare(t), state: "parked", parkedUntil: until.slice(0, 10), parkedReason, postponed: { until, ...p } } as Task, tries: p.tries, since: p.since, until };
}

/**
 * What becomes of a task back in the queue over such images (`p`: core/idlesessions.ts stillUnsaved) whose sessions
 * recorded nothing and gave the browser none of them: a try that saved nothing, by the same times — never parked with
 * no time it comes back at, and never session after session.
 */
export function afterIdle(tree: Tree, t: Task, p: Unsaved, o: { steps: number[]; now: number }): AfterUnsaved {
  const tries = p.tries + 1;
  const b = tree.get<RecordSet>(p.recordset);
  // the page of the first image still missing (a part of them may be here already), never the book's first page for it
  const have = registeredImages(tree, p.recordset);
  const ns = parseImageList(p.images) ?? [];
  const n = ns.find((x) => !have.has(x)) ?? ns[0];
  const url = n !== undefined ? pageToSave(tree, p, n) : b?.url;
  const host = url && URL.canParse(url) ? new URL(url).hostname : "";
  const own = oneMore(t, o.now);
  // all the tries gone: by hand, where its page is known
  if (b && host && (triesGone({ since: p.since, tries }, o.steps, o.now) || triesGone(own, o.steps, o.now))) {
    const waitingOn = phrase(tree.lang, "browser.gaveup", { images: p.images, book: `${b.id} ${b.title}`, url: url!, n: tries, since: humanWhen(p.since, tree.lang) });
    return { how: "hand", task: { ...bare(t), state: "waiting", awaits: { recordset: b.id, images: p.images, folder: inboxFolderFor(b) }, waitingOn, tried: own } as Task, tries, since: p.since };
  }
  return putAside(tree, { ...t, tried: own }, { ...p, tries }, o, host);
}

/** The saves of these tasks not taken: over — the next try gives each image its script anew. */
export function forgetUnsaved(tree: Tree, ids: readonly string[]): void {
  const all = allSaves(tree.root);
  const rest = all.filter((r) => !ids.includes(r.task) || r.taken !== undefined);
  if (rest.length < all.length) storeSaves(tree.root, rest);
}

/**
 * The browser held the files back in every try: the archive's one question (to allow the site's downloads, or by hand),
 * the task under it. Outside the tree's lock: the question is this computer's. True: the task was written.
 */
export function askHeld(tree: Tree, id: string, x: AfterUnsaved, shared: string | undefined): boolean {
  const a = x.held && !tree.dryRun ? levelAt(tree, x.held.url, shared) : undefined;
  if (!a || !askTrouble(tree.env, tree, a, { kind: "downloads", host: x.held!.host, tries: x.tries, since: x.since }, { task: id })) return false;
  return tree.withTreeLock(() => {
    const t = tree.get<Task>(id);
    if (t?.state !== "waiting" || !t.awaits) return false;
    const at = isoNow();
    tree.put({ ...t, awaitsPermission: { hosts: [a.host], since: at, ...(a.title ? { title: a.title } : {}) }, updated: at } as Task, { op: "task.wait", targets: [id], summary: `${id} wait: the browser holds back the files of ${a.host} — asked in What waits` });
    return true;
  });
}
