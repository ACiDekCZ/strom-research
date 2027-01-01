// What waits for the person, in one ordered list: the tasks that wait for them, the questions about archives, the new
// versions of approved stories — and, for the terminal, the trees the Strom app sent and the questions about the reading
// of scans. The bridge sends it to the Strom app (/status `waiting`, the app's spec ZADANI_VYZKUM_menu-ceka.md); the
// menu's What waits reads the same — the terminal's own marked `terminalOnly` (TERMINAL_ONLY), so the menu says what
// of its count the app does not show (waitingSplit, waitingLine). Computed, nothing written.
//
// Each item: its kind (core/waitkind.ts for a task), the section the app shows it in, the place where it is dealt with
// (its group), todo or sent, its order; for a task its priority, the site, the request's text, whom, the folder for
// images saved by hand (how many are there, how many it wants) and what a link of the app may do with it (`actions`).
//
// The order: what is to be done first, what waits for a reply after it (the oldest sent first). To be done: the
// decisions (they hold the agent up), then images and sites (the person does them at once), then letters and the
// family, then the rest; the items of one place together, where its first stands; within, the priority, then the age.
// In a research of several lines what is off them, helping none (`offLine`, as the queue has it), comes after the rest
// of its place, and a place with nothing else after the others of its section.
// A task that waits for an archive's permission while its question waits is no item of its own: it is one of the
// question's `tasks` — nothing counted twice. A task that waits for images saved by hand from that archive stays an item
// of its own (the person can save them by hand, or talk about them, whatever the question): in the question's `tasks`
// too, as what the decision touches, yet each task one item at most.

