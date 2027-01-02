// What the Strom app's menus ask through strom-research:// links (the app's
// second wave): a task put aside, given up or back in the queue, the agent's
// sessions and what they cost, a conflict decided, a story approved, a sending
// taken back — and a tree of the app that becomes a new research. Each is said
// in the research's terminal and done on the person's word, as the menu does.

import fs from "node:fs";
import { awaitsNextTry } from "../core/putoff.ts";
import path from "node:path";
import type { Context } from "./context.ts";
import { droppedPaths, outOfAnswers, pause, translator, type Run } from "./menu-parts.ts";
import { expandHome } from "../core/paths.ts";
import { askPaths, directionTasks, offerChat, setDirection } from "./menu-research.ts";
import { humanClaim, humanCost, humanDay, humanTask, humanWhen, whoSaid } from "./human.ts";
import { lines, truncate } from "./format.ts";
import { isArchive } from "../core/mode.ts";
import { decideKey, handoverDecides, type DecideSource } from "../core/handoverdecide.ts";
import type { UIKey } from "./ui.ts";
import { actsAsArchive, kindOf, type Kind } from "../core/state.ts";
import { sessionSaid } from "../core/theirs.ts";
import { Tree } from "../core/tree.ts";
import { DEFAULT_RUN_MINUTES, DEFAULT_RUN_PARALLEL, readStored } from "../core/config.ts";
import { lineRunFilter, runRefusal } from "../core/linerun.ts";
import { runsAtWork } from "../core/workers.ts";
import { choosePace } from "../commands/setup.ts";
import type { AppClient, Conflict, Family, House, Hypothesis, HypothesisVariant, HypothesisWrote, Person, Research, Session, Source, Task, VariantLink } from "../core/model.ts";
import { DevicePreview, newYes, sendYes, takeYes } from "../core/deviceagent.ts";
import { findHouse, forHouse, houseRows, housesOfTask, houseWork, townOfTask, type HouseRow } from "../core/houses.ts";
import { houseAskEstimate, scopeAsked, scopeSaid, townOfFactsName } from "../core/houseauto.ts";
import { scopeShare } from "../core/housescope.ts";
import { costPartial, monthSpend, sessionCost } from "../core/session.ts";
import { adoptAskedSince, adoptFailedSince, adoptedAt, adoptionNeverCame, awaitAdoption, nothingSince, removedByItsDecision, SYNC_INBOX, keptLines, clientLabel, undoSync, withoutImages, type SyncInput, type UndoKept } from "../core/sync.ts";
import { moveToTrash } from "../core/trash.ts";
import { noteMovedByFile } from "../core/transfer.ts";
import { appBrowsers, browserKind, kindReaches, type BrowserKind } from "../core/chromium.ts";
import { appWindow } from "../core/appbrowser.ts";
import { moveTree, type Move } from "./move.ts";
import { changeLines } from "../core/changelog.ts";
import { bridgeNotStarted, startLive } from "../core/live.ts";
import { adoptAppUrl, appTreeNameFromInstall, defaultAppUrl, stromAppUrl } from "../core/stromapp.ts";
import { stromReadsTags } from "../gedcom/export.ts";
import { appMarkFromInstall, LINK_WORK_DEFAULT, LINK_WORK_MAX, type LINK_WORK_DOS } from "../core/links.ts";
import { taskQueue } from "../commands/tasks.ts";
import { lacksImages, RUN_TURNS } from "../core/queue.ts";
import { forHistory } from "../core/pastevents.ts";
import { othersAtWork } from "../core/session.ts";
import { forStory } from "../core/stories.ts";
import { busyIn } from "../core/busy.ts";
import { gateLabel } from "../core/gate.ts";
import { settleFromApp } from "./wizard.ts";
import { isValidLang } from "../core/lang.ts";
import { agentsHere, hasDesktopApp, suggestedWay, waysHere, type Where } from "../core/apps.ts";
import { cliMissing } from "../core/agentcli.ts";
import { offerAgentCli } from "./fixes.ts";
import { chooseWay } from "./ways.ts";
import { claimText, displayName } from "../core/people.ts";
import { normId } from "../core/records.ts";
import { settledClaim } from "../core/labels.ts";
import { claimResolution, sentDevices, sideOf, sideText, sidesOf } from "../core/conflicts.ts";
import { applyOffer } from "../core/conflictapply.ts";
import { PROFILES } from "../agents/profiles.ts";
import { checkRunChoice, runChoices } from "../core/runchoice.ts";
import { isAgent } from "../core/which.ts";
import { foldText, safeFolderName } from "../core/text.ts";
import { StromError, UsageError } from "../core/errors.ts";
import { forgetTree } from "../commands/trees.ts";
import { archiveQuestions } from "../core/archiveasks.ts";
import { questionHosts } from "../core/terms.ts";
import { bareHost, listConnectors } from "../core/connector.ts";
import { decideArchive, decideFloor } from "./menu-archives.ts";
import { floorQuestion } from "../core/floor.ts";
import { bareArchive } from "../commands/archives.ts";
import { inboxOf, requestFile, sameGroup } from "../core/waiting.ts";
import { givenSentDay, localDay, SENDABLE, sentDay, sentOn, waitGroupOf, waitKindOf } from "../core/waitkind.ts";
import { openForUser } from "../core/open.ts";
import { agentDecided, changeKeeps, leftToAgent, linkKey, moveCommand, moveOffers, pickableInApp, recordedOfDecision, reopenBlock, whyNotWritten } from "../core/hypolinks.ts";
import { branchJoined } from "../core/kin.ts";
import { fileRefused } from "../core/taskfiles.ts";
import { placesPinned } from "../core/pastevents.ts";
import { fixCheck, fixEnv, fixStates, pendingFixes, quietCheck } from "../commands/fixchecks.ts";
import { historyRows } from "../commands/checks.ts";
import { placeEstimate, placeLabel, placeRecord, placesWithCoords, placeTask } from "../core/placehistory.ts";
import { BATCH_MAX, identifyEstimate, PLACES_IDENTIFY_ORIGIN } from "../core/placeid.ts";
import { placeView, queueView } from "../core/placesview.ts";
import { kindsAdded, kindsOf, kindsSetting } from "../core/eventkinds.ts";
import { alignEmpty, kindNames, planAlign } from "../core/historyalign.ts";
import { handedTo, isHanded } from "../core/handover.ts";
import { writeInto } from "../core/inside.ts";

/** A note under a question as its lines (what a device's dialog shows). */
const noteLines = (note: string | undefined): string[] => (note ?? "").split("\n").filter((l) => l.trim());

/** What the Strom app asks, said before anything is done; true when the person goes on. */
export async function asks(ctx: Context, lang: string, root: string, what: string, note?: string, suggested = true): Promise<boolean> {
  // a device's preview of the link (spec 094 K3.15): this is the question the device asks instead
  if (ctx.devicePreview) throw new DevicePreview({ kind: "ask", what, note: noteLines(note) });
  const name = Tree.open(root, ctx.env).config.name;
  // …and its yes answers that question alone, once: whatever the terminal asks after it is asked here (spec 157 U4)
  if (ctx.deviceYes && !ctx.deviceYesUsed) {
    ctx.deviceYesUsed = true;
    ctx.io.stdout(deviceYesLine(ctx.deviceYes, lang, what.trim().replace(/[.:]$/u, ""), name) + "\n");
    return true;
  }
  ctx.io.stdout(lines(translator(lang)("ui.link.asks", { what, name }), note, "") + "\n");
  return ctx.confirm(translator(lang)("ui.link.go"), suggested);
}

/**
 * What the Strom app asks that starts the agent on the subscription or AI credit (ui.link.cost): asked as `asks` does,
 * or — the person's standing yes, run.confirm no (spec 123) — started at once with one line saying so and where the
 * question is turned on again. Still asked: a question that says a price in money (`priced`), an agent's or a script's
 * own command (only the person in their terminal), and all the rest (consents, deletions, the gate of strom run).
 */
export async function asksToStart(ctx: Context, lang: string, root: string, what: string, note?: string, suggested = true, priced = false, unwatched = false): Promise<boolean> {
  // work on the queue with the condition switched off by the person (run.gate off, B088): their yes to its use, said in one line
  const off = unwatched && !priced && ctx.interactive && !isAgent(ctx.env);
  // a device's preview (spec 094 K3.15): a price in money stays the terminal's, run.confirm no starts at once, else the
  // device asks this question itself
  if (ctx.devicePreview) throw new DevicePreview(priced ? { kind: "computer", why: "price" } : startsUnasked(ctx) || off ? { kind: "started" } : { kind: "ask", what, note: noteLines(note) });
  if (!startsUnasked(ctx, priced) && !off) return asks(ctx, lang, root, what, note, suggested);
  const name = Tree.open(root, ctx.env).config.name;
  const said = what.trim().replace(/[.:]$/u, "");
  ctx.deviceYesUsed = true;
  ctx.io.stdout((ctx.deviceYes ? deviceYesLine(ctx.deviceYes, lang, said, name) : translator(lang)(startsUnasked(ctx) ? "ui.link.noconfirm" : "ui.link.unwatched", { what: said, name })) + "\n");
  return true;
}

/** The line a terminal says for the device's yes it took instead of its question (spec 094 K3.15). */
function deviceYesLine(device: AppClient, lang: string, what: string, name: string): string {
  return translator(lang)("ui.link.device.yes", { device: device.name ?? device.id, what, name });
}

/**
 * Whether asksToStart starts without its question (run.confirm no, a person in their terminal, no price in money — or
 * the yes of a device that opened this terminal, spec 094 K3.15): what the link starts right after it is then not
 * asked yes or no again — the line said it starts.
 */
export function startsUnasked(ctx: Context, priced = false): boolean {
  if (priced) return false;
  if (ctx.deviceYes) return true;
  return ctx.settings.runConfirm() === "no" && ctx.interactive && !isAgent(ctx.env);
}

const out = (ctx: Context, line: string) => ctx.io.stdout(line + "\n");

/** The app that loads the research's version itself right after a hand-over (the research's numbers for its people). */
const APP_LOADS_ADOPTED = "3.9.0";

/** What stopped it, said; nothing was done. */
function stop(ctx: Context, line: string): false {
  out(ctx, line);
  return false;
}

/** A task handed over to another person or computer (core/handover.ts): said to whom, nothing done. */
function stopHanded(ctx: Context, lang: string, task: Task): false {
  const h = handedTo(task)!;
  const t = translator(lang);
  return stop(ctx, `${t("ui.error.task.handed", { task: task.id, to: h.to, since: h.since })}\n→ ${t("ui.error.task.handed.hint", { task: task.id })}`);
}

/** strom in a research's folder (none: where the person is), its output shown or not, or handed to `said`. */
export type RunIn = (root: string | undefined) => Promise<(argv: string[], quiet?: boolean, said?: (text: string) => void) => Promise<number>>;

/** A task put aside, given up (each with the person's reason) or back in the queue. */
export async function taskDo(ctx: Context, run: Run, lang: string, root: string, id: string, what: "park" | "drop" | "wake"): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const task = tree.get<Task>(id);
  if (!task || task.retracted) return stop(ctx, t("ui.link.task.none", { task: id }));
  if (isHanded(task)) return stopHanded(ctx, lang, task);
  const can = { park: ["open"], drop: ["open", "parked", "waiting"], wake: ["parked", "waiting"] }[what];
  if (!can.includes(task.state)) return stop(ctx, t("ui.link.task.cannot"));
  if (!(await asks(ctx, lang, root, t(`ui.link.what.task.${what}`, { what: humanTask(tree, task.what, lang) })))) return false;
  let reason: string[] = [];
  if (what !== "wake") {
    const why = (await ctx.ask(t("ui.link.task.why"), t(`ui.link.task.${what}.default`))).trim();
    if (why === "0") return false;
    reason = [`--reason=${why || t(`ui.link.task.${what}.default`)}`];
  }
  if ((await run(["task", what, id, ...reason], true)) !== 0) return false;
  out(ctx, t(`ui.link.task.${what}.done`));
  return true;
}

/** Sessions measured before an estimate of a task's price is said (fewer: not known, never guessed). */
const TASK_MEASURED_MIN = 3;

/**
 * What a session on a task like this one took here: the middle half of the sessions ended on tasks of its origin (else
 * of its level), their agent's and readers' cost; undefined below TASK_MEASURED_MIN measured — never guessed.
 */
export function taskEstimate(tree: Tree, task: Task): [number, number] | undefined {
  const tasks = new Map(tree.list<Task>("task").map((t) => [t.id, t]));
  const costs = (pick: (t: Task) => boolean) =>
    tree
      .list<Session>("session")
      .filter((s) => s.state !== "open" && !s.metrics?.costPartial && (s.metrics?.costUsd ?? 0) > 0 && !!s.task && tasks.has(s.task) && pick(tasks.get(s.task)!))
      .map((s) => s.metrics!.costUsd! + (s.metrics!.readersUsd ?? 0))
      .sort((a, b) => a - b);
  const own = costs((t) => t.origin === task.origin);
  const all = own.length >= TASK_MEASURED_MIN ? own : costs((t) => t.level === task.level);
  if (all.length < TASK_MEASURED_MIN) return undefined;
  const q = (f: number) => all[Math.min(all.length - 1, Math.max(0, Math.round((all.length - 1) * f)))]!;
  const round = (x: number) => Math.max(0.1, Math.round(x * 10) / 10);
  return [round(q(0.25)), round(Math.max(q(0.75), q(0.25)))];
}

/**
 * A link of the Strom app to a task in the queue (open, not waiting for the person — e.g. the task a reading of a source
 * again left): the task said (what, why with its differences, when it is done), then the person's choice — go through
 * it with the agent now (a conversation; said and asked first with what it takes: it draws on the subscription), put it
 * ahead in the queue (the highest priority), or leave it as it is (0 too: nothing done). No agent where nobody
 * researches (an archive, a research waiting for its agent): put ahead or left. True: something was done.
 */
