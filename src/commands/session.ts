// session · brief · frontier · agents · run — the research loop.
//
// `strom run` is plain code, not an LLM: it picks the task, starts a session,
// hands the brief to an agent CLI as a child process, waits for it to exit,
// closes what the agent left open, exports the GEDCOM and commits. Between
// sessions not a single token is spent.

import { autoReviewRun } from "../core/taskreview.ts";
import { houseAddressStep } from "../core/houselocate.ts";
import { BEAT_MS, beatHolds, readTaken, type Taken } from "../core/holds.ts";
import { floorLine, floorNotes, floorWhat, treeNames } from "../core/floor.ts";
import { RUN_TURNS } from "../core/queue.ts";
import { queueVerify } from "../core/verify.ts";
import { opsLogs, opsLogsOf } from "../core/opslog.ts";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { register, type CommandDef, type Input } from "../cli/registry.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import type { Context } from "../cli/context.ts";
import { addressesPerson } from "../core/impersonal.ts";
import { agentSaveWait, waitsForPerson } from "../core/ownsave.ts";
import { counted, lines, shellArg, table, truncate } from "../cli/format.ts";
import { humanTask } from "../cli/human.ts";
import { ArchiveHeld, Cancelled, InputEnded, LockedError, NeedsConsentError, NeedsInputError, TaskTaken, UsageError, StromError } from "../core/errors.ts";
import { archiveWaitMs, heldSiteOfTask, heldSites, joinQueue, leaveQueue, siteFor, type Holder } from "../core/archiveholds.ts";
import type { Person, RecordSet, Research, Session, Task } from "../core/model.ts";
import { archiveHeldLines, archiveSkip, type ArchiveSkip, claimTask, lifeOf, takeOver, takeOverLapsed, closeSession, costPartial, currentSession, olderBeside, olderBesideLine, openSessions, othersAtWork, sessionCost, sessionNote, startSession, tookOverLine, whichSession, withReaders } from "../core/session.ts";
import { reviveLive } from "../core/live.ts";
import { cutDenied, DENIED_KEPT, DENIED_KEPT_CHARS } from "../core/report.ts";
import { revivePhone } from "../core/phone.ts";
import { buildBrief } from "../brief/brief.ts";
import { sandboxOfRun } from "../core/sandbox.ts";
import { readerRelay } from "./readers.ts";
import { agentSettingsSaid, EFFORTS, effortInArgs, hasEffort, ownEffort, raisesEffort } from "../agents/effort.ts";
import { agentSettingsLine } from "../cli/model-choice.ts";
import { DEFAULT_BUDGET, DEFAULT_RUN_MINUTES, readStored, Settings, writeStored } from "../core/config.ts";
import { historyHeld, raiseHistoryTasks, regionOfTask, requireHistoryOn } from "../core/pastevents.ts";
import { houseTaskDone, raiseHouseTasks } from "../core/houseauto.ts";
import { houseHidden } from "../core/houses.ts";
import { censusHeld, censusProposal, forCensus } from "../core/census.ts";
import { keepPlacesTask, PLACES_IDENTIFY_ORIGIN } from "../core/placeid.ts";
import { appendLog, deniedStrom, prependPath, type AgentLimit } from "../runners/runner.ts";
import { DESCEND_OPEN_MAX, descendants, descendOpen, descendProposals } from "../core/descend.ts";
import { frontier, type FrontierItem } from "../core/frontier.ts";
import { treeEdges, type Edge, type Island } from "../core/edge.ts";
import { label, parentsOf, resolvePerson } from "../core/people.ts";
import { storyProposals } from "../core/stories.ts";
import { OFF_MAP_HOW, offMapLine, placesOffMap } from "../core/places.ts";
import { create, csvOpt, normId, requireRecord, update } from "../core/records.ts";
import { againSaid, finishTask, nextAgain, nextAwake, offTreeLine, taskQueue, waitingLines, wakesBy } from "./tasks.ts";
import { heldSaves, takenLines, takeWaiting, type TakenFolder } from "./media.ts";
import { clockUp } from "../core/net.ts";
import { retryAt } from "../core/putoff.ts";
import { endedOutside, endedSessions, idleParkReason, idleSessions, MAX_IDLE_SESSIONS, sessionWrites, stillUnsaved } from "../core/idlesessions.ts";
import { afterIdle } from "../core/saveagain.ts";
import { afterSilence, knownSilent, settlePutOff, silentArchive, silentInRow, underQuestion } from "../core/putaside.ts";
import { fullWebSites, webFullInputs, webFullOfTask, type WebFull } from "../core/webfull.ts";
import { resolveResearch } from "./research.ts";
import { AFTER_SESSION_MS, gedFile, unreadableLines, writeGedcoms, writeTreeGed } from "./output.ts";
import { head as gitHead } from "../core/git.ts";
import { AfterRun, appGedOwed, oweAppGed } from "./afterrun.ts";
import { auditLine, auditOf, audited, WAIT_CHECKLIST } from "../core/taskaudit.ts";
import { checkSessions } from "../core/audit.ts";
import { syncAgentFiles } from "../agents/files.ts";
import { claudeAgentsFile } from "../agents/scanreader.ts";
import { setTreeSetting } from "./setup.ts";
import { runDefault } from "../core/runchoice.ts";
import { RUNNERS } from "../runners/index.ts";
import { PROFILES } from "../agents/profiles.ts";
import { AGENTS, detectAgent, isAgent, which, withoutAgentMarks } from "../core/which.ts";
import { browserNext, SESSION_BROWSER_ENV, sessionWithoutBrowser } from "../core/browsernext.ts";
import { requireAgentCli } from "../core/agentcli.ts";
import { askGate, checkGateSpec, DEFAULT_WAIT_MS, ensureGatesDir, gateLogLine, gateRecord, loadGate, recordGate, type Gate, type GateAnswer, type GateRecord } from "../core/gate.ts";
import { limitReserve, limitResume } from "../core/planlimit.ts";
import { gateTurn, limitMark, markLimit } from "../core/machine.ts";
import { keepAwake } from "../core/awake.ts";
import { askFinish, clockLine, deadlineOf, earlyClose, finishAsked, finishByLimit, finishOf, WRAP_UP_MS } from "../core/clock.ts";
import { owedLine, owedReadings } from "../core/secondowed.ts";
import { openUnclear } from "./readings.ts";
import { OWN_GROUP } from "../runners/runner.ts";
import { stromLauncher, unpinShim, writeShim } from "../core/self.ts";
import { phrase } from "../core/phrases.ts";
import { askQuietUntil, permissionQuestions, permissionWait, wakeSettled } from "../core/archivewait.ts";
import { followSigned } from "../core/signedwait.ts";
import { markPaused, runAlive, runsAtWork } from "../core/workers.ts";
import { activeFetches, type ActiveFetch } from "../core/fetching.ts";
import { askRunStop, recordEnded, recordRunEnd, RUN_ID, runEndOf, runStateWriter, runStopAsked, type RunStop } from "../core/runstate.ts";
import { enterRun, lineRunFilter, runsWithoutLines } from "../core/linerun.ts";
import { DEFAULT_RUN_PARALLEL } from "../core/config.ts";
import { firstReader, heldSaid, keepSecond, planSecond, readerChoice, SECOND_MODES, SECOND_VERIFY, secondHeld, secondReader, secondState, type SecondReader } from "../core/secondreader.ts";
import type { Env } from "../core/paths.ts";
import { assertIntact, snapshot, verifyFast } from "../core/integrity.ts";
import { guard } from "../core/guard.ts";
import { hasErrors } from "../core/check.ts";
import { autoTidy, sumUp } from "../core/tidy.ts";
import { sessionSaid } from "../core/theirs.ts";
import { Tree, VERSION } from "../core/tree.ts";
import { Stretch } from "../core/timing.ts";
import { agentBrowser, sessionBrowser, treeBrowserConnectors } from "../core/connector.ts";
import { browserNote } from "./connectors.ts";
import { reviewProposals } from "../core/review.ts";
import { refuseInArchive, settleWaiting } from "../core/state.ts";
import { resumeStoppedSaves } from "../core/retry.ts";
import { settleConsentSaves } from "../core/signedsave.ts";
import { isArchive } from "../core/mode.ts";
import { afterDeathProposals, releaseAfterDeath, settleAfterDeath } from "../core/afterdeath.ts";
import { usageOpt, webOpt } from "../core/metrics.ts";
import { calibrationKey, viewModel } from "../core/viewsizes.ts";
import { claudeLoggedIn, claudeLoginCommand } from "../core/claudedir.ts";
import { closeCoverage, coverageLine } from "../core/coverage.ts";
import { fromDevice } from "../core/deviceagent.ts";
import { idOrder } from "../core/idorder.ts";
import { assertNotHanded } from "../core/handover.ts";
import { handedName, isSmall, refuseInSmall } from "../core/smalltree.ts";
import { sessionFindingLines, sessionFindings } from "../core/sessioncheck.ts";
import { appendInto, writeInto } from "../core/inside.ts";

function written(tree: Tree): string {
  return lines(...tree.written.map((o) => o.summary));
}

/**
 * The browser's sites for the brief of a session that has it (Claude in Chrome: Claude Code only) — a run's session
 * when its task may need it (sessionBrowser, as strom run starts it), a conversation's when the tree allows it; else
 * nothing, and the brief says nothing of a browser.
 */
export function briefBrowser(tree: Tree, shared: string | undefined, session: Session | undefined, task: Task | undefined): string[] | undefined {
  if ((session?.runner ?? session?.agent) !== "claude") return undefined;
  // the brief asked for in a session started without it: its archive's way may have become the browser since
  if (sessionWithoutBrowser(tree.env)) return undefined;
  const web = agentBrowser(tree, shared);
  if (!web.on || (session?.runner && task && !sessionBrowser(tree, shared, task).on)) return undefined;
  return web.hosts;
}

function researchOf(tree: Tree, ref: unknown): Research | undefined {
  if (typeof ref === "string") return resolveResearch(tree, ref);
  const active = tree.list<Research>("research").filter((r) => r.state === "active");
  return active.length === 1 ? active[0] : undefined;
}

/** The places of facts not on the map yet, when a session ends: the few with most facts, to complete while they are fresh. */
function offMap(tree: Tree): string | undefined {
  const off = placesOffMap(tree);
  if (!off.length) return undefined;
  return lines(`· for the map — places of facts without coordinates (${off.length}):`, ...off.slice(0, 3).map((m) => `    ${offMapLine(m)}`), `    ${OFF_MAP_HOW} · all: strom place list --off-map`);
}

type Proposal = Omit<Task, "id" | "type" | "created" | "updated" | "notes" | "state">;

/**
 * The tasks strom would propose for a research now: its frontier, the review of a person, the stories due (unless the
 * user said no), a person of it named alive after their death (never in an archive).
 */
export function researchProposals(tree: Tree, research: Research): { proposal: Proposal; kind: string }[] {
  const out: { proposal: Proposal; kind: string }[] = [];
  // the small research of a task handed over raises no work of its own (core/smalltree.ts)
  if (isSmall(tree)) return out;
  if (!isArchive(tree)) for (const proposal of afterDeathProposals(tree, research)) out.push({ proposal, kind: "after-death" });
  for (const item of frontier(tree, research)) if (item.proposal) out.push({ proposal: { ...item.proposal, origin: "frontier" }, kind: "frontier" });
  for (const proposal of descendProposals(tree, research)) out.push({ proposal, kind: "frontier" });
  for (const proposal of reviewProposals(tree, research)) out.push({ proposal, kind: "review" });
  if (new Settings(tree.env, {}).stories(tree.config).on) for (const proposal of storyProposals(tree, research)) out.push({ proposal: { ...proposal, origin: proposal.origin ?? "frontier" }, kind: "story" });
  return out;
}

const NOTHING_BELOW = "nothing to look for by itself — every descendant in scope has a marriage, children and a death recorded or sought, may be alive, or no year and place is known";

/** Why `strom frontier --apply` made no task: of a line of descendants its tasks open at once and what waits for them. */
function nothingAdded(tree: Tree, r: Research): { text: string; data?: { open: number; waiting: number } } {
  if (r.state !== "active") return { text: `nothing added — ${r.id} is ${r.state} → strom research resume ${r.id}` };
  if (r.direction !== "descendants") return { text: "nothing to add — every frontier person has a task" };
  const items = descendants(tree, r);
  const open = descendOpen(tree, r);
  const waiting = items.filter((i) => i.proposal).length;
  const data = { open, waiting };
  const list = `strom frontier --research ${r.id}`;
  if (waiting) return { text: `nothing added — ${open} searches of this line are open, at most ${DESCEND_OPEN_MAX} at once; ${waiting} more wait until some are finished → ${list}`, data };
  if (items.length) return { text: `nothing to add — every search of this line has a task or was made already → ${list}`, data };
  return { text: NOTHING_BELOW, data };
}

/** Create the tasks strom proposes for a research; returns their IDs. */
export function applyFrontier(tree: Tree, research: Research, opts: { verify?: boolean } = {}): string[] {
  // a direction paused or ended proposes nothing (resumed: what it would, at once)
  if (research.state !== "active" || isSmall(tree)) return [];
  // what the person marked no error since, or a date corrected: its task waiting is done first
  settleAfterDeath(tree);
  // …and what an older strom raised in a line for people outside it goes off that line
  releaseAfterDeath(tree);
  const ids = researchProposals(tree, research).map(({ proposal, kind }) => create<Task>(tree, "task", { ...proposal, state: "open" }, (id) => `+${id} task "${truncate(proposal.what, 60)}" (${kind})`).id);
  // the facts with their original cited, not yet verified against it: queued after the lines' work (core/verify.ts)
  if (opts.verify !== false) queueVerify(tree);
  return ids;
}

/**
 * What an agent is told of a task of history started by its ID while the queue holds it back: the experiment off, or
 * the region another tree builds now. Undefined when it may be worked on (or is no task of history).
 */
function historyLine(tree: Tree, t: Task, shared: string | undefined, settings: Settings): string | undefined {
  const why = historyHeld(tree, shared, settings)(t);
  if (why === "off") return `⚠ ${t.id} is a task of the history of the places, which is off for this research: strom history add refuses — close the session (strom session close --continue …)`;
  if (why === "skipped") return `⚠ the person asked for no history of ${regionOfTask(t)} in this research (strom history skip): close the session (strom session close --continue …) and take another task`;
  if (why === "nobody") return `⚠ nobody of this tree lived in ${regionOfTask(t)} in its years (the facts at its places lie in other years): nothing to look for — close the session (strom session close --continue …) and take another task`;
  if (why === "held") return `⚠ another research on this computer builds the catalog of ${regionOfTask(t)} now: its events come from there — close the session (strom session close --continue …) and take another task`;
  return undefined;
}

/**
 * What an agent is told of a census task started by its ID while census records are off (spec 106): held, the
 * person's switch. Undefined when it may be worked on (or is no census task).
 */
function censusLine(tree: Tree, t: Task, settings: Settings): string | undefined {
  if (!censusHeld(t, settings.census(tree.config))) return undefined;
  return `⚠ ${t.id} is a census task and census records are off for this research (the person's switch): it waits held — close the session (strom session close --continue …) and take another task`;
}

/**
 * What an agent is told of a house's task raised by itself started by its ID while the history of the houses is off
 * (spec 030 part 2): held, the person's switch. Undefined when it may be worked on (or is no such task).
 */
function houseLine(tree: Tree, t: Task, settings: Settings): string | undefined {
  if (!houseHidden(tree, settings.houses(tree.config))(t)) return undefined;
  return `⚠ ${t.id} is a task of the houses and the history of the houses is off for this research (the person's switch): it waits held — close the session (strom session close --continue …) and take another task`;
}

/**
 * The session's summary with the one sentence of a census proposal made in it (spec 106: strom census propose), in the
 * research language — said where the person reads the session's result, unless the summary names the proposal already.
 */
function censusSummary(tree: Tree, s: Session, summary: string): string {
  const p = censusProposal(tree);
  if (!summary.trim() || !p || p.created < s.started || summary.includes(p.id)) return summary;
  return `${summary.trim()} ${phrase(tree.lang, "census.propose.session", { task: p.id })}`;
}

/**
 * What the agent is told at the close when its session's task is a census task and census records are off now
 * (switched off while it worked, spec 106 M3): back in the queue, held until the person switches them on again.
 */
function censusCloseLine(tree: Tree, s: Session, settings: Settings): string | undefined {
  const t = s.task ? tree.get<Task>(s.task) : undefined;
  if (!t || !forCensus(t) || settings.census(tree.config) || !censusHeld(t, false)) return undefined;
  return `${t.id} is a census task and census records are off for this research now (the person's switch): it waits held, out of the queue, until they switch them on again — never propose them a second time`;
}

/** Commit behind the same gate as every write. */
/**
 * Images the person saved by hand into the folders of waiting tasks, taken (commands/media.ts takeWaiting): at a
 * session's start and each turn of strom run, where no bridge took them as they came. So is a file the agent's browser
 * saved only after its task was put aside over it (`downloads`), never one of a task still at its save. Never stops the
 * work: a folder strom cannot read is left for the next look.
 */
function takeSaved(tree: Tree, shared: string | undefined, downloads: string): TakenFolder[] {
  if (!shared || tree.dryRun) return [];
  try {
    return takeWaiting(tree, shared, { late: downloads }).filter((t) => t.added.length || t.problem || t.aside?.length || t.back?.length || t.later !== undefined || t.sheets?.length || t.zips?.length);
  } catch {
    return [];
  }
}

export function commitNow(tree: Tree, message: string): boolean {
  const snap = snapshot(tree);
  if (hasErrors([...verifyFast(tree, snap).findings, ...guard(tree, snap)])) return false;
  tree.withTreeLock(() => tree.commit(message));
  tree.settle();
  return true;
}

// ── sessions ───────────────────────────────────────────────────────────────

