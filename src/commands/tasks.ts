// task add · next · list · show · edit · start · done · park · wake · wait · drop
//
// A task is a contract: WHAT to find, WHERE to look (record sets or a clear
// description), WHY it matters, and WHEN it is done. A task without "where"
// is a wish; strom refuses it.

import { framesLeft } from "../core/regions.ts";
import { isSharedNumber } from "../core/sharednumber.ts";
import { detectAgent } from "../core/which.ts";
import { ownRun, reviewListing } from "./taskreview.ts";
import { openLikeDone, refuseDropPastReview } from "../core/taskreview.ts";
import { agentBrowserAdvice, bookBrowserArchive, browserState } from "../core/browserhelp.ts";
import { browserInNext, browserNext, browserNextSaid, sessionWithoutBrowser } from "../core/browsernext.ts";
import { browserFix, browserFixWords, type BrowserFix } from "../core/browserfix.ts";
import { lastTabOn } from "../core/chromehook.ts";
import { BY_HAND, byHandOf, triedAt } from "../core/signedwait.ts";
import { knownScreenOnly } from "../core/knownterms.ts";
import { knownTerms, troubleOver, wayOf } from "../core/terms.ts";
import { agentBrowser } from "../core/connector.ts";
import { loadUserConfig, saveUserConfig, Settings } from "../core/config.ts";
import { finishRegionOf, forHistory, refuseInHistorySession } from "../core/pastevents.ts";
import { opsLogs } from "../core/opslog.ts";
import fs from "node:fs";
import path from "node:path";
import { ui, type UIKey } from "../cli/ui.ts";
import { wordsFor } from "./people.ts";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { LIST_PAGE_MAX, lines, moreLine, paginate, runs, runsArg, table, truncate } from "../cli/format.ts";
import { UsageError } from "../core/errors.ts";
import { isCheckedId } from "../core/verifyfacts.ts";
import { ANSWER_MAX, CHECK_ANSWERS, TASK_LEVELS, type CheckAnswer, type PersonAnswer, type Input, type Lesson, type Note, type RecordSet, type Research, type Search, type OffLine, type Session, type Source, type Strategy, type Task } from "../core/model.ts";
import { create, csvOpt, listOpt, normId, requireRecord, update } from "../core/records.ts";
import { directionOf, ofResearch, scopes } from "../core/directions.ts";
import { branchModeOf, lineOf, notTaken, placer, readOffline } from "../core/offline.ts";
import { resolvePerson } from "../core/people.ts";
import { foldText } from "../core/text.ts";
import { alongLines } from "../core/together.ts";
import { browserNames, browserWaitSaid, chosenBrowser, waitsForBrowser } from "../core/browserwait.ts";
import { now, typeOfId, type Tree } from "../core/tree.ts";
import { quietMinutes } from "../core/inboxsettle.ts";
import { laterWords, problemWords } from "../core/inboxwords.ts";
import { COUNTED, everyWaiting, manualTask, manualTasks, onlyPerson, OTHER_SECTIONS, otherTask, type ManualTask, type OtherTask } from "../core/manualtasks.ts";
import { resolveResearch } from "./research.ts";
import { findEventOwner, makeNote, makeNotes, splitText } from "../core/actions.ts";
import { takeBackAnswered } from "../core/takeback.ts";
import { answeredOf, fileAnswerable, lastWords, sessionStarts, takenSince, type Answered } from "../core/answered.ts";
import { stateChanged } from "../core/queuebulk.ts";
import { phrase } from "../core/phrases.ts";
import { readJsonLines } from "../core/json.ts";
import { effectiveState, goesAhead, heldCauses, lacksImages, rankTasks, waitsForArchive, waitsForDecision, type Aside, type Ranked } from "../core/queue.ts";
import { clockUp, stamp } from "../core/net.ts";
import { imagesAside, retryAt } from "../core/putoff.ts";
import { afterNoBrowser, afterSilence, backAgain, browserOff, causeOf, silentNow, underQuestion, type AfterTry } from "../core/putaside.ts";
import type { Asleep } from "../core/leftalone.ts";
import { joiningHypotheses, offTree } from "../core/kin.ts";
import { aboutPeople } from "../core/directions.ts";
import { storiesToApprove } from "../core/stories.ts";
import { permissionsWaiting, permissionWaitingLines } from "../core/archiveasks.ts";
import { receivedPending } from "../core/sync.ts";
import { clipNote, inboxFolderFor, parseImageList, transcriptNote } from "../core/media.ts";
import { pageToSave } from "../core/imagepages.ts";
import { awaitedMissing, handedImages, inboxState, inboxWaitOf, registeredImages } from "../core/inboxwait.ts";
import { actsAsArchive } from "../core/state.ts";
import { addInstruction, INSTRUCTION_MAX, INSTRUCTION_MOST_FILES, isInstruction } from "../core/instruction.ts";
import { taskChanges, type TaskChanges } from "../core/taskchanges.ts";
import { applyTaskUndo, planTaskUndo, type UndoPlan } from "../core/taskundo.ts";
import { anyoneAtWork } from "../core/workers.ts";
import { conflictsToDecide } from "../core/conflicts.ts";
import { assertNotHeld, claimTask, othersAtWork, tookOverLine } from "../core/session.ts";
import { isAgent } from "../core/which.ts";
import { viaDevice } from "../core/devicevia.ts";
import { currentSession } from "../core/session.ts";
import { siteAskedSince, webDomain } from "../core/metrics.ts";
import { askQuietUntil, onHost, permissionQuestions, permissionWait, quietUntil } from "../core/archivewait.ts";
import { oneLine } from "../core/foreign.ts";
import type { Repository } from "../core/model.ts";
import { REGIONS_ORIGIN, WAIT_KINDS } from "../core/model.ts";
import { placedNamed } from "../core/material.ts";
import { firstUrlIn, givenSentDay, SENDABLE, sentDay, sentOn, waitKindOf, waitState } from "../core/waitkind.ts";
import { ownWaitNow, requestNote, requestPath, savedByAgentNow, waitingFor, waitOnNow } from "../core/waiting.ts";
import { agentSaveWait } from "../core/ownsave.ts";
import type { Gain } from "../core/waitgain.ts";
import { addressesPerson } from "../core/impersonal.ts";
import { applyAuditFix, auditOf, auditTasks, audited, bookIndex, changesSaid, findingsOf, keepAudit, readWait, refuseWait, sealAuditFix, undoAuditFix, waitCommands, WAIT_CHECKLIST, auditLine, type TaskAudit } from "../core/taskaudit.ts";
import { head } from "../core/git.ts";
import { takeWaiting } from "./media.ts";
import { applyWholeFix, fixData, setWhole, undoWholeFix, wholeData, wholeFixed, wholeFixPlan, wholeOfArg, type WholeState } from "../core/wholebook.ts";
import { BOOKS_MIN_TASKS, bookOfTask, bookRows, booksOfTask, liveBook, minTasksOf, needsBooks, sameBookLine, tasksOfBook, type BookRow } from "../core/books.ts";
import { parseTaskKind, TASK_KINDS, taskKind } from "../core/taskkind.ts";
import { CENSUS_PREFIX, censusHeld, censusProposal } from "../core/census.ts";
import { houseHidden, regionOfTask } from "../core/houses.ts";
import { answersCame, isTheHanded } from "../core/smalltree.ts";
import { houseDoneLacks, houseTaskDone } from "../core/houseauto.ts";
import { familyCheckLacks, forFamilyCheck } from "../core/housefamily.ts";
import { forReread, refuseInReread, rereadHouseOf, rereadSaid } from "../core/housereread.ts";
import { closeCoverage, coverageLine } from "../core/coverage.ts";
import { allSaves, storeSaves } from "../core/browser.ts";
import { RETRY_KEPT, RETRY_MAX, retryOf, type RetryCache } from "../core/retry.ts";
import { assertNotHanded, dayOf, handedDays, handedFiles, handedGroups, handedLong, handedTo, isHanded } from "../core/handover.ts";
import { askTrouble, browserMissing, levelAt, refusalOf, troubleOf } from "../core/archivetrouble.ts";

/** A stored time (ISO, UTC) as the clock on the wall shows it here, as the Strom app shows it ("2026-12-07 14:32"). */
function localAt(iso: string): string {
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? stamp(ms) : iso.slice(0, 16).replace("T", " ");
}

function written(tree: Tree): string {
  return lines(...tree.written.map((o) => o.summary));
}

/** Resolve subject references: IDs of any type, or person names. */
function subjects(tree: Tree, refs: string[]): string[] {
  return refs.map((r) => {
    const id = normId(r);
    if (typeOfId(id)) {
      const rec = tree.get(id);
      if (!rec) throw new UsageError(`no record ${id}`);
      if (rec.mergedInto) throw new UsageError(`${id} was merged into ${rec.mergedInto}`, { hint: `use ${rec.mergedInto}`, code: "record.merged", params: { id, into: rec.mergedInto } });
      return id;
    }
    return resolvePerson(tree, r).id;
  });
}

/**
 * The highest priority a task may get from an agent at work: the priority of the task its session works on — a
 * follow-up never goes before the work it came from (a chain of follow-ups one higher held a night's queue on one
 * family). A person at their own terminal sets any priority; a session without a task, or none, caps nothing.
 */
function priorityCap(ctx: Context, tree: Tree): { cap: number; from: string } | undefined {
  if (ctx.interactive && !isAgent(ctx.env)) return undefined;
  const session = typeOfId(tree.actor) === "session" ? tree.get<Session>(tree.actor) : undefined;
  const from = session?.task ? tree.get<Task>(session.task) : undefined;
  return from?.type === "task" ? { cap: from.priority, from: from.id } : undefined;
}

/** The priority asked, held at the cap (never below what the task has already); the line that says it was lowered. */
function cappedPriority(ctx: Context, tree: Tree, asked: number, id: string, has?: number): { priority: number; line?: string; lowered?: { asked: number; to: number; from: string } } {
  const limit = priorityCap(ctx, tree);
  if (!limit) return { priority: asked };
  const most = Math.max(limit.cap, has ?? 0);
  if (asked <= most) return { priority: asked };
  return {
    priority: most,
    line: `· priority ${asked} → ${most}: no higher than ${limit.from} (p${limit.cap}), the task of this session — a higher one is the user's: strom task edit ${id} --priority ${asked} in their own terminal`,
    lowered: { asked, to: most, from: limit.from },
  };
}

/** A new task's research: the one named, else the session's that adds it, else the one active research its people belong to. */
function defaultResearch(tree: Tree, ref: unknown, subject: string[] = []): string | undefined {
  if (typeof ref === "string") return resolveResearch(tree, ref).id;
  const session = typeOfId(tree.actor) === "session" ? tree.get<Session>(tree.actor) : undefined;
  if (session?.research) return session.research;
  const active = tree.list<Research>("research").filter((r) => r.state === "active");
  if (active.length === 1) return active[0]!.id;
  return directionOf(tree, { subject }, scopes(tree).filter((s) => s.research.state === "active"));
}

/** What the research waits for from outside — mostly from the user: scans to download, a book to find, a reply. */

export function waitingForUser(tree: Tree): { id: string; what: string; on: string }[] {
  if (actsAsArchive(tree)) return [];
  const tasks = tree.list<Task>("task");
  // the images the agent's own browser saves while its session holds the task: the agent's work (1124)
  const agents = savedByAgentNow(tree, tasks);
  // one handed over waits for somebody else, not for the user (core/handover.ts)
  return tasks.filter((t) => t.state === "waiting" && !agents.has(t.id) && !isHanded(t)).map((t) => ({ id: t.id, what: t.what, on: waitOnNow(tree, t) }));
}

/** The step for the agent's browser (core/browserfix.ts), for the agent chosen for the research. */
function fixOf(tree: Tree, shared: string | undefined): BrowserFix | undefined {
  try {
    return browserFix(tree, tree.env, new Settings(tree.env, {}).agent(tree.config).value, shared);
  } catch {
    return undefined;
  }
}

/**
 * The lines that tell the user what the research waits for. Images they save by hand come with
 * the book's link and the folder they go into: facts, while the request itself is in their language.
 */
export function waitingLines(tree: Tree, where: { shared?: string; display?: (p: string) => string } = {}, max = 5): string | undefined {
  const all = actsAsArchive(tree) ? [] : tree.list<Task>("task");
  // the images the agent's own browser saves while its session holds the task: the agent's work, not the person's (1124)
  const agents = all.length ? savedByAgentNow(tree, all) : new Set<string>();
  const w = all.filter((t) => t.state === "waiting" && !agents.has(t.id) && !isHanded(t));
  // handed over long ago, no result back: said again, one line each (core/handover.ts)
  const groups = handedGroups(tree);
  const waits = all.filter((t) => handedLong(t, Date.now(), groups.get(t.handed?.id ?? "")));
  // of several handed over as one file one line for all that wait
  const long = [...waits.reduce((m, t) => m.set(t.handed!.id, [...(m.get(t.handed!.id) ?? []), t]), new Map<string, Task[]>()).values()];
  const longLines = long.slice(0, max).map((of) => {
    const [t, group] = [of[0]!, groups.get(of[0]!.handed!.id)];
    const n = handedDays(t, Date.now(), group);
    return `  ${group ? ui(tree.lang, "ui.wait.handed.many", { tasks: of.map((x) => x.id).join(" "), to: handedTo(t)!.to, n, back: group.returned, all: group.tasks }) : ui(tree.lang, "ui.wait.handed", { task: t.id, to: handedTo(t)!.to, n })}`;
  });
  // the new versions of stories the user approved: they decide (the lock)
  const stories = storiesToApprove(tree, { houses: true }).map((s) => s.id);
  const storyLine = stories.length ? `  ${ui(tree.lang, "ui.wait.stories", { ids: stories.join(" ") })}` : undefined;
  // trees the Strom app sent on its own: the user writes or throws them away (the menu), never the agent
  const sent = receivedPending(tree.root);
  const sentLine = sent.length ? `  ${ui(tree.lang, "ui.wait.sent", { n: sent.length, changes: sent.reduce((a, r) => a + r.changes, 0) })}` : undefined;
  // an archive's images wait for the person's decision (shared by every tree here): one line, only until it is answered
  const asked = permissionsWaiting(tree);
  const askedLine = asked.length ? lines(...permissionWaitingLines(tree, tree.lang).map((l) => `  ${l}`)) : undefined;
  // the open conflicts the person decides (an archive: every one — nobody else decides them): how many, how to go through them
  const conflicts = conflictsToDecide(tree).map((c) => c.id);
  const conflictLine = conflicts.length ? `  ${ui(tree.lang, "ui.wait.conflicts", { n: conflicts.length, ids: `${conflicts.slice(0, 5).join(" ")}${conflicts.length > 5 ? " …" : ""}` })}` : undefined;
  const others = stories.length + sent.length + asked.length + conflicts.length + long.length;
  if (!w.length) return others ? lines(ui(tree.lang, "ui.wait.title", { n: others }), sentLine, conflictLine, askedLine, storyLine, ...longLines) : undefined;
  const show = where.display ?? ((p: string) => p);
  const lang = tree.lang;
  const images = (t: Task) => {
    const st = inboxState(tree, where.shared, t);
    if (!t.awaits) {
      // a site the person looks at for the one book of the task: its folder brings it back too
      const w = inboxWaitOf(tree, t);
      if (!w) return [];
      const b = tree.get<RecordSet>(w.recordset);
      return [`         ${ui(lang, "ui.wait.save.web", { book: `${w.recordset}${b ? ` ${b.title}` : ""}`, dir: `${st ? show(st.dir) : `inbox/${w.folder}`}${path.sep}` })}`];
    }
    const b = tree.get<RecordSet>(t.awaits.recordset);
    const dir = where.shared ? show(path.join(where.shared, "inbox", t.awaits.folder)) : `inbox/${t.awaits.folder}`;
    return [
      `         ${ui(lang, "ui.wait.images", { images: t.awaits.images, book: `${t.awaits.recordset}${b ? ` ${b.title}` : ""}` })}${b?.url ? ` · ${b.url}` : ""}`,
      `         ${ui(lang, "ui.wait.save", { dir: `${dir}${path.sep}` })}`,
      // how far it got: saved X of Y, which are missing
      ...(st && st.want && (st.have || st.lying) ? [`         ${[ui(lang, "ui.wait.saved", { have: st.have, want: st.want }), st.missing.length ? ui(lang, "ui.wait.missing", { missing: runs(st.missing) }) : ""].filter(Boolean).join(" · ")}`] : []),
      // named otherwise, taken once the folder settled; files whose names give no image number (spec 141)
      ...(st && (st.waitsUntil || st.left?.length) ? [`         ${laterWords((k, p) => ui(lang, k, p), st, tree.env)}`] : []),
    ];
  };
  const shown = w.slice(0, max);
  // images a person saves into the inbox: any but those an archive's question is about (the browser held them back: the person allows
  // the downloads there), or a site looked at for a book
  const byHand = (t: Task) => (t.awaits ? !t.awaitsPermission : !!inboxWaitOf(tree, t));
  return lines(
    ui(lang, "ui.wait.title", { n: w.length + others }),
    sentLine,
    conflictLine,
    askedLine,
    ...shown.flatMap((t) => [`  ${t.id}  ${truncate(waitOnNow(tree, t) || t.what, 150)}`, ...images(t)]),
    w.length > max ? `  … strom task list --state waiting` : undefined,
    storyLine,
    ...longLines,
    // images waiting by hand the agent would save itself after one step: that step, as the Strom app and What waits say
    // it (spec 156 K3.5) — not once the person hid its card; none with Codex
    ((fix) => (fix && !fix.dismissed ? `  ${browserFixWords(lang, fix)}` : undefined))(fixOf(tree, where.shared)),
    // how scans go into the inbox: only beside a task whose images a person saves there — never under a wait for the
    // person's word in the agent's browser, a reply or a book to find (1201)
    ...(shown.some(byHand) ? [`  ${ui(lang, "ui.wait.how1")}`, `  ${ui(lang, "ui.wait.how2")}`] : []),
  );
}

/**
 * What brings a waiting task back, for the agent closing its session — as strom does it (core/inboxwait.ts): the
 * images saved into its folder, the user's answer, a request sent and its reply.
 */
export function wakesBy(tree: Tree, shared: string | undefined, t: Task, display: (p: string) => string = (p) => p): string | undefined {
  if (t.state !== "waiting") return undefined;
  const handed = handedTo(t);
  if (handed) return `${t.id} is handed to ${handed.to} (${handed.since}): nobody works on it here — the user takes it back`;
  const w = inboxWaitOf(tree, t);
  const dir = w ? (shared ? display(path.join(shared, "inbox", w.folder)) : `the inbox folder "${w.folder}"`) : "";
  if (w?.by === "images")
    return `${t.id} waits for images ${t.awaits!.images} of ${w.recordset} saved by the user into ${dir}: strom takes them by itself (as they are saved while the bridge runs, else at the next session's start) and the task comes back once all of them are there — a part of them, it waits on; the user's answer brings it back too`;
  if (w) return `${t.id} waits: the user's answer, or images of ${w.recordset} saved into ${dir}, bring it back by themselves`;
  if (t.awaitsCheck) return `${t.id} waits for the user's check of ${t.awaitsCheck.url}: their answer brings it back (strom's menu, What waits; the Strom app)`;
  // the agent's browser: nothing went out and nobody replies (strom task wait --browser)
  if (t.awaitsBrowser)
    return t.awaitsBrowser.names?.length
      ? `${t.id} waits for the user to choose the browser (${t.awaitsBrowser.names.join(", ")}): their answer brings it back (strom's menu, What waits; the Strom app)`
      : `${t.id} waits for a connected browser: it comes back by itself once your browser opens a page in this research (or the user returns it from What waits)`;
  if (SENDABLE.includes(waitKindOf(t))) return `${t.id} waits: once the user says the request went out (strom task sent ${t.id}), for the reply — their answer brings it back`;
  return `${t.id} waits for the user: their answer brings it back (strom's menu, What waits; the Strom app) — nothing else does`;
}

/** How the order of a conversation differs from what strom run takes (core/queue.ts runOrder). */
const CONVERSATION_ORDER =
  "The order of a conversation: no story's turn. Working alone, strom run puts one story first now and then — the\n" +
  "order the menu and the Strom app show as what comes next.";

/** The open tasks of the queue in the order to work on them (see core/queue.ts). */
export function taskQueue(tree: Tree, filter: { research?: string; level?: string; strategy?: Strategy; storyTurn?: boolean; awake?: boolean; history?: boolean | "only" } = {}): Task[] {
  return rankedQueue(tree, filter).map((r) => r.task);
}

export function rankedQueue(tree: Tree, filter: { research?: string; level?: string; strategy?: Strategy; storyTurn?: boolean; awake?: boolean; history?: boolean | "only"; aside?: Map<string, Aside> } = {}): Ranked[] {
  const all = filter.research ? scopes(tree) : [];
  const scope = all.find((s) => s.research.id === filter.research);
  // one line's work: its own, about its people, or helping it (core/offline.ts) — never work off the lines
  const mine = scope ? ofResearch(tree, scope.research) : undefined;
  const line = scope ? lineOf(tree, all) : undefined;
  const tasks = tree
    .list<Task>("task")
    .filter((t) => !filter.research || isTheHanded(tree, t) || (scope ? mine!(t) || line!(t) === scope.research.id : t.research === filter.research))
    .filter((t) => !filter.level || t.level === filter.level);
  return rankTasks(tree, tasks, filter.strategy, { storyTurn: filter.storyTurn, awake: filter.awake, history: filter.history, aside: filter.aside });
}

/** --json of a task in the queue: why for a program, how it is taken off the lines, the line it helps, its branch, the person's turn. */
export function rankData(r: Ranked): Record<string, unknown> {
  return {
    ...(r.reason ? { reason: r.reason } : {}),
    ...(r.offLine ? { offLine: r.offLine } : {}),
    ...(r.helps ? { helps: r.helps } : {}),
    ...(r.branch ? { branch: r.branch } : {}),
    ...(r.own ? { own: r.own } : {}),
  };
}

/** --helps: what the agent said, trimmed; empty takes it off. */
const HELPS_DESCRIPTION = "how this task helps a line though none of its people is in one (G… names the line): an ancestor's sibling as godparent or witness, the same house, a surname for an ancestor — without it, work off the lines comes now and then, the rest after the lines' work (queue.offLine)";
const helpsOpt = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** --json of a task: where it stands among the lines — off them (how it is taken, its branch), or the line it helps. */
export function offLineData(tree: Tree, t: Task, offLine: OffLine): { offLine?: OffLine; helps?: { by: string; research?: string }; branch?: string } {
  const p = placer(tree, scopes(tree))(t);
  const branch = p.branch ? { branch: p.branch } : {};
  if (p.off) {
    const mode = branchModeOf(readOffline(tree), offLine, p.branch).mode;
    return mode === "normal" ? branch : { offLine: mode, ...branch };
  }
  return p.helps ? { helps: { by: p.helps, ...(p.research ? { research: p.research } : {}) }, ...branch } : {};
}

/** How many open tasks off the lines are not taken — queue.offLine never or their branch's (undefined: none). */
function neverLine(tree: Tree, offLine: OffLine): string | undefined {
  const n = notTaken(tree, offLine);
  return n ? `${n} more off the lines are not taken (queue.offLine never or their branch's: strom offline list): strom task list --state open` : undefined;
}

/**
 * What an agent is told of a task off the lines of a research with several (core/offline.ts): how it is taken (now and
 * then, after the lines' work, not at all — the tree's setting or its branch's), unless it says how it helps a line.
 * Undefined for a task of a line, one that helps one, or while it is taken as the lines' work.
 */
export function offLineLine(tree: Tree, t: Task, offLine: OffLine): string | undefined {
  if (t.state !== "open") return undefined;
  const p = placer(tree, scopes(tree))(t);
  if (!p.off) return undefined;
  const { mode, own } = branchModeOf(readOffline(tree), offLine, p.branch);
  if (mode === "normal") return undefined;
  const whose = own ? `its branch ${p.branch}: strom offline show ${p.branch}` : `queue.offLine ${mode}`;
  const how =
    mode === "never"
      ? `it is not taken (${whose})`
      : mode === "last"
        ? `it waits until the lines have nothing to do (${whose})`
        : `it comes now and then, one in ${new Settings(tree.env, {}).offLineShare(tree.config)} sessions, else after the lines' work (${whose})`;
  return `· ${t.id} is off the lines${p.branch ? ` (branch ${p.branch})` : ""}: none of its people is in a line of the research and it names no hypothesis or conflict of one — ${how}. If it helps a line (an ancestor's sibling as godparent or witness, the same house, a surname for an ancestor, joining people to a person of a line or their partner), say how: strom task edit ${t.id} --helps "<how it helps G…>"`;
}

/**
 * What an agent is told of a task about people nothing links to the tree (core/kin.ts offTree): it waits out of the
 * queue until the user asks for it or the hypothesis that would join them is decided; the task that tests that
 * hypothesis names it. Undefined for a task of the tree.
 */
export function offTreeLine(tree: Tree, t: Task, starting = false): string | undefined {
  if (!offTree(tree)(t)) return undefined;
  const joins = joiningHypotheses(tree, aboutPeople(tree, t.subject));
  const first = joins.length
    ? `test first what would join them: ${joins.map((h) => `${h.id} "${truncate(h.question, 70)}"`).join("; ")} — a task that tests it names it (--about ${joins[0]!.id})`
    : "first a link to a person of the tree: a hypothesis (strom hypothesis add … --about P… of the tree) and a task that tests it, naming it (--about H…)";
  return starting
    ? `⚠ ${t.id} is about people nothing links to the tree yet: go on only if the user asked for this work. Else close the session (strom session close --continue …) and ${first}`
    : `· ${t.id} is about people nothing links to the tree yet: it waits out of the queue until the user asks for it or a hypothesis joins them — ${first}`;
}

/**
 * The open tasks out of the queue because their images wait for the person's decision about an archive (core/queue.ts
 * waitsForDecision): one line per archive, for the agent — why, since when, and the way on. Undefined: none.
 */