import { asideFiles, awaitedMissing, inboxState, inboxWaitOf, type AsideFile, type InboxState } from "./inboxwait.ts";
import { imagesAside } from "./putoff.ts";
import { pageToSave } from "./imagepages.ts";
import { bookOfTask } from "./books.ts";
import fs from "node:fs";
import path from "node:path";
import { CHECK_ANSWERS, type Conflict, type Family, type House, type Hypothesis, type Person, type Place, type RecordSet, type Repository, type Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { takeBackWait } from "./takeback.ts";
import { handReasons, type HandWhy } from "./archivesview.ts";
import { byHandOf, type ByHand } from "./signedwait.ts";
import { ownSiteElsewhere } from "./catalogs.ts";
import { SENDABLE, firstUrlIn, institutionGroup, sentDay, taskUrlOf, repoAtHost, waitGroupOf, waitKindOf, waitPhaseOf, type WaitGroup, type WaitKind, type WaitPhase } from "./waitkind.ts";
import { archiveQuestions, archiveWaitingItems, levelWords } from "./archiveasks.ts";
import type { PendingQuestion } from "./terms.ts";
import { onHost } from "./archivewait.ts";
import { storiesToApprove } from "./stories.ts";
import { missingKey, missingWaiting, receivedPending, type MissingWaiting, type Received } from "./sync.ts";
import { tuneQuestions, type Question } from "./tuneask.ts";
import { Settings } from "./config.ts";
import { censusHidden } from "./census.ts";
import { houseHidden, houseIndex, keyOfHouse, locateHandOf, type HouseIndex } from "./houses.ts";
import { aboutPeople, hypothesisPeople, scopes, type Scope } from "./directions.ts";
import { agentMoves, moveCommand, moveOffers, pickableInApp, type AgentMove, type MoveOffer } from "./hypolinks.ts";
import { offLineView, waitStanding, type BranchView } from "./offline.ts";
import { conflictTitle, displayName } from "./people.ts";
import { isArchive } from "./mode.ts";
import { claimsForApp, conflictForApp, conflictsToDecide } from "./conflicts.ts";
import { phrase } from "./phrases.ts";
import { actsAsArchive } from "./state.ts";
import { forPerson } from "./taskreview.ts";
import { isDemo } from "./mode.ts";
import { placeQuestions, type PlaceAsked } from "./placesview.ts";
import { provenReviewSince, provenToReview, type ProvenLeft } from "./provenfix.ts";
import { proposalJson } from "./proposal.ts";
import { ui } from "../cli/ui.ts";
import { humanDay, whoSaid } from "../cli/human.ts";
import { UsageError } from "./errors.ts";
import { auditOf, audited, bookIndex, type BookIndex } from "./taskaudit.ts";
import { waitGains } from "./waitgain.ts";
import { agentSaveWait, type AgentSaveWait } from "./ownsave.ts";
import { allSaves, savedNothing, type SaveRecord } from "./browser.ts";
import { heldTasks } from "./holdsview.ts";
import { retryOf, type RetryCache } from "./retry.ts";
import { runs } from "../cli/format.ts";
import { deletionsNoted, deletionsUntold, type Deletion } from "./deletions.ts";
import { missingItems } from "./missing.ts";
import { importOffers, type ImportOffer } from "./sendimport.ts";
import { idOrder } from "./idorder.ts";
import { askedSame, liesThere, resultsLeft } from "./handleft.ts";
import { handedGroups, handedLong, handedSaid, isHanded, type HandedSaid } from "./handover.ts";
import { addAll } from "./longlists.ts";

/** What waits: a task's kind, a question about an archive, a story, and the terminal's own (a send of the app, a question about the reading of scans). */
export type WaitingKind = WaitKind | "same" | "result-left" | "takeover" | "milder" | "story" | "send" | "tune" | "aside" | "conflict" | "place" | "branch" | "hypothesis" | "proven" | "transcript" | "import" | "deleted" | "missing" | "move" | "moved";
export type WaitSection = "decide" | "images" | "letter" | "family" | "web" | "other";
/** What a link of the Strom app does with an item (strom-research://task?…&do=): answer, a file to it, the request's text, the folder, sent, a conversation. */
export type WaitAction = "answer" | "file" | "note" | "folder" | "images" | "sent" | "chat";

/** The actions links do now (each one strom-research://task?…&do= takes). */
export const ACTIONS_OFFERED: readonly WaitAction[] = ["answer", "file", "note", "folder", "images", "sent", "chat"];

const SECTION: Record<string, WaitSection> = {
  permission: "decide",
  takeover: "decide",
  milder: "decide",
  check: "decide",
  story: "decide",
  send: "decide",
  tune: "decide",
  aside: "decide",
  conflict: "decide",
  hypothesis: "decide",
  // a child the person may move after a decision of a hypothesis (spec 194 K5.1)
  move: "decide",
  // a child an agent's decision moved (spec 194 K5.1, changed 2026-12-18): said, with Undo
  moved: "decide",
  // what a result of a task handed over left to the person (spec 201 V3): are two people one, the rest of it
  same: "decide",
  "result-left": "decide",
  deleted: "decide",
  missing: "decide",
  place: "decide",
  branch: "decide",
  proven: "decide",
  // a send of the Strom app that added many people as the person's own: did they come of a family tree? (1127)
  import: "decide",
  // a new wording proposed for a transcript the person read (core/proposal.ts): theirs to take or keep
  transcript: "decide",
  images: "images",
  letter: "letter",
  family: "family",
  web: "web",
};

/** The section of a kind (the app's chip): an unknown one is "other". */
export function sectionOf(kind: string): WaitSection {
  return SECTION[kind] ?? "other";
}

/** To be done: the decisions, then images and sites, then letters and the family, then the rest. */
const SECTION_RANK: Record<WaitSection, number> = { decide: 0, images: 1, web: 1, letter: 2, family: 2, other: 3 };
/** Among the decisions: the person's own edits first, the archives (they hold work up), then the rest. */
const DECIDE_RANK: Record<string, number> = { send: 0, conflict: 0, same: 0, hypothesis: 0, "result-left": 1, move: 0, moved: 0, permission: 1, takeover: 2, milder: 3, check: 4, story: 5, place: 5, branch: 5, proven: 5, aside: 4, tune: 6, transcript: 0, import: 0, deleted: 0, missing: 0 };

/** The actions each kind of task allows (those links do now: ACTIONS_OFFERED). */
function actionsOf(kind: WaitingKind, phase: WaitPhase, note: boolean, inbox: boolean): WaitAction[] {
  // images of a book (asked by their numbers, or a site with one book): sent from the app (images: PUT /media with
  // X-Strom-Task) or saved into its folder (folder) — only where the shared inbox is
  const all: WaitAction[] =
    (kind === "images" || kind === "web") && inbox
      ? ["answer", "images", "folder", "chat"]
      : kind === "images" || kind === "web" || kind === "check"
        ? ["answer", "chat"]
        : kind === "letter" || kind === "family" || kind === "other"
          ? ["answer", "file", ...(note ? (["note"] as const) : []), ...(phase === "todo" ? (["sent"] as const) : []), "chat"]
          : [];
  return all.filter((a) => ACTIONS_OFFERED.includes(a));
}

/**
 * A task the person may answer in the Strom app (POST /waiting/<T…> {"do": "answer"}): one whose item offers an answer —
 * never a check of a site (its answers are the terminal's: works, view, no) nor an archive's decision.
 */
export function answersInApp(t: Task): boolean {
  // a new wording proposed for a transcript is taken or kept (POST /sources/proposal), never answered
  // …nor one handed over (core/handover.ts): it is taken back, not answered
  if (t.state !== "waiting" || t.proposal || isHanded(t) || t.awaitsCheck || (t.awaitsPermission && !t.awaits)) return false;
  const kind = waitKindOf(t);
  return kind !== "check" && actionsOf(kind, "todo", false, false).includes("answer");
}

/** An item as the Strom app reads it (/status `waiting[]`): what the bridge sent before, and the fields of the groups. */
interface WaitingFields {
  id: string;
  what: string;
  on: string;
  at: string;
  kind: WaitingKind;
  section: WaitSection;
  group: WaitGroup;
  phase: WaitPhase;
  actions: WaitAction[];
}
export type WaitingJson = WaitingFields & { order: number } & Record<string, unknown>;
/** An item before its place in the order is known. */
type Unordered = Omit<Waiting, "item"> & { item: WaitingFields & Record<string, unknown> };

/** One thing that waits: the app's item, and what it is (for the terminal). */
/** A task by hand to set where a house stands (spec 145 T31 Z3): {house: its key as GET /houses gives it, houseDo: "locate"}. */
function locateItem(tree: Tree, t: Task, index: () => HouseIndex): { house?: string; houseDo?: "locate" } {
  const id = locateHandOf(t);
  const h = id ? tree.get<House>(id) : undefined;
  return h && !h.retracted ? { house: keyOfHouse(tree, h, index()), houseDo: "locate" } : {};
}

/** Why a task is a person's by hand (feature archives.sign.scope): what the task says itself, or the site it is at — and its archive as GET archives names it. */
export interface ByHandSaid {
  why: ByHand | HandWhy;
  archive?: string;
}

/** A house as a person reads it: its municipality and number, its name. */
export function houseName(tree: Tree, h: House): string {
  const p = tree.get<Place>(h.place);
  return `${p?.names[0]?.name ?? h.place} ${h.house}${h.name ? ` (${h.name})` : ""}`;
}

export interface Waiting {
  item: WaitingJson;
  task?: Task;
  question?: PendingQuestion;
  /** The person or couple whose story has a new version. */
  story?: string;
  send?: Received;
  tune?: Question;
  /** A file of a book's folder of the inbox set aside, not taken (B0408, B0374): which one is the image (the terminal). */
  aside?: AsideFile;
  /** An open conflict the person decides (the terminal). */
  conflict?: Conflict;
  /** A question of a place the research asks (core/placeid.ts): which of the candidates, the position, the facts' writing. */
  place?: PlaceAsked;
  /** A branch off the lines that grows: a line proposed for it (core/offline.ts). */
  branch?: BranchView;
  /** The facts a person made proven without the original record, waiting for a look (core/provenfix.ts): one item for all. */
  proven?: ProvenLeft[];
  /** A send of the Strom app that added many people as the person's own: whether they came of a family tree (1127). */
  importSend?: ImportOffer;
  /** What was deleted in the Strom app earlier and the research only noted (core/deletions.ts, 1222): one item for all. */
  deleted?: Deletion[];
  /** Many people a send of the Strom app lacks at once (core/missing.ts): one question of all of them. */
  missing?: MissingWaiting;
  /** A child the person may move after a decision of a hypothesis (spec 194 K5.1): the hypothesis and the move. */
  move?: { hypothesis: Hypothesis; offer: MoveOffer };
  /** A child an agent's decision moved (spec 194 K5.1): the hypothesis and the move, undone or left so by the person. */
  moved?: { hypothesis: Hypothesis; move: AgentMove };
  /** A hypothesis an agent proposes how to decide, or (the person deciding them) an open one with no proposal: the person decides it (the terminal). */
  hypothesis?: Hypothesis;
  /** Shown only in the terminal: the Strom app never gets it (/status `waiting` asks for none of these — TERMINAL_ONLY). */
  terminalOnly?: true;
}

/**
 * The options that add what only the terminal shows (the menu's What waits): the bridge never asks for them, so the
 * Strom app never shows them. Each item they add is marked `terminalOnly`; a new kind of the terminal's own goes here.
 * (The files of a book set aside — `aside` — are no longer among them: the bridge gives them apart, /status books.aside,
 * and the app decides them there — spec 175 K3.1. Never asked for in /status waiting: they would be there twice.)
 */
export const TERMINAL_ONLY = ["sends", "tune", "conflicts", "milder", "hypotheses", "hypothesesOpen"] as const satisfies readonly (keyof WaitingOptions)[];

/** Whether the Strom app shows a thing that waits too (its /status `waiting`): everything but the terminal's own. */
export function inApp(w: Waiting): boolean {
  return !w.terminalOnly;
}

/**
 * How many things wait, split as the Strom app counts them: all of them (the menu's count), those shown only in the
 * terminal, those in the app that wait for a reply (sent — the app counts only what is to do), and what is to do in
 * the app (its number: all − only here − sent), how much of that is off the lines (off; none: nothing).
 * A task handed over (core/handover.ts) waits for nobody here: counted only once it is long without a result (`handed`:
 * how many are not counted — the menu still leads to them).
 */
export function waitingSplit(all: Waiting[]): { all: number; here: number; sent: number; app: number; off?: number; handed?: number } {
  const items = all.filter((w) => !w.task || !isHanded(w.task) || ((w.item.handed as HandedSaid | undefined)?.remind ?? handedLong(w.task)));
  const here = items.filter((w) => !inApp(w)).length;
  const sent = items.filter((w) => inApp(w) && w.item.phase === "sent").length;
  const off = waitingCounts(items).offLine;
  const handed = all.length - items.length;
  return { all: items.length, here, sent, app: items.length - here - sent, ...(off ? { off } : {}), ...(handed ? { handed } : {}) };
}

/**
 * What is to do in the app, split by the lines (/status waitingCounts, feature waiting.offLine): the lines' work and what
 * has no task, and what is off the lines. Together the app's number (waitingSplit app).
 */
export function waitingCounts(items: Waiting[]): { todo: number; offLine: number } {
  const todo = items.filter((w) => inApp(w) && w.item.phase === "todo");
  const offLine = todo.filter(offLines).length;
  return { todo: todo.length - offLine, offLine };
}

/**
 * The line "Waiting: N" for the person (of the things, or of their count as kept: core/waitkept.ts): what of it is only here in the terminal and what waits for a reply, each said
 * on its own — the rest is the app's number; as it was only when neither is there (N is the app's number then). What is
 * to do off the lines is no part of N: said after it ("+ 5 off the lines"), as the Strom app does.
 */
export function waitingLine(lang: string, items: Waiting[] | ReturnType<typeof waitingSplit>, key: "ui.menu.waiting" | "ui.plan.waiting" = "ui.menu.waiting"): string {
  const s = Array.isArray(items) ? waitingSplit(items) : items;
  const parts = [...(s.here ? [ui(lang, "ui.waiting.split.here", { n: s.here })] : []), ...(s.sent ? [ui(lang, "ui.waiting.split.reply", { n: s.sent })] : [])];
  const n = s.all - (s.off ?? 0);
  const count = parts.length ? ui(lang, "ui.waiting.split", { n, parts: parts.join(", ") }) : String(n);
  return ui(lang, key, { count: s.off ? ui(lang, "ui.waiting.split.offline", { count, n: s.off }) : count });
}

export interface WaitingOptions {
  /** The shared folder (the inbox of images saved by hand). */
  shared?: string | undefined;
  /** Whether Claude Code does the research and is here (an archive's ways through the browser); asked only when needed. */
  claude?: () => boolean;
  /** The new versions of approved stories (the bridge: only for an app that shows them). Default: yes. */
  stories?: boolean;
  /** The stories of houses among them (spec 145 T4; the bridge: only for an app that shows them, APP_SHOWS_HOUSE_STORY). Default: yes. */
  houseStories?: boolean;
  /** The trees the Strom app sent, waiting in the inbox (the terminal). */
  sends?: boolean;
  /**
   * The tasks to look at again after a change of the tree (spec 194): one item, W-review, how many and the terminal's
   * command — the menu's What waits, and an app that does not show them itself (the bridge, APP_READS_REVIEW). Default: yes.
   */
  review?: boolean;
  /** The questions about the reading of scans that are due (the terminal): the settings to ask them with. */
  tune?: Settings;
  /** The files of the books' folders of the inbox set aside, not taken (the terminal; the app: /status books.aside — never here). */
  aside?: boolean;
  /** The open conflicts the person decides (the terminal; core/conflicts.ts conflictsToDecide). */
  conflicts?: boolean;
  /**
   * The open conflicts the person decides by side, for a Strom app that decides them itself (the bridge,
   * APP_DECIDES_HERE; spec 174 U3): shown in the app too, each with `take`, `fact` ("value", NAME, SEX, NPFX, NSFX, FAMC,
   * PERSON), `person` (for FAMC the child) and for PERSON `sides` {user, research}: keep|remove. One not decided by side
   * stays the terminal's (with conflicts).
   */
  conflictsApp?: true;
  /**
   * With conflictsApp, for a Strom app that decides a conflict between sources itself (APP_DECIDES_CLAIMS, spec 177): an
   * open one the person decides (where the terminal has it: an archive, a research waiting for its agent) shown in the
   * app too, with `claims` (how many), `fact` and `person` — no `take`.
   */
  claimsApp?: true;
  /** A connector's word that an archive allows more (the terminal). */
  milder?: boolean;
  /** The hypotheses an agent proposes how to decide: the person decides each (the terminal; strom hypothesis propose). */
  hypotheses?: boolean;
  /**
   * With hypotheses: the open hypotheses with no proposal too, the person did not leave open (strom hypothesis decide
   * --keep-open) — where the person decides them (hypotheses.decide person; the terminal).
   */
  hypothesesOpen?: boolean;
  /**
   * The hypotheses for a Strom app that decides them by a pick (the bridge, APP_DECIDES_HYPOTHESES; spec 074 V13): the
   * same as the menu's — the agent's proposals, and with open the open ones with no proposal the person did not leave
   * open —, shown in the app too, each with its first person, the variant proposed ("none": none holds) and pick (a pick
   * of a variant there decides it; else its whole screen here).
   */
  hypothesesApp?: { open: boolean };
  /**
   * The children a decision of a hypothesis offers to move (spec 194 K5.1): items kind "move" (the menu; a Strom app that
   * shows them, APP_SHOWS_MOVE), or for an older app kind "other" with the sentence and the terminal's command.
   */
  moves?: "move" | "other";
  /**
   * Many people a send of the Strom app lacks at once (core/missing.ts): always an item kind "missing" — but for an app
   * before APP_ASKS_MISSING kind "other", with the sentence and the terminal's command.
   */
  missing?: "other";
  /**
   * What the results of tasks handed over left to the person (the bridge, spec 201 V3): kinds same and result-left for a
   * Strom app that shows them (APP_SHOWS_HANDOVER); for an older one the rest of a result as an item "other" with the
   * terminal's command, and the question of two people as the hypothesis it is.
   */
  handover?: "app" | "other";
  /** The research's directions, when the caller has them. */
  scopes?: Scope[];
  /**
   * How each task's wait is written, checked (the bridge, feature tasks.audit; core/taskaudit.ts): an item whose wait
   * strom finds not as it needs it, and the person did not keep as it is, carries `audit` {kinds, fix, stamp}.
   */
  audit?: boolean;
  /**
   * What helps most (the bridge, feature waiting.gain; strom task list --order gain; core/waitgain.ts): an item with
   * tasks behind it whose dealing with grows the tree carries `gain` {score, says, parts} — the order stays as it is.
   */
  gain?: boolean;
}

/** A file of the tree's notes/ a task's words name: "notes/" where no path or word goes on before it, up to a space or ),;. */
const NOTES_PATH_RE = /(?<![\p{L}\p{M}\p{N}_.\/\\-])notes[\/\\][^\s),;]+/gu;