register(
  {
    path: ["session", "start"],
    summary: "Start a working session on the next task (or a given one) and print its brief",
    group: "research",
    tree: true,
    writes: true,
    description:
      "The session holds its task: every strom command of it is its sign of life (run one at least once every 20\n" +
      "minutes); with none for task.hold (default 30 min, 5 min–24 h, this computer's) another session may take it over\n" +
      "— a write of a session taken over is refused with exit 3 (session.taken): stop writing to it and start again.\n" +
      "The next task is one nobody else holds; a task given by its ID that another session holds is refused (task.held,\n" +
      "who holds it, since when, its last sign, free by when at the latest) — take another: strom task next.\n" +
      "A task whose every book lies on an archive that restricts automated access, which another session (of this or\n" +
      "another research sharing the folder) uses now, is left for now (said, archiveHeld in --json) and other work\n" +
      "taken; given by its ID it is refused (archive.held). The archive's hold lapses with its session, or after\n" +
      "archive.hold (default 30 min) with no request to it. An older strom beside this one holds nothing; its\n" +
      "sessions are told by its writes.",
    args: [{ name: "task", description: "task ID (default: strom task next)" }],
    options: [
      { name: "research", type: "string", value: "<G…>", description: "take the next task of this research" },
      { name: "budget", type: "string", value: "<tokens>", description: `brief size (default ${DEFAULT_BUDGET})` },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      refuseInArchive(tree, "strom session start", detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value);
      // an agent at work: what was put aside while the research waited for it back in the queue first
      settleWaiting(tree, true);
      // a task whose images the agent's browser was saving when its session ended: back in the queue, saved anew (1130)
      resumeStopped(ctx, tree);
      // a task that waited for a decision about an archive's images no question asks any more: back in the queue
      wakeSettled(tree, ctx.settings.shared()?.value);
      // …and what waits for the person only because it did not go just then (no browser, an archive that did not answer)
      settlePutOff(tree);
      // …and what the person let the agent do at an archive by hand, or lets no more, since (core/signedwait.ts)
      followSigned(tree, ctx.settings.shared()?.value);
      // a task an older strom raised in a line for a person outside it: off the line before its next task is taken
      releaseAfterDeath(tree);
      const research = researchOf(tree, opts.research);
      // images the person saved for waiting tasks while no bridge ran: taken first, a task they complete back in the queue
      const taken = takeSaved(tree, ctx.settings.shared()?.value, ctx.settings.downloads());
      // The next task nobody else is working on (other agents may be at work in this tree): the sessions whose holder
      // gave no sign of life for task.hold taken over first (core/session.ts claimTask).
      const asked = args[0] ? requireRecord<Task>(tree, args[0], "task") : undefined;
      assertNotHanded(asked);
      if (asked && !["open", "doing", "parked"].includes(asked.state)) throw new UsageError(`${asked.id} is ${asked.state}`);
      const next = (busy: Set<string>) => taskQueue(tree, { ...(research ? { research: research.id } : {}), strategy: ctx.settings.strategy(tree.config) }).find((t) => !busy.has(t.id));
      const claimed = claimTask(tree, { ...(asked ? { task: asked } : {}), next, ...(research ? { research: research.id } : {}) })!;
      const s = claimed.session;
      const task = claimed.task;
      reviveLive(tree.root, ctx.env, { work: true });
      revivePhone(ctx.env);
      const shared = ctx.settings.shared()?.value;
      const brief = buildBrief(tree, { ...(task ? { task } : {}), session: s, budget: ctx.settings.number("brief.budget", tree.config, DEFAULT_BUDGET), shared, browser: briefBrowser(tree, shared, s, task) });
      // a task the queue holds back, started by its ID: the agent hears why before it begins
      // (the task as it was asked for, read before the claim: claimed, it is "doing" and the queue's tests leave it out)
      const off = asked ? offTreeLine(tree, asked, true) : undefined;
      const held = asked ? (historyLine(tree, asked, shared, ctx.settings) ?? censusLine(tree, asked, ctx.settings) ?? houseLine(tree, asked, ctx.settings)) : undefined;
      const over = claimed.tookOver.map((t) => tookOverLine(t));
      // tasks whose archive (restricted) another session uses now: left for now, said with who and until when (K2.5)
      const archives = archiveHeldLines(claimed.archiveHeld, task?.id);
      return { text: lines(written(tree), ...over, olderBesideLine(tree.root), ...archives, ...takenLines(taken), off, held, "", brief.text), data: { session: s, brief: brief.text, sections: brief.sections, ...(off ? { offTree: true } : {}), ...(taken.length ? { taken } : {}), ...(claimed.tookOver.length ? { tookOver: claimed.tookOver } : {}), ...(claimed.archiveHeld.length ? { archiveHeld: claimed.archiveHeld.map((k) => ({ task: k.task, site: k.site, who: k.who, until: new Date(k.until).toISOString() })) } : {}) } };
    },
  },
  {
    path: ["session", "note"],
    summary: "A note in the session diary (what you are doing, what you noticed)",
    group: "research",
    tree: true,
    writes: true,
    args: [{ name: "text", description: "the note", required: true }],
    options: [{ name: "session", type: "string", value: "<N…>", description: "the session (when you hold one in each of several researches)" }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const which = whichSession(tree, ctx.env, ctx.refs);
      if (which) throw new UsageError(`you hold ${which.length} sessions: ${which.map((x) => `${x.id}${x.task ? ` on ${x.task}` : ""}${x.research ? ` (${x.research})` : ""}`).join(", ")}`, { hint: `name yours: strom session note "…" --session ${which[0]!.id}` });
      const s = currentSession(tree, ctx.env, ctx.refs);
      if (!s) throw new UsageError("no open session", { hint: "strom session start" });
      sessionNote(tree, s, args[0]!);
      return { text: written(tree) };
    },
  },
  {
    path: ["session", "finish"],
    summary: "Ask a session at work to finish now: its agent writes down what it found and closes it",
    group: "research",
    tree: true,
    description:
      "For the user: a session of strom run (or a conversation) is told, from the next strom command its agent runs, to\n" +
      "start nothing new, record what it has and close the session (the task back to the queue when unfinished).\n" +
      "Nothing is stopped by force; the run it belongs to stops after it (as at the first Ctrl-C in its terminal).",
    args: [{ name: "session", description: "session ID (default: the one open session)" }],
    examples: ["strom session finish", "strom session finish N0001"],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      const open = openSessions(tree);
      const s = args[0] ? requireRecord<Session>(tree, args[0], "session") : open.length === 1 ? open[0] : undefined;
      if (!s && !open.length) throw new UsageError(ui(lang, "ui.session.finish.none"), { hint: "strom session list" });
      if (!s) throw new UsageError(ui(lang, "ui.session.finish.which", { sessions: open.map((x) => x.id).join(", ") }), { hint: `strom session finish ${open[0]!.id}` });
      if (s.state !== "open") throw new UsageError(ui(lang, "ui.session.finish.closed", { session: s.id }), { hint: "strom session list" });
      askFinish(tree.root, s.id, ctx.env.STROM_WORKER ?? "user");
      return { text: ui(lang, "ui.session.finish.done", { session: s.id, task: s.task ?? "–" }), data: { session: s.id, task: s.task ?? null, asked: true } };
    },
  },
  {
    path: ["session", "close"],
    summary: "Finish the session: summary, next step; exports the GEDCOM and fills the task queue",
    group: "research",
    tree: true,
    writes: true,
    description:
      "The task must be done, parked or waiting — or --continue returns it to the queue for the next session.\n" +
      "--done \"<result>\" closes the session's task with its result first (strom task done in the same call); its result\n" +
      "is the summary unless --summary says more; a task that waits for the user stays waiting (its result: strom task done,\n" +
      "once its aim is met). --also-done T…: another open task this session's work fulfilled as well\n" +
      "(the same baptism, the same parents) — closed with the result too, so it is not done again.",
    args: [{ name: "session", description: "session ID (default: the open one)" }],
    options: [
      { name: "done", type: "string", value: "<result>", description: "the session's task is done: its result (a complete negative search is a result)" },
      { name: "produced", type: "string", multiple: true, value: "<ID>", description: "with --done: records created (sources, events, searches…)" },
      { name: "also-done", type: "string", multiple: true, value: "<T…>", description: "another open task this session fulfilled as well: closed with the result (repeatable)" },
      { name: "summary", type: "string", value: "<text>", description: "what was proven, what was searched in vain (with --done: its result when not given)", max: 2000 },
      { name: "next", type: "string", value: "<text>", description: "the next cheapest step", max: 1000 },
      { name: "continue", type: "boolean", description: "the task is not finished: back to the queue with --next as handover" },
      { name: "interrupted", type: "boolean", description: "close a session whose agent died (no summary needed)" },
    ],
    examples: [
      'strom session close --summary "baptism of Jan found, parents Josef and Marie" --next "marriage of Josef ~1898, B0002"',
      'strom session close --done "baptism found: parents Josef and Marie" --next "marriage of Josef ~1898, B0002"',
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const which = args[0] ? undefined : whichSession(tree, ctx.env, ctx.refs);
      if (which) throw new UsageError(`you hold ${which.length} sessions: ${which.map((x) => `${x.id}${x.task ? ` on ${x.task}` : ""}${x.research ? ` (${x.research})` : ""}`).join(", ")}`, { hint: `close yours by its ID: strom session close ${which[0]!.id} --summary "…" --next "…"` });
      const s = args[0] ? requireRecord<Session>(tree, args[0], "session") : currentSession(tree, ctx.env, ctx.refs);
      if (!s || s.state !== "open") throw new UsageError("no open session", { hint: "strom session list" });
      // the task and the session closed in one call (K13: the two commands came one after the other in most sessions)
      const done = typeof opts.done === "string" && opts.done.trim() ? opts.done.trim() : undefined;
      if (opts.done !== undefined && !done) throw new UsageError("--done needs the task's result", { hint: 'e.g. --done "baptism found: parents Josef and Marie" — or not found, where it was searched completely' });
      if (done && (opts.continue || opts.interrupted)) throw new UsageError("--done closes the task: not with --continue or --interrupted");
      if (!done && csvOpt(opts.produced).length) throw new UsageError("--produced goes with --done", { hint: `strom task done ${s.task ?? "T…"} --result "…" --produced S…` });
      // what the user reads of the session (the menu, the Strom app, the run's output): never addressed to them (N0292,
      // N0295) — only what clearly addresses them; nothing written before
      for (const [flag, text] of [["--done", done], ["--summary", opts.summary], ["--next", opts.next]] as const) {
        const word = typeof text === "string" ? addressesPerson(text, tree.lang, { clear: true }) : undefined;
        if (word)
          throw new UsageError(
            `${flag} speaks to the user ("${word}"): they read it in strom's menu, the Strom app and the run's output, where nothing addresses them — say what was found and what waits, impersonal, in the research language`,
            { hint: `e.g. ${flag} "baptism found: parents Josef and Marie; the reply of the registry office waits" — a step only the user can take: strom task wait T… --on "…"`, code: "session.addresses", params: { flag, word } },
          );
      }
      // other tasks the session's work fulfilled as well (N0185: a task offered again after another session did it)
      const also = csvOpt(opts["also-done"]).map((x) => normId(x, "task"));
      const alsoResult = done ?? String(opts.summary ?? "").trim();
      if (also.length) {
        if (opts.interrupted) throw new UsageError("--also-done goes with --done or --summary, not --interrupted");
        if (!alsoResult) throw new UsageError("--also-done needs the result", { hint: `strom session close --done "…" --next "…" --also-done ${also[0]}` });
        const held = othersAtWork(tree).tasks;
        for (const id of also) {
          if (id === s.task) throw new UsageError(`${id} is this session's own task`, { hint: '--done "<result>" closes it' });
          const t = requireRecord<Task>(tree, id, "task");
          if (held.has(id)) throw new UsageError(`${id} is being worked on in another session`, { hint: "only tasks nobody holds: strom task list" });
          if (t.state === "done" || t.state === "dropped") throw new UsageError(`${id} is ${t.state} already`, { hint: "leave it out of --also-done" });
          // what only the person ends is not ended by the way (spec 211 U4)
          if (waitsForPerson(tree, t))
            throw new UsageError(agentSaveWait(tree, t) ? `${id} waits for its images, tried again through the browser by themselves — a session's close does not end it` : `${id} waits for the user (${truncate(t.waitingOn ?? "", 120)}) — a session's close does not end it`, {
              hint: `leave it out of --also-done; its aim met without what it waits for: strom task done ${id} --result "<what met it>"`,
              code: "session.waiting",
            });
        }
      }
      // A session of strom run closing early — its task back to the queue, or done over places its readers found unclear
      // — with most of its time left and nothing said of the time being short: said once, closed on the second call or
      // with --reason (N0281, N0283: closed after 16 and 18 minutes of 60, the time only guessed).
      const unverified = done ? openUnclear(tree, tree.list<RecordSet>("recordset").map((b) => b.id), undefined, Date.parse(s.started)) : [];
      const early = opts.continue || unverified.length ? earlyClose(ctx.env, tree.root, s.id) : undefined;
      const said = path.join(tree.root, ".strom", "clock", `${s.id}.close`);
      if (early && !(typeof opts.reason === "string" && opts.reason.trim()) && !fs.existsSync(said)) {
        fs.mkdirSync(path.dirname(said), { recursive: true });
        writeInto(said, new Date().toISOString() + "\n");
        // the task done over a place still open: said by what is open — the time is no reason here (N0287)
        if (unverified.length) {
          const first = unverified[0]!;
          throw new UsageError(
            `not closed — the result passes over ${unverified.length === 1 ? "a place" : "places"} readers found unclear and nobody has looked at closer since: ${unverified.slice(0, 5).map((u) => `${u.recordset}:${u.image} ("${u.said}")`).join(", ")}`,
            {
              hint: lines(
                `look at it: ${first.look} (or --crop x,y,w,h on the entry), then close again`,
                `the result does not rest on that place: the same command again closes it, or --reason "what decides it without that place"`,
              ),
              code: "session.early-close",
            },
          );
        }
        throw new UsageError(`not closed — ${early}`, {
          hint: `the context full or another reason to stop: the same command again closes it (or with --reason "…")`,
          code: "session.early-close",
        });
      }
      // facts of this session whose images the second reader is to read and has not (strom agents second): said once,
      // closed on the second call or with --reason — never when it cannot read now, nor with the time running out
      if (done && !clockLine(ctx.env) && !finishOf(tree.root, s.id) && !(typeof opts.reason === "string" && opts.reason.trim())) {
        const asked = path.join(tree.root, ".strom", "clock", `${s.id}.second`);
        const state = fs.existsSync(asked) ? undefined : owedReadings(tree, { settings: ctx.settings, env: ctx.env, shared: ctx.settings.shared()?.value, session: s.id });
        if (state?.owed.length && !state.held) {
          fs.mkdirSync(path.dirname(asked), { recursive: true });
          writeInto(asked, new Date().toISOString() + "\n");
          throw new UsageError(`not closed — ${counted(state.owed.length, "image")} this session wrote facts from ${state.owed.length === 1 ? "waits" : "wait"} for the second reader`, {
            hint: lines(...state.owed.slice(0, 5).map(owedLine), state.owed.length > 5 ? `… ${state.owed.length - 5} more: strom brief` : undefined, `compare, then close again — or the same command again closes it as it is (--reason "…")`),
            code: "session.second-owed",
          });
        }
      }
      let finished: { task: Task; said: string[] } | undefined;
      // its task waits for the person, or for images the browser held back, or lies put aside over what did not go just
      // now (core/putaside.ts): it stays so, --done says what the session did (spec 211 U4)
      let stays: Task | undefined;
      if (done) {
        if (!s.task) throw new UsageError(`${s.id} has no task to close`, { hint: 'strom session close --summary "…" --next "…"' });
        // checked before anything is written: a close that needs more fails whole
        if (!String(opts.next ?? "").trim()) throw new UsageError("closing needs --next", { hint: 'e.g. --next "marriage of Josef ~1898 in B0002"' });
        const t = requireRecord<Task>(tree, s.task, "task");
        if (waitsForPerson(tree, t) || (t.state === "parked" && t.putOff)) stays = t;
        else if (t.state !== "done") finished = finishTask(tree, t.id, done, csvOpt(opts.produced));
      }
      const alsoDone = also.map((id) => finishTask(tree, id, `fulfilled in ${s.id}${s.task ? ` (${s.task})` : ""}: ${alsoResult}`, csvOpt(opts.produced)));
      // a municipality's skeleton done: its record keeps the day, no task of it raised again (spec 030 part 2)
      // a house's look after its research where its look check found more (spec 145 T1)
      const looks = [finished?.task, ...alsoDone.map((x) => x.task)].flatMap((t) => (t ? (houseTaskDone(tree, t, ctx.settings) ?? []) : []));
      const closed = closeSession(tree, s, {
        summary: censusSummary(tree, s, String(opts.summary ?? (done ? (finished?.task.result ?? done) : ""))),
        next: String(opts.next ?? ""),
        continueTask: Boolean(opts.continue),
        interrupted: Boolean(opts.interrupted),
      });
      // the waits it touched not written as strom needs them: said to the agent, never in the way of the close (K1.2)
      const audits = touchedWaits(tree, s, also, ctx.settings.shared()?.value);
      // what its facts say against each other or against the tree: said to the agent, never in the way of the close
      const unfit = opts.interrupted ? [] : sessionFindings(tree, s);
      // the years its task's people's estimated dates ask for, not all searched (spec 131): said once a session and book
      const coverage = opts.interrupted ? [] : closeCoverage(tree, s.task, s.id, ctx.settings.ageMargin(tree.config));
      const research = s.research ? tree.get<Research>(s.research) : undefined;
      // a session of strom run whose run is at work: the run exports once the agent ends (with what it adds) — not
      // twice; so it fills the queue from the research's frontier after the session, raises the tasks of history, of
      // the houses and of the places before the next one and keeps the order — none of it here, under the tree's
      // lock, where it kept the Strom app's writes waiting (1216: a frame drawn while the agent closed, 31 s)
      const byRun = !!s.runner && runAlive(tree.root, s);
      const newTasks = research && !byRun ? applyFrontier(tree, research) : [];
      // what was written, said before the tasks of history are raised: those are strom run's, never the conversation's
      const wrote = written(tree);
      if (!byRun) {
        raiseHistoryTasks(tree, ctx.settings.shared()?.value, ctx.settings);
        raiseHouseTasks(tree, ctx.settings);
        keepPlacesTask(tree);
      }
      const geds = tree.dryRun || byRun ? [] : writeGedcoms(ctx, tree);
      const ged = geds[0];
      // what strom keeps beside the research, in order (a tree tidied once): after the commit, the tree let go
      if (!byRun) ctx.afterLock.push(() => autoTidy(tree));
      return {
        text: lines(
          wrote,
          ...(finished?.said ?? []),
          // what became of images the browser did not save (core/saveagain.ts): later, now, or the person's
          ...saveAgainLines(s.task ? tree.get<Task>(s.task) : undefined, !!stays),
          stays && tree.get<Task>(stays.id)?.state === "waiting" ? `${stays.id} is not done: it waits for the user (${truncate(tree.get<Task>(stays.id)!.waitingOn ?? "", 120)}) and stays so — the session is closed, its --done is the session's summary; the task's aim met without what it waits for: strom task done ${stays.id} --result "<what met it>"` : undefined,
          ...alsoDone.flatMap((a) => a.said),
          ...sessionFindingLines(unfit),
          ...coverage.map(coverageLine),
          ...looks.map((id) => `${id}: the look of the house follows its research (its look check)`),
          // its task waits: what brings it back, as strom does it (never a promise strom does not keep)
          ((t) => (t ? wakesBy(tree, ctx.settings.shared()?.value, t, (p) => ctx.display(p)) : undefined))(s.task ? tree.get<Task>(s.task) : undefined),
          ...audits.map((a) => a.line),
          censusCloseLine(tree, s, ctx.settings),
          audits.length ? `check of each wait: ${WAIT_CHECKLIST}` : undefined,
          ged ? `GEDCOM ${geds.map((g) => ctx.display(g.file)).join(" · ")}: ${ged.stats.persons} persons, ${ged.stats.families} families` : byRun ? "GEDCOM: exported by strom run when the session ends" : undefined,
          unreadableLines(geds.flatMap((g) => g.images?.unreadable ?? [])),
          newTasks.length ? `${counted(newTasks.length, "new task")} from the research frontier` : undefined,
          // nothing a session of strom run does: the places have their own task (their list: strom place list --off-map)
          isSmall(tree) || byRun ? undefined : offMap(tree),
          // its result leaves this computer by the person alone
          isSmall(tree) && !tree.dryRun ? `the result of ${handedName(tree.config.handover!)} goes back once the user writes it (strom task return, theirs): say so, with what came of it` : undefined,
          // In a conversation, the next task is best begun in a fresh context: all of this one is in strom.
          !s.runner && ctx.env.STROM_NONINTERACTIVE !== "1" ? freshContext(ctx, tree, s) : undefined,
        ),
        data: { session: closed, ...(finished ? { task: finished.task } : {}), ...(stays ? { waiting: tree.get<Task>(stays.id) } : {}), ...(alsoDone.length ? { alsoDone: alsoDone.map((a) => a.task) } : {}), ...(unfit.length ? { findings: unfit } : {}), ...(audits.length ? { audit: audits.map((a) => ({ task: a.task, kinds: a.kinds })) } : {}), ...(coverage.length ? { coverage } : {}), newTasks, ged: ged?.file, geds: geds.map((g) => g.file) },
      };
    },
  },
  {
    path: ["session", "list"],
    summary: "Sessions so far: task, outcome, summary, cost",
    group: "research",
    tree: true, quotes: true,
    run(ctx) {
      const all = ctx.tree().list<Session>("session").slice().reverse();
      const cost = (s: Session) => costText(s.metrics);
      return {
        text: all.length ? table(all.map((s) => [s.id, s.state, s.task ?? "", s.started.slice(0, 16).replace("T", " "), cost(s), truncate([s.summary ? "" : sessionSaid(s), s.summary].filter(Boolean).join(" "), 70)])) : "no sessions yet → strom session start",
        data: { sessions: all.map(withTotal) },
      };
    },
  },
  {
    path: ["session", "show"],
    aliases: [["session", "status"]],
    summary: "One session: task, summary, handover, metrics, diary",
    group: "research",
    tree: true, quotes: true,
    args: [{ name: "session", description: "session ID (default: the open one or the last)", required: false }],
    run(ctx, { args }) {
      const tree = ctx.tree();
      const s = args[0] ? requireRecord<Session>(tree, args[0], "session") : (currentSession(tree, ctx.env, ctx.refs) ?? tree.list<Session>("session").at(-1));
      if (!s) throw new UsageError("no sessions yet");
      const m = s.metrics ?? {};
      return {
        text: lines(
          `${s.id} ${s.state}${s.from ? ` · ${sessionSaid(s, isAgent(ctx.env) ? "en" : ctx.uiLang())}` : s.task ? ` · task ${s.task}` : ""}${s.runner ? ` · ${s.runner}` : ""}${s.agent && s.agent !== s.runner ? ` · ${s.agent}` : ""}${s.model ? ` · ${s.model}` : ""} · ${s.started.slice(0, 16).replace("T", " ")}${s.ended ? ` – ${s.ended.slice(11, 16)}` : ""}`,
          s.summary ? `summary  ${s.summary}` : undefined,
          s.next ? `next     ${s.next}` : undefined,
          Object.keys(m).length
            ? `metrics  ${[
                m.turns && `${m.turns} turns`,
                m.inputTokens && `${m.inputTokens} in`,
                m.outputTokens && `${m.outputTokens} out`,
                m.cacheReadTokens && `${m.cacheReadTokens} cache read`,
                costText(m),
                s.ended && `${Math.max(1, Math.round((Date.parse(s.ended) - Date.parse(s.started)) / 60000))} min`,
                m.denied && `${m.denied} refused by permissions`,
                m.refused && `${m.refused} refused by strom (its web limits for one server)`,
              ]
                .filter(Boolean)
                .join(" · ")}`
            : undefined,
          ...s.notes.map((n) => `  ${n.at.slice(11, 16)} ${n.text}`),
        ),
        data: { session: withTotal(s) },
      };
    },
  },
  {
    path: ["brief"],
    summary: "The brief for a task (what `session start` prints), with --stats for its size by section",
    group: "research",
    tree: true,
    args: [{ name: "task", description: "task ID (default: the open session's task, else the next task)" }],
    options: [
      { name: "stats", type: "boolean", description: "only the size of each section" },
      { name: "budget", type: "string", value: "<tokens>", description: `size limit (default ${DEFAULT_BUDGET})` },
    ],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const s = currentSession(tree, ctx.env, ctx.refs);
      const others = othersAtWork(tree).tasks;
      const task = args[0] ? requireRecord<Task>(tree, args[0], "task") : s?.task ? tree.get<Task>(s.task) : taskQueue(tree, { strategy: ctx.settings.strategy(tree.config) }).find((t) => !others.has(t.id));
      const shared = ctx.settings.shared()?.value;
      const b = buildBrief(tree, { ...(task ? { task } : {}), ...(s ? { session: s, deadline: deadlineOf(ctx.env) } : {}), budget: ctx.settings.number("brief.budget", tree.config, DEFAULT_BUDGET), shared, browser: briefBrowser(tree, shared, s, task) });
      if (opts.stats)
        return {
          text: lines(table(b.sections.map((x) => [x.name, `${x.tokens}`, x.cut ? "cut" : ""])), `total ~${b.total} tokens of ${b.budget}`),
          data: b,
        };
      return { text: b.text, data: b };
    },
  },
  {
    path: ["frontier"],
    summary: "The research frontier: who still lacks proven parents — of a line of descendants whose marriage, further children or death is not recorded — and the tasks that would find them",
    group: "tasks",
    tree: true,
    writes: true,
    options: [
      { name: "research", type: "string", value: "<G…>", description: "which research (default: the only active one)" },
      { name: "apply", type: "boolean", description: "create the proposed tasks" },
    ],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const r = researchOf(tree, opts.research);
      if (!r) throw new UsageError("which research?", { hint: "strom frontier --research G0001" });
      if (opts.apply) {
        refuseInSmall(tree, "strom frontier --apply");
        const ids = applyFrontier(tree, r);
        const none = ids.length ? undefined : nothingAdded(tree, r);
        const text = none?.text ?? written(tree);
        // the tasks of history too (the experiment): strom run's, not said here
        raiseHistoryTasks(tree, ctx.settings.shared()?.value, ctx.settings);
        raiseHouseTasks(tree, ctx.settings);
        keepPlacesTask(tree);
        return { text, data: { created: ids, ...none?.data } };
      }
      if (isSmall(tree))
        return { text: `no tasks are proposed here: the small research of a task handed over (${handedName(tree.config.handover!)}) — what is to be looked into as well: strom task add …`, data: { frontier: [], stories: [] } };
      // a line of descendants: what its people lack (core/descend.ts), of which --apply makes the nearest few at a time
      const down = r.direction === "descendants";
      const items: FrontierItem[] = down ? descendants(tree, r) : frontier(tree, r);
      const stories = ctx.settings.stories(tree.config).on ? storyProposals(tree, r) : [];
      const storyLine = stories.length ? `\nstories to write: ${stories.length} (${stories.map((p) => p.subject[0]).join(" ")}) → strom frontier --apply` : undefined;
      return {
        text: items.length
          ? lines(
              table(
                items.map((i) => [
                  i.person.id,
                  `G${i.generation}`,
                  truncate(i.reason, 30),
                  i.coveredBy
                    ? `task ${i.coveredBy}`
                    : i.proposal
                      ? `→ ${i.proposal.level}: ${truncate(i.proposal.what, 60)}`
                      : i.exhausted
                        ? `exhausted (${i.exhausted.join(" ")}) — ask the user how to go on`
                        : "needs a birth year or place first",
                ]),
              ),
              items.some((i) => i.proposal) ? `\ncreate the proposed tasks: strom frontier --apply${down ? ` (at most ${DESCEND_OPEN_MAX} open at once, one for a person)` : ""}` : undefined,
              storyLine,
            )
          : lines(
              down
                ? NOTHING_BELOW
                : "the frontier is empty — every ancestor in scope has proven parents (or the research has no limits reached)",
              storyLine,
            ),
        data: { frontier: items.map((i) => ({ person: i.person.id, generation: i.generation, reason: i.reason, coveredBy: i.coveredBy, proposal: i.proposal, exhausted: i.exhausted })), stories },
      };
    },
  },
  {
    path: ["edge"],
    summary: "Where the tree ends: above whom it does not go on, why (what the records say so far) and what comes next — what the Strom app shows on those cards",
    group: "tasks",
    tree: true, quotes: true,
    args: [{ name: "person", description: "whose edge in full: ID (P0001) or name (default: every edge the research reaches)", variadic: true }],
    options: [{ name: "all", type: "boolean", description: "also the edges no direction reaches: family outside the directions, people off the tree" }],
    examples: ["strom edge", "strom edge P0001", "strom edge --all --json"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const { edges, islands } = treeEdges(tree);
      const who = (id: string) => {
        const p = tree.get<Person>(id);
        return p ? label(p) : id;
      };
      if (args.length) {
        const people = args.map((a) => resolvePerson(tree, a));
        const out: string[] = [];
        for (const p of people) {
          const e = edges.get(p.id);
          const isle = islands.get(p.id);
          if (out.length) out.push("");
          if (!e) out.push(`${label(p)} — ${parentsOf(tree, p.id).length === 2 ? "the tree goes on above: a record proves the parents" : "nothing the research knows of the edge above yet (no direction reaches them, no work on it)"}`);
          else out.push(...edgeLines(tree, e, who));
          if (isle) out.push(islandLine(isle, who));
        }
        const data = people.map((p) => ({ person: p.id, edge: edges.get(p.id) ?? null, island: islands.get(p.id) ? { ...islands.get(p.id)!, people: islands.get(p.id)!.people.length } : null }));
        return { text: lines(...out), data: { edges: data } };
      }
      const reached = new Set(["in", "limit", "paused", "done"]);
      const shown = [...edges.values()].filter((e) => opts.all || reached.has(e.scope)).sort((a, b) => (a.generation ?? 99) - (b.generation ?? 99) || a.person.localeCompare(b.person));
      const count = (k: "end" | "next") => [...shown.reduce((m, e) => m.set(e[k], (m.get(e[k]) ?? 0) + 1), new Map<string, number>())].map(([v, n]) => `${v} ${n}`).join(", ");
      const hidden = edges.size - shown.length;
      return {
        text: shown.length
          ? lines(
              table(
                shown.map((e) => [
                  e.person,
                  e.generation !== undefined ? `G${e.generation}` : "",
                  e.missing,
                  e.scope === "in" ? "" : e.scope,
                  e.end,
                  e.next,
                  truncate(edgeNext(e), 70),
                ]),
              ),
              "",
              `ends: ${count("end")}`,
              `next: ${count("next")}`,
              hidden ? `${hidden} more no direction reaches (strom edge --all)` : undefined,
              "one in full: strom edge P…",
            )
          : "no edge the research reaches — every person in its directions has parents a record proves",
        data: { edges: shown, islands: [...new Set(islands.values())].map((i) => ({ ...i, people: i.people.length, first: i.people[0] })) },
      };
    },
  },
);