export function decisionLines(tree: Tree, filter: (t: Task) => boolean = () => true): string | undefined {
  const dec = waitsForDecision(tree);
  const by = new Map<string, { title: string; at: string; ids: string[] }>();
  for (const t of tree.list<Task>("task")) {
    if (t.state !== "open" || !filter(t)) continue;
    const q = dec(t);
    // (one the person is not asked yet: asideLines)
    if (!q || quietUntil(tree.env, q) !== undefined) continue;
    const e = by.get(q.host!) ?? { title: q.title ?? q.host!, at: q.at, ids: [] };
    e.ids.push(t.id);
    by.set(q.host!, e);
  }
  if (!by.size) return undefined;
  return lines(
    ...[...by].map(([host, e]) =>
      `${e.ids.length} more wait out of the queue (${e.ids.join(", ")}): their images are at ${e.title} (${host}), whose question waits for the person since ${e.at.slice(0, 10)} — another source meanwhile, or strom task wait ${e.ids[0]} --images B…:<from-to> --on "…"; never strom fetch there again before the person decides`),
  );
}

/**
 * The open tasks out of the queue for a while because strom leaves their archive alone (core/queue.ts
 * waitsForArchive): one line per archive, for the agent — until when, and that they come back by themselves.
 */
export function asleepLines(tree: Tree, filter: (t: Task) => boolean = () => true): string | undefined {
  const held = waitsForArchive(tree);
  const by = new Map<string, { until: number; ids: string[] }>();
  for (const t of tree.list<Task>("task")) {
    if (t.state !== "open" || !filter(t)) continue;
    const a = held(t);
    if (!a) continue;
    const e = by.get(a.host) ?? { until: a.until, ids: [] };
    e.ids.push(t.id);
    by.set(a.host, e);
  }
  if (!by.size) return undefined;
  return lines(
    ...[...by].map(([host, e]) => `${e.ids.length} more wait out of the queue until ${clockUp(e.until)} (${e.ids.join(", ")}): their books are at ${host}, left alone after it went silent or asked to slow down — back in the queue by themselves then; no strom fetch there before`),
  );
}

/** Why tasks wait for a next try that comes by itself, as strom task list tells it: one of these for each cause. */
export interface AsideCause {
  why: "browser" | "archive" | "images";
  host?: string;
  count: number;
  /** When it is tried again: one task looks for all of the cause (images: the first of them). */
  until: string;
  tasks: string[];
}

/**
 * The tasks that wait for a next try that comes by itself (core/putaside.ts, core/saveagain.ts) — those put aside and
 * those only held out of the queue beside them (`aside` of rankTasks) —, by what they wait for. Those the limiter
 * leaves alone are asleepLines'.
 */
export function asideCauses(tree: Tree, aside: ReadonlyMap<string, Aside>, filter: (t: Task) => boolean = () => true): AsideCause[] {
  const by = new Map<string, AsideCause & { at: number }>();
  const today = now().slice(0, 10);
  for (const t of tree.list<Task>("task")) {
    if (t.retracted || isHanded(t) || !filter(t)) continue;
    const a = aside.get(t.id);
    const own = effectiveState(t, today) === "parked" ? retryAt(t) : undefined;
    const cause = a && a.why !== "asleep" ? (a.why === "archive" ? { why: "archive" as const, host: a.host } : { why: "browser" as const }) : own === undefined ? undefined : t.postponed ? { why: "images" as const } : t.putOff?.why === "archive" ? { why: "archive" as const, host: t.putOff.host } : { why: "browser" as const };
    if (!cause) continue;
    const at = a?.until ?? own!;
    const key = `${cause.why} ${cause.host ? webDomain(cause.host) : ""}`;
    const e = by.get(key) ?? { ...cause, count: 0, until: "", at, tasks: [] };
    e.count++;
    e.tasks.push(t.id);
    e.at = cause.why === "images" ? Math.min(e.at, at) : Math.max(e.at, at);
    by.set(key, e);
  }
  return [...by.values()].map(({ at, ...e }) => ({ ...e, until: new Date(at).toISOString() }));
}

/** The same said to the agent, a line for each cause. */
export function asideLines(causes: readonly AsideCause[]): string | undefined {
  if (!causes.length) return undefined;
  const ids = (x: AsideCause) => (x.tasks.length > 8 ? `${x.tasks.slice(0, 8).join(", ")} +${x.tasks.length - 8}` : x.tasks.join(", "));
  const why = (x: AsideCause) =>
    x.why === "browser"
      ? "no browser of the agent's is connected — looked for once then, for all of them, and all back as soon as it opens a page"
      : x.why === "archive"
        ? `${x.host} did not answer — one of them tries it then, all of them back once it answers; no strom fetch there before`
        : "images the browser did not save — tried again by themselves, the first then";
  return lines(...causes.map((x) => `${x.count} more wait${x.count === 1 ? "s" : ""} for the next try, ${againSaid(Date.parse(x.until))} (${ids(x)}): ${why(x)}; nothing for the user`));
}

/**
 * The queue empty now: the first time a task out of it only because its archive is left alone comes back (another
 * agent's tasks left out) — what strom run waits for. Undefined: none.
 */
export function nextAwake(tree: Tree, filter: { research?: string; strategy?: Strategy }, others: Set<string> = new Set()): Asleep | undefined {
  const held = waitsForArchive(tree);
  return taskQueue(tree, { ...filter, awake: true })
    .filter((t) => !others.has(t.id))
    .map(held)
    .filter((a): a is Asleep => !!a)
    .sort((a, b) => a.until - b.until)[0];
}

/** The day and the minute, as an agent reads them: 2026-11-18 13:05. */
export const againSaid = (ms: number): string => {
  const d = new Date(ms);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`;
};

/**
 * The queue empty now: when the first task put aside over what did not go just then (images its browser did not save,
 * no browser connected, an archive that did not answer) is tried again (ms) — what strom run waits for. One look at
 * the browser, and one at each archive, for all: the time of the last of them (core/putaside.ts browserOff, silentNow).
 */
export function nextAgain(tree: Tree, filter: { research?: string }, others: Set<string> = new Set()): number | undefined {
  const tasks = tree.list<Task>("task");
  const off = browserOff(tasks);
  const silent = silentNow(tasks);
  // those only held out of the queue beside one put aside (a run of one line: the one that looks may be another's)
  const aside = new Map<string, Aside>();
  rankedQueue(tree, { ...filter, aside });
  const clock = (t: Task) => (t.awaitsPermission || !t.putOff ? 0 : t.putOff.why === "browser" ? (off?.until ?? 0) : (silent.find((s) => onHost(s.host, t.putOff!.host ?? ""))?.until ?? 0));
  const held = [...aside].filter(([id, a]) => (a.why === "browser" || a.why === "archive") && !others.has(id)).map(([, a]) => a.until);
  const at = tasks
    .filter((t) => t.state === "parked" && !t.retracted && !isHanded(t) && !others.has(t.id) && (!filter.research || t.research === filter.research))
    .map((t) => ((x) => (x === undefined ? x : Math.max(x, clock(t))))(retryAt(t)))
    .filter((x): x is number => x !== undefined)
    .concat(held)
    .filter((x) => x > Date.now());
  return at.length ? Math.min(...at) : undefined;
}

function taskLine(t: Task): string[] {
  const again = t.state === "parked" ? retryAt(t) : undefined;
  const state = isHanded(t) ? `[handed to ${handedTo(t)!.to}]` : t.state === "waiting" ? `[waiting ${waitKindOf(t)}${t.sent ? " sent" : ""}]` : again !== undefined ? `[put aside, tried again ${againSaid(again)}]` : `[${t.state}]`;
  return [t.id, `p${t.priority}`, t.level, t.state === "open" ? "" : state, truncate(t.what, 70)];
}

/** The person's answer waiting for the agent's next session (spec 185): when, where, and how to set it right. */
function answeredLine(id: string, a: Answered): string {
  return `answered ${a.at.slice(0, 16).replace("T", " ")} ${a.givenIn === "app" ? `in the Strom app${a.device ? ` on the device ${a.device.name ?? a.device.id}` : ""}` : "in the terminal"} — waits for the agent's next session (strom task answer ${id} --edit "…"${a.undo ? " | --undo" : ""})`;
}

/** Why a task was put aside: on the task, or — parked by an older strom — in the history. */
export function parkedWhy(tree: Tree, t: Task): string | undefined {
  if (t.state !== "parked") return undefined;
  if (t.parkedReason) return t.parkedReason;
  let last: { at: string; reason?: string } | undefined;
  try {
    for (const f of opsLogs(tree.dataDir))
      for (const o of readJsonLines<{ op: string; targets: string[]; at: string; reason?: string }>(f))
        if (o.op === "task.park" && o.targets.includes(t.id) && (!last || o.at > last.at)) last = o;
  } catch {
    // no history to read
  }
  return last?.reason;
}

/** A hand-over in a row: to whom, since when, what came of it. */
const handedSaid = (h: { to: string; since: string; results: number }) => `to ${h.to} · since ${h.since} · ${h.results ? `results ${h.results}` : "no result yet"}`;

/** The images of a task put aside over them, saved by hand meanwhile: which, from where, into which folder. */
function laterByHand(tree: Tree, t: Task, ctx: Context): string | undefined {
  const w = inboxWaitOf(tree, t);
  if (!w?.later) return undefined;
  const shared = ctx.settings.shared()?.value;
  const missing = inboxState(tree, shared, t)?.missing ?? awaitedMissing(tree, t, w.want ?? []);
  if (!missing.length) return undefined;
  const url = pageToSave(tree, imagesAside(t)!, missing[0]!);
  const dir = `${shared ? ctx.display(path.join(shared, "inbox", w.folder)) : `inbox/${w.folder}`}${path.sep}`;
  return phrase(tree.lang, url ? "browser.later.hand" : "browser.later.hand.folder", { images: runs(missing), dir, ...(url ? { url } : {}) });
}

function taskDetail(tree: Tree, t: Task, ctx: Context): string {
  // put aside until its images are tried again through the browser: to the minute (core/saveagain.ts)
  const again = t.state === "parked" ? retryAt(t) : undefined;
  // the request's text: the file it was given, else the one its words name (a task that waited before it could say so)
  const request = t.state === "waiting" ? requestNote(tree, t) : undefined;
  // a wait for images of the agent's own browser as it is now, as strom media add --inbox --waiting says it (1130)
  const own = t.state === "waiting" ? ownWaitNow(tree, t) : undefined;
  const handed = handedTo(t);
  // the answers that came with the task handed over: the sender's, never the person's here
  const came = answersCame(tree, t.id);
  const waitingOn = own?.on ?? t.waitingOn;
  const where = t.where.map((w) => {
    const b = /^B\d{4,}$/.test(w) ? tree.get<RecordSet>(w) : undefined;
    return b ? `${b.id} ${b.title}${b.url ? ` · ${b.url}` : ""}` : w;
  });
  const searches = tree.list<Search>("search").filter((s) => s.task === t.id || s.recordsets.some((b) => t.where.includes(b)));
  const lessons = tree.list<Lesson>("lesson").filter((l) => !l.retracted && l.target && t.where.includes(l.target));
  return lines(
    `${t.id} ${t.what}`,
    `level ${t.level} · priority ${t.priority} · ${t.state}${t.research ? ` · research ${t.research}` : ""}${t.parkedUntil ? ` · parked until ${again !== undefined ? againSaid(again) : t.parkedUntil}` : ""}${waitingOn ? ` · waiting on ${waitingOn}` : ""}`,
    // put aside by the archive: its own sentence in the research's language (back when research is switched on, no wake)
    again !== undefined ? `later  ${t.parkedReason ?? (t.postponed ? `images ${t.postponed.images} tried again` : "tried again")} — comes back by itself then, nothing for the user; at once: strom task wake ${t.id}` : t.state === "parked" ? (t.heldBy === "archive" && t.parkedReason ? t.parkedReason : `parked ${parkedWhy(tree, t) ?? "(no reason recorded)"} — strom task wake ${t.id} to go on`) : undefined,
    again !== undefined ? ((said) => (said ? `byhand ${said}` : undefined))(laterByHand(tree, t, ctx)) : undefined,
    `where  ${where.join("\n       ")}`,
    // the other tasks of its books: done in one session, their images downloaded once
    ...(needsBooks(t) ? booksOfTask(tree, t).map((b, _, all) => sameBookLine(tree, t, b.id)?.replace(/^/u, all.length > 1 ? `book   ${b.id}: ` : "book   ")) : []),
    `why    ${t.why}`,
    `done   ${t.doneWhen}`,
    t.subject.length ? `about  ${t.subject.join(" ")}` : undefined,
    t.result ? `result ${t.result}${t.produced?.length ? ` → ${t.produced.join(" ")}` : ""}` : undefined,
    searches.length ? "\nalready searched there\n" + table(searches.map((s) => [`  ${s.id}`, s.result, truncate(s.question, 60), s.scope.years ?? ""])) : undefined,
    alongLines(tree, t.id, Infinity).join("\n") || undefined,
    lessons.length ? "\nlessons for these record sets\n" + lessons.map((l) => `  ${l.id} ${l.rule}`).join("\n") : undefined,
    ...t.notes.map((n) => `note   ${n.text}`),
    t.awaitsCheck ? `check  the person checks ${t.awaitsCheck.url}: ${t.awaitsCheck.ask}` : undefined,
    // handed over: to whom and since when, and the way back (the person's)
    handed ? `handed ${handedSaid(handed)} — the person takes it back: strom task hand ${t.id} --back` : undefined,
    t.state === "waiting" && !handed ? `waits  ${own?.agent ? `images · the agent's own browser saves them in this task's session — nothing for the user${own.again.length ? `; its script saved nothing of image${own.again.length > 1 ? "s" : ""} ${runs(own.again)}: navigate to its page once more, exactly as strom media save gave it, then its call again, then strom media add --inbox --waiting` : ""}` : waitSaid(tree, t)}` : undefined,
    t.state === "waiting" && !handed && t.wait?.to ? `to     ${t.wait.to}` : undefined,
    request ? `text   ${request}` : undefined,
    t.state === "waiting" && t.wait?.url ? `url    ${t.wait.url}` : undefined,
    t.state === "waiting" && t.wait?.book ? `book   ${t.wait.book} — the book to be searched` : undefined,
    t.state === "waiting" && !handed && byHandOf(t) ? `byhand ${byHandOf(t)} — only a person does it` : undefined,
    // the person's own answers (only theirs: strom task wake --answer/--check), apart from the notes
    ...(t.answers ?? []).map((a, i) => `${i < came ? "there " : "person"} ${a.at.slice(0, 10)} answered${i < came ? " before the hand-over" : ""}${a.givenIn === "app" ? ` in the Strom app${a.device ? ` on the device ${a.device.name ?? a.device.id}` : ""}` : ""}${a.check ? ` ${a.check}` : ""}${a.answer ? `: ${a.whole ?? a.answer}` : ""} (asked: ${truncate(a.asked, 80)})`),
    // the files that came for what it waited for: only that they came (strom intake --answers, the Strom app)
    ...(t.files ?? []).map((f) => `file   ${f.at.slice(0, 10)} ${f.input} came (${f.by}; asked: ${truncate(f.asked, 80)})`),
  );
}

/**
 * A task's result as long as it is: over what a result holds (RESULT_MAX), its start is the result and the rest is kept
 * in the task's notes — said, never an error the agent answers by cutting the result short (K3).
 */
export function longResult(tree: Tree, text: string): { result: string; more: Note[] } {
  const t = text.trim();
  if (t.length <= RESULT_MAX) return { result: t, more: [] };
  const { head, rest } = splitText(t, RESULT_MAX - 2);
  tree.notices.push(`note: the result was ${t.length} characters (a result holds ${RESULT_MAX}): its start is the result, the rest went into the task's notes`);
  return { result: `${head} …`, more: makeNotes(tree, `… ${rest}`) };
}

/**
 * Close a task with its result (strom task done, strom session close --done): the inputs of an intake task processed,
 * and what the agent should hear of it (no search recorded, link tasks to point at the books found, entries unclipped).
 */
export function finishTask(tree: Tree, ref: string, text: string, produced: string[]): { task: Task; said: string[] } {
  // a house's research or a municipality's skeleton an agent closes: only once its list of sources was gone through
  // (spec 145 T5) — before anything is written
  assertNotHanded(tree.get<Task>(normId(ref, "task")));
  const before = isAgent(tree.env) ? tree.get<Task>(normId(ref, "task")) : undefined;
  // a check of a house's family (spec 145 T34): what the records say of each of its hypotheses
  const family = before && before.state !== "done" && forFamilyCheck(before) ? familyCheckLacks(tree, before) : [];
  if (family.length)
    throw new UsageError(`${before!.id} is not done yet — a hypothesis of the house has no result:\n${family.map((l) => `  - ${l}`).join("\n")}`, {
      code: "house.family.result",
      hint: `strom brief ${before!.id}; then close it again`,
    });
  // a contradiction of a house read again (spec 208): what it found, or that nothing was
  if (before && before.state !== "done" && forReread(before) && !rereadSaid(tree, before))
    throw new UsageError(`${before.id} is not done yet — what the reading found is not written`, {
      code: "house.reread.result",
      hint: `strom house reread result ${rereadHouseOf(before)} --item ${before.reread!.unknown} --found yes|no --text "<what the source says>"; then close it again`,
    });
  const lacks = before && before.state !== "done" ? houseDoneLacks(tree, before) : [];
  if (lacks.length && regionOfTask(before!) !== undefined)
    throw new UsageError(`${before!.id} is not done yet — the region's list of sources is not whole:\n${lacks.map((l) => `  - ${l}`).join("\n")}`, {
      code: "house.sources.unfinished",
      hint: `strom house sources --region ${regionOfTask(before!)}; then close it again`,
    });
  if (lacks.length)
    throw new UsageError(`${before!.id} is not done yet — the house's list of sources is not gone through:\n${lacks.map((l) => `  - ${l}`).join("\n")}`, {
      code: "house.checklist",
      hint: `the brief's "Sources to go through" (strom brief ${before!.id}); then close it again`,
    });
  const { result, more } = longResult(tree, text);
  const t = stateChange(tree, ref, "done", { result, produced: produced.map((x) => normId(x)) }, undefined, "done", more);
  // a region's task of history done: its shared catalog finished too (the queue of every tree sees it so)
  if (forHistory(t)) finishRegionOf(tree, new Settings(tree.env, {}).shared()?.value, t);
  // A search that is not recorded will be done again: nudge when a search task records none.
  const noSearch =
    ["locate", "link", "verify", "enrich"].includes(t.level) && !forHistory(t) && !tree.list<Search>("search").some((s) => s.task === t.id)
      ? `note: no search is recorded for ${t.id} — record what you looked at, found or not: strom search add "<what>" --task ${t.id} --method web|catalog|index|page-by-page --result found|negative`
      : undefined;
  // A locate task hands over: the link tasks that name no record set yet should now name one.
  const unpointed =
    t.level === "locate"
      ? tree.list<Task>("task").filter((x) => x.level === "link" && ["open", "doing", "parked"].includes(x.state) && !x.where.some((w) => /^B\d{4,}$/.test(w)))
      : [];
  const handover = unpointed.length
    ? `note: ${unpointed.map((x) => x.id).join(", ")} name no record set yet — point them at the books found: strom task edit ${unpointed[0]!.id} --where B…`
    : undefined;
  // Finishing an intake task finishes its input: nothing is left dangling as "new" — but a find of people and houses
  // on photos (spec 188), which sorts nothing
  if (t.level === "intake" && t.origin !== REGIONS_ORIGIN)
    for (const id of new Set([...t.subject, ...t.where]))
      if (typeOfId(id) === "input" && tree.get<Input>(id)?.state === "new")
        update<Input>(tree, id, "input", (i) => ({ ...i, state: "processed" }), { op: "input.done", summary: `${id} processed (${t.id} done)` });
  // An intake task that was to frame its photos (spec 199): those it did not get to get a find of their own.
  const left = framesLeft(tree, t.regions ? new Settings(tree.env, {}).shared()?.value : undefined, t);
  const unframed = left.length ? `note: photos of ${t.id} not looked at for people and houses: ${left.flatMap((x) => x.where).join(", ")} — ${left.map((x) => x.id).join(", ")} proposes their frames` : undefined;
  // The entries it recorded from scans: each with where it is on its image.
  const recorded = (t.produced ?? []).filter((id) => typeOfId(id) === "source").flatMap((id) => tree.get<Source>(id) ?? []);
  const unclipped = recorded.flatMap((s) => [clipNote(tree, s), transcriptNote(tree, s)].filter((n): n is string => !!n));
  return { task: t, said: [noSearch, handover, unframed, ...unclipped].filter((x): x is string => !!x) };
}

/** What a task's result holds (schema task.result). */
const RESULT_MAX = 1000;
/** What a task's what holds (schema task.what): one line. */
const WHAT_MAX = 200;

/**
 * A task put aside or set waiting in a session whose fetch met an archive's question the person has not answered: it
 * says the archive's hosts, so the person's decision wakes it (core/archivewait.ts). Nothing when there was none.
 */
function decisionAwaited(ctx: Context, tree: Tree, ref: string): Pick<Task, "awaitsPermission"> {
  try {
    const t = tree.get<Task>(normId(ref, "task"));
    const s = currentSession(tree, ctx.env, ctx.refs);
    const w = t && s ? permissionWait(tree, t, s.id) : undefined;
    return w ? { awaitsPermission: w } : {};
  } catch {
    return {};
  }
}

/**
 * Images waited for of an archive whose default way does not go on without the person (no browser for the agent, a
 * refusal, a login…, spec 205 K2.2): the archive's one question asked, the task under it — back in the queue once it is
 * over; "by hand" leaves it waiting for the images, an item of its own then.
 */
function troubleAwaited(ctx: Context, tree: Tree, id: string, b: RecordSet): Pick<Task, "awaitsPermission"> {
  const a = tree.dryRun ? undefined : levelAt(tree, liveBook(tree, b.id)?.url ?? b.url, ctx.settings.shared()?.value);
  if (!a) return {};
  const x = troubleOf(ctx.env, a.host)?.trouble ?? browserMissing(a, tree.root);
  if (!x || !askTrouble(ctx.env, tree, a, x, { task: id })) return {};
  return { awaitsPermission: { hosts: [a.host], since: now(), ...(a.title ? { title: a.title } : {}) } };
}

/** A task that did not go just now, as core/putaside.ts leaves it: put aside until its next try, or the person's. */
function putAside(tree: Tree, id: string, next: (t: Task) => Task, why: string): Task {
  const was = requireRecord<Task>(tree, id, "task");
  assertNotHanded(was);
  if (was.state === "done") throw new UsageError(`${id} is already done`);
  const task = next(was);
  const verb = task.state === "waiting" ? "wait" : "park";
  return update<Task>(tree, id, "task", () => task, { op: `task.${verb}`, summary: `${id} ${verb}: ${why}`, reason: task.waitingOn ?? task.parkedReason });
}

/** Of the images a task is to wait for, those registered already that count as saved. */
const savedAlreadySaid = (book: string, ns: number[]): string | undefined =>
  ns.length ? `image${ns.length > 1 ? "s" : ""} ${runs(ns)} of ${book} registered already: counted saved — a sharper copy of ${ns.length > 1 ? "them" : "it"} asked for: the same command with --again` : undefined;

/** The same for the agent: when it goes on, and that nobody is asked. */
const putAsideSaid = (x: AfterTry, back: string): string => `put aside until ${againSaid(Date.parse(x.until))}, then tried again by itself (tries so far: ${x.tries})${back} — nothing for the user, nobody is asked; other work, else close the session`;

function stateChange(tree: Tree, ref: string, state: Task["state"], fields: Partial<Task>, reason: string | undefined, verb: string, notes: Note[] = []): Task {
  const id = normId(ref, "task");
  return update<Task>(tree, id, "task", (t) => {
    // handed over: nothing here moves it but its taking back (strom task hand T… --back)
    assertNotHanded(t);
    if (t.state === "done" && state !== "open") throw new UsageError(`${id} is already done`);
    // what belongs to the state it leaves goes with it (core/queuebulk.ts: the same for many at once)
    return stateChanged({ ...t, ...(notes.length ? { notes: [...t.notes, ...notes] } : {}) }, state, fields, reason);
  }, { op: `task.${verb}`, summary: `${id} ${verb}${fields.result ? `: ${truncate(fields.result, 60)}` : ""}`, reason });
}

/**
 * strom task wake T… --retry (spec 089): the person returns waiting tasks to the agent from What waits — each one
 * core/retry.ts offers, all or none, under one lock: open, first in the queue once (the same time for all: the queue's
 * order between them), `retried` kept (the queue counts only the sessions after it), a note of what it waited on, the
 * browser's saves of it not taken dropped. No answer is written.
 */