/** A file there (not a folder), never an error. */
function isFileAt(file: string): boolean {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}

/**
 * The parts of a path of a file in the research's folder as they are on its disk: as written, else in the other form
 * of its letters (NFC/NFD) — a file system that keeps names as given (NTFS, ext4) has an "ž" typed on a Mac as another
 * name; the path itself is never normalized. None there: undefined.
 */
export function fileAsOnDisk(root: string, parts: string[], isFile: (file: string) => boolean = isFileAt): string[] | undefined {
  for (const form of [parts, parts.map((p) => p.normalize("NFC")), parts.map((p) => p.normalize("NFD"))]) if (isFile(path.join(root, ...form))) return form;
  return undefined;
}

/**
 * The request's text a task waits with (strom task wait --request): a file of the research's notes/ that is there — no
 * absolute path, no way out of notes/ — as it is on the disk (fileAsOnDisk: the path given, else its other form of
 * letters), parts joined with /.
 */
export function requestPath(root: string, given: string, id: string, isFile: (file: string) => boolean = isFileAt): string {
  const raw = given.trim();
  const parts = raw.split(/[\\/]+/u);
  if (!raw || path.isAbsolute(raw) || /^[A-Za-z]:/u.test(raw) || parts[0] !== "notes" || parts.length < 2 || parts.some((p) => p === ".." || p === "."))
    throw new UsageError(`--request takes a file of the tree's notes/, as notes/<file>.md — not "${raw}"`, { hint: `save the request's text first (notes/request-<what>.md), then strom task wait ${id} … --request notes/request-<what>.md` });
  const file = fileAsOnDisk(root, parts, isFile);
  if (!file) throw new UsageError(`--request: no file ${raw} in this tree`, { hint: `save the request's text there first, then name it again`, code: "task.request-missing" });
  return file.join("/");
}

/** A file of the research's notes/ as written (a/b or a\b), when it is one: no absolute path, no way out of notes/. */
function notesFile(tree: Tree, written: string): string | undefined {
  const parts = written.split(/[\\/]+/u);
  if (parts[0] !== "notes" || parts.length < 2 || parts.some((p) => !p || p === "." || p === "..")) return undefined;
  return fileAsOnDisk(tree.root, parts)?.join("/");
}

/**
 * The request's text of a task: the file `strom task wait --request` gave it, else — a task that waited before it could
 * say so — the first file of the research's notes/ its waitingOn, then its what names, when it is there. The path as
 * written (relative to the research's folder); nothing written.
 */