/** What comes next at an edge, in a few words: the first task and where it stands, else what the user decides. */
function edgeNext(e: Edge): string {
  const t = e.tasks[0];
  const hyp = e.hypotheses.find((h) => h.joins.length);
  const join = hyp ? ` · ${hyp.id} ${hyp.island ? `joins ${hyp.joins.join(" ")} (${hyp.island.people} people off the tree)` : `would join through ${hyp.joins.join(" ")}`}` : "";
  if (t) return `${t.id}${t.position ? ` #${t.position}` : ""}${t.held ? ` (${t.held})` : ""}${e.tasks.length > 1 ? ` +${e.tasks.length - 1}` : ""}${join}`;
  if (e.next === "decide" && e.end === "named") return `${e.hypotheses.filter((h) => !h.tests.length).map((h) => h.id).join(" ")} names the parents, no task tests it — the user decides${join}`;
  if (e.next === "decide") return `tried ${e.tried.join(" ")} — ask the user${join}`;
  return join.replace(/^ · /, "");
}

const MISSING_WORDS: Record<Edge["missing"], string> = {
  parents: "both parents unknown",
  father: "the father unknown",
  mother: "the mother unknown",
  proof: "no record proves the parents recorded",
};
const SCOPE_WORDS: Record<Edge["scope"], string> = {
  in: "reached by",
  limit: "at the limit of",
  paused: "in a paused direction,",
  done: "in an ended direction,",
  living: "most likely alive — not researched",
  outside: "family of the tree no direction goes through",
  "off-tree": "of a family nothing links to the tree yet",
};
const END_WORDS: Record<Edge["end"], string> = {
  unnamed: "the baptism names no father (born out of wedlock)",
  named: "a variant of an open hypothesis names the parents — not linked until it is decided",
  lost: "the records of those years are lost",
  "before-records": "born before the known birth records of the place begin",
  gap: "the known records have a gap in those years",
  "not-found": "searched in vain everywhere strom knew to look",
  offline: "the books left are only in the archive",
  partly: "searched in part",
  unsearched: "not searched yet",
  "no-books": "no book of the birthplace known",
  "no-place": "the birthplace unknown",
  "no-clue": "nothing to go on: no year, no place of birth",
};
const NEXT_WORDS: Record<Edge["next"], string> = {
  working: "an agent works on it now",
  waiting: "waits for the user",
  queued: "in the queue",
  held: "waits out of the queue",
  proposed: "strom proposes it with the next session",
  decide: "everything strom could propose was tried — the user decides",
  none: "nothing planned",
};

/** One edge in full, for the agent. */
function edgeLines(tree: Tree, e: Edge, who: (id: string) => string): string[] {
  const y = (r: { from: number; to: number }) => (r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`);
  const est = e.estimate;
  const basis = est?.basis ? ` (estimated from ${est.basis.kind === "MARR" ? "the marriage" : "the eldest child"} ${est.basis.year})` : "";
  return [
    `${who(e.person)} — the tree ends above: ${MISSING_WORDS[e.missing]}`,
    `  ${SCOPE_WORDS[e.scope]}${e.research ? ` ${e.research}, generation ${e.generation}` : ""}`,
    `  the records: ${END_WORDS[e.end]}${e.recordsFrom ? ` (from ${e.recordsFrom})` : ""}`,
    e.window ? `  baptism sought ${y(e.window)}${est?.place ? ` in ${est.place}` : ""}${basis}` : est?.place ? `  born in ${est.place}, year unknown` : undefined,
    e.books.length ? `  books: ${e.books.map((b) => `${b.id}${b.years ? ` (${b.years})` : ""}${b.access.startsWith("online") ? "" : ` ${b.access}`}${b.weak ? ` weak scans (${b.weak} px)` : ""}`).join(", ")}` : undefined,
    e.covered.length ? `  searched in vain: ${e.covered.map(y).join(", ")}` : undefined,
    e.noRecords.length ? `  no records known: ${e.noRecords.map(y).join(", ")}` : undefined,
    `  next: ${e.next === "decide" && e.end === "named" ? "the hypothesis that names the parents waits for a decision — the user decides (or a task tests it)" : NEXT_WORDS[e.next]}`,
    ...e.tasks.map((t) => `    ${t.id} ${t.level} ${t.state}${t.position ? ` #${t.position}` : ""}${t.held ? ` (waits: ${t.held}${t.until ? ` until ${t.until}` : ""})` : ""}${t.on ? ` — ${truncate(t.on, 60)}` : ""}: ${truncate(t.what, 90)}`),
    e.tried.length ? `  tried: ${e.tried.join(" ")}` : undefined,
    ...e.hypotheses.map(
      (h) =>
        `  ${h.id} ${truncate(h.question, 90)}${h.variants?.length ? ` (variant ${h.variants.join(", ")})` : ""}${!h.joins.length ? "" : h.island ? ` — would join ${h.joins.map(who).join(", ")} of a family off the tree (${h.island.people} people, ${h.island.held} tasks wait for it)` : ` — would join them to the tree through ${h.joins.map(who).join(", ")}`}${h.tests.length ? `; tested by ${h.tests.join(" ")}` : "; no task tests it"}`,
    ),
    e.conflicts.length ? `  open conflicts: ${e.conflicts.join(" ")}` : undefined,
    e.searches || e.sessions ? `  work so far: ${e.searches} search${e.searches === 1 ? "" : "es"}, ${e.sessions} session${e.sessions === 1 ? "" : "s"}${e.cost !== undefined ? `, $${e.cost.toFixed(2)}${e.costPartial ? "+" : ""}` : ""}${e.last ? `; last ${e.last}` : ""}` : undefined,
  ].filter((x): x is string => x !== undefined);
}

function islandLine(i: Island, who: (id: string) => string): string {
  const joins = i.hypotheses.map((h) => `${h.id} (to ${h.joins.map(who).join(", ")})`);
  return `  of a family nothing links to the tree: ${i.people.length} people, ${i.held} tasks wait for it${joins.length ? `; would join it: ${joins.join(", ")}` : "; no hypothesis would join it yet"}`;
}

// ── agents ─────────────────────────────────────────────────────────────────

register(
  {
    path: ["agents", "sync"],
    summary: "Write AGENTS.md, CLAUDE.md and the agent permissions for this tree",
    description:
      "The files each agent reads in the tree: AGENTS.md, CLAUDE.md, Claude Code's settings and hooks, Codex's rules and\n" +
      "hooks (.codex/hooks.json — Codex runs them once the person confirms them in Codex: /hooks), OpenCode's and Grok's\n" +
      "rules; written only where something changed (a changed Codex hook is to be confirmed again). strom doc R12.",
    group: "setup",
    tree: true,
    run(ctx) {
      const tree = ctx.tree();
      const said: { shim?: boolean } = {};
      const files = syncAgentFiles(tree, said);
      if (files.length) tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
      const shim = said.shim === true;
      const lines = [files.length ? `updated ${files.join(", ")}` : "agent files are up to date", ...(shim ? ["strom for the agents: .strom/bin rewritten"] : [])];
      return { text: lines.join("\n"), data: { files, shim } };
    },
  },
  {
    path: ["agents", "list"],
    summary: "Agents: which one does the research, which are installed, how they delegate",
    group: "setup",
    run(ctx) {
      const tree = ctx.hasTree() ? ctx.tree().config : undefined;
      const active = ctx.settings.agent(tree);
      const second = secondReader(ctx.settings, ctx.hasTree() ? ctx.tree().root : undefined);
      const found = AGENTS.map((a) => ({
        ...a,
        path: which(a.command, ctx.env),
        runner: a.id in RUNNERS,
        active: a.id === active.value,
        delegation: PROFILES[a.id]?.delegation,
        models: ctx.settings.models(a.id, tree),
      }));
      const tiers = (m: Record<string, string | undefined>) => Object.entries(m).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join(" ");
      return {
        text: lines(
          table(found.map((a) => [a.active ? "▸" : " ", a.id, a.name, a.path ? "installed" : "not installed", `delegates ${a.delegation === "native" ? "to its own subagents" : "via strom"}`, tiers(a.models), a.runner ? "" : "(no runner yet)"])),
          "",
          `active: ${active.value} (${active.source}) · change: strom agents use <agent> [--for-tree]  ·  one run: --agent <agent>  ·  models: strom config set model.<tier> <model>`,
          `second reader of the scans: ${secondState("en", second, ctx.env)}${second.from === "tree" ? " (this tree)" : ""} · change: strom agents second`,
        ),
        data: { agents: found, active, secondReader: { mode: second.mode, verify: second.verify, ...(second.reader ? { reader: second.reader } : {}), from: second.from } },
      };
    },
  },
  {
    path: ["agents", "second"],
    summary: "The second reader of the scans: another agent or model for blind readings (off, smart, always)",
    group: "setup",
    args: [{ name: "mode", description: `${SECOND_MODES.join(", ")}; left out: what holds now` }],
    description:
      "Two readers of one agent and model err alike; another one errs elsewhere. With the second reader on, strom read\n" +
      "--blind (a check, a reading made again) is read by it, whatever --model or --agent an agent gives; not able to read now\n" +
      "(not here, its limit, signed out), the first reader reads as before and strom says so. off (default): nothing changes.\n" +
      "always: every entry a fact is written from is read by it as well. smart: only where the first reading leaves a doubt —\n" +
      "a mark of doubt or an illegible place in the fact, a name under 80 % certainty, a conflict with the tree, parents given\n" +
      "to somebody already in it: it saves readings and misses errors the first reader was sure of. strom says the entries owed\n" +
      "one, with the command, after the write, in the brief and once when the session closes, then compares the two readings.\n" +
      "Never owed: an image two agents read, or nobody found anything on. Of what was read before: strom readings again.\n" +
      "Kept in strom's settings of this computer alone, never in the research's folder. Turned on or changed only by the\n" +
      "person (it works on the subscription or credit of its account); off is anyone's.",
    options: [
      { name: "with", type: "string", value: "<agent>", description: `who reads second: ${AGENTS.map((a) => a.id).join(", ")} (alone: with its own model and effort chosen here)` },
      { name: "model", type: "string", value: "<model>", description: 'its model ("": the agent\'s own)' },
      { name: "effort", type: "string", value: "<level>", description: 'its reasoning effort ("": the agent\'s own)' },
      { name: "verify", type: "string", value: "<mode|always>", description: "the checks: as the mode says (default), or always by the second reader" },
      { name: "for-tree", type: "boolean", description: "only for the current tree on this computer" },
      { name: "clear-tree", type: "boolean", description: "for every tree, and this tree's own choice taken away" },
    ],
    examples: ["strom agents second", "strom agents second smart --with codex", "strom agents second always --with claude --model opus --effort medium --for-tree", "strom agents second off"],
    async run(ctx, { args, opts }) {
      const tree = ctx.hasTree() ? ctx.tree() : undefined;
      const lang = ctx.uiLang();
      const said = args[0]?.trim().toLowerCase();
      if (said !== undefined && !(SECOND_MODES as readonly string[]).includes(said)) throw new UsageError(`unknown mode "${args[0]}"`, { hint: SECOND_MODES.join(", ") });
      const forTree = Boolean(opts["for-tree"]);
      const clear = Boolean(opts["clear-tree"]);
      if (forTree && clear) throw new UsageError("--for-tree or --clear-tree, not both", { hint: "strom agents second off --for-tree" });
      if ((forTree || clear) && !tree) throw new UsageError(`--${forTree ? "for" : "clear"}-tree: not in a research`, { hint: "cd <research> first" });
      const text = (k: string) => (typeof opts[k] === "string" ? (opts[k] as string).trim() : undefined);
      const agent = text("with")?.toLowerCase();
      const model = text("model");
      const effort = text("effort")?.toLowerCase();
      const verify = text("verify")?.toLowerCase();
      const answer = (now: SecondReader, changed?: boolean) => {
        const held = now.reader && now.mode !== "off" ? secondHeld(tree?.root ?? ctx.cwd, ctx.env, now.reader) : undefined;
        return {
          text: lines(
            changed === false ? ui(lang, "ui.second.unchanged") : undefined,
            ui(lang, "ui.settings.second", { state: secondState(lang, now, ctx.env) }),
            now.mode !== "off" ? ui(lang, now.mode === "always" ? "ui.second.facts.always" : "ui.second.facts.smart") : undefined,
            now.mode !== "off" ? ui(lang, now.verify === "always" ? "ui.second.blind.checks" : "ui.second.blind") : undefined,
            ui(lang, now.from === "tree" ? "ui.second.for.tree" : "ui.second.for.all"),
            held ? ui(lang, "ui.second.instead", { why: heldSaid(lang, held) }) : undefined,
          ),
          data: { secondReader: { mode: now.mode, verify: now.verify, ...(now.reader ? { reader: now.reader } : {}), ...(tree ? { first: firstReader(tree, ctx.settings) } : {}), from: now.from, ...(held ? { held } : {}) }, ...(changed === undefined ? {} : { changed }) },
        };
      };
      const here = secondReader(ctx.settings, tree?.root);
      if (said === undefined && [agent, model, effort, verify].every((x) => x === undefined) && !forTree && !clear) return answer(here);
      if (agent !== undefined && !AGENTS.some((a) => a.id === agent)) throw new UsageError(`unknown agent "${agent}"`, { hint: AGENTS.map((a) => a.id).join(", ") });
      if (verify !== undefined && !(SECOND_VERIFY as readonly string[]).includes(verify)) throw new UsageError(`unknown --verify "${verify}"`, { hint: SECOND_VERIFY.join(", ") });
      const { next, asIs, free } = planSecond(
        ctx.settings,
        tree?.root,
        { ...(said !== undefined ? { mode: said as SecondReader["mode"] } : {}), ...(verify !== undefined ? { verify: verify as SecondReader["verify"] } : {}), ...(agent !== undefined ? { agent } : {}), ...(model !== undefined ? { model } : {}), ...(effort !== undefined ? { effort } : {}) },
        forTree ? "tree" : clear ? "all" : "computer",
      );
      if (!next.reader && (next.mode !== "off" || model !== undefined || effort !== undefined)) throw new UsageError("no second reader chosen", { code: "second.reader", hint: `strom agents second ${next.mode === "off" ? "off" : next.mode} --with <${AGENTS.map((a) => a.id).join("|")}>` });
      if (next.reader && !readerChoice(next.reader)) {
        const r = next.reader;
        const levels = EFFORTS[r.agent];
        if (r.effort && !levels?.includes(r.effort)) throw new UsageError(`${PROFILES[r.agent]?.name ?? r.agent} takes no reasoning effort "${r.effort}"`, { hint: levels?.join(", ") ?? '--effort ""' });
        throw new UsageError(`invalid model "${r.model.slice(0, 60)}"`, { hint: "a model's id, e.g. opus, gpt-6-astra; \"\": the agent's own" });
      }
      if (asIs) return answer(here, false);
      // off is anyone's; on, another reader, more read by it: the person's alone (their switch in the Strom app on this
      // computer is theirs, the bridge refuses every other)
      if (!free && !(ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env))) {
        const flags = [`strom agents second ${next.mode}`, next.reader ? `--with ${next.reader.agent} --model ${shellArg(next.reader.model)}${hasEffort(next.reader.agent) ? ` --effort ${shellArg(next.reader.effort)}` : ""}` : "", `--verify ${next.verify}`, forTree ? "--for-tree" : clear ? "--clear-tree" : ""].filter(Boolean).join(" ");
        const how = await ctx.requireHumanYes(
          `Set the second reader of the scans (${secondState("en", next, ctx.env)}${forTree ? ", for this research" : ", for every research on this computer"})? It works on the subscription or AI credit of its account.`,
          flags,
          "second.reader",
          ui(lang, forTree ? "ui.consent.second.tree" : "ui.consent.second", { state: secondState(lang, next, ctx.env) }),
        );
        if (!how) return answer(here, false);
      }
      keepSecond(ctx.settings, next, forTree ? { tree: tree!.root } : clear ? { clear: tree!.root } : {});
      const now = secondReader(ctx.settings, tree?.root);
      const out = answer(now, true);
      // this research's own choice hides the computer's just changed: said
      return forTree || clear || now.from !== "tree" ? out : { ...out, text: lines(ui(lang, "ui.second.hidden", { state: secondState(lang, next, ctx.env) }), out.text) };
    },
  },
  {
    path: ["agents", "use"],
    summary: "Choose the agent: for you (default) or only for this tree (--for-tree); its model and effort with it",
    group: "setup",
    args: [{ name: "agent", description: Object.keys(PROFILES).join(", "), required: true }],
    description:
      "The agent of the research — strom run, strom chat and the readers — for every tree on this computer without one of\n" +
      "its own (default), or only for this tree (--for-tree, saved in its strom.json). --clear-tree takes this tree's own\n" +
      "agent away, with its own model and effort of the agent chosen (else the change would not show here). With --model\n" +
      "and --effort the agent's model (model.lead) and reasoning effort (model.effort) are set with it, in the same place\n" +
      '("": the agent\'s own); left out, each stays as the agent has it. A higher effort is the person\'s decision alone.\n' +
      "The runs at work go on with their own agent.",
    options: [
      { name: "for-tree", type: "boolean", description: "only for the current tree (saved in strom.json)" },
      { name: "clear-tree", type: "boolean", description: "for every tree, and this tree's own agent (and its model and effort of this agent) taken away" },
      { name: "model", type: "string", value: "<model>", description: 'its model for the research (model.lead; "": the agent\'s own)' },
      { name: "effort", type: "string", value: "<level>", description: 'its reasoning effort (model.effort; "": the agent\'s own)' },
    ],
    examples: ["strom agents use codex", "strom agents use claude --for-tree", "strom agents use codex --model gpt-6-astra --effort medium", "strom agents use claude --clear-tree"],
    run(ctx, { args, opts }) {
      const id = args[0]!.toLowerCase();
      if (!PROFILES[id]) throw new UsageError(`unknown agent "${id}"`, { hint: Object.keys(PROFILES).join(", ") });
      const forTree = Boolean(opts["for-tree"]);
      const clear = Boolean(opts["clear-tree"]);
      if (forTree && clear) throw new UsageError("--for-tree or --clear-tree, not both", { hint: `strom agents use ${id} --for-tree` });
      const model = typeof opts.model === "string" ? opts.model.trim() : undefined;
      const effort = typeof opts.effort === "string" ? opts.effort.trim().toLowerCase() : undefined;
      if (model && !/^[^\s"'`$\\]{1,120}$/u.test(model)) throw new UsageError(`invalid model "${model.slice(0, 60)}"`, { hint: "a model's id, e.g. opus, gpt-6-astra; \"\": the agent's own" });
      if (effort) {
        if (!hasEffort(id)) throw new UsageError(`${PROFILES[id]!.name} takes no reasoning effort of its own`, { hint: id === "opencode" ? "its variant goes with the model: --model <provider/model#high>" : '--effort ""' });
        if (!EFFORTS[id]!.includes(effort)) throw new UsageError(`${PROFILES[id]!.name} takes no reasoning effort "${effort}"`, { hint: EFFORTS[id]!.join(", ") });
      }
      const tree = ctx.hasTree() ? ctx.tree() : undefined;
      if (forTree && !tree) throw new UsageError("--for-tree: not in a research", { hint: `cd <research> && strom agents use ${id} --for-tree` });
      // a higher effort uses up the plan's limits sooner: the person's alone (the Strom app on this computer is the person's)
      if (effort !== undefined && hasEffort(id) && !(ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env))) {
        const now = (forTree ? readStored(tree!.config, "model.effort", id) : undefined) ?? readStored(ctx.settings.config, "model.effort", id);
        if (raisesEffort(effort || undefined, now === undefined ? undefined : String(now), ownEffort(ctx.env, id))) {
          const name = PROFILES[id]!.name;
          const level = effort || (ownEffort(ctx.env, id) ?? ui(ctx.uiLang(), "ui.effort.default", { agent: name }));
          ctx.requireHuman(`Let ${name}'s sessions reason at ${level} (a higher effort uses up the plan's limits sooner)?`, `strom agents use ${id}${forTree ? " --for-tree" : ""} --effort ${effort || '""'}`, "model.effort", ui(ctx.uiLang(), "ui.consent.effort", { agent: name, effort: level }));
        }
      }
      const put = (store: Parameters<typeof writeStored>[0]) => {
        if (model !== undefined) writeStored(store, "model.lead", id, model || undefined);
        if (effort !== undefined && hasEffort(id)) writeStored(store, "model.effort", id, effort || undefined);
      };
      let cleared = false;
      if (forTree) {
        const t = tree!;
        assertIntact(t);
        t.updateConfig(
          (c) => {
            writeStored(c, "agent", "", id);
            put(c);
          },
          { op: "config.set", summary: `tree setting agent = ${id}${model !== undefined ? `, model.lead = ${model || "(unset)"}` : ""}${effort !== undefined ? `, model.effort = ${effort || "(unset)"}` : ""}` },
        );
        const files = syncAgentFiles(t);
        t.withTreeLock(() => t.commit(`Setting agent: ${id}`, [...new Set(["strom.json", ...t.opsFilesTouched(), ...files])]));
        t.settle();
      } else {
        ctx.settings.config.agent = id;
        put(ctx.settings.config);
        ctx.settings.save();
        // this tree's own values would hide the change here: taken away (the Strom app's "every tree")
        const t = tree;
        if (clear && t && (t.config.agent !== undefined || readStored(t.config, "model.lead", id) !== undefined || readStored(t.config, "model.effort", id) !== undefined)) {
          assertIntact(t);
          t.updateConfig(
            (c) => {
              writeStored(c, "agent", "", undefined);
              writeStored(c, "model.lead", id, undefined);
              writeStored(c, "model.effort", id, undefined);
            },
            { op: "config.set", summary: `tree setting agent removed (and model.lead, model.effort of ${id})` },
          );
          const files = syncAgentFiles(t);
          t.withTreeLock(() => t.commit("Setting agent removed", [...new Set(["strom.json", ...t.opsFilesTouched(), ...files])]));
          t.settle();
          cleared = true;
        }
      }
      const installed = which(PROFILES[id]!.command, ctx.env);
      const lang = ctx.uiLang();
      const said = ui(lang, forTree ? "ui.agent.tree" : "ui.agent.default", { agent: PROFILES[id]!.name });
      const with_ = [model !== undefined ? `model.lead = ${model || "(the agent's own)"}` : undefined, effort !== undefined ? `model.effort = ${effort || "(the agent's own)"}` : undefined].filter(Boolean).join(", ");
      return {
        text: lines(installed ? said : ui(lang, "ui.agent.missing", { said }), with_ || undefined),
        data: { agent: id, tree: forTree, ...(model !== undefined ? { model } : {}), ...(effort !== undefined ? { effort } : {}), ...(cleared ? { cleared: true } : {}) },
      };
    },
  },
);