export async function openTask(ctx: Context, run: Run, lang: string, root: string, id: string, agent: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const task = tree.get<Task>(id);
  if (!task || task.type !== "task" || task.retracted) return stop(ctx, t("ui.link.task.none", { task: id }));
  if (task.state !== "open") return stop(ctx, t("ui.link.task.cannot"));
  if (tree.list<Session>("session").some((s) => s.state === "open" && s.task === task.id)) return stop(ctx, t("ui.link.open.busy", { task: task.id }));
  const shown = humanTask(tree, task.what, lang);
  out(ctx, lines(` ${shown}`, "", t("ui.link.open.title", { task: task.id }), task.why ? t("ui.link.open.why", { why: task.why }) : undefined, task.doneWhen ? t("ui.link.open.done", { done: task.doneWhen }) : undefined));
  const withAgent = !actsAsArchive(tree);
  const choices = [...(withAgent ? [{ key: "chat", label: t("ui.link.open.chat", { agent }) }] : []), { key: "ahead", label: t("ui.link.open.ahead") }, { key: "keep", label: t("ui.link.open.keep") }];
  const i = await ctx.choose(t("ui.link.open.pick"), choices.map(({ label }) => ({ label })), choices.length - 1, { back: t("ui.browse.back") });
  const chosen = i === undefined ? "keep" : choices[i]!.key;
  if (chosen === "keep") return stop(ctx, t("ui.link.open.kept"));
  if (chosen === "ahead") {
    if (task.priority >= 5) return stop(ctx, t("ui.link.open.already"));
    if ((await run(["task", "edit", task.id, "--priority", "5"], true)) !== 0) return false;
    out(ctx, t("ui.link.open.ahead.done"));
    return true;
  }
  const usd = taskEstimate(tree, task);
  const note = lines(usd ? t("ui.link.open.estimate", { from: humanCost(usd[0], lang), to: humanCost(usd[1], lang) }) : t("ui.link.open.estimate.none"), t("ui.link.cost"));
  if (!(await asksToStart(ctx, lang, root, t("ui.link.what.task.open.chat", { agent, what: shown }), note, false, !!usd))) return false;
  return (await run(["chat", "--task", task.id])) === 0;
}

/**
 * What a link of the Strom app does with a task that waits: a conversation about it and what waits with it at the same
 * place (said and asked first: the agent costs), its request's text or its folder of images opened (nothing written),
 * its request marked sent on the person's word (Enter: no). True: done.
 *
 * `menu`: the same chosen in the menu's What waits — the person picked it there, nothing said as the app's: a
 * conversation starts at once, sent is asked in a line of its own (Enter: no).
 */
export async function waitingDo(ctx: Context, run: Run, lang: string, root: string, id: string, what: "chat" | "note" | "folder" | "sent" | "file", agent: string, menu = false): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const task = tree.get<Task>(id);
  if (!task || task.type !== "task" || task.retracted) return stop(ctx, t("ui.link.task.none", { task: id }));
  // one put aside over its images has its folder too: saved there by hand meanwhile (feature waiting.later)
  if (task.state !== "waiting" && !(what === "folder" && awaitsNextTry(task))) return stop(ctx, t("ui.link.notask"));
  if (isHanded(task)) return stopHanded(ctx, lang, task);
  const shown = humanTask(tree, task.what, lang);
  if (what === "chat") {
    if (menu) return (await run(["chat", "--task", task.id])) === 0;
    const more = sameGroup(tree, task, ctx.settings.shared()?.value).length;
    const said = `${t("ui.link.what.task.chat", { agent, what: shown })}${more ? t("ui.link.what.task.chat.more", { n: more }) : ""}`;
    if (!(await asksToStart(ctx, lang, root, said, t("ui.link.cost")))) return false;
    return (await run(["chat", "--task", task.id])) === 0;
  }
  if (what === "note") {
    const file = requestFile(tree, task);
    if (!file) return stop(ctx, t("ui.link.note.none", { task: task.id }));
    openForUser(file, ctx.env);
    out(ctx, t("ui.link.note.opened", { file: ctx.display(file) }));
    return true;
  }
  if (what === "folder") {
    const inbox = inboxOf(tree, ctx.settings.shared()?.value, task);
    if (!inbox) return stop(ctx, t("ui.link.folder.none", { task: task.id }));
    fs.mkdirSync(inbox.dir, { recursive: true });
    openForUser(inbox.dir, ctx.env);
    out(ctx, t("ui.waiting.opened", { dir: ctx.display(inbox.dir) }));
    return true;
  }
  // a file that came for it: dragged in, a short note — an input of its people, the task back in the queue (Enter or 0
  // at the file, 0 at the note: nothing written)
  if (what === "file") {
    if (fileRefused(task, task.id)) return stop(ctx, t("ui.link.file.cannot", { task: task.id }));
    if (!menu) {
      out(ctx, t("ui.link.asks", { what: t("ui.link.what.task.file", { what: shown }), name: tree.config.name }));
      if (task.waitingOn) out(ctx, ` ${t("ui.waiting.do", { what: task.waitingOn })}`);
    }
    const paths = await askPaths(ctx, lang, root);
    if (!paths?.length) return false;
    const note = (await ctx.ask(t("ui.link.file.note"))).trim();
    if (note === "0") return false;
    if ((await run(["intake", ...paths, `--answers=${task.id}`, ...(note ? [`--note=${note}`] : [])], true)) !== 0) return false;
    out(ctx, t("ui.link.task.file.done"));
    return true;
  }
  // sent: a fact the person gives, never a consent — the task still waits for the reply
  if (!SENDABLE.includes(waitKindOf(task))) return stop(ctx, t("ui.link.sent.cannot", { task: task.id }));
  if (task.sent) return stop(ctx, t("ui.link.sent.already", { task: task.id, day: humanDay(sentOn(sentDay(task.sent.at)), lang) }));
  const group = waitGroupOf(tree, task, lang);
  const to = task.wait?.to?.trim() || (group.kind === "office" || group.kind === "family" ? group.name : undefined);
  if (menu) {
    if (!(await ctx.confirm(t("ui.wait.sent.sure", { to: to ? ` (${to})` : "" }), false))) return false;
  } else {
    if (task.waitingOn) out(ctx, ` ${t("ui.waiting.do", { what: task.waitingOn })}`);
    if (!(await asks(ctx, lang, root, t("ui.link.what.task.sent", { what: shown, to: to ? ` (${to})` : "" }), undefined, false))) return false;
  }
  // the day it went out (spec 149 K1.5): asked in the menu, Enter today; a link of the app marks it today as before
  const day = menu ? await askSentDay(ctx, lang, "ui.wait.sent.day") : undefined;
  if (day === null) return false;
  if ((await run(["task", "sent", task.id, ...(day ? [`--date=${day}`] : [])], true)) !== 0) return false;
  out(ctx, day ? t("ui.wait.sent.on.done", { day: humanDay(sentOn(day), lang) }) : t("ui.link.task.sent.done"));
  return true;
}

/**
 * A day the person types (spec 149 K1.5): 2026-11-24, or day first with dots — "24. 11. 2026", "24.11." (this year);
 * not in the future. Undefined: no day of the calendar.
 */
export function typedDay(text: string, ms: number = Date.now()): string | undefined {
  const s = text.normalize("NFC").trim();
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/u.exec(s);
  const dots = /^(\d{1,2})\s*\.\s*(\d{1,2})\s*\.?\s*(\d{4})?\s*$/u.exec(s);
  const [y, m, d] = iso ? [iso[1]!, iso[2]!, iso[3]!] : dots ? [dots[3] ?? localDay(ms).slice(0, 4), dots[2]!, dots[1]!] : [];
  if (!y) return undefined;
  const r = givenSentDay(`${y}-${m!.padStart(2, "0")}-${d!.padStart(2, "0")}`, ms);
  return "day" in r ? r.day : undefined;
}

/**
 * The day a request went out, asked: Enter — today (undefined) where `today`, else back (null); 0 back (null); a day not
 * understood or in the future said so and asked again.
 */
export async function askSentDay(ctx: Context, lang: string, prompt: UIKey, today = true): Promise<string | undefined | null> {
  const t = translator(lang);
  for (;;) {
    if (outOfAnswers(ctx)) return null;
    const a = (await ctx.ask(t(prompt))).trim();
    if (a === "0") return null;
    if (!a) return today ? undefined : null;
    const day = typedDay(a);
    if (day) return day === localDay() && today ? undefined : day;
    out(ctx, t("ui.wait.day.bad", { text: truncate(a, 40) }));
  }
}

/**
 * The question about an archive's images a link of the Strom app opens: only an archive that waits for the person's
 * decision, one a downloader here reaches (its permission looked at again), or one of strom's list only a person's
 * browser goes to (through the browser or by hand) — anything else only said.
 */
export async function archiveAsked(ctx: Context, run: Run, lang: string, root: string, host: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  if (isArchive(tree)) return stop(ctx, t("ui.link.archive.none"));
  const q = archiveQuestions(tree).find((p) => p.kind === "permission" && questionHosts(p).includes(host));
  // a level strom keeps stricter than strom's list of the archive's terms (the app shows it as the archive's item)
  const shared = ctx.settings.shared()?.value;
  if (!q && floorQuestion(ctx.env, host, { tree, ...(shared ? { shared } : {}) })) return decideFloor(ctx, run, lang, root, host);
  // a question that waits, a downloader here, or an archive of strom's list only a person's browser goes to that the
  // agent's browser would help at (the app's Permission… at what waits for its images, no downloader needed)
  const known = q ? true : listConnectors(ctx.settings.shared()?.value, ctx.env).some((c) => c.manifest.hosts.map(bareHost).includes(host)) || !!bareArchive(ctx, host);
  if (!known) return stop(ctx, t("ui.link.archive.none"));
  return decideArchive(ctx, run, lang, root, host, q, q?.archiveHosts);
}

/**
 * An experiment of the research turned on or off from the Strom app (strom-research://experiment&name=…): the history
 * of the regions (regions), of the places asked for (placeHistory), both (history: an app before the two were apart),
 * or the places looked for by themselves (places). On is asked once — what it does, how long — and set for this
 * research alone (its strom.json, K8.1), how often asked while it was never chosen (this computer's, shared by all);
 * off is the research's at once. What was found stays either way.
 */
export async function experimentDo(ctx: Context, run: Run, lang: string, root: string, what: "on" | "off", name: "history" | "places" | "regions" | "placeHistory" = "history"): Promise<boolean> {
  if (name === "places") return placesDo(ctx, run, lang, root, what);
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const regions = ctx.settings.historyRegions(tree.config);
  const places = ctx.settings.historyPlace(tree.config);
  // the switches this link turns, and the words for them
  const keys = name === "regions" ? ["experiments.history"] : name === "placeHistory" ? ["experiments.placeHistory"] : ["experiments.placeHistory", "experiments.history"];
  const said = name === "history" ? "experiment" : `experiment.${name}`;
  const on = name === "regions" ? regions : name === "placeHistory" ? places : regions && places;
  const any = name === "regions" ? regions : name === "placeHistory" ? places : regions || places;
  if (what === "off") {
    if (!any) return stop(ctx, t(`ui.link.${said}.off.already` as UIKey));
    if (name === "regions" && !(await pinPlaces(run, tree, ctx))) return false;
    for (const key of keys) if ((key === "experiments.history" ? regions : places) && (await run(["config", "set", key, "off", "--for-tree"], true)) !== 0) return false;
    out(ctx, t(`ui.link.${said}.off.done` as UIKey));
    return true;
  }
  if (on) return stop(ctx, t(`ui.link.${said}.on.already` as UIKey));
  const minutes = ctx.settings.number("run.minutes", tree.config, DEFAULT_RUN_MINUTES);
  const note = name === "placeHistory" ? t("ui.link.experiment.placeHistory.note") : t(ctx.settings.runGate() ? "ui.link.experiment.note.gate" : "ui.link.experiment.note", { minutes });
  const whatSaid = name === "regions" ? "ui.link.what.experiment.regions" : name === "placeHistory" ? "ui.link.what.experiment.placeHistory" : "ui.link.what.experiment.history";
  if (!(await asks(ctx, lang, root, t(whatSaid), note, false))) return false;
  // how often, asked while it was never chosen (this computer's, for every research): the default suggested
  if (name !== "placeHistory" && readStored(ctx.settings.config, "experiments.historyPace", "") === undefined) {
    const pace = (await choosePace(ctx, ctx.settings.historyPace(undefined))) ?? ctx.settings.historyPace(undefined);
    if ((await run(["config", "set", "experiments.historyPace", pace], true)) !== 0) return false;
  }
  if (name === "regions" && !(await pinPlaces(run, tree, ctx))) return false;
  for (const key of keys) if (!(key === "experiments.history" ? regions : places) && (await run(["config", "set", key, "on", "--for-tree"], true)) !== 0) return false;
  out(ctx, t(`ui.link.${said}.on.done` as UIKey));
  return true;
}

/**
 * The kinds of history looked for, as the Strom app asks to set them where one is added (strom-research://history-kinds):
 * what is added and left out, about how many sessions the history would take to look for the added kinds back where
 * it was looked through (this research's own estimate), then strom config set (unset: this computer's again) on the
 * person's yes — and strom history align offered (its preview and its own question). A kind left out comes through the
 * bridge at once; this link only when one is added (the whole change, here).
 */
export async function historyKindsDo(ctx: Context, run: Run, lang: string, root: string, scope: "tree" | "default", kinds?: string, inherit = false): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const mine = readStored(tree.config, "history.kinds", "");
  const now = scope === "tree" ? ctx.settings.historyKinds(tree.config) : ctx.settings.historyKinds(undefined);
  const next = inherit ? ctx.settings.historyKinds(undefined) : kindsOf(kinds);
  if (inherit ? mine === undefined : now.join() === next.join()) return stop(ctx, t("ui.link.history.kinds.same"));
  const added = kindsAdded(now, next);
  const removed = kindsAdded(next, now);
  // this research's estimate, when the change reaches it (its own value, or none of its own for this computer's)
  const reaches = scope === "tree" || mine === undefined;
  const plan = reaches ? planAlign(tree, ctx.settings.shared()?.value, ctx.settings, next) : undefined;
  const note = lines(
    added.length ? t("ui.link.history.kinds.added", { kinds: kindNames(lang, added) }) : undefined,
    removed.length ? t("ui.link.history.kinds.removed", { kinds: kindNames(lang, removed) }) : undefined,
    plan && plan.backfill.length ? t("ui.link.history.kinds.estimate", { n: plan.backfill.length, sessions: plan.sessions }) : undefined,
    scope === "default" ? t("ui.link.history.kinds.all") : undefined,
  );
  const what = t(scope === "default" ? "ui.link.what.history.kinds.default" : "ui.link.what.history.kinds", { kinds: next.length ? kindNames(lang, next) : t("ui.history.kinds.none") });
  if (!(await asks(ctx, lang, root, what, note, !added.length))) return false;
  const args = inherit ? ["config", "unset", "history.kinds", "--for-tree"] : ["config", "set", "history.kinds", kinds ?? kindsSetting(next), ...(scope === "tree" ? ["--for-tree"] : [])];
  if ((await run(args, true)) !== 0) return false;
  out(ctx, t("ui.link.history.kinds.done"));
  ctx.settings.reload();
  // what was found stays as it is: align says what the kinds now set would hide and look for again, and asks itself
  if (alignEmpty(planAlign(Tree.open(root, ctx.env), ctx.settings.shared()?.value, ctx.settings))) return true;
  if (!(await ctx.confirm(t("ui.link.history.kinds.align"), true))) return true;
  return (await run(["history", "align"])) === 0;
}

