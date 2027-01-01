// An image of a task the agent's own browser was to save (strom media save: the task waits for it, the browser's file
// brings it back) and that never came: found in a live run — the page of the image was refused by the hook (the site's
// pages used up), the script never ran, the session ended and the task stayed waiting for ever, out of the queue, its
// wait woken by nothing (no file comes). So a session closing (its agent's close, an interruption, a takeover) puts
// such a task back in the queue with a note of the images left, now or later (core/saveagain.ts) — never handed to the
// person at once; and such a save is never said held back by the browser.

import fs from "node:fs";
import path from "node:path";
import type { Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { allSaves, findDownload, heldBack, type SaveRecord } from "./browser.ts";
import { againPending, awaitedMissing, folderFiles, registeredImages } from "./inboxwait.ts";
import { parseImageList } from "./media.ts";
import { siteRefusedSince, webDomain } from "./metrics.ts";
import { consentOver } from "./signedsave.ts";
import { phrase } from "./phrases.ts";

/**
 * Images a waiting task waits for that are on their way (`running`: the browser writes one into the downloads folder
 * now) or lie here already (`here`: a file of the agent's browser in the downloads folder, any file in the task's own
 * folder) — to be taken, never saved once more. A download that stopped (core/downloading.ts) is neither.
 */
export function savesLie(own: AgentSaveWait, t: Task, o: { shared: string | undefined; downloads: string | undefined; now?: number }): "running" | "here" | undefined {
  const files = o.downloads ? own.saves.map((r) => findDownload(o.downloads!, r.file, o.now)) : [];
  if (files.some((d) => d.unfinished && !d.file)) return "running";
  if (files.some((d) => d.file)) return "here";
  const dir = o.shared && t.awaits?.folder ? path.join(o.shared, "inbox", t.awaits.folder) : undefined;
  return dir && fs.existsSync(dir) && folderFiles(dir).length > 0 ? "here" : undefined;
}

/**
 * Whether a wait is strom's own of images the agent's browser saves (strom media save, its browser held back, its session
 * ended): then an image of it with no save given is the agent's still to come — never the person's, whom strom asked
 * for none of them. In the research language or in English (a research whose language was changed since).
 */
function saidByStrom(tree: Tree, t: Task): boolean {
  const on = t.waitingOn;
  if (!on) return false;
  const any = "\u0001";
  const values = { images: any, book: any, url: any, host: any, n: any };
  return [...new Set([tree.lang, "en"])].some((lang) =>
    (["browser.wait", "browser.wait.held", "browser.wait.stopped"] as const).some((key) =>
      new RegExp(`^${phrase(lang, key, values).split(any).map((x) => x.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join(".+")}$`, "su").test(on),
    ),
  );
}

/** A save whose page the hook refused since it was given, with none of its site let through since: its script never ran. */
export function saveNeverOpened(tree: Tree, r: SaveRecord): boolean {
  return siteRefusedSince(tree.root, webDomain(r.host), r.at);
}

/**
 * A waiting task whose every image still missing is one its agent's browser was given a script for (strom media save)
 * and that was not taken yet — the agent's own work, not the person's: which images are missing (in order), the saves of
 * them, and those the browser held back. Else undefined (an image the person is
 * to save, a range the archive stopped — its saves gone —, nothing missing).
 */
export interface AgentSaveWait {
  recordset: string;
  missing: number[];
  saves: SaveRecord[];
  held: SaveRecord[];
}

export function agentSaveWait(tree: Tree, t: Task, all?: SaveRecord[]): AgentSaveWait | undefined {
  if (t.state !== "waiting" || !t.awaits?.recordset || t.proposal) return undefined;
  const b = t.awaits.recordset;
  const every = all ?? allSaves(tree.root);
  const saves = every.filter((r) => r.task === t.id && r.recordset === b && r.taken === undefined && !consentOver(tree, r));
  if (!saves.length) return undefined;
  const missing = awaitedMissing(tree, t, parseImageList(t.awaits.images) ?? [], { have: registeredImages(tree, b), pending: againPending(tree, every) });
  if (!saves.some((r) => missing.includes(r.n))) return undefined;
  if (missing.some((n) => !saves.some((r) => r.n === n)) && !saidByStrom(tree, t)) return undefined;
  const mine = saves.filter((r) => missing.includes(r.n));
  return { recordset: b, missing: [...new Set(missing)].sort((x, y) => x - y), saves: mine, held: mine.filter((r) => heldBack(r, every)) };
}

/**
 * Whether a waiting task is not done when its agent says so at the end of a session (spec 211 U4): any wait for a
 * person, and one of images the browser held back (tried again later, core/saveagain.ts). One of images its agent's own
 * browser saves otherwise, and one whose images all came, its agent may end.
 */
export function waitsForPerson(tree: Tree, t: Task): boolean {
  if (t.state !== "waiting") return false;
  if (!t.awaits?.recordset || t.awaitsCheck || t.awaitsPermission || t.awaitsBrowser || t.proposal) return true;
  const own = agentSaveWait(tree, t);
  if (own) return own.held.length > 0;
  return awaitedMissing(tree, t, parseImageList(t.awaits.images) ?? [], { have: registeredImages(tree, t.awaits.recordset), pending: againPending(tree, allSaves(tree.root)) }).length > 0;
}

/** Between two images the agent saves one by one its task is back at work a while: still saving (minutes). */
const SAVING_GAP_MS = 10 * 60_000;

/** What the agent's browser saves for a session's task now, as the Strom app is told it (working[].saving). */
export interface SavingView {
  recordset: string;
  /** The images given to the browser in this session and taken. */
  saved: number;
  /** All the images given to the browser in this session. */
  of: number;
}

/**
 * What the agent's browser saves for its session's task now (feature working.saving): the book, of the images given to
 * it since the session started how many came (saved of of) — while the task waits for them, or is back at work between two of them a while. Else undefined.
 */
export function savingView(tree: Tree, s: { started: string }, t: Task | undefined, all?: SaveRecord[], now = Date.now()): SavingView | undefined {
  if (!t || (t.state !== "waiting" && t.state !== "open" && t.state !== "doing")) return undefined;
  const since = Date.parse(s.started);
  const saves = (all ?? allSaves(tree.root)).filter((r) => r.task === t.id && (!Number.isFinite(since) || r.at >= since));
  if (!saves.length) return undefined;
  if (t.state === "waiting") {
    if (!agentSaveWait(tree, t, all)) return undefined;
  } else if (now - Math.max(...saves.map((r) => Math.min(r.at, now))) > SAVING_GAP_MS) return undefined;
  const latest = saves.reduce((a, b) => (b.at > a.at ? b : a));
  const book = saves.filter((r) => r.recordset === latest.recordset);
  return { recordset: latest.recordset, saved: new Set(book.filter((r) => r.taken !== undefined).map((r) => r.n)).size, of: new Set(book.map((r) => r.n)).size };
}
