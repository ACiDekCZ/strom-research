// Orientation and self-description: `strom` (no arguments), `strom guide`,
// `strom commands`, `strom help`. An agent with no prior knowledge learns
// from these what strom is and what to do next.

import { conflictsToDecide } from "../core/conflicts.ts";
import fs from "node:fs";
import path from "node:path";
import { newerVersion } from "../core/update.ts";
import { mb, tidyPlan, TIDY_SAID } from "../core/tidy.ts";
import { appOpensResearch, appUrlSetting, appUrlShown, installedStromApp } from "../core/stromapp.ts";
import { register, commands, describe, GROUPS } from "../cli/registry.ts";
import { UsageError } from "../core/errors.ts";
import type { Context } from "../cli/context.ts";
import { helpAs } from "../cli/help.ts";
import { lines, table } from "../cli/format.ts";
import { guideText } from "./guide.ts";
import { assetPath, methodPage, readAsset } from "../core/assets.ts";
import { langName } from "../core/lang.ts";
import { placeholders, ui, type UIKey } from "../cli/ui.ts";
import { VERSION } from "../core/tree.ts";
import { docPin } from "../core/doc.ts";
import { codeFolder, helpGuideText } from "../core/helpmode.ts";
import { gitVersion } from "../core/git.ts";
import { linuxGitCommand } from "../core/deps.ts";
import { verifyFast } from "../core/integrity.ts";
import { atWorkIn, currentSession, openSessions } from "../core/session.ts";
import { readByOtherModels } from "../core/review.ts";

/** At most so many people in the review the hint of a second reading gives (the rest come after). */
const REREAD_PEOPLE = 8;
/** At most so many facts the line of the hint names. */
const REREAD_LISTED = 5;

/** The facts a hint of a second reading names: "E0012, E0040 +3". */
function rereadList(r: { facts: number; ids: string[] }): string {
  const shown = r.ids.slice(0, REREAD_LISTED);
  return `${shown.join(", ")}${r.facts > shown.length ? ` +${r.facts - shown.length}` : ""}`;
}
import { liveHolder } from "../core/lock.ts";
import { isAgent } from "../core/which.ts";
import { agentsHere } from "../core/apps.ts";
import { taskQueue, waitingForUser, waitingLines } from "./tasks.ts";
import type { Person, Research, Session } from "../core/model.ts";
import { liveWorkers, runAlive } from "../core/workers.ts";
import { label } from "../core/people.ts";
import { isArchive } from "../core/mode.ts";
import { handedName, isSmall } from "../core/smalltree.ts";
import { actsAsArchive, stateOf } from "../core/state.ts";
import { historyOn } from "../core/pastevents.ts";
import { calibrationLabel, calibrationOffer } from "../core/viewsizes.ts";
import { questionsWaiting } from "../core/tuneask.ts";
import { connectorFor, permissionsWaiting, tasksStanding, waysOffered } from "../core/archiveasks.ts";
import { listConnectors } from "../core/connector.ts";
import { claudeHere } from "../cli/menu-parts.ts";
import { mainPersonLine, mainPersonNews, setMainPerson, type MainPersonChange } from "../core/mainperson.ts";