/**
 * The history aligned with the kinds looked for, asked from the Strom app (strom-research://history-align, prune=1 the
 * shared catalogs too): strom history align says here what it would hide, show again and look for (about how many
 * sessions) and does it on the person's yes — the bridge itself only hides and shows again.
 */
export async function historyAlignDo(ctx: Context, run: Run, lang: string, root: string, prune = false): Promise<boolean> {
  const t = translator(lang);
  out(ctx, t("ui.link.asks", { what: t("ui.link.what.history.align"), name: Tree.open(root, ctx.env).config.name }));
  return (await run(["history", "align", ...(prune ? ["--prune-shared"] : [])])) === 0;
}

/**
 * A research of a house of the person's own taken in, asked from the Strom app (strom-research://house?do=import): the
 * file or the folder asked here (dragged in), then strom house import — the house of a file asked here when it is not
 * clear. Enter or 0 at the path: nothing taken in.
 */
export async function houseImportDo(ctx: Context, run: Run, lang: string, root: string): Promise<boolean> {
  const t = translator(lang);
  out(ctx, t("ui.link.asks", { what: t("ui.link.what.house.import"), name: Tree.open(root, ctx.env).config.name }));
  const paths = await askPaths(ctx, lang, root);
  if (!paths?.length) return false;
  return (await run(["house", "import", ...paths])) === 0;
}

/**
 * A conversation with the agent about a house (spec 145 T2, the Strom app's house page: link house&do=chat): the house
 * of the research (its record or the tree's facts) or refused; the agent's cost said and asked first, then strom chat
 * --house loads the house, its municipality's skeleton, the house method and its list of sources.
 */
export async function houseChat(ctx: Context, run: Run, lang: string, root: string, ref: string, agent: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  let row: HouseRow | undefined;
  try {
    row = findHouse(tree, ref);
  } catch {
    row = undefined;
  }
  if (!row || (!row.id && !row.tree?.persons.size)) return stop(ctx, t("ui.link.house.none", { house: ref }));
  const house = `${row.place.name} ${row.house}`;
  if (!(await asksToStart(ctx, lang, root, t("ui.link.what.chat.house", { agent, house }), t("ui.link.cost")))) return false;
  return (await run(["chat", "--house", row.id ?? row.key])) === 0;
}

/** The municipality of a house free to be made a place from the facts' text (no place of that name written). */
function townNameFree(tree: Tree, row: HouseRow): boolean {
  try {
    townOfFactsName(tree, row);
    return true;
  } catch {
    return false;
  }
}

/**
 * The history of a house of the family tree asked for from the Strom app (strom-research://house?…&do=search, with at
 * most two neighbouring houses of the same family): the house only looked up among the tree's — none of them, nobody of
 * the tree in it, its municipality no place yet: one sentence, nothing done. The estimate said and asked here, its task
 * on top of the queue (strom house request: its municipality's skeleton before it when it has none), then started now if
 * wanted — the skeleton first. The person's run.confirm no: the estimate one line (its price too), queued and started at
 * once (spec 030 K6.3a).
 */
export async function houseSearch(ctx: Context, run: Run, lang: string, root: string, ref: string, withRefs: string[] = [], addTown = false, of: { scope?: "unpassed" | "all"; sources?: string; what?: "house" | "people" } = {}): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const rows = houseRows(tree, { on: true });
  const lookup = (r: string): HouseRow | undefined => {
    try {
      return findHouse(tree, r, rows);
    } catch {
      return undefined;
    }
  };
  const row = lookup(ref);
  if (!row?.tree?.persons.size) return stop(ctx, t("ui.link.house.none", { house: ref }));
  const more = withRefs.map(lookup);
  if (more.some((m) => !m?.tree?.persons.size || m.place.id !== row.place.id)) return stop(ctx, t("ui.link.house.with"));
  const house = [row, ...more.filter((m): m is HouseRow => !!m && m.key !== row.key)].map((r) => `${r.place.name} ${r.house}`).join(", ");
  // its municipality no place yet: made from the facts' text with the task where the app asked so (town=add, spec 145
  // T31 Z2) and no place of that name is written already (which one is meant is the person's to say in the tree)
  const townMade = !row.place.id && addTown && townNameFree(tree, row);
  if (!row.place.id && !townMade) return stop(ctx, t("ui.link.house.town", { house }));
  // which of its sources (spec 210 K5.5); every source of it gone through: nothing is asked for (K5.4)
  const group = [row, ...more.filter((r): r is HouseRow => !!r)];
  let all: ReturnType<typeof scopeAsked>;
  try {
    all = scopeAsked(tree, group, { ...(of.scope ? { kind: of.scope } : {}), ...(of.sources ? { sources: of.sources.split(",") } : {}), ...(of.what ? { people: of.what === "people" } : {}) });
  } catch (e) {
    // chosen in the app before the list changed
    if (e instanceof UsageError && e.code?.startsWith("house.sources.")) return stop(ctx, t("ui.link.house.sources"));
    throw e;
  }
  if (all?.none) return stop(ctx, lines(t("ui.house.complete", { house }), all.unknown ? t("ui.house.unsaid", { n: all.unknown }) : undefined, `strom house request ${row.id ?? `"${row.key}"`} --scope all`));
  // its session is strom run's: the agent's CLI not here said before the estimate and the question
  if (!(await agentCliHere(ctx, run, lang, tree))) return false;
  const est = houseAskEstimate(tree, row.place.id ?? "", 1 + more.length, scopeShare(tree, group, all?.scope));
  const which = all?.scope ? scopeSaid(lang, all.scope) : undefined;
  // a price in money stays the terminal's question; the yes of a device that opened it (no price): queued and started
  // now, both questions answered (spec 094 K3.15)
  const priced = est.usd !== undefined;
  // the person's run.confirm no in their terminal (spec 123): neither question, the estimate one line — its price too,
  // the person's word for a house asked for (spec 030 K6.3a, an exception to spec 123's decision 2)
  const unasked = !ctx.deviceYes && startsUnasked(ctx);
  if (ctx.devicePreview && unasked) throw new DevicePreview({ kind: "started" });
  if (ctx.devicePreview && priced) throw new DevicePreview({ kind: "computer", why: "price" });
  const yes = !!ctx.deviceYes && !priced;
  const what = t("ui.link.what.house.search", { house });
  const minutes = t("ui.house.minutes", { minutes: est.minutes });
  const usd = priced ? t("ui.house.usd", { usd: humanCost(est.usd!, lang) }) : undefined;
  const said = what.trim().replace(/[.:]$/u, "");
  if (yes) ctx.deviceYesUsed = true;
  if (yes) out(ctx, deviceYesLine(ctx.deviceYes!, lang, said, tree.config.name));
  else if (unasked) {
    if (which) out(ctx, which);
    out(ctx, [minutes, usd].filter(Boolean).join(" "));
    out(ctx, t("ui.link.noconfirm", { what: said, name: tree.config.name }));
  } else if (!(await asks(ctx, lang, root, what, lines(which, minutes, usd), false))) return false;
  const ofArgs = [...(of.scope ? ["--scope", of.scope] : []), ...(of.sources ? ["--source", of.sources] : []), ...(of.what ? [of.what === "people" ? "--with-people" : "--house-only"] : [])];
  const ids = [row, ...more].map((r) => r!.id ?? r!.key);
  if ((await run(["house", "request", ids[0]!, ...ids.slice(1).flatMap((x) => ["--with", x]), ...(townMade ? ["--add-town"] : []), ...ofArgs, "--yes"], true)) !== 0) return false;
  // its tasks now: the municipality's skeleton (when alive) before the house
  const after = Tree.open(root, ctx.env);
  const now = findHouse(after, row.key);
  const id = now.id;
  const live = after.list<Task>("task").filter((x) => forHouse(x) && !x.retracted && ["open", "doing", "parked", "waiting"].includes(x.state));
  const town = live.find((x) => houseWork(x) === "town" && townOfTask(x) === now.place.id);
  const task = live.find((x) => houseWork(x) === "house" && !!id && housesOfTask(x).includes(id));
  out(ctx, t("ui.link.house.done", { house }));
  if (!task || (!yes && !unasked && !(await ctx.confirm(t("ui.link.house.now"), false)))) return true;
  return (await run(["run", "--task", [...(town ? [town.id] : []), task.id].join(",")])) === 0;
}

/** The places of this tree that follow its regions' switch written first as they hold (core/pastevents.ts placesPinned). */
export async function pinPlaces(run: Run, tree: Tree, ctx: Context): Promise<boolean> {
  const pin = placesPinned(tree, ctx.settings);
  return !pin || (await run(pin, true)) === 0;
}

/** How long a session on a place's history takes, and what such sessions cost here so far (three of them measured); the menu's settings say the same. */
export function placeCost(t: ReturnType<typeof translator>, lang: string, tree: Tree): string {
  const e = placeEstimate(tree);
  return lines(
    t("ui.link.history.place.minutes", { from: e.minutes[0], to: e.minutes[1] }),
    e.usd ? t("ui.link.history.place.usd", { from: humanCost(e.usd[0], lang), to: humanCost(e.usd[1], lang) }) : undefined,
  );
}

/**
 * The history of each place with coordinates looked for by itself (strom-research://experiment&name=places): on is
 * asked here — how many places, how long each, what such a session costs — and set in this computer's settings (only
 * the person turns it on); off is the research's at once. Only while the search for the events of history is on.
 */
async function placesDo(ctx: Context, run: Run, lang: string, root: string, what: "on" | "off"): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const treeOff = tree.config.experimentsHistoryPlaces === "off";
  if (what === "off") {
    if (treeOff || !ctx.settings.historyPlacesAuto(tree.config)) return stop(ctx, t("ui.link.experiment.places.off.already"));
    if ((await run(["config", "set", "experiments.historyPlaces", "off", "--for-tree"], true)) !== 0) return false;
    out(ctx, t("ui.link.experiment.places.off.done"));
    return true;
  }
  if (!ctx.settings.historyPlace(tree.config)) return stop(ctx, t("ui.link.history.off"));
  if (ctx.settings.historyPlacesAuto(tree.config)) return stop(ctx, t("ui.link.experiment.places.on.already"));
  const userOn = ctx.settings.historyPlacesAuto(undefined);
  const gps = placesWithCoords(tree, ctx.settings.shared()?.value);
  const note = lines(t("ui.link.experiment.places.count", { n: gps.places, done: gps.done }), placeCost(t, lang, tree), userOn ? undefined : t("ui.link.experiment.all"));
  if (!(await asks(ctx, lang, root, t("ui.link.what.experiment.places"), note, false))) return false;
  if (!userOn && (await run(["config", "set", "experiments.historyPlaces", "on"], true)) !== 0) return false;
  if (treeOff && (await run(["config", "unset", "experiments.historyPlaces", "--for-tree"], true)) !== 0) return false;
  out(ctx, t("ui.link.experiment.places.on.done"));
  return true;
}

/**
 * What strom starts by itself (strom run, the readers) where the research's agent has only its desktop app here (Claude
 * without Claude Code in the terminal): said before any estimate or question, the conversation in the app and Claude
 * Code offered (offerAgentCli). True: the CLI is here, go on.
 */
export async function agentCliHere(ctx: Context, run: Run, lang: string, tree: Tree): Promise<boolean> {
  const agent = ctx.settings.agent(tree.config).value;
  if (!cliMissing(agent, ctx.env)) return true;
  return offerAgentCli(ctx, (l) => out(ctx, l), agent, { lang, ...(hasDesktopApp(agent, ctx.env) ? { chat: () => run(["chat"]) } : {}) });
}

/**
 * The history of one place and its surroundings asked for from the Strom app (strom-research://history&place=L…):
 * the estimate said and asked here, its task on top of the queue (strom history place), then started now if wanted.
 */
export async function placeSearch(ctx: Context, run: Run, lang: string, root: string, id: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const p = placeRecord(tree, id);
  if (!p) return stop(ctx, t("ui.link.history.place.none", { place: id }));
  if (!ctx.settings.historyPlace(tree.config)) return stop(ctx, t("ui.link.history.off"));
  const place = placeLabel(p, lang);
  // its session is strom run's: the agent's CLI not here said before the estimate and the question
  if (!(await agentCliHere(ctx, run, lang, tree))) return false;
  // a price in money stays the terminal's question; the yes of a device that opened it (no price): queued and started
  // now, both questions answered (spec 094 K3.15)
  const priced = !!placeEstimate(tree).usd;
  if (ctx.devicePreview && priced) throw new DevicePreview({ kind: "computer", why: "price" });
  const yes = !!ctx.deviceYes && !priced;
  const what = t("ui.link.what.history.place", { place });
  if (yes) ctx.deviceYesUsed = true;
  if (yes) out(ctx, deviceYesLine(ctx.deviceYes!, lang, what.trim().replace(/[.:]$/u, ""), tree.config.name));
  else if (!(await asks(ctx, lang, root, what, placeCost(t, lang, tree), false))) return false;
  if ((await run(["history", "place", p.id], true)) !== 0) return false;
  const task = placeTask(Tree.open(root, ctx.env), p.id);
  out(ctx, t("ui.link.history.place.done", { place }));
  if (!task || (!yes && !(await ctx.confirm(t("ui.link.history.place.now"), false)))) return true;
  return (await run(["run", "--task", task.id])) === 0;
}

/**
 * The places of the facts identified by the agent, asked for from the Strom app (strom-research://places?…&do=run, one
 * place with &place=L…): the queue said here — how many places, in how many sessions by area, one session's estimate
 * and the whole queue's, the gate of the runs and the limit of a session, what goes to searches — and on the person's
 * yes the place queued (when it is not), the task of identification on top of the queue, then sessions started now if
 * wanted: one batch, one session (asked yes or no; at once under run.confirm no); more, how many of them (placesSessions,
 * Enter at least one), run one after another by strom run --places (Ctrl-C after the session at work; the places left
 * stay queued). The bridge never starts it (403 places.link).
 */