// ── run ────────────────────────────────────────────────────────────────────

/**
 * A `strom` on PATH for the agent, pointing at this very installation: the version in use, or `pin` — this very
 * version, for a run's or a conversation's agent (each call of its goes on with the strom that prepared its work,
 * whatever strom update changes meanwhile; `unpinShim` when it ends).
 */
export function shimDir(tree: Tree, opts: { pin?: boolean } = {}): string {
  return writeShim(tree.root, process.env, undefined, opts);
}

/** --until HH:MM: its next time from now (this computer's time) — past midnight when the time of day is gone today. */
export function parseUntil(v: unknown, now: number = Date.now()): number | undefined {
  if (typeof v !== "string") return undefined;
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw new UsageError(`--until must be a time of day, HH:MM (e.g. 23:30), not "${v}"`);
  const d = new Date(now);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (d.getTime() < now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

/**
 * The commands refused in a session, kept for strom error alone (K031: which of strom's commands the agent's sandbox
 * refused — the count alone in the session's metrics said nothing of them): beside its log in .strom/runs, never in
 * data/ (the research is committed and synced) — at most DENIED_KEPT, each cut to DENIED_KEPT_CHARS (core/report.ts
 * runDenied masks each whole as a log's line, then cuts it for the report).
 * Diagnostics only: a file that cannot be written is left out.
 */
function keepDenied(root: string, session: string, denied: string[], whole: Set<number>): void {
  const kept = denied.slice(0, DENIED_KEPT).map((d, i) => ({ command: cutDenied(d, DENIED_KEPT_CHARS), strom: deniedStrom(d, whole.has(i)), whole: whole.has(i) }));
  try {
    const dir = path.join(root, ".strom", "runs");
    fs.mkdirSync(dir, { recursive: true });
    writeInto(path.join(dir, `${session}.denied.json`), JSON.stringify(kept, null, 2) + "\n", "utf8");
  } catch {
    // (diagnostics only)
  }
}

/**
 * Tasks in a row whose brief could not be made before the run ends (K080): one is that task's own trouble — parked, the
 * run goes on; as many as this have a cause of their own in common, the tasks go back to the queue.
 */
const MAX_UNPREPARED = 3;

/** What is the person's to answer, or a passing lock of the tree: never a fault of one task's brief. */
const notOfTask = (e: unknown): boolean => e instanceof NeedsConsentError || e instanceof NeedsInputError || e instanceof Cancelled || e instanceof InputEnded || e instanceof LockedError;

/** strom run --tasks: the most tasks one run settles. */
export const TASKS_MAX = 100;

/** The states of a task settled after its session (strom run --tasks): done, waiting for the user, parked, dropped. */
const SETTLED: readonly string[] = ["done", "waiting", "parked", "dropped"];

/**
 * The waiting tasks a session touched (its task, --also-done, every task its operations wrote) whose wait is not written
 * as strom needs it and the person has not kept as it is: a line for the agent each (K1.2, core/taskaudit.ts).
 */
function touchedWaits(tree: Tree, s: Session, also: string[], shared: string | undefined): { task: string; kinds: string[]; line: string }[] {
  const ids = new Set<string>([...(s.task ? [s.task] : []), ...also]);
  for (const line of opsLogsOf(tree.dataDir, s.id).flatMap((file) => fs.readFileSync(file, "utf8").split("\n"))) {
    if (!line.includes('"T')) continue;
    try {
      const op = JSON.parse(line) as { targets?: unknown };
      if (Array.isArray(op.targets)) for (const x of op.targets) if (typeof x === "string" && /^T\d+$/u.test(x)) ids.add(x);
    } catch {
      // a line cut short (a write that died): nothing of it
    }
  }
  const out: { task: string; kinds: string[]; line: string }[] = [];
  for (const id of [...ids].sort(idOrder)) {
    const t = tree.get<Task>(id);
    if (!t || !audited(t)) continue;
    const a = auditOf(tree, t, { shared });
    if (!a.findings.length || a.kept) continue;
    out.push({ task: id, kinds: a.findings.map((f) => f.kind), line: auditLine(tree, a, t) });
  }
  return out;
}

/**
 * Sessions in a row on a task in which strom was refused to the agent (its permissions, its sandbox) and nothing was
 * recorded, before the task is parked and the run goes on with the next one (K031: Codex's sandbox on Windows kept
 * strom from .git, and run after run started the same task — 14 in a row). Three, the maintainer's choice: once or
 * twice may be a passing refusal (a command the agent wrote another way, a folder trusted since), the person meanwhile
 * told by each run's stop; a third in a row is the task's way of being worked on here — the others are tried.
 */
const MAX_DENIED_SESSIONS = 3;

/**
 * The last sessions on a task strom was refused in that recorded nothing, newest first (ended from outside: skipped) —
 * since the task was last parked or woken: a task the person woke (its agent's trust or rules changed meanwhile) starts
 * its count again, one passing refusal never parks it at once (K031).
 */
function deniedSessions(tree: Tree, taskId: string): number {
  const row: Session[] = [];
  for (const x of endedSessions(tree, taskId)) {
    if (endedOutside(x)) continue;
    if ((x.metrics?.stromDenied ?? 0) === 0 || sessionWrites(tree, x.id) > 0) break;
    row.push(x);
  }
  if (!row.length) return 0;
  const since = lastParkOrWake(tree, taskId, row.reduce((at, x) => (x.started < at ? x.started : at), row[0]!.started));
  return since ? row.filter((x) => x.started > since).length : row.length;
}

/**
 * When a task was last parked or woken (task.park, task.wake: by a run, the person, an archive's decision), from the
 * operation logs of the days since `from` alone (a session strom was refused in is of this strom's, never older than its
 * daily logs) — undefined when not since then.
 */
function lastParkOrWake(tree: Tree, taskId: string, from: string): string | undefined {
  const day = from.slice(0, 10);
  let last: string | undefined;
  for (const file of opsLogs(tree.dataDir)) {
    const m = /[\\/]ops[\\/](\d{4}-\d{2})[\\/](\d{2})[\\/][^\\/]+$/.exec(file);
    if (!m || `${m[1]}-${m[2]}` < day) continue;
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      if (!line.includes(taskId) || !/"op":"task\.(?:park|wake)"/.test(line)) continue;
      try {
        const op = JSON.parse(line) as { at?: unknown; op?: unknown; targets?: unknown };
        if (typeof op.at !== "string" || !Array.isArray(op.targets) || !op.targets.includes(taskId)) continue;
        if (op.at >= from && (!last || op.at > last)) last = op.at;
      } catch {
        // (a line cut short: not this one)
      }
    }
  }
  return last;
}

/**
 * A task parked for strom refused in its sessions that holds the one such park (K031): no session of any task has
 * recorded anything since its last one — a sandbox that refuses everything parks one task, never empties the queue.
 */
function deniedParkHolds(tree: Tree): Task | undefined {
  const ended = tree.list<Session>("session").filter((x) => x.state !== "open" && !x.from);
  for (const t of tree.list<Task>("task").filter((x) => x.state === "parked" && x.parkedFor === "denied")) {
    const since = ended.filter((x) => x.task === t.id).reduce((at, x) => ((x.ended ?? x.updated) > at ? (x.ended ?? x.updated) : at), "");
    if (!ended.some((x) => (x.ended ?? x.updated) > since && sessionWrites(tree, x.id) > 0)) return t;
  }
  return undefined;
}

register(
  updatedDuringRun({
  path: ["run"],
  summary: "Run research sessions with an AI agent: pick task → brief → agent → close → export → commit",
  group: "research",
  tree: true,
  passthrough: true,
  description:
    "One session by default; with --until, session after session until that time. The agent works headless with\n" +
    "the tree's permissions (anything else is denied), or with the terminal (--interactive). Stops at the\n" +
    "subscription limit, when the queue is empty, or at --until (a session already running finishes, within\n" +
    "--minutes). The agent knows when its session is stopped (the brief; strom's output counts down its last\n" +
    "10 minutes, a short session its last quarter); at --minutes it is stopped, and Claude Code, Codex, OpenCode and Grok\n" +
    "get 5 minutes more to write down what they found and close (an unfinished task goes back to the queue); a task\n" +
    "that comes back twice in a row with nothing recorded is parked, and one strom was refused in (the agent's sandbox or\n" +
    "permissions) three sessions in a row — one such at a time, until a session records something; else the run stops.\n" +
    "A task whose brief cannot be made is parked with the error and the next one taken (three in a row: the run ends\n" +
    "with an error, those tasks back in the queue).\n" +
    "A task whose session started a fetch in the background (strom fetch --background: an archive's limit) is left\n" +
    "while it fetches: the run works on other tasks, or waits for it when nothing else is left, then takes the task up\n" +
    "again — after the sessions asked too (3 times at most); such a session is not one with nothing recorded.\n" +
    "--tasks <n> ends after n tasks settled — done, waiting for the user, parked or dropped after their session (a task\n" +
    "parked by the run as stuck too); a task given back to the queue (--continue, the time limit, an interruption) does\n" +
    "not count; at most 2×n sessions (then it stops: sessions). The gate is asked once, as with --max.\n" +
    "--task picks the tasks (one session each, in that order;\n" +
    "one done or held by another agent meanwhile is left out). A tree check's task (strom health --ai) given back\n" +
    "unfinished is taken up again at once, up to its estimated sessions and one more (not one stopped: strom health\n" +
    "stop). --loop: session after session for as long as there\n" +
    "is work. A gate (setting run.gate, or --gate; plugins/gates/<name>) is asked before each session of --loop and\n" +
    "--until: go on, wait (the run waits and asks again) or stop — the user's condition, e.g. the subscription's room\n" +
    "(strom gate list). Tasks started otherwise (one, --max, --task) are the user's choice: the gate is asked once,\n" +
    "and when it would not start, the user is asked whether to start anyway (an agent: a window of the system).\n" +
    "A gate with a cap (e.g. run.gate \"claude-usage 15 --cap 95\") is asked before every session of every run, and\n" +
    "no \"start anyway\" goes past the cap: the run ends saying the use and the reset; a session at work is asked to\n" +
    "finish when the agent says the cap's window reached the cap (a cap of 100: 99 %).\n" +
    "run.gate off (switched off by the user in their terminal): no gate is asked and nothing watches the use; --loop\n" +
    "and --until wait out the agent's plan limit all the same.\n" +
    "Each answer of the gate is said in one line and recorded (time, gate and its arguments, exit status, verdict,\n" +
    "reason, wait, the plan's limits it was given, what the run did) in .strom/gate.log and the next session's log.\n" +
    "The agent's plan limit cutting off a session of --loop or --until under a gate does not end the run: it waits\n" +
    "until the limit resets as the agent said (a minute more; not said: 15 minutes), its task back in the queue, then\n" +
    "asks the gate and goes on (a reset after --until: the run ends, time). Any other run ends there (limit).\n" +
    "A task whose archive is not answering now (left alone for a while: it went silent, or asked to slow down) waits\n" +
    "out of the queue until then; when only such tasks are left, --loop and --until wait for that time (within\n" +
    "--until), any other run ends saying when.\n" +
    "A task whose work goes to a site through the agent's web tools (its browser, its web fetch: no connector here the\n" +
    "direct way, or an image of it saved through the browser waits) while that site's pages for this computer are used\n" +
    "up (web.perHost within run.minutes, every session here) is left for now and other work taken; when only such tasks\n" +
    "are left, --loop and --until wait until a third of web.perHost is free again (no agent, nothing sent), any other\n" +
    "run ends saying when (stop reason: web).\n" +
    "Tasks another session holds (its agent alive: strom started it, or a strom command of it within task.hold) are\n" +
    "left out; a session whose holder gave no sign of life for task.hold (default 30 min, 5 min–24 h) is taken over\n" +
    "at the start of each session — closed as interrupted, what it wrote kept, its task back in the queue. A task on\n" +
    "an archive that restricts automated access another session uses now is left for now and other work taken; when\n" +
    "only such tasks are left, the run waits for the archive (paused, in the archive's queue, nothing asked of it) at\n" +
    "most archive.wait (default 30 min) and then ends (stop reason: archive). An older strom beside this one holds no\n" +
    "task: its sessions are told by its run and its writes alone.\n" +
    "Runs of lines (--research G…): each line has at most one run — a second run of the same line is refused at once\n" +
    "(code run.line.held). A run of a line takes the tasks whose main line is its own (the line of the task, else the\n" +
    "narrowest active line of its people) and shared tasks (a common ancestor, help to another line) whose main line\n" +
    "has no run; of the tasks about nobody (a house, a book, a place, history) those that serve its people. A run of the\n" +
    "whole queue leaves every task of a line with a run of its own and keeps the rest: the work off the lines, and what\n" +
    "serves none. At most run.parallel runs (default 3; conversations not counted) work in one tree:\n" +
    "one more is refused saying which work and how to stop them (code run.parallel); raising it is the person's alone.\n" +
    "A run of a line does not start beside a run of strom before 1.25 (code run.line.older).\n" +
    "What runs share on this computer (every research with the same shared folder): a plan limit one run meets holds\n" +
    "every run of that agent (and account) here — no new session before it resets (a run under a gate with --loop or\n" +
    "--until waits, any other ends: limit); a session at work goes on. Runs ask their gate one at a time, the next once\n" +
    "the session the gate let go has begun. The agents' web pages of a site count for web.perHost from every session\n" +
    "here within run.minutes, and at most read.parallel readers of scans read at once on the computer.\n" +
    "Arguments after -- go to the agent CLI unchanged.\n" +
    "It starts the agent's CLI: where only its desktop app is here, it refuses before anything is asked (code\n" +
    "agent.cli-missing) — the conversation in the app goes on (strom chat); strom doctor --fix offers Claude Code.",
  options: [
    { name: "task", type: "string", multiple: true, value: "<T…>", description: "work on these tasks, in this order (repeatable or T0003,T0007; default: the next one of the queue)" },
    { name: "research", type: "string", value: "<G…>", description: "a run of this line: its tasks only, one run per line (strom research list)" },
    { name: "history", type: "boolean", hidden: true, description: "only the tasks of the history of the places, in their order, whatever its pace (the places to map first)" },
    { name: "places", type: "boolean", hidden: true, description: "only the task of identifying the places of the facts: one session for each batch of its queue, for as long as places wait (at most --max, default 1)" },
    { name: "max", type: "string", value: "<n>", description: "at most n sessions (default 1; with --until, no limit)" },
    { name: "tasks", type: "string", value: "<n>", description: "end after n tasks settled (done, waiting, parked, dropped; 1–100), at most 2×n sessions — not with --max, --loop, --task, --until or another choice of the tasks" },
    { name: "until", type: "string", value: "<HH:MM>", description: "start no session after this time" },
    { name: "loop", type: "boolean", description: "session after session for as long as there is work (and the gate lets it)" },
    { name: "gate", type: "string", value: "<name [n]>", description: 'ask this gate before each session, with what it is given, e.g. "claude-usage 20" (default: run.gate)' },
    { name: "no-gate", type: "boolean", description: "ask no gate this time (only you: an agent cannot)" },
    { name: "follow", type: "boolean", description: "open the Strom app to follow the work live when the first session starts (after the gate)" },
    { name: "minutes", type: "string", value: "<n>", description: `time limit of one session (default: run.minutes, ${DEFAULT_RUN_MINUTES})` },
    { name: "budget", type: "string", value: "<tokens>", description: `brief size (default: brief.budget, ${DEFAULT_BUDGET})` },
    { name: "model", type: "string", value: "<model>", description: 'model of the main agent for this run (default: model.lead; "": the agent\'s own)' },
    { name: "effort", type: "string", value: "<level>", description: 'reasoning effort of the agent for this run (default: model.effort; "": the agent\'s own) — never kept; a higher one only by you' },
    { name: "interactive", type: "boolean", description: "give the agent the terminal (you can talk to it)" },
  ],
  examples: ["strom run", "strom run --tasks 5", "strom run --max 3 --until 23:00", "strom run --loop", "strom run --task T0003,T0007", "strom run --interactive", "strom run --agent codex", "strom run --agent codex --model gpt-6-astra --effort medium", "strom run --minutes 30 -- --add-dir ~/Scans"],
  run: async (ctx: Context, { opts, extra }) => {
    refuseInArchive(ctx.tree(), "strom run", ctx.settings.agent(ctx.tree().config).value);
    // the agent starts: what was put aside while the research waited for it back in the queue before a task is chosen
    if (!ctx.dryRun) settleWaiting(ctx.tree(), true);
    // a task whose images the agent's browser was saving when its session ended (a run stopped by hand): back in the queue
    if (!ctx.dryRun) resumeStopped(ctx, ctx.tree());
    // a task that waited for a decision about an archive's images no question asks any more (decided while the research
    // was busy, the question gone another way): back in the queue before a task is chosen
    if (!ctx.dryRun) wakeSettled(ctx.tree(), ctx.settings.shared()?.value);
    // …and what waits for the person only because it did not go just then (no browser, an archive that did not answer)
    if (!ctx.dryRun) settlePutOff(ctx.tree());
    // …and what the person let the agent do at an archive by hand, or lets no more, since (core/signedwait.ts)
    if (!ctx.dryRun) followSigned(ctx.tree(), ctx.settings.shared()?.value);
    // the agent's CLI not here (its desktop app alone): said before anything is asked (core/agentcli.ts)
    requireAgentCli(ctx.settings.agent(ctx.tree().config).value, ctx.env, "strom run");
    ctx.confirmElsewhere(
      "Start the agent working alone on this research — asked by an agent outside the research's folder?",
      "strom run",
      "elsewhere:run",
      ui(ctx.uiLang(), "ui.consent.elsewhere.run", { tree: ctx.tree().config.name, cwd: ctx.display(ctx.cwd) }),
    );
    const root = ctx.tree().root;
    const treeCfg = ctx.tree().config;
    const runnerId = ctx.settings.agent(treeCfg).value;
    const runner = RUNNERS[runnerId];
    if (!runner)
      throw new UsageError(`no runner for agent "${runnerId}" yet`, { hint: `available: ${Object.keys(RUNNERS).filter((r) => r !== "script").join(", ")} — strom agents use claude` });
    const models = ctx.settings.models(runnerId, treeCfg);
    // --model "" for this run alone: the agent's own model, whatever the settings say
    if (opts.model === "") delete models.lead;
    // the reasoning effort the person chose for this agent (model.effort), passed as its own switch; none: its own settings
    const effortSet = ctx.settings.effort(runnerId, treeCfg)?.value;
    // --effort for this run alone (spec 181: the Strom app's choice when it starts the work), never kept; "": the agent's own
    const effortAsked = typeof opts.effort === "string" ? opts.effort.trim().toLowerCase() : undefined;
    if (effortAsked) {
      const name = PROFILES[runnerId]?.name ?? runnerId;
      if (!hasEffort(runnerId)) throw new UsageError(`${name} takes no reasoning effort of its own`, { code: "run.effort", hint: runnerId === "opencode" ? "its variant goes with the model: --model <provider/model#high>" : "leave --effort out" });
      if (!EFFORTS[runnerId]!.includes(effortAsked)) throw new UsageError(`${name} takes no reasoning effort "${effortAsked}"`, { code: "run.effort", hint: EFFORTS[runnerId]!.join(", ") });
      // above the setting: the person's decision, as the setting is
      if (isAgent(ctx.env) && raisesEffort(effortAsked, effortSet, ownEffort(ctx.env, runnerId))) {
        const lang = ctx.uiLang();
        ctx.requireHuman(
          `Start ${name} working alone with the reasoning effort ${effortAsked} for this run, above the setting (a higher effort uses up the plan's limits sooner)?`,
          `strom run --effort ${effortAsked}`,
          "model.effort",
          ui(lang, "ui.consent.effort.run", { agent: name, effort: effortAsked, now: effortSet ?? ownEffort(ctx.env, runnerId) ?? ui(lang, "ui.effort.default", { agent: name }) }),
        );
      }
    }
    const effort = effortAsked !== undefined ? effortAsked || undefined : effortSet;
    // what the sessions run with, and from where (Codex: its config.toml where strom sets nothing) — said, never changed
    // (--model/--effort said as this run's alone, never as strom's setting: nothing of them is kept)
    const said = agentSettingsSaid(ctx.env, runnerId, { model: models.lead, effort, extraArgs: extra, thisRun: { model: typeof opts.model === "string" && opts.model.trim() !== "", effort: Boolean(effortAsked) } });
    // a higher effort for this run alone, by the agent's own switch after --: the person's decision, as the setting is
    const runEffort = effortInArgs(runnerId, extra);
    if (runEffort && isAgent(ctx.env) && raisesEffort(runEffort, effort, ownEffort(ctx.env, runnerId))) {
      const name = PROFILES[runnerId]?.name ?? runnerId;
      const lang = ctx.uiLang();
      ctx.requireHuman(
        `Start ${name} working alone with the reasoning effort ${runEffort} for this run, above the setting (a higher effort uses up the plan's limits sooner)?`,
        `strom run -- ${(extra ?? []).map(shellArg).join(" ")}`,
        "model.effort",
        ui(lang, "ui.consent.effort.run", { agent: name, effort: runEffort, now: effort ?? ownEffort(ctx.env, runnerId) ?? ui(lang, "ui.effort.default", { agent: name }) }),
      );
    }
    // So many tasks settled (the Strom app's "work on the queue", N tasks): sessions until n tasks are done, waiting,
    // parked or dropped — never more than 2×n sessions; alone, the gate asked once as for --max.
    const tasksN = opts.tasks === undefined ? undefined : Number(opts.tasks);
    if (tasksN !== undefined) {
      if (!/^\d{1,3}$/.test(String(opts.tasks).trim()) || !Number.isInteger(tasksN) || tasksN < 1 || tasksN > TASKS_MAX)
        throw new UsageError(`--tasks must be a whole number from 1 to ${TASKS_MAX}`, { code: "run.tasks" });
      const with_ = (["max", "loop", "task", "until", "places", "history"] as const).filter((o) => opts[o] !== undefined && opts[o] !== false);
      if (with_.length) throw new UsageError(`--tasks ends after n tasks settled: not with ${with_.map((o) => `--${o}`).join(", ")}`, { code: "run.tasks" });
    }
    const until = parseUntil(opts.until);
    // The history of the places first (the person's word): its tasks alone, whatever its pace — only while it is on.
    const historyOnly = Boolean(opts.history);
    if (historyOnly) {
      if (opts.task !== undefined || opts.research !== undefined) throw new UsageError("--history takes the tasks of history in their order: not with --task or --research", { code: "run.history" });
      requireHistoryOn(ctx.tree(), ctx.settings);
    }
    // The places of the facts the person asked to be identified (the Strom app's link): that task alone, session after
    // session — each takes the next batch of the queue (a task done with places still queued is raised again).
    const placesOnly = Boolean(opts.places);
    if (placesOnly && (historyOnly || opts.task !== undefined || opts.research !== undefined))
      throw new UsageError("--places takes the task of identifying the places alone: not with --task, --research or --history", { code: "run.places" });
    // the tasks settled after their session, each once (--tasks)
    const settled = new Set<string>();
    // Tasks the user picked: one session each, in their order (then the queue, when --max asks for more).
    const picked = csvOpt(opts.task).map((id) => requireRecord<Task>(Tree.open(root, ctx.env), id, "task").id);
    const max = tasksN !== undefined ? 2 * tasksN : opts.max === undefined ? (picked.length ? picked.length : until || opts.loop ? Infinity : 1) : Number(opts.max);
    if (max !== Infinity && (!Number.isInteger(max) || max < 1)) throw new UsageError("--max must be a positive number");
    const minutes = ctx.settings.number("run.minutes", treeCfg, DEFAULT_RUN_MINUTES);
    const gate = await runGate(ctx, opts);
    // switched off by the person (run.gate off): nothing asked, and a run that goes on by itself waits out the plan's limit as under a gate
    const gateOff = !gate && !opts["no-gate"] && ctx.settings.runGateOff();
    const budget = ctx.settings.number("brief.budget", treeCfg, DEFAULT_BUDGET);
    // Each run has a name of its own (as a conversation does): several work side by side, never on one task.
    const worker = `run-${process.pid}-${Date.now().toString(36)}`;
    // Working alone without the person's add-ons (agent.addons off): said to what the agent runs of strom too — Codex
    // then goes without its browser (runners/codex.ts switches node_repl off), whatever its hooks (core/browserhelp.ts)
    const runEnv: Env = { ...ctx.env, [SESSION_BROWSER_ENV]: undefined, STROM_WORKER: worker, ...(!opts.interactive && !ctx.settings.agentAddons(treeCfg) ? { STROM_ADDONS: "off" } : {}) };
    // Present in the tree for the others at work (conversations with agents): strom shows who works.
    // the line of a run of one line (spec 126): held while the run lives — a second run of it is refused, as a run past
    // run.parallel (the person's: default 3) and a run of a line beside a run of a strom that knows no lines
    const line = opts.research !== undefined ? researchOf(Tree.open(root, runEnv), opts.research) : undefined;
    const beside = runsAtWork(root);
    const leave = enterRun(root, { worker, label: `${PROFILES[runnerId]?.name ?? runnerId} on its own`, version: VERSION, agent: runnerId, ...(line ? { research: line.id } : {}), max: ctx.settings.number("run.parallel", undefined, DEFAULT_RUN_PARALLEL) });
    const runSince = new Date().toISOString();
    // what the Strom app sees of the run (core/runstate.ts): its last step, its sessions, a stop asked of it
    // what it works with, and whether that is another than the research's default (the Strom app says a one-off choice)
    const dflt = runDefault(Tree.open(root, ctx.env), new Settings(ctx.env, {}));
    const chosen = runnerId !== dflt.agent || (models.lead ?? "") !== dflt.model || (effort ?? "") !== dflt.effort;
    const runState = runStateWriter(root, worker, models.lead, fromDevice(ctx.env), { effort: effort ?? "", ...(chosen ? { chosen } : {}) });
    // the sign of life of the run's session while its agent works (its task stays held: core/holds.ts)
    const beating = setInterval(() => beatHolds(root, { STROM_WORKER: worker }, { force: true }), BEAT_MS);
    beating.unref();
    let stopAwake = keepAwake(ctx.env);
    // Progress goes to stderr when stdout carries JSON.
    const out = (s: string) => (ctx.json ? ctx.io.stderr : ctx.io.stdout)(s + "\n");
    const report: { session: string; task?: string; outcome: string; agentExit?: number; recovered?: number; denied?: number; stromDenied?: number; summary?: string; costUsd?: number; agentUsd?: number; readersUsd?: number }[] = [];
    // What the gate answered, for the record of the run.
    const gates: { at: string; verdict: string; status: number | null; reason?: string; until?: string; anyway?: boolean }[] = [];
    // The answers since the last session began: written at the head of the next session's log.
    const gateTrail: GateRecord[] = [];
    // The Strom app opened to follow the run (--follow): once, when its first session starts.
    let followed = false;
    // What the time between one session's "■" and the next one's "▶" went to (before the first: since the run began),
    // step by step, at the head of the next session's log; and what the time after a session's agent ended went to,
    // in its own (K071: tens of seconds to minutes on a big research, nothing said what).
    const between = new Stretch();
    let firstSession = true;
    let laterSaid: number | undefined;
    // Why the run stopped: a code for the exit status and for data, words for the user (their language — the run's
    // --lang or STROM_LANG before the tree's own, as for every command)
    const lang = ctx.settings.lang(Tree.open(root, runEnv).config).value;
    type Stop = "done" | "tasks" | "sessions" | "user" | "time" | "empty" | "asleep" | "web" | "later" | "archive" | "problems" | "denied" | "denied.codex" | "limit" | "auth" | "model" | "failed" | "gate" | "gate.error" | "gate.declined" | "gate.cap" | "brief";
    // The plan's limits as the agent said them last (Claude Code), for the gate; and the window a cap of the gate holds.
    let lastLimits: AgentLimit[] | undefined;
    let watch: GateAnswer["watch"];
    // tasks another agent took between reading the queue and starting the session (core/session.ts TaskTaken): each
    // time the next free one, the gate not asked again for it — a bound only against a loop nobody would see end
    let collisions = 0;
    let retaken = false;
    // the restricted archives the run waits for (spec 127 K2.3): in their queues while it waits, left when it ends
    const queued = new Set<string>();
    // the tasks the run left for now because their site's pages are used up here: said once each
    const webSaid = new Set<string>();
    const runShared = ctx.settings.shared()?.value;
    const leaveQueues = () => {
      for (const site of queued) if (runShared) leaveQueue(runShared, site, root);
      queued.clear();
    };
    let stopCode: Stop = "done";
    let stopValues: Record<string, string | number> = {};
    // what the run's end says besides why it stopped (1207 N1): the task whose fetch brought nothing after the run took
    // it up again FETCH_RESUMES_MAX times, and the tasks parked as their sessions recorded nothing
    let fetchGaveUp: string | undefined;
    const parkedIdle: string[] = [];
    // the tasks parked as their brief could not be made (K080): all of the run, and those in a row (their reasons)
    const unprepared: string[] = [];
    let unpreparedRow: { task: string; why: string }[] = [];
    // the session begun whose agent has not started yet: closed if the run ends with an error before it does
    let preparing: string | undefined;
    // Why the run stopped in the user's words.
    const reasonOf = (): string =>
      historyOnly && stopCode === "empty" ? ui(lang, "ui.run.stop.history") : placesOnly && stopCode === "empty" ? ui(lang, "ui.run.stop.places") : stopCode === "empty" && stopValues.common ? ui(lang, "ui.run.stop.empty.line", stopValues) : ui(lang, (stopCode === "model" && stopValues.agent === "codex" ? "ui.run.stop.model.codex" : `ui.run.stop.${stopCode}`) as UIKey, stopValues);
    // the task picked and not yet started when the run ends (a gate, the time, a limit): its end says it (A2)
    let nextUp: string | undefined;
    // The first Ctrl-C while a session works: it is asked to finish (the agent writes down what it found and closes
    // it), then the run stops — no next session. Ctrl-C again, a closed terminal, a shutdown: stop the agent now,
    // close its session, give the task back. (Windows: the console stops the agent itself — now.)
    const stop = new AbortController();
    let releaseTurn = () => {};
    let atWorkOn: string | undefined;
    // the task the session at work is on, as said when a stop is asked (spec 157 K3.3)
    let atWorkTask: { id: string; what: string } | undefined;
    let finishing = false;
    const onSignal = (sig: NodeJS.Signals) => {
      if (stop.signal.aborted) process.exit(130); // a third Ctrl-C: at once
      if (sig === "SIGINT" && atWorkOn && !finishing && OWN_GROUP && !opts.interactive) {
        finishing = true;
        askFinish(root, atWorkOn, "user");
        runState.stop("finish");
        out(`\n${ui(lang, "ui.run.finishing", { session: atWorkOn })}`);
        return;
      }
      out(`\n${ui(lang, "ui.run.stopping")} (${sig})`);
      stop.abort();
    };
    const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM", "SIGHUP"];
    for (const sig of signals) process.on(sig, onSignal);
    // A stop asked of the run from elsewhere (the Strom app, strom run stop): "stop" — the task at work is finished,
    // no next one starts; "finish" — the session at work is asked to finish too (the agent writes down what it found).
    // A run that waits (its gate, the plan's limit, an archive) ends at once. Read about every second; the agent is
    // never stopped by it.
    let stopAsked: RunStop | undefined;
    const held = new AbortController();
    const stopWaits = AbortSignal.any([stop.signal, held.signal]);
    const lookStop = () => {
      const how = runStopAsked(root, worker);
      if (!how || how === stopAsked) return;
      out(`\n${atWorkTask ? ui(lang, how === "finish" ? "ui.run.asked.finish.task" : "ui.run.asked.stop.task", { task: atWorkTask.id, what: atWorkTask.what }) : ui(lang, how === "finish" ? "ui.run.asked.finish" : "ui.run.asked.stop")}`);
      stopAsked = how;
      runState.stop(how);
      if (how === "finish" && atWorkOn && !finishing) {
        finishing = true;
        askFinish(root, atWorkOn, "user");
      }
      held.abort();
    };
    const watching = setInterval(lookStop, STOP_POLL_MS);
    watching.unref();
    // the run ended as it should (not by an error): why it ended, for the Strom app (.strom/lines/ended.json)
    let ended = false;
    // what follows each session beside the next task
    const afterRun = new AfterRun();
    const older = olderBeside(root);
    if (older.length) out(ui(lang, "ui.run.older", { versions: older.join(", ") }));
    if (beside.length) out(ui(lang, "ui.run.others", { since: new Date(beside[0]!.since).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }) }));
    if (line) out(ui(lang, "ui.run.line", { name: line.name, research: line.id }));
    // a run of a strom that knows no lines beside a run of one: it may take this line's tasks (each task stays held)
    const noLines = line ? runsWithoutLines(root, worker) : [];
    if (noLines.length) out(ui(lang, "ui.run.line.older", { versions: [...new Set(noLines.map((w) => w.version ?? "< 1.25"))].join(", ") }));
    // the sessions of runs gone, taken over before the first turn (their records get the session that takes the work over)
    const gone: Taken[] = [];
    try {
      between.step("start");
      {
        const tree = Tree.open(root, runEnv);
        assertIntact(tree);
        const files = syncAgentFiles(tree);
        if (files.length) tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
        // A session of a run that is no longer at work: the run was killed or the computer went down.
        // Close it; its task goes back to the queue. (The sessions of other runs at work stay theirs.)
        // (taken over as any session whose process is gone, core/session.ts takeOver: its task's note says so, the record
        // gets the session that takes the work over, and its agent, should it live on, is refused its writes)
        for (const s of openSessions(tree).filter((x) => x.runner && !runAlive(root, x))) {
          gone.push(takeOver(tree, s, lifeOf(tree, s), "run", Date.now(), phrase(tree.lang, "session.run")));
          commitNow(tree, `${s.id} interrupted: its run had stopped`);
          out(ui(lang, "ui.run.gone", { session: s.id, back: s.task ? ui(lang, "ui.run.back", { task: s.task }) : "" }));
        }
      }
      // the tree for the app a run killed meanwhile left unwritten
      if (appGedOwed(root)) {
        const cfg = Tree.open(root, runEnv).config;
        if (ctx.settings.gedcomFor(cfg).includes("strom")) await afterRun.begin({ root, env: runEnv, app: { version: ctx.settings.stromVersion(cfg) }, tidy: false }, () => {});
      }
      between.step("agent setup");
      const bin = shimDir(Tree.open(root, runEnv), { pin: true });
      // How the agent is let work, said once: browser tools for whose sites, and a loosening the user chose.
      // Browser tools only for the archives this tree works with (the plugins folder is shared by every tree).
      const browser = runnerId === "claude" ? treeBrowserConnectors(Tree.open(root, runEnv), ctx.settings.shared()?.value) : [];
      const permissions = ctx.settings.agentPermissions();
      for (const c of browser) out(ui(lang, "ui.run.browser", { name: c.manifest.title ?? c.name, hosts: c.manifest.hosts.join(", ") }));
      // agent.browser always (the user's choice): the browser in every session, for the research's archives
      const web = runnerId === "claude" ? agentBrowser(Tree.open(root, runEnv), ctx.settings.shared()?.value) : undefined;
      if (web?.always) out(ui(lang, "ui.run.browser.always", { hosts: web.hosts.length ? web.hosts.join(", ") : "–" }));
      if (browser.length && /haiku/i.test(models.lead ?? "")) out(ui(lang, "ui.run.browser.model", { model: models.lead! }));
      // Archives through the browser with an agent that has no browser tools, or without the extension: said before it starts.
      const browserSays = browserNote(ctx, Tree.open(root, runEnv), runnerId);
      if (browserSays) out(browserSays);
      // An archive strom keeps stricter than strom's list of its terms (by hand only: no browser there, its images the
      // person's): said once, with what holds it and who decides — never changed here
      const floorTree = Tree.open(root, runEnv);
      for (const n of floorNotes(ctx.env, { tree: floorTree, ...(ctx.settings.shared()?.value ? { shared: ctx.settings.shared()!.value } : {}) }).filter((x) => treeNames(floorTree, x.host))) out(`· ${floorLine(lang, n)} ${floorWhat(lang, n)}`);
      if (permissions === "full") out(ui(lang, "ui.run.full"));
      if (gateOff) out(ui(lang, "ui.run.gate.off"));
      const settingsLine = agentSettingsLine(lang, said, (p) => ctx.display(p));
      if (settingsLine) out(settingsLine);
      // The gate holds a run that goes on by itself (--loop, --until). Tasks the user starts themselves (one, --max n,
      // --task) are their choice: the gate is asked once, and when it would not start, the user decides.
      const gateHolds = Boolean(opts.loop || until);
      let gateAnswered = false;
      // how the gate is asked (before each session, once, its cap) is said in its first answer's line, never a line of its own
      let gateTold = false;
      let capTold = false;
      // the turn at the gate of this computer's runs of the agent (core/machine.ts): held from the gate's question until
      // the session it let go has begun
      let turn: (() => void) | undefined;
      releaseTurn = () => {
        turn?.();
        turn = undefined;
      };
      // Claude Code not logged in — of a folder said outright (CLAUDE_CONFIG_DIR, agent.claudeConfigDir, found 2026-11-03)
      // or its own default one (K040) —: no session would work, said before the first one with how to log in
      const loggedOut = runnerId === "claude" && claudeLoggedIn(runEnv, runner.command, "run") === false;
      if (loggedOut) {
        stopCode = "auth";
        stopValues = { command: claudeLoginCommand(runEnv) };
      }
      // The fetches in the background this run's sessions started (of one task: `of`), at work now: the run never ends
      // while one is at work and nothing else is left, nor takes their task up before it ended — it waits for it (an
      // archive's limit: the images come after it), then the task again (1207: a run of one session ended at once,
      // its fetch stopped with nothing, the task parked).
      const ownFetches = (of?: string): ActiveFetch[] => activeFetches(root).filter((f) => f.background && f.worker === worker && f.task && (of === undefined || f.task === of));
      // the task taken up again next, its fetch ended (or ending): FETCH_RESUMES_MAX at most beyond the sessions asked
      let resume: string | undefined;
      let resumes = 0;
      // the tasks handed over by a session without the browser, taken up again with it: each once in a run
      const handedToBrowser = new Set<string>();
      // the agent's settings let its browser tools in (written at the run's start, else before the first session with them)
      let browserAllowed = !!web?.on;
      /** Wait for the fetches (`of` a task, else any of this run's) to end: false when the run stops meanwhile (stopCode set). */
      const waitFetches = async (of?: string): Promise<boolean> => {
        const now = ownFetches(of);
        if (!now.length) return true;
        const until_ = Math.max(0, ...now.map((f) => f.waitUntil ?? 0));
        const f = now[0]!;
        const values = { task: f.task ?? "", book: f.recordset, n: f.registered, of: f.images.length, at: until_ > Date.now() ? ui(lang, "ui.run.fetch.until", { at: clockUp(until_) }) : "" };
        out(ui(lang, "ui.run.fetch.wait", values));
        // the fetch needs the network: the computer stays awake (keepAwake as at work)
        if (until_ > Date.now()) markPaused(root, worker, { until: new Date(until_).toISOString(), reason: ui(lang, "ui.run.fetch.why", values) });
        try {
          while (ownFetches(of).length) {
            lookStop();
            if (stop.signal.aborted || finishing || stopAsked) {
              stopCode = "user";
              return false;
            }
            if (until && Date.now() > until) {
              stopCode = "time";
              return false;
            }
            await pause(FETCH_POLL_MS, stopWaits);
          }
        } finally {
          markPaused(root, worker, undefined);
        }
        return true;
      };
      for (let i = 0; i < (loggedOut ? 0 : max); i++) {
        lookStop();
        releaseTurn();
        if (stop.signal.aborted || finishing || stopAsked) {
          stopCode = "user";
          break;
        }
        if (until && Date.now() > until) {
          stopCode = "time";
          break;
        }
        between.step("open");
        const tree = Tree.open(root, runEnv); // fresh: the agent wrote from other processes
        const research = researchOf(tree, opts.research);
        between.step("taken over");
        // Other agents may be at work in this tree (conversations): never their tasks — the sessions whose holder gave
        // no sign of life for task.hold (or whose process ended) taken over first, their tasks free again (spec 127).
        const lapsed = takeOverLapsed(tree, runnerId);
        const tookOver = [...gone.splice(0), ...lapsed];
        for (const t of lapsed) if (t.task) out(ui(lang, t.reason === "dead" ? "ui.run.tookOver.dead" : "ui.run.tookOver", { session: t.session, task: t.task, minutes: t.minutes }));
        if (lapsed.length && tree.uncommitted().length) commitNow(tree, `${lapsed.map((t) => t.session).join(", ")} taken over: no sign of life`);
        between.step("others");
        const others = othersAtWork(tree, tree.env, runnerId).tasks;
        // The tasks of history the experiment asks for (core/pastevents.ts), made before the queue is read.
        // (and the places another research on this computer maps so, taken: core/placeadopt.ts)
        // images the person saved for waiting tasks (the bridge not running): registered, the tasks they complete back
        between.step("saved images");
        if (takeSaved(tree, ctx.settings.shared()?.value, ctx.settings.downloads()).length && tree.uncommitted().length) commitNow(tree, "Images saved for waiting tasks");
        // a download its session left running that stopped since: a try that saved nothing (core/saveagain.ts)
        if (!firstSession) resumeStoppedSaves(tree, Date.now(), { taken: true });
        // the agent's browser there since (or the time to ask the person for one come): its tasks back (core/putaside.ts)
        if (!firstSession) {
          wakeSettled(tree, ctx.settings.shared()?.value);
          settlePutOff(tree);
        }
        // tasks an older strom raised in a line for people outside it: off the line before its next task is taken
        if (releaseAfterDeath(tree).length && tree.uncommitted().length) commitNow(tree, "Tasks about people outside their line taken off it");
        between.step("history tasks");
        raiseHistoryTasks(tree, ctx.settings.shared()?.value, ctx.settings);
        between.step("house tasks");
        raiseHouseTasks(tree, ctx.settings);
        // a search for a house's picture with no point of the house: strom looks it up by its street and number itself;
        // nothing found — done with no session (spec 145 T17). The network outside the lock, a few houses a time.
        between.step("house pictures");
        if (runShared) {
          const addr = await houseAddressStep(tree, { shared: runShared, env: runEnv, privatePictures: ctx.settings.privatePictures(tree.config) });
          if (addr.closed.length) out(ui(lang, "ui.run.house.noplace", { tasks: addr.closed.join(", ") }));
          if (tree.uncommitted().length) commitNow(tree, "Pictures of houses looked up by their street and number");
        }
        between.step("places task");
        keepPlacesTask(tree);
        between.step("commit");
        if (tree.uncommitted().length) commitNow(tree, "Tasks of the history of the places");
        // tasks a change of the tree marked (spec 194 Q3): from AUTO_REVIEW_FROM with no proposal, one run of the agent
        // proposes (or decides, where the person lets it) first (the tree alone) — never with tasks picked, a line, the history or the places alone
        between.step("review");
        if (!picked.length && !historyOnly && !placesOnly && opts.research === undefined) {
          const auto = autoReviewRun(tree);
          if (auto) {
            out(ui(lang, auto.decides ? "ui.taskreview.auto.agent" : "ui.taskreview.auto", { task: auto.task.id, n: auto.tasks.length }));
            if (tree.uncommitted().length) commitNow(tree, `Tasks to look at again: ${auto.task.id} first`);
          }
        }
        between.step("held archives");
        // Working alone: now and then a story's turn (in a conversation the user leads); the tasks of history after the
        // research, and now and then one of them first — how often is experiments.historyPace (core/pastevents.ts
        // historyTurn), or with --history those alone in their order; the gate, if any, decides whether a session starts at all.
        // the restricted archives another session (of any research here) holds now: their tasks left out (spec 127 K2.3)
        const me: Holder = { tree: root, by: "run", pid: process.pid };
        const held = heldSites(runShared, me, tree.env);
        const archiveOut: ArchiveSkip[] = [];
        const onHeld = (t: Task): boolean => {
          const site = heldSiteOfTask(tree, t, held);
          if (site && !archiveOut.some((k) => k.task === t.id)) archiveOut.push(archiveSkip(t.id, site, held.get(site)!, root));
          return !!site;
        };
        // the sites whose pages for the agents' web tools are used up on this computer (core/webfull.ts): the tasks whose
        // work goes there left for now — a session on one would be refused its first page and wait for nothing
        between.step("web limits");
        const webFull = fullWebSites(tree, runShared);
        const webIn = webFull.size ? webFullInputs(tree, runShared) : undefined;
        const webOut = new Map<string, WebFull>();
        const onWebFull = (t: Task): boolean => {
          const f = webIn && webFullOfTask(tree, t, webFull, webIn);
          if (!f) return false;
          webOut.set(t.id, f);
          if (!webSaid.has(t.id)) {
            webSaid.add(t.id);
            out(ui(lang, "ui.run.skip.web", { task: t.id, site: f.site, at: clockUp(f.until) }));
          }
          return true;
        };
        // the lines other runs hold (spec 126): a run of a line takes its line's work and shared work no run's line is;
        // a run of the whole queue leaves every line with a run of its own
        const lineOk = lineRunFilter(tree, line?.id, worker);
        // the tasks whose fetch in the background (this run's) is at work: left until it ended
        const fetchingFor = new Set(ownFetches().map((f) => f.task!));
        const freeOf = (busy: Set<string>) =>
          placesOnly
            ? tree.list<Task>("task").find((t) => t.origin === PLACES_IDENTIFY_ORIGIN && (t.state === "open" || t.state === "doing") && !busy.has(t.id))
            : taskQueue(tree, { ...(research ? { research: research.id } : {}), strategy: ctx.settings.strategy(tree.config), ...(historyOnly ? { history: "only" as const } : RUN_TURNS) }).find((t) => !busy.has(t.id) && !fetchingFor.has(t.id) && lineOk(t) && !onHeld(t) && !onWebFull(t));
        const free = () => freeOf(others);
        between.step("queue");
        let task: Task | undefined;
        const resumed = resume ? tree.get<Task>(resume) : undefined;
        resume = undefined;
        if (resumed && (resumed.state === "open" || resumed.state === "doing") && !others.has(resumed.id)) task = resumed;
        else if (placesOnly) {
          task = tree.list<Task>("task").find((t) => t.origin === PLACES_IDENTIFY_ORIGIN && (t.state === "open" || t.state === "doing") && !others.has(t.id));
          if (!task) {
            stopCode = "empty";
            break;
          }
        } else if (i < picked.length) {
          task = tree.get<Task>(picked[i]!);
          const left = !task || !["open", "doing", "parked", "waiting"].includes(task.state) ? task?.state : others.has(task.id) ? "held" : undefined;
          if (left) {
            out(ui(lang, left === "held" ? "ui.run.skip.held" : "ui.run.skip", { task: picked[i]! }));
            continue;
          }
          // a task the user named whose archive another session uses now: left out, as one another works on
          const site = task && heldSiteOfTask(tree, task, held);
          if (site) {
            out(ui(lang, "ui.run.skip.archive", { task: picked[i]!, site }));
            continue;
          }
        } else task = free();
        // nothing in the queue now, but one or two marked tasks outside it: where the agent decides them they do not stay
        // there (spec 194 K6.5) — a run of them, each task only once for a change (never a loop)
        if (!task && !picked.length && !historyOnly && !placesOnly && opts.research === undefined) {
          const auto = autoReviewRun(tree, { idle: true });
          if (auto) {
            out(ui(lang, "ui.taskreview.auto.agent", { task: auto.task.id, n: auto.tasks.length }));
            if (tree.uncommitted().length) commitNow(tree, `Tasks to look at again: ${auto.task.id} first`);
            task = free();
          }
        }
        if (!task && research) {
          between.step("frontier");
          applyFrontier(tree, research);
          task = free();
        }
        between.step("wait");
        if (!task && fetchingFor.size && !placesOnly) {
          // nothing else now but tasks whose fetch in the background is at work: waited for, then the queue again
          if (!(await waitFetches())) break;
          i--; // this was no session
          continue;
        }
        if (!task) {
          // Nothing now, but work whose archive is left alone for a while (it went silent, or asked to slow down): it
          // comes back by itself then. A run that goes on by itself (--loop, --until) waits for that time — no session
          // spent on being told so, nothing sent meanwhile; one the user started for a session or a few ends and says
          // when. Tasks the user named are never held.
          const back = i < picked.length || historyOnly ? undefined : nextAwake(tree, { ...(research ? { research: research.id } : {}), strategy: ctx.settings.strategy(tree.config) }, others);
          // Nothing now but tasks whose site's pages for the agents' web tools are used up here: the run waits for the
          // first of them to have enough free (no agent, nothing asked of any archive) — a run that goes on by itself;
          // one that ends before then, or one the user started for a session or a few, ends and says when.
          const web = i < picked.length ? undefined : [...webOut.values()].sort((a, b) => a.until - b.until)[0];
          if (web && !(back && back.until < web.until)) {
            const at = web.until + 1000; // its oldest page out of the window, and a second for the clock
            const values = { site: web.site, at: clockUp(web.until) };
            if (gateHolds && !(until && at > until)) {
              out(ui(lang, "ui.run.web.wait", values));
              stopAwake(); // nothing to do meanwhile: the computer may sleep
              markPaused(root, worker, { until: new Date(at).toISOString(), reason: ui(lang, "ui.run.web.why", values) });
              try {
                await pause(at - Date.now(), stopWaits);
              } finally {
                markPaused(root, worker, undefined);
              }
              stopAwake = keepAwake(ctx.env);
              if (stop.signal.aborted || finishing || stopAsked) {
                stopCode = "user";
                break;
              }
              i--; // this was no session: the queue again, as it is then
              continue;
            }
            stopCode = "web";
            stopValues = values;
            break;
          }
          if (back) {
            const at = back.until + 1000; // its time off over, and a second for the clock
            const values = { host: back.host, at: clockUp(back.until) };
            if (gateHolds && !(until && at > until)) {
              out(ui(lang, "ui.run.asleep.wait", values));
              stopAwake(); // nothing to do meanwhile: the computer may sleep
              markPaused(root, worker, { until: new Date(at).toISOString(), reason: ui(lang, "ui.run.asleep.why", values) });
              try {
                await pause(at - Date.now(), stopWaits);
              } finally {
                markPaused(root, worker, undefined);
              }
              stopAwake = keepAwake(ctx.env);
              i--; // this was no session: the queue again, as it is then
              continue;
            }
            stopCode = "asleep";
            stopValues = values;
            break;
          }
          // Nothing else left but tasks whose restricted archive another session uses: the run waits for it, in its queue
          // (the one waiting longest goes first once it is let go), outside every lock, at most archive.wait — then it
          // stops and says so. Nothing is asked of the archive meanwhile.
          if (archiveOut.length && runShared && i >= picked.length && !historyOnly) {
            const sites = [...new Set(archiveOut.map((k) => k.site))];
            const first = archiveOut[0]!;
            const waits = sites.map((site) => joinQueue(runShared, site, me));
            for (const site of sites) queued.add(site);
            const since = Math.min(...waits.map((w) => Date.parse(w.since)));
            const limit = () => Math.min(...sites.map((site) => Date.parse(joinQueue(runShared, site, me).since))) + archiveWaitMs(tree.env);
            const values = { site: first.site, at: clockUp(Math.min(limit(), first.until)), minutes: Math.round(archiveWaitMs(tree.env) / 60_000) };
            const free = () => sites.some((site) => siteFor(runShared, site, me, tree.env).ok);
            if (!free() && Date.now() < limit() && !(until && Date.now() > until)) {
              out(ui(lang, "ui.run.archive.wait", values));
              stopAwake();
              markPaused(root, worker, { until: new Date(Math.min(limit(), until || Infinity)).toISOString(), reason: ui(lang, "ui.run.archive.why", values), archive: first.site, since: new Date(since).toISOString(), kind: "archive" });
              try {
                while (!free() && Date.now() < limit() && !(until && Date.now() > until) && !stop.signal.aborted && !finishing && !stopAsked) await pause(ARCHIVE_POLL_MS, stopWaits);
              } finally {
                markPaused(root, worker, undefined);
              }
              stopAwake = keepAwake(ctx.env);
            }
            if (free() && !stopAsked) {
              i--; // this was no session: the queue again, as it is then (the archive is taken with its task)
              continue;
            }
            if (stop.signal.aborted || finishing || stopAsked) {
              stopCode = "user";
              break;
            }
            if (until && Date.now() > until) {
              stopCode = "time";
              break;
            }
            leaveQueues();
            stopCode = "archive";
            stopValues = values;
            break;
          }
          // Nothing now but tasks put aside until their images are tried again through the browser (core/saveagain.ts): a
          // run that goes on by itself waits for the first of them, looking at the queue meanwhile (what the user or a
          // closing session adds goes first); one the user started for a session or a few ends and says when.
          const later = i < picked.length || historyOnly || placesOnly ? undefined : nextAgain(tree, research ? { research: research.id } : {}, others);
          if (later !== undefined) {
            const values = { at: clockUp(later) };
            if (gateHolds && !(until && later > until)) {
              if (laterSaid !== later) out(ui(lang, "ui.run.later.wait", values));
              laterSaid = later;
              stopAwake(); // nothing to do meanwhile: the computer may sleep
              markPaused(root, worker, { until: new Date(later).toISOString(), reason: ui(lang, "ui.run.later.why", values) });
              try {
                await pause(Math.min(later + 1000 - Date.now(), LATER_LOOK_MS), stopWaits);
              } finally {
                markPaused(root, worker, undefined);
              }
              stopAwake = keepAwake(ctx.env);
              if (stop.signal.aborted || finishing || stopAsked) {
                stopCode = "user";
                break;
              }
              i--; // this was no session: the queue again, as it is then
              continue;
            }
            stopCode = "later";
            stopValues = values;
            break;
          }
          stopCode = "empty";
          // a line's tasks are done: how many there are of no line or of another one, for a run of the whole queue
          if (research) {
            const rest = lineRunFilter(tree, undefined, worker);
            const common = taskQueue(tree, { strategy: ctx.settings.strategy(tree.config), ...RUN_TURNS }).filter((t) => !others.has(t.id) && rest(t)).length;
            if (common) stopValues = { line: research.id, common };
          }
          break;
        }
        // a task whose fetch in the background (this run's) is at work (taken up again, or named by the user): its
        // session only once the fetch ended — then the turn again, everything read afresh
        if (ownFetches(task.id).length) {
          if (!(await waitFetches(task.id))) break;
          resume = task.id;
          i--; // this was no session
          continue;
        }
        // The user's condition, between sessions only: go on, wait and ask again, or stop — in a run that goes on by
        // itself. Tasks the user started themselves: asked once, and the user decides when it would not start.
        // A gate with a cap (the user's own hard stop, its answer's "watch") is asked before every session, also of the
        // tasks the user started: there only its hard stop counts, and no "start anyway" goes past it.
        between.step("gate");
        if (gate && (!gateAnswered || watch) && !retaken) turn = await gateTurn(runShared, runnerId, runEnv, worker, stop.signal);
        if (stop.signal.aborted) {
          stopCode = "user";
          break;
        }
        // The agent's plan used up, as another run of this computer met it (its mark in the shared folder, spec 126 U8):
        // no session of it begins here before the plan resets — a run that goes on by itself under a gate waits, as for
        // a limit of its own; one the user started ends saying when. Sessions other runs have at work go on.
        const marked = limitMark(runShared, runnerId, runEnv);
        if (marked) {
          releaseTurn();
          const at = Date.parse(marked.until);
          const values = {
            at: new Date(at).toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }),
            kind: marked.kind === "five_hour" || marked.kind === "seven_day" ? ` (${ui(lang, `ui.run.limit.${marked.kind}`)})` : "",
            by: marked.by,
          };
          out(ui(lang, "ui.run.limit.here", values));
          if (gateHolds && (gate || gateOff)) {
            if (until && at > until) {
              stopCode = "time";
              break;
            }
            out(ui(lang, gate ? "ui.run.limit.wait" : "ui.run.limit.wait.off", values));
            stopAwake(); // nothing to do meanwhile: the computer may sleep
            markPaused(root, worker, { until: new Date(at).toISOString(), reason: ui(lang, "ui.run.limit.why", values), kind: "limit" });
            try {
              await pause(at - Date.now(), stopWaits);
            } finally {
              markPaused(root, worker, undefined);
            }
            stopAwake = keepAwake(ctx.env);
            i--; // this was no session: the gate next, with the queue as it is then
            continue;
          }
          stopCode = "limit";
          stopValues = { resets: ui(lang, "ui.run.stop.resets", { at: values.at }) };
          break;
        }
        nextUp = task.id;
        if (gate && (!gateAnswered || watch) && !retaken) {
          const facts = { tree: root, lang, agent: runnerId, model: models.lead, sessions: report.length, costUsd: report.reduce((a, r) => a + (r.costUsd ?? 0), 0), nextTask: task.id, limits: lastLimits };
          const said = askGate(gate, runEnv, facts);
          const asked = gateRecord(gate, said, { ...facts, run: worker });
          const answer: (typeof gates)[number] = { at: asked.at, verdict: said.verdict, status: asked.status, ...(said.reason ? { reason: said.reason } : {}), ...(asked.until ? { until: asked.until } : {}) };
          gates.push(answer);
          // the run checked afterwards: each answer and what the run did in .strom/gate.log, and in the next session's log
          const noted = (then: NonNullable<GateRecord["then"]>) => {
            asked.then = then;
            recordGate(root, asked);
            gateTrail.push(asked);
          };
          const name = gate.manifest.title ?? gate.name;
          // what it answered, in one line (a wait the run keeps to says it in its own line below)
          const waits = gateHolds && said.verdict === "wait" && !said.hard && !(until && Date.now() + said.waitMs! > until);
          if (!waits) {
            // one line: what it answered, and the first time how it is asked (a cap: when it is first said)
            // a cap not reached, in a run started by hand: what it says now is its pace, which "start anyway" may go past
            const how = said.watch && !capTold ? (!gateHolds && !gateAnswered && said.verdict !== "go" && !said.hard ? "capunder" : "cap") : !gateTold ? (gateHolds ? "each" : "once") : undefined;
            out(gateSaid(lang, name, said, how));
            gateTold = true;
            if (said.watch) capTold = true;
          }
          watch = said.watch;
          if (said.hard && said.verdict !== "go") {
            noted("stop");
            stopCode = "gate.cap";
            stopValues = { name, reason: said.reason ?? "" };
            break;
          }
          if (!gateHolds && gateAnswered) {
            // asked again for its cap only: what else it says the user decided already — but a cap it cannot check stops
            if (said.verdict === "error") {
              noted("stop");
              stopCode = "gate.error";
              stopValues = { name, reason: said.reason ?? "" };
              break;
            }
            // its pace is not this run's (the person started it): only its hard stop counted — said so in the record
            if (said.verdict !== "go") asked.pace = true;
            noted("go");
          } else if (!gateHolds) {
            gateAnswered = true;
            if (said.verdict !== "go") {
              // the person's standing "start anyway" (run.gate.anyway start): in their terminal, one line instead of the question
              const standing = ctx.settings.runGateAnyway() === "start" && ctx.interactive && !isAgent(ctx.env);
              releaseTurn(); // the person decides, as long as it takes: the other runs ask their gates meanwhile
              if (standing) out(ui(lang, "ui.run.gate.anyway.standing", { name }));
              if (!standing && !(await startAnyway(ctx, name, gateReason(said, lang), lang))) {
                noted("stop");
                stopCode = "gate.declined";
                stopValues = { name, reason: gateReason(said, lang) };
                break;
              }
              answer.anyway = true;
              noted("anyway");
            } else noted("go");
          } else if (said.verdict === "stop" || said.verdict === "error") {
            noted("stop");
            stopCode = said.verdict === "stop" ? "gate" : "gate.error";
            stopValues = { name, reason: said.reason ?? "" };
            break;
          } else if (said.verdict === "wait") {
            const at = Date.now() + said.waitMs!;
            if (until && at > until) {
              noted("stop");
              stopCode = "time";
              break;
            }
            noted("wait");
            releaseTurn();
            out(ui(lang, "ui.run.gate.wait", { at: new Date(at).toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }), reason: said.reason ?? "" }));
            // nothing to do meanwhile: the computer may sleep
            stopAwake();
            // the Strom app shows the run paused until then, not at work
            markPaused(root, worker, { until: new Date(at).toISOString(), ...(said.reason ? { reason: said.reason } : {}) });
            try {
              await pause(at - Date.now(), stopWaits);
            } finally {
              markPaused(root, worker, undefined);
            }
            stopAwake = keepAwake(ctx.env);
            i--; // this was no session: ask again, with the queue as it is then
            continue;
          } else noted("go");
        }
        between.step("claim");
        let session: Session;
        try {
          // The queue is read outside the tree's lock (the gate waits outside it too): a run beside this one or a
          // conversation may have taken the task meanwhile — then the next free one, under the same lock, the gate not
          // asked again (core/session.ts claimTask). A task the user named: left out, as when held.
          // (the sessions taken over at this turn's start get the session that takes the work over)
          const want = { ...(research ? { research: research.id } : {}), runner: runnerId, ...(models.lead ? { model: models.lead } : {}), ...(said.effort ? { effort: said.effort } : {}), tookOver };
          const raced: ArchiveSkip[] = [];
          const claimed = i < picked.length ? claimTask(tree, { ...want, task }) : claimTask(tree, { ...want, prefer: task.id, next: freeOf, need: true, archiveHeld: raced });
          if (!claimed) {
            // all taken meanwhile: the queue again, as it is then — the tasks left for their archive are no collision
            // (the next turn reads which archives are held and waits for them if nothing else is left)
            if (raced.length) {
              retaken = true;
              i--;
              continue;
            }
            if (++collisions > 100) {
              stopCode = "empty";
              break;
            }
            out(ui(lang, "ui.run.skip.held", { task: task.id }));
            retaken = true;
            i--;
            continue;
          }
          for (const t of claimed.tookOver.slice(tookOver.length)) if (t.task) out(ui(lang, t.reason === "dead" ? "ui.run.tookOver.dead" : "ui.run.tookOver", { session: t.session, task: t.task, minutes: t.minutes }));
          if (claimed.instead) out(ui(lang, "ui.run.skip.held", { task: claimed.instead }));
          session = claimed.session;
          task = claimed.task!;
          nextUp = undefined;
          // waiting for an archive no more: out of its queue (the one taken left it already)
          leaveQueues();
        } catch (e) {
          if (e instanceof ArchiveHeld) {
            // a task the user named whose archive another took a moment ago: left out
            out(ui(lang, "ui.run.skip.archive", { task: task.id, site: e.site }));
            continue;
          }
          if (!(e instanceof TaskTaken) || ++collisions > 100) throw e;
          out(ui(lang, "ui.run.skip.held", { task: task.id }));
          retaken = true;
          if (i >= picked.length) i--;
          continue;
        }
        retaken = false;
        preparing = session.id;
        between.step("commit started");
        commitNow(tree, `${session.id} session started on ${task.id}`);
        // begun: the next run of this computer may ask its gate (the plan now counts this session)
        releaseTurn();
        // what the gate answered before it (the waits too), at the head of the session's log
        if (gateTrail.length) {
          try {
            fs.mkdirSync(path.join(root, ".strom", "runs"), { recursive: true });
            appendInto(path.join(root, ".strom", "runs", `${session.id}.log`), gateTrail.map(gateLogLine).join(""));
          } catch {
            // a log is no reason to stop the run
          }
          gateTrail.length = 0;
        }
        // the Strom app followed the research and its bridge ended without a word, or idle: on its address again
        between.step("revive");
        reviveLive(root, ctx.env, { work: true });
        revivePhone(ctx.env);
        // The Strom app follows it from the first session on — not while the run still waits for its gate.
        if (opts.follow && !followed) {
          followed = true;
          const { command, args: self } = stromLauncher();
          const app = spawnSync(command, [...self, "app", "--live"], { cwd: root, env: { ...ctx.env, STROM_APP_WAIT_MS: "0" }, encoding: "utf8", windowsHide: true, timeout: 60_000 });
          const said = `${app.stdout ?? ""}${app.stderr ?? ""}`.trim();
          if (said) out(said);
        }
        // When the agent is stopped: it knows (the brief, strom's reminders near the end), and gets a few minutes more to write down what it found.
        const deadline = Date.now() + minutes * 60_000;
        between.step("brief");
        let sites: ReturnType<typeof briefBrowser> | undefined;
        let brief: ReturnType<typeof buildBrief>;
        let agentsFile: string | undefined;
        try {
          // the browser only for a session whose task may need it (a story, a letter, a book served directly: none) —
          // and then the brief says how it is used
          sites = runnerId === "claude" ? briefBrowser(tree, ctx.settings.shared()?.value, session, task) : undefined;
          if (sites && !browserAllowed) {
            // an archive's way became the browser during the run: the agent's settings let its tools in from now on
            browserAllowed = true;
            const files = syncAgentFiles(tree);
            if (files.length) tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
          }
          // (no "No readers" for Codex's sandbox: this strom starts the session's readers outside it, its relay below)
          brief = buildBrief(tree, { task, session, budget, shared: ctx.settings.shared()?.value, deadline, browser: sites });
          const briefFile = path.join(root, ".strom", "briefs", `${session.id}.md`);
          fs.mkdirSync(path.dirname(briefFile), { recursive: true });
          writeInto(briefFile, brief.text);
          // the tree's scan reader, a subagent with the shell and the file reader only
          if (runnerId === "claude" && !opts.interactive) agentsFile = claudeAgentsFile(tree, session.started);
        } catch (e) {
          if (notOfTask(e)) throw e;
          // The brief of this one task cannot be made (K080): its session closed as interrupted, the task parked with the
          // reason, the next one taken — as a task whose sessions record nothing. Several in a row: a cause in common,
          // so the run ends and gives those tasks back.
          const why = truncate(((e as Error)?.message || String(e)).split("\n")[0]!.trim(), 200);
          appendLog(path.join(root, ".strom", "runs", `${session.id}.log`), `\n[strom] the brief of ${task.id} could not be made: ${(e as Error)?.stack ?? String(e)}\n`);
          const after = Tree.open(root, runEnv);
          const said = phrase(after.lang, "session.brief", { why });
          closeSession(after, after.get<Session>(session.id)!, { summary: said, next: "", interrupted: true, endedBy: "run" });
          preparing = undefined;
          if (after.get<Task>(task.id)?.state === "open") {
            update<Task>(after, task.id, "task", ({ parkedFor: _f, ...t }) => ({ ...t, state: "parked", parkedReason: said }), { op: "task.park", summary: `${task.id} park: its brief could not be made`, reason: said });
            unpreparedRow.push({ task: task.id, why: said });
          }
          if (!unprepared.includes(task.id)) unprepared.push(task.id);
          out(ui(lang, "ui.run.unprepared", { task: task.id, why }));
          const common = unpreparedRow.length >= MAX_UNPREPARED;
          if (common) {
            const back = unpreparedRow.filter((x) => {
              const t = after.get<Task>(x.task);
              return t?.state === "parked" && t.parkedReason === x.why;
            });
            for (const x of back)
              update<Task>(after, x.task, "task", ({ parkedReason: _r, ...t }) => ({ ...t, state: "open" }), { op: "task.wake", summary: `${x.task} back to the queue: the briefs of ${unpreparedRow.length} tasks in a row could not be made` });
            out(ui(lang, "ui.run.unprepared.back", { tasks: back.map((x) => x.task).join(", "), n: unpreparedRow.length }));
          }
          const committed = commitNow(after, `${session.id} interrupted: the brief of ${task.id} could not be made`);
          lookStop();
          if (common) {
            stopCode = "brief";
            stopValues = { why };
            break;
          }
          if (!committed) {
            stopCode = "problems";
            break;
          }
          if (stop.signal.aborted || finishing || stopAsked) {
            stopCode = "user";
            break;
          }
          stopValues = { why };
          if (i >= picked.length) i--; // no session of the run's: the next task
          continue;
        }
        unpreparedRow = [];
        // the session's log begins with what it runs with (a line of text among the agent's events)
        const runsWith = agentSettingsLine("en", said, (p) => ctx.display(p));
        if (runsWith) {
          const log = path.join(root, ".strom", "runs", `${session.id}.log`);
          fs.mkdirSync(path.dirname(log), { recursive: true });
          appendInto(log, `strom: ${runsWith}\n`);
        }
        between.end();
        try {
          appendLog(path.join(root, ".strom", "runs", `${session.id}.log`), `[strom] ${firstSession ? "before the first session" : "between sessions"}: ${between.line()}\n`);
        } catch {
          // a log is no reason to stop the run
        }
        firstSession = false;
        out(`${ui(lang, "ui.run.start.session", { session: session.id, task: task.id, what: truncate(task.what, 70) })} · brief ~${brief.total} tokens`);
        runState.step(ui(lang, "ui.run.start.session", { session: session.id, task: task.id, what: truncate(task.what, 70) }).replace(/^[\s▶■·]+/u, ""));
        const prompt =
          `You are the researcher in strom session ${session.id}. Below is the brief for your task. ` +
          "Work only through `strom` commands in this folder; record findings as you go; finish with `strom session close` as the brief says.\n\n" +
          brief.text;
        const kickoff = `You are the researcher in strom session ${session.id}. Run \`strom brief\` and follow it; work only through strom; finish with \`strom session close\`.`;
        const env = {
          ...prependPath(withoutAgentMarks(runEnv), bin),
          STROM_SESSION: session.id,
          // which agent strom runs in, should its sandbox hide the agent's own marks (core/which.ts)
          STROM_IN_AGENT: runnerId,
          // whether it has the browser: what it is told of an archive only a browser goes to (core/browsernext.ts)
          ...(runnerId === "claude" ? { [SESSION_BROWSER_ENV]: sites ? "on" : "off" } : {}),
          STROM_DEADLINE: new Date(deadline).toISOString(),
          STROM_MINUTES: String(minutes),
          // the model it works with, for what strom does inside the session (readers, the size of views) — as a
          // conversation gives it; also one given to this run only (--model)
          ...(models.lead ? { STROM_MODEL: models.lead } : {}),
          ...(effort ? { STROM_MODEL_EFFORT: effort } : {}),
          ...(opts.interactive ? {} : { STROM_NONINTERACTIVE: "1" }),
        };
        atWorkOn = session.id;
        atWorkTask = { id: task.id, what: truncate(humanTask(tree, task.what, lang), 80) };
        runState.session(session.id, task.id);
        // a finish asked while the session was being prepared: asked of it now
        if (stopAsked === "finish" && !finishing) {
          finishing = true;
          askFinish(root, session.id, "user");
        }
        const runLog = path.join(root, ".strom", "runs", `${session.id}.log`);
        // an agent in a sandbox that lets no agent start (Codex's below full): its readers started by this strom, outside
        // it (core/relay.ts) — taken away with the session
        const relay = readerRelay(sandboxOfRun(runnerId, permissions), root, session.id, env, ctx.settings.shared()?.value, runLog);
        preparing = undefined;
        let result = await runner.run({
          cwd: root,
          prompt,
          kickoff,
          env: relay ? { ...env, ...relay.env } : env,
          // Found again in the agent's list of sessions: the family, the line, the task.
          name: ["Strom", tree.config.name, line ? `${line.name} (${line.id})` : tree.get<Research>(task.research ?? research?.id ?? "")?.name, `${truncate(task.what, 50)} (${task.id})`].filter(Boolean).join(" · "),
          logFile: runLog,
          timeoutMs: minutes * 60_000,
          wrapUp: {
            ms: WRAP_UP_MS,
            prompt:
              `Time is up: strom stopped you at the session's limit (${minutes} min). You have ${WRAP_UP_MS / 60_000} minutes, no more. Do not open anything new: ` +
              "record in strom what you found and have not recorded yet (facts, sources, the images searched, in vain too), " +
              `then \`strom session close --continue --summary "…" --next "exactly where you stopped"\` (or finish the task, if it is done).`,
          },
          settingsFile: path.join(root, ".claude", "settings.json"),
          ...(agentsFile ? { agentsFile } : {}),
          shared: ctx.settings.shared()?.value,
          ...(models.lead ? { model: models.lead } : {}),
          ...(effort ? { effort } : {}),
          ...(opts.interactive ? { interactive: true } : {}),
          // the level for every agent (each maps it to its own switches); the browser and Remote Control are Claude Code's
          permissions,
          // working alone without the user's own add-ons (skills, plugins, MCP servers) unless they said otherwise
          ...(!opts.interactive && !ctx.settings.agentAddons(tree.config) ? { clean: true } : {}),
          // the browser only for a session whose task may need it (its sites above)
          ...(runnerId === "claude" ? { chrome: Boolean(sites), remote: ctx.settings.agentRemote() } : {}),
          ...(extra?.length ? { extraArgs: extra } : {}),
          onProgress: (l) => {
            out(`  · ${l}`);
            runState.step(l);
          },
          // its connection failed on the way (a passing network error): its session resumed after a wait
          onRecover: (r) => out(ui(lang, "ui.run.recover", { why: r.why, s: Math.round(r.waitMs / 1000), n: r.n, max: r.max })),
          // a tool it asked for and the agent did not load: said in the research language
          onMissingTools: (tools) => out(ui(lang, "ui.run.missingtools", { tools: tools.join(", ") })),
          // its use as it says it, per request where it can: the measure of the reading of scans (core/metrics.ts)
          ...usageOpt(tree, session.id, {
            agent: runnerId,
            key: calibrationKey(runnerId, viewModel(ctx.settings, runnerId, treeCfg, models.lead)),
            session: session.id,
            task: task.id,
            ...(models.lead ? { lead: models.lead } : {}),
            // the reasoning effort it runs with, and from where (the history split by it later, as by the model)
            ...(said.effort ? { effort: said.effort, effortFrom: said.effortFrom } : {}),
            ...(models.vision ? { vision: models.vision } : {}),
            ...(opts.interactive ? { interactive: true } : {}),
          }),
          // the pages and searches of its own web tools, from its stream (Claude Code's: its hook counts them, never twice)
          ...(runnerId !== "claude" ? webOpt(tree, { session: session.id, key: calibrationKey(runnerId, viewModel(ctx.settings, runnerId, treeCfg, models.lead)), agent: runnerId }) : {}),
          // the plan's limits as the agent says them: kept for the gate; at the cap's window nearly full (the user's cap),
          // the session is asked to finish — the agent writes down what it found before the limit cuts it off
          onLimits: (limits) => {
            lastLimits = limits;
            const hit = watch && limits.find((l) => l.kind === watch!.kind && l.used >= watch!.finish);
            if (!hit || finishAsked(root, session.id)) return;
            const used = Math.floor(hit.used * 100);
            askFinish(root, session.id, "limit", `${hit.kind === "seven_day" ? "week" : "five-hour window"} ${used} % used`);
            out(ui(lang, "ui.run.cap.finish", { session: session.id, used, kind: ui(lang, `ui.run.limit.${hit.kind}` as UIKey) }));
          },
          signal: stop.signal,
        }).finally(() => relay?.stop());
        atWorkOn = undefined;
        atWorkTask = undefined;
        runState.session(undefined);
        lastLimits = result.limits ?? lastLimits;
        between.restart();
        between.step("open");
        // Close what the agent left open, record the metrics, export, commit.
        const after = Tree.open(root, runEnv);
        between.step("close");
        let s = after.get<Session>(session.id)!;
        // taken over meanwhile (its agent gave no sign of life for task.hold — stopped, the computer asleep): its work
        // stays, the run goes on with the next free task
        const lost = s.state !== "open" ? readTaken(root, s.id) : undefined;
        if (lost) out(ui(lang, "ui.run.lost", { session: s.id, by: lost.by ?? "–" }));
        // strom itself refused to the agent (its permissions, its sandbox — said through any shell): kept with the
        // session's metrics, so the session is not counted against its task. strom first in the command — in any part
        // of it only where the agent refused the command whole before any of it ran (Codex's policy: deniedWhole); a
        // sandbox that refused `touch ../x` in `touch ../x && strom …` refused no strom
        const whole = new Set(result.deniedWhole ?? []);
        const stromDenied = result.denied?.filter((d, i) => deniedStrom(d, whole.has(i))).length ?? 0;
        if (stromDenied) result = { ...result, metrics: { ...result.metrics, stromDenied } };
        if (result.denied?.length) keepDenied(root, session.id, result.denied, whole);
        // cut off by the plan's limit: no failure of the agent, its task never parked for it
        if (result.outcome === "limit") result = { ...result, metrics: { ...result.metrics, limit: true } };
        // the agent closed the session itself and its process then failed by its exit code alone (OpenCode: 1 after its
        // last step ended normally, nothing else said wrong): done, the run goes on — the exit code kept in the log
        if (result.outcome === "error" && result.exitOnly && s.state === "closed") {
          appendLog(runLog, `\n[strom] the agent's process ended with exit code ${result.exitCode} after it closed the session (its last step ended normally, no error said) — taken as done\n`);
          out(ui(lang, "ui.run.exitOnly", { session: s.id, code: result.exitCode }));
          result = { ...result, outcome: "ok" };
        }
        // strom worked for the agent when it closed the session itself or recorded something
        const ranStrom = s.state !== "open" || sessionWrites(after, s.id) > 0;
        // the user asked it to finish (strom session finish, the Strom app's "finish and stop"): no next session
        // (asked by the plan's limit under the user's cap: the gate's cap ends the run before the next session, saying why)
        const askedToFinish = (finishAsked(root, s.id) && !finishByLimit(root, s.id)) || s.endedBy === "user";
        if (s.state === "open")
          s = closeSession(after, s, {
            // the plan's limit said as such (Codex's turn.failed), never as a crash
            summary:
              result.outcome === "stopped"
                ? phrase(after.lang, "session.user")
                : result.outcome === "limit"
                  ? phrase(after.lang, "session.limit", { resets: result.resumeAt ? ` (${result.resumeAt})` : "" })
                  : phrase(after.lang, "session.agent", { outcome: result.outcome }),
            next: "",
            interrupted: true,
            metrics: withReaders(result.metrics, s.metrics),
            endedBy: result.outcome === "stopped" ? "user" : "agent",
          });
        else update<Session>(after, s.id, "session", (x) => ({ ...x, metrics: withReaders(result.metrics, x.metrics) }), { op: "session.metrics", summary: `${s.id} metrics` });
        // the model it really ran on, as the agent said (an alias such as "opus" names no version)
        if (result.metrics.model && s.model !== result.metrics.model)
          s = update<Session>(after, s.id, "session", (x) => ({ ...x, model: result.metrics.model }), { op: "session.metrics", summary: `${s.id} model ${result.metrics.model}` });
        // A task that comes back again and again without anything being recorded
        // is stuck: park it (the user decides), work on the next one.
        const back = after.get<Task>(task.id);
        // strom refused to the agent in this task's sessions again and again (its sandbox): parked, the run goes on with
        // the next task — one such park at a time, until a session records something (deniedParkHolds); else the stop
        const refusedRow = !ranStrom && stromDenied && back?.state === "open" ? deniedSessions(after, task.id) : 0;
        const parkDenied = refusedRow >= MAX_DENIED_SESSIONS && !deniedParkHolds(after);
        if (parkDenied) {
          // Codex in its sandbox: what the run's stop would have said of it, with the park — also when the task was the
          // run's last and the run ends as done (K031)
          const codexSandbox = runnerId === "codex" && permissions !== "full";
          const why =
            `${refusedRow} sessions in a row: the agent's sandbox or permissions kept strom from the research — needs a look (strom task show ${task.id})` +
            (codexSandbox
              ? ". Codex's sandbox lets strom out only as a command of its own (the research's rules in .codex/rules/strom.rules, renewed by strom agents sync); on Windows .git stays closed inside it. Codex at the level without the sandbox, or another agent, is a choice in strom's settings"
              : "");
          // its images still to be saved through the browser: back by itself at their next time, until those are gone
          const images = stillUnsaved(after, back!);
          const again = images ? afterIdle(after, back!, images, { steps: ctx.settings.saveAgainMinutes(), now: Date.now() }) : undefined;
          update<Task>(after, task.id, "task", (t) => ({ ...t, state: "parked", parkedReason: why, parkedFor: "denied", ...(again?.how === "later" ? { parkedUntil: again.task.parkedUntil, postponed: again.task.postponed } : {}) }), {
            op: "task.park",
            summary: `${task.id} park: ${refusedRow} sessions strom was refused in`,
            reason: why,
          });
          out(ui(lang, "ui.run.parked.denied", { task: task.id, n: refusedRow }));
          if (codexSandbox) out(ui(lang, "ui.run.parked.denied.codex"));
        }
        const idle = back && back.state === "open" && !parkDenied ? idleSessions(after, task.id) : 0;
        // an archive that did not answer, known already to be down or met so by the session before: no second session for it
        const met = idle >= 1 ? silentArchive(after, task.id) : undefined;
        const early = !!met && idle < MAX_IDLE_SESSIONS && (knownSilent(after.list<Task>("task"), met.host) || silentInRow(after, met.host) >= MAX_IDLE_SESSIONS) && !permissionWait(after, back!, undefined, { queue: true }) && !stillUnsaved(after, back!);
        // its images wait for the person's decision about an archive: said, so the decision wakes it
        const decision = idle >= MAX_IDLE_SESSIONS ? permissionWait(after, back!, undefined, { queue: true }) : undefined;
        // images its browser did not save are still to come: put aside by their times alone, back by itself (core/saveagain.ts)
        const images = idle >= MAX_IDLE_SESSIONS && !decision ? stillUnsaved(after, back!) : undefined;
        const quiet = decision && askQuietUntil(after.env, decision.hosts, permissionQuestions(after.env)) !== undefined;
        const silent = early || (idle >= MAX_IDLE_SESSIONS && !decision && !images) ? met : undefined;
        const down = silent ? afterSilence(after, back!, { host: silent.host }, { steps: ctx.settings.saveAgainMinutes(), now: Date.now() }) : undefined;
        if (images) {
          const x = afterIdle(after, back!, images, { steps: ctx.settings.saveAgainMinutes(), now: Date.now() });
          const why = x.how === "hand" ? x.task.waitingOn! : x.task.parkedReason!;
          update<Task>(after, task.id, "task", () => x.task, {
            op: x.how === "hand" ? "task.wait" : "task.park",
            summary: x.how === "hand" ? `${task.id} wait: images ${images.images} of ${images.recordset} not saved through the browser in ${x.tries} tries` : `${task.id} put aside until ${x.until}: images ${images.images} of ${images.recordset} not saved through the browser (tries: ${x.tries})`,
            reason: `${idle} sessions in a row recorded nothing for it`,
          });
          out(`  · ${task.id}: ${why}`);
        } else if (down) {
          // the archive did not answer, its fetches say so: tried again by itself, one task for all of its (core/putaside.ts)
          const asks = down.x.how === "hand";
          update<Task>(after, task.id, "task", () => down.task, {
            op: asks ? "task.wait" : "task.park",
            summary: asks ? `${task.id} wait: ${silent!.host} did not answer, every try gone` : `${task.id} put aside until ${down.x.until}: ${silent!.host} did not answer (tries: ${down.x.tries})`,
            reason: `${idle === 1 ? "a session" : `${idle} sessions in a row`} recorded nothing for it`,
          });
          out(`  · ${task.id}: ${down.task.waitingOn ?? down.task.parkedReason!}`);
        } else if (idle >= MAX_IDLE_SESSIONS && quiet) {
          update<Task>(after, task.id, "task", (t) => underQuestion(after, t, decision!), { op: "task.park", summary: `${task.id} put aside: no browser for the agent at ${decision!.hosts.join(", ")}` });
          out(`  · ${task.id}: ${after.get<Task>(task.id)!.parkedReason!}`);
        } else if (idle >= MAX_IDLE_SESSIONS) {
          const why = idleParkReason(idle, task.id);
          update<Task>(after, task.id, "task", ({ parkedFor: _f, parkedUntil: _u, putOff: _p, ...t }) => ({ ...t, state: "parked", parkedReason: why, ...(decision ? { awaitsPermission: decision } : {}) }), {
            op: "task.park",
            summary: `${task.id} park: ${idle} sessions without a result`,
            reason: why,
          });
          out(ui(lang, "ui.run.parked", { task: task.id, n: idle }));
          if (!parkedIdle.includes(task.id)) parkedIdle.push(task.id);
        }
        between.step("frontier");
        if (research) applyFrontier(after, research);
        // on a large research these take minutes: said, so the session's last step does not look as if still at work
        out(ui(lang, "ui.run.wrapUp", { session: s.id }));
        between.step("gedcom");
        // the standard file here, for the commit; the one for the Strom app beside the next task (commands/afterrun.ts)
        const geds = ctx.settings.gedcomFor(after.config);
        const stromVersion = ctx.settings.stromVersion(after.config);
        if (geds.includes("standard")) writeTreeGed(after, { for: "standard", stromVersion, budgetMs: AFTER_SESSION_MS });
        const app = geds.includes("strom") ? { version: stromVersion, head: gitHead(root) } : undefined;
        if (app) oweAppGed(root);
        between.step("commit");
        const committed = commitNow(after, `${s.id} ${s.state}: ${truncate(s.summary ?? "", 60)} · ${geds.map((p) => after.relative(gedFile(after, p))).join(", ")}`);
        // the reading summed up here: the next brief stands on it
        between.step("summary");
        sumUp(after);
        // (the one of the session before is long done, as a rule)
        between.step("before done");
        const sessionLog = runLog;
        await afterRun.begin({ root, env: runEnv, ...(app ? { app } : {}), tidy: true }, (line) => {
          try {
            if (fs.existsSync(sessionLog)) appendLog(sessionLog, `\n[strom] ${line}\n`);
          } catch {
            // a log is no reason to stop the run
          }
        });
        between.end();
        try {
          appendLog(runLog, `\n[strom] after the session: ${between.line()}\n`);
        } catch {
          // a log is no reason to stop the run
        }
        // from "■" on: the time to the next session's "▶"
        between.restart();
        between.step("checks");
        // what it cost: the agent's own and its readers', both apart too
        const m = after.get<Session>(s.id)?.metrics ?? withReaders(result.metrics, s.metrics);
        const total = sessionCost(m);
        runState.sessions(report.length + 1);
        report.push({ session: s.id, task: task.id, outcome: result.outcome, ...(result.exitOnly && result.outcome === "ok" ? { agentExit: result.exitCode } : {}), ...(result.recovered ? { recovered: result.recovered } : {}), ...(result.denied?.length ? { denied: result.denied.length } : {}), ...(stromDenied ? { stromDenied } : {}), ...(s.summary ? { summary: s.summary } : {}), ...(total !== undefined ? { costUsd: total } : {}), ...(m.readersUsd !== undefined ? { agentUsd: m.costUsd ?? 0, readersUsd: m.readersUsd } : {}) });
        out(`■ ${s.id} ${s.state} · ${result.outcome}${costText(m) ? ` · ${costText(m)}` : ""}${s.summary ? ` · ${truncate(s.summary, 80)}` : ""}`);
        if (result.denied?.length) out(ui(lang, "ui.run.denied", { n: result.denied.length, what: result.denied.slice(0, 3).map((d) => truncate(d.split("\n")[0]!, 120)).join(" · ") }));
        // what strom's own hook refused (its web limits) is strom's, never the permissions'
        if (result.refused?.length) out(ui(lang, "ui.run.refused", { n: result.refused.length, per: ctx.settings.webPerHost(after.config), what: result.refused.slice(0, 3).map((d) => truncate(d.split("\n")[0]!, 120)).join(" · ") }));
        // --tasks: the task settled after its session (done, waiting, parked — by the run as stuck too —, dropped) counts
        // once; one given back to the queue does not
        if (tasksN !== undefined && SETTLED.includes(after.get<Task>(task.id)?.state ?? "open")) settled.add(task.id);
        if (!committed) {
          stopCode = "problems";
          break;
        }
        lookStop();
        if (stop.signal.aborted || finishing || askedToFinish || stopAsked) {
          stopCode = "user";
          break;
        }
        if (result.outcome === "limit") {
          // A run that goes on by itself under a gate: the limit that cut the session off is waited out — until it
          // resets as the agent said (a minute more, as the gate's), unknown: the gate asked again after a while —
          // then the gate decides the next session (K036). Not past --until; a run the user started ends saying when.
          // every other run of the agent on this computer begins no session before then (core/machine.ts)
          const now = Date.now();
          const known = limitResume(result, now);
          const at = known.at !== undefined ? known.at + limitReserve(ctx.env) : now + DEFAULT_WAIT_MS;
          markLimit(runShared, runnerId, runEnv, { until: at, by: worker, tree: root, kind: known.kind, now });
          if (gateHolds && (gate || gateOff)) {
            if (until && at > until) {
              stopCode = "time";
              break;
            }
            const values = {
              at: new Date(at).toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }),
              kind: known.kind ? ` (${ui(lang, `ui.run.limit.${known.kind}` as UIKey)})` : "",
            };
            out(ui(lang, known.at !== undefined ? (gate ? "ui.run.limit.wait" : "ui.run.limit.wait.off") : gate ? "ui.run.limit.unknown" : "ui.run.limit.unknown.off", values));
            stopAwake(); // nothing to do meanwhile: the computer may sleep
            // the Strom app shows the run paused until then, and why
            markPaused(root, worker, { until: new Date(at).toISOString(), reason: ui(lang, "ui.run.limit.why", values), kind: "limit" });
            try {
              await pause(at - Date.now(), stopWaits);
            } finally {
              markPaused(root, worker, undefined);
            }
            stopAwake = keepAwake(ctx.env);
            continue; // the gate next, with the queue as it is then
          }
          stopCode = "limit";
          stopValues = { resets: result.resumeAt ? ui(lang, "ui.run.stop.resets", { at: result.resumeAt }) : "" };
          break;
        }
        if (result.outcome === "auth") {
          stopCode = "auth";
          stopValues = { command: runnerId === "claude" ? claudeLoginCommand(runEnv) : runner.command };
          break;
        }
        // An agent that may not run strom can do nothing: stop, do not burn session after session.
        // A refused command that only starts with strom (strom … && sed …, a loop) is no such thing
        // when strom worked for it otherwise. (The plan's limit and a login gone come first: they ended the session,
        // the limit said with when it resets; a refusal is met again by the run after them.)
        if (!ranStrom && stromDenied && !parkDenied) {
          // Codex: its sandbox (strom out of it only as a command of its own, by the research's rules; on Windows .git
          // closed inside it) — said with what is the person's choice; nothing more is started, the task stays queued
          stopCode = runnerId === "codex" && permissions !== "full" ? "denied.codex" : "denied";
          break;
        }
        // the agent does not take its model: said with what to do, never only its raw error
        if (result.outcome === "error" && result.modelRejected) {
          stopCode = "model";
          stopValues = { model: models.lead ?? said.model ?? "—", agent: runnerId };
          break;
        }
        if (result.outcome === "error") {
          stopCode = "failed";
          stopValues = { detail: truncate(result.text, 120) };
          break;
        }
        // The task given back with its fetch in the background at work (the images come after an archive's limit), in
        // the run's last session: the run waits for the fetch, then takes the task up again — FETCH_RESUMES_MAX times
        // at most beyond the sessions asked; a run with more to do takes the task up again by its queue (1207)
        const fetchedFor = ownFetches().map((f) => f.task!).filter((t) => after.get<Task>(t)?.state === "open");
        const again = fetchedFor.includes(task.id) ? task.id : fetchedFor[0];
        if (i + 1 >= max && resumes < FETCH_RESUMES_MAX && again) {
          resumes++;
          resume = again;
          i--;
          continue;
        }
        // taken up again so many times, its fetch still at work with nothing yet: the run ends — said why, and where to look
        if (i + 1 >= max && again && resumes >= FETCH_RESUMES_MAX) fetchGaveUp = again;
        // The task handed over by a session without the browser (core/browsernext.ts): taken up again at once by one with
        // it — once in a run, beyond the sessions asked where this was the last (or a task the user named)
        const handed = sites === undefined && runnerId === "claude" && after.get<Task>(task.id)?.state === "open" ? browserNext(root, task.id) : undefined;
        if (handed && !handedToBrowser.has(task.id) && Object.values(handed.hosts).some((h) => h.by === session.id)) {
          handedToBrowser.add(task.id);
          resume = task.id;
          if (i + 1 >= max || i < picked.length) i--;
          continue;
        }
        // A tree check the user named (--task T, the Strom app's "now", spec 184 K3a) given back unfinished (the time
        // limit, --continue): taken up again at once, up to its estimate's sessions and one more in this run — not one
        // done, stopped (strom health stop) or put aside; held by another run meanwhile: left out, as any task named
        const named = task.id;
        if (picked.includes(named)) {
          const t = after.get<Task>(named);
          const most = t && (t.state === "open" || t.state === "doing") ? checkSessions(after, t) : undefined;
          if (most !== undefined && report.filter((r) => r.task === named).length < most) {
            resume = named;
            i--;
            continue;
          }
        }
        // --tasks: n tasks settled — the run ends
        if (tasksN !== undefined) {
          if (settled.size >= tasksN) {
            stopCode = "tasks";
            stopValues = { n: settled.size };
            break;
          }
        }
      }
      // --tasks: its sessions spent (2×n) before n tasks settled
      if (tasksN !== undefined && stopCode === "done") {
        stopCode = "sessions";
        stopValues = { n: settled.size, max };
      }
      // nothing done, as no brief could be made: an error, said so
      if (!report.length && unprepared.length && (stopCode === "done" || stopCode === "empty" || stopCode === "sessions")) stopCode = "brief";
      ended = true;
    } finally {
      // an error between a session's beginning and its agent's start: the session never left open, its task given back
      if (preparing) {
        try {
          const after = Tree.open(root, runEnv);
          const s = after.get<Session>(preparing);
          if (s?.state === "open") {
            closeSession(after, s, { summary: phrase(after.lang, "session.run"), next: "", interrupted: true, endedBy: "run" });
            commitNow(after, `${s.id} interrupted: the run ended with an error before its agent started`);
          }
        } catch {
          // the error that ends the run is the one to say; the session is taken over by the next run
        }
      }
      // both files current and nothing of the run at work once it says it ended
      await afterRun.settled();
      // the tree for the app not written: the run ended with an error, thrown once all of it is put away
      if (afterRun.failed) ended = false;
      releaseTurn();
      clearInterval(beating);
      clearInterval(watching);
      // the run's end, for the Strom app: why (runsEnded[]); its files go with its worker
      const endedAt = new Date().toISOString();
      const why = ended ? runEndOf(stopCode, !!stopAsked) : "error";
      recordEnded(root, { id: worker, research: line?.id ?? null, agent: runnerId, since: runSince, ended: endedAt, why, ...(models.lead ? { model: models.lead } : {}), effort: effort ?? "" });
      // and as it stays in the research (.strom/runs/<run>.end.json): why, in strom run's code and words too
      let words: string | undefined;
      try {
        words = ended ? reasonOf() : undefined;
      } catch {
        // its words are no reason to lose the record
      }
      const last = report.at(-1)?.task;
      recordRunEnd(root, {
        run: worker,
        research: line?.id ?? null,
        agent: runnerId,
        since: runSince,
        at: endedAt,
        why,
        stopCode: ended ? stopCode : "error",
        ...(words ? { reason: words } : {}),
        sessions: report.length,
        costUsd: report.reduce((a, r) => a + (r.costUsd ?? 0), 0),
        ...(last ? { lastTask: last } : {}),
        ...(ended && nextUp ? { nextTask: nextUp } : {}),
      });
      runState.end();
      for (const sig of signals) process.off(sig, onSignal);
      stopAwake();
      leave();
      leaveQueues();
      unpinShim(root);
    }
    if (afterRun.failed) throw afterRun.failed;
    // What the research now waits for from the user who started it.
    const waiting = waitingLines(Tree.open(root, runEnv), { shared: ctx.settings.shared()?.value, display: (p) => ctx.display(p) });
    const reason = reasonOf();
    return {
      text: lines(
        ui(lang, "ui.run.summary", { n: report.length, reason }),
        fetchGaveUp ? ui(lang, "ui.run.end.fetch", { task: fetchGaveUp, n: FETCH_RESUMES_MAX }) : undefined,
        parkedIdle.length ? ui(lang, "ui.run.end.idle", { tasks: parkedIdle.join(", "), n: MAX_IDLE_SESSIONS }) : undefined,
        unreadableLines(afterRun.unreadable, lang),
        waiting ? `\n${waiting}` : undefined,
      ),
      data: { sessions: report, stopped: reason, stop: stopCode, ...(fetchGaveUp ? { fetchGaveUp } : {}), ...(parkedIdle.length ? { parkedIdle } : {}), ...(afterRun.unreadable.length ? { unreadable: afterRun.unreadable } : {}), ...(unprepared.length ? { unprepared } : {}), ...(tasksN !== undefined ? { settled: [...settled] } : {}), ...(gate ? { gate: { name: gate.name, answers: gates } } : {}) },
      exitCode: ["failed", "problems", "auth", "model", "denied", "denied.codex", "gate.error", "brief"].includes(stopCode) ? 1 : 0,
    };
  },
  }),
);