interface Orientation {
  version: string;
  /** The session strom gave this agent (STROM_SESSION), open: the text is short — its brief guides the work. */
  inSession?: string;
  home?: string;
  trees: { name: string; root: string; lang: string }[];
  /** Family trees seen here before and gone from their folders since (moved?): said, never another opened in their place. */
  missing?: { name: string; root: string }[];
  tree?: { name: string; root: string; lang: string; persons: number; families: number; errors: number; warnings: number };
  /** Other agents at work in this tree right now, and their tasks. */
  working?: { who: string; since: string; session?: string; task?: string }[];
  researches?: { id: string; name: string; state: string; focus: string }[];
  /** The GEDCOM for the user, and the Strom app: installed here, to be offered, or not wanted. */
  results?: { file: string; app: "installed" | "offer" | "not-wanted"; told?: boolean };
  /** A newer version of strom, when one is out. */
  update?: string;
  /** Stories of the ancestors: on, off, or on by default and the user is to be told (they may say no). */
  stories?: "on" | "off" | "tell";
  /** Tell the user once that they can ask about anyone in the tree right in the conversation. */
  ask?: boolean;
  /** Facts that only another model read than the one the user reads with now: offered, never started. */
  /**
   * Facts resting only on readings by another model than the one the user reads with now: how many, by which models,
   * the first ones (ids), their people (a couple's fact: its first partner) and the review that proposes them (K065).
   */
  reread?: { facts: number; models: string[]; model: string; ids: string[]; people: string[]; command: string };
  /** The scan views were tuned for another agent or model than the research's now: offered again, never started. */
  views?: { now: string; before: string[] };
  /** Questions about the reading of scans waiting for a person (an agent tells the person; it never answers them). */
  tune?: { questions: number; command: string };
  /** The open conflicts the person decides (an archive, a research waiting for its agent: every one; else their own edits'). */
  conflicts?: { open: number; ids: string[]; command: string };
  /** Archives whose images wait for the person's decision (asked in strom's menu: What waits) — for the agent to tell them. */
  permissions?: { host: string; title: string; connector?: string; since: string; tries: number; tasks: string[]; command: string }[];
  /** The main person worked out from the lines is somebody else than before (core/mainperson.ts): for the agent to tell the person, until strom told them itself. `command` sets the one before, `keep` the one now for good. */
  mainPerson?: MainPersonChange & { command: string; keep: string };
  next: { why: string; command: string };
}