export async function placesRun(ctx: Context, run: Run, lang: string, root: string, id?: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const p = id ? placeRecord(tree, id) : undefined;
  if (id && !p) return stop(ctx, t("ui.link.history.place.none", { place: id }));
  const queue = queueView(tree);
  const state = p ? placeView(tree, p.id)?.state : undefined;
  const inQueue = state === "queued" || state === "running";
  if (p && p.coords && !inQueue) return stop(ctx, t("ui.link.places.placed", { place: placeLabel(p, lang) }));
  if (!p && !queue.queued) return stop(ctx, t("ui.link.places.empty"));
  // its sessions are strom run's: the agent's CLI not here said before the estimate and the question
  if (!(await agentCliHere(ctx, run, lang, tree))) return false;
  const n = queue.queued + (p && !inQueue ? 1 : 0);
  const batches = Math.max(1, queue.batches + (p && !inQueue && !queue.batches ? 1 : 0));
  const est = identifyEstimate(tree, batches);
  const minutes = ctx.settings.number("run.minutes", tree.config, DEFAULT_RUN_MINUTES);
  const note = lines(
    t("ui.link.places.queue", { n, batches, max: BATCH_MAX }),
    t("ui.link.history.place.minutes", { from: est.session.minutes[0], to: est.session.minutes[1] }),
    est.session.usd ? t("ui.link.history.place.usd", { from: humanCost(est.session.usd[0], lang), to: humanCost(est.session.usd[1], lang) }) : undefined,
    batches > 1 && est.queue ? t("ui.link.places.whole", { from: est.queue.minutes[0], to: est.queue.minutes[1] }) : undefined,
    batches > 1 && est.queue?.usd ? t("ui.link.places.whole.usd", { from: humanCost(est.queue.usd[0], lang), to: humanCost(est.queue.usd[1], lang) }) : undefined,
    batches > 1 ? t(ctx.settings.runGate() ? "ui.link.places.later.gate" : "ui.link.places.later", { minutes }) : undefined,
    t("ui.link.places.private"),
    t("ui.link.cost"),
  );
  const what = p ? t("ui.link.what.places.one", { place: placeLabel(p, lang) }) : t("ui.link.what.places");
  // a price in money said (sessions measured here): asked whatever run.confirm says
  const priced = !!est.session.usd || (batches > 1 && !!est.queue?.usd);
  const unasked = startsUnasked(ctx, priced);
  if (!(await asksToStart(ctx, lang, root, what, note, false, priced))) return false;
  // the place queued by the person (a place queued already, the whole queue: shown, its task kept with it)
  if ((await run(p && !inQueue ? ["place", "queue", p.id] : ["place", "queue"], true)) !== 0) return false;
  const queued = Tree.open(root, ctx.env);
  const task = queued.list<Task>("task").find((x) => x.origin === PLACES_IDENTIFY_ORIGIN && (x.state === "open" || x.state === "doing"));
  out(ctx, t("ui.link.places.done"));
  if (!task || task.state === "doing") return true;
  // one batch: one session, asked as it was — started at once where the line said so (run.confirm no, spec 123); more:
  // how many now, each count with its estimate (a choice, not a yes: Enter starts at least one)
  const now = queueView(queued).batches;
  if (now <= 1) {
    if (!unasked && !(await ctx.confirm(t("ui.link.places.now"), false))) return true;
    return (await run(["run", "--task", task.id])) === 0;
  }
  const count = await placesSessions(ctx, t, lang, queued, now);
  if (!count) return true;
  if (count === 1) return (await run(["run", "--task", task.id])) === 0;
  out(ctx, t("ui.link.places.stop"));
  return (await run(["run", "--places", "--max", String(count)])) === 0;
}

/** How many tasks of the queue a link to work on it shows before the question. */
const WORK_LIST = 5;

/**
 * The agent working on the queue alone, asked for from the Strom app (strom-research://work?…&do=tasks[&n=…] or
 * do=loop): the agent's CLI not here said first; anything at work in the research already (a run, a session) said and
 * nothing started; then what would start — the first tasks in the order strom run takes them (the one put next first),
 * n tasks or for as long as there is work, the time of a session, the gate (asked once for n tasks, before each
 * session of the loop) — and on the person's yes (no by default) strom run --tasks n or strom run --loop in this
 * terminal (Ctrl-C asks the session at work to finish and stops). The loop goes only under a gate: none set, it is not
 * started — n tasks instead or the gate picked as in the settings, or nothing. The bridge never starts it. The tasks the
 * link names (do=tasks&task=T…,T…: the app's "work on them now", spec 065 K7.2): those still open and held by nobody,
 * one session each in the link's order (strom run --task), the rest said left out; none left: nothing started.
 */
export async function workRun(ctx: Context, run: Run, lang: string, root: string, what: (typeof LINK_WORK_DOS)[number], n?: number, picked?: string[], byLine?: { research: string }, choice: WorkChoice = {}): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const max = ctx.settings.number("run.parallel", undefined, DEFAULT_RUN_PARALLEL);
  // what this run alone works with (spec 181): checked against what the research offers, said in one sentence, never kept
  const chosen = workChoice(ctx, t, tree, choice);
  if (chosen === false) return false;
  let line: Research | undefined;
  if (byLine) {
    // a run of one line (spec 126): the line, the agent the app chose, and a refusal (the limit of runs, the line held,
    // a run of an older strom) said in one sentence — nothing started
    const r = tree.get<Research>(byLine.research);
    if (!r || r.type !== "research" || r.retracted) return stop(ctx, t("ui.link.direction.none", { id: byLine.research }));
    if (r.state !== "active") return stop(ctx, t("ui.link.work.line.state", { name: r.name, state: t(r.state === "paused" ? "ui.link.work.line.paused" : "ui.link.work.line.done") }));
    if (!chosen && !(await agentCliHere(ctx, run, lang, tree))) return false;
    const refused = runRefusal(root, { research: r.id, max });
    if (refused?.code === "run.line.older") return stop(ctx, t("ui.link.work.older", { name: r.name }));
    if (refused?.code === "run.line.held") {
      const since = String(refused.params?.since ?? "");
      return stop(ctx, t("ui.run.line.held", { name: r.name, since: since ? new Date(since).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }) : "–" }));
    }
    if (refused) return stop(ctx, t("ui.link.work.cap", { running: runsAtWork(root).length, max }));
    line = r;
  } else {
    // its sessions are strom run's: the agent's CLI not here said before anything else
    if (!chosen && !(await agentCliHere(ctx, run, lang, tree))) return false;
    // a run of the whole queue or a session of none of the lines' runs at work already (the app's state may be older
    // than the click): nothing more started; the runs of lines beside it count only against the limit of runs
    const busy = busyIn(tree);
    const lineRuns = new Set(runsAtWork(root).filter((w) => w.research).map((w) => w.id));
    const sessions = busy.sessions.filter((x) => !lineRuns.has(tree.get<Session>(x.id)?.worker ?? ""));
    const runs = busy.runs - lineRuns.size;
    if (runs > 0 || sessions.length) return stop(ctx, t("ui.link.work.busy", { runs, sessions: sessions.length }));
    if (runRefusal(root, { max })) return stop(ctx, t("ui.link.work.cap", { running: runsAtWork(root).length, max }));
  }
  if (picked) return workOn(ctx, run, lang, root, tree, picked, chosen);
  // the queue as strom run takes it: a story now and then, history by its pace, the one put next first, without what
  // others hold — a line's run: its tasks only; the whole queue's: without the tasks of the lines with a run of their own
  const held = othersAtWork(tree, tree.env).tasks;
  const takes = lineRunFilter(tree, line?.id, "");
  const queue = taskQueue(tree, { strategy: ctx.settings.strategy(tree.config), ...RUN_TURNS }).filter((x) => !held.has(x.id) && takes(x));
  if (!queue.length) return stop(ctx, t("ui.link.work.empty"));
  let tasks = what === "tasks" ? (n ?? LINK_WORK_DEFAULT) : undefined;
  if (what === "loop" && !ctx.settings.runGate() && !ctx.settings.runGateOff()) {
    // automatic work only under a gate of the person's: none set, not started — n tasks, the gate as in the settings, or nothing
    out(ctx, t("ui.link.work.nogate"));
    const i = await ctx.choose(t("ui.link.work.instead"), [{ label: t("ui.link.work.instead.tasks") }, { label: t("ui.link.work.instead.gate") }], 2, { back: t("ui.link.work.instead.none") });
    if (i === undefined) return false;
    if (i === 0) {
      let k = -1;
      while (!(Number.isInteger(k) && k >= 0 && k <= LINK_WORK_MAX)) {
        if (outOfAnswers(ctx)) return false;
        const a = (await ctx.ask(t("ui.link.work.how"), String(LINK_WORK_DEFAULT))).trim();
        k = /^\d{1,3}$/.test(a) ? Number(a) : -1;
      }
      if (k === 0) return false;
      tasks = k;
    } else {
      const { chooseGate } = await import("./menu-settings.ts");
      await chooseGate(ctx, run, lang, root);
      ctx.settings.reload();
      if (!ctx.settings.runGate() && !ctx.settings.runGateOff()) return stop(ctx, t("ui.link.work.gate.still"));
    }
  }
  const fresh = Tree.open(root, ctx.env);
  const shown = queue.slice(0, WORK_LIST);
  const minutes = ctx.settings.number("run.minutes", fresh.config, DEFAULT_RUN_MINUTES);
  const spec = ctx.settings.runGate();
  const gate = spec ? gateLabel(ctx.settings.shared()?.value, spec) : undefined;
  const note = lines(
    line ? t("ui.run.line", { name: line.name, research: line.id }) : undefined,
    chosen ? t("ui.link.work.with", { with: chosen.said }) : undefined,
    t("ui.run.next"),
    ...shown.map((x, k) => `  ${String(k + 1).padStart(2)}. ${truncate(humanTask(fresh, x.what, lang), 100)}${forStory(x) ? t("ui.run.story") : forHistory(x) ? t("ui.run.ofhistory") : ""}${lacksImages(fresh, x) ? t("ui.plan.images") : ""}`),
    queue.length > shown.length ? `      ${t("ui.plan.more", { n: queue.length - shown.length })}` : undefined,
    tasks !== undefined ? t("ui.link.work.tasks", { n: tasks, max: 2 * tasks }) : t("ui.link.work.loop"),
    t("ui.run.limit", { minutes }),
    gate ? t(tasks !== undefined ? "ui.link.work.gate.once" : "ui.link.work.gate.each", { gate }) : t("ui.link.work.gate.none"),
    t("ui.link.cost"),
  );
  const said = tasks !== undefined ? t("ui.link.what.work.tasks", { n: tasks }) : t("ui.link.what.work.loop");
  if (!(await asksToStart(ctx, lang, root, said, note, false, false, ctx.settings.runGateOff()))) return false;
  out(ctx, t("ui.link.work.stop"));
  const of = [...(line ? ["--research", line.id] : []), ...(chosen ? chosen.args : [])];
  return (await run(tasks !== undefined ? ["run", ...of, "--tasks", String(tasks)] : ["run", ...of, "--loop"])) === 0;
}

/**
 * How many runs of the agent work at once in one tree, raised from the Strom app (link runs, B087): today's limit, the
 * new one and what it costs, set (run.parallel) only on the person's yes in their own terminal — asked always, whatever
 * run.confirm and run.gate say; an agent or a script gets the command for a person. No more than today: only said.
 */
export async function runsLimit(ctx: Context, run: Run, lang: string, max: number): Promise<boolean> {
  const t = translator(lang);
  ctx.settings.reload();
  const now = ctx.settings.number("run.parallel", undefined, DEFAULT_RUN_PARALLEL);
  if (max <= now) return stop(ctx, t("ui.link.runs.same", { now }));
  if (!ctx.interactive || isAgent(ctx.env) || ctx.deviceYes) return stop(ctx, t("ui.link.runs.person", { max }));
  if (!(await ctx.confirm(t("ui.link.runs.ask", { now, max }), false))) return false;
  if ((await run(["config", "set", "run.parallel", String(max)], true)) !== 0) return false;
  out(ctx, t("ui.link.runs.done", { max }));
  return true;
}

/** What a link work asks this run alone to work with (spec 181): each left out as by default. */
export interface WorkChoice {
  agent?: string;
  model?: string;
  effort?: string;
}

/** A choice the research offers: strom run's options for it, and what it is said as ("Codex · gpt-6-astra · medium"). */
interface WorkChosen {
  args: string[];
  said: string;
}

/**
 * The link's choice checked against what the research offers (core/runchoice.ts): undefined — none asked, or the same as
 * the default (strom run as it is); false — refused in one sentence (an agent not here, not ready, a model or an effort
 * it does not offer), nothing started.
 */
function workChoice(ctx: Context, t: ReturnType<typeof translator>, tree: Tree, choice: WorkChoice): WorkChosen | undefined | false {
  if (choice.agent === undefined && choice.model === undefined && choice.effort === undefined) return undefined;
  const choices = runChoices(tree, ctx.settings, ctx.env);
  const checked = checkRunChoice(choices, choice);
  if ("refused" in checked) {
    const r = checked.refused;
    const agent = PROFILES[r.agent ?? choice.agent ?? ""]?.name ?? r.agent ?? choice.agent ?? "";
    if (r.held) {
      const resets = r.held.resets ? new Date(r.held.resets).toLocaleString(tree.lang, { weekday: "short", hour: "2-digit", minute: "2-digit" }) : "–";
      const why = ["missing", "cli", "auth", "limit"].includes(r.held.why) ? t(`ui.link.work.why.${r.held.why}` as UIKey, { at: resets }) : t("ui.link.work.why.other");
      stop(ctx, t("ui.link.work.with.held", { agent, why }));
    } else if (r.field === "model") stop(ctx, t("ui.link.work.with.model", { agent, model: choice.model || t("ui.link.work.own") }));
    else if (r.field === "effort") stop(ctx, t("ui.link.work.with.effort", { agent, effort: choice.effort || t("ui.link.work.own") }));
    else stop(ctx, t("ui.link.work.agent", { agent }));
    return false;
  }
  if (!checked.chosen) return undefined;
  const w = checked.with;
  const a = choices.agents.find((x) => x.id === w.agent)!;
  const model = a.models.find((m) => m.id === w.model);
  const said = [a.name, w.model ? (model?.nowName ?? model?.name ?? w.model) : t("ui.link.work.own"), ...(a.efforts.length ? [w.effort || t("ui.link.work.own")] : [])].join(" · ");
  // every field given: the run works with exactly what was checked (another agent's default model and effort too)
  return { args: ["--agent", w.agent, `--model=${w.model}`, ...(a.efforts.length ? [`--effort=${w.effort}`] : [])], said };
}