register({
  path: ["run", "stop"],
  summary: "Ask a run to stop: the task at work is finished, no next one starts (--finish: its session finishes now)",
  group: "research",
  tree: true,
  description:
    "For the user (the Strom app asks the same): a run of strom run (its ID run-…, as the refusal of one run too many\n" +
    "and strom session list --open say it) is told to start no next session; its session at work goes on to the end of\n" +
    "its task. --finish: that session is asked to finish now as well (its agent writes down what it found and closes\n" +
    "it, as strom session finish). A run that waits (its gate, the plan's limit, an archive) ends at once. Nothing is\n" +
    "stopped by force; the run reads it within a second or two and says so in its terminal.",
  args: [{ name: "run", description: "the run's ID (run-…)", required: true }],
  options: [{ name: "finish", type: "boolean", description: "its session at work finishes now too (the agent writes down what it found)" }],
  examples: ["strom run stop run-12345-abc", "strom run stop run-12345-abc --finish"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const id = args[0]!;
    const runs = runsAtWork(tree.root).filter((w) => w.id.startsWith("run-"));
    if (!RUN_ID.test(id) || !runs.some((w) => w.id === id))
      throw new UsageError(runs.length ? `no run ${id} at work; at work: ${runs.map((w) => `${w.id}${w.research ? ` (${w.research})` : ""}`).join(", ")}` : `no run ${id} at work: no run works in this tree`, {
        code: "runs.unknown",
        params: { run: id },
        hint: "strom session list --open",
      });
    const how = askRunStop(tree.root, id, opts.finish ? "finish" : "stop", ctx.env.STROM_WORKER ?? "user");
    return {
      text: how === "finish" ? `${id}: asked to finish its session now and end` : `${id}: asked to finish its task and start no next one`,
      data: { run: id, stop: how },
    };
  },
});