export function requestNote(tree: Tree, t: Task): string | undefined {
  const own = t.wait?.note;
  if (own) {
    const file = path.resolve(tree.root, own);
    const rel = path.relative(tree.root, file);
    if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) {
      try {
        if (fs.statSync(file).isFile()) return own;
      } catch {
        // not there: what its words name
      }
    }
  }
  for (const text of [t.waitingOn ?? "", t.what]) {
    for (const m of text.matchAll(NOTES_PATH_RE)) {
      const raw = m[0];
      // a sentence's end or quotes after the path are no part of it — unless a file is named so
      const bare = raw.replace(/[.:!?"'\u201C\u201D\u2019\u00BB\]]+$/u, "");
      const found = notesFile(tree, raw) ?? (bare !== raw ? notesFile(tree, bare) : undefined);
      if (found) return found;
    }
  }
  return undefined;
}

/** The file of the request's text of a task (requestNote), only when it is there, in the research's folder. */
export function requestFile(tree: Tree, t: Task): string | undefined {
  const note = requestNote(tree, t);
  return note ? path.resolve(tree.root, note) : undefined;
}

/**
 * The request texts of tasks joined for one e-mail — each file once (the same file named by several tasks, by another
 * spelling of its path too): the text, the files, the tasks asked about. The bridge's GET /group/<key>/note and the
 * menu's "the text of all requests at once" say the same.
 */
export function requestTexts(tree: Tree, tasks: Task[]): { text: string; notes: string[]; tasks: string[] } {
  const notes: string[] = [];
  const texts: string[] = [];
  const seen = new Set<string>();
  for (const t of tasks) {
    const note = requestNote(tree, t);
    if (!note) continue;
    const file = path.resolve(tree.root, note);
    let real = file;
    try {
      real = fs.realpathSync(file);
    } catch {
      // read as named
    }
    if (seen.has(real)) continue;
    seen.add(real);
    notes.push(note);
    texts.push(fs.readFileSync(file, "utf8").replace(/^﻿/, "").trim());
  }
  return { text: texts.join("\n\n-----\n\n"), notes, tasks: tasks.map((t) => t.id) };
}

/**
 * The folder of a task's images saved by hand (core/inboxwait.ts): where, how many of the images it asked for are
 * there (registered, or lying in the folder), how many it wants, which are missing, why the files there cannot be taken.
 * A site the person looks at for the one book of its task has the book's folder too (`want` 0: which images not known).
 */
export function inboxOf(tree: Tree, shared: string | undefined, t: Task): InboxState | undefined {
  return inboxState(tree, shared, t);
}

/**
 * A task's inbox as the app reads it: of the images asked for how many are there (have) of how many (want — none when
 * which ones is not known), those missing (at most 50, in order), the book (its title, for the eye) and the images asked
 * for as said (57–58); the folder (dir) and what lies there for the terminal's menu. Which ones not known: the book's
 * next free number (next) — what a file with no number in its name is given, the app's number offered (K044).
 */
function inboxJson(tree: Tree, t: Task, st: InboxState): Record<string, unknown> {
  const { want, missing, next, ...rest } = st;
  const book = tree.get<RecordSet>(st.recordset);
  const title = book?.title ? [...book.title] : [];
  return {
    ...rest,
    ...(want ? { want } : { next }),
    missing: missing.slice(0, 50),
    ...(title.length ? { book: title.length > 120 ? `${title.slice(0, 119).join("")}…` : title.join("") } : {}),
    ...((images) => (images ? { images } : {}))(t.awaits?.images ?? imagesAside(t)?.images),
  };
}

/** Why a wait is a person's work by hand: what the task itself says, else its site (each site looked at once: `hands`). */
function byHandSaid(t: Task, kind: WaitKind, url: string | undefined, hands: () => ReturnType<typeof handReasons>): { byHand?: ByHandSaid } {
  const own = byHandOf(t) ?? (t.awaitsBrowser && !t.awaitsBrowser.names ? ("browser" as const) : undefined);
  const site = url && (own ? own !== "place" && own !== "browser" : kind === "images" || kind === "web" || kind === "check") ? hands()(url) : {};
  // (signed for its images alone: whatever else waits there is by hand for the reason it had before)
  const why = own ?? (kind === "images" ? undefined : site.beside) ?? site.why;
  return why ? { byHand: { why, ...(site.archive ? { archive: site.archive } : {}) } } : {};
}

/**
 * A task put aside over images its agent's browser did not save (Task.postponed), as an item of What waits for whoever
 * saves them by hand meanwhile (feature waiting.later): the same shape as one that waits for its images, its page that
 * of the first one missing. Asked for by its number alone: nothing waits for the person, so it is never among the items
 * nor in their counts, and reading it changes nothing. Undefined: no such task, or its book is gone.
 */
export function laterItem(tree: Tree, t: Task, shared: string | undefined): Record<string, unknown> | undefined {
  const wait = inboxWaitOf(tree, t);
  if (!wait?.later) return undefined;
  const p = imagesAside(t)!;
  const as: Task = { ...t, state: "waiting", awaits: { recordset: p.recordset, images: p.images, folder: wait.folder } };
  const inbox = inboxOf(tree, shared, t);
  const first = inbox?.missing[0] ?? awaitedMissing(tree, t, wait.want ?? [])[0] ?? wait.want?.[0];
  const url = first === undefined ? undefined : pageToSave(tree, p, first);
  return {
    id: t.id,
    what: t.what,
    on: t.parkedReason ?? "",
    at: t.updated,
    kind: "images",
    section: sectionOf("images"),
    group: waitGroupOf(tree, as, tree.lang),
    phase: "todo",
    priority: t.priority,
    ...(url ? { url } : {}),
    ...byHandSaid(t, "images", url, () => handReasons({ env: tree.env, tree, ...(shared ? { shared } : {}) })),
    ...(inbox ? { inbox: inboxJson(tree, t, inbox) } : {}),
    actions: inbox ? (["images", "folder"] satisfies WaitAction[]) : [],
    ...personOf(t),
    ...personsOf(tree, t),
    book: wait.recordset,
    ...detailOf(t),
  };
}

/** A task's where (its places to look, in order) and when it is done, as written — nothing empty (waiting.detail). */
function detailOf(t: Task): { where?: string[]; doneWhen?: string } {
  const where = (t.where ?? []).map((w) => w.trim()).filter(Boolean);
  const done = t.doneWhen?.trim();
  return { ...(where.length ? { where } : {}), ...(done ? { doneWhen: done } : {}) };
}

/** The one person a task is about (its subject names exactly one), for the app's badge on that person. */
function personOf(t: Task): { person?: string } {
  const people = t.subject.filter((id) => /^P\d{1,7}$/u.test(id));
  return people.length === 1 ? { person: people[0]! } : {};
}

/**
 * Every person a task is about (spec 150 U1, feature waiting.persons): its subject's people as the tree has them now
 * (one merged as a duplicate by the one it went into, one taken back left out), for the app's badge and count on each —
 * besides `person` (the one when it is one); none, no field.
 */
function personsOf(tree: Tree, t: Task): { persons?: string[] } {
  const out: string[] = [];
  for (const id of t.subject) {
    if (!/^P\d{1,7}$/u.test(id)) continue;
    let p = tree.get<Person>(id);
    for (let hops = 0; p?.mergedInto && hops < 10; hops++) p = tree.get<Person>(p.mergedInto);
    if (!p || p.type !== "person" || p.retracted) continue;
    if (!out.includes(p.id)) out.push(p.id);
  }
  return out.length ? { persons: out } : {};
}

/**
 * The archive of a host: the research's own (its address, or a book's there), else the host itself. `ownOnly` (a level
 * strom keeps of a site): never the archive of a book that only has its address there while the archive has a site of
 * its own — the question is about that other site (B100).
 */
function archiveGroup(tree: Tree, host: string, title: string | undefined, ownOnly = false): WaitGroup {
  const hostOf = (u: string | undefined) => (u && URL.canParse(u) ? new URL(u).hostname.toLowerCase() : undefined);
  const repos = tree.list<Repository>("repository").filter((r) => !r.retracted && !r.mergedInto);
  const sets = tree.list<RecordSet>("recordset").filter((x) => !x.retracted && !x.mergedInto);
  // the research's archive at that site or another site of the same archive, else the archive strom knows of it
  const r = repoAtHost(repos, sets, host, hostOf, onHost);
  const bare = host.toLowerCase().replace(/^www\./u, "");
  if (r && !(ownOnly && ownSiteElsewhere(r, bare))) return { key: `repo:${r.id}`, name: r.name, kind: "archive", ...(r.url && /^https?:\/\//iu.test(r.url) ? { url: r.url } : {}) };
  return institutionGroup(bare) ?? { key: `host:${bare}`, name: title ?? bare, kind: "web" };
}

/**
 * What a wait for images of the agent's own browser says, as it is now (computed, so a wait written by an older strom —
 * "to be allowed in the browser" — says it too): its session saves them, or the saving stopped at its first image
 * missing and goes on by itself. Never a thing for the person: that is written only once every try saved nothing
 * (core/saveagain.ts), its saves gone then.
 */
function ownSaveSaid(tree: Tree, own: AgentSaveWait, held: boolean): string {
  const b = tree.get<RecordSet>(own.recordset);
  const book = b ? `${b.id} ${b.title}` : own.recordset;
  const first = own.saves.find((r) => r.n === own.missing[0]) ?? own.saves[0]!;
  return phrase(tree.lang, held ? "browser.wait" : "browser.wait.goes", { images: runs(own.missing), book, url: first.url, n: String(own.missing[0]) });
}

/**
 * What a waiting task says to the person (strom's terminal lines): a wait for images of the agent's own browser as it is
 * now, else what was written.
 */
export function waitOnNow(tree: Tree, t: Task, saves?: SaveRecord[]): string {
  const own = t.awaits ? agentSaveWait(tree, t, saves) : undefined;
  return own ? ownSaveSaid(tree, own, heldTasks(tree).has(t.id)) : (t.waitingOn ?? "");
}

/**
 * A wait for images of the agent's own browser as strom task show says it (1130): computed as strom media add --inbox
 * --waiting decides it, never the text an older strom wrote ("to be allowed" for a save that saved nothing): the
 * agent's own work, its session at it or the next one. Undefined: no such wait, the written text stays.
 */
export function ownWaitNow(tree: Tree, t: Task): { on: string; agent: boolean; again: number[] } | undefined {
  const own = t.awaits ? agentSaveWait(tree, t) : undefined;
  if (!own) return undefined;
  const held = heldTasks(tree).has(t.id);
  const every = allSaves(tree.root);
  const again = held ? [...new Set(own.saves.filter((r) => savedNothing(r, every)).map((r) => r.n))].sort((x, y) => x - y) : [];
  return { on: ownSaveSaid(tree, own, held), agent: true, again };
}

/**
 * The tasks whose images the agent's own browser saves (strom media save) — the agent's work, none of them waiting for
 * the person (not in waitingFor, nor in a count of what waits): an open session holds them, or the next one goes on
 * (core/retry.ts resumeStoppedSaves). One the browser held back as well: tried again later, the person's only when
 * every try saved nothing. In an archive no agent goes on: none.
 */
export function savedByAgentNow(tree: Tree, tasks: Task[] = tree.list<Task>("task")): Set<string> {
  const out = new Set<string>();
  const waiting = tasks.filter((t) => t.state === "waiting" && t.awaits);
  if (!waiting.length) return out;
  const saves = allSaves(tree.root);
  if (!saves.length || actsAsArchive(tree)) return out;
  for (const t of waiting) if (agentSaveWait(tree, t, saves)) out.add(t.id);
  return out;
}

/** Everything that waits for the person, ordered (see the top of this file). */
export function waitingFor(tree: Tree, o: WaitingOptions = {}): Waiting[] {
  const lang = tree.lang;
  const out: Unordered[] = [];
  // an archive's images that wait for the person's decision, the connectors taken over to confirm: the app shows them,
  // the person decides in the terminal its link opens (archive&host=)
  const questions = archiveQuestions(tree);
  const standing = new Set<string>();
  // of an archive's trouble (no browser, a refusal): its tasks that wait for images by hand too — one item, the archive's
  const troubled = new Set<string>();
  for (const x of archiveWaitingItems(tree, o.shared, o.claude ?? (() => false))) {
    const q = questions.find((p) => p.key === x.id);
    const kind = x.kind as "permission" | "takeover";
    const group: WaitGroup =
      kind === "permission" ? archiveGroup(tree, String(x.host), typeof x.title === "string" ? x.title : undefined, String(x.id).startsWith("floor:")) : { key: "connectors", name: phrase(lang, "wait.group.connectors"), kind: "other" };
    if (kind === "permission" && Array.isArray(x.tasks)) for (const id of x.tasks) (standing.add(String(id)), q?.trouble && troubled.add(String(id)));
    out.push({ ...(q ? { question: q } : {}), item: { ...(x as { id: string; what: string; on: string; at: string }), kind, section: "decide", group, phase: "todo", actions: [] } });
  }
  // an archive (a research waiting for its agent too) asks the person nothing: none waits (put aside at its next write, settleArchive); a task that waits for
  // an archive's permission whose question waits is one of the question's tasks, never an item of its own — one that
  // waits for images saved by hand stays an item
  // census records off: their tasks held, none of them waits for the person; on: the proposal to turn them on is done (spec 106)
  const censusHide = censusHidden(new Settings(tree.env, {}).census(tree.config));
  // the history of the houses off: its tasks raised by themselves held, none of them waits for the person (spec 030 part 2)
  const houseHide = houseHidden(tree, new Settings(tree.env, {}).houses(tree.config));
  const asArchive = actsAsArchive(tree);
  const tasks = asArchive ? [] : tree.list<Task>("task").filter((t) => t.state === "waiting" && !(t.awaitsPermission && !t.awaits && standing.has(t.id)) && !(t.awaits && !t.awaitsCheck && troubled.has(t.id)) && !censusHide(t) && !houseHide(t));
  let all = o.scopes;
  // where each stands among the lines, as the queue has it: worked out once for all of them (core/offline.ts)
  let stands: ReturnType<typeof waitStanding> | undefined;
  const placed = (t: Task) => (stands ??= waitStanding(tree, (all ??= scopes(tree)), new Settings(tree.env, {}).offLine(tree.config)))(t);
  // the books of the research, read once for every wait checked
  let books: BookIndex | undefined;
  // the houses of the facts, read once for every task that places a house on the map
  let houses: HouseIndex | undefined;
  // the saves of the agent's browser and the tasks open sessions hold, read once when a task needs them
  let saves: SaveRecord[] | undefined;
  let holders: Map<string, unknown> | undefined;
  // why a site is by hand, each looked at once (spec 211 §5)
  let hands: ReturnType<typeof handReasons> | undefined;
  const byHand = (t: Task, kind: WaitKind, url: string | undefined) => byHandSaid(t, kind, url, () => (hands ??= handReasons({ env: tree.env, tree, ...(o.shared ? { shared: o.shared } : {}) })));
  // what returning a task to the agent reads (spec 089), once for all
  const rc: RetryCache = { shared: o.shared };
  // the sample research (strom demo, spec 143 K2.2): an agent may work on it, but nothing offers one — no chat with the
  // agent on an item, no return to the agent (an app that knows nothing of a sample shows no such button either)
  const demo = isDemo(tree.config);
  const groups = handedGroups(tree);
  for (const t of tasks) {
    // handed over to another person or computer (core/handover.ts): to whom and since when, nothing to do on it here.
    // An app that knows no such kind shows it among what waits for a reply (phase sent), with no button (no actions)
    const handed = handedSaid(t, Date.now(), groups);
    if (handed) {
      out.push(handedTask(tree, t, handed, placed(t)));
      continue;
    }
    // a new wording proposed for a transcript the person read: the proposal and the transcript now, taken or kept in
    // the app (POST <token>/sources/proposal) or at the terminal its link opens
    if (t.proposal) {
      const proposal = proposalJson(tree, t);
      const at = placed(t);
      out.push({
        task: t,
        item: {
          id: t.id,
          what: t.what,
          on: t.waitingOn ?? "",
          at: t.updated,
          kind: "transcript",
          section: "decide",
          group: { key: "transcripts", name: phrase(lang, "wait.group.transcripts"), kind: "other" },
          phase: "todo",
          priority: t.priority,
          choices: ["proposal", "keep"],
          ...(proposal ? { proposal } : {}),
          actions: [],
          // in a research of several lines: where its task stands among them
          ...(at.why || at.offLine ? at : {}),
        },
      });
      continue;
    }
    // images its agent's browser saves: the agent's work, nothing for the person (1124; core/saveagain.ts)
    const own = t.awaits ? agentSaveWait(tree, t, (saves ??= rc.saves ??= allSaves(tree.root))) : undefined;
    if (own && !asArchive) continue;
    const kind = waitKindOf(t);
    const group = waitGroupOf(tree, t, lang);
    const phase = SENDABLE.includes(kind) ? waitPhaseOf(t) : "todo";
    const note = requestNote(tree, t);
    const url = taskUrlOf(tree, t, group);
    const to = t.wait?.to?.trim() || (group.kind === "office" ? group.name : undefined);
    const inbox = inboxOf(tree, o.shared, t);
    // its book (spec 105: the app's groups by book): the one it waits for, else the one its where names
    const book = bookOfTask(tree, t);
    const audit = o.audit && audited(t) ? auditOf(tree, t, { shared: o.shared, index: (books ??= bookIndex(tree)) }) : undefined;
    const retry = demo ? undefined : retryOf(tree, t, rc, { group, url });
    out.push({
      task: t,
      item: {
        id: t.id,
        what: t.what,
        on: own ? ownSaveSaid(tree, own, false) : (t.waitingOn ?? ""),
        // since when it waits: its last change is the one that made it wait
        at: t.updated,
        kind,
        section: sectionOf(kind),
        group,
        phase,
        ...(phase === "sent" && t.sent ? { sentAt: t.sent.at, sentDay: sentDay(t.sent.at) } : {}),
        priority: t.priority,
        ...(url ? { url } : {}),
        ...byHand(t, kind, url),
        // a check of a site only the person sees: the answers (given in the terminal its link opens: task&do=check)
        ...(kind === "check" ? { choices: [...CHECK_ANSWERS] } : {}),
        // a task of an instruction asks to take back facts or records (feature task.takeBack): which, the Yes and No words
        ...((tb) => (tb ? { wait: tb } : {}))(takeBackWait(t, tree.lang)),
        ...(note ? { note } : {}),
        ...(to ? { to } : {}),
        ...(inbox ? { inbox: inboxJson(tree, t, inbox) } : {}),
        actions: actionsOf(kind, phase, !!note, !!inbox).filter((a) => !demo || a !== "chat"),
        ...personOf(t),
        ...personsOf(tree, t),
        // its direction, else the one it helps; in a research of several lines also how it helps, whether it is off
        // them and when it comes then, its branch, and why — as in the queue (feature waiting.offLine)
        ...placed(t),
        ...(book ? { book } : {}),
        // its wait not as strom needs it (and not kept as it is by the person): the codes, the fix strom can make
        // (whole, part, none — GET /waiting/<T…>/fix says it) and what it takes the task to be (POST "expect")
        ...(audit?.findings.length && !audit.kept ? { audit: { kinds: audit.findings.map((f) => f.kind), fix: audit.fix.can, stamp: audit.fix.stamp } } : {}),
        // images the agent could manage alone now (spec 089): returned to it from What waits — why it waits now, its
        // images, returned before, whether it may be now (core/retry.ts)
        ...(retry ? { retry } : {}),
        // what the task names as where to look and when it is done, whole (feature waiting.detail, 1219): a list of
        // the manual tasks to be done needs no task opened one by one
        ...detailOf(t),
        // a task by hand to set where a house stands (spec 145 T31 Z3): the house's key, the app's map of it to set the point
        ...locateItem(tree, t, () => (houses ??= houseIndex(tree))),
      },
    });
  }
  if (o.milder)
    for (const q of questions.filter((p) => p.kind === "milder" && p.host && p.connector)) {
      const title = q.title ?? q.connector!;
      const what = ui(lang, "ui.archive.milder.item", { title, host: q.host!, to: levelWords(lang, q.to ?? "allowed"), from: levelWords(lang, q.from ?? "restricted") });
      out.push({ question: q, terminalOnly: true, item: { id: q.key, what, on: "", at: q.at, kind: "milder", section: "decide", group: archiveGroup(tree, q.host!, title), phase: "todo", actions: [], host: q.host!, connector: q.connector! } });
    }
  // a new version of an approved story: whose (a couple's: person and partner), since when
  if (o.stories !== false)
    for (const s of storiesToApprove(tree, { houses: o.houseStories !== false })) {
      const rec = tree.get<Person | Family | House>(s.id);
      if (!rec) continue;
      // a house's story (spec 145 T4): the house named, its key for the app — no person
      if (rec.type === "house") {
        out.push({
          story: rec.id,
          item: {
            id: rec.id,
            what: ui(lang, "ui.waiting.story.house", { house: houseName(tree, rec) }),
            on: "",
            at: s.at,
            kind: "story",
            section: "decide",
            group: { key: "stories", name: phrase(lang, "wait.group.stories"), kind: "other" },
            phase: "todo",
            actions: [],
            house: keyOfHouse(tree, rec),
          },
        });
        continue;
      }
      const people = rec.type === "family" ? rec.partners : [rec.id];
      const name = (id: string) => {
        const p = tree.get<Person>(id);
        return p ? displayName(p) : id;
      };
      out.push({
        story: rec.id,
        item: {
          id: rec.id,
          what: ui(lang, "ui.waiting.story", { who: people.map(name).join(" & ") }),
          on: "",
          at: s.at,
          kind: "story",
          section: "decide",
          group: { key: "stories", name: phrase(lang, "wait.group.stories"), kind: "other" },
          phase: "todo",
          actions: [],
          ...(people[0] ? { person: people[0] } : {}),
          ...(people[1] ? { partner: people[1] } : {}),
        },
      });
    }
  // the research's questions of places (which of the villages, the position against the records, the facts' writing):
  // answered by the person at once, nothing spent — the app (POST /places/answer) and the terminal; an archive asks none
  if (!actsAsArchive(tree))
    for (const a of placeQuestions(tree)) {
      const q = a.question;
      const name = a.place.names[0]?.name ?? a.place.id;
      const by = a.place.locating?.by ?? (a.place.coords ? "person" : undefined);
      out.push({
        place: a,
        item: {
          id: a.place.id,
          what: ui(lang, q.kind === "conflict" ? "ui.waiting.place.conflict" : q.kind === "form" ? "ui.waiting.place.form" : "ui.waiting.place.propose", { place: name }),
          // nothing it waits for (the person answers it now): how many people of its forms and their years are items
          // of their own, the one person to link to (feature waiting.place.persons, 1219)
          on: "",
          at: q.at,
          kind: "place",
          section: "decide",
          group: { key: "places", name: phrase(lang, "wait.group.places"), kind: "other" },
          phase: "todo",
          actions: ["answer"],
          place: a.place.id,
          forms: a.forms,
          persons: a.persons,
          ...(a.person ? { person: a.person } : {}),
          ...(a.years ? { years: a.years } : {}),
          question: q.kind,
          ...(q.candidates?.length ? { candidates: q.candidates } : {}),
          ...(q.kind === "conflict" ? { current: q.current ?? (a.place.coords ? { lat: a.place.coords.lat, lon: a.place.coords.lon } : undefined), ...(by ? { by } : {}) } : {}),
          ...(q.kind === "form" && q.change ? { change: q.change } : {}),
          ...(q.why ? { why: q.why } : {}),
        },
      });
    }
  // a branch off the lines that grows: a line proposed for it (K7.0 d) — computed now, nothing written until answered
  if (!actsAsArchive(tree))
    for (const b of offLineView(tree, o.tune ?? new Settings(tree.env, {}), o.scopes)?.branches.filter((x) => x.grows) ?? []) {
      const p = tree.get<Person>(b.person);
      const at = b.tasks.map((t) => t.created).sort().pop() ?? "";
      out.push({
        branch: b,
        item: {
          id: `W-${b.id}`,
          what: ui(lang, "ui.waiting.branch", { who: p ? displayName(p) : b.person, tasks: b.tasks.length, persons: b.persons.length }),
          on: "",
          at,
          kind: "branch",
          section: "decide",
          group: { key: "branches", name: phrase(lang, "wait.group.branches"), kind: "other" },
          phase: "todo",
          actions: ["answer"],
          branch: b.id,
          person: b.person,
          ...(b.nearest ? { research: b.nearest } : {}),
          tasks: b.tasks.length,
          persons: b.persons.length,
        },
      });
    }
  // the facts a person made proven without the original record (strom's fix left them as they are): one item with their
  // count — kept proven, or made probable, the person's answer alone; an archive asks none
  if (!actsAsArchive(tree)) {
    const proven = provenToReview(tree);
    if (proven.length)
      out.push({
        proven,
        item: {
          id: "W-proven",
          what: ui(lang, "ui.waiting.proven", { n: proven.length }),
          on: "",
          at: provenReviewSince(tree),
          kind: "proven",
          section: "decide",
          group: { key: "proven", name: phrase(lang, "wait.group.proven"), kind: "other" },
          phase: "todo",
          actions: [],
          count: proven.length,
          facts: proven.map((p) => p.event),
        },
      });
  }
  // the tasks a change of the tree marked to look at again (spec 194 Q7): one item — none in an archive (nobody works there)
  if (o.review !== false && !actsAsArchive(tree)) {
    // (where the agent decides, those its run has or is due to have wait for nobody: spec 194 K6.6)
    const marked = forPerson(tree, tree.list<Task>("task").filter((t) => !t.retracted && t.review && t.state !== "done" && t.state !== "dropped"));
    if (marked.length)
      out.push({
        item: {
          id: "W-review",
          what: phrase(lang, "review.waiting", { n: marked.length }),
          on: "",
          at: marked.map((t) => t.review!.at).sort().pop() ?? "",
          kind: "other",
          section: "decide",
          group: { key: "review", name: phrase(lang, "wait.group.review"), kind: "other" },
          phase: "todo",
          actions: [],
          count: marked.length,
        },
      });
  }
  // a send of the Strom app that added many people as the person's own (an older app marked no import): did they come
  // of a family tree taken over — an import, a merge in the app? (1127; sync.importAsk) The person's data, no agent and
  // no network: asked in an archive too
  addAll(out, importItems(tree));
  // what was deleted in the app earlier and an older strom only noted (1222): the person's, never in an archive
  addAll(out, deletedItems(tree));
  // many people a send of the app lacks at once: one question of all of them, in an archive too (archiveWaiting)
  addAll(out, missingAskedItems(tree, o.missing));
  // what the Strom app sent on its own, waiting to be written or thrown away: the person's own edits
  if (o.sends)
    for (const r of receivedPending(tree.root))
      out.push({
        send: r,
        terminalOnly: true,
        item: {
          id: r.intake,
          // counted by its writer (Received.counting): no number yet, never "0 changes"
          what: r.counting ? ui(lang, "ui.waiting.sent.counting", { day: humanDay(r.at, lang), time: r.at.slice(11, 16) }) : ui(lang, "ui.waiting.sent", { day: humanDay(r.at, lang), time: r.at.slice(11, 16), n: r.changes }),
          on: "",
          at: r.at,
          kind: "send",
          section: "decide",
          group: { key: "app", name: phrase(lang, "wait.group.app"), kind: "other" },
          phase: "todo",
          actions: [],
        },
      });
  // the open conflicts the person decides: their own edits against the research, every one where no agent works — one
  // decided by side shown in a Strom app that decides it (spec 174 U3: conflictsApp), with what it needs of it
  if (o.conflicts || o.conflictsApp) addAll(out, conflictItems(tree, o));
  // the hypotheses an agent proposes how to decide: only the person decides one (an archive says nothing of an agent) —
  // then, where the person decides them (hypotheses.decide person), the open ones with no proposal they did not leave
  // open: after the proposals (priority below theirs), until an agent proposes how to decide one
  // (the same for a Strom app that decides them by a pick: shown there too, with what it needs of each)
  const hyp = o.hypotheses ? { open: !!o.hypothesesOpen, app: false } : o.hypothesesApp ? { open: o.hypothesesApp.open, app: true } : undefined;
  if (hyp && !actsAsArchive(tree)) {
    // (one asked as a result was taken in is there by itself, kind same: never twice)
    const apart = new Set(o.handover === "app" ? askedSame(tree).map((x) => x.hypothesis.id) : []);
    const all = tree.list<Hypothesis>("hypothesis").filter((x) => !x.retracted && !x.mergedInto && !apart.has(x.id));
    const group = { key: "hypotheses", name: phrase(lang, "wait.group.hypotheses"), kind: "other" as const };
    const forApp = (h: Hypothesis) => {
      if (!hyp.app) return {};
      const person = aboutPeople(tree, h.subject)[0] ?? hypothesisPeople(tree, h)[0];
      const p = h.proposal;
      return { ...(person ? { person } : {}), ...(p ? { proposal: p.abandon || !p.variant ? "none" : p.variant } : {}), ...(pickableInApp(h) ? { pick: true } : {}) };
    };
    const only = hyp.app ? {} : { terminalOnly: true as const };
    for (const h of all.filter((x) => x.proposal).sort((a, b) => a.proposal!.at.localeCompare(b.proposal!.at) || idOrder(a.id, b.id)))
      out.push({
        hypothesis: h,
        ...only,
        item: { id: h.id, what: h.question, on: "", at: h.proposal!.at, kind: "hypothesis", section: "decide", group, phase: "todo", actions: [], ...forApp(h) },
      });
    if (hyp.open)
      for (const h of all.filter((x) => x.state === "open" && !x.proposal && !x.leftOpen).sort((a, b) => a.created.localeCompare(b.created) || idOrder(a.id, b.id)))
        out.push({
          hypothesis: h,
          ...only,
          item: { id: h.id, what: h.question, on: "", at: h.created, kind: "hypothesis", section: "decide", group, phase: "todo", actions: [], priority: -1, ...forApp(h) },
        });
  }
  if (o.handover) out.push(...handedItems(tree, o.handover, o.shared));
  // the children a decision offers to move: the person's own, till moved, left or the decision changed — and those an
  // agent's decision moved, till the person undoes the move or leaves it so
  if (o.moves) out.push(...moveItems(tree, o.moves));
  // the questions about the reading of scans only a person answers
  if (o.tune)
    for (const q of tuneQuestions(tree, o.tune).due)
      out.push({
        tune: q,
        terminalOnly: true,
        item: { id: q.id, what: q.text, on: q.why, at: q.asked, kind: "tune", section: "decide", group: { key: "tune", name: phrase(lang, "wait.group.tune"), kind: "other" }, phase: "todo", actions: [] },
      });
  // the files of the inbox set aside: which one is the image of its number, or which number is wrong — the person's
  if (o.aside && !actsAsArchive(tree))
    for (const a of asideFiles(tree, o.shared))
      out.push({
        // shown by the Strom app too (its /status books.aside, POST /books/aside): not the terminal's own (spec 175 K3.1)
        aside: a,
        item: {
          id: `aside:${a.folder}/${a.file}`,
          what: ui(lang, a.kind === "same" ? "ui.waiting.aside.same" : "ui.waiting.aside.other", { file: a.name, book: a.recordset, image: a.image ?? "?", media: a.media }),
          on: "",
          at: a.at,
          kind: "aside",
          section: "decide",
          group: { key: "aside", name: phrase(lang, "wait.group.aside"), kind: "other" },
          phase: "todo",
          actions: [],
        },
      });
  // one place, one name: the first said of it (an archive's question names it as the research knows the archive; its
  // tasks by their book's site would name it by the host)
  const names = new Map<string, string>();
  for (const x of out) if (!names.has(x.item.group.key)) names.set(x.item.group.key, x.item.group.name);
  for (const x of out) x.item.group = { ...x.item.group, name: names.get(x.item.group.key)! };
  // what helps most: worked out once for every item, the tasks behind each — a task's own (never a new wording of a
  // transcript: a decision, no work in a book; nor one handed over), an archive question's tasks
  if (o.gain) {
    const behind = (x: Unordered): Task[] =>
      x.task
        ? x.task.proposal || isHanded(x.task)
          ? []
          : [x.task]
        : x.item.kind === "permission" && Array.isArray(x.item.tasks)
          ? (x.item.tasks as unknown[]).map((id) => tree.get<Task>(String(id))).filter((t): t is Task => t?.type === "task")
          : [];
    const gains = waitGains(tree, out.map((x) => ({ id: x.item.id, tasks: behind(x) })), all);
    for (const x of out) {
      const g = gains.get(x.item.id);
      if (g) x.item = { ...x.item, gain: g };
    }
  }
  return ordered(out);
}

/**
 * The sends of the Strom app What waits asks about (1127): W-S-<I…>, the person's answer in the terminal (strom sync
 * as-import I… --apply | --own) or in the app (POST /waiting/W-S-I… {do: import|own}); with `only`, that send's alone.
 */
function importItems(tree: Tree, only?: string): Unordered[] {
  const lang = tree.lang;
  return importOffers(tree, new Settings(tree.env, {}).importAsk(tree.config), only).map((x) => ({
    importSend: x,
    item: {
      id: `W-S-${x.input}`,
      what: ui(lang, "ui.waiting.import", { day: humanDay(x.at, lang), n: x.persons }),
      on: "",
      at: x.at,
      kind: "import",
      section: "decide",
      group: { key: "app", name: phrase(lang, "wait.group.app"), kind: "other" },
      phase: "todo",
      actions: ["answer"],
      input: x.input,
      day: x.day,
      persons: x.persons,
      samples: x.samples,
    },
  }));
}

/**
 * What was deleted in the Strom app earlier and the research only noted (core/deletions.ts, 1222): W-D, one item for the
 * whole list, only while there is something to decide — in the terminal (strom sync deleted) or in the app (GET
 * /waiting/W-D/preview, POST /waiting/W-D {do: take|keep|undo}).
 */
function deletedItems(tree: Tree): Unordered[] {
  const deleted = deletionsNoted(tree);
  if (!deleted.length) return [];
  const more = deletionsUntold(tree);
  return [
    {
      deleted,
      item: {
        id: DELETED_ITEM,
        what: `${ui(tree.lang, "ui.waiting.deleted", { n: deleted.length })}${more ? ` ${ui(tree.lang, "ui.wait.deleted.more", { n: more })}` : ""}`,
        on: "",
        at: deleted[0]!.sentAt,
        kind: "deleted",
        section: "decide",
        group: { key: "app", name: phrase(tree.lang, "wait.group.app"), kind: "other" },
        phase: "todo",
        actions: ["answer"],
        count: deleted.length,
      },
    },
  ];
}
/**
 * Many people a send of the Strom app lacks at once (core/missing.ts): W-N-I…, one item for all of them while the person
 * said nothing — in the terminal (strom sync missing) or in the app (GET /waiting/W-N-I…/preview, POST {do: keep|each|undo}).
 */
function missingAskedItems(tree: Tree, as?: "other"): Unordered[] {
  const w = missingWaiting(tree);
  if (!w) return [];
  const what = ui(tree.lang, "ui.waiting.missing", { count: w.people.length, of: w.of });
  const group = { key: "app", name: phrase(tree.lang, "wait.group.app"), kind: "other" as const };
  const id = missingKey(w.input);
  return [
    {
      missing: w,
      item:
        as === "other"
          ? { id, what: `${what}: strom sync missing ${w.input}`, on: "", at: w.at, kind: "other", section: "other", group, phase: "todo", actions: [] }
          : { id, what, on: "", at: w.at, kind: "missing", section: "decide", group, phase: "todo", actions: ["answer"], input: w.input, day: w.at.slice(0, 10), count: w.people.length, of: w.of, samples: missingItems(tree, w, 3).map(({ id: person, name }) => ({ id: person, name })) },
    },
  ];
}
/** The one item of the deletions noted. */
export const DELETED_ITEM = "W-D";

/** The send What waits asks about by its item (W-S-I…), while it waits; none: answered, or no longer asked. */
export function importWaiting(tree: Tree, id: string): Waiting | undefined {
  const m = /^W-S-(I\d+)$/iu.exec(id.trim());
  if (!m) return undefined;
  return ordered(importItems(tree, m[1]!.toUpperCase()))[0];
}

/**
 * The open conflicts the person decides (core/conflicts.ts conflictsToDecide): with conflicts every one (one the app does
 * not decide the terminal's alone), with conflictsApp those a Strom app decides, with what it needs of each.
 */
function conflictItems(tree: Tree, o: Pick<WaitingOptions, "conflicts" | "conflictsApp" | "claimsApp">): Unordered[] {
  // what an agent proposed of it (core/taskdecide.ts): an archive says nothing of any
  const proposed = !isArchive(tree);
  const out: Unordered[] = [];
  for (const c of conflictsToDecide(tree)) {
    const app = o.conflictsApp ? (conflictForApp(tree, c) ?? (o.claimsApp ? claimsForApp(tree, c) : undefined)) : undefined;
    if (!app && !o.conflicts) continue;
    out.push({
      conflict: c,
      ...(app ? {} : { terminalOnly: true as const }),
      item: { id: c.id, what: conflictTitle(tree, c), on: "", at: c.created, kind: "conflict", section: "decide", group: { key: "conflicts", name: phrase(tree.lang, "wait.group.conflicts"), kind: "other" }, phase: "todo", actions: [], ...app, ...(proposed && c.weighed ? { proposal: c.weighed } : {}) },
    });
  }
  return out;
}

/** A task handed over, waiting for its result: to whom, since when. */
function handedTask(tree: Tree, t: Task, handed: NonNullable<ReturnType<typeof handedSaid>>, placed: object = {}): Unordered {
  return {
    task: t,
    item: {
      id: t.id,
      what: t.what,
      on: t.waitingOn ?? "",
      at: t.updated,
      kind: "handed",
      section: "other",
      group: waitGroupOf(tree, t, tree.lang),
      phase: "sent",
      sentAt: t.sent?.at ?? t.updated,
      sentDay: handed.since,
      priority: t.priority,
      handed,
      actions: [],
      ...placed,
    },
  };
}

/** What the results taken in left to the person (core/handleft.ts): W-H-<H…> and W-R-<the result>. */
function handedItems(tree: Tree, as: "app" | "other", shared: string | undefined): Unordered[] {
  const group = { key: "handed", name: phrase(tree.lang, "wait.group.handed"), kind: "other" as const };
  const asked = as === "app" ? askedSame(tree) : [];
  return [
    ...asked.map(({ hypothesis: h, at, ...x }): Unordered => ({
      hypothesis: h,
      item: { id: `W-H-${h.id}`, what: h.question, on: "", at, kind: "same", section: "decide", group, phase: "todo", actions: [], hypothesis: h.id, ...x },
    })),
    ...resultsLeft(tree).map(({ result, task, tasks, from, at, items, file }): Unordered => {
      const what = ui(tree.lang, "ui.waiting.result", { task: tasks?.join(", ") ?? task, name: from.name, count: items });
      const id = `W-R-${result}`;
      if (as === "other") return { item: { id, what: `${what}: strom task accept <file>`, on: "", at, kind: "other", section: "other", group, phase: "todo", actions: [] } };
      return { item: { id, what, on: "", at, kind: "result-left", section: "decide", group, phase: "todo", actions: [], result, task, ...(tasks ? { tasks } : {}), from, items, ...(file && shared && liesThere(shared, file) ? { file } : {}) } };
    }),
  ];
}

/** The tasks handed over, in a research waiting for its agent: nothing else of its tasks is said there. */
function handedTasks(tree: Tree): Unordered[] {
  const groups = handedGroups(tree);
  return tree.list<Task>("task").flatMap((t) => {
    const handed = t.state === "waiting" ? handedSaid(t, Date.now(), groups) : undefined;
    return handed ? [handedTask(tree, t, handed)] : [];
  });
}

/**
 * What waits in an archive (a research waiting for its agent too) for the Strom app (its /status): the sends asked about
 * and the open conflicts the person decides there, as the terminal has them (spec 177 N1) — those the app decides
 * (conflictsApp: by side; with claimsApp a conflict between sources too); nothing of an agent, the rest is none there.
 */
export function archiveWaiting(tree: Tree, o: Pick<WaitingOptions, "conflictsApp" | "claimsApp" | "missing" | "handover" | "shared"> = {}): Waiting[] {
  return ordered([...(o.handover ? [...handedItems(tree, o.handover, o.shared), ...handedTasks(tree)] : []), ...importItems(tree), ...missingAskedItems(tree, o.missing), ...(o.conflictsApp ? conflictItems(tree, { conflictsApp: true, ...(o.claimsApp ? { claimsApp: true as const } : {}) }) : [])]);
}

/**
 * The moves of children the decided hypotheses offer (spec 194 K5.1): W-M-<H…>-<P…>, decided in the terminal (strom
 * hypothesis move) or in the Strom app (POST device/hypothesis/<H…>/move) — for an older app an item "other" saying the
 * command (`as`); with `only`, that item alone.
 */
function moveItems(tree: Tree, as: "move" | "other", only?: string): Unordered[] {
  const lang = tree.lang;
  const out: Unordered[] = [];
  for (const h of tree.list<Hypothesis>("hypothesis"))
    for (const offer of moveOffers(tree, h)) {
      const id = `W-M-${h.id}-${offer.person}`;
      if (only !== undefined && id !== only) continue;
      const what = ui(lang, "ui.waiting.move", { child: whoSaid(tree, offer.person), to: whoSaid(tree, offer.to), id: h.id, variant: h.chosen ?? "" });
      const group = { key: "hypotheses", name: phrase(lang, "wait.group.hypotheses"), kind: "other" as const };
      const at = h.decidedAt ?? h.updated;
      out.push({
        move: { hypothesis: h, offer },
        item:
          as === "move"
            ? { id, what, on: "", at, kind: "move", section: "decide", group, phase: "todo", actions: [], hypothesis: h.id, variant: h.chosen ?? "", person: offer.person, from: offer.from, to: offer.to, fromParents: offer.fromParents, toParents: offer.toParents }
            : { id, what: `${what}: ${moveCommand(h.id, offer)}`, on: "", at, kind: "other", section: "other", group, phase: "todo", actions: [] },
      });
    }
  // the children an agent's decision moved itself (spec 194 K5.1, changed 2026-12-18): W-MV-<H…>-<P…>, said with Undo
  // (strom hypothesis move --undo; POST device/hypothesis/<H…>/move do "undo") and Leave (--keep, do "keep")
  for (const h of tree.list<Hypothesis>("hypothesis"))
    for (const m of agentMoves(tree, h)) {
      const id = `W-MV-${h.id}-${m.person}`;
      if (only !== undefined && id !== only) continue;
      const what = ui(lang, "ui.waiting.moved", { child: whoSaid(tree, m.person), from: whoSaid(tree, m.from), to: whoSaid(tree, m.to), id: h.id, variant: h.chosen ?? "" });
      const group = { key: "hypotheses", name: phrase(lang, "wait.group.hypotheses"), kind: "other" as const };
      out.push({
        moved: { hypothesis: h, move: m },
        item:
          as === "move"
            ? { id, what, on: "", at: m.at, kind: "moved", section: "decide", group, phase: "todo", actions: [], hypothesis: h.id, variant: h.chosen ?? "", person: m.person, from: m.from, to: m.to, fromParents: m.fromParents, toParents: m.toParents }
            : { id, what: `${what}: ${moveCommand(h.id, m)} --undo`, on: "", at: m.at, kind: "other", section: "other", group, phase: "todo", actions: [] },
      });
    }
  return out;
}

/** The move What waits offers by its item (W-M-<H…>-<P…>), while it is offered — or a child an agent's decision moved (W-MV-…). */
export function moveWaiting(tree: Tree, id: string): Waiting | undefined {
  return ordered(moveItems(tree, "move", id))[0];
}

/** Whether an item's task is off the lines, helping none (as the queue says it; none in a research of one line). */
export function offLines(w: { item: Record<string, unknown> }): boolean {
  return w.item.offLine !== undefined;
}

/**
 * The items of one place together, where its first stands. What of a place is all off the lines in its section stands
 * there on its own: never drawn forward by the lines' work the same place has in another section.
 */
function together<T extends { item: { group: WaitGroup; section: WaitSection } & Record<string, unknown> }>(xs: T[]): T[] {
  const by = new Map<string, T[]>();
  const part = (x: T) => `${x.item.section} ${x.item.group.key}`;
  const ofLines = new Set(xs.filter((x) => !offLines(x)).map(part));
  for (const x of xs) {
    const k = ofLines.has(part(x)) ? `lines ${x.item.group.key}` : `off ${part(x)}`;
    if (!by.has(k)) by.set(k, []);
    by.get(k)!.push(x);
  }
  return [...by.values()].flat();
}

function ordered(xs: Unordered[]): Waiting[] {
  const prio = (x: { item: Record<string, unknown> }) => (typeof x.item.priority === "number" ? x.item.priority : 0);
  const todo = xs
    .filter((x) => x.item.phase === "todo")
    .sort(
      (a, b) =>
        SECTION_RANK[a.item.section] - SECTION_RANK[b.item.section] ||
        // off the lines after the lines' work and what has no task, within the section (spec 050 V2)
        Number(offLines(a)) - Number(offLines(b)) ||
        (a.item.section === "decide" ? (DECIDE_RANK[a.item.kind] ?? 4) - (DECIDE_RANK[b.item.kind] ?? 4) : 0) ||
        prio(b) - prio(a) ||
        a.item.at.localeCompare(b.item.at),
    );
  const sentAt = (x: { item: Record<string, unknown> }) => String(x.item.sentAt ?? x.item.at);
  const sent = xs.filter((x) => x.item.phase === "sent").sort((a, b) => Number(offLines(a)) - Number(offLines(b)) || sentAt(a).localeCompare(sentAt(b)));
  return [...together(todo), ...together(sent)].map((x, order) => ({ ...x, item: { ...x.item, order } }));
}

/** The other tasks that wait at the same place as this one, in the order of What waits (a conversation takes them up together). */
export function sameGroup(tree: Tree, task: Task, shared?: string): Task[] {
  const key = waitGroupOf(tree, task).key;
  return waitingFor(tree, { shared, stories: false })
    .filter((w) => w.task && w.task.id !== task.id && w.item.group.key === key)
    .map((w) => w.task!);
}