/** The tasks a link names worked on now (workRun): one session each, in the link's order, on the person's yes. */
async function workOn(ctx: Context, run: Run, lang: string, root: string, tree: Tree, ids: string[], chosen: WorkChosen | undefined): Promise<boolean> {
  const t = translator(lang);
  const held = othersAtWork(tree, tree.env).tasks;
  const named = [...new Set(ids.map((id) => normId(id, "task")))];
  const open = named.map((id) => tree.get<Task>(id)).filter((x): x is Task => !!x && x.type === "task" && !x.retracted && x.state === "open" && !held.has(x.id));
  if (!open.length) return stop(ctx, t("ui.link.work.picked.none"));
  const shown = open.slice(0, WORK_LIST);
  const minutes = ctx.settings.number("run.minutes", tree.config, DEFAULT_RUN_MINUTES);
  const spec = ctx.settings.runGate();
  const gate = spec ? gateLabel(ctx.settings.shared()?.value, spec) : undefined;
  const note = lines(
    open.length < named.length ? t("ui.link.work.picked.gone", { n: named.length - open.length }) : undefined,
    chosen ? t("ui.link.work.with", { with: chosen.said }) : undefined,
    t("ui.link.work.picked.head"),
    ...shown.map((x, k) => `  ${String(k + 1).padStart(2)}. ${truncate(humanTask(tree, x.what, lang), 100)}${lacksImages(tree, x) ? t("ui.plan.images") : ""}`),
    open.length > shown.length ? `      ${t("ui.plan.more", { n: open.length - shown.length })}` : undefined,
    t("ui.link.work.picked", { n: open.length }),
    t("ui.run.limit", { minutes }),
    gate ? t("ui.link.work.gate.once", { gate }) : t("ui.link.work.gate.none"),
    t("ui.link.cost"),
  );
  if (!(await asksToStart(ctx, lang, root, t("ui.link.what.work.picked", { n: open.length }), note, false, false, ctx.settings.runGateOff()))) return false;
  out(ctx, t("ui.link.work.stop"));
  return (await run(["run", ...(chosen ? chosen.args : []), "--task", open.map((x) => x.id).join(",")])) === 0;
}

/**
 * How many sessions of identification now, the queue in `batches` sessions: 1, 2, 3 and the whole queue (at most four
 * answers and 0), each with its minutes and, measured, its price. Suggested: the whole queue when it is three sessions
 * or fewer — what "run now" asks for, a small spend — else one: a long queue is the person's own choice, said in full.
 * undefined: none now (0), the task first in the queue.
 */
export async function placesSessions(ctx: Context, t: ReturnType<typeof translator>, lang: string, tree: Tree, batches: number): Promise<number | undefined> {
  const counts = [...new Set([1, 2, 3].filter((k) => k < batches).concat(batches))];
  const choices = counts.map((k) => {
    const e = identifyEstimate(tree, k).queue!;
    const usd = e.usd ? t("ui.link.places.count.usd", { from: humanCost(e.usd[0], lang), to: humanCost(e.usd[1], lang) }) : "";
    return { label: t(k === batches ? "ui.link.places.count.all" : "ui.link.places.count", { n: k, from: e.minutes[0], to: e.minutes[1], usd }) };
  });
  const i = await ctx.choose(t("ui.link.places.how", { batches }), choices, batches <= 3 ? counts.length - 1 : 0, { back: t("ui.link.places.none") });
  return i === undefined ? undefined : counts[i];
}

/**
 * strom's fixes from a link (strom-research://fixes): what it names shown, and set right or put back only by the person
 * here — strom fixes run and undo ask them themselves (never --yes, never the link's own answer). No fix named: the list,
 * or each that waits in turn, as the menu's Maintenance does it; where nobody reads (an archive, a research waiting for
 * its agent) only the checks that rewrite. A paid check named there is refused before (commands/links.ts).
 */
export async function fixesDo(ctx: Context, run: Run, lang: string, root: string, id?: string, what?: "undo"): Promise<boolean> {
  const tree = Tree.open(root, ctx.env);
  const check = id ? fixCheck(id) : undefined;
  if (!check) {
    const quiet = actsAsArchive(tree);
    const waits = (pendingFixes(tree, fixEnv(ctx, tree)) ?? []).filter((p) => !quiet || quietCheck(p.check));
    if (!waits.length) return (await run(["fixes"])) === 0;
    if (!quiet || isArchive(tree)) return (await run(["fixes", "run"])) === 0;
    let done = true;
    for (const p of waits) done = (await run(["fixes", "run", p.check.id])) === 0 && done;
    return done;
  }
  // put back: only what rewrites keeps what it set right — shown first, then the person's question here (strom fixes
  // undo itself asks nothing more at a terminal); one that reads again is shown (nothing to put back)
  if (what === "undo") {
    // (a device's preview runs nothing: nothing to put back is what the terminal shows)
    const back = check.remedy === "rewrite" && !!check.applied?.(tree);
    if (!(ctx.devicePreview && back) && (await run(["fixes", "show", check.id])) !== 0) return false;
    if (!back) return false;
    const t = translator(lang);
    if (!(await asks(ctx, lang, root, t("ui.link.what.fixes.undo", { name: t(`ui.fixes.${check.id}.name` as UIKey) }), undefined, false))) return false;
    return (await run(["fixes", "undo", check.id])) === 0;
  }
  const waits = (pendingFixes(tree, fixEnv(ctx, tree)) ?? []).some((p) => p.check.id === check.id);
  // one that reads again (paid readings, strom's readers): the agent's CLI not here said before its estimate
  if (waits && !quietCheck(check) && !(await agentCliHere(ctx, run, lang, tree))) return false;
  // from a device (spec 157 U4): the question of what is set right by rules asked there, its yes handed to strom fixes
  // for that question alone (a number after a municipality, a record of either fact: asked here all the same)
  if (waits && check.remedy === "rewrite" && (ctx.devicePreview || ctx.deviceYes)) {
    const n = fixStates(tree, fixEnv(ctx, tree)).find((s) => s.check.id === check.id)?.found.rewrites?.length ?? 0;
    if (n) {
      if (!(await asks(ctx, lang, root, translator(lang)("ui.link.what.fixes.run", { name: translator(lang)(`ui.fixes.${check.id}.name` as UIKey), n })))) return false;
      if (ctx.deviceYes) {
        const { yes } = newYes(root, `fixes run ${check.id}`, ctx.deviceYes.id);
        sendYes(root, yes);
        ctx.env.STROM_DEVICE_YES = yes;
        try {
          return (await run(["fixes", "run", check.id])) === 0;
        } finally {
          delete ctx.env.STROM_DEVICE_YES;
          takeYes(root, yes, `fixes run ${check.id}`, ctx.deviceYes.id);
        }
      }
    }
  }
  return (await run(waits ? ["fixes", "run", check.id] : ["fixes", "show", check.id])) === 0;
}

/**
 * The research back in time from a link (strom-research://back): the change the app names by its hash, else the earlier
 * changes to pick from as the menu's look through the family tree offers them — then strom history back itself: the
 * preview and the person's yes here (never the link's own answer). A change that is no return (the state now, one not of
 * this research) is said by it. Its exit code; undefined when nothing was run (none to pick, or 0 for back).
 */
export async function backDo(ctx: Context, run: Run, lang: string, root: string, change?: string): Promise<number | undefined> {
  if (change) return run(["history", "back", change]);
  const t = translator(lang);
  // the newest change is the state now: the earlier ones offered
  const rows = historyRows(Tree.open(root, ctx.env), 10).filter((r) => !r.now).slice(0, 9);
  if (!rows.length) {
    out(ctx, t("ui.back.none"));
    return undefined;
  }
  const i = await ctx.choose(t("ui.back.pick"), rows.map((r) => ({ label: `${r.when} — ${r.text}` })), 0, { back: t("ui.browse.back") });
  if (i === undefined) return undefined;
  return run(["history", "back", rows[i]!.change]);
}

/** A direction of the research paused, ended (each with the person's reason, if they give one) or taken up again. */
export async function directionDo(ctx: Context, run: Run, lang: string, root: string, id: string, what: "pause" | "done" | "resume"): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const r = tree.get<Research>(id);
  if (!r || r.type !== "research") return stop(ctx, t("ui.link.direction.none", { id }));
  const state = what === "pause" ? "paused" : what === "resume" ? "active" : "done";
  if (r.state === state) return stop(ctx, state === "active" ? t("ui.research.exists", { name: r.name }) : t("ui.link.direction.cannot", { name: r.name, state: t(`ui.dirs.${state}`) }));
  if (!(await asks(ctx, lang, root, t(`ui.link.what.direction.${what}`, { name: r.name, n: directionTasks(tree, r.id) })))) return false;
  let reason: string | undefined;
  if (what !== "resume") {
    reason = (await ctx.ask(t("ui.link.direction.why"))).trim();
    if (reason === "0") return false;
  }
  await setDirection(ctx, run, lang, root, r, what, reason || undefined);
  return true;
}

/** A session at work asked to finish: its agent writes down what it found and closes it; a run starts no next one. */
export async function finishSession(ctx: Context, run: Run, lang: string, root: string, id: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const s = tree.get<Session>(id);
  if (!s || s.type !== "session" || s.state !== "open") return stop(ctx, t("ui.link.finish.none", { session: id }));
  const task = s.task ? tree.get<Task>(s.task) : undefined;
  const agent = PROFILES[s.agent ?? ""]?.name ?? s.agent ?? "";
  if (!(await asks(ctx, lang, root, t("ui.link.what.finish", { agent, session: s.id, task: task ? truncate(humanTask(tree, task.what, lang), 80) : "–" })))) return false;
  return (await run(["session", "finish", s.id])) === 0;
}

/**
 * A run asked to finish and end (strom-research://finish?run=…, spec 126): its session's agent writes down what it
 * found and closes it, the run starts no next one; a run that waits (its gate, the plan's limit, an archive) ends at
 * once — strom run stop <run> --finish on the person's yes. A run no longer at work: said, nothing asked.
 */
export async function finishRun(ctx: Context, run: Run, lang: string, root: string, id: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const w = runsAtWork(root).find((x) => x.id === id);
  if (!w) return stop(ctx, t("ui.link.finish.run.none"));
  const r = w.research ? tree.get<Research>(w.research) : undefined;
  const agent = PROFILES[w.agent ?? ""]?.name ?? w.agent ?? "";
  const what = r?.type === "research" ? `${r.name} (${r.id})` : t("ui.link.finish.run.queue");
  if (!(await asks(ctx, lang, root, t("ui.link.what.finish.run", { agent, line: what })))) return false;
  return (await run(["run", "stop", id, "--finish"])) === 0;
}

/** The agent's sessions, the latest first, and what this month's cost. */
export function sessionsView(ctx: Context, lang: string, root: string): void {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const all = tree.list<Session>("session").sort((a, b) => b.started.localeCompare(a.started));
  out(ctx, t("ui.link.sessions.title", { name: tree.config.name }));
  if (!all.length) return void out(ctx, `  ${t("ui.link.sessions.none")}`);
  const month = monthSpend(tree, new Date().toISOString().slice(0, 7));
  out(ctx, t("ui.link.sessions.month", { n: month.sessions, cost: humanCost(month.amount, lang) }));
  out(ctx, "");
  const shown = all.slice(0, 15);
  for (const s of shown) {
    const task = s.task ? tree.get<Task>(s.task) : undefined;
    const agent = sessionSaid(s, lang) ?? PROFILES[s.agent ?? ""]?.name ?? s.agent ?? "";
    const what = truncate(humanTask(tree, task?.what ?? s.summary ?? "", lang), 80);
    const spent = sessionCost(s.metrics);
    const cost = spent !== undefined ? `${humanCost(spent, lang)}${costPartial(s.metrics) ? "+" : ""}` : "";
    out(ctx, `  ${humanDay(s.started, lang)}  ${[agent, what, cost].filter(Boolean).join(" · ")}`);
  }
  if (all.length > shown.length) out(ctx, `  ${t("ui.link.sessions.more", { n: all.length - shown.length })}`);
}

/**
 * A conflict the person decides: which claim holds (or their own words), and why. The side picked in the Strom app
 * already (take): only confirmed, and why — that side taken (a conflict not decided by side: the claims offered).
 */
export async function decideConflict(ctx: Context, run: Run, lang: string, root: string, id: string, take?: "user" | "research"): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const c = tree.get<Conflict>(id);
  if (!c || c.type !== "conflict") return stop(ctx, t("ui.link.conflict.none", { id }));
  if (c.state === "resolved") return stop(ctx, t("ui.link.conflict.decided", { resolution: c.resolution ?? "" }));
  const sides = take ? sidesOf(c) : undefined;
  if (take && sides) {
    const value = sideText(tree, c, sides[take]) || t("ui.link.conflict.empty");
    // two sends of the Strom app (spec 094 K2.2): the side named by its device, as What waits and the app name it — the
    // user's side is the later send that opened the conflict, the research's the earlier one it holds
    const devices = sentDevices(lang, c);
    const what = devices
      ? t("ui.link.what.conflict.sent", { title: c.title, device: take === "user" ? devices.later : devices.earlier, value })
      : t(take === "user" ? "ui.link.what.conflict.user" : "ui.link.what.conflict.research", { title: c.title, value });
    if (!(await asks(ctx, lang, root, what))) return false;
    // the side picked in the app: confirmed is enough (the app says it only asks to confirm) — why may be said, Enter skips
    const said = (await ctx.ask(t("ui.link.conflict.whyMaybe"))).trim();
    if (said === "0") return false;
    const why = said || t("ui.link.conflict.inApp");
    // decided meanwhile (the Strom app, a device, another terminal — spec 174 U3 V6): said, nothing written
    const decided = decidedMeanwhile(ctx, root, id);
    if (decided !== undefined) return stop(ctx, t("ui.link.conflict.decided", { resolution: decided }));
    if ((await run(["conflict", "resolve", id, `--take=${take}`, "--from-app", `--reasoning=${t("ui.link.conflict.by", { why })}`], true)) !== 0) return false;
    out(ctx, t("ui.link.conflict.done"));
    return true;
  }
  if (!(await asks(ctx, lang, root, t("ui.link.what.conflict.decide", { title: c.title })))) return false;
  return pickClaim(ctx, run, lang, tree, c);
}

/**
 * The value a decided conflict chose written into the person's fact (strom-research://conflict?…&do=apply, spec 196
 * §G.3): what the fact holds and what the decision chose said, confirmed, then strom conflict apply --from-app. An open
 * conflict, or a fact holding the value already: only said, nothing written.
 */
export async function applyConflictLink(ctx: Context, run: Run, lang: string, root: string, id: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const c = tree.get<Conflict>(id);
  if (!c || c.type !== "conflict") return stop(ctx, t("ui.link.conflict.none", { id }));
  if (c.state !== "resolved") return stop(ctx, t("ui.link.conflict.undecided", { id }));
  const offer = applyOffer(tree, c);
  if (!offer) return stop(ctx, t("ui.link.conflict.nothingToApply", { id }));
  if (!(await asks(ctx, lang, root, t("ui.link.what.conflict.apply", { title: c.title, event: offer.event, was: offer.was || "—", value: offer.value })))) return false;
  return (await run(["conflict", "apply", c.id, `--value=${offer.value}`, `--expect=${offer.was}`, "--from-app"], true)) === 0;
}

/**
 * The decision of a conflict made while the person was asked here (read afresh: the Strom app, a device or another
 * terminal decided it meanwhile), else none — the terminal then writes nothing (spec 174 U3 V6).
 */