/**
 * strom updated while a run worked (an agent's call in a session ran the new strom, which brought the research to its
 * format — tree.updated): the run ends, said so with the same run to start again — never the way back of a beta nor a
 * backup of another switch. The standard GEDCOM the session's end would have written is written first by the new
 * strom on disk, in a process of its own (output/tree.ged: quick, committed under the tree's lock as any export; the
 * Strom file with its images, which may take long, comes with the next run or the bridge). It failing changes nothing:
 * the next start exports, and the person is told so.
 */
function updatedDuringRun(def: CommandDef): CommandDef {
  return {
    ...def,
    run: async (ctx, input) => {
      try {
        return await def.run(ctx, input);
      } catch (e) {
        if (!(e instanceof StromError) || e.code !== "tree.updated") throw e;
        const root = ctx.openedRoot();
        const exported = root ? exportByStromOnDisk(root, ctx.env) : false;
        const again = commandAgain(def, input);
        const version = e.params?.version ?? "?";
        throw new StromError(
          `strom was updated to ${version} during this run and the research is already in its format: the run ended; the next start runs on the new version${exported ? "" : " and writes the export this run could not"}`,
          {
            hint: `start the run again: ${again}`,
            code: exported ? "tree.updated.run" : "tree.updated.run.later",
            params: { ...e.params, again },
            details: { ...(e.details as Record<string, unknown> | undefined), again, exported },
          },
        );
      }
    },
  };
}