function orientation(ctx: Context): Orientation {
  const lang = ctx.uiLang();
  const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
  const home = ctx.settings.home()?.value;
  const known = home ? ctx.knownTrees() : [];
  const base: Orientation = { version: VERSION, trees: known, next: { why: "", command: "" } };
  // A person at a terminal lets an agent do the work; an agent does it itself.
  const human = ctx.io.tty && !isAgent(ctx.env);
  if (home) base.home = home;
  const missing = home ? ctx.missingTrees().map(({ name, root }) => ({ name, root })) : [];
  if (missing.length) base.missing = missing;
  if (!home) {
    base.next = human
      ? { why: t("ui.why.setup.human"), command: "strom setup" }
      : { why: t("ui.why.setup.agent", { home: ctx.display(ctx.settings.suggestedHome()) }), command: "strom setup --yes --lang <code of the language the user speaks with you>" };
    return base;
  }
  // Without git no family tree can be kept: that first (the user says yes to installing it).
  if (!gitVersion(ctx.env)) {
    base.next = { why: t(human ? "ui.why.git.human" : "ui.why.git.agent"), command: process.platform === "linux" ? linuxGitCommand() : "strom doctor --fix" };
    return base;
  }
  if (!ctx.hasTree()) {
    base.next = missing.length
      ? { why: t("ui.trees.missing", { name: missing[0]!.name, path: ctx.display(missing[0]!.root) }), command: 'strom trees use "<folder>"' }
      : known.length === 0
        ? { why: t("ui.why.init"), command: 'strom init "<tree name, e.g. the family surname>"' }
        : { why: t("ui.why.pick"), command: `strom trees use "${known[0]!.name}"` };
    return base;
  }
  const tree = ctx.tree();
  const findings = verifyFast(tree).findings;
  base.tree = {
    name: tree.config.name,
    root: tree.root,
    lang: tree.lang,
    persons: tree.countLive("person"),
    families: tree.countLive("family"),
    errors: findings.filter((f) => f.level === "error").length,
    warnings: findings.filter((f) => f.level === "warn").length,
  };
  const moved = mainPersonNews(tree);
  if (moved) base.mainPerson = { ...moved, command: setMainPerson(moved.was), keep: setMainPerson(moved.now) };
  const researches = tree.list<Research>("research");
  base.researches = researches.map((r) => ({
    id: r.id,
    name: r.name,
    state: r.state,
    focus: tree.get<Person>(r.focus) ? label(tree.get<Person>(r.focus)!) : r.focus,
  }));
  // Other agents at work here now (conversations, a run): shown, and their sessions are theirs.
  const workers = liveWorkers(tree.root).filter((w) => w.id !== ctx.env.STROM_WORKER);
  const sessions = openSessions(tree);
  base.working = workers.map((w) => {
    const s = sessions.find((x) => x.worker === w.id || (w.id === "run" && x.runner));
    return { who: w.label, since: w.since, ...(s ? { session: s.id } : {}), ...(s?.task ? { task: s.task } : {}) };
  });
  if (!base.working.length) delete base.working;
  // The results, and where the user sees them: the Strom app — installed here, or to be offered.
  const out = path.join(tree.root, "output");
  const wanted = ctx.settings.config.stromApp !== "no";
  const file = path.join(out, wanted ? "tree-strom.ged" : "tree.ged");
  // What a conversation tells the user once, not again after it starts afresh (a new conversation, /clear): the Strom app, the stories, asking here.
  const told = ctx.settings.config.told ?? {};
  if (fs.existsSync(file)) base.results = { file, app: !wanted ? "not-wanted" : installedStromApp(ctx.env, process.platform, appUrlSetting(ctx.settings).url) ? "installed" : "offer", ...(told.app ? { told: true } : {}) };
  const vision = ctx.settings.models(ctx.settings.agent(tree.config).value, tree.config).vision;
  // a small research: strom raises no work there of its own (strom review is refused), what follows is of a whole tree
  const cut = isSmall(tree);
  if (vision && !cut) {
    const other = readByOtherModels(tree, vision);
    if (other.facts) {
      const people = [...new Set(other.ids.map((x) => x.person))];
      // one review for them all (strom review P… P… --reread): at most REREAD_PEOPLE at a time, the rest after
      base.reread = { facts: other.facts, models: other.models, model: vision, ids: other.ids.map((x) => x.fact), people, command: `strom review ${people.slice(0, REREAD_PEOPLE).join(" ")} --reread` };
    }
  }
  const views = actsAsArchive(tree) ? undefined : calibrationOffer(ctx.settings, ctx.settings.agent(tree.config).value, tree.config, tree.root);
  if (views) base.views = views;
  const questions = actsAsArchive(tree) ? 0 : questionsWaiting(tree, ctx.settings);
  if (questions) base.tune = { questions, command: "strom media calibrate --questions" };
  const conflicts = conflictsToDecide(tree).map((c) => c.id);
  if (conflicts.length) base.conflicts = { open: conflicts.length, ids: conflicts.slice(0, 20), command: `strom conflict show ${conflicts[0]}` };
  const asked = permissionsWaiting(tree);
  if (asked.length) {
    // the ways as the menu and the bridge offer them (a site only a browser goes to, a bot check: never slowly)
    const connectors = listConnectors(ctx.settings.shared()?.value, ctx.env);
    const claude = claudeHere(ctx, tree.config);
    base.permissions = asked.map((q) => ({ host: q.host!, ...(q.archiveHosts ? { hosts: q.archiveHosts } : {}), title: q.title ?? q.host!, ...(q.connector ? { connector: q.connector } : {}), since: q.at, tries: q.tries ?? 1, tasks: tasksStanding(tree, q), command: `strom allow archive ${q.host} --way ${waysOffered(connectorFor(connectors, q.host!, q.connector), claude, q.way, !!q.browserOnly).join("|")}` }));
  }
  const stories = ctx.settings.stories(tree.config);
  if (!cut) base.stories = !stories.on ? "off" : stories.said || told.stories ? "on" : "tell";
  if (!cut && !told.ask && base.tree.persons > 0) base.ask = true;
  // Given to an agent in a conversation (not a run nobody watches, not a person): told now.
  if (isAgent(ctx.env) && !ctx.env.STROM_SESSION) {
    const now = new Date().toISOString();
    const fresh = {
      ...(base.stories === "tell" ? { stories: now } : {}),
      ...(base.results && base.results.app !== "not-wanted" && !base.results.told ? { app: now } : {}),
      ...(base.ask ? { ask: now } : {}),
    };
    if (Object.keys(fresh).length) {
      ctx.settings.config.told = { ...told, ...fresh };
      ctx.settings.save();
    }
  }
  // The session this agent works in; else one nobody is working in any more.
  const busy = (s: Session) => (s.worker && workers.some((w) => w.id === s.worker)) || (s.runner && workers.some((w) => w.id === "run"));
  const open = currentSession(tree, ctx.env, ctx.refs) ?? sessions.find((s) => !busy(s) && !(s.worker && s.worker !== ctx.env.STROM_WORKER && !human));
  const queued = taskQueue(tree).length;
  // An agent outside the tree that strom did not start (it set strom up from the web page, or was
  // opened in some folder): the research goes on in its own conversation, where the tree lives — when
  // strom can start one here (the research's agent is on this computer; not so for a bot on its own
  // server, e.g. Grok Bot: it goes on where it is).
  const rel = path.relative(tree.root, ctx.cwd);
  const inTree = rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
  const chosen = ctx.settings.agent(tree.config).value;
  const elsewhere = isAgent(ctx.env) && !ctx.env.STROM_WORKER && !ctx.env.STROM_SESSION && !inTree && agentsHere(ctx.env).some((a) => a.id === chosen);
  if (base.tree.errors > 0) base.next = { why: t("ui.why.check"), command: "strom check" };
  // sealed on another computer (its folder brought here, strom's settings gone): taken over by the person alone
  else if (!tree.key) base.next = human ? { why: t("ui.why.seal.human"), command: "strom seal adopt" } : { why: t("ui.why.seal.agent"), command: "strom check" };
  // an archive: no agent works on it — the data come from the Strom app; only the person switches work with an agent on
  else if (isArchive(tree)) base.next = human ? { why: t("ui.why.archive.human"), command: "strom" } : { why: t("ui.why.archive.agent"), command: "strom sync --inbox" };
  // its agent not on this computer: the research waits for it, kept as an archive meanwhile — no session, no queue
  else if (stateOf(tree) === "waiting") base.next = human ? { why: t("ui.why.waitagent.human"), command: "strom" } : { why: t("ui.why.waitagent.agent"), command: "strom sync --inbox" };
  else if (elsewhere) base.next = { why: t("ui.why.handover"), command: "strom chat" };
  else if (open && human && open.runner && !runAlive(tree.root, open)) base.next = { why: t("ui.why.runleft", { id: open.id }), command: "strom run" };
  else if (open && human && open.runner) base.next = { why: t("ui.why.running", { id: open.id }), command: "strom status" };
  else if (open)
    base.next = human
      ? { why: t("ui.why.open.human", { id: open.id }), command: `strom session close ${open.id} --interrupted` }
      : { why: t("ui.why.open.agent", { id: open.id, on: open.task ? ` ${t("ui.o.on", { task: open.task })}` : "" }), command: "strom brief" };
  else if (researches.length === 0 && queued === 0)
    base.next = { why: t("ui.why.research"), command: 'strom research new "<research name>" --new-person "<Given /Surname/>" --born "<date>" --born-place "<place>"' };
  else if (queued === 0 && waitingForUser(tree).length) base.next = { why: t("ui.why.waiting"), command: "strom task list --state waiting" };
  // the task handed over is done with, and nothing here came of it: no frontier of a cut of another research
  else if (queued === 0 && tree.config.handover) base.next = human ? { why: t(tree.config.handover.tasks ? "ui.why.small.many" : "ui.why.small", { task: handedName(tree.config.handover) }), command: "strom task return" } : { why: t(tree.config.handover.tasks ? "ui.why.small.agent.many" : "ui.why.small.agent", { task: handedName(tree.config.handover) }), command: "strom task return --dry-run" };
  else if (queued === 0 && tree.count("input") === 0) base.next = { why: t("ui.why.intake"), command: 'strom intake --text "<what the family knows>"' };
  else if (queued > 0) base.next = human ? { why: t("ui.why.run", { n: queued }), command: "strom run" } : { why: t("ui.why.session", { n: queued }), command: "strom session start" };
  else {
    const active = researches.find((r) => r.state === "active") ?? researches[0]!;
    base.next = { why: t("ui.why.frontier"), command: `strom frontier --research ${active.id}` };
  }
  // the session strom gave this agent (strom run, its environment): said short, in its place
  if (!human && open && ctx.env.STROM_SESSION === open.id && base.next.command === "strom brief") base.inSession = open.id;
  return base;
}