function retryWake(ctx: Context, args: string[], opts: Record<string, unknown>): { text: string; data: Record<string, unknown> } {
  if ((typeof opts.answer === "string" && opts.answer.trim()) || opts.check !== undefined)
    throw new UsageError("--retry returns tasks to the agent with no answer — not with --answer or --check", { hint: "strom task wake T… --retry", code: "task.retry-answer" });
  const ids = [...new Set(args.map((a) => normId(a, "task")))];
  if (!ids.length) throw new UsageError("which tasks — strom task wake T… --retry");
  const expect = typeof opts.expect === "string" ? opts.expect : undefined;
  if (expect !== undefined && ids.length > 1) throw new UsageError("--expect goes with one task", { hint: `strom task wake ${ids[0]} --retry --expect <at>` });
  // the person's alone: strom's menu at their terminal, the Strom app's bridge — never an agent, nor a session's strom
  if (isAgent(ctx.env) || (ctx.env.STROM_SESSION && ctx.env.STROM_FOR_APP !== "1"))
    throw new UsageError(`returning a task to the agent is the person's (What waits: strom's menu, the Strom app) — never an agent's`, {
      hint: "go on with other work; a task that waits comes back when the person returns it or answers it",
      code: "task.retry-person",
      params: { tasks: ids.join(", ") },
    });
  const fromApp = ctx.env.STROM_FOR_APP === "1";
  const tree = ctx.tree();
  const shared = ctx.settings.shared()?.value;
  const why = [opts.reason, opts.note].find((v): v is string => typeof v === "string" && !!v.trim())?.trim();
  return tree.withTreeLock(() => {
    const at = now();
    const saves = allSaves(tree.root);
    const cache: RetryCache = { shared, saves, now: Date.parse(at) };
    const before = ids.map((id) => requireRecord<Task>(tree, id, "task"));
    for (const t of before) {
      assertNotHanded(t);
      if (t.state !== "waiting") throw new UsageError(`${t.id} does not wait (it is ${t.state}) — nothing to return to the agent`, { hint: `strom task show ${t.id}`, code: "task.not-waiting", params: { task: t.id } });
      if (expect !== undefined && expect !== t.updated)
        throw new UsageError(`${t.id} changed since (${t.updated}, not ${expect}) — nothing written`, { hint: `strom task show ${t.id}`, code: "task.changed", params: { task: t.id, at: t.updated } });
      const r = retryOf(tree, t, cache);
      if (!r || (!r.can && !r.until))
        throw new UsageError(`${t.id} waits for what the agent cannot manage alone (a letter, the family, an archive's permission, a request sent, a site or images its browser may not go to) — not returned to the agent`, {
          hint: `strom task show ${t.id}`,
          code: "task.retry-not",
          params: { task: t.id },
        });
      if (!r.can)
        throw new UsageError(`${t.id} was returned to the agent ${RETRY_MAX} times within a day — again after ${r.until}`, { hint: `strom task show ${t.id}`, code: "task.retry-limit", params: { task: t.id, until: r.until ?? "" } });
    }
    const lang = tree.lang;
    // what stopped them is looked at anew, for every task it stopped (core/putaside.ts)
    for (const t of before) {
      const c = causeOf(t);
      if (c) backAgain(tree, c, { why: `the person returned ${t.id}`, person: true });
    }
    const done = before.map((t) => {
      const on = truncate(waitOnNow(tree, t, saves) || t.what, 300);
      const note: Note = { text: phrase(lang, fromApp ? "retry.note.app" : "retry.note", { on }), at, by: tree.actor };
      const retried: NonNullable<Task["retried"]> = { at, by: tree.actor, ...(fromApp ? { givenIn: "app" as const } : {}), times: [...(t.retried?.times ?? []), at].slice(-RETRY_KEPT) };
      return stateChange(tree, t.id, "open", { queueAt: { do: "next", at }, retried, tried: undefined }, why ?? "returned to the agent from What waits", "wake", [note]);
    });
    // what the agent's browser was to save for them and never did: the next session saves it anew
    if (!tree.dryRun) {
      const rest = saves.filter((r) => !ids.includes(r.task) || r.taken !== undefined);
      if (rest.length < saves.length) storeSaves(tree.root, rest);
      // returned by the person: the browser lets the files through now — its question over, unless others are held still
      for (const host of new Set(saves.filter((r) => r.held && ids.includes(r.task)).map((r) => r.host))) if (!rest.some((r) => r.held && r.host === host)) troubleOver(ctx.env, host, ["downloads"]);
    }
    return { text: written(tree), data: { tasks: done, at, ...(done.length === 1 ? { task: done[0] } : {}) } };
  });
}

/**
 * strom task wait by an agent (spec 089 K1.8): images or pages of an archive its own browser may go to (the person's
 * "through the browser") and is ready for — never a wait for the person before its browser went there in this session:
 * refused, nothing written, the way through its browser said. Once it went there and could not (a check of the
 * person's at the archive, a login, the archive stopped it), the wait is written; its browser not ready, too — with its
 * address or book, What waits offers it back once it is (K1.6). A letter, the family, another wait with no address of
 * such an archive: never refused here. A sentence after the wait (agentBrowserAdvice) did not keep agents from it: the
 * queue of 30 November 2026 had seven such waits at one archive.
 */
/**
 * Of the images a wait asks for (strom task wait --images), those registered already and those whose sharper copy it
 * waits for (awaits.again, 1202): every one asked for registered — what else could be awaited but a sharper copy —, or
 * --again; else those a wait of the task for this book still waited for so (their copy did not come). The rest of a
 * range registered already (images 800 and 850 of 790–872) count saved: a range saved, never a sharper copy asked for.
 */
export function sharperAsked(tree: Tree, id: string, b: RecordSet, want: readonly number[], again: boolean): { registered: number[]; again: number[] } {
  const live = liveBook(tree, b.id)?.id ?? b.id;
  const reg = new Set([...registeredImages(tree, b.id), ...(live !== b.id ? registeredImages(tree, live) : [])]);
  const registered = want.filter((n) => reg.has(n));
  if (again && !registered.length) throw new UsageError(`--again: none of images ${runs([...want])} of ${b.id} is registered — the wait is for them as they are`, { hint: "leave out --again" });
  const t = tree.get<Task>(id);
  const had = t?.state === "waiting" && t.awaits && (liveBook(tree, t.awaits.recordset)?.id ?? t.awaits.recordset) === live ? (parseImageList(t.awaits.again ?? "") ?? []) : [];
  return { registered, again: again || registered.length === want.length ? registered : registered.filter((n) => had.includes(n)) };
}

/**
 * A wait for the person to save a sharper copy of images registered (1202), refused while the agent's own browser can
 * save it: the archive allowed "through the browser", the browser ready, and no part of each zoomed in tried in this
 * session (strom media save --crop) — the viewer gives a part of a page as sharp as the archive's image, where a whole
 * page is saved at most VIEWER_WHOLE_PX. Tried and it gave nothing (a check of a person, the archive stopped it, the
 * viewer drew no sharper part): the wait goes, its --on saying what stopped it.
 */
function refuseSharperWait(ctx: Context, tree: Tree, id: string, b: RecordSet, again: readonly number[]): void {
  if (!isAgent(ctx.env) || !again.length) return;
  const repo = b.repository ? tree.get<Repository>(b.repository) : undefined;
  const url = [b.url, repo?.url].find((x) => !!x && URL.canParse(x));
  if (!url) return;
  const a = bookBrowserArchive(tree, url, ctx.settings.shared()?.value);
  if (!a?.permitted || knownScreenOnly(url, knownTerms(ctx.env))) return;
  const agent = detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value;
  if (browserState(ctx.env, agent, tree.root).state !== "ready") return;
  if (sessionWithoutBrowser(ctx.env)) return refuseWaitInsteadOfNext(ctx, tree, id, a.host, a.title ?? a.host);
  const session = currentSession(tree, ctx.env, ctx.refs);
  if (!session) return;
  const since = Date.parse(session.started);
  const saves = allSaves(tree.root);
  const untried = again.filter((n) => !saves.some((r) => r.task === id && r.n === n && r.part && r.at >= since));
  if (!untried.length) return;
  const n = untried[0]!;
  throw new UsageError(
    `${id} not set waiting for a sharper copy of image${untried.length > 1 ? "s" : ""} ${runs([...untried])} of ${b.id}: your browser goes to ${a.title ?? a.host} and is ready — zoom in on the entry there yourself: strom media save ${id} --image ${n} --recordset ${b.id} --crop x,y,w,h --at <the archive's page of image ${n}> (the place as strom media view ${b.id}:${n} --crop gives it: the entry, not the page)`,
    {
      hint: `a wait for the person only once your browser could not (a check the archive asks of a person, the archive stopped it, the viewer gave no sharper part) — then strom task wait ${id} … again, its --on saying what stopped it`,
      code: "task.wait-sharper-own",
      params: { task: id, recordset: b.id, images: runs([...untried]) },
    },
  );
}

/**
 * A wait for the person's browser, or for images by the person's hand, in a session strom started without the browser
 * though the archive's way is the browser: nothing for the person to do — the task goes to its next session, which has
 * it (core/browsernext.ts). Once: a session that has none either, after one handed the task over, waits as asked.
 */
function refuseWaitInsteadOfNext(ctx: Context, tree: Tree, id: string, host: string, name: string): void {
  const next = browserInNext(ctx.env, tree.dryRun ? undefined : tree.root, host, id);
  if (next !== "next") return;
  const x = browserNextSaid(next, name, ctx.env, id);
  throw new UsageError(`${id} not set waiting — ${x.said}`, { hint: x.hint, code: "task.wait-next-session", params: { task: id, ...(host ? { host } : {}) } });
}

/** strom task wait --browser none there: for the archive the task's session met, that of its books, else any the research goes to so. */
function refuseBrowserNoneWait(ctx: Context, tree: Tree, id: string): void {
  if (!isAgent(ctx.env) || !sessionWithoutBrowser(ctx.env)) return;
  const agent = detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value;
  if (browserState(ctx.env, agent, tree.root).state !== "ready") return;
  const shared = ctx.settings.shared()?.value;
  const met = Object.keys(browserNext(tree.root, id)?.hosts ?? {})[0];
  if (met !== undefined) return refuseWaitInsteadOfNext(ctx, tree, id, met, met || "the archive");
  for (const w of tree.get<Task>(id)?.where ?? []) {
    const url = tree.get<RecordSet>(liveBook(tree, w)?.id ?? w)?.url;
    const a = url ? levelAt(tree, url, shared) : undefined;
    if (a && wayOf(a) === "browser") return refuseWaitInsteadOfNext(ctx, tree, id, a.host, a.title ?? a.host);
  }
  if (agentBrowser(tree, shared).on) refuseWaitInsteadOfNext(ctx, tree, id, "", "the archive");
}

/** strom task park --down: an archive's page or a catalogue that does not answer now — tried again by itself, the person's once every try is gone. */
function parkDown(ctx: Context, tree: Tree, id: string, raw: string, text: string, until: boolean): { text: string; data: unknown } {
  if (until) throw new UsageError("--down says when by itself (browser.again) — not with --until", { hint: `strom task park ${id} --down <URL> --reason "…"` });
  const url = URL.canParse(raw.trim()) ? new URL(raw.trim()) : undefined;
  if (!url || !/^https?:$/u.test(url.protocol)) throw new UsageError(`--down takes the http(s) address of the page that does not answer — not "${raw}"`, { hint: `strom task park ${id} --down https://archive.example.org/catalogue --reason "…"` });
  const host = url.hostname.toLowerCase();
  // (a question about it, or the archive's own refusal kept beside the limiter: never one that is down)
  const shared = ctx.settings.shared()?.value;
  const x = troubleOf(ctx.env, host)?.trouble ?? refusalOf(shared ? path.join(shared, "net") : undefined, host);
  if (x && x.kind !== "browser") throw new UsageError(`${host} is not down: ${x.kind === "refused" ? "it refused" : `it asks for what a person alone does (${x.kind})`} — never tried again by itself`, { hint: `strom task wait ${id} --on "…" --kind web --url ${url.href}` });
  const reason = impersonal(tree, "--reason", text);
  let after: AfterTry | undefined;
  const t = putAside(tree, id, (was) => {
    const { task, x: a } = afterSilence(tree, was, { host, url: url.href, reason }, { steps: ctx.settings.saveAgainMinutes(), now: Date.now() });
    after = a;
    return task;
  }, `${host} did not answer: ${truncate(reason, 80)}`);
  return {
    text: lines(written(tree), t.state === "waiting" ? `waits  ${t.waitingOn}\n${host} did not answer in ${after!.tries} tries: the user looks there now (strom's menu, What waits; the Strom app), their answer brings the task back — other work, else close the session` : `${id} ${putAsideSaid(after!, "")}`),
    data: { task: t },
  };
}

function refuseOwnBrowserWait(ctx: Context, tree: Tree, id: string, w: { on: string; wait?: Task["wait"]; awaits?: Task["awaits"]; awaitsCheck?: Task["awaitsCheck"]; book?: RecordSet }): void {
  if (!isAgent(ctx.env)) return;
  const kind = w.awaits ? "images" : w.awaitsCheck ? "check" : (w.wait?.kind ?? "other");
  if (kind === "letter" || kind === "family") return;
  // what no browser of the agent's does at any site — a check of a person is met there, never known beforehand
  if (w.wait?.byHand && w.wait.byHand !== "human-check") return;
  const bookUrl = (ref: string | undefined) => (ref ? tree.get<RecordSet>(liveBook(tree, ref)?.id ?? ref)?.url : undefined);
  const url = w.awaitsCheck?.url ?? w.wait?.url ?? (w.awaits ? w.book?.url : undefined) ?? firstUrlIn(w.on) ?? bookUrl(w.wait?.book);
  if (!url || !URL.canParse(url)) return;
  const a = bookBrowserArchive(tree, url, ctx.settings.shared()?.value);
  if (!a?.permitted) return;
  // an archive by hand whose images alone the person let the browser save: only a wait for those is the browser's
  if (a.imagesOnly && (!w.awaits || knownScreenOnly(url, knownTerms(ctx.env)))) return;
  const agent = detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value;
  if (browserState(ctx.env, agent, tree.root).state !== "ready") return;
  // no browser in this session: the next one has it; none there either, the wait stands
  if (sessionWithoutBrowser(ctx.env)) return refuseWaitInsteadOfNext(ctx, tree, id, a.host, a.title ?? a.host);
  const session = currentSession(tree, ctx.env, ctx.refs);
  if (!session) return;
  const since = Date.parse(session.started);
  // its browser went there in this session: the hook's record of a request (let through or refused), a tab's last page
  const host = new URL(url).hostname.toLowerCase();
  const bare = host.replace(/^www\./u, "");
  if (siteAskedSince(tree.root, webDomain(host), since) || [host, bare, `www.${bare}`].some((h) => (lastTabOn(tree.root, h)?.at ?? -Infinity) >= since)) return;
  const archive = a.title ?? a.host;
  const screen = knownScreenOnly(url, knownTerms(ctx.env));
  const how = screen
    ? `read it from the screen in your own tab (its viewer strom media save does not know: no image is saved) — ${url}`
    : w.awaits && a.forTask
      ? `strom media save ${id} --image <n> --at <the archive's page of that image> (its address not known: found there first — its search, its pages, from ${url})`
    : a.imagesOnly
      ? `strom media save ${id} --image <n> --at <the archive's page of that image> (its address not known: the book's own page, ${url}, opened first)`
    : w.awaits
      ? `strom media save ${id} --image <n> --at <the archive's page of that image> (several: --image 40-49 with one --at with {n})`
      : `open ${url} in your own tab — what a person would do there is yours: save or read its images (strom media save ${id} --image <n> --at <its page>), find the volume and its link, see what is online`;
  throw new UsageError(`${id} not set waiting: your browser goes to ${archive} (${a.imagesOnly ? "the person let it save the images this task needs" : a.forTask ? "the person let it work there for this task" : `the person allowed it "through the browser"`}) and is ready, and has opened no page there in this session — go there yourself: ${how}`, {
    hint: `a wait for the person only once your browser could not there (a check the archive asks of a person, a login, the archive stopped it) — then strom task wait ${id} … again, saying what stopped it (--by-hand login|paid|human-check)`,
    code: "task.wait-own-browser",
    params: { task: id, host: a.host },
  });
}

/** Tasks still to be done — the ones a new task must not repeat. */
const OPEN_STATES: string[] = ["open", "doing", "waiting", "parked"];
/** How alike two tasks' texts must be to be the same work: anywhere, or in the same books. */
const SAME_TEXT = 0.75;
const SAME_TEXT_IN_BOOK = 0.6;

/** How alike two task texts are (0–1): the share of their words in common, any script, accents and punctuation aside. */
export function alikeness(a: string, b: string): number {
  const words = (t: string) => new Set(foldText(t).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
  const [x, y] = [words(a), words(b)];
  if (!x.size || !y.size) return 0;
  const common = [...x].filter((w) => y.has(w)).length;
  return common / (x.size + y.size - common);
}

/**
 * The site of a check by the person (strom task wait --check): an http(s) address, and only once another way was
 * tried and the blocked way recorded (D9) — a search of this session (else of the task) that names the site: its
 * host or domain in its question or notes, or a record set of it.
 */
function checkUrl(ctx: Context, tree: Tree, id: string, raw: string): string {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    throw new UsageError(`--check takes the address of the site to check — not "${raw}"`, { hint: `strom task wait ${id} --check https://archive.example.org/book/5359 --on "…"` });
  }
  if (!/^https?:$/.test(u.protocol)) throw new UsageError(`--check takes an http(s) address — not "${raw}"`);
  const host = u.hostname.toLowerCase();
  const site = webDomain(host);
  const session = currentSession(tree, ctx.env, ctx.refs);
  const of = (x: string | undefined) => {
    if (!x || !URL.canParse(x)) return false;
    return webDomain(new URL(x).hostname.toLowerCase()) === site;
  };
  const names = (q: Search) => {
    const text = foldText([q.question, q.scope.pages ?? "", ...q.notes.map((n) => n.text)].join(" "));
    if (text.includes(foldText(host)) || text.includes(foldText(site))) return true;
    return q.recordsets.some((r) => {
      const b = tree.get<RecordSet>(r);
      return of(b?.url) || of(b?.repository ? tree.get<Repository>(b.repository)?.url : undefined);
    });
  };
  const recorded = tree.list<Search>("search").some((q) => !q.retracted && (session ? q.created >= session.started : q.task === id) && names(q));
  if (!recorded)
    throw new UsageError(
      `--check asks the user to look at ${host} — only after another way: no search recorded for ${site}${session ? " in this session" : ` for ${id}`}. ` +
        `First another way to the same records (another archive or fonds of the jurisdiction, the parish, an index, secondary sources); then record the blocked way: ` +
        `strom search add "<what was looked for>" --method web --result inconclusive --task ${id} --note "${host} refused automated access (or its terms forbid it); tried instead: <the other way>"`,
      { hint: `then strom task wait ${id} --check ${u.href} --on "<what the user checks there — impersonal, in the research language>"`, code: "task.check-search" },
    );
  return u.href;
}

/** The options that say what a waiting task waits for (task wait, task edit). */
const WAIT_OPTIONS = [
  { name: "kind", type: "string", value: WAIT_KINDS.join("|"), description: "what it waits for: letter (a request by post or e-mail — a registry office, an archive), family (a question to the family), web (a site to look at), other" },
  { name: "to", type: "string", value: "<whom>", description: "whom it waits on, as the user names them: the registry office, the archive, the family (impersonal)", max: 300 },
  { name: "request", type: "string", value: "notes/<file>.md", description: "the request's text, saved in the tree's notes/ first (the letter, the question to the family)" },
  { name: "url", type: "string", value: "<URL>", description: "the site it is about (http or https)" },
  { name: "book", type: "string", value: "<B…>", description: "the book the user is to search, when not the one --where names (where the trail was found)" },
  { name: "by-hand", type: "string", value: BY_HAND.join("|"), description: "why only a person does it at the site: login (an account), paid (paid access), human-check (it asks whether a person is there), panorama (street pictures no tool may take), place (a reading room, the place itself) — the person is told, and it is never given back to the agent by itself" },
] as const;

/**
 * A text the person reads (what a task waits for, whom): impersonal, never speaking as the agent — refused, with how to
 * write it, when it clearly addresses them (core/impersonal.ts).
 */
function impersonal(tree: Tree, flag: string, text: string): string {
  const word = addressesPerson(text, tree.lang);
  if (word)
    throw new UsageError(
      `${flag} speaks to the user ("${word}"): they read it in strom's menu and the Strom app, where nothing addresses them nor speaks as the agent — say what is needed and from whom, impersonal, in the research language`,
      { hint: `e.g. --on "reply of the registry office of <place> to the request of <date>", --on "images 40-45 of the baptisms to be saved from <link>"`, code: "task.addresses", params: { flag, word } },
    );
  return text.trim();
}

/**
 * --take-back of strom task wait (D15b): the facts and records a task of the person's instruction asks their yes to take
 * back — each one the research has and has not taken back, checked; undefined: none given. Only a task of an instruction
 * asks (an ordinary one takes back with its reason), never with --images, --check or --browser.
 */
/** The records a task of an instruction may ask to take back: those of the research (core/addonly.ts holds them). */
const TAKEN_BACK = new Set(["person", "family", "source", "repository", "recordset", "place", "search", "conflict", "hypothesis", "input", "media", "house"]);

function takeBackAsked(tree: Tree, id: string, opts: Record<string, unknown>): string[] | undefined {
  const ids = csvOpt(opts["take-back"]).map((x) => normId(x));
  if (!ids.length) return undefined;
  if (opts.images !== undefined || opts.check !== undefined || opts.browser !== undefined)
    throw new UsageError("--take-back asks the person a question of its own — not with --images, --check or --browser", { hint: `strom task wait ${id} --take-back ${ids[0]} --on "…"` });
  const task = requireRecord<Task>(tree, id, "task");
  if (!isInstruction(task))
    throw new UsageError(`${id} is not the person's instruction: it takes back with its reason (strom event retract E… --reason "…", strom person retract P… --reason "…") — no yes of the person's asked`, {
      hint: "strom help event retract",
      code: "task.take-back-ordinary",
    });
  for (const x of ids) {
    if (x.startsWith("E")) {
      let e;
      try {
        e = findEventOwner(tree, x).event;
      } catch (err) {
        if (isSharedNumber(err)) throw err;
        throw new UsageError(`--take-back: no fact ${x} in the research`, { hint: `strom person show <P…> (its facts with their E…)` });
      }
      if (e.retracted || e.status === "retracted") throw new UsageError(`--take-back: ${x} is taken back already`, { hint: `strom task wait ${id} --on "…"` });
      continue;
    }
    const kind = typeOfId(x);
    const r = kind && TAKEN_BACK.has(kind) ? (tree.get(x) as { retracted?: unknown; mergedInto?: string } | undefined) : undefined;
    if (!r) throw new UsageError(`--take-back: no record ${x} in the research`, { hint: "a fact (E…) or a record (P…, F…, S…)" });
    if (r.retracted || r.mergedInto) throw new UsageError(`--take-back: ${x} is taken back already`, { hint: `strom task wait ${id} --on "…"` });
  }
  return [...new Set(ids)];
}

/** What --kind, --to, --request, --url and --book say of a wait, checked; undefined: none given. */
function waitOptions(tree: Tree, id: string, opts: Record<string, unknown>, has: { images?: string | boolean; check?: boolean } = {}): NonNullable<Task["wait"]> | undefined {
  const wait: NonNullable<Task["wait"]> = {};
  if (opts.kind !== undefined) {
    const k = String(opts.kind).trim().toLowerCase();
    if (has.images || has.check) {
      // --kind images with --images (--kind check with --check) only repeats what the flag says: taken as said; so does
      // --kind web — the images are saved from a site, the check is of one: the flag says which
      if (k === (has.images ? "images" : "check") || k === "web") return waitOptions(tree, id, { ...opts, kind: undefined }, has);
      throw new UsageError(`--kind: --${has.images ? "images" : "check"} says the kind itself (${has.images ? "images the user saves by hand" : "a site only the user checks"})`, { hint: `leave out --kind` });
    }
    if (!(WAIT_KINDS as readonly string[]).includes(k)) throw new UsageError(`--kind is one of ${WAIT_KINDS.join(", ")} — not "${opts.kind}"`, { hint: "images saved by hand: --images B…:<numbers>; a site only the user checks: --check <URL>" });
    wait.kind = k as NonNullable<Task["wait"]>["kind"];
  }
  if (typeof opts.to === "string" && opts.to.trim()) wait.to = impersonal(tree, "--to", opts.to).slice(0, 300);
  if (opts.request !== undefined) wait.note = requestPath(tree.root, String(opts.request), id);
  if (opts.url !== undefined) {
    if (has.check) throw new UsageError("--url with --check: --check carries the site's address itself", { hint: "leave out --url" });
    const raw = String(opts.url).trim();
    if (!URL.canParse(raw) || !/^https?:$/.test(new URL(raw).protocol)) throw new UsageError(`--url takes an http(s) address — not "${raw}"`);
    wait.url = new URL(raw).href;
  }
  if (opts.book !== undefined) {
    const b = liveBook(tree, requireRecord<RecordSet>(tree, String(opts.book).trim(), "recordset").id);
    if (!b) throw new UsageError(`--book: ${String(opts.book).trim()} was taken back — the book the user is to search is another one`, { hint: "strom recordset list" });
    // --images names its book itself: the same one only repeats it (strom task wait checks it once the images are read)
    if (typeof has.images === "string") {
      if (b.id !== has.images) throw new UsageError(`--book with --images: the images are of ${has.images} — the book they are saved for is that one`, { hint: "leave out --book" });
    } else wait.book = b.id;
  }
  if (opts["by-hand"] !== undefined) {
    const why = String(opts["by-hand"]).trim().toLowerCase();
    if (!(BY_HAND as readonly string[]).includes(why)) throw new UsageError(`--by-hand is one of ${BY_HAND.join(", ")} — not "${opts["by-hand"]}"`, { hint: "anything else: say it in --on" });
    if (wait.kind === "letter" || wait.kind === "family") throw new UsageError(`--by-hand: why only a person does it at a site — a ${wait.kind} is a person's anyway`, { hint: "leave out --by-hand" });
    wait.byHand = why;
  }
  return Object.keys(wait).length ? wait : undefined;
}

/** A task's audit as the app and the agent read it (strom task audit --json, task show --json). */
function auditData(a: TaskAudit): Record<string, unknown> {
  return { task: a.task, at: a.at, findings: a.findings, fix: a.fix, kept: a.kept, fixed: a.fixed };
}

/** strom task show: how its wait is written, when strom finds it is not as it needs it — or the audit's fix of it. */
function auditShown(tree: Tree, t: Task, a: TaskAudit): string | undefined {
  const fixed = a.fixed ? `fixed by the audit ${localAt(a.fixed.at)}${a.fixed.made.length ? ` (${a.fixed.made.join(", ")} split off)` : ""} — undone by strom task audit ${t.id} --unfix` : undefined;
  if (!a.findings.length) return fixed;
  if (a.kept) return lines(`audit  kept as it is (${a.kept.kinds.join(", ")}) by ${a.kept.by} ${a.kept.at.slice(0, 10)}`, fixed);
  return lines(`audit  ${auditLine(tree, a, t)}`, fixed);
}

/**
 * strom task park whose reason names images of a book of the research: images saved by hand are a wait, not a park —
 * said to the agent with the exact command (K1.2). Nothing else: nothing said.
 */
function parkedForImages(tree: Tree, t: Task, reason: string): string | undefined {
  const as: Task = { ...t, state: "waiting", waitingOn: reason };
  delete as.awaits;
  delete as.awaitsCheck;
  delete as.awaitsPermission;
  delete as.wait;
  const index = bookIndex(tree);
  const parts = readWait(tree, as, index);
  if (!findingsOf(tree, as, { index, parts }).some((f) => f.kind === "images-as-text")) return undefined;
  return `check the task's wait: images of a book the user saves by hand are a wait, not a park — ${waitCommands(tree, as, parts)[0]} (${WAIT_CHECKLIST})`;
}