/** The standard GEDCOM written by the strom on disk now (the launcher's path holds the new code): whether it was. */
function exportByStromOnDisk(root: string, env: Env): boolean {
  const { command, args } = stromLauncher();
  const { STROM_SESSION: _s, STROM_WORKER: _w, ...rest } = env;
  const r = spawnSync(command, [...args, "export", "gedcom", "--for", "standard"], { cwd: root, env: { ...rest, STROM_NONINTERACTIVE: "1" }, encoding: "utf8", windowsHide: true, timeout: 120_000 });
  return r.status === 0;
}

/** The command as it was started, from its options (the person's own, and the agent chosen for it): to start it again. */
function commandAgain(def: CommandDef, { opts, extra }: Input): string {
  const parts = ["strom", ...def.path];
  for (const name of [...(def.options ?? []).map((o) => o.name), "agent"]) {
    const v = opts[name];
    if (v === undefined || v === false) continue;
    if (v === true) parts.push(`--${name}`);
    else for (const x of Array.isArray(v) ? v : [v]) parts.push(`--${name}`, shellArg(x));
  }
  if (extra?.length) parts.push("--", ...extra.map(shellArg));
  return parts.join(" ");
}

/**
 * The gate this run asks (run.gate, or --gate), or none (--no-gate). Going round the user's gate is the user's
 * decision: an agent asks them (a window of the system); in the person's own terminal their yes (Enter says no) — a
 * terminal an agent opened round its markers goes round nothing by itself, nor does --yes there. A script of the
 * person's (no terminal) as before.
 */