function decidedMeanwhile(ctx: Context, root: string, id: string): string | undefined {
  const now = Tree.open(root, ctx.env).get<Conflict>(id);
  return now?.type === "conflict" && now.state === "resolved" ? (now.resolution ?? "") : undefined;
}

/**
 * A hypothesis the Strom app asks to decide (strom-research://hypothesis?…&do=decide): open with or without a proposal,
 * or decided — its decision changed — on the screen of What waits; an unknown one only said.
 */
export async function hypothesisDo(ctx: Context, run: Run, lang: string, root: string, id: string, how: HypothesisHow = "decide", variant?: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const h = tree.get<Hypothesis>(normId(id, "hypothesis"));
  if (!h || h.type !== "hypothesis" || h.retracted || h.mergedInto) return stop(ctx, t("ui.link.hypothesis.none", { id }));
  // picked in the app (a variant, none holds, left open, taken back): only a pick among closed choices — whose child,
  // which couple; the rest (the same person, siblings) is decided here, on its whole screen
  const picked = how !== "decide" || variant !== undefined;
  if (picked && !pickableInApp(h)) out(ctx, t("ui.link.hypothesis.notInApp", { id: h.id }));
  else if (picked) return hypothesisPicked(ctx, run, lang, root, h, how, variant);
  if (!(await asks(ctx, lang, root, t(h.state === "open" ? "ui.link.what.hypothesis.decide" : "ui.link.what.hypothesis.change", { question: truncate(humanClaim(tree, h.question), 120) })))) return false;
  const { decideHypothesis } = await import("./menu-waiting.ts");
  return decideHypothesis(ctx, run, lang, root, h.id);
}

/** What a link of the Strom app does with one hypothesis (strom-research://hypothesis?…&do=). */
export type HypothesisHow = "decide" | "abandon" | "keep-open" | "reopen";

/** People a decision joins to the tree from which the terminal says how many (the app's K1.4: "a large part of the tree"). */
export const HYPOTHESIS_BIG_JOIN = 50;

/** One link of a variant in the research language — into the family it went to, when there is one. */
function linkSaid(t: ReturnType<typeof translator>, tree: Tree, l: VariantLink, family?: string): string {
  if (l.kind === "child") {
    const of = family ?? l.family;
    return t("ui.hypothesis.tree.child", { child: whoSaid(tree, l.person), family: of ? whoSaid(tree, of) : (l.parents ?? []).map((p) => whoSaid(tree, p)).join(" + ") });
  }
  const [a = "", b = ""] = l.persons.map((p) => whoSaid(tree, p));
  if (l.kind === "partners") return `${t("ui.hypothesis.tree.couple", { a, b })}${family ? ` (${family})` : ""}`;
  if (l.kind === "same") return t("ui.hypothesis.tree.same", { a, b });
  return t("ui.hypothesis.tree.siblings", { people: l.persons.map((p) => whoSaid(tree, p)).join(", ") });
}

/** Whether a link a decision wrote is on the tree still: its family there, the child in it. */
function stillOnTree(tree: Tree, w: HypothesisWrote): boolean {
  const f = tree.get<Family>(w.family);
  if (!f || f.type !== "family" || f.retracted) return false;
  return w.made || w.link.kind !== "child" || f.children.some((c) => c.person === (w.link as { person: string }).person);
}

/**
 * What the person's decision did on the tree, said right after it in the research language (spec 074 K1.5): the links
 * of its variant on the tree now, what an earlier decision wrote taken off (or kept: other work stands on it), the
 * links not written (the tree refused them, a merge, siblings). `before`: the hypothesis as it was before the decision.
 */
export function decisionOnTree(lang: string, root: string, env: Context["env"], before: Hypothesis): string[] {
  const t = translator(lang);
  const tree = Tree.open(root, env);
  const h = tree.get<Hypothesis>(before.id);
  if (!h || h.type !== "hypothesis") return [];
  const key = (w: HypothesisWrote) => `${w.family} ${linkKey(w.link)} ${w.at}`;
  const had = new Set((before.wrote ?? []).map(key));
  const has = new Set((h.wrote ?? []).map(key));
  const now = (h.wrote ?? []).filter((w) => !had.has(key(w)));
  const gone = (before.wrote ?? []).filter((w) => !has.has(key(w)));
  const off = gone.filter((w) => !stillOnTree(tree, w));
  const kept = gone.filter((w) => stillOnTree(tree, w));
  const chosen = h.state === "decided" ? h.variants.find((v) => v.label === h.chosen) : undefined;
  const recorded = new Set(recordedOfDecision(tree, h).map(linkKey));
  const notNow = (chosen?.links ?? []).filter((l) => !recorded.has(linkKey(l)));
  const say = (ws: HypothesisWrote[]) => ws.map((w) => linkSaid(t, tree, w.link, w.family)).join("; ");
  // each link not written with why (a child kept in the family of an earlier link other work stands on: that)
  const keptIn = new Set(kept.map((w) => w.family));
  const whyNot = (l: VariantLink) => {
    const why = whyNotWritten(tree, l);
    const said = why.code === "parents" && why.family && keptIn.has(why.family) ? t("ui.hypothesis.why.kept") : why.code === "parents" ? t("ui.hypothesis.why.parents", { family: whoSaid(tree, why.family ?? "") }) : t(`ui.hypothesis.why.${why.code}`);
    return t("ui.hypothesis.tree.whyNot", { link: linkSaid(t, tree, l), why: said });
  };
  // what is the agent's still: said only of what is left to it (never in an archive)
  const left = h.state === "decided" && !actsAsArchive(tree) ? leftToAgent(tree, h.id) : undefined;
  return [
    off.length ? t("ui.hypothesis.tree.off", { links: say(off) }) : undefined,
    kept.length ? t("ui.hypothesis.tree.kept", { links: say(kept) }) : undefined,
    now.length ? t("ui.hypothesis.tree.now", { links: say(now) }) : undefined,
    notNow.length ? t("ui.hypothesis.tree.notNow", { links: notNow.map(whyNot).join("; ") }) : undefined,
    // a child with birth parents elsewhere the person may move now (spec 194 K5.2; also in What waits)
    ...moveOffers(tree, h).map((o) => t("ui.hypothesis.move.offer", { child: whoSaid(tree, o.person), from: whoSaid(tree, o.from), to: whoSaid(tree, o.to), command: moveCommand(h.id, o) })),
    left ? t(left === "both" ? "ui.hypothesis.decided.next" : left === "links" ? "ui.hypothesis.decided.links" : "ui.hypothesis.decided.sources") : undefined,
  ].filter((x): x is string => !!x);
}

/**
 * Said before a decision is changed to another variant (spec 074 K1.5): the links of the earlier decision that stay on
 * the tree (other work stands on them) and the links of the new variant that cannot be written because of them — the
 * person then goes on or cancels. Nothing kept against it: none.
 */
export function changeWarning(lang: string, tree: Tree, h: Hypothesis, v: HypothesisVariant | undefined): string | undefined {
  const { kept, blocked } = changeKeeps(tree, h, v);
  if (!blocked.length) return undefined;
  const t = translator(lang);
  return t("ui.hypothesis.tree.stays", { kept: kept.map((w) => linkSaid(t, tree, w.link, w.family)).join("; "), links: blocked.map((l) => linkSaid(t, tree, l)).join("; ") });
}

/** How a decided hypothesis stands, said in one line: for which variant (or none holds), by whom (never an agent in an archive), when. */
function decidedLine(t: (key: UIKey, values?: Record<string, string | number>) => string, tree: Tree, h: Hypothesis, lang: string): string {
  const day = humanDay(h.decidedAt ?? h.updated, lang);
  const by = agentDecided(h) ? (actsAsArchive(tree) ? "" : t("ui.link.hypothesis.by.agent", { day })) : h.decidedIn === "app" ? t("ui.link.hypothesis.by.app", { day }) : t("ui.link.hypothesis.by.person", { day });
  const said = h.state === "abandoned" ? t("ui.link.hypothesis.isAbandoned", { id: h.id, by }) : t("ui.link.hypothesis.isDecided", { id: h.id, variant: h.chosen ?? "–", by });
  // a day that ends with its own dot ("10. 11.") ends the sentence: never "10. 11.."
  return said.replace(/(?<!\.)\.\.(?!\.)/gu, ".");
}

/**
 * A pick of the Strom app, confirmed here (spec 074): its question, what was picked (a variant — with how many people
 * it joins to the tree from HYPOTHESIS_BIG_JOIN —, none holds, left open, the decision taken back) and the person's yes;
 * then why, Enter for the app's words. Written as the person's decision in the app (--from-app). Decided meanwhile,
 * the same already, or taken back where the tree records the decision: said, nothing written.
 */
async function hypothesisPicked(ctx: Context, run: Run, lang: string, root: string, h: Hypothesis, how: HypothesisHow, label?: string): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const archive = actsAsArchive(tree);
  const p = archive ? undefined : h.proposal;
  out(ctx, ["", ` ${h.id} · ${humanClaim(tree, h.question)}`, ...h.variants.map((v) => `    ${v.label}) ${truncate(humanClaim(tree, v.claim), 110)}`), ...(h.state !== "open" ? [`    ${decidedLine(t, tree, h, lang)}`] : []), ""].join("\n"));
  const why = async (fallback: string): Promise<string | undefined> => {
    const said = (await ctx.ask(t("ui.link.hypothesis.why", { reason: fallback }))).trim();
    return said === "0" ? undefined : said || fallback;
  };
  // decided otherwise while the person was asked here (the Strom app, a device, another terminal — spec 174 U3 V6): said,
  // nothing written
  const meanwhile = (): string | undefined => {
    const fresh = Tree.open(root, ctx.env);
    const now = fresh.get<Hypothesis>(h.id);
    const mark = (x: Hypothesis) => `${x.state}|${x.chosen ?? ""}|${x.decidedAt ?? ""}|${x.leftOpen ? "left" : ""}|${x.proposal?.at ?? ""}`;
    if (!now || now.type !== "hypothesis" || mark(now) === mark(h)) return undefined;
    return now.state === "open" ? t("ui.link.hypothesis.isOpen", { id: h.id }) : `${decidedLine(t, fresh, now, lang)} ${t("ui.link.hypothesis.nothing")}`;
  };
  const decide = async (argv: string[], done: UIKey): Promise<boolean> => {
    const changed = meanwhile();
    if (changed) return stop(ctx, changed);
    if ((await run(["hypothesis", "decide", h.id, ...argv, "--from-app"], true)) !== 0) return false;
    out(ctx, [t(done, { id: h.id }), ...decisionOnTree(lang, root, ctx.env, h)].join("\n"));
    return true;
  };
  if (how === "decide") {
    const v = h.variants.find((x) => x.label === label);
    if (!v) return stop(ctx, t("ui.link.hypothesis.noVariant", { id: h.id, variant: label ?? "", labels: h.variants.map((x) => x.label).join(", ") }));
    if (h.state === "decided" && h.chosen === v.label) return stop(ctx, `${decidedLine(t, tree, h, lang)} ${t("ui.link.hypothesis.nothing")}`);
    const n = branchJoined(tree, h, v);
    const what = t(h.state === "open" ? "ui.link.what.hypothesis.pick" : "ui.link.what.hypothesis.repick", { id: h.id, variant: v.label, claim: truncate(humanClaim(tree, v.claim), 110) });
    // the earlier link stays (other work stands on it) and the new one cannot be written: said first, cancel suggested
    const stays = changeWarning(lang, tree, h, v);
    // a variant that connects nothing, and nothing of an earlier decision on the tree to take off: only the decision is
    // written — said, never a promise of a change (spec 074 K1.6)
    const same = !v.links?.length && !(h.wrote ?? []).some((w) => stillOnTree(tree, w));
    if (!(await asks(ctx, lang, root, what, lines(same ? t("ui.link.hypothesis.treeSame") : undefined, n >= HYPOTHESIS_BIG_JOIN ? t("ui.link.hypothesis.joins", { n }) : undefined, stays) || undefined, !stays))) return false;
    const reason = await why(t(h.state === "open" ? "ui.link.hypothesis.pick.default" : "ui.link.hypothesis.repick.default", { variant: v.label }));
    if (!reason) return false;
    return decide([`--variant=${v.label}`, `--decision=${reason}`, ...(h.state === "open" ? [] : [`--reason=${reason}`])], "ui.link.hypothesis.done");
  }
  if (how === "abandon") {
    if (h.state === "abandoned") return stop(ctx, `${decidedLine(t, tree, h, lang)} ${t("ui.link.hypothesis.nothing")}`);
    if (!(await asks(ctx, lang, root, t("ui.link.what.hypothesis.abandon", { id: h.id })))) return false;
    const reason = await why(t("ui.link.hypothesis.abandon.default"));
    if (!reason) return false;
    return decide(["--abandon", `--decision=${reason}`, ...(h.state === "open" ? [] : [`--reason=${reason}`])], "ui.link.hypothesis.abandoned");
  }
  if (how === "keep-open") {
    // left open: an open one only (a decided one is taken back: reopen); one the person left open already, with no
    // proposal since, needs nothing
    if (h.state !== "open") return stop(ctx, `${decidedLine(t, tree, h, lang)} ${t("ui.link.hypothesis.keepDecided")}`);
    if (!p && h.leftOpen) return stop(ctx, t("ui.link.hypothesis.leftAlready", { id: h.id }));
    if (!(await asks(ctx, lang, root, t(p ? "ui.link.what.hypothesis.keepProposal" : "ui.link.what.hypothesis.keep", { id: h.id })))) return false;
    const changed = meanwhile();
    if (changed) return stop(ctx, changed);
    if ((await run(["hypothesis", "decide", h.id, "--keep-open"], true)) !== 0) return false;
    out(ctx, t("ui.link.hypothesis.kept", { id: h.id }));
    return true;
  }
  // taken back: open again, what the decision wrote taken off — while no agent recorded it and no other work stands on it
  if (h.state === "open") return stop(ctx, t("ui.link.hypothesis.isOpen", { id: h.id }));
  const blocked = reopenBlock(tree, h);
  if (blocked) return stop(ctx, t(blocked.type === "tree" ? "ui.link.hypothesis.recorded" : "ui.link.hypothesis.work", { id: h.id, n: blocked.count }));
  if (!(await asks(ctx, lang, root, t("ui.link.what.hypothesis.reopen", { id: h.id })))) return false;
  const reason = await why(t("ui.link.hypothesis.reopen.default"));
  if (!reason) return false;
  return decide(["--reopen", `--reason=${reason}`], "ui.link.hypothesis.reopened");
}

/**
 * The agent's proposals of several hypotheses taken at once, as the Strom app asks it (strom-research://hypotheses?…&
 * do=accept&ids=, spec 074 P2): each listed with what it would decide (and how many people it joins), those it cannot
 * take with why (none, no proposal, not a pick of the app's); one yes, then each decided as proposed — the person's, in
 * the app. True when any was written.
 */