/** After strom task wait: what is still not as strom needs it, with the checklist and the command (K1.2). */
function checkWaitLine(tree: Tree, t: Task, shared: string | undefined): string | undefined {
  if (!audited(t)) return undefined;
  const a = auditOf(tree, t, { shared });
  if (!a.findings.length || a.kept) return undefined;
  return `check the task's wait: ${auditLine(tree, a, t)} — ${WAIT_CHECKLIST}`;
}

/** What a waiting task says of its wait, in a line: its kind, where it is dealt with, sent or not. */
function waitSaid(tree: Tree, t: Task): string | undefined {
  const w = waitState(tree, t);
  if (!w) return undefined;
  return `${w.waitKind} · ${w.group.name} (${w.group.key}) · ${w.phase === "sent" ? `sent ${w.sentDay}` : SENDABLE.includes(w.waitKind) ? "not sent yet" : "with the user"}`;
}

/**
 * The origin of a census task (strom task add --census <year>[:<house>], spec 106): census:<year>[:<house>] — refused
 * while census records are off for the research (the person's switch alone; the agent proposes it once).
 */
function censusOrigin(ctx: Context, tree: Tree, given: unknown): string | undefined {
  if (given === undefined) return undefined;
  const v = String(given).normalize("NFC").trim();
  if (!/^\d{3,4}(?::[\p{L}\p{M}\p{N}.\/-]{1,32})?$/u.test(v))
    throw new UsageError(`--census takes <year>[:<house>], not "${v}"`, { code: "census.value", hint: "strom task add … --census 1890:14" });
  if (!ctx.settings.census(tree.config))
    throw new UsageError("census records are off for this research: no census task is added — turning them on is the person's decision (the menu's settings, the Strom app)", {
      code: "census.off",
      hint: `propose it to the user once instead: strom census propose --why "<what a census could show, in the research language>" [--person P…]${censusProposal(tree) ? ` (proposed already: ${censusProposal(tree)!.id} — do not propose again)` : ""}`,
    });
  return `${CENSUS_PREFIX}${v}`;
}

/** How many notes of what is known strom task manual --all shows of a task (the last ones). */
const KNOWN_SHOWN = 3;