async function runGate(ctx: Context, opts: Record<string, unknown>): Promise<Gate | undefined> {
  const set = ctx.settings.runGate();
  const asked = typeof opts.gate === "string" ? opts.gate : undefined;
  const consent = async (question: string, again: string, says: string) => {
    // --yes or --json in the person's terminal answers nothing: a window, else needs-input — as every consent there
    if (isAgent(ctx.env) || (ctx.io.tty && !ctx.interactive)) ctx.requireHuman(question, again, "run.gate", says);
    else if (ctx.interactive && !(await ctx.humanYes(says)))
      throw new StromError(ui("en", "ui.error.consent.refused"), { hint: `the user said no to: ${question}`, code: "consent.refused", params: { set: again } });
  };
  if (opts["no-gate"]) {
    if (set) await consent(`Let the agent work on its own without the gate "${set}"?`, "strom run --no-gate", ui(ctx.uiLang(), "ui.consent.gate.skip", { name: set }));
    return undefined;
  }
  const name = asked ?? set;
  if (!name) return undefined;
  // a cap that is no cap: said before anybody is asked
  checkGateSpec(name);
  if (asked && set && asked !== set) await consent(`Ask the gate "${asked}" instead of "${set}"?`, `strom run --gate ${asked}`, ui(ctx.uiLang(), "ui.consent.gate.set", { name: asked }));
  const shared = ctx.settings.shared()?.value;
  if (!shared) throw new StromError("no shared folder, so no gates", { hint: "strom setup" });
  ensureGatesDir(shared);
  return loadGate(shared, name);
}

/** Why the gate would not start, for the user: its own words, else what it answered. */
/** What the gate answered, in one line of the run's output (the research language): its word, why, its exit status. */
function gateSaid(lang: string, name: string, said: GateAnswer, how?: "each" | "once" | "cap" | "capunder"): string {
  const word =
    said.verdict === "wait"
      ? ui(lang, "ui.gate.test.wait", { at: new Date(Date.now() + said.waitMs!).toLocaleString(lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }) })
      : ui(lang, said.verdict === "go" ? "ui.gate.test.go" : said.verdict === "stop" ? "ui.gate.test.stop" : "ui.run.gate.noanswer");
  return ui(lang, "ui.run.gate.said", { name, how: how ? ui(lang, `ui.run.gate.how.${how}`) : "", word, reason: said.reason ? ` — ${said.reason}` : "", status: said.status === undefined || said.status === null ? "–" : String(said.status) });
}

function gateReason(said: GateAnswer, lang: string): string {
  return said.reason ?? ui(lang, said.verdict === "error" ? "ui.run.gate.noanswer" : said.verdict === "wait" ? "ui.run.gate.later" : "ui.run.gate.no");
}

/**
 * Tasks the user started themselves while the gate would not start: the user decides — on a terminal, a question;
 * asked by an agent, a window of the system (going round the user's condition is never the agent's decision). A run
 * nobody can ask keeps to the gate.
 */
async function startAnyway(ctx: Context, name: string, reason: string, lang: string): Promise<boolean> {
  const question = ui(lang, "ui.run.gate.anyway", { name, reason });
  // on a terminal the line just above says what the condition answered: the question alone, not said twice
  if (ctx.interactive && !isAgent(ctx.env)) return ctx.confirm(ui(lang, "ui.run.gate.anyway.here"), false);
  if (!isAgent(ctx.env)) return false;
  try {
    ctx.requireHuman(`Start the tasks although the condition "${name}" would not (${reason})?`, "strom run --no-gate", "run.gate", question);
    return true;
  } catch (err) {
    if (err instanceof NeedsConsentError) throw err; // nobody to ask: the user runs it themselves
    return false; // the user said no in the window
  }
}

/** How often a run waiting for a restricted archive looks whether it is free (a file read, nothing asked of the archive). */
const ARCHIVE_POLL_MS = 1000;
/** A run waiting for images to be tried again looks at the queue so often: another task may have come. */
const LATER_LOOK_MS = 5 * 60_000;
/** How often a run looks whether it was asked to stop (a file read: core/runstate.ts). */
const STOP_POLL_MS = 1000;
/** How often a run waiting for a fetch in the background of its own looks whether it ended (a file read). */
const FETCH_POLL_MS = 2000;
/**
 * How many times a run takes a task up again once the fetch in the background its session started ended, beyond the
 * sessions it was asked for (a run of one session whose task gave its images to an archive's limit, 1207).
 */
export const FETCH_RESUMES_MAX = 3;

/** Wait, until the time or until the user stops the run. */

function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted || ms <= 0) return resolve();
    const t = setTimeout(done, ms);
    signal.addEventListener("abort", done, { once: true });
    function done() {
      clearTimeout(t);
      signal.removeEventListener("abort", done);
      resolve();
    }
  });
}

/**
 * What a session cost: "$1.20"; "$0.30+" or "cost unknown" when the agent was stopped before it said; with readers
 * "$24.20 (agent $2.20 + readers $22.00)". A conversation's agent never says what it cost: only its readers are known
 * ("$0.80+ (agent unknown + 2 reader(s) $0.80)").
 */
function costText(m: Session["metrics"]): string {
  const total = sessionCost(m);
  const unknown = m?.readersUsd !== undefined && m.costUsd === undefined;
  const partial = costPartial(m) || unknown;
  if (total === undefined) return m?.costPartial ? "cost unknown" : "";
  const said = `$${total.toFixed(2)}${partial ? "+" : ""}`;
  if (m?.readersUsd === undefined) return m?.costPartial && !m.costUsd ? "cost unknown" : said;
  const agent = unknown ? "agent unknown" : `agent $${(m.costUsd ?? 0).toFixed(2)}${m.costPartial ? "+" : ""}`;
  return `${said} (${agent} + ${counted(m.readers ?? 0, "reader")} $${m.readersUsd.toFixed(2)}${m.readersPartial ? "+" : ""})`;
}

/** A session in --json with what it cost in all (totalUsd: the agent's own and its readers'; the stored costUsd is the agent's alone). */
function withTotal(s: Session): Session & { totalUsd?: number } {
  const total = sessionCost(s.metrics);
  return total === undefined ? s : { ...s, totalUsd: total };
}

/** How the user clears the agent's context, in the agent's own words. */
const CLEAR: Record<string, string> = { claude: "/clear", codex: "/new", opencode: "/new", grok: "/new" };

/** The hint after a session in a conversation: the next task in a fresh context (images stay in a context and are paid on every turn). */
function freshContext(ctx: Context, tree: Tree, s: Session): string {
  const since = Date.parse(s.started);
  let images = 0;
  try {
    const dir = path.join(tree.root, ".strom", "views");
    images = fs.readdirSync(dir).filter((f) => (fs.statSync(path.join(dir, f), { throwIfNoEntry: false })?.mtimeMs ?? 0) >= since).length;
  } catch {
    // no views
  }
  const how = CLEAR[detectAgent(ctx.env) ?? ""];
  const clear = how ? `typing ${how}` : "a new conversation";
  // the session's research with tasks left: the user's words for the fresh context to go on with it (`strom` alone takes
  // the next task of the whole queue, maybe of another research — K075)
  const line = s.research ? tree.get<Research>(s.research) : undefined;
  const goesOn = line?.state === "active" && taskQueue(tree, { research: line.id, strategy: ctx.settings.strategy(tree.config) }).length ? line : undefined;
  return lines(
    "",
    `next task: best in a fresh context${images ? ` — this session opened ${counted(images, "image")}, and they stay in yours` : ""}. Nothing is lost: strom keeps it all.`,
    goesOn
      ? `  Suggest it to the user in a sentence: ${clear}, then the research ${goesOn.name} (${goesOn.id}) goes on with their words "${ui(tree.lang, "ui.chat.line.say", { name: goesOn.name, research: goesOn.id })}" (\`strom\` alone: the next task of the whole queue). A long queue: suggest letting the agent`
      : `  Suggest it to the user in a sentence: ${clear}, then \`strom\` goes on. A long queue: suggest letting the agent`,
    "  work on its own (strom's menu) — every task in a fresh session. If they would rather go on here, go on.",
  );
}

/** A closed session's task put aside or back in the queue over images the browser did not save: when it goes on. */
function saveAgainLines(t: Task | undefined, asked: boolean): string[] {
  const at = t && t.state === "parked" ? retryAt(t) : undefined;
  const done = asked ? " — not done; the session's --done is its summary" : "";
  if (t?.putOff && at !== undefined) return [`${t.id}: ${t.parkedReason} — put aside, tried again by itself from ${againSaid(at)}${done}. Nothing for the user to do`];
  if (t && at !== undefined) return [`${t.id}: images ${t.postponed!.images} of ${t.postponed!.recordset} did not come through the browser — put aside, tried again by itself from ${againSaid(at)}${done}. Nothing for the user to do`];
  return t?.state === "open" && t.postponed ? [`${t.id}: images ${t.postponed.images} of ${t.postponed.recordset} did not come through the browser — back in the queue, the next session tries them again${done}`] : [];
}

/**
 * The tasks whose images the agent's browser was saving when its session ended, back in the queue for the agent
 * starting now, or put aside until they are tried again (core/retry.ts resumeStoppedSaves). What the browser held back
 * is looked at first, as strom media add --inbox --waiting does. No shared folder or downloads folder known: nothing to
 * tell held from stopped — nothing returned.
 */
function resumeStopped(ctx: Context, tree: Tree): void {
  const shared = ctx.settings.shared()?.value;
  const downloads = ctx.settings.downloads();
  if (!shared || !downloads) return;
  try {
    heldSaves(tree, shared, downloads);
  } catch {
    return;
  }
  // what was given under the person's consent to an archive's images that holds no more: theirs by hand, never resumed
  settleConsentSaves(tree);
  resumeStoppedSaves(tree);
}