export async function acceptProposals(ctx: Context, run: Run, lang: string, root: string, ids: string[]): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const archive = actsAsArchive(tree);
  const take: Hypothesis[] = [];
  const said: string[] = [];
  for (const id of ids) {
    const h = tree.get<Hypothesis>(normId(id, "hypothesis"));
    if (!h || h.type !== "hypothesis" || h.retracted || h.mergedInto) said.push(`  ${t("ui.link.accept.skip.none", { id })}`);
    else if (!h.proposal || archive) said.push(`  ${t("ui.link.accept.skip.noProposal", { id: h.id })}`);
    else if (!pickableInApp(h)) said.push(`  ${t("ui.link.accept.skip.notInApp", { id: h.id })}`);
    else take.push(h);
  }
  // a decided one changed to the proposal whose old link stays (other work stands on it) and whose new one cannot be
  // written: said first, as on the hypothesis's own screen — nothing promised of it, cancel suggested (spec 074 K1.5)
  let stays = false;
  const line = (h: Hypothesis): string[] => {
    const p = h.proposal!;
    if (p.abandon || !p.variant) return [`  ${t("ui.link.accept.none", { id: h.id, question: truncate(humanClaim(tree, h.question), 80) })}`];
    const v = h.variants.find((x) => x.label === p.variant);
    const warn = changeWarning(lang, tree, h, v);
    if (warn) stays = true;
    const n = v && !warn ? branchJoined(tree, h, v) : 0;
    return [`  ${t("ui.link.accept.variant", { id: h.id, variant: p.variant, claim: truncate(humanClaim(tree, v?.claim ?? ""), 80) })}${n ? ` ${t("ui.link.accept.joins", { n })}` : ""}`, ...(warn ? [`    ${warn}`] : [])];
  };
  if (!take.length) return stop(ctx, [t("ui.link.accept.nothing"), ...said].join("\n"));
  out(ctx, ["", t("ui.link.accept.list"), ...take.flatMap(line), ...(said.length ? ["", t("ui.link.accept.skipped"), ...said] : []), ""].join("\n"));
  if (!(await asks(ctx, lang, root, t("ui.link.what.hypotheses.accept", { n: take.length }), undefined, !stays))) return false;
  let done = 0;
  const said2: string[] = [];
  for (const h of take)
    if ((await run(["hypothesis", "decide", h.id, "--proposed", "--from-app"], true)) === 0) {
      done++;
      said2.push(...decisionOnTree(lang, root, ctx.env, h).map((x) => `  ${h.id}: ${x}`));
    }
  out(ctx, [t("ui.link.accept.done", { n: done }), ...said2].join("\n"));
  return done > 0;
}

/**
 * Who decides the hypotheses, as the Strom app asks it (strom-research://hypotheses?…&decide=agent|person): the agent
 * only on the person's yes here — what it means said first (strom config set hypotheses.decide agent --for-tree, the
 * person's own in this terminal); back to the person at once.
 */
export async function hypothesesDo(ctx: Context, run: Run, lang: string, root: string, decide: "agent" | "person"): Promise<boolean> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  if (ctx.settings.hypothesesDecide(tree.config) === decide) return stop(ctx, t(decide === "agent" ? "ui.link.hypotheses.agent.already" : "ui.link.hypotheses.person.already"));
  if (decide === "agent" && !(await asks(ctx, lang, root, t("ui.link.what.hypotheses.agent"), t("ui.consent.hypotheses.agent"), false))) return false;
  if ((await run(["config", "set", "hypotheses.decide", decide, "--for-tree"], true)) !== 0) return false;
  ctx.settings.reload();
  out(ctx, t(decide === "agent" ? "ui.link.hypotheses.agent.done" : "ui.link.hypotheses.person.done"));
  return true;
}

/**
 * The agent deciding the results of tasks handed over, as the Strom app asks it (strom-research://handover?…&decide=agent):
 * what it means and the question are the command's own (strom config set handover.decide.<source> agent --for-tree).
 */
export async function handoverDecideDo(ctx: Context, run: Run, lang: string, root: string, source: DecideSource): Promise<boolean> {
  const t = translator(lang);
  const own = source === "own";
  if (handoverDecides(ctx.settings, root)[source] === "agent") return stop(ctx, t(own ? "ui.link.handover.own.already" : "ui.link.handover.other.already"));
  out(ctx, t("ui.link.asks", { what: t(own ? "ui.link.what.handover.own" : "ui.link.what.handover.other"), name: Tree.open(root, ctx.env).config.name }));
  if ((await run(["config", "set", decideKey(source), "agent", "--for-tree"], true)) !== 0) return false;
  ctx.settings.reload();
  if (handoverDecides(ctx.settings, root)[source] !== "agent") return false;
  out(ctx, t(own ? "ui.link.handover.own.done" : "ui.link.handover.other.done"));
  return true;
}

/** Why the person decides so: asked until said ("0" or no more answers: nothing decided). */
export async function askWhy(ctx: Context, lang: string): Promise<string | undefined> {
  const t = translator(lang);
  let why = "";
  while (!why) {
    why = (await ctx.ask(t("ui.link.conflict.why"))).trim();
    // said: taken, even as the last answer there is; nothing said and nothing more to read: nothing decided
    if (why === "0" || (!why && outOfAnswers(ctx))) return undefined;
  }
  return why;
}

/** A conflict decided by which claim holds (or the person's own words), and why — 0 leaves it open (the menu's `back`: Enter too). */
export async function pickClaim(ctx: Context, run: Run, lang: string, tree: Tree, c: Conflict, back?: string): Promise<boolean> {
  const t = translator(lang);
  const id = c.id;
  const sourceOf = (x: Conflict["claims"][number]) => settledClaim(tree, c, x).source;
  const claim = (x: Conflict["claims"][number]) => {
    const s = sourceOf(x);
    return `${claimText(tree, c, x)}${s ? ` — ${tree.get<Source>(s)?.title ?? s}` : ""}`;
  };
  const i = await ctx.choose(t("ui.link.conflict.pick"), [...c.claims.map((x) => ({ label: claim(x) })), { label: t("ui.link.conflict.other") }], back ? c.claims.length + 1 : 0, { back: back ?? t("ui.browse.back") });
  if (i === undefined) return false;
  let resolution = i < c.claims.length ? claimResolution(tree, c, c.claims[i]!) : "";
  if (!resolution) {
    resolution = (await ctx.ask(t("ui.link.conflict.own"))).trim();
    if (!resolution || resolution === "0") return false;
  }
  const why = await askWhy(ctx, lang);
  if (!why) return false;
  // a side of a conflict of the user's edit picked: that side taken — the user's value written into the fact (found: the
  // value with its source named neither side, the conflict closed and nothing written)
  const side = i < c.claims.length ? sideOf(c, c.claims[i]!) : undefined;
  // decided meanwhile (the Strom app, a device, another terminal — spec 174 U3 V6): said, nothing written
  const decided = decidedMeanwhile(ctx, tree.root, id);
  if (decided !== undefined) return stop(ctx, t("ui.link.conflict.decided", { resolution: decided }));
  if ((await run(["conflict", "resolve", id, `--resolution=${resolution}`, ...(side ? [`--take=${side}`] : []), `--reasoning=${t("ui.link.conflict.by", { why })}`], true)) !== 0) return false;
  out(ctx, t("ui.link.conflict.done"));
  return true;
}

/**
 * A story the person read and approves: no longer a draft, locked. Beside an approved one, its new version: read and
 * approved in its place, or not wanted (keep: the approved one stays) — as the menu's "What waits for you".
 */
export async function approveStory(ctx: Context, run: Run, lang: string, root: string, person: Person | Family | House, who: string, how: "final" | "keep" = "final"): Promise<boolean> {
  const t = translator(lang);
  const st = person.story;
  if (!st) return stop(ctx, t("ui.link.story.none", { person: who }));
  if (st.draft) {
    const { decideStory } = await import("./menu-waiting.ts");
    return decideStory(ctx, run, lang, root, person.id, who, how);
  }
  if (how === "keep") return stop(ctx, t("ui.link.story.nonew", { person: who }));
  if (st.status === "final") return stop(ctx, t("ui.link.story.final", { person: who }));
  out(ctx, lines(st.title ? `„${st.title}“` : undefined, "", st.text.replace(/\*\*/g, ""), ""));
  // a couple's story said as the couple's, never as a person's
  const what = person.type === "family" ? t("ui.link.what.story.couple", { couple: who }) : person.type === "house" ? t("ui.link.what.story.house", { house: who }) : t("ui.link.what.story", { person: who });
  if (!(await asks(ctx, lang, root, what))) return false;
  if ((await run(["story", "approve", person.id], true)) !== 0) return false;
  out(ctx, t("ui.link.story.done"));
  return true;
}

/**
 * What the research took from the Strom app, taken back on the person's word — asked by the app's link, or by the person
 * in the menu (then never "the Strom app asks": found on Mac).
 */
export async function undoSending(ctx: Context, run: Run, lang: string, root: string, id: string, fromMenu = false): Promise<boolean> {
  const t = translator(lang);
  const input = Tree.open(root, ctx.env).get<SyncInput>(id);
  if (!input || input.type !== "input" || !input.sync) return stop(ctx, t("ui.link.sync.none", { input: id }));
  if (input.sync.undone) return stop(ctx, t("ui.link.sync.was"));
  // what goes back, line by line, before the person says yes — and no is what Enter says (found on Windows: "2 changes"
  // of a send the app counted as 1, a yes on Enter)
  const preview = Tree.open(root, ctx.env);
  preview.dryRun = true;
  // what another device's send or the research changed since stays as it is (spec 094 K2.3): said with the rest
  const kept: UndoKept[] = [];
  preview.withTreeLock(() => undoSync(preview, input, kept));
  const ops = actsAsArchive(preview) ? preview.written.filter((o) => !o.op.startsWith("task.")) : preview.written;
  // what it is now beside what it goes back to (found on Mac: only the value it would have again)
  const said = [
    ...changeLines(preview, ops, "", lang, Tree.open(root, ctx.env)).map((l) => `  ${l.text}`),
    ...keptLines(preview, kept).map((l) => `  ${l}`),
    // whom its removal took away on the person's word stays away (found by the verification: nothing said of it)
    ...removedByItsDecision(preview, input).map((r) => `  ${t("ui.sync.undone.stillRemoved", { name: r.name, person: r.person, id: r.conflict })}`),
  ];
  // the device of the app it came from (spec 094): beside when, so two devices' sends are told apart
  const when = `${humanWhen(input.created, lang)}${input.sync?.client ? ` · ${clientLabel(input.sync.client)}` : ""}`;
  if (fromMenu) {
    out(ctx, lines(t("ui.more.undo.what", { when }), ...said, ""));
    if (!(await ctx.confirm(t("ui.link.go"), false))) return false;
  } else if (!(await asks(ctx, lang, root, t("ui.link.what.sync", { when }), lines(...said), false))) return false;
  return (await run(["sync", "undo", id])) === 0;
}

/**
 * The research made from the tree's file with no browser to connect: taken in as the app's trees are (strom sync
 * --apply --force, without its images: its sources the research's), then what came of it said — and the first
 * conversation offered.
 */
async function fromFile(ctx: Context, run: Run, root: string, name: string, file: string, from: string): Promise<boolean> {
  const t = translator(Tree.open(root, ctx.env).lang);
  // the move is finished later — strom app, once a browser that reaches strom is here (D10)
  noteMovedByFile(root, { from, file });
  const dir = path.join(root, SYNC_INBOX);
  fs.mkdirSync(dir, { recursive: true });
  const kept = path.join(dir, `${safeFolderName(name)}.json`);
  writeInto(kept, withoutImages(fs.readFileSync(file, "utf8")));
  if ((await run(["sync", kept, "--apply", "--force"], true)) !== 0) return stop(ctx, t("ui.link.new.failed", { name }));
  const tree = Tree.open(root, ctx.env);
  const sources = tree.list<Source>("source").filter((s) => !s.retracted && s.kind !== "family-tree").length;
  // a tree with no people yet (C1): handed over all the same — the research linked, its people come by the app's sends
  if (tree.countLive("person") === 0) out(ctx, t("ui.link.new.taken.empty", { name }));
  else out(ctx, t(takenKey(tree), { name, persons: tree.countLive("person"), families: tree.countLive("family"), sources }));
  if (actsAsArchive(tree)) out(ctx, t(isArchive(tree) ? "ui.link.new.archive" : "ui.link.new.waiting"));
  else await offerChat(ctx, run, tree.lang, root, t("ui.link.new.chat"), t("ui.link.new.say"));
  return true;
}

/**
 * The family trees on this computer a link of the Strom app may open instead of a new research (b-D4): each with its
 * kind as the app shows it (a research waiting for its agent is an archive). Not one with nobody in it (nothing to show
 * in the app; a new research of its name goes into it), nor one made for a tree of the app that never came — the
 * handover asks about it itself.
 */
export function treesToOpen(ctx: Context): { name: string; root: string; kind: Kind }[] {
  const found: { name: string; root: string; kind: Kind }[] = [];
  for (const k of ctx.knownTrees()) {
    if (adoptionNeverCame(k.root)) continue;
    try {
      const tree = Tree.open(k.root, ctx.env);
      if (tree.countLive("person") === 0) continue;
      found.push({ name: tree.config.name, root: k.root, kind: kindOf(tree) });
    } catch {
      // a tree strom cannot open here (a newer strom's): strom trees says why
    }
  }
  return found;
}

/**
 * A task somebody sent (strom-research://handover?do=open, spec 201 U9): its file asked for — dragged into the window —,
 * then as strom unpack: what is in it, the person's yes. A file that is no such one is said and asked for again.
 */
export async function openTaskFile(ctx: Context, runIn: RunIn): Promise<boolean> {
  const lang = ctx.uiLang();
  const t = translator(lang);
  out(ctx, t("ui.link.handover.title"));
  out(ctx, t("ui.link.handover.what"));
  const run = await runIn(undefined);
  const at = (p: string) => path.resolve(ctx.startedIn, expandHome(p, ctx.env));
  for (;;) {
    out(ctx, "");
    const answer = (await ctx.ask(t("ui.unpack.file"))).trim();
    if (!answer || answer === "0") return false;
    const dropped = droppedPaths(answer).map(at);
    if ((await run(["unpack", dropped.length === 1 && fs.existsSync(dropped[0]!) ? dropped[0]! : at(answer)])) === 0) break;
  }
  await pause(ctx, lang, "ui.enter.close");
  return true;
}

/**
 * A tree of the Strom app becomes a new research (strom-research://new?app=<its mark>): named, its language and
 * agent chosen, made; the app opened to hand the tree over (?adopt=<the bridge>), the tree taken in as leads,
 * the research sent back to the app — then the conversation offered.
 */