register(
  {
    path: ["task", "add"],
    summary: "Add a task: what, where, why, done-when (all required)",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "Levels: intake (process an input), locate (find where records are), link (prove a parent/marriage),\n" +
      "verify (independent second reading), enrich (details of a placed person), request (ask an archive),\n" +
      "narrate (write the story). Priority 1 (low) – 5 (urgent), default 3 — added in a session, at most the priority of\n" +
      "the session's task (a follow-up never goes before the work it came from).\n" +
      "Off the lines (a research of several lines, none of the task's people in one — a side branch): taken as\n" +
      "queue.offLine says (occasional by default: now and then one, the rest after the lines' work; a branch's own choice:\n" +
      "strom offline set), unless it names a hypothesis or conflict of a line (--about H…),\n" +
      "would join people to the tree, or says how it helps a line: --helps (an ancestor's sibling as a godparent or\n" +
      "witness, the same house, a surname for an ancestor — not the sibling's own family for its own sake).\n" +
      "The person's own instruction (--instruction, --material I…): their words as the task, the files it is about —\n" +
      "right after the task at work in the queue (a later one after an earlier one), worked by the agent only adding\n" +
      "to the research; its changes undone as a whole by the person: strom task undo T…. Not inside an agent's session.",
    args: [{ name: "what", description: 'what to find, one line: "Baptism of Jan Novák (~1905)" — with --instruction: the instruction\'s words', required: true }],
    options: [
      { name: "level", type: "string", value: "<level>", description: TASK_LEVELS.join(", ") },
      { name: "where", type: "string", multiple: true, value: "<B…|text>", description: "record set ID or a precise description (repeatable)" },
      { name: "why", type: "string", value: "<text>", description: "why it matters for the research", max: 1000 },
      { name: "done-when", type: "string", value: "<text>", description: "what counts as done (found, or searched completely)", aliases: ["done"], max: 500 },
      { name: "priority", type: "string", value: "1-5", description: "default 3" },
      { name: "about", type: "string", multiple: true, value: "<who>", description: "person/record the task is about, also a conflict X… or hypothesis H… it decides (repeatable)" },
      { name: "research", type: "string", value: "<G…>", description: "research it belongs to (default: the only active one)" },
      { name: "helps", type: "string", value: "<text>", description: HELPS_DESCRIPTION, max: 500 },
      { name: "note", type: "string", value: "<text>", description: "short note" },
      { name: "anyway", type: "boolean", description: "add it although an open task of the same person and level reads the same (it is really other work)" },
      { name: "census", type: "string", value: "<year>[:<house>]", description: "a census task (one household, year, house): only while census is on; off: strom census propose" },
      { name: "instruction", type: "boolean", description: `the person's own instruction (up to ${INSTRUCTION_MAX} characters): the words are the task — first in the queue, worked only adding; no --level, --where, --why, --done-when` },
      { name: "material", type: "string", multiple: true, value: "<I…>", description: `a file of the material the instruction is about (repeatable, at most ${INSTRUCTION_MOST_FILES}; implies --instruction)` },
    ],
    examples: [
      'strom task add "Křest Jana Nováka (~1905)" --level link --where B0001 --why "potvrdí otce Josefa" --done-when "zápis nalezen, nebo ročníky 1903-1907 prohledány celé" --about P0001 --priority 4',
      'strom task add "Zpracovat kresbu rodokmenu, doplnit osoby do stromu" --material I0003',
    ],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      if (opts.instruction === true || listOpt(opts.material).length) return addInstructionTask(ctx, tree, args[0]!, listOpt(opts.material), opts);
      refuseInHistorySession(tree, currentSession(tree, ctx.env, ctx.refs), "strom task add");
      if (isAgent(ctx.env)) refuseInReread(tree, currentSession(tree, ctx.env, ctx.refs), "strom task add");
      const census = censusOrigin(ctx, tree, opts.census);
      const missing = [!opts.level && "--level", !listOpt(opts.where).length && "--where", !opts.why && "--why", !opts["done-when"] && "--done-when"].filter(Boolean);
      if (missing.length)
        throw new UsageError(`a task needs ${missing.join(", ")}`, { hint: "a task without where is a wish: name the record set (B…) or describe exactly where to look" });
      if (!TASK_LEVELS.includes(opts.level as (typeof TASK_LEVELS)[number])) throw new UsageError(`invalid --level "${opts.level}"`, { hint: TASK_LEVELS.join(", ") });
      const asked = opts.priority === undefined ? 3 : Number(opts.priority);
      if (!Number.isInteger(asked) || asked < 1 || asked > 5) throw new UsageError("--priority must be 1..5");
      const where = listOpt(opts.where).map((w) => (/^[Bb]\d+$/.test(w) ? requireRecord<RecordSet>(tree, w, "recordset").id : w));
      const subject = subjects(tree, listOpt(opts.about));
      const research = defaultResearch(tree, opts.research, subject);
      // a "what" longer than one line holds: its start is the what, the rest the task's first note (K3)
      let what = args[0]!.trim();
      let whatMore: string | undefined;
      if (what.length > WHAT_MAX) {
        const was = what.length;
        const { head, rest } = splitText(what, WHAT_MAX - 2);
        what = `${head} …`;
        whatMore = `… ${rest}`;
        tree.notices.push(`note: the what was ${was} characters (a task's what holds ${WHAT_MAX}): its start is the what, the rest went into the task's notes`);
      }
      // The same work again: an open task of the same person and level that reads the same (or nearly, in the same
      // books) — not added; what is new goes into that one.
      if (!opts.anyway) {
        const books = new Set(where.filter((w) => /^B\d+$/.test(w)));
        const same = tree
          .list<Task>("task")
          .filter((x) => OPEN_STATES.includes(x.state) && x.level === opts.level && x.research === research && x.subject.some((s) => subject.includes(s)))
          .map((x) => ({ x, alike: alikeness(x.what, what), books: x.where.some((w) => books.has(w)) }))
          .filter((m) => m.alike >= SAME_TEXT || (m.books && m.alike >= SAME_TEXT_IN_BOOK))
          .sort((a, b) => b.alike - a.alike)[0];
        if (same)
          throw new UsageError(`a task like this is open already: ${same.x.id} p${same.x.priority} ${same.x.level} "${truncate(same.x.what, 70)}"`, {
            hint: `add to it: strom task edit ${same.x.id} --priority … --where … --note "…" — or, if it is really other work: --anyway`,
            details: { task: same.x.id },
          });
      }
      const held = cappedPriority(ctx, tree, asked, "T…");
      const priority = held.priority;
      const t = create<Task>(
        tree,
        "task",
        {
          level: opts.level as Task["level"],
          priority,
          what,
          where,
          why: String(opts.why).trim(),
          doneWhen: String(opts["done-when"]).trim(),
          subject,
          research,
          state: "open",
          origin: census ?? tree.actor,
          ...(helpsOpt(opts.helps) ? { helps: helpsOpt(opts.helps) } : {}),
          note: [whatMore, typeof opts.note === "string" ? opts.note : undefined].filter(Boolean).join("\n") || undefined,
        },
        (id) => `+${id} task "${truncate(what, 60)}"`,
      );
      // the same person, the same kind of work, the same books: most likely the same task
      const books = new Set(where.filter((w) => /^B\d+$/.test(w)));
      const similar = tree
        .list<Task>("task")
        .filter((x) => x.id !== t.id && OPEN_STATES.includes(x.state) && x.level === t.level)
        .filter((x) => x.subject.some((s) => t.subject.includes(s)) && (books.size === 0 || x.where.some((w) => books.has(w))));
      // A link without images can only wait for the user: say now what to download, while
      // it is known — not in a session spent finding out that there is nothing to read.
      const noImages = lacksImages(tree, t);
      // a file the person put at someone themselves (their portrait, an attachment of theirs): who it is of is theirs
      const placed = placedNamed(tree, [what, whatMore, ...t.where, t.why, typeof opts.note === "string" ? opts.note : undefined, ...t.subject]);
      return {
        text: lines(
          written(tree),
          held.line?.replace("T…", t.id),
          ...placed.lines,
          ...similar.map((x) => `⚠ similar ${x.state} task ${x.id} "${truncate(x.what, 60)}" — if it is the same, keep one: strom task drop ${t.id} --reason "duplicate of ${x.id}" and strom task edit ${x.id} --where … --note "…"`),
          offTreeLine(tree, t),
          offLineLine(tree, t, ctx.settings.offLine(tree.config)),
          noImages ? `· no images for it here yet — if the user has to download them, say which now: strom task wait ${t.id} --images B…:<numbers> --on "<the book, its link, which images>"` : undefined,
        ),
        data: { task: t, similar: similar.map((x) => x.id), needsImages: noImages, ...(placed.lines.length ? { placed: placed.placed } : {}), ...offLineData(tree, t, ctx.settings.offLine(tree.config)), ...(held.lowered ? { priorityLowered: held.lowered } : {}) },
      };
    },
  },
  {
    path: ["task", "next"],
    summary: "The task to work on now (never asks — the queue is ordered)",
    description: CONVERSATION_ORDER,
    group: "tasks",
    tree: true, quotes: true,
    options: [
      { name: "research", type: "string", value: "<G…>", description: "only this research" },
      { name: "level", type: "string", value: "<level>", description: "only this level" },
      // behind the experiment's gate: the tasks of history only when asked for by name (core/queue.ts)
      { name: "history", type: "boolean", hidden: true, description: "the tasks of history too (after all the research)" },
    ],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const research = typeof opts.research === "string" ? resolveResearch(tree, opts.research).id : undefined;
      const strategy = ctx.settings.strategy(tree.config);
      // never a task another agent works on now (other conversations, runs in this tree)
      const held = othersAtWork(tree, ctx.env).tasks;
      const aside = new Map<string, Aside>();
      const queue = rankedQueue(tree, { ...(research ? { research } : {}), ...(opts.level ? { level: String(opts.level) } : {}), strategy, ...(opts.history ? { history: true } : {}), aside }).filter((r) => !held.has(r.task.id));
      const first = queue[0];
      if (!first) {
        const again = asideLines(asideCauses(tree, aside, (t) => (!opts.level || t.level === String(opts.level)) && (!research || t.research === research)));
        const unlinked = tree.list<Task>("task").filter(offTree(tree)).filter((t) => t.state === "open").length;
        // work whose archive is left alone for a while: it comes back by itself, nothing to add for it
        const later = asleepLines(tree);
        const text = unlinked
          ? `no open task of the tree — ${unlinked} wait about people nothing links to it yet (strom task list --off-tree): test the hypothesis that would join them, or ask the user`
          : later || again
            ? "no open task to work on now"
            : "no open tasks → strom research show <G…> to see what is missing, then strom task add";
        // nothing of this line: what the common queue has besides (work of other lines, and about nobody of any)
        const common = research ? rankedQueue(tree, { strategy }).filter((r) => !held.has(r.task.id)).length : 0;
        return { text: lines(text, common ? `not of ${research}: ${common} open in the common queue → strom task next` : undefined, decisionLines(tree), again, later, neverLine(tree, ctx.settings.offLine(tree.config))), data: { task: null, offTree: unlinked } };
      }
      const t = first.task;
      return {
        text: lines(taskDetail(tree, t, ctx), "", `first because: ${first.why} (queue: ${strategy})`, `start it: strom task start ${t.id}`),
        data: { task: t, why: first.why, ...rankData(first), strategy, queueLength: queue.length },
      };
    },
  },
  {
    path: ["task", "list"],
    summary: "The task queue in order (or all tasks with --state)",
    description:
      "The order (setting queue.strategy): balanced — work that can be done now before work waiting for a download,\n" +
      "the nearest ancestors first, a line that just had sessions waits for the others, a task tried again and again\n" +
      "sinks; depth — stay on the line of the last sessions; priority — strict priority. --json says why for each.\n" +
      CONVERSATION_ORDER,
    group: "tasks",
    tree: true, quotes: true,
    options: [
      { name: "state", type: "string", value: "<state>", description: "open (default queue), doing, done, parked, waiting, dropped, all" },
      { name: "all", type: "boolean", description: "every task, whatever its state (the same as --state all)" },
      { name: "research", type: "string", value: "<G…>", description: "only this research" },
      { name: "level", type: "string", value: "<level>", description: "only this level" },
      { name: "kind", type: "string", value: "<kind>", description: `only this kind of work: ${TASK_KINDS.join(", ")} (verify: every verification against the originals)` },
      { name: "about", type: "string", value: "<who>", description: "only tasks about this person/record (also X…, H…)", readAs: ["person"] },
      { name: "off-tree", type: "boolean", description: "the open tasks that wait out of the queue: about people nothing links to the tree yet" },
      { name: "book", type: "string", value: "<B…>", description: "the tasks that need this book (open, at work, parked, waiting — open first; with --state only those): strom task books", readAs: ["recordset"] },
      { name: "full", type: "boolean", description: "--json: whole records instead of one row each" },
      { name: "handed", type: "boolean", description: "the tasks handed over: to whom, since when, what came of them (of several sent as one file: how many came back)" },
      { name: "review", type: "boolean", description: "the tasks to look at again after a change of the tree, their changes and proposals (strom task review)" },
      {
        name: "order",
        type: "string",
        value: "gain",
        description: "with --state waiting: what helps the tree most first (gain: a new generation +50, the direct line +30, +10 a task it frees, at most 10), then as listed — each row says why",
      },
    ],
    examples: ["strom task list", "strom task list --state waiting", "strom task list --state waiting --order gain", "strom task list --kind verify", "strom task list --book B0001", "strom task list --review", "strom task list --handed"],
    run(ctx, input) {
      const tree = ctx.tree();
      // the tasks to look at again (spec 194 K2.1): a listing of its own
      if (input.opts.review) return reviewListing(ctx, tree);
      // the tasks handed over (core/handover.ts): a listing of its own
      if (input.opts.handed) {
        const files = handedFiles(tree);
        const groups = handedGroups(tree);
        const long = (t: Task) => handedLong(t, Date.now(), groups.get(t.handed!.id));
        const said = files.map((f) => {
          const t = f.of.find((x) => x.state === "handed")!.task;
          const late = long(t) ? ` · ${handedDays(t, Date.now(), groups.get(f.handover))} days without a word` : "";
          if (f.of.length === 1) return `${t.id} → ${f.to} · since ${f.since} · ${handedTo(t)!.results ? `results ${handedTo(t)!.results}` : "no result yet"}${late}`;
          const last = f.lastResultAt ? ` · last result ${dayOf(f.lastResultAt)}` : "";
          return lines(
            `${f.tasks} tasks in one file → ${f.to} · since ${f.since} · returned ${f.returned} of ${f.tasks}${f.back ? ` · taken back ${f.back}` : ""}${last}${late}`,
            ...f.of.map((x) => `  ${x.task.id} ${x.state === "handed" ? (x.result ? `handed over still (in result ${x.result})` : "handed over") : x.state === "back" ? "taken back" : `returned in result ${x.result} · ${x.task.state}`}`),
          );
        });
        const rows = files.flatMap((f) => f.of.flatMap((x) => (x.state === "handed" ? [{ id: x.task.id, what: x.task.what, ...handedTo(x.task)!, days: handedDays(x.task), handover: f.handover }] : [])));
        return {
          text: said.length ? said.join("\n") : "no task is handed over",
          data: {
            handed: rows,
            groups: files.filter((f) => f.of.length > 1).map(({ of, ...f }) => ({ ...f, remind: long(of.find((x) => x.state === "handed")!.task), of: of.map(({ task, ...x }) => ({ id: task.id, ...x })) })),
          },
        };
      }
      if (input.opts.all && input.opts.state !== undefined && input.opts.state !== "all")
        throw new UsageError(`--all is every state, --state ${String(input.opts.state)} one of them — not both`, { hint: `strom task list --state ${String(input.opts.state)}` });
      // --all: what --state all lists
      const opts = input.opts.all ? { ...input.opts, state: "all" } : input.opts;
      const research = typeof opts.research === "string" ? resolveResearch(tree, opts.research).id : undefined;
      const kind = opts.kind === undefined ? undefined : parseTaskKind(String(opts.kind));
      if (opts.kind !== undefined && !kind) throw new UsageError(`no kind of work ${String(opts.kind)}: ${TASK_KINDS.join(", ")}`, { code: "task.kind", hint: "strom task list --kind verify" });
      // what helps most first (spec 105 K4.1): the gain of What waits, so only of the tasks that wait
      const byGain = opts.order !== undefined;
      if (byGain && opts.order !== "gain") throw new UsageError(`--order ${String(opts.order)}: only gain (what helps the tree most first)`, { code: "task.order", hint: "strom task list --state waiting --order gain" });
      if (byGain && (opts.state !== "waiting" || opts.book !== undefined || opts["off-tree"]))
        throw new UsageError("--order gain orders the tasks that wait for the user: only with --state waiting (no --book, no --off-tree)", { code: "task.order", hint: "strom task list --state waiting --order gain" });
      let all: Task[];
      const why = new Map<string, string>();
      const ranks = new Map<string, Ranked>();
      const off = offTree(tree);
      const aside = new Map<string, Aside>();
      let book: RecordSet | undefined;
      if (opts.book !== undefined) {
        if (opts["off-tree"]) throw new UsageError("--book is the tasks of one book, --off-tree those out of the queue — not both", { hint: `strom task list --book ${String(opts.book)}` });
        const ref = normId(String(opts.book), "recordset");
        book = liveBook(tree, ref);
        if (!book) {
          const b = tree.get<RecordSet>(ref);
          throw new UsageError(b?.type === "recordset" ? `${ref} was taken back: no task needs it` : `no record set ${ref}`, { hint: "strom task books --all", code: "task.book" });
        }
      }
      if (book) {
        all = tasksOfBook(tree, book.id).filter((t) => !opts.state || opts.state === "all" || t.state === opts.state || (opts.state === "open" && t.state === "doing"));
        if (research) all = all.filter(ofResearch(tree, resolveResearch(tree, research)));
        if (opts.level) all = all.filter((t) => t.level === opts.level);
      } else if (opts["off-tree"]) all = tree.list<Task>("task").filter((t) => t.state === "open" && off(t) && (!opts.level || t.level === opts.level));
      else if (!opts.state) {
        const ranked = rankedQueue(tree, { ...(research ? { research } : {}), ...(opts.level ? { level: String(opts.level) } : {}), strategy: ctx.settings.strategy(tree.config), aside });
        for (const r of ranked) {
          why.set(r.task.id, r.why);
          ranks.set(r.task.id, r);
        }
        all = ranked.map((r) => r.task);
      } else {
        all = tree.list<Task>("task").filter((t) => opts.state === "all" || t.state === opts.state);
        if (research) all = all.filter(ofResearch(tree, resolveResearch(tree, research)));
        if (opts.level) all = all.filter((t) => t.level === opts.level);
      }
      if (opts.about) {
        const id = subjects(tree, [String(opts.about)])[0]!;
        all = all.filter((t) => t.subject.includes(id));
      }
      // census records off (spec 106): their tasks held out of the queue — listed with --kind census or a state, marked
      const censusNow = ctx.settings.census(tree.config);
      const censusHeldNow = censusNow ? [] : tree.list<Task>("task").filter((t) => censusHeld(t, false) && (!opts.level || t.level === opts.level) && (!research || t.research === research));
      if (!opts.state && !opts["off-tree"] && !book && kind === "census") all = [...all, ...censusHeldNow.filter((t) => !all.includes(t))];
      // the history of the houses off (spec 030 part 2): its tasks raised by themselves held the same way
      const housesNow = ctx.settings.houses(tree.config);
      const houseHide = houseHidden(tree, housesNow);
      const houseHeldNow = housesNow ? [] : tree.list<Task>("task").filter((t) => houseHide(t) && (!opts.level || t.level === opts.level) && (!research || t.research === research));
      if (!opts.state && !opts["off-tree"] && !book && kind === "house") all = [...all, ...houseHeldNow.filter((t) => !all.includes(t))];
      if (kind) all = all.filter((t) => taskKind(t) === kind);
      // the gain of each waiting task: its own item's, else (a task only one of an archive question's tasks) the question's
      const gains = new Map<string, Gain>();
      if (byGain) {
        const items = waitingFor(tree, { shared: ctx.settings.shared()?.value, stories: false, gain: true });
        for (const w of items) if (w.task && w.item.gain) gains.set(w.task.id, w.item.gain as Gain);
        for (const w of items)
          if (!w.task && w.item.gain && Array.isArray(w.item.tasks)) for (const id of w.item.tasks as unknown[]) if (!gains.has(String(id)) && !items.some((x) => x.task?.id === id)) gains.set(String(id), w.item.gain as Gain);
        // the most first, then as they were listed (a stable sort)
        all = [...all].sort((a, b) => (gains.get(b.id)?.score ?? 0) - (gains.get(a.id)?.score ?? 0));
      }
      const censusMark = (t: Task) => !censusNow && censusHeld(t, false);
      const houseMark = (t: Task) => !housesNow && houseHeldNow.includes(t);
      // the person's answer waiting for the agent's next session (spec 185): marked, its sessions read once
      const starts = sessionStarts(tree);
      const answered = (t: Task) => (t.answers?.length ? answeredOf(tree, t, starts) : undefined);
      const row = (t: Task) => {
        const line = taskLine(t);
        const r = answered(t) ? [...line.slice(0, 3), line[3] ? `${line[3]} answered` : "[answered]", ...line.slice(4)] : line;
        const shown = censusMark(t) ? [...r.slice(0, -1), `${r[r.length - 1]} · held: census off`] : houseMark(t) ? [...r.slice(0, -1), `${r[r.length - 1]} · held: houses off`] : r;
        if (!byGain) return shown;
        const g = gains.get(t.id);
        return [...shown, g ? `+${g.score}${g.says ? ` ${g.says}` : ""}` : ""];
      };
      // a page at most LIST_PAGE_MAX rows, whatever --limit says: under ~20 kB
      const page = paginate(all, Math.min(ctx.limit, LIST_PAGE_MAX), ctx.page);
      // the queue says what waits out of it for a link to the tree
      const held = !opts.state && !opts["off-tree"] && !opts.about && !book && !kind ? tree.list<Task>("task").filter((t) => t.state === "open" && off(t)).length : 0;
      if (book)
        return {
          text: lines(
            `${book.id} ${book.title}${book.url ? ` · ${book.url}` : ""}`,
            all.length ? lines(table(page.items.map(taskLine)), moreLine(page, `strom task list --book ${book.id}`)) : "no task needs it now",
          ),
          data: {
            book: book.id,
            total: page.total,
            tasks: page.items.map((t) => ({ ...(opts.full ? t : { id: t.id, priority: t.priority, level: t.level, state: t.state, what: t.what, subject: t.subject, ...(t.wait ? { wait: t.wait } : {}) }), ...waitState(tree, t) })),
          },
        };
      const causes = !opts.state && !opts["off-tree"] && !opts.about ? asideCauses(tree, aside, (t) => (!opts.level || t.level === opts.level) && (!research || t.research === research)) : [];
      return {
        text: lines(
          all.length ? lines(table(page.items.map(row)), moreLine(page, "strom task list")) : ui(tree.lang, "ui.task.none"),
          held ? `${held} more wait out of the queue: about people nothing links to the tree yet (strom task list --off-tree)` : undefined,
          !opts.state && !opts["off-tree"] && !opts.about && !book && kind !== "census" && censusHeldNow.length
            ? `${censusHeldNow.length} census task${censusHeldNow.length === 1 ? "" : "s"} held: census records are off for this research — back by themselves once the person turns them on (strom task list --kind census)`
            : undefined,
          !opts.state && !opts["off-tree"] && !opts.about && !book && kind !== "house" && houseHeldNow.length
            ? `${houseHeldNow.length} task${houseHeldNow.length === 1 ? "" : "s"} of the houses held: the history of the houses is off for this research — back by themselves once the person turns it on (strom task list --kind house)`
            : undefined,
          !opts.state && !opts["off-tree"] && !opts.about ? decisionLines(tree, (t) => (!opts.level || t.level === opts.level) && (!research || t.research === research)) : undefined,
          asideLines(causes),
          !opts.state && !opts["off-tree"] && !opts.about && !research ? neverLine(tree, ctx.settings.offLine(tree.config)) : undefined,
          !opts.state && !opts["off-tree"] && !opts.about ? asleepLines(tree, (t) => (!opts.level || t.level === opts.level) && (!research || t.research === research)) : undefined,
        ),
        data: {
          total: page.total,
          ...(causes.length ? { aside: causes } : {}),
          tasks: page.items.map((t) => ({
            ...(opts.full ? t : { id: t.id, priority: t.priority, level: t.level, state: t.state, what: t.what, subject: t.subject, ...(t.wait ? { wait: t.wait } : {}) }),
            ...(why.has(t.id) ? { why: why.get(t.id) } : {}),
            ...(ranks.get(t.id) ? rankData(ranks.get(t.id)!) : {}),
            ...waitState(tree, t),
            ...(censusMark(t) ? { held: "census off" } : houseMark(t) ? { held: "houses off" } : {}),
            ...(gains.has(t.id) ? { gain: gains.get(t.id) } : {}),
            ...((a) => (a ? { answered: a } : {}))(answered(t)),
          })),
          ...(censusHeldNow.length ? { censusHeld: censusHeldNow.length } : {}),
          ...(houseHeldNow.length ? { housesHeld: houseHeldNow.length } : {}),
        },
      };
    },
  },
  {
    path: ["task", "books"],
    summary: "The books most tasks need: one download by hand serves them all",
    description:
      "The record sets the tasks name (where B…, the book a task waits for) — open, at work, parked and waiting tasks —\n" +
      `the most tasks first (then the most waiting, then by ID). Only books worth downloading by hand: at least books.minTasks (default ${BOOKS_MIN_TASKS})\n` +
      "tasks (--min), access online-free or online-login, not whole on disk, and something the archive's terms let be\n" +
      "offered — the whole book, or the images its tasks need and are not on disk yet. Each with its archive, years, the\n" +
      "tasks (how many wait), its images (on disk, missing when the catalog knows how many), the images needed and its\n" +
      "folder of the shared inbox. A task naming no book is not counted: the numbers are a lower bound. Nothing is\n" +
      "offered as a duty — the agent reads on online either way. What the archive's terms let be downloaded (download): whole,\n" +
      "range (the images the tasks need), selected (only those), none — with the terms' words (downloadTerms). How to get\n" +
      "it by hand (get): whole — the whole book at once (whole: as one ZIP file, after logging in; saved into its folder, a\n" +
      "ZIP unpacked when taken), images — image by image. An archive whose terms offer the whole book gives it only to an\n" +
      "account it approved: whether the user has it is their switch (strom task books whole <archive> yes|no — the user's\n" +
      "alone); after it the waiting tasks whose words say the other way: strom task books fix <archive>.",
    group: "tasks",
    tree: true, quotes: true,
    options: [
      { name: "min", type: "string", value: "<n>", description: `at least this many tasks (default the research's books.minTasks, ${BOOKS_MIN_TASKS} unless set)` },
      { name: "all", type: "boolean", description: "every book some task needs, whatever its access, tasks or images on disk" },
    ],
    examples: ["strom task books", "strom task books --min 3", "strom task books --all --json"],
    run(ctx, input) {
      const tree = ctx.tree();
      let min = minTasksOf(tree);
      if (input.opts.min !== undefined) {
        const raw = String(input.opts.min).trim();
        if (!/^\d{1,3}$/u.test(raw) || Number(raw) < 1) throw new UsageError(`--min ${raw}: a whole number from 1 to 999`, { hint: `strom task books --min ${BOOKS_MIN_TASKS}`, code: "task.books.min" });
        min = Number(raw);
      }
      const rows = bookRows(tree, min);
      const shown = input.opts.all ? rows : rows.filter((r) => r.offer);
      const page = paginate(shown, Math.min(ctx.limit, LIST_PAGE_MAX), ctx.page);
      const shared = ctx.settings.shared()?.value;
      const dirOf = (r: BookRow) => (shared ? path.join(shared, "inbox", r.folder) : undefined);
      const bookLines = (r: BookRow) => {
        const states = [r.waiting ? `${r.waiting} waiting` : "", r.parked ? `${r.parked} parked` : ""].filter(Boolean);
        const images = r.images !== undefined ? `images ${r.images}, on disk ${r.onDisk}, missing ${r.missing}` : `images on disk ${r.onDisk} (how many it has is not known)`;
        const dir = dirOf(r);
        return [
          `${r.id} ${r.title}`,
          `  ${[r.archive?.name, r.years, r.access].filter(Boolean).join(" · ")}`,
          `  ${r.tasks} task${r.tasks > 1 ? "s" : ""}${states.length ? ` (${states.join(", ")})` : ""} · ${images}${r.need ? ` · needed, not on disk ${r.need}` : ""}`,
          r.get && r.whole ? `  get: ${getSaid(r)}` : undefined, // only where the archive knows a whole book: else image by image, said by "needed"
          `  folder ${dir ? ctx.display(dir) : `inbox/${r.folder}`}`,
          r.countUnknown ? `  count not known (images 1–${r.countUnknown.from1to} on disk) — offered until it is: strom recordset edit ${r.id} --images <n> (from the archive's page / strom fetch <connector> <book> --list --recordset ${r.id}); never the highest number saved` : undefined,
          r.url ? `  ${r.url}` : undefined,
          `  strom task list --book ${r.id}`,
        ];
      };
      const none = input.opts.all
        ? "no task names a book (where B…)"
        : rows.length
          ? `no book worth downloading by hand: at least ${min} tasks, online, not whole on disk, the whole book or the images its tasks need to offer (every book the tasks name: strom task books --all)`
          : "no task names a book (where B…)";
      return {
        text: shown.length ? lines(...page.items.flatMap(bookLines), moreLine(page, `strom task books${input.opts.all ? " --all" : ""}`)) : none,
        data: {
          min,
          total: page.total,
          books: page.items.map((r) => ({ ...r, ...(dirOf(r) ? { dir: dirOf(r) } : {}) })),
        },
      };
    },
  },
  {
    path: ["task", "manual"],
    summary: "The manual tasks, listed",
    description:
      "The waiting tasks whose result is saved by hand as files into a folder of the shared inbox: what to do, the link,\n" +
      "the book, the images' numbers, the folder, the name of the file, and the state (what lies there, what is missing,\n" +
      "what the research has already). Tasks with a site and no folder are only counted. --all: the other waiting tasks\n" +
      "too, by what they wait for — a site with no folder, a letter or an e-mail, the family, other: what to find out, the\n" +
      "link, the people and books it is about, what is known, how the answer is written (a person gives it); one that only\n" +
      "a person does is marked. Requests sent, sites to check and archives' permissions are only counted. With task IDs:\n" +
      "also why, where, the goal and the notes; of a task that waits for nothing any more, its state and result. Only reads.",
    group: "tasks",
    tree: true, quotes: true,
    args: [{ name: "tasks", description: "task IDs (T0001); none: every manual task", variadic: true }],
    options: [
      { name: "all", type: "boolean", description: "the other waiting tasks too: a site with no folder, a letter, the family, other" },
      { name: "short", type: "boolean", description: "one row a task: its ID, the site, the images missing, what (--all: its kind too)" },
    ],
    examples: ["strom task manual", "strom task manual --all", "strom task manual --short", "strom task manual T0001", "strom task manual --json"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const shared = ctx.settings.shared()?.value;
      const t = (key: UIKey, values?: Record<string, string | number>) => ui(tree.lang, key, values);
      const wide = Math.max(...(["todo", "link", "book", "images", "dir", "file", "state", "why", "where", "goal", "note", "result"] as const).map((k) => t(`ui.task.manual.${k}`).length)) + 1;
      const field = (key: "todo" | "link" | "book" | "images" | "dir" | "file" | "state" | "why" | "where" | "goal" | "note" | "result", text: string) => `  ${`${t(`ui.task.manual.${key}`)}:`.padEnd(wide)} ${text.trim()}`;
      const names = (l: string[]) => `${l.slice(0, 8).join(", ")}${l.length > 8 ? ` … (${l.length})` : ""}`;
      const dirOf = (m: ManualTask) => (shared ? ctx.display(m.dir) : m.dir);
      const stateOf = (m: ManualTask) =>
        [
          m.lying.length ? t("ui.task.manual.state.lying", { files: names(m.lying) }) : "",
          m.inbox?.problemCode ? problemWords(t, m.inbox) : "",
          m.inbox?.waitsUntil || m.inbox?.left?.length ? laterWords(t, m.inbox, ctx.env) : "",
          m.registered.length ? t("ui.task.manual.state.have", { images: runs(m.registered) }) : "",
          m.missing.length ? t("ui.wait.missing", { missing: runs(m.missing) }) : "",
          m.other.length ? t("ui.task.manual.state.other", { files: names(m.other) }) : "",
        ].filter(Boolean).join("; ") || t("ui.task.manual.state.none");
      const said = (m: ManualTask) => [
        `${m.task.id}  ${m.task.what}`,
        field("todo", m.todo || "–"),
        field("link", m.url ?? t("ui.task.manual.link.none")),
        field("book", `${m.book.id} ${m.book.title}`),
        field("images", m.want.length ? runs(m.want) : t("ui.task.manual.images.unknown")),
        field("dir", `${dirOf(m)}${m.exists ? "" : ` ${t("ui.task.manual.dir.none")}`}`),
        field("file", t("ui.task.manual.file.name", { file: m.file ?? "12.jpg" })),
        field("state", stateOf(m)),
      ];
      const row = (m: ManualTask) => ({
        id: m.task.id,
        what: m.task.what,
        todo: m.todo,
        ...(m.url ? { url: m.url } : {}),
        book: m.book,
        ...(m.want.length ? { images: runsArg(m.want), registered: runsArg(m.registered), missing: runsArg(m.missing) } : {}),
        dir: m.dir,
        exists: m.exists,
        ...(m.file ? { file: m.file } : {}),
        lying: m.lying,
        ...(m.other.length ? { other: m.other } : {}),
        ...(m.inbox?.problemCode ? { problemCode: m.inbox.problemCode } : {}),
        ...(m.inbox?.waitsUntil ? { waitsUntil: m.inbox.waitsUntil } : {}),
        ...(m.inbox?.left?.length ? { left: m.inbox.left } : {}),
      });
      // a waiting task that waits for no file of a folder (--all, and each asked for by its number)
      const wideOther = Math.max(wide, ...(["to", "about", "known", "write"] as const).map((k) => t(`ui.task.manual.${k}`).length + 1));
      const line = (key: "todo" | "link" | "to" | "about" | "book" | "known" | "write", text: string) => `  ${`${t(`ui.task.manual.${key}`)}:`.padEnd(wideOther)} ${text.trim()}`;
      const marked = (human: unknown) => (human ? `  [${t("ui.task.manual.only")}]` : "");
      const writeOf = (o: OtherTask) => (!o.write ? t("ui.task.manual.write.self") : o.send ? t("ui.task.manual.write.sent", { send: o.send, cmd: o.write }) : t("ui.task.manual.write.answer", { cmd: o.write }));
      const factsOf = (o: OtherTask) => [
        ...(o.url ? [line("link", o.url)] : []),
        ...(o.to ? [line("to", o.to)] : []),
        ...o.about.map((x) => line("about", `${x.id} ${x.name}`)),
        ...o.books.map((b) => line("book", `${b.id} ${b.title}`)),
      ];
      // what is known in short: the last notes; all of them with the task's number
      const knownOf = (o: OtherTask) => [
        ...o.known.slice(-KNOWN_SHOWN).map((x) => line("known", truncate(x.replace(/\s+/gu, " "), 240))),
        ...(o.known.length > KNOWN_SHOWN ? [line("known", `… (${o.known.length}): strom task manual ${o.task.id}`)] : []),
      ];
      const saidOther = (o: OtherTask) => [`${o.task.id}  ${o.task.what}${marked(o.human)}`, line("todo", o.todo || "–"), ...factsOf(o), ...knownOf(o), line("write", writeOf(o))];
      const rowOther = (o: OtherTask) => ({
        id: o.task.id,
        kind: o.kind,
        what: o.task.what,
        todo: o.todo,
        ...(o.url ? { url: o.url } : {}),
        ...(o.to ? { to: o.to } : {}),
        about: o.about,
        books: o.books,
        known: o.known,
        ...(o.human ? { human: true, humanBy: o.human } : {}),
        ...(o.send ? { send: o.send } : {}),
        ...(o.write ? { write: o.write } : {}),
      });
      if (args.length) {
        const all = [...new Set(args.map((a) => normId(a, "task")))].map((id) => requireRecord<Task>(tree, id, "task"));
        const shown = all.map((x) => {
          const m = manualTask(tree, shared, x);
          return { x, m, o: m ? undefined : otherTask(tree, x) };
        });
        if (opts.short)
          return {
            text: table(shown.map(({ x, m }) => [x.id, m ? stateOf(m) : t(`ui.task.manual.is.${x.state}`), truncate(x.what, 90)])),
            data: { tasks: shown.map(({ x, m, o }) => (m ? row(m) : { ...(o ? rowOther(o) : { id: x.id, what: x.what }), state: x.state })) },
          };
        const where = (x: Task) =>
          x.where.map((w) => {
            const b = /^B\d{4,}$/u.test(w) ? tree.get<RecordSet>(w) : undefined;
            return b ? `${b.id} ${b.title}${b.url ? ` · ${b.url}` : ""}` : w;
          });
        const more = (x: Task) => [
          field("why", x.why || "–"),
          ...where(x).map((w) => field("where", w)),
          field("goal", x.doneWhen || "–"),
          ...x.notes.map((n) => field("note", n.text)),
        ];
        return {
          text: shown
            .map(({ x, m, o }) =>
              lines(
                ...(m
                  ? said(m)
                  : [
                      `${x.id}  ${x.what}${marked(o?.human)}`,
                      field("state", t(`ui.task.manual.is.${x.state}`)),
                      ...(x.state === "waiting" && x.waitingOn ? [field("todo", x.waitingOn)] : []),
                      ...(o ? [...factsOf(o), line("write", writeOf(o))] : []),
                      ...(x.result ? [field("result", x.result)] : []),
                    ]),
                ...more(x),
              ),
            )
            .join("\n\n"),
          data: {
            tasks: shown.map(({ x, m, o }) => ({
              ...(m ? row(m) : o ? rowOther(o) : { id: x.id, what: x.what, ...(x.state === "waiting" && x.waitingOn ? { todo: x.waitingOn } : {}) }),
              state: x.state,
              why: x.why,
              where: x.where,
              doneWhen: x.doneWhen,
              notes: x.notes.map((n) => n.text),
              ...(x.result ? { result: x.result } : {}),
            })),
          },
        };
      }
      const host = (m: { url?: string }) => (m.url ? new URL(m.url).hostname : "–");
      if (opts.all) {
        const { folder, others, counted } = everyWaiting(tree, shared);
        const every = [...folder.map((m) => ({ section: "folder" as const, m, human: onlyPerson(tree, m.task, m.url) })), ...others.map((o) => ({ section: o.section, o, human: o.human }))];
        const page = paginate(every, Math.min(ctx.limit, LIST_PAGE_MAX), ctx.page);
        const sections = (["folder", ...OTHER_SECTIONS] as const).map((s) => ({ s, n: every.filter((x) => x.section === s).length })).filter((x) => x.n);
        const blocks = sections.flatMap(({ s, n }) => {
          const here = page.items.filter((x) => x.section === s);
          return here.length ? [`${t(`ui.task.manual.section.${s}`)} (${n})\n\n${here.map((x) => lines(...("m" in x ? ((l) => [`${l[0]}${marked(x.human)}`, ...l.slice(1)])(said(x.m)) : saidOther(x.o)))).join("\n\n")}`] : [];
        });
        const parts = COUNTED.filter((k) => counted[k]).map((k) => t(`ui.task.manual.counted.${k}`, { n: counted[k]! }));
        return {
          text: lines(
            every.length
              ? opts.short
                ? table(
                    page.items.map((x) => {
                      const task = "m" in x ? x.m.task : x.o.task;
                      return [task.id, t(`ui.wait.kind.${"m" in x ? waitKindOf(task) : x.o.kind}` as UIKey), "m" in x ? host(x.m) : (x.o.to ?? host(x.o)), "m" in x && x.m.missing.length ? runs(x.m.missing) : "–", `${truncate(task.what, 90)}${marked(x.human)}`];
                    }),
                  )
                : `${blocks.join("\n\n")}\n`
              : undefined,
            moreLine(page, `strom task manual --all${opts.short ? " --short" : ""}`) || undefined,
            every.length ? t("ui.task.manual.all.n", { n: every.length }) : t("ui.task.manual.all.none"),
            parts.length ? t("ui.task.manual.counted", { parts: parts.join(", ") }) : undefined,
          ),
          data: {
            total: page.total,
            sections: Object.fromEntries(sections.map((x) => [x.s, x.n])),
            counted,
            tasks: page.items.map((x) => ({ section: x.section, ...("m" in x ? { kind: waitKindOf(x.m.task), ...row(x.m), ...(x.human ? { human: true, humanBy: x.human } : {}) } : rowOther(x.o)) })),
          },
        };
      }
      const { tasks, noFolder } = manualTasks(tree, shared);
      const page = paginate(tasks, Math.min(ctx.limit, LIST_PAGE_MAX), ctx.page);
      return {
        text: lines(
          tasks.length
            ? opts.short
              ? table(page.items.map((m) => [m.task.id, host(m), m.missing.length ? runs(m.missing) : "–", truncate(m.task.what, 90)]))
              : `${page.items.map((m) => lines(...said(m))).join("\n\n")}\n`
            : undefined,
          moreLine(page, `strom task manual${opts.short ? " --short" : ""}`) || undefined,
          tasks.length ? t("ui.task.manual.n", { n: tasks.length }) : t("ui.task.manual.none"),
          noFolder ? t("ui.task.manual.nofolder", { n: noFolder }) : undefined,
        ),
        data: { total: page.total, noFolder, tasks: page.items.map(row) },
      };
    },
  },
  {
    path: ["task", "books", "whole"],
    summary: "The whole book at once from an archive: there for the user or not (the user's setting) — every book of it",
    group: "tasks",
    tree: true,
    description:
      "An archive whose terms offer or allow its whole books (strom's list, assets/archives.json: as one ZIP file, after\n" +
      "logging in) gives them only to an account it approved: the user says whether it is there for them. no — its books\n" +
      "image by image (strom task books: download range, get images); yes — the whole book at once again; default — as the\n" +
      "terms say (there). One setting for every book of the archive, on this computer (the user's settings folder, beside\n" +
      "the archive's permission). The user's alone (their terminal, strom's menu, the Strom app) — never an agent's: an\n" +
      "agent reads it (without a value) and tells the user how to set it. An archive whose terms offer no whole book has\n" +
      "nothing to set. After a switch: the waiting tasks of its books whose words say the other way — strom task books fix.\n" +
      "The archive: a book (B…), an archive of the research (R…), its address or host.",
    args: [
      { name: "archive", description: "a book (B…), an archive (R…), an address or a host", required: true },
      { name: "value", description: "yes (there), no (not there), default (as the terms say); none: what is set" },
    ],
    examples: ["strom task books whole ebadatelna.soapraha.cz", "strom task books whole ebadatelna.soapraha.cz no", "strom task books whole ebadatelna.soapraha.cz default"],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const a = wholeOfArg(tree, ctx.env, args[0]!);
      const raw = args[1] === undefined ? undefined : foldText(String(args[1]).trim()).toLowerCase();
      if (raw !== undefined && !["yes", "no", "default"].includes(raw))
        throw new UsageError(`${args[1]}: yes, no or default`, { hint: `strom task books whole ${a.asked} no`, code: "books.whole.value", params: { value: String(args[1]).slice(0, 40) } });
      if (!a.state)
        throw new UsageError(`strom's list of archives says no whole book of ${a.host} to download (its terms: strom task books --all, downloadTerms) — nothing to set`, {
          hint: "strom task books --all",
          code: "books.whole.none",
          params: { archive: a.host },
        });
      let state: WholeState = a.state;
      let changed = false;
      if (raw !== undefined) {
        if (isAgent(ctx.env))
          throw new UsageError(`whether the whole book of ${a.host} is there for the user is the user's to say alone (their terminal, strom's menu, the Strom app) — never an agent's`, {
            hint: `tell the user: strom task books whole ${a.host} ${raw}`,
            code: "books.whole.person-only",
            params: { archive: a.host },
          });
        const fromApp = ctx.env.STROM_FOR_APP === "1";
        changed = setWhole(ctx.env, a.host, raw === "default" ? undefined : raw === "yes", fromApp ? "app" : "terminal");
        state = wholeOfArg(tree, ctx.env, a.host).state!;
      }
      const plan = wholeFixPlan(tree, state.host, { state });
      const way = [state.zip ? "one ZIP file" : "", state.login ? "after logging in" : ""].filter(Boolean).join(", ");
      return {
        text: lines(
          `${state.name ? `${state.name} (${state.host})` : state.host}: the whole book at once ${state.have ? "there" : "not there"}${way ? ` (${way})` : ""} — ${state.own ? `the user's word (${state.own.by}, ${state.own.at.slice(0, 10)})` : "as the terms say"}${raw !== undefined && !changed ? " — as it was" : ""}`,
          state.have ? "its books: the whole book at once (strom task books: download whole)" : "its books: image by image, the images the tasks need (strom task books: download range)",
          plan.changes.length ? `waiting tasks whose words say the other way: ${plan.changes.length} — strom task books fix ${state.host}` : undefined,
          raw === undefined ? `set (the user alone): strom task books whole ${state.host} ${state.have ? "no" : "yes"}` : undefined,
        ),
        data: { archive: wholeData(state), changed, fix: plan.changes.length },
      };
    },
  },
  {
    path: ["task", "books", "fix"],
    summary: "After the whole book's switch: the archive's waiting tasks whose words say the other way — shown, set right, undone",
    group: "tasks",
    tree: true,
    writes: true,
    writesWith: ({ opts }) => !!(opts.apply || opts.undo),
    description:
      "The waiting tasks of an archive's books (strom task books whole) whose words say the other way of getting the\n" +
      "images than the user has now: the whole book there — a task waiting for images by their numbers gets the way of\n" +
      "the whole book first (a ZIP of the book holds them; it still waits for those images); not there — a task whose\n" +
      "words say the whole book (a ZIP) gets the way image by image first (the images it waits for); one waiting for a\n" +
      "book's site with no numbers is left as it is (which images, strom does not know). A task this set right before and\n" +
      "nobody changed since goes back to its own words. Without --apply: shown only (free, nothing written), with its stamp.\n" +
      "--apply writes it (one operation; only the user — their terminal, strom's menu, the Strom app; never an agent);\n" +
      "--expect <stamp>: only if nothing changed since it was shown. --undo: each task set right gets its own words back\n" +
      "while nobody changed them. --task: only these tasks.",
    args: [{ name: "archive", description: "a book (B…), an archive (R…), an address or a host", required: true }],
    options: [
      { name: "apply", type: "boolean", description: "write it (the user's alone)" },
      { name: "undo", type: "boolean", description: "the tasks set right get their own words back (the user's alone)" },
      { name: "task", type: "string", value: "<T…,T…>", description: "only these tasks" },
      { name: "expect", type: "string", value: "<stamp>", description: "with --apply: only if the tasks are as when shown (stamp)" },
    ],
    examples: ["strom task books fix ebadatelna.soapraha.cz", "strom task books fix ebadatelna.soapraha.cz --apply", "strom task books fix ebadatelna.soapraha.cz --undo"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (opts.apply && opts.undo) throw new UsageError("--apply or --undo: one at a time");
      if (opts.expect !== undefined && !opts.apply) throw new UsageError("--expect goes with --apply");
      const a = wholeOfArg(tree, ctx.env, args[0]!);
      const host = a.state?.host ?? a.host;
      const only = typeof opts.task === "string" ? listOpt(opts.task).map((x) => normId(x, "task")) : undefined;
      if ((opts.apply || opts.undo) && isAgent(ctx.env))
        throw new UsageError(`setting the tasks of ${host} right for the whole book is the user's alone (their terminal, strom's menu, the Strom app) — never an agent's`, {
          hint: `shown: strom task books fix ${host} — tell the user: strom task books fix ${host} --${opts.apply ? "apply" : "undo"}`,
          code: "books.fix.person-only",
          params: { archive: host },
        });
      const fromApp = ctx.env.STROM_FOR_APP === "1";
      if (opts.undo) {
        const u = undoWholeFix(tree, host, { tasks: only });
        return {
          text: lines(u.undone.length ? u.summary : `nothing undone: the words of ${u.changed.join(", ")} changed since`, u.undone.length && u.changed.length ? `left (their words changed since): ${u.changed.join(", ")}` : undefined),
          data: { archive: host, undone: u.undone, changed: u.changed },
          ...(u.undone.length ? {} : { exitCode: 1 }),
        };
      }
      if (!a.state) throw new UsageError(`strom's list of archives says no whole book of ${host} — nothing to set right`, { hint: "strom task books --all", code: "books.whole.none", params: { archive: host } });
      if (opts.apply) {
        const r = applyWholeFix(tree, host, { by: fromApp ? "app" : tree.actor, ...(fromApp ? { givenIn: "app" as const } : {}), ...(typeof opts.expect === "string" ? { expect: opts.expect.trim() } : {}), ...(only ? { tasks: only } : {}) });
        return { text: lines(r.summary, `undo: strom task books fix ${host} --undo`), data: { archive: host, done: r.done.map((c) => c.task), changes: r.done } };
      }
      const plan = wholeFixPlan(tree, host, { state: a.state });
      const shown = only ? { ...plan, changes: plan.changes.filter((c) => only.includes(c.task)) } : plan;
      const undoable = wholeFixed(tree, host);
      return {
        text: lines(
          `${host}: the whole book at once ${plan.have ? "there" : "not there"} — ${shown.changes.length ? `${shown.changes.length} waiting task${shown.changes.length > 1 ? "s" : ""} to set right (stamp ${plan.stamp})` : "no waiting task to set right"}`,
          ...shown.changes.map((c) => `  ${c.task} ${c.book} → ${c.to === "whole" ? "the whole book" : "image by image"}${c.images ? ` (images ${c.images})` : ""}${c.by === "undo" ? " — its own words back" : ""}`),
          ...shown.left.map((l) => `  ${l.task} ${l.book} left as it is: its words say the whole book, it waits for no images by their numbers (which, strom does not know — the agent finds them)`),
          shown.changes.length ? `write it (the user alone): strom task books fix ${host} --apply --expect ${plan.stamp}` : undefined,
          undoable.length ? `set right before, undoable: ${undoable.join(", ")} — strom task books fix ${host} --undo` : undefined,
        ),
        data: { archive: host, ...fixData(shown), undoable },
      };
    },
  },
  {
    path: ["task", "show"],
    summary: "One task with what was already searched there and lessons for those record sets",
    group: "tasks",
    tree: true, quotes: true,
    args: [{ name: "task", description: "task ID (T0001)", required: true }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const t = requireRecord<Task>(tree, args[0]!, "task");
      const note = t.state === "waiting" ? requestNote(tree, t) : undefined;
      const audit = auditOf(tree, t, { shared: ctx.settings.shared()?.value });
      // the person's instruction (spec 173): its words, files, state and the overview of what it changed
      const changes = isInstruction(t) ? taskChanges(tree, t) : undefined;
      // the person's answer waiting for the agent's next session (spec 185): said, and how to set it right or take it back
      const answered = answeredOf(tree, t);
      return {
        text: lines(taskDetail(tree, t, ctx), answered ? answeredLine(t.id, answered) : undefined, changes ? instructionShown(tree, t, changes) : undefined, auditShown(tree, t, audit)),
        data: { task: t, ...waitState(tree, t), ...(answered ? { answered } : {}), ...(t.state === "waiting" && t.wait ? { wait: t.wait } : {}), ...(note ? { note } : {}), ...(audit.findings.length || audit.fixed ? { audit: auditData(audit) } : {}), ...(changes ? { changes } : {}) },
      };
    },
  },
  {
    path: ["task", "edit"],
    summary: "Change a task: point it at record sets, sharpen what/why/done-when, priority, who it is about",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "--where and --about replace the old values (repeat them for several). A task written before its books were\nknown is pointed at them here — that is how a locate task hands over to a link task.\n" +
      "A waiting task: --on, --kind, --to, --request, --url, --book change what it waits for (as strom task wait says\nthem) — how a task set waiting before gets its kind, whom it waits on and the book to be searched.",
    args: [{ name: "task", description: "task ID", required: true }],
    options: [
      { name: "what", type: "string", value: "<text>", description: "what to find" },
      { name: "where", type: "string", multiple: true, value: "<B…|text>", description: "record set ID or a precise description (repeatable; replaces)" },
      { name: "why", type: "string", value: "<text>", description: "why it matters" },
      { name: "done-when", type: "string", value: "<text>", description: "what counts as done", aliases: ["done"] },
      { name: "priority", type: "string", value: "1-5", description: "priority" },
      { name: "about", type: "string", multiple: true, value: "<who>", description: "person/record the task is about, also a conflict X… or hypothesis H… it decides (repeatable; replaces)" },
      { name: "helps", type: "string", value: "<text>", description: `${HELPS_DESCRIPTION} ("" takes it off)`, max: 500 },
      { name: "note", type: "string", value: "<text>", description: "add a short note (what a later finding means for this task)" },
      { name: "on", type: "string", value: "<for the user: impersonal, research language>", description: "a waiting task: what it waits for, for the user" },
      ...WAIT_OPTIONS.map((o) => ({ ...o, description: `a waiting task: ${o.description}` })),
    ],
    examples: [
      "strom task edit T0001 --where B0001 --priority 4",
      'strom task edit T0001 --note "the baptism of the son names the bride\'s father"',
      'strom task edit T0003 --kind letter --to "the registry office of Lhota"',
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "task");
      const change: Partial<Task> = {};
      let held: ReturnType<typeof cappedPriority> | undefined;
      if (typeof opts.what === "string" && opts.what.trim()) change.what = opts.what.trim();
      if (listOpt(opts.where).length) {
        change.where = listOpt(opts.where).map((w) => (/^[Bb]\d+$/.test(w) ? requireRecord<RecordSet>(tree, w, "recordset").id : w));
        // a task of facts (a check, a second reading) holds them in its where: a book in their place loses them, and
        // what was checked is proposed again
        const facts = requireRecord<Task>(tree, id, "task").where.filter(isCheckedId);
        const lost = facts.filter((f) => !change.where!.includes(f));
        if (lost.length)
          throw new UsageError(`${id} is about the facts ${facts.join(", ")}: its --where are those facts, not a book — ${lost.join(", ")} would be lost`, {
            code: "task.where-facts",
            hint: `the books of their records are in the brief (strom brief); the facts kept: strom task edit ${id} --where ${facts.join(" --where ")} (and --where B… besides), or a note: strom task edit ${id} --note "…"`,
          });
      }
      if (typeof opts.why === "string" && opts.why.trim()) change.why = opts.why.trim();
      if (typeof opts["done-when"] === "string" && opts["done-when"].trim()) change.doneWhen = opts["done-when"].trim();
      if (opts.priority !== undefined) {
        const priority = Number(opts.priority);
        if (!Number.isInteger(priority) || priority < 1 || priority > 5) throw new UsageError("--priority must be 1..5");
        held = cappedPriority(ctx, tree, priority, id, requireRecord<Task>(tree, id, "task").priority);
        change.priority = held.priority;
      }
      if (listOpt(opts.about).length) change.subject = subjects(tree, listOpt(opts.about));
      // how it helps a line: said, or taken off ("")
      const helps = typeof opts.helps === "string" ? helpsOpt(opts.helps) : undefined;
      if (typeof opts.helps === "string") change.helps = helps;
      // what a waiting task waits for: only a waiting task's
      const waitAsked = ["on", "kind", "to", "request", "url", "book"].filter((k) => opts[k] !== undefined);
      if (waitAsked.length) {
        const before = requireRecord<Task>(tree, id, "task");
        assertNotHanded(before);
        if (before.state !== "waiting")
          throw new UsageError(`${id} does not wait (it is ${before.state}) — --${waitAsked.join(", --")} say what a waiting task waits for`, {
            hint: `set it waiting: strom task wait ${id} --on "<what it waits for, impersonal>" --kind ${WAIT_KINDS.join("|")}`,
            code: "task.not-waiting",
          });
        if (typeof opts.on === "string" && opts.on.trim()) {
          change.waitingOn = impersonal(tree, "--on", opts.on);
          if (before.awaitsCheck) change.awaitsCheck = { ...before.awaitsCheck, ask: change.waitingOn };
        }
        const w = waitOptions(tree, id, opts, { images: before.awaits ? (liveBook(tree, before.awaits.recordset)?.id ?? before.awaits.recordset) : false, check: !!before.awaitsCheck });
        if (w) change.wait = { ...before.wait, ...w };
        // what it waits for read again (its words, kind, site, book): images of a book in words alone are refused (K1.1)
        if (["on", "kind", "url", "book"].some((k) => opts[k] !== undefined)) refuseWait(tree, { ...before, ...change });
      }
      const note = typeof opts.note === "string" ? makeNotes(tree, opts.note) : undefined;
      const fields = [...Object.keys(change), ...(note ? ["note"] : [])];
      // one handed over stays as it went: only a note is added to it
      if (Object.keys(change).length) assertNotHanded(tree.get<Task>(id));
      if (!fields.length) throw new UsageError("nothing to change", { hint: `e.g. strom task edit ${id} --where B0001` });
      const t = update<Task>(tree, id, "task", (t) => ({ ...t, ...change, ...(note ? { notes: [...t.notes, ...note] } : {}) }), {
        op: "task.edit",
        summary: `${id} ${fields.map((f) => (f === "doneWhen" ? "done-when" : f === "subject" ? "about" : f === "waitingOn" ? "on" : f)).join(", ")}${change.where ? ` → ${truncate(change.where.join("; "), 50)}` : ""}`,
        reason: opts.reason as string | undefined,
      });
      const offLine = ctx.settings.offLine(tree.config);
      return {
        text: lines(written(tree), held?.line, change.subject ? offTreeLine(tree, t) : undefined, change.subject || "helps" in change ? offLineLine(tree, t, offLine) : undefined),
        data: { task: t, ...offLineData(tree, t, offLine), ...(held?.lowered ? { priorityLowered: held.lowered } : {}) },
      };
    },
  },
  {
    path: ["task", "start"],
    summary: "Mark a task as being worked on",
    description:
      "A task another open session holds (another agent, a run) is refused with task.held: who holds it, since when,\n" +
      "its last sign of life and free by when at the latest — take another: strom task next.",
    group: "tasks",
    tree: true,
    writes: true,
    args: [{ name: "task", description: "task ID", required: true }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "task");
      // one with a session of its own: the task marked in it (another's open session holding it refused, K1.5)
      if (currentSession(tree, ctx.env, ctx.refs)) {
        assertNotHeld(tree, ctx.env, id);
        const t = stateChange(tree, args[0]!, "doing", {}, undefined, "start");
        return { text: lines(written(tree), `details: strom task show ${t.id}`), data: { task: t } };
      }
      // none: a session opens on it, so every task being worked on has its holder (spec 127) — the sessions of others
      // that gave no sign of life taken over first
      const asked = requireRecord<Task>(tree, id, "task");
      assertNotHanded(asked);
      if (!["open", "doing", "parked", "waiting"].includes(asked.state)) throw new UsageError(`${asked.id} is ${asked.state}`, { hint: "take another task: strom task next" });
      const claimed = claimTask(tree, { task: asked, next: (busy) => taskQueue(tree, { strategy: ctx.settings.strategy(tree.config) }).find((t) => !busy.has(t.id)) })!;
      const t = claimed.task ?? asked;
      return {
        text: lines(written(tree), ...claimed.tookOver.map((x) => tookOverLine(x)), `session ${claimed.session.id} started on ${t.id}; its brief: strom brief`, `details: strom task show ${t.id}`),
        data: { task: t, session: claimed.session.id, ...(claimed.tookOver.length ? { tookOver: claimed.tookOver } : {}) },
      };
    },
  },
  {
    path: ["task", "done"],
    summary: "Close a task with its result (also a negative one)",
    description:
      "Only in the session that holds the task: one another open session holds is refused with task.held (who, since\n" +
      "when, free by when at the latest).",
    group: "tasks",
    tree: true,
    writes: true,
    args: [{ name: "task", description: "task ID", required: true }],
    options: [
      { name: "result", type: "string", value: "<text>", description: "what came out — 'not found in 1903–1907, searched completely' is a result" },
      { name: "produced", type: "string", multiple: true, value: "<ID>", description: "records created (sources, events, searches…)" },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (!opts.result) throw new UsageError("--result is required", { hint: "say what was found — or where it was searched without success" });
      const { task, said } = finishTask(tree, args[0]!, String(opts.result), csvOpt(opts.produced));
      // a municipality's skeleton done: its record keeps the day (spec 030 part 2); a house's look follows its research
      // where its look check found more (spec 145 T1)
      const look = houseTaskDone(tree, task, ctx.settings);
      // the years its people's estimated dates ask for, not all searched (spec 131): said once a session and book, never refused
      const coverage = closeCoverage(tree, task.id, currentSession(tree, ctx.env, ctx.refs)?.id, ctx.settings.ageMargin(tree.config));
      // open tasks of the same work (spec 194 P2): said now, marked to be looked at again with the commit
      const like = openLikeDone(tree, task).map((t) => t.id);
      const likeLine = like.length ? `open tasks of the same work: ${like.join(", ")} — marked to look at again (strom task list --review)` : undefined;
      return {
        text: lines(written(tree), ...said, ...(look ? [`${look}: the look of the house follows its research (its look check)`] : []), ...coverage.map(coverageLine), likeLine),
        data: { task, ...(look ? { look } : {}), ...(coverage.length ? { coverage } : {}), ...(like.length ? { alike: like } : {}) },
      };
    },
  },
  {
    path: ["task", "park"],
    summary: "Put a task aside (it stops being offered) — optionally until a date",
    group: "tasks",
    tree: true,
    writes: true,
    args: [{ name: "task", description: "task ID", required: true }],
    description:
      "--down <URL>: a catalogue or an archive's page that does not answer now (an error of the network or of its server, no\n" +
      "answer in time) — strom tries again by itself after an hour, six hours and a day (browser.again); only when the last\n" +
      "try finds it down too is the user asked to look there, with --reason as the text (impersonal, research language). A\n" +
      "login, a check whether a person is there, a paid access, a refusal: the user's at once (strom task wait --kind web).",
    options: [
      { name: "until", type: "string", value: "<YYYY-MM-DD>", description: "offer it again from this date on (the day itself included)" },
      { name: "down", type: "string", value: "<URL>", description: "the page that does not answer now: tried again by itself, the user asked only after more than a day — not with --until" },
    ],
    examples: [
      'strom task park T0002 --down https://archive.example.org/catalogue --reason "the baptisms of Lhota 1784-1820 in the catalogue of the archive"',
      'strom task park T0002 --reason "waiting until the register is digitised"', 'strom task park T0002 --until 2027-01-15 --reason "the archive reopens in January"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (!opts.reason) throw new UsageError("--reason is required", { hint: 'e.g. --reason "waiting until the register is digitised"' });
      if (opts.down !== undefined) return parkDown(ctx, tree, normId(args[0]!, "task"), String(opts.down), String(opts.reason), opts.until !== undefined);
      const until = opts.until ? String(opts.until) : undefined;
      if (until && !/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new UsageError("--until must be YYYY-MM-DD");
      const t = stateChange(tree, args[0]!, "parked", { ...(until ? { parkedUntil: until } : {}), ...decisionAwaited(ctx, tree, args[0]!) }, String(opts.reason), "park");
      return { text: lines(written(tree), parkedForImages(tree, t, String(opts.reason))), data: { task: t } };
    },
  },
  {
    path: ["task", "wake"],
    summary: "Bring a parked or waiting task back into the queue",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "--answer: what the user found or decided for a task that waited for them (a link, a book's number), --check: the\n" +
      "user's answer to a check of a site (strom task wait --check) — works (the book and its images are there), view\n" +
      "(only to be viewed there), no (nothing there). Both are the user's alone: in their own terminal or strom's menu;\n" +
      "from an agent's session a window of the system shows the answer to the person to confirm (none: exit 4). Kept on\n" +
      "the task apart from its notes, with what it asked, so the agent reads it in its brief as the person's answer. A\n" +
      "task that waits for the user's check of a site comes back only with their answer.\n" +
      "The answer may come from the Strom app too (its What waits, through the bridge: POST /waiting/<T…> {\"do\":\n" +
      "\"answer\"}) — kept the same, marked as given in the app (via app); the bridge runs this then, never an agent.\n" +
      "A check of a site only from the Strom app paired with the research (its sealed request device/check/<T…>, on this\n" +
      "computer or a device of the home network through its gateway, the device named on the answer) — never through the\n" +
      "bridge's token alone: POST /waiting/<T…> {\"do\": \"check\"} is refused (check.link).\n" +
      "--first (with --answer, the person's): the task goes first in the queue once answered, as the person's \"do it\n" +
      "next\" (after any they put first before). Until a session takes the task the answer can be set right or taken back:\n" +
      "strom task answer.\n" +
      "--retry: the person returns waiting tasks to the agent from What waits (strom's menu, the Strom app: POST\n" +
      "/waiting/<T…> or /group/<key> {\"do\":\"retry\"}) — images of an archive only a browser reaches, once the cause is\n" +
      "gone (the browser held the downloads back, the agent's session ended, the agent's browser reaches the archive now,\n" +
      "a viewer only read from the screen); a site to look at or check, or another wait by its own address, at an archive\n" +
      "the agent's browser may go to (it looks there itself); files of its book set aside (the agent decides them). No\n" +
      "answer is written (a check returned: no answer of the person's); each goes first in the queue, once (several in the\n" +
      "queue's order), its earlier sessions not counted against it. A running strom run takes it, else it waits in the\n" +
      "queue. Never a letter, the family, an archive's permission, a request sent, a site its browser may not go to (a\n" +
      "login, an archive not allowed through the browser, a path strom's list keeps tools off). At most 3 returns of\n" +
      "a task a day (task.retry-limit); all the tasks or none. The person's alone: an agent never runs it.",
    args: [{ name: "task", description: "task ID (with --retry: several)", required: true, variadic: true }],
    options: [
      { name: "answer", type: "string", value: "<text>", description: "the user's answer to what the task waited for (the user's alone; at most 4000 characters)" },
      { name: "expect", type: "string", value: "<at>", description: "only if the task is still as it was then (its updated time): else refused, task.changed (the bridge's answer from the app)" },
      { name: "check", type: "string", value: "works|view|no", description: "the user's answer to a check of a site: works, view (only to be viewed there), no (the user's alone)" },
      { name: "retry", type: "boolean", description: "return waiting tasks to the agent (images it may manage now; the person's alone, from What waits): first in the queue, no answer written" },
      { name: "first", type: "boolean", description: "with --answer: first in the queue once answered (the person's \"do it next\")" },
      // the bridge's alone (STROM_FOR_APP): the app's text after its file woke the task a moment before (spec 185 V4)
      { name: "after-file", type: "boolean", description: "the answer added to a task its file from the Strom app woke a moment before", hidden: true },
      // what agents type for --reason here (the write option every writing command has): taken as it
      { name: "note", type: "string", value: "<text>", description: "the same as --reason: why it comes back", hidden: true },
    ],
    examples: ["strom task wake T0002", 'strom task wake T0003 --answer "https://archive.example.org/book/5359"', 'strom task wake T0004 --check view --answer "the book is there, its images only in the viewer"', "strom task wake T0005 T0006 --retry"],
    run(ctx, { args, opts }) {
      if (opts.retry === true) return retryWake(ctx, args, opts);
      if (args.length > 1) throw new UsageError(`one task at a time — several only with --retry (the person's, from What waits)`, { hint: `strom task wake ${args[0]}` });
      const tree = ctx.tree();
      const id = normId(args[0]!, "task");
      const answer = typeof opts.answer === "string" && opts.answer.trim() ? opts.answer.trim() : undefined;
      let check: CheckAnswer | undefined;
      if (opts.check !== undefined) {
        const c = String(opts.check).trim().toLowerCase();
        if (!(CHECK_ANSWERS as readonly string[]).includes(c)) throw new UsageError(`--check is one of ${CHECK_ANSWERS.join(", ")} — not "${opts.check}"`);
        check = c as CheckAnswer;
      }
      const seen = requireRecord<Task>(tree, id, "task");
      assertNotHanded(seen);
      // a new wording proposed for a transcript the person read: their decision takes it up (core/proposal.ts), never a wake
      if (seen.proposal && seen.state !== "done" && seen.state !== "dropped")
        throw new UsageError(`${id} is the person's decision on a new wording proposed for the transcript of ${seen.proposal.source} — nothing wakes it: the person takes the wording or keeps the transcript (strom's menu, What waits; the Strom app)`, {
          hint: "go on with other work; the person decides it",
          code: "task.proposal.person",
          params: { task: id, source: seen.proposal.source },
        });
      if (check && !seen.awaitsCheck) throw new UsageError(`${id} waits for no check of a site — --check answers strom task wait --check`, { hint: answer ? `strom task wake ${id} --answer "…"` : `strom task show ${id}`, code: "task.no-check", params: { task: id } });
      // a check of a site comes back with the person's answer only — never woken round it by an agent
      if (seen.state === "waiting" && seen.awaitsCheck && !check && (isAgent(ctx.env) || !ctx.interactive))
        throw new UsageError(`${id} waits for the person's check of ${seen.awaitsCheck.url} — only the person answers it (strom's menu, What waits; or strom task wake ${id} --check works|view|no in their own terminal)`, {
          hint: "go on with other work; the task comes back with their answer",
          code: "task.check-person",
        });
      // a snapshot only a person takes (a street panorama, spec 145 T15): never woken by an agent, never its work
      if (seen.state === "waiting" && seen.wait?.human && isAgent(ctx.env))
        throw new UsageError(`${id} is the person's work by hand (${seen.what}) — no agent wakes it nor does it`, { hint: "go on with other work", code: "task.human" });
      if (answer && [...answer].length > ANSWER_MAX) throw new UsageError(`the answer is ${[...answer].length} characters (at most ${ANSWER_MAX})`, { code: "task.answer-long", params: { max: String(ANSWER_MAX) } });
      const first = opts.first === true;
      if (first && (!answer || check)) throw new UsageError("--first goes with --answer: the answered task first in the queue", { hint: `strom task wake ${id} --answer "…" --first`, code: "task.first" });
      // the person's choice of the agent's browser: one of those the task asked about, kept for this computer
      const asked = seen.state === "waiting" ? seen.awaitsBrowser?.names : undefined;
      const browser = answer && asked?.length ? chosenBrowser(asked, answer) : undefined;
      if (answer && asked?.length && !browser)
        throw new UsageError(`the answer names none of the browsers ${id} asks about (${browserNames(asked)}) — nothing written`, {
          hint: `strom task wake ${id} --answer "${asked[0]}"`,
          code: "task.browser-name",
          params: { task: id, names: browserNames(asked) },
        });
      // the person's answer is theirs alone: their terminal, else a window that shows it to them (none: exit 4) — or
      // the Strom app's, whose bridge runs this as the person's (never with an agent's marks)
      let via: PersonAnswer["via"];
      const fromApp = ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env);
      const device = fromApp ? viaDevice(ctx.env) : undefined;
      const afterFile = opts["after-file"] === true;
      if (afterFile && (!fromApp || !answer || check)) throw new UsageError("--after-file is the Strom app's bridge's, with --answer", { code: "task.after-file" });
      if (!fromApp && (answer || check)) {
        if (seen.state !== "waiting")
          throw new UsageError(`${id} does not wait for the user (it is ${seen.state}) — the answer is not needed there`, { hint: `strom task show ${id}` });
        const lang = ctx.uiLang();
        const words = [check ? ui(lang, `ui.waiting.check.${check}`) : "", answer ?? ""].filter(Boolean).join(" – ");
        via = ctx.requireHuman(
          `Write the user's answer to ${id}: ${check ? `${check}${answer ? " — " : ""}` : ""}${answer ? `"${truncate(answer, 120)}"` : ""}?`,
          `strom task wake ${id}${check ? ` --check ${check}` : ""}${answer ? ` --answer "…"` : ""}`,
          `task.answer:${id}`,
          ui(lang, "ui.task.answer.window", { task: id, answer: truncate(words, 300) }),
        );
      }
      const t = tree.withTreeLock(() => {
        const before = requireRecord<Task>(tree, id, "task");
        // only what was put aside comes back: a task at work stays its session's, a task done stays done
        if (before.state === "doing")
          throw new UsageError(`${id} is being worked on — it comes back to the queue when its session closes`, { hint: `strom session close --continue --summary "…" --next "…"`, code: "task.wake-doing" });
        if (before.state === "done") throw new UsageError(`${id} is done (${truncate(before.result ?? "", 80)}) — what is left is a new task`, { hint: `strom task add "…" --about …`, code: "task.wake-done" });
        // the app's text after its own file woke the task a moment before (spec 185 V4): added, the task as it is
        if (afterFile) {
          if (!fileAnswerable(tree, before, Date.now())) throw new UsageError(`${id} does not wait for the user (it is ${before.state}) — the answer is not needed there`, { hint: `strom task show ${id}`, code: "task.not-waiting" });
          const added: PersonAnswer = { by: "person", asked: truncate(before.files!.at(-1)!.asked, 300), answer: truncate(answer!, 500), ...(answer!.length > 500 ? { whole: answer! } : {}), at: now(), givenIn: "app", ...(device ? { device } : {}) };
          return update<Task>(tree, id, "task", (x) => ({ ...x, answers: [...(x.answers ?? []), added], ...(first ? { queueAt: { do: "next" as const, at: added.at } } : {}) }), { op: "task.answer", summary: `${id} answered after its file (app)` });
        }
        // an answer is to what the task waits for: one that waits no more (done, dropped, taken up) is left as it is
        if ((answer || check) && before.state !== "waiting")
          throw new UsageError(`${id} does not wait for the user (it is ${before.state}) — the answer is not needed there`, { hint: `strom task show ${id}`, code: "task.not-waiting" });
        // waiting for something else now than the answer was written to (woken and set waiting again meanwhile)
        if (typeof opts.expect === "string" && opts.expect !== before.updated)
          throw new UsageError(`${id} changed since the answer was written (${before.updated}, not ${opts.expect}) — nothing written`, { hint: `strom task show ${id}`, code: "task.changed" });
        // the person woke a task that waited for images of a book after sending them for it (the Strom app's "Have the
        // images" for a task that does not know which): ahead in the queue as their images bring one, once
        const w = before.state === "waiting" && (fromApp || !isAgent(ctx.env)) ? inboxWaitOf(tree, before) : undefined;
        const ahead = (!!w && handedImages(tree, before, w.recordset).length > 0 && goesAhead(tree)(before)) || first;
        // what it waited for, kept on the answer: taken back with it while no session took the task (spec 185) — never
        // of a check of a site, an archive's decision or the agent's browser
        const waited: PersonAnswer["waited"] =
          answer && !check && !before.awaitsCheck && !before.awaitsPermission && !before.awaitsBrowser
            ? { ...(before.waitingOn ? { waitingOn: before.waitingOn } : {}), ...(before.wait ? { wait: before.wait } : {}), ...(before.awaits ? { awaits: before.awaits } : {}), ...(before.sent ? { sent: before.sent } : {}), at: before.updated, ...(ahead ? { ahead: true as const } : {}) }
            : undefined;
        const said: PersonAnswer | undefined =
          answer || check
            ? {
                by: "person",
                asked: truncate(before.awaitsCheck?.ask || before.waitingOn || before.what, 300),
                ...(before.awaitsCheck ? { url: before.awaitsCheck.url } : {}),
                ...(check ? { check } : {}),
                ...(answer ? { answer: truncate(answer, 500), ...(answer.length > 500 ? { whole: answer } : {}) } : {}),
                at: now(),
                ...(via ? { via } : {}),
                ...(fromApp ? { givenIn: "app" as const } : {}),
                // on a device of the home network (its gateway names it): which one (spec 175 K1.1)
                ...(fromApp && device ? { device } : {}),
                // the wait asked to take back (--take-back): what the person's answer allows, theirs alone (D15b)
                ...(before.wait?.takeBack?.length && answer ? { takeBack: takeBackAnswered(answer, before.wait.takeBack)! } : {}),
                ...(waited ? { waited } : {}),
              }
            : undefined;
        // why it comes back (--reason, or --note as agents type it): kept with the change in the history
        const why = [opts.reason, opts.note].find((v): v is string => typeof v === "string" && !!v.trim());
        // the person returned it: what stopped it is looked at anew, for every task it stopped (core/putaside.ts)
        const person = fromApp || (!isAgent(ctx.env) && !ctx.env.STROM_SESSION);
        const cause = person ? (causeOf(before) ?? heldCauses(tree)(before)) : undefined;
        if (cause) backAgain(tree, cause, { why: `the person returned ${id}`, person: true });
        const back = stateChange(tree, id, "open", { ...(said ? { answers: [...(before.answers ?? []), said] } : {}), ...(ahead ? { queueAt: { do: "next" as const, at: now() } } : {}), ...(person ? { tried: undefined } : {}) }, why?.trim(), "wake");
        if (browser && before.awaitsBrowser?.names?.length) {
          // kept for this computer: the briefs name it for select_browser — and the other tasks that waited for it come back
          saveUserConfig(ctx.env, { ...loadUserConfig(ctx.env), browserName: browser });
          for (const o of tree.list<Task>("task")) if (o.id !== id && waitsForBrowser(o, true)) stateChange(tree, o.id, "open", {}, `the person chose the browser ${browser}`, "wake");
        }
        return back;
      });
      // the answer as it waits for the agent's next session, and the task's place in the queue (spec 185)
      const answered = answer ? answeredOf(tree, t) : undefined;
      const at = answered ? rankedQueue(tree).findIndex((r) => r.task.id === t.id) : -1;
      return {
        text: lines(written(tree), browser ? `the agent's browser on this computer: ${browser} (browser.name) — select_browser it when several are connected` : undefined, answered ? answeredLine(t.id, answered) : undefined),
        data: { task: t, ...(browser ? { browser } : {}), ...(answered ? { answered } : {}), ...(at >= 0 ? { pos: at + 1 } : {}) },
      };
    },
  },
  {
    path: ["task", "answer"],
    summary: "Set right or take back the person's answer to a task no session has taken up yet",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "The person's answer (strom task wake --answer: their terminal, strom's menu, the Strom app) waits for the agent's\n" +
      "next session on the task: strom task show says \"answered\", strom task list marks it. Until a session takes the task\n" +
      "the person may set the answer right (--edit: the words, at most 4000 characters, given anew — the task stays where it\n" +
      "is in the queue) or take it back (--undo: the task waits again as it waited before the answer — what it waited for,\n" +
      "a request sent and its day; a place ahead in the queue the answer gave goes). An answer given before strom kept its\n" +
      "wait, or a choice of the agent's browser, is only set right (answer.no-undo). --expect: only if the answer is still\n" +
      "the one given then (its at) — else answer.changed. Refused once a session took the task, also when it gave it back\n" +
      "(answer.taken). The person's alone: their terminal (a window of the system from elsewhere), or the Strom app's\n" +
      "bridge (POST /tasks/<T…>/answer) — never an agent (task.answer-person).",
    args: [{ name: "task", description: "task ID", required: true }],
    options: [
      { name: "edit", type: "string", value: "<text>", description: "the answer's words anew (at most 4000 characters)" },
      { name: "undo", type: "boolean", description: "take the answer back: the task waits again as it waited before it" },
      { name: "expect", type: "string", value: "<at>", description: "only if the answer is still the one given then (its at): else refused, answer.changed" },
    ],
    examples: ['strom task answer T0003 --edit "the letter came: the baptism is on page 12"', "strom task answer T0003 --undo"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = normId(args[0]!, "task");
      const text = typeof opts.edit === "string" ? opts.edit.trim() : undefined;
      const undo = opts.undo === true;
      if ((text === undefined) === !undo || (text !== undefined && !text) || (text !== undefined && [...text].length > ANSWER_MAX))
        throw new UsageError(text && [...text].length > ANSWER_MAX ? `the answer is ${[...text].length} characters (at most ${ANSWER_MAX})` : "--edit <the words> or --undo — one of them", {
          hint: `strom task answer ${id} --edit "…" | --undo`,
          code: "answer.body",
          params: { max: String(ANSWER_MAX) },
        });
      const expect = typeof opts.expect === "string" ? opts.expect.trim() : undefined;
      // the person's alone: their terminal, a window, the Strom app's bridge — never an agent nor a session's strom
      if (isAgent(ctx.env))
        throw new UsageError(`setting right or taking back the person's answer is the person's (strom's menu, the Strom app) — never an agent's`, {
          hint: "go on with other work; the answer is read in the brief of the task's next session",
          code: "task.answer-person",
          params: { task: id },
        });
      const fromApp = ctx.env.STROM_FOR_APP === "1";
      const device = fromApp ? viaDevice(ctx.env) : undefined;
      const seen = tree.get<Task>(id);
      if (!seen || seen.type !== "task" || seen.retracted) throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { task: id } });
      let via: PersonAnswer["via"];
      if (!fromApp) {
        const was = answeredOf(tree, seen);
        const lang = ctx.uiLang();
        via = ctx.requireHuman(
          undo ? `Take back the person's answer to ${id}${was ? ` ("${truncate(was.text, 120)}")` : ""}?` : `Set the person's answer to ${id} right: "${truncate(text!, 120)}"?`,
          `strom task answer ${id} ${undo ? "--undo" : '--edit "…"'}`,
          `task.answer:${id}`,
          undo ? ui(lang, "ui.task.answer.undo.window", { task: id, answer: truncate(was?.text ?? "", 300) }) : ui(lang, "ui.task.answer.edit.window", { task: id, answer: truncate(text!, 300) }),
        );
      }
      const t = tree.withTreeLock(() => {
        const before = requireRecord<Task>(tree, id, "task");
        const last = lastWords(before);
        const live = before.state === "open" || before.state === "parked";
        // a session took it after the answer (at work on it now, ended, given back): the agent's
        const taken = last ? takenSince(before, last.at, sessionStarts(tree)) : undefined;
        if (!last || (!live && !taken)) throw new UsageError(`${id} holds no answer of the person waiting for the agent`, { hint: `strom task show ${id}`, code: "answer.none", params: { id } });
        if (taken) throw new UsageError(`${id}: session ${taken.id} took the task after the answer — it is the agent's now`, { hint: `strom task show ${id}`, code: "answer.taken", params: { id, session: taken.id } });
        if (expect !== undefined && expect !== last.at) throw new UsageError(`${id}: the answer changed since (${last.at}, not ${expect}) — nothing written`, { hint: `strom task show ${id}`, code: "answer.changed", params: { id, at: last.at } });
        const rest = before.answers!.slice(0, -1);
        if (undo) {
          const w = last.waited;
          if (!w) throw new UsageError(`${id}: this answer cannot be taken back (strom kept no wait of the task with it) — only set right`, { hint: `strom task answer ${id} --edit "…"`, code: "answer.no-undo", params: { id } });
          const fields: Partial<Task> = { answers: rest, ...(w.waitingOn ? { waitingOn: w.waitingOn } : {}), ...(w.wait ? { wait: w.wait } : {}), ...(w.awaits ? { awaits: w.awaits } : {}), ...(w.sent ? { sent: w.sent } : {}) };
          return update<Task>(
            tree,
            id,
            "task",
            (x) => {
              const next = stateChanged(x, "waiting", fields, undefined);
              if (!rest.length) delete next.answers;
              if (w.ahead) delete next.queueAt;
              return next;
            },
            { op: "task.answer.undo", summary: `${id} answer taken back — waits again${fromApp ? " (app)" : ""}` },
          );
        }
        const words = text!;
        const fixed: PersonAnswer = {
          ...last,
          answer: truncate(words, 500),
          at: now(),
          ...(last.takeBack ? { takeBack: takeBackAnswered(words, last.takeBack.asked)! } : {}),
        };
        delete fixed.whole;
        delete fixed.via;
        delete fixed.givenIn;
        delete fixed.device;
        if (words.length > 500) fixed.whole = words;
        if (via) fixed.via = via;
        if (fromApp) fixed.givenIn = "app";
        if (fromApp && device) fixed.device = device;
        return update<Task>(tree, id, "task", (x) => ({ ...x, answers: [...rest, fixed] }), { op: "task.answer.edit", summary: `${id} answer set right${fromApp ? " (app)" : ""}` });
      });
      const answered = answeredOf(tree, t);
      return {
        text: lines(written(tree), answered ? answeredLine(t.id, answered) : `${t.id} waits again: ${t.waitingOn ?? ""}`),
        data: { task: t, state: t.state, ...(answered ? { answered } : {}), ...(t.state === "waiting" && t.waitingOn ? { waitingOn: t.waitingOn } : {}) },
      };
    },
  },
  {
    path: ["task", "wait"],
    summary: "The task waits for something outside (an archive's reply, the user) — images the user saves by hand: --images",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "--on says what it waits for, to the user: they read it in strom's menu and the Strom app — impersonal (what\n" +
      "is needed, never addressed to them: \"Images 40–45 of the baptisms to be saved from <link>\", not \"Open … and\n" +
      "save …\"), in the research language. When it is images the user downloads by hand\n" +
      "(no connector may fetch them — an archive only a person's browser reaches), name them with --images\n" +
      "B…:<numbers>: strom makes the folder of the shared inbox they go into and shows it to the user; once all of them\n" +
      "are saved there the task comes back by itself (the bridge takes them as they are saved, else the next session's\n" +
      "start: strom media add --inbox --waiting) — a part of them, it waits on and says which are missing. Files named\n" +
      "otherwise are taken by their order when there are as many as images missing. A whole book's ZIP saved there is\n" +
      "unpacked when taken. The whole book at once only where strom task books says get whole for the book (its archive\n" +
      "offers it and the user has it — the user's switch, strom task books whole); no get line, or get images: never ask for the whole book.\n" +
      "--kind web on a task whose --where names one book: images of that book saved into its folder of the inbox bring it\n" +
      "back too (which ones not known yet) — with the numbers known, --images in its place (it says the kind itself).\n" +
      "--book B…: the book the user is to search when it is not the one --where names (where the trail was found) — a\n" +
      "record set you added for it: the task waits under it in What waits and the Strom app, and with --kind web images\n" +
      "saved into its folder bring it back.\n" +
      "--check <URL>: the user looks at a site strom and your web tools may not read (it refused strom, or its terms\n" +
      "forbid or restrict automation) — only after another way to the same records was tried and the blocked way recorded\n" +
      "in this session (strom search add … --note \"<host>: …\"); --on says what to check there. They answer in strom's\n" +
      "menu: works (the book and its images are there), view (only to be viewed there), no — the task comes back with it.\n" +
      "Anything else: --kind says what it waits for — letter (a request by post or e-mail to a registry office or an\n" +
      "archive), family (a question to the family), web (a site the user looks at), other; --to whom (as the user names\n" +
      "them), --request the request's text saved in the tree's notes/ first, --url the site. The menu groups what waits by\n" +
      "them. Once the user says the request went out: strom task sent <task> (the task still waits for the reply).\n" +
      "--browser: the agent's browser (Claude in Chrome) for an archive only a person's browser goes to — none connected\n" +
      "(none: put aside and tried again by itself after an hour, six hours and a day (browser.again), at once when the\n" +
      "agent's browser opens a page in this research; only after the last try is the person asked to connect one), or several connected and none of this computer (their names as list_connected_browsers gives\n" +
      "them, \"A|B\": the person answers which in What waits or the Strom app, kept for this computer as browser.name — the\n" +
      "briefs then name it for select_browser — and every task here that waited for it comes back). Never picked by you.\n" +
      "--take-back <ID…>: a task of the person's instruction (it only adds: task.add-only) asks to take back these facts or\n" +
      "records of the research (E…, P…, F…, S…) — --on says what looks wrong, for the person; strom adds that an answer yes\n" +
      "lets this task take them back. The person answers (strom's menu, What waits; the Strom app): their yes lets the task's\n" +
      "next session retract them (strom event retract, strom person retract …), nothing else; any other answer: they stay,\n" +
      "said in the close, never asked again. An ordinary task takes back with its reason and asks nobody.\n" +
      "Set waiting again, it waits for that alone: what was said of an earlier wait, and that it was sent, go.",
    args: [{ name: "task", description: "task ID", required: true }],
    options: [
      // the sheet of a brief shows the placeholder: how to write it, where the agent writes it (a live run: "Otevřete …")
      { name: "on", type: "string", value: "<for the user: impersonal, research language>", description: "what it waits for, for the user: which book, its link, which images" },
      { name: "images", type: "string", value: "<B…:n-m>", multiple: true, description: "the images of one book the user saves by hand, numbered as the portal's viewer counts them (B0001:40-69, B0001:9,12); again, more of the same book — another book's images: a task of its own (one book per task)" },
      { name: "again", type: "boolean", description: "with --images: those registered already are waited for as a sharper copy (counted missing until it comes) — so by itself when every image asked for is registered" },
      { name: "check", type: "string", value: "<URL>", description: "a site for the user to check (one strom may not read): only after another way was tried and the blocked way recorded (strom search add)" },
      { name: "take-back", type: "string", value: "<E…|P…|F…>", multiple: true, description: "a task of the person's instruction: the facts or records it asks the person's yes to take back (comma-separated or repeated)" },
      { name: "browser", type: "string", value: "none|\"<name>|<name>\"", description: "the agent's browser: none connected (put aside, tried again by itself, at once when it opens a page here), or the browsers connected, none of this computer, by their names — the person chooses one (kept for this computer); strom writes --on itself" },
      // --images and --check say the kind themselves: --kind is for a wait of neither
      ...WAIT_OPTIONS.map((o) => (o.name === "kind" ? { ...o, description: `${o.description} — not with --images or --check: they say the kind themselves` } : o)),
    ],
    examples: [
      'strom task wait T0002 --on "reply of the archive to the request of 21 Sep"',
      'strom task wait T0002 --on "reply of the registry office of Lhota to the request of 21 Sep" --kind letter --to "the registry office of Lhota" --request notes/request-lhota.md',
      'strom task wait T0002 --images B0001:40-45 --on "images 40-45 of the baptisms of Týnec 1784-1820 (https://archive.example.org/book/5359)"',
      'strom task wait T0002 --check https://archive.example.org/book/5359 --on "whether the baptisms of 1784-1820 are there, with their images"',
      "strom task wait T0002 --browser none",
      'strom task wait T0002 --browser "Chrome (office)|Chrome (laptop)"',
      'strom task wait T0002 --take-back E0012 --on "E0012: a column of the form, not an occupation"',
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      // the agent's browser: none connected, or the names of those connected — strom says what it waits for itself
      let awaitsBrowser: Task["awaitsBrowser"];
      if (opts.browser !== undefined) {
        if (opts.images !== undefined || opts.check !== undefined || opts["by-hand"] !== undefined) throw new UsageError("--browser waits for the agent's browser alone — not with --images, --check or --by-hand", { hint: `strom task wait ${args[0]} --browser none` });
        const v = String(opts.browser).normalize("NFC").trim();
        const names = foldText(v) === "none" ? [] : [...new Set(v.split("|").map((x) => x.trim()).filter(Boolean))];
        if (foldText(v) !== "none" && names.length < 2)
          throw new UsageError(`--browser: none (no browser connected), or the names of the browsers connected, "<name>|<name>" — not "${v}"`, { hint: `one browser connected: select_browser and go on; none: strom task wait ${args[0]} --browser none` });
        if (names.some((n) => [...n].length > 200)) throw new UsageError("--browser: a name of at most 200 characters");
        awaitsBrowser = { ...(names.length ? { names } : {}), since: now() };
      }
      if (!opts.on && !awaitsBrowser) throw new UsageError("--on is required", { hint: 'e.g. --on "reply of the archive to the request of 21 Sep"' });
      const takeBack = takeBackAsked(tree, normId(args[0]!, "task"), opts);
      const said = awaitsBrowser ? browserWaitSaid(tree.lang, awaitsBrowser.names) : impersonal(tree, "--on", String(opts.on));
      // what a yes to it does, said to the person in the research language (D15b)
      const on = takeBack ? `${said} ${phrase(tree.lang, "wait.takeback", { ids: takeBack.join(", ") })}` : said;
      let awaits: Task["awaits"];
      let awaitsCheck: Task["awaitsCheck"];
      let b: RecordSet | undefined;
      let registeredAsked: number[] = [];
      if (opts.again && opts.images === undefined) throw new UsageError("--again goes with --images: the images registered already whose sharper copy is waited for", { hint: `strom task wait ${args[0]} --images B…:<n> --again --on "…"` });
      if (opts.check !== undefined && opts.images !== undefined) throw new UsageError("--check or --images, not both: the check first; the images by hand after the user's answer");
      const given = waitOptions(tree, normId(args[0]!, "task"), opts, { images: opts.images !== undefined, check: opts.check !== undefined });
      const wait = takeBack ? { kind: "other" as const, ...given, takeBack } : given;
      if (opts.check !== undefined) awaitsCheck = { url: checkUrl(ctx, tree, normId(args[0]!, "task"), String(opts.check)), ask: on };
      if (opts.images !== undefined) {
        // --images again, or a comma before another ID ("B0001:50-52,B0002:3"): the same book's images joined, as a comma
        // joins them in one (B0001:9,12); images of another book refused — one book per task, never the last one taken
        const given = (Array.isArray(opts.images) ? opts.images : [opts.images]).map(String);
        const books = new Map<string, { b: RecordSet; nums: Set<number> }>();
        for (const one of given.flatMap((v) => v.split(/,\s*(?=[Bb]\d+\s*:)/u))) {
          const m = /^\s*([Bb]\d+)\s*:\s*(.+)$/u.exec(one);
          const nums = m ? parseImageList(m[2]!) : undefined;
          if (!m || !nums) throw new UsageError(`--images: a record set and its image numbers, e.g. B0001:40-45 or B0001:9,12 — not "${one}"`);
          const rb = requireRecord<RecordSet>(tree, m[1]!, "recordset");
          const key = liveBook(tree, rb.id)?.id ?? rb.id;
          const had = books.get(key);
          if (had) for (const n of nums) had.nums.add(n);
          else books.set(key, { b: rb, nums: new Set(nums) });
        }
        if (books.size > 1) {
          const ids = [...books.keys()];
          throw new UsageError(`--images: images of ${ids.join(", ")} — one book per task`, {
            hint: `--images ${ids[0]}:<numbers> here; each other book a task of its own: strom task add "<what>" --where ${ids[1]} … --anyway, then strom task wait <its T…> --images ${ids[1]}:<numbers> --on "…"`,
          });
        }
        const [one] = books.values();
        b = one!.b;
        const want = [...one!.nums].sort((x, y) => x - y);
        awaits = { recordset: b.id, images: runs(want), folder: inboxFolderFor(b), since: now() };
        // images registered already (1202): asked for again, what is waited for is a sharper copy of them (awaits.again) —
        // never the copy there counted as saved, the task looking done (or waiting for ever) while nothing came
        const sharp = sharperAsked(tree, normId(args[0]!, "task"), b, want, !!opts.again);
        registeredAsked = sharp.registered;
        if (sharp.again.length) awaits.again = runs(sharp.again);
      }
      if (b && wait?.book) {
        // --images names its book itself: the same one only repeats it
        if (wait.book !== (liveBook(tree, b.id)?.id ?? b.id)) throw new UsageError(`--book with --images: the images are of ${b.id} — the book they are saved for is that one`, { hint: "leave out --book" });
        delete wait.book;
      }
      const id = normId(args[0]!, "task");
      const task = tree.get<Task>(id);
      assertNotHanded(task);
      const where = b && task && !task.where.includes(b.id) ? { where: [...task.where, b.id] } : {};
      const decision = awaitsCheck ? {} : { ...(b ? troubleAwaited(ctx, tree, id, b) : {}), ...decisionAwaited(ctx, tree, args[0]!) };
      // images of a book named in words alone, several books, a book the research does not have: refused, nothing
      // written — images saved by hand would not bring it back (K1.1)
      if (task && task.state !== "done") {
        const would: Task = { ...task, state: "waiting", waitingOn: on, ...where };
        delete would.awaits;
        delete would.awaitsCheck;
        delete would.awaitsPermission;
        delete would.awaitsBrowser;
        delete would.wait;
        refuseWait(tree, { ...would, ...(wait ? { wait } : {}), ...(awaits ? { awaits } : {}), ...(awaitsCheck ? { awaitsCheck } : {}), ...decision });
        if (awaitsBrowser && !awaitsBrowser.names) refuseBrowserNoneWait(ctx, tree, id);
        if (!awaitsBrowser) refuseOwnBrowserWait(ctx, tree, id, { on, ...(wait ? { wait } : {}), ...(awaits ? { awaits } : {}), ...(awaitsCheck ? { awaitsCheck } : {}), ...(b ? { book: b } : {}) });
        if (awaits?.again && b) refuseSharperWait(ctx, tree, id, b, parseImageList(awaits.again) ?? []);
      }
      // none connected: tried again by itself, the person's only once every try is gone (core/putaside.ts)
      if (awaitsBrowser && !awaitsBrowser.names) {
        let x: AfterTry | undefined;
        const t = putAside(tree, id, (was) => {
          const after = afterNoBrowser(tree, was, { steps: ctx.settings.saveAgainMinutes(), now: Date.now() });
          x = after.x;
          return after.task;
        }, "no browser of the agent's connected");
        const back = "; back at once when your browser opens a page in this research";
        return {
          text: lines(
            written(tree),
            t.state === "waiting"
              ? `waits  ${t.waitingOn}\nno browser in ${x!.tries} tries: the user is asked to connect one now — the task comes back by itself once your browser opens a page in this research; other work, else close the session`
              : `${id} ${putAsideSaid(x!, back)}`,
          ),
          data: { task: t },
        };
      }
      // an archive's images only through the browser, the agent has none (strom's own finding): under the archive's
      // question, which the person sees only once the tries of more than a day are gone
      const quiet = b && task && decision.awaitsPermission && !awaits?.again && task.state !== "done" ? askQuietUntil(ctx.env, decision.awaitsPermission.hosts, permissionQuestions(ctx.env)) : undefined;
      if (quiet !== undefined) {
        const t = putAside(tree, id, (was) => ({ ...underQuestion(tree, { ...was, ...(awaits ? { awaits, waitingOn: on } : {}) } as Task, decision.awaitsPermission!), ...where }), `no browser for the agent at ${decision.awaitsPermission!.hosts.join(", ")}`);
        // (its folder is there: the person may save them by hand meanwhile)
        const home = ctx.settings.shared()?.value;
        if (awaits && home && !tree.dryRun) fs.mkdirSync(path.join(home, "inbox", awaits.folder), { recursive: true });
        return { text: lines(written(tree), savedAlreadySaid(b!.id, registeredAsked), `${id} put aside: its images come only through the agent's browser, and it has none now — back by itself once it has one; the user is asked only after ${againSaid(quiet)}. Other work, else close the session`), data: { task: t } };
      }
      // the agent was let work there and leaves it to the person: theirs until they sign anew (core/signedwait.ts)
      const tried = task ? triedAt(tree, { ...task, state: "waiting", waitingOn: on, wait, awaits, awaitsCheck } as Task, ctx.settings.shared()?.value) : undefined;
      const t = stateChange(tree, args[0]!, "waiting", { waitingOn: on, taken: tried, ...(awaitsBrowser ? { awaitsBrowser, wait: { ...wait, kind: "other" as const } } : wait ? { wait } : {}), ...(awaits ? { awaits } : {}), ...(awaitsCheck ? { awaitsCheck } : {}), ...decision, ...where }, undefined, "wait");
      // a file the person put at someone themselves (their portrait, an attachment of theirs): who it is of is never
      // what the person or the family is asked — at most confirmed (spec 145 T17, 12. 12.)
      const placed = placedNamed(tree, [t.what, ...t.where, t.why, on, ...t.subject]);
      const placedData = placed.lines.length ? { placed: placed.placed } : {};
      if (awaitsBrowser)
        return {
          text: lines(
            written(tree),
            ...placed.lines,
            `waits  ${on}`,
            `the person answers which browser (strom's menu, What waits; the Strom app): kept for this computer, the task back with every other that waited for it — meanwhile other work, else close the session`,
          ),
          data: { task: t, ...placedData },
        };
      // images the agent's browser was to save for it (strom media save) and never did: the agent's own wait replaces them —
      // the person's now, said in the agent's words, never hidden as the agent's work going on (R4)
      if (awaits && !tree.dryRun) {
        const saves = allSaves(tree.root);
        const rest = saves.filter((r) => r.task !== t.id || r.taken !== undefined);
        if (rest.length < saves.length) storeSaves(tree.root, rest);
      }
      if (awaitsCheck) return { text: lines(written(tree), ...placed.lines, `the user checks ${awaitsCheck.url} (strom's menu, What waits; the Strom app): the task comes back with their answer — meanwhile other work`), data: { task: t, ...placedData } };
      const s = ctx.settings.shared()?.value;
      // a site the person looks at for the one book the task works in: images of it saved into its folder bring it back
      const byBook = !awaits ? inboxWaitOf(tree, t) : undefined;
      if (!awaits && !byBook) {
        const kind = waitKindOf(t);
        const sendable = SENDABLE.includes(kind);
        return {
          text: lines(
            written(tree),
            ...placed.lines,
            `waits  ${waitSaid(tree, t)}`,
            sendable ? `once the user says the request went out: strom task sent ${t.id} — the task still waits for the reply` : `comes back with the user's answer (strom's menu, What waits; the Strom app)`,
            // a site the person looks at or checks, its book not known: the book to be searched, once there is one
            (kind === "web" || kind === "check") && !bookOfTask(tree, t) ? `the book the user is to search, once it is a record set (strom recordset add): strom task edit ${t.id} --book B… — the task then waits under it` : undefined,
            checkWaitLine(tree, t, s),
          ),
          data: { task: t, ...waitState(tree, t), ...placedData },
        };
      }
      // the folder is there before the user looks for it
      const folder = awaits?.folder ?? byBook!.folder;
      const dir = s ? path.join(s, "inbox", folder) : undefined;
      if (dir && !tree.dryRun) fs.mkdirSync(dir, { recursive: true });
      const shown = dir ? ctx.display(dir) : `the inbox folder "${folder}"`;
      if (!awaits)
        return {
          text: lines(
            written(tree),
            ...placed.lines,
            `waits  ${waitSaid(tree, t)}`,
            `images of ${byBook!.recordset} the user saves into ${shown} (each named by its number as the viewer counts it, 40.jpg, or with it in the name, __0040.jpg) bring it back by themselves — as they are saved while the bridge runs, else at the next session's start; so does the user's answer`,
            `the numbers known: strom task wait ${t.id} --images ${byBook!.recordset}:<numbers> --on "…" — the user sees which images and what is missing`,
            checkWaitLine(tree, t, s),
          ),
          data: { task: t, folder: dir, ...waitState(tree, t), ...placedData },
        };
      const again = parseImageList(awaits.again ?? "") ?? [];
      const savedAlready = registeredAsked.filter((n) => !again.includes(n));
      return {
        text: lines(
          written(tree),
          ...placed.lines,
          again.length
            ? `image${again.length > 1 ? "s" : ""} ${awaits.again} of ${b!.id} registered already: waited for as a sharper copy — counted missing until one comes (the person's file under its number: the whole scan sharper, or a part of it zoomed in — taken as such, nothing to set aside or answer)`
            : undefined,
          savedAlreadySaid(b!.id, savedAlready),
          `the user saves images ${awaits.images} of ${b!.id} into ${shown}, each named by its number (${parseImageList(awaits.images)![0]}.jpg; the number in the name is enough, __${String(parseImageList(awaits.images)![0]).padStart(4, "0")}.jpg; named otherwise, they are taken by their order when as many as asked for; named by their entries, 001-004.jpg, or as many otherwise: in the folder's order once nothing was saved for ${quietMinutes(tree.env)} minutes, and the task comes back to tell which is which by the content)`,
          `once all of them are saved the task comes back by itself — as they are saved while the bridge runs, else at the next session's start (strom media add --inbox --waiting takes them now); a part of them, it waits on and says which are missing, and once nothing was saved for ${quietMinutes(tree.env)} minutes it comes back with what came and what is missing (a scan on the boundary of two years is one scan); the user sees it in strom's menu (What waits) and the Strom app`,
          // an archive only a person's browser goes to: what the agent's own browser would do there (spec 048 K5.2)
          ((a) => (a ? `its archive only through a person's browser — ${agentBrowserAdvice(ctx.env, detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value, a, t.id, b!.id, false, tree.root)}` : undefined))(bookBrowserArchive(tree, b!.url, s)),
          checkWaitLine(tree, t, s),
        ),
        data: { task: t, folder: dir, ...placedData },
      };
    },
  },
  {
    path: ["task", "audit"],
    summary: "Check how waiting tasks' waits are written: images of a book strom brings back, one book per task — and the fix",
    group: "tasks",
    tree: true,
    writes: true,
    writesWith: ({ opts }) => !!(opts.fix || opts.unfix || opts.keep || opts.unkeep),
    description:
      "A wait for images the user saves by hand brings the task back only when written as strom needs it: the images of\n" +
      "one book of the research by their numbers (strom task wait T… --images B…:<numbers> --on \"…\"), or by the book\n" +
      "(--kind web --book B…), one book per task, the book a record set of the research, its folder of the shared inbox\n" +
      "there. Without a task: the waiting tasks strom finds otherwise — findings images-as-text (images of a book in words\n" +
      "alone), several-books, book-unknown (a book the research has no record set of), folder-missing — each with the\n" +
      "fix strom proposes (can: whole, part, none) and the exact commands. Reads only, free, no network.\n" +
      "--fix writes the fix (one operation, one commit): the task waits for one book's images, each other book a task of\n" +
      "its own (the same what, why and done-when; split off from it), the folders made and what already lies in them\n" +
      "taken (a task with all its images comes back). A book the research does not have stays a wait in words in a task of\n" +
      "its own: a record set of it first (strom recordset add), then --images. --unfix undoes it while none of its tasks\n" +
      "changed (the tasks it made taken back; the images registered stay). --keep: the user keeps the wait as it is (the\n" +
      "user's alone, never an agent's) — not listed again while the wait is the same; --unkeep takes that back.\n" +
      "--expect <stamp>: only if the task is as it was when the fix was proposed (fix.stamp), else refused (audit.changed).",
    args: [{ name: "task", description: "task ID (default: every waiting task with a finding)" }],
    options: [
      { name: "all", type: "boolean", description: "also the tasks the user kept as they are" },
      { name: "fix", type: "boolean", description: "write the fix strom proposes for the task" },
      { name: "unfix", type: "boolean", description: "undo the audit's fix of the task (while none of its tasks changed)" },
      { name: "keep", type: "boolean", description: "the user keeps the wait as it is (the user's alone)" },
      { name: "unkeep", type: "boolean", description: "take back --keep" },
      { name: "expect", type: "string", value: "<stamp>", description: "with --fix or --keep: only if the task is as it was then (fix.stamp, T…@<updated>)" },
    ],
    examples: ["strom task audit", "strom task audit T0009", "strom task audit T0009 --fix", "strom task audit T0010 --unfix"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const shared = ctx.settings.shared()?.value;
      const doing = (["fix", "unfix", "keep", "unkeep"] as const).filter((k) => opts[k]);
      if (doing.length > 1) throw new UsageError(`--${doing.join(" or --")}: one at a time`);
      const act = doing[0];
      if (act && !args[0]) throw new UsageError(`--${act} is for one task`, { hint: `strom task audit T… --${act}` });
      if (opts.expect !== undefined && act !== "fix" && act !== "keep") throw new UsageError("--expect goes with --fix or --keep");
      const fromApp = ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env);
      const by = fromApp ? "app" : tree.actor;
      const givenIn = fromApp ? ("app" as const) : undefined;
      const expect = typeof opts.expect === "string" ? opts.expect.trim() : undefined;
      if (act) {
        const id = normId(args[0]!, "task");
        if ((act === "keep" || act === "unkeep") && isAgent(ctx.env))
          throw new UsageError(`keeping a wait as it is is the user's decision alone (strom's menu, the Strom app, their own terminal)`, {
            hint: `the fix instead: strom task audit ${id} --fix — or the wait written again: strom task audit ${id}`,
            code: "audit.person-only",
            params: { task: id },
          });
        if (act === "keep" || act === "unkeep") {
          const k = keepAudit(tree, id, { by, givenIn, expect, off: act === "unkeep", shared });
          return { text: k.summary, data: { task: id, kept: k.task.auditKept ?? null } };
        }
        if (act === "unfix") {
          const u = undoAuditFix(tree, id);
          return { text: u.summary, data: { task: id, tasks: [id, ...u.retracted] } };
        }
        const f = applyAuditFix(tree, id, { by, givenIn, expect, shared });
        // the folders there before the user looks for them, and what already lies in them taken now (V12)
        const woke: string[] = [];
        if (shared && !tree.dryRun) {
          for (const folder of f.folders) fs.mkdirSync(path.join(shared, "inbox", folder), { recursive: true });
          for (const folder of f.folders) for (const r of takeWaiting(tree, shared, { folder })) woke.push(...r.woken);
          sealAuditFix(tree, id, f.summary);
        }
        const tasks = [id, ...f.made];
        return {
          text: lines(
            f.summary,
            woke.length ? `back in the queue (their images were saved already): ${[...new Set(woke)].join(", ")}` : undefined,
            ...f.made.map((m) => ((x) => (x && audited(x) && auditOf(tree, x, { shared }).findings.length ? `check: ${auditLine(tree, auditOf(tree, x, { shared }), x)}` : undefined))(tree.get<Task>(m))),
            `undo: strom task audit ${id} --unfix`,
          ),
          data: { task: id, tasks, made: f.made, woke: [...new Set(woke)] },
        };
      }
      const one = args[0] ? requireRecord<Task>(tree, args[0], "task") : undefined;
      const found = one ? { tasks: [auditOf(tree, one, { shared })], kept: auditOf(tree, one, { shared }).kept ? 1 : 0 } : auditTasks(tree, { shared, all: !!opts.all });
      const said = (a: TaskAudit): string[] => {
        const t = tree.get<Task>(a.task)!;
        if (!a.findings.length) return [`${a.task} ${t.state === "waiting" ? "its wait is as strom needs it" : `does not wait (${t.state})`}${a.fixed ? ` — fixed by the audit (strom task audit ${a.task} --unfix undoes it)` : ""}`];
        return [
          `${a.task}${a.kept ? ` kept as it is by ${a.kept.by}` : ""} — ${a.findings.map((f) => f.kind + (f.books?.length ? ` ${f.books.join(", ")}` : "") + (f.unknown?.length ? ` "${f.unknown.map((u) => truncate(oneLine(u).replaceAll('"', "'"), 50)).join('", "')}"` : "")).join("; ")}`,
          a.fix.changes.length ? `  fix (${a.fix.can}${a.fix.left.length ? `, leaves ${a.fix.left.join(", ")}` : ""}): ${changesSaid(a.fix).join("; ")} — strom task audit ${a.task} --fix` : `  no fix by strom: the agent writes it`,
          ...waitCommands(tree, t, a.parts).map((c) => `  by hand: ${c}`),
        ];
      };
      return {
        text: found.tasks.length
          ? lines(...found.tasks.flatMap(said), `each wait: ${WAIT_CHECKLIST}`, found.kept && !one && !opts.all ? `${found.kept} kept as they are by the user: strom task audit --all` : undefined)
          : `every waiting task's wait is as strom needs it${found.kept ? ` (${found.kept} kept as they are: strom task audit --all)` : ""}`,
        data: { head: head(tree.root) ?? null, tasks: found.tasks.map(auditData), kept: found.kept },
      };
    },
  },
  {
    path: ["task", "sent"],
    summary: "The request a waiting task waits on went out (a letter mailed, the family asked) — the task still waits",
    group: "tasks",
    tree: true,
    writes: true,
    description:
      "Only when the user said it was sent: the menu then shows the task as sent, waiting for the reply, apart from what\n" +
      "is still to be sent. Not an answer and not a wake — the task waits until the reply comes (strom task wake).\n" +
      "For a task that waits for a letter, the family or other (strom task wait --kind); --undo takes it back. Several\n" +
      "tasks (one e-mail for a place): each checked first, all written at once. --date: the day it really went out (sent\n" +
      "earlier by e-mail or post; not in the future, before the task began to wait is fine) — how long it waits and the\n" +
      "30 days without a reply count from it; on a task marked sent already it puts the day right (the task still waits;\n" +
      "the day before is said, and the same command with it takes it back).",
    args: [{ name: "tasks", description: "task IDs", variadic: true }],
    options: [
      { name: "date", type: "string", value: "<YYYY-MM-DD>", description: "the day it went out (default: today)" },
      { name: "undo", type: "boolean", description: "it was not sent after all" },
    ],
    examples: ["strom task sent T0003", "strom task sent T0003 --date 2026-01-15", "strom task sent T0003 --undo"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (!args.length) throw new UsageError("give the task (T…)", { hint: "strom task list --state waiting" });
      const ids = [...new Set(args.map((a) => normId(a, "task")))];
      const undo = !!opts.undo;
      const dated = opts.date !== undefined && opts.date !== true ? String(opts.date) : undefined;
      if (opts.date === true) throw new UsageError("--date takes the day the request went out (YYYY-MM-DD)", { hint: `strom task sent ${ids[0]} --date YYYY-MM-DD`, code: "task.bad-date", params: { date: "" } });
      if (undo && dated !== undefined) throw new UsageError("--undo takes back that it was sent — no day with it", { hint: `strom task sent ${ids[0]} --undo` });
      const given = dated === undefined ? undefined : givenSentDay(dated);
      if (given && "why" in given) throw new UsageError(`--date: ${given.why}`, { hint: `strom task sent ${ids[0]} --date YYYY-MM-DD (today or a day before)`, code: "task.bad-date", params: { date: dated!.trim().slice(0, 40) } });
      const day = given && "day" in given ? given.day : undefined;
      const r = tree.withTreeLock((): { task: Task; same: boolean; was?: string }[] => {
        const all = ids.map((id) => {
          const before = requireRecord<Task>(tree, id, "task");
          assertNotHanded(before);
          if (before.state !== "waiting")
            throw new UsageError(`${id} does not wait (it is ${before.state}) — strom task sent is for a request a waiting task waits on`, {
              hint: `first strom task wait ${id} --on "<what it waits for>" --kind letter|family|other`,
              code: "task.not-waiting",
              params: { task: id },
            });
          const kind = waitKindOf(before);
          if (!SENDABLE.includes(kind))
            throw new UsageError(`${id} waits for ${kind === "images" ? "images the user saves by hand" : kind === "check" ? "the user's check of a site" : kind === "permission" ? "the user's decision about an archive" : "a site the user looks at"} (kind ${kind}) — nothing is sent there`, {
              hint: `a request by post, e-mail or to the family: strom task edit ${id} --kind letter|family|other`,
              code: "task.not-sendable",
              params: { kind, task: id },
            });
          return before;
        });
        return all.map((before) => {
          // the day of a request sent already put right (spec 149 K1.2): the task still waits; the same day, nothing
          if (!undo && before.sent && day !== undefined) {
            const was = sentDay(before.sent.at);
            if (was === day) return { task: before, same: true };
            const after = update<Task>(tree, before.id, "task", (x) => ({ ...x, sent: { at: sentOn(day), by: tree.actor } }), {
              op: "task.sent.date",
              summary: `${before.id} request sent on ${day} (was ${was})`,
              reason: opts.reason as string | undefined,
            });
            return { task: after, same: false, was };
          }
          // said again: nothing to change, said so (no error: the same word twice)
          if (undo ? !before.sent : before.sent) return { task: before, same: true };
          const after = update<Task>(
            tree,
            before.id,
            "task",
            (x) => {
              const { sent: _s, ...rest } = x;
              return undo ? rest : { ...rest, sent: { at: day !== undefined ? sentOn(day) : now(), by: tree.actor } };
            },
            { op: undo ? "task.unsent" : "task.sent", summary: `${before.id} ${undo ? "not sent after all" : day !== undefined ? `request sent on ${day}` : "request sent"}`, reason: opts.reason as string | undefined },
          );
          return { task: after, same: false };
        });
      });
      const marked = r.filter((x) => !x.same).map((x) => x.task.id);
      const same = r
        .filter((x) => x.same)
        .map((x) =>
          undo
            ? `${x.task.id} was not marked sent — nothing changed`
            : `${x.task.id} was marked sent on ${sentDay(x.task.sent!.at)} already — nothing changed${day === undefined ? ` (another day: strom task sent ${x.task.id} --date YYYY-MM-DD)` : ""}`,
        );
      // a day put right: the one before, and the command that puts it back
      const redated = r.filter((x) => x.was !== undefined).map((x) => `${x.task.id} sent on ${day} (was ${x.was}) — back: strom task sent ${x.task.id} --date ${x.was}`);
      const text = lines(marked.length ? written(tree) : undefined, ...redated, ...same, undo ? undefined : `${ids.join(", ")} still wait${ids.length === 1 ? "s" : ""} for the reply — when it comes: strom task wake ${ids.length === 1 ? ids[0] : "<task>"} (the user's answer: --answer)`);
      const was = (x: { was?: string }) => (x.was !== undefined ? { was: x.was } : {});
      if (r.length === 1) {
        const t = r[0]!.task;
        return { text, data: { task: t, changed: !r[0]!.same, marked, ...was(r[0]!), ...waitState(tree, t) } };
      }
      return { text, data: { tasks: r.map((x) => ({ id: x.task.id, changed: !x.same, ...was(x), ...waitState(tree, x.task) })), marked } };
    },
  },
  {
    path: ["task", "drop"],
    summary: "Give up a task (kept, with the reason)",
    group: "tasks",
    tree: true,
    writes: true,
    args: [{ name: "task", description: "task ID", required: true }],
    examples: ['strom task drop T0002 --reason "the book was destroyed; no other copy is known"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      if (!opts.reason) throw new UsageError("--reason is required");
      // the person's drop (their terminal, the Strom app's bridge), never an agent's nor a session's: a task of history
      // so dropped is not raised again (spec 171 O4)
      const person = !isAgent(ctx.env) && (!ctx.env.STROM_SESSION || ctx.env.STROM_FOR_APP === "1");
      assertNotHanded(tree.get<Task>(normId(args[0]!, "task")));
      if (ownRun(ctx, tree)) refuseDropPastReview(tree.get<Task>(normId(args[0]!, "task")));
      const t = stateChange(tree, args[0]!, "dropped", person ? { droppedBy: "person" } : {}, String(opts.reason), "drop");
      return { text: written(tree), data: { task: t } };
    },
  },
);