register(
  {
    path: [],
    summary: "Orientation: what strom is, where you are, what to do next",
    group: "start",
    async run(ctx) {
      const o = orientation(ctx);
      const newer = await newerVersion(ctx.settings, ctx.env);
      if (newer) o.update = newer;
      const lang = ctx.uiLang();
      const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
      // Labels in one column, whatever their length in the user's language.
      const labels = [t("ui.o.home"), t("ui.o.tree"), t("ui.o.lang"), t("ui.o.data"), t("ui.o.results"), t("ui.o.stories"), t("ui.o.ask"), t("ui.o.reread"), t("ui.o.views"), t("ui.o.update"), t("ui.o.disk"), t("ui.o.next")];
      const width = Math.max(...labels.map((l) => l.length)) + 2;
      const row = (label: string, value: string) => `${label.padEnd(width)}${value}`;
      // an archive: nothing of an agent or AI (Milan's decision, 2026-10-03) — what the agent is told of stories,
      // questions and readings again is research
      const archive = ctx.hasTree() && actsAsArchive(ctx.tree());
      // an agent inside the session strom gave it (STROM_SESSION, still open): where it is, in three lines — its brief
      // guides the work. The whole orientation each time cost ~2–3k tokens a call (1214: Codex ran it before every
      // command, ~400–800k tokens of input a session); --json keeps it whole.
      if (o.inSession) {
        const label = t("ui.o.next");
        const w = label.length + 2;
        return {
          text: lines(t("ui.o.title", { version: o.version }), "", `${label.padEnd(w)}${o.next.command}`, `${" ".repeat(w)}(${o.next.why})`, `${" ".repeat(w)}${t("ui.o.insession")}`),
          data: o,
        };
      }
      const disk = ctx.hasTree() ? tidyPlan(ctx.tree()) : undefined;
      const check = o.tree ? `${o.tree.errors ? t("ui.o.errors", { n: o.tree.errors }) : t("ui.o.ok")}${o.tree.warnings ? `, ${t("ui.o.warnings", { n: o.tree.warnings })}` : ""}` : "";
      const text = lines(
        t(archive ? "ui.o.title.archive" : "ui.o.title", { version: o.version }),
        t(archive ? "ui.o.rule.archive" : "ui.o.rule"),
        "",
        row(t("ui.o.home"), o.home ? ctx.display(o.home) : t("ui.o.notsetup")),
        o.update ? row(t("ui.o.update"), t("ui.o.update.new", { version: o.update, current: o.version })) : undefined,
        o.tree
          ? lines(
              row(t("ui.o.tree"), `${o.tree.name}  (${ctx.display(o.tree.root)})`),
              // an archive: what it is, not what an agent does in it (found on Windows: "mluv s uživatelem" in an archive)
              row(t("ui.o.lang"), `${langName(o.tree.lang, lang)} (${o.tree.lang})${archive ? "" : ` — ${t("ui.o.langnote")}`}`),
              row(t("ui.o.data"), t("ui.o.counts", { persons: o.tree.persons, families: o.tree.families, check })),
              o.results
                ? row(
                    t("ui.o.results"),
                    t(
                      // an archive: its data come from the app — never "not installed here, offer it" (found on Windows)
                      archive
                        ? "ui.o.results.plain"
                        : o.results.app === "installed"
                        ? appOpensResearch(ctx.settings) && !o.results.told ? "ui.o.results.installed.live" : "ui.o.results.installed"
                        : o.results.app === "offer"
                          ? o.results.told ? "ui.o.results.offered" : appOpensResearch(ctx.settings) ? "ui.o.results.offer.live" : "ui.o.results.offer"
                          : "ui.o.results.plain",
                      { file: ctx.display(o.results.file), url: appUrlSetting(ctx.settings).url },
                    ),
                  )
                : undefined,
              archive ? row(t("ui.o.mode"), t(isArchive(ctx.tree()) ? "ui.o.mode.archive" : "ui.o.mode.waiting")) : undefined,
              o.stories && !archive ? row(t("ui.o.stories"), t(`ui.o.stories.${o.stories}`)) : undefined,
              o.ask && !archive ? row(t("ui.o.ask"), t("ui.o.ask.tell")) : undefined,
              o.reread && !archive ? row(t("ui.o.reread"), t("ui.o.reread.offer", { n: o.reread.facts, models: o.reread.models.join(", "), model: o.reread.model, list: rereadList(o.reread), command: o.reread.command })) : undefined,
              // the scan views tuned before for another agent or model: offered again, never run unasked
              o.views && !archive ? row(t("ui.o.views"), t("ui.views.offer", { before: calibrationLabel(o.views.before[0]!, t("ui.settings.model.own")), now: calibrationLabel(o.views.now, t("ui.settings.model.own")) })) : undefined,
              // what only a person decides about reading them: one line, for the agent to tell the person
              o.tune && !archive ? row(t("ui.o.views"), t("ui.o.tune", { n: o.tune.questions })) : undefined,
              o.researches?.length
                ? t("ui.o.research") + "\n" + table(o.researches.map((r) => [`  ${r.id}`, r.name, `[${r.state}]`, r.focus]))
                : t("ui.o.research.none"),
              o.mainPerson ? mainPersonLine(ctx.tree(), o.mainPerson, lang) : undefined,
              o.working?.length
                ? t("ui.o.working") + "\n" + table(o.working.map((w) => [`  ${w.who}`, t("ui.o.since", { time: w.since.slice(11, 16) }), w.task ? t("ui.o.on", { task: w.task }) : ""]))
                : undefined,
              ctx.hasTree() ? waitingLines(ctx.tree(), { shared: ctx.settings.shared()?.value, display: (p) => ctx.display(p) }) : undefined,
              // much kept beside the research (an older strom never tidied): the person frees it
              disk && disk.frees >= TIDY_SAID ? row(t("ui.o.disk"), t(archive ? "ui.tidy.hint" : "ui.o.disk.tidy", { strom: mb(disk.size.strom, lang), size: mb(disk.frees, lang) })) : undefined,
            )
          : o.trees.length > 1
            ? t("ui.o.trees") + "\n" + table(o.trees.map((x) => [`  ${x.name}`, ctx.display(x.root)]))
            : undefined,
        // a family tree gone from its folder (moved?): said, with how to add its new folder
        ...(o.missing ?? []).map((m) => t("ui.trees.missing", { name: m.name, path: ctx.display(m.root) })),
        "",
        row(t("ui.o.next"), placeholders(lang, o.next.command)),
        `${" ".repeat(width)}(${o.next.why})`,
      );
      return { text, data: o };
    },
  },
  {
    path: ["guide"],
    summary: "How to do research with strom — read this first (for agents)",
    group: "start",
    description: "With a topic, one page of the method: waiting — a conversation that begins with a task that waits for the user; ask — a conversation as Strom's help (strom ask).",
    args: [{ name: "topic", description: "a page of the method: ask, waiting, core, locate, link, verify, enrich, request, intake, narrate, reading, recording, house" }],
    examples: ["strom guide", "strom guide waiting", "strom guide ask"],
    run(ctx, { args }) {
      const lang = ctx.hasTree() ? ctx.tree().lang : ctx.settings.home() ? ctx.settings.lang().value : undefined;
      // an archive: what it holds and who switches research on — nothing of an agent's work (Milan's decision, 2026-10-03)
      if (ctx.hasTree() && isArchive(ctx.tree())) {
        const said = ui(ctx.tree().lang, "ui.guide.archive");
        return { text: said, data: { guide: said, lang, archive: true } };
      }
      const topic = args[0]?.trim();
      // Strom's help in a conversation (strom ask, spec 099): what the agent does there, may not, and where the answers are
      if (topic === "ask") {
        const pin = docPin();
        const app = ctx.settings.stromVersion(ctx.hasTree() ? ctx.tree().config : undefined);
        const text = helpGuideText({ version: VERSION, code: codeFolder(), ...(pin ? { docPin: pin } : {}), ...(app ? { appVersion: app } : {}), ...(lang ? { lang } : {}) }).trim();
        return { text, data: { guide: text, topic, lang, version: VERSION, code: codeFolder(), ...(pin ? { docPin: pin } : {}), ...(app ? { appVersion: app } : {}) } };
      }
      if (topic) {
        // census records (spec 106): their page only where the person has them on
        const censusOff = !ctx.settings.census(ctx.hasTree() ? ctx.tree().config : undefined);
        if (topic === "census" && censusOff)
          throw new UsageError("census records are off (the person's switch): no census page — at a dead end a census could help with, propose them once: strom census propose --why \"…\"", { code: "census.off" });
        const page = /^[a-z]+$/u.test(topic) ? readAsset("method", `${topic}.md`) : undefined;
        if (!page) {
          const pages = fs.readdirSync(assetPath("method")).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).filter((p) => p !== "census" || !censusOff).sort();
          throw new UsageError(`no page "${topic}" in the method`, { hint: `strom guide ${pages.includes("waiting") ? "waiting" : pages[0]} — pages: ${pages.join(", ")}` });
        }
        const text = methodPage(page, undefined).trim();
        return { text, data: { guide: text, topic, lang } };
      }
      const tree = ctx.hasTree() ? ctx.tree() : undefined;
      // the history of the places in a conversation: only where the user has it on (an archive returned above)
      const history = !!tree && historyOn(tree, ctx.settings) && !actsAsArchive(tree);
      const text = guideText(lang, appUrlShown(ctx.settings).url, ctx.settings.webPerHost(tree?.config), process.platform, history, ctx.settings.hypothesesDecide(tree?.config));
      return { text, data: { guide: text, lang } };
    },
  },
  {
    path: ["commands"],
    summary: "Catalog of commands by group; --json gives options and examples (filter: strom commands person --json)",
    group: "start",
    args: [{ name: "filter", description: "only commands starting with these words, or of this group", variadic: true }],
    examples: ["strom commands", "strom commands source --json", "strom commands analysis"],
    run(ctx, { args }) {
      const words = args.flatMap((a) => a.split(/\s+/)).filter(Boolean);
      const prefix = words.join(" ");
      const defs = commands().filter(
        (c) => c.path.length > 0 && (!prefix || c.group === prefix || c.path.join(" ") === prefix || c.path.join(" ").startsWith(`${prefix} `)),
      );
      if (defs.length === 0) throw new UsageError(`no commands match "${prefix}"`, { hint: `groups: ${Object.keys(GROUPS).join(", ")}` });
      // the check of the computer is the user's: not among what an agent at work is offered (asked for by name, it is)
      const working = !prefix && !!atWorkIn(ctx.env, () => (ctx.hasTree() ? ctx.tree() : undefined));
      const text = Object.entries(GROUPS)
        .map(([g, title]) => {
          const inGroup = defs.filter((c) => c.group === g && !(working && c.path[0] === "doctor"));
          return inGroup.length ? `${title}:\n${table(inGroup.map((c) => [`  ${c.path.join(" ")}`, c.summary]))}` : "";
        })
        .filter(Boolean)
        .join("\n\n");
      const appUrl = appUrlShown(ctx.settings);
      return { text, data: { version: VERSION, commands: defs.map((d) => describe(d, appUrl)), ...(appUrl.invalid ? { invalid: ["strom.app.url"] } : {}) } };
    },
  },
  {
    path: ["help"],
    summary: "Help for a command: strom help <command> — what an agent reads, in English (a person's help in their language: --human)",
    group: "start",
    args: [{ name: "command", description: "command words, e.g. person add", variadic: true }],
    options: [
      { name: "human", type: "boolean", description: "a person's help in the research language: the commands a person uses, a sentence each" },
      { name: "agent", type: "boolean", description: "the English help an agent reads (the default; kept for scripts that ask for it)" },
    ],
    examples: ["strom help", "strom help sync", "strom help person add", "strom help --human"],
    run(ctx, input) {
      // the agent's help, whoever asks — a person's only with --human (Milan, 2026-10-04); a person at a terminal is told
      // how in a line of their language
      const human = Boolean(input.opts.human) && !input.opts.agent;
      const working = !!atWorkIn(ctx.env, () => (ctx.hasTree() ? ctx.tree() : undefined));
      const text = helpAs(input.args, { ...ctx.helpShown(), working, human, lang: ctx.uiLang(), appUrl: appUrlShown(ctx.settings), pointer: !human && ctx.io.tty && !isAgent(ctx.env) });
      return { text, data: { help: text } };
    },
  },
);