export async function newFromApp(ctx: Context, runIn: RunIn, token: string, openAt: (url: string) => boolean, forward: () => void, opts: { browser?: BrowserKind; file?: string; name?: string } = {}): Promise<boolean> {
  // family trees here already (the app's data cleared, an empty app): one of them opened in the app as strom app opens
  // it, before anything is moved or set up — or a new research from the app's tree; 0 is nothing (b-D4)
  const here = ctx.interactive ? treesToOpen(ctx) : [];
  let titled = false;
  if (here.length) {
    const t = translator(ctx.uiLang());
    out(ctx, t("ui.link.new.title"));
    titled = true;
    const choices = [
      ...here.map((h) => ({ label: t("ui.link.new.trees.open", { name: h.name, kind: t(h.kind === "archive" ? "ui.trees.state.archive" : "ui.trees.state.research") }) })),
      { label: t("ui.link.new.trees.new") },
    ];
    const i = await ctx.choose(t("ui.link.new.trees.ask"), choices, 0, { back: t("ui.move.cancel") });
    if (i === undefined) return false;
    if (i < here.length) return (await (await runIn(here[i]!.root))(["app"])) === 0;
  }
  // The browser the app runs in (its link's browser=, the line's STROM_FROM_BROWSER — the app's 3.9.1): the app keeps
  // the tree there. One the app cannot reach strom from (Safari), or the tree saved as a file for that (STROM_FROM_FILE):
  // the tree moves to a browser that can — asked first, before anything is set up (no: nothing is)
  const from = opts.browser ?? browserKind(ctx.env.STROM_FROM_BROWSER);
  const given = opts.file ?? (ctx.env.STROM_FROM_FILE?.trim() || undefined);
  let move: Move | undefined;
  if (given || (from && !kindReaches(from))) {
    move = await moveTree(ctx, token, from, given);
    if (!move) return false;
  }
  // strom not set up yet (the app is how this person came): the setup first — the agent and where to talk with it
  // chosen there, not asked again
  const setUp = !ctx.settings.home()?.value;
  if (setUp) {
    await (await runIn(undefined))(["setup"]);
    ctx.settings.reload();
    if (!ctx.settings.home()?.value) return false;
  } else if (appMarkFromInstall(ctx.env)) await settleFromApp(ctx, ctx.uiLang(), { shortcut: true });
  // the copy of the app the tree comes from, carried by its file when the line had no room for it (Win + R: 259
  // characters) — kept as the line's STROM_APP_URL is
  if (move?.mark.app && !ctx.env.STROM_APP_URL?.trim()) {
    ctx.settings.reload();
    if (move.mark.app === defaultAppUrl(ctx.env)) delete ctx.settings.config.stromAppUrl;
    else ctx.settings.config.stromAppUrl = move.mark.app;
    ctx.settings.save();
  }
  // a strom.app.url that is no address of the app: refused before anything is asked or made — the tree's way back
  // would be an address built on it with the bridge's secret (B1-c)
  stromAppUrl(ctx.settings);
  let lang = ctx.uiLang();
  let t = translator(lang);
  if (!titled) out(ctx, t("ui.link.new.title"));
  out(ctx, "");
  // the name; an empty research of that name (a handover that did not come) is taken again
  let name = "";
  let root: string | undefined;
  // a research made for a tree of the app that never came (installed from an older app, the tree stayed in Safari):
  // the tree goes into it, nothing set up again (suggested) — or a new research (D4)
  const waiting = ctx
    .knownTrees()
    .map((k) => ({ ...k, never: adoptionNeverCame(k.root) }))
    .filter((k): k is typeof k & { never: { at: string } } => Boolean(k.never))
    .sort((a, b) => Date.parse(b.never.at) - Date.parse(a.never.at))[0];
  if (waiting) {
    const tw = Tree.open(waiting.root, ctx.env);
    const i = await ctx.choose(t("ui.link.new.into.ask", { name: tw.config.name, when: humanWhen(waiting.never.at, lang) }), [{ label: t("ui.link.new.into", { name: tw.config.name }) }, { label: t("ui.link.new.into.new") }], 0, { back: t("ui.move.cancel") });
    if (i === undefined) {
      if (move) out(ctx, t("ui.move.file.kept", { file: ctx.display(move.file) }));
      return false;
    }
    if (i === 0) {
      root = waiting.root;
      name = tw.config.name;
      lang = tw.lang;
      t = translator(lang);
    }
  }
  const joined = Boolean(root);
  // suggested: the name the app's link gives (a copy of a tree: its own name, never the original's research), else the
  // app's tree's name (its move, its line), else the usual one — Enter never ends the handover
  const suggested = opts.name || (move?.mark.tree || undefined) || appTreeNameFromInstall(ctx.env) || t("ui.tree.default");
  const ways = waysHere(agentsHere(ctx.env));
  const mine = ctx.settings.agent().value;
  let agent = mine;
  let where: Where | undefined;
  let archive = false;
  // asked step by step, 0 one step back (the name's 0: nothing set up, found on a Mac: 0 at the agent ended it all); a
  // research joined asks none. With an agent here the research with it is suggested and an archive is the other choice,
  // as in the setup (an archive the setup chose, or the setup just run: as it is); each agent's app and terminal a line
  // of their own
  for (let step = joined ? 3 : 0; step < 3; ) {
    if (step === 0) {
      name = ((await ctx.ask(t("ui.link.new.name"), suggested)) || suggested).trim().replace(/\s+/gu, " ");
      if (!name || name === "0") {
        if (move) out(ctx, t("ui.move.file.kept", { file: ctx.display(move.file) }));
        return false;
      }
      const same = ctx.knownTrees().find((k) => foldText(k.name) === foldText(name) || path.basename(k.root) === safeFolderName(name));
      root = same?.root;
      if (same && Tree.open(same.root, ctx.env).count("person") > 0) {
        root = undefined;
        out(ctx, t("ui.link.new.exists", { name }));
        if (outOfAnswers(ctx)) return false;
        continue;
      }
      step = 1;
    } else if (step === 1) {
      const a = (await ctx.ask(t("ui.setup.lang"), lang)).trim().toLowerCase();
      if (a === "0") step = 0;
      else if (isValidLang(a)) {
        lang = a;
        t = translator(lang);
        step = 2;
      } else if (outOfAnswers(ctx)) return false;
    } else {
      step = 3;
      // no agent here: nothing asked, nothing stored — the research waits for an agent, kept as an archive meanwhile
      // (an archive only by the person's choice, the setting mode); once one is installed it goes on as research
      if (root || setUp || ways.length === 0 || ctx.settings.config.mode === "archive") continue;
      const pick = suggestedWay(ways, mine, ctx.settings.agentWhere());
      const k = await ctx.choose(t("ui.setup.fromapp"), [{ label: t("ui.setup.fromapp.archive") }, { label: t("ui.setup.fromapp.agent", { agent: PROFILES[ways[pick]!.agent]!.name }) }], 1, { back: t("ui.browse.back") });
      archive = k === 0;
      if (k === undefined) step = 1;
      else if (k === 1 && ways.length > 1) {
        const i = await chooseWay(ctx, lang, ways, pick, { back: t("ui.browse.back") });
        if (i === undefined) step = 2;
        else {
          agent = ways[i]!.agent;
          where = ways[i]!.where;
        }
      }
    }
  }
  // made here: an empty research of it is not left behind when the app hands nothing over (N4)
  const made = !root;
  if (!root) {
    let said = "";
    const code = await (await runIn(undefined))(["init", name, "--lang", lang, ...(archive ? ["--mode", "archive"] : []), "--json"], true, (s) => (said += s));
    if (code !== 0) return false;
    root = (JSON.parse(said) as { root: string }).root;
  }
  const run = await runIn(root);
  if (!archive && agent !== mine) await run(["agents", "use", agent, "--for-tree"], true);
  // where the person talks with the agents (the setting of this computer, as the setup keeps it)
  if (where && where !== ctx.settings.agentWhere()) await run(["config", "set", "agent.where", where], true);

  // no browser: the research made from the file — the app and the research go on through files
  if (move && "without" in move) return fromFile(ctx, run, root, name, move.file, move.from);
  // the browser the app opens in from now on: the one it moves to, else the one the tree came from (while it is here)
  const keep = move && "browser" in move ? move.browser.kind : from && kindReaches(from) && appBrowsers(ctx.env).some((b) => b.kind === from) ? from : undefined;
  if (keep && keep !== ctx.settings.appBrowser()) {
    await run(["config", "set", "app.browser", keep], true);
    ctx.settings.reload();
  }

  // the app hands its tree over to the bridge of this research (a tree moving: the app there takes its file first) —
  // the wait starts before the mark and the bridge: the app may ask the bridge the moment it is up, before strom here
  // knows it is (an ask then was taken for none, and the word of the browser's permission said all the same)
  const since = Date.now();
  awaitAdoption(root, token, move?.file, !made);
  const info = startLive(root, ctx.env, { current: true });
  if (!info) throw bridgeNotStarted(root, ctx.env, since);
  const url = adoptAppUrl(info.url, ctx.settings);
  const waitMs = Number(ctx.env.STROM_ADOPT_WAIT_MS ?? 30 * 60_000);
  const minutes = Math.max(1, Math.round(waitMs / 60_000));
  // a browser installed just now asks its own questions at its first start (signing in, the default browser): the
  // address to open in it once they are answered (D8)
  if (move && "browser" in move && move.installed) out(ctx, t("ui.move.fresh", { browser: move.browser.name }));
  out(ctx, openAt(url) ? `${t("ui.link.new.wait", { min: minutes })}\n${t("ui.sync.wait.open", { url })}` : t("ui.app.url", { url }));
  // the file of the move: in the trash once the tree is handed over, else kept where it is (said, D9)
  const keptFile = () => {
    if (move) out(ctx, t("ui.move.file.kept", { file: ctx.display(move.file) }));
  };
  // the app has not asked the research a thing for a while: a browser may keep it from strom (its permission for the
  // local network, D7) — said once, and again at the end
  const blockedAfter = Number(ctx.env.STROM_ADOPT_HINT_MS ?? 2 * 60_000);
  let toldBlocked = false;
  // named as the browser the app opened in names it (Edge 154: Apps on device, not Local network — F5)
  const opensIn = appWindow(ctx.settings, ctx.env, process.platform, { holdsTree: true }).browser;
  const blocked =
    opensIn?.kind === "brave" ? t("ui.link.new.blocked.brave")
    : opensIn?.kind === "firefox" ? t("ui.link.new.blocked.firefox")
    : opensIn && kindReaches(opensIn.kind) ? t("ui.link.new.blocked.chromium", { browser: opensIn.name })
    : t("ui.link.new.blocked");
  // the bridge takes the tree in itself (as the app's trees are, its sources the research's): whether or not this
  // terminal still waits, it is in once the app has handed it over — here only what came of it
  let done: { input?: string; app?: string } | undefined;
  // a copy of the app that does not know the tree (no-tree: stromapp.info opened, the tree is in its beta) ends
  // nothing — the right one may still hand it over; said once
  let elsewhere = false;
  while (Date.now() < since + waitMs) {
    done = adoptedAt(root, since);
    if (done) break;
    const failed = adoptFailedSince(root, since);
    if (failed) {
      forward();
      keptFile();
      return stop(ctx, [t(failed.why === "empty" ? "ui.link.new.empty" : "ui.link.new.failed", { name }), failed.reason].filter(Boolean).join("\n"));
    }
    const nothing = nothingSince(root, since);
    if (nothing === "no-tree") {
      if (!elsewhere) out(ctx, t("ui.link.new.elsewhere"));
      elsewhere = true;
    } else if (nothing) {
      forward();
      // the app said no (Nepředávat): nothing set up halfway — the research made for it, still empty, into the trash
      if (made && Tree.open(root, ctx.env).count("person") === 0) {
        forgetTree(ctx, root, "the Strom app handed no tree over");
        out(ctx, t("ui.link.new.none.trashed", { name }));
      } else out(ctx, t("ui.link.new.none", { name }));
      keptFile();
      return false;
    }
    if (!toldBlocked && Date.now() - since > blockedAfter && !adoptAskedSince(root, since)) {
      toldBlocked = true;
      out(ctx, blocked);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  forward();
  if (!done) {
    keptFile();
    return stop(ctx, lines(t("ui.link.new.waited", { name, min: minutes }), adoptAskedSince(root, since) ? undefined : blocked));
  }
  // handed over: the file of the move is the browser's now — into the trash (never deleted for good)
  if (move && "browser" in move && fs.existsSync(move.file)) {
    try {
      moveToTrash(move.file, ctx.env);
      out(ctx, t("ui.move.file.trashed", { file: ctx.display(move.file) }));
    } catch {
      keptFile();
    }
  }

  const tree = Tree.open(root, ctx.env);
  const sources = tree.list<Source>("source").filter((s) => !s.retracted && s.kind !== "family-tree").length;
  // a tree with no people yet (C1): handed over all the same — the research linked, its people come by the app's sends
  if (tree.countLive("person") === 0) out(ctx, t("ui.link.new.taken.empty", { name }));
  else out(ctx, t(takenKey(tree), { name, persons: tree.countLive("person"), families: tree.countLive("family"), sources }));
  // the research as it is now back into the app's window: the same tree, now of the research (not opened: its address
  // said) — an app from 3.9.0 loads it itself right after the hand-over, so nothing is opened a second time (N12: a
  // second tab asking to load the research's version)
  let said = "";
  if (done?.app && stromReadsTags(done.app, APP_LOADS_ADOPTED)) out(ctx, t("ui.link.new.back"));
  else if ((await run(["app", "--json"], true, (s) => (said += s))) === 0) {
    const shown = JSON.parse(said) as { opened?: boolean; url?: string; via?: string; file?: string };
    // no browser to hand it over: the file to drag into the app
    if (shown.via === "drag" && shown.file) out(ctx, t("ui.app.drag", { file: ctx.display(shown.file), shown: shown.opened ? t("ui.app.drag.shown") : "" }));
    else out(ctx, shown.opened ? t("ui.link.new.back") : t("ui.app.url", { url: shown.url ?? "" }));
  }
  // an archive (no agent): what is next is the app's; else the first conversation offered
  if (actsAsArchive(tree)) out(ctx, t(isArchive(tree) ? "ui.link.new.archive" : "ui.link.new.waiting"));
  else await offerChat(ctx, run, lang, root, t("ui.link.new.chat"), t("ui.link.new.say"));
  return true;
}

/** What the tree taken in became: a research, an archive (nothing of an agent said), or a research waiting for its agent. */
function takenKey(tree: Tree): UIKey {
  return isArchive(tree) ? "ui.link.new.taken.archive" : actsAsArchive(tree) ? "ui.link.new.taken.waiting" : "ui.link.new.taken";
}