/** How a book is got by hand, said (strom task books): the whole book at once — as one ZIP, after logging in — or image by image. */
function getSaid(r: BookRow): string {
  if (r.get === "whole") {
    const way = [r.whole?.zip ? "one ZIP file" : "", r.whole?.login ? "after logging in" : ""].filter(Boolean).join(", ");
    return `the whole book at once${way ? ` — ${way}` : ""}, saved into its folder (unpacked when taken)`;
  }
  const why = r.whole && !r.whole.have ? " (the whole book at once not there for the user: strom task books whole " + r.whole.host + ")" : "";
  return `image by image${r.need ? `, the images ${r.need}` : ""}${why}`;
}

/** strom task add --instruction: the person's instruction as a task at the front of the queue (core/instruction.ts). */
function addInstructionTask(ctx: Context, tree: Tree, text: string, materials: string[], opts: Record<string, unknown>) {
  const other = ["level", "where", "why", "done-when", "about", "census", "helps", "priority", "research", "anyway"].filter((k) => opts[k] !== undefined && opts[k] !== false && !(Array.isArray(opts[k]) && !(opts[k] as unknown[]).length));
  if (other.length)
    throw new UsageError(`an instruction is the person's words alone: no ${other.map((k) => `--${k}`).join(", ")}`, { hint: 'strom task add "<the instruction>" --instruction [--material I…]', code: "task.instruction", params: { max: String(INSTRUCTION_MAX) } });
  const t = addInstruction(tree, { text, materials, from: ctx.env.STROM_FOR_APP === "1" ? "app" : "cli" });
  const queue = rankedQueue(tree);
  const at = queue.findIndex((r) => r.task.id === t.id);
  const working = anyoneAtWork(tree.root);
  return {
    text: lines(
      written(tree),
      `${t.id}: the person's instruction, ${at >= 0 ? `place ${at + 1} in the queue` : "in the queue"}${t.instruction!.materials.length ? ` · files ${t.instruction!.materials.join(", ")}` : ""}`,
      working ? "· an agent is at work now: it takes the instruction once its task at hand is done" : "· nobody is at work now: the next session takes it first (strom run)",
    ),
    data: { task: t, pos: at >= 0 ? at + 1 : null, working },
  };
}

/** The instruction of a task, its state and what it changed, for strom task show. */
function instructionShown(tree: Tree, t: Task, c: TaskChanges): string {
  const i = t.instruction!;
  const g = c.groups;
  const count = (n: number | undefined, word: string) => (n ? `${n} ${word}` : "");
  return lines(
    `instruction (${i.from === "app" ? "the Strom app" : "a terminal"}, ${i.at.slice(0, 10)}):`,
    ...i.text.split("\n").map((l) => `  > ${l}`),
    i.materials.length ? `files: ${i.materials.join(", ")}` : undefined,
    t.undone ? `undone ${t.undone.at.slice(0, 10)}: ${t.undone.back} back, ${t.undone.out} retracted, ${t.undone.tasks} task(s) dropped — the way back: strom history back ${t.undone.head.slice(0, 8)}` : undefined,
    c.sessions.length
      ? `changes (${c.sessions.join(", ")}): ${[count(g.persons?.filter((p) => p.added).length, "people added"), count(g.facts?.length, "facts"), count(g.families?.filter((f) => f.added).length, "families added"), count(g.sources?.filter((x) => x.added).length, "sources"), count(g.conflicts?.length, "conflicts"), count(g.hypotheses?.length, "hypotheses"), count(g.tasks?.length, "tasks")].filter(Boolean).join(", ") || "nothing yet"}`
      : "changes: none yet (no session worked it)",
    ...c.text.slice(0, 30).map((l) => `  ${l}`),
    c.text.length > 30 ? `  … ${c.text.length - 30} more (strom task show ${t.id} --json)` : undefined,
    c.summary ? `close: ${c.summary}` : undefined,
    !t.undone && c.sessions.length && t.state !== "doing" ? `undo them as a whole (the person's): strom task undo ${t.id}` : undefined,
  );
}

/** What else becomes of an undone result: the task handed over again, its files in notes/. */
function takenBackSaid(lang: string, task: string, plan: UndoPlan, handed: "handed" | "willhand"): string[] {
  const { result, notes } = plan;
  return [
    ...(plan.tasks ? [ui(lang, `ui.task.undo.result.tasks`, { tasks: plan.tasks.join(", ") })] : []),
    ...(result?.handed ? [ui(lang, plan.tasks ? `ui.task.undo.result.${handed}.many` : `ui.task.undo.result.${handed}`, { task, from: result.from })] : []),
    ...(notes?.gone.length ? [ui(lang, "ui.task.undo.result.gone", { files: notes.gone.join(", ") })] : []),
    ...(notes?.kept.length ? [ui(lang, "ui.task.undo.result.kept", { files: notes.kept.join(", ") })] : []),
  ];
}

register({
  path: ["task", "undo"],
  summary: "Undo the changes of a task of the person's instruction, or the taking in of a task's result, as a whole (a preview without --yes)",
  group: "tasks",
  person: "Undoing what an instruction or a result taken in changed is the person's own: the Strom app, or this command in their own terminal — never an agent",
  tree: true,
  writes: true,
  description:
    "Each record the task's sessions wrote goes back to what it was before; what it added is retracted (nothing\n" +
    "deleted), its tasks nobody began are dropped — one change of the history; the way back: strom history back <head>.\n" +
    "Refused as a whole when anything built on its changes since (another session, the person, a send of the Strom app\n" +
    "changed the same records, or names what it added): each such change said, nothing undone.\n" +
    "A task whose result was taken in (strom task accept): that taking in alone, the last one first; what was done on the\n" +
    "task here before stays, the task is handed over again and the same file can be taken in once more. The user then\n" +
    "loads the research in the Strom app again before editing there: a page opened earlier would send back what was undone.\n" +
    "A result of several tasks is undone whole, whichever of them is named.",
  args: [{ name: "task", description: "the task of the instruction, or the one whose result was taken in (T…)", required: true }],
  options: [{ name: "yes", type: "boolean", description: "undo now (without it: what would be undone, and what holds it)" }],
  examples: ["strom task undo T0012", "strom task undo T0012 --yes"],
  run(ctx: Context, { args, opts }) {
    const tree = ctx.tree();
    const t = requireRecord<Task>(tree, args[0]!, "task");
    // the person at their terminal reads it in the research's language (as strom check); a program, the English
    const w = wordsFor(ctx, tree);
    if (!opts.yes) {
      const plan = planTaskUndo(tree, t);
      const counts = { task: t.id, back: plan.counts.back, out: plan.counts.out, tasks: plan.counts.tasks };
      const head = plan.can && plan.result
        ? ui(w.lang ?? "en", "ui.task.undo.result.preview", { ...counts, seq: plan.result.seq, from: plan.result.from })
        : plan.can
        ? w.say("ui.task.undo.preview", `undo ${t.id}: ${plan.counts.back} record(s) back as they were, ${plan.counts.out} it added retracted, ${plan.counts.tasks} task(s) of it dropped → strom task undo ${t.id} --yes`, counts)
        : `${t.id}: ${ui(w.lang ?? "en", `ui.task.refused.${(plan.reasonCode ?? "task.undo.blocked").split(".").pop()}` as UIKey, { count: plan.blocked.length })}`;
      const by = (b: (typeof plan.blocked)[number]) =>
        b.by.session
          ? w.say("ui.task.undo.by.session", `${b.by.session}${b.by.task ? ` (${b.by.task})` : ""}`, { session: b.by.session, task: b.by.task ? ` (${b.by.task})` : "" })
          : b.by.send
            ? w.say("ui.task.undo.by.app", "a send of the Strom app")
            : b.by.user
              ? b.by.via === "app"
                ? w.say("ui.task.undo.by.person.app", "by hand in the Strom app")
                : b.by.via === "terminal"
                  ? w.say("ui.task.undo.by.person.terminal", "by hand at the terminal")
                  : w.say("ui.task.undo.by.person", "the person")
              : "";
      // the line names its record already (… [P0002]): never twice
      const said = (b: (typeof plan.blocked)[number]) => (b.what.includes(`[${b.id}]`) ? b.what : `${b.id} ${b.what}`);
      return {
        text: lines(head, ...plan.blocked.slice(0, 20).map((b) => `  ${said(b)}${by(b) ? ` — ${by(b)}` : ""}${b.at ? ` ${localAt(b.at)}` : ""}`), ...(plan.can ? takenBackSaid(w.lang ?? "en", t.id, plan, "willhand") : [])),
        data: { preview: plan },
      };
    }
    const done = tree.withTreeLock(() => applyTaskUndo(tree, requireRecord<Task>(tree, t.id, "task"), ctx.env.STROM_FOR_APP === "1" ? { givenIn: "app" } : {}));
    const c = done.plan.counts;
    const { result } = done.plan;
    if (result) {
      const lang = w.lang ?? "en";
      return {
        text: lines(ui(lang, "ui.task.undo.result.done", { task: t.id, seq: result.seq, from: result.from, back: c.back, out: c.out, tasks: c.tasks, head: done.backup.head.slice(0, 8) }), ...takenBackSaid(lang, t.id, done.plan, "handed"), ui(lang, "ui.task.undo.result.reload")),
        data: { undone: c, result, notes: done.plan.notes, records: done.plan.records, backup: done.backup },
      };
    }
    // one line: what the history's operation says, in the person's words (never twice)
    return {
      text: w.say("ui.task.undo.done", `${t.id} undone: ${c.back} back, ${c.out} retracted, ${c.tasks} task(s) dropped — the way back: strom history back ${done.backup.head.slice(0, 8)}`, { task: t.id, back: c.back, out: c.out, tasks: c.tasks, head: done.backup.head.slice(0, 8) }),
      data: { undone: done.plan.counts, records: done.plan.records, backup: done.backup },
    };
  },
});
