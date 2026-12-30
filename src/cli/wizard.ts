// The setup wizard: what a person answers once, and can change any time by
// running it again (every answer is pre-filled with the current value). In
// their language; Enter takes the suggestion. It checks and offers to install
// git and an AI agent, and settles the model and what the agent may do alone.
// Quietly it teaches the installed agents about strom and notices the Strom app.

import fs from "node:fs";
import path from "node:path";
import type { Context } from "./context.ts";
import { ui } from "./ui.ts";
import { isValidLang, langName } from "../core/lang.ts";
import { gitVersion } from "../core/git.ts";
import { fixGit, offerAgent, offerAgentCli } from "./fixes.ts";
import { agentsHere, suggestedWay, waysHere, whereToTalk } from "../core/apps.ts";
import { chooseWay, wayName } from "./ways.ts";
import { chooseTerminal, suggestedTerminal } from "./terminals.ts";
import { terminalsHere } from "../core/terminal.ts";
import { chooseEffort, chooseModel } from "./model-choice.ts";
import { ADDON_SWITCHES, PROFILES } from "../agents/profiles.ts";
import { DEFAULT_HISTORY_PACE, readStored, writeStored, type AgentPermissions, PERMISSION_LEVELS } from "../core/config.ts";
import { globalTargets, installGlobal } from "../agents/global.ts";
import { appCopyOfInstall, appOpensLinks, defaultAppUrl, noticeStromApp, researchUrl, STROM_APP_URL, stromAppState, appUrlSetting } from "../core/stromapp.ts";
import { openForUser } from "../core/open.ts";
import { createShortcut } from "../core/shortcut.ts";
import { appMarkFromInstall, linkFiles, linkHandlerState, linkOwner, linksTakeable, registerLinks, type Sys } from "../core/links.ts";
import { configDir, desktopDir, documentsInIcloud, inIcloudKept, isolated, noLinks, userHome } from "../core/paths.ts";
import { chooseHistory, ensureShared, historySuggested, markHistoryAsked, setTreeSetting } from "../commands/setup.ts";
import { moveHome, planMove, planUseExisting, repointSettings, researchHome, sameFolder, useExistingHome, type UsePlan } from "../core/relocate.ts";
import { StromError } from "../core/errors.ts";
import type { TreeConfig } from "../core/model.ts";
import { adoptSeal, foundTrees, offerAdopt } from "./seal.ts";
import { knownTreesIn, Tree } from "../core/tree.ts";
import { isAgent } from "../core/which.ts";
import { shaped } from "./menu-parts.ts";

export interface WizardResult {
  home: string;
  lang: string;
  agent?: string;
  permissions: AgentPermissions;
}

/** The shortcut's name, in the user's language. */
export function shortcutName(lang: string): string {
  return ui(lang, "ui.dialog.title");
}

function shortcutExists(ctx: Context, lang: string): boolean {
  const dir = desktopDir(ctx.env);
  const name = shortcutName(lang);
  return [`${name}.command`, `${name}.lnk`, `${name}.cmd`, "strom-research.desktop"].some((f) => fs.existsSync(path.join(dir, f)));
}

/**
 * The setup wizard. `research`: research is being switched on for the tree worked on (an archive still): the agent's
 * steps asked as for a research, nothing asked of research or an archive (the person chose it).
 */
export async function setupWizard(ctx: Context, opts: { research?: boolean } = {}): Promise<WizardResult> {
  // its prompts in the language chosen at its first step (never "Volba (Enter = 1 Research)"): as long as it asks
  const before = ctx.langShown;
  try {
    return await wizardSteps(ctx, opts);
  } finally {
    ctx.langShown = before;
  }
}

async function wizardSteps(ctx: Context, opts: { research?: boolean }): Promise<WizardResult> {
  const s = ctx.settings;
  const cfg = s.config;
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const first = !cfg.home;
  let lang = cfg.lang ?? s.lang().value;
  out(ui(lang, first ? "ui.setup.welcome" : "ui.setup.again"));
  out();

  // 0. Git, before the first question (strom doctor --fix does the same): no research without it, so the wizard goes
  // no further until it is here — never on to the agent and the tree's name to fail there (K060). Nothing saved yet:
  // strom starts the wizard again.
  const git = gitVersion(ctx.env);
  if (git) out(ui(lang, "ui.setup.git.ok", { version: git }));
  else {
    out(ui(lang, "ui.setup.git.missing"));
    if (!(await fixGit(ctx, out))) throw new StromError("the setup stops here: a research needs git", { code: "setup.git", hint: "strom   (the setup again, once git is installed)" });
    out();
  }

  // 1. Language — everything after is in it.
  for (;;) {
    const a = (await ctx.ask(ui(lang, "ui.setup.lang"), lang)).toLowerCase();
    if (isValidLang(a)) {
      lang = a;
      break;
    }
  }
  ctx.langShown = lang;
  // Run again: each choice can be left as it is (0), the current one suggested.
  const keep = first ? {} : { back: ui(lang, "ui.keep") };
  // 2. Where the research lives.
  const was = s.home()?.value;
  // a Mac whose documents iCloud keeps (K067): the folder suggested lies outside them, and why is said; a research
  // there already: said, with a folder outside to type (Enter keeps it where it is — the person's choice)
  if (!was && documentsInIcloud(ctx.env) && !inIcloudKept(ctx.homeSuggestion(), ctx.env))
    out(ui(lang, "ui.setup.home.icloud", { folder: ctx.display(ctx.homeSuggestion()) }));
  else if (was && inIcloudKept(was, ctx.env)) out(ui(lang, "ui.setup.home.icloud.was", { folder: ctx.display(path.join(userHome(ctx.env), "Strom")) }));
  let home: string;
  for (;;) {
    // (the suggestion never inside strom's program folder: settings lying in its node/ suggest a folder beside it)
    const typed = (await ctx.ask(ui(lang, first ? "ui.setup.home" : "ui.setup.home.again"), ctx.display(was ?? ctx.homeSuggestion()))).trim();
    // Run again: 0 (or nothing) keeps the folder, like every other answer here.
    home = was && (typed === "0" || !typed) ? was : ctx.resolvePath(typed || ctx.display(ctx.homeSuggestion()));
    // never inside strom's program folder (an update replaces it); the folder kept goes on (doctor says to move it)
    if (was && sameFolder(home, was)) break;
    try {
      ctx.refuseProgramFolder("home", home);
      break;
    } catch (e) {
      const p = (e as StromError).params ?? {};
      out(ui(lang, "ui.error.folder.in-program", p));
      out(`→ ${ui(lang, "ui.error.folder.in-program.hint", p)}`);
    }
  }
  // Another folder while the research is in the old one: it moves along (trees, the shared folder) — or stays where it is.
  // A folder that holds a research already: taken as it is, nothing moved.
  let used: UsePlan | undefined;
  if (was && !sameFolder(home, was)) ({ home, used } = await moveResearch(ctx, lang, was, home));
  cfg.lang = lang;
  if (used) {
    useExistingHome(s, was!, home);
    const where = { from: ctx.display(was!), to: ctx.display(home) };
    ctx.io.stdout(ui(lang, "ui.home.used", where) + "\n");
    if (used.left.length) ctx.io.stdout(ui(lang, "ui.home.left", { ...where, trees: used.left.map((t) => t.name).join(", ") }) + "\n");
  } else if (was && !sameFolder(home, was)) repointSettings(s, ctx.env, was, home);
  else if (!was) cfg.home = home;
  s.save();
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(s.trees()!.value, { recursive: true });
  ensureShared(s.shared()!.value);

  // 4. The AI agent — its CLI or its desktop app — and where the person talks with it. Installed from the Strom app
  // (STROM_FROM_APP) with an agent here: the research with it suggested, an archive the other choice (Milan's
  // decision, 2026-10-03); no agent here: an archive, nothing asked.
  const fromApp = !!appMarkFromInstall(ctx.env);
  // run again from an archive: nothing of an agent asked or said (Milan's decision, 2026-10-03) — what is set stays;
  // research is switched on in the menu (its first item)
  const archived = !first && !fromApp && !opts.research && ctx.archiveHere();
  let here = agentsHere(ctx.env);
  let installed = here.map((a) => a.id);
  if (installed.length === 0 && !fromApp && !archived) {
    await offerAgent(ctx, out);
    here = agentsHere(ctx.env);
    installed = here.map((a) => a.id);
  }
  // With an agent here, research with it or only an archive — from the Strom app and at a terminal alike (Milan,
  // 2026-10-15: "chtějí už pak jen ukládat data a nic nezkoumat"); run again: what it is now suggested (an archive
  // stays one on Enter). Only the person's choice makes new researches archives: none here leaves it as it is (a
  // research waits for its agent, kept as an archive meanwhile).
  const agentName = () => PROFILES[installed.includes(cfg.agent ?? "") ? cfg.agent! : installed[0]!]!.name;
  let archiveFirst = false;
  let chosen = false;
  // installed from the app with no agent here: nothing of one asked or said
  const quiet = fromApp && installed.length === 0;
  if (fromApp && installed.length)
    archiveFirst =
      (await ctx.choose(ui(lang, "ui.setup.fromapp"), [shaped(ui(lang, "ui.setup.fromapp.archive")), shaped(ui(lang, "ui.setup.fromapp.agent", { agent: agentName() }))], cfg.mode === "archive" ? 0 : 1)) === 0;
  else if (installed.length && !archived && !opts.research) {
    const now = cfg.mode === "archive" ? 1 : 0;
    archiveFirst = ((await ctx.choose(ui(lang, "ui.setup.newmode"), [shaped(ui(lang, "ui.setup.newmode.agent", { agent: agentName() })), shaped(ui(lang, "ui.setup.newmode.archive"))], now, keep)) ?? now) === 1;
    chosen = true;
  }
  if (archiveFirst && installed.length) cfg.agent ??= installed[0];
  let agent: string | undefined;
  if (!archiveFirst && !archived && !quiet) {
    // Each agent's app and its terminal a line of their own (the app first, the easiest, suggested): where the
    // conversation happens is seen and chosen — one way only: that one, nothing asked.
    const ways = waysHere(here);
    if (ways.length === 1) agent = ways[0]!.agent;
    else if (ways.length > 1) {
      const current = suggestedWay(ways, cfg.agent, cfg.agentWhere);
      const way = ways[(await chooseWay(ctx, lang, ways, current, keep)) ?? current]!;
      agent = way.agent;
      cfg.agentWhere = way.where;
    }
  }
  if (agent) {
    cfg.agent = agent;
    const where = whereToTalk(agent, cfg.agentWhere, ctx.env);
    out(ui(lang, "ui.setup.agent.ok", { name: wayName(lang, { agent, where }) }));
    if (agent === "codex" && where === "app") out(chatgptAppSaid(lang));
    // its app here, its CLI not (Claude without Claude Code): said, Claude Code offered — "not now" changes nothing
    const way = here.find((a) => a.id === agent);
    if (way?.app && !way.cli) await offerAgentCli(ctx, out, agent);
  } else if (installed.length && !archiveFirst && !archived && !quiet) out(ui(lang, "ui.setup.agent.manual", { url: researchUrl(lang, "agents") }));

  // 4b. An archive chosen: new researches are archives. No agent here: nothing set — a research waits for its agent,
  // kept as an archive meanwhile, and goes on by itself once one is installed. An agent here: research, as chosen (an
  // archive set before, when research is being switched on: on the person's yes).
  if (archived) {
    // as it was
  } else if (archiveFirst) {
    cfg.mode = "archive";
    out(ui(lang, "ui.setup.archive.chosen"));
  } else if (!agent) {
    if (!quiet) out(ui(lang, "ui.setup.archive"));
  }
  else if (cfg.mode === "archive" && (fromApp || chosen || (await ctx.confirm(ui(lang, "ui.setup.archive.off"), true)))) delete cfg.mode;
  // the agent's steps below asked: switching research on later offers none of them again
  if (agent) cfg.agentAsked = agent;

  // 5. The model — the one choice that matters for reading old hands — for every agent: Claude Code's Opus or Sonnet,
  // the strong ones of another agent's own list; kept for that agent (model.lead), used by every run, reader and
  // conversation of it.
  if (agent) {
    const { value } = await chooseModel(ctx, lang, agent, cfg.models?.[agent]?.lead, { first, ...keep });
    writeStored(cfg, "model.lead", agent, value);
    if (agent !== "claude" && value === undefined) out(ui(lang, "ui.setup.model.strong", { agent: PROFILES[agent]!.name }));
    // 5a. its reasoning effort, for an agent that takes one (medium recommended); 0 or no answer keeps what is
    const effort = await chooseEffort(ctx, lang, agent, cfg.models?.[agent]?.effort, keep);
    if (effort?.picked) writeStored(cfg, "model.effort", agent, effort.value);
  }

  // 5b. Stories of the ancestors for the family book: on unless the person says no (an agent writes them).
  if (agent) {
    const si = await ctx.choose(ui(lang, "ui.setup.stories"), [shaped(ui(lang, "ui.setup.stories.yes")), shaped(ui(lang, "ui.setup.stories.no"))], cfg.stories === "no" ? 1 : 0, keep);
    cfg.stories = (si ?? (cfg.stories === "no" ? 1 : 0)) === 1 ? "no" : "yes";
  }

  // 5c. Who decides the hypotheses (the uncertain links between people): the person (the agent proposes) or the agent
  // (on a cited record, its decisions marked and changeable) — the AI recommended, offered first where the person is not
  // chosen (spec 060 K1.6), and the default where nothing is set (K1.9): Enter keeps it with no second yes; the second
  // yes only where the person was chosen. Only a person at a terminal answers it — asked nowhere else (no terminal, an
  // agent running the setup: nothing written, the default holds, K1.7); kept as this computer's, like the stories, the
  // person's choice written as it is, so a setup run again offers it. The tree here with a value of its own (the Strom
  // app set it for it): the person's answer takes its place.
  let ownHypotheses = false;
  if (agent && ctx.interactive && !isAgent(ctx.env)) {
    const tree = ctx.hasTree() ? ctx.tree().config : undefined;
    ownHypotheses = readStored(tree, "hypotheses.decide", agent) !== undefined;
    const stored = ownHypotheses ? readStored(tree, "hypotheses.decide", agent) : readStored(cfg, "hypotheses.decide", agent);
    const was = stored === "person" ? 0 : 1;
    const ai = ui(lang, "ui.setup.model.recommended", { model: ui(lang, "ui.hypotheses.decide.agent") });
    const hi = await ctx.choose(`${ui(lang, "ui.setup.hypotheses")}\n${ui(lang, "ui.setup.hypotheses.recommended")}`, [shaped(ui(lang, "ui.hypotheses.decide.person")), shaped(ai)], was, keep);
    // the agent deciding them where the person decided: what it means, and the person's second yes (no: as it was)
    if (hi === undefined || (hi === 1 && was !== 1 && !(await ctx.confirm(ui(lang, "ui.consent.hypotheses.agent"), false)))) ownHypotheses = false;
    else writeStored(cfg, "hypotheses.decide", agent, hi === 1 ? "agent" : "person");
  }

  // 6. What the agent may do without asking (none here: nothing to ask).
  const now = s.agentPermissions();
  let level = now;
  if (agent) {
    const labels = { ask: ui(lang, "ui.setup.level.ask"), auto: ui(lang, "ui.setup.level.auto"), full: ui(lang, "ui.setup.level.full") };
    const li = await ctx.choose(ui(lang, "ui.setup.level"), PERMISSION_LEVELS.map((l) => shaped(labels[l])), PERMISSION_LEVELS.indexOf(now), keep);
    level = PERMISSION_LEVELS[li ?? PERMISSION_LEVELS.indexOf(now)]!;
    if (level === "full" && now !== "full") {
      out(ui(lang, "ui.setup.level.warn"));
      if (!(await ctx.confirm(ui(lang, "ui.setup.level.sure"), false))) level = now;
    }
  }
  cfg.agentPermissions = level;

  // 6b. The agent working alone without the person's own add-ons (skills, plugins, MCP servers): on by default; a
  // conversation loads them always. Only for an agent that has the switches.
  if (agent && ADDON_SWITCHES.includes(agent)) {
    const was = cfg.agentAddons === "on" ? 1 : 0;
    const ai = await ctx.choose(`${ui(lang, "ui.setup.addons")}\n${ui(lang, "ui.alone.addons.about")}`, [shaped(ui(lang, "ui.setup.addons.yes")), shaped(ui(lang, "ui.setup.addons.no"))], was, keep);
    if ((ai ?? was) === 1) cfg.agentAddons = "on";
    else delete cfg.agentAddons;
  }

  // 6c. The history of the places — the events at the ancestors' places, looked for between the sessions of the family
  // research: how often, or off. The first setup suggests it on, sometimes (Milan, 28 Oct 2026: no longer an
  // experiment); run again, what is now — an older setup never decided is off and stays so on Enter, nothing turned on
  // by itself. The person's own choice here, in their terminal — as strom config set experiments.history on asks it.
  if (agent) {
    const h = await chooseHistory(ctx, ui(lang, "ui.setup.history"), first ? DEFAULT_HISTORY_PACE : historySuggested(ctx), keep);
    // asked: the menu's question after an update never comes (K1.6)
    markHistoryAsked(ctx);
    if (h === "off") delete cfg.experimentsHistory;
    else if (h) {
      cfg.experimentsHistory = "on";
      cfg.experimentsHistoryPace = h;
    }
  }
  // 6d. The history of the places in the stories (stories.history): on by default while both are on — asked when the
  // setup runs again (the settings), never in the first one; an approved story is never rewritten for it. The tree here
  // with a value of its own (the Strom app turned it off for it): the person's answer takes its place.
  let ownStoryHistory = false;
  if (agent && !first && cfg.stories !== "no" && cfg.experimentsHistory === "on") {
    const tree = ctx.hasTree() ? ctx.tree().config : undefined;
    ownStoryHistory = readStored(tree, "stories.history", agent) !== undefined;
    const was = (ownStoryHistory ? readStored(tree, "stories.history", agent) : readStored(cfg, "stories.history", agent)) === "no" ? 1 : 0;
    const hi = await ctx.choose(ui(lang, "ui.setup.stories.history"), [shaped(ui(lang, "ui.setup.stories.history.yes")), shaped(ui(lang, "ui.setup.stories.history.no"))], was, keep);
    if (hi === undefined) ownStoryHistory = false;
    else writeStored(cfg, "stories.history", agent, hi === 1 ? "no" : undefined);
  }
  s.save();
  if (ownStoryHistory) setTreeSetting(ctx, "stories.history", undefined);
  if (ownHypotheses) setTreeSetting(ctx, "hypotheses.decide", undefined);

  // 7. A shortcut on the desktop (asked here, a no suggested again; refreshed quietly after) — none for an isolated
  // installation (found on Windows: asked, while doctor said "none, on purpose")
  if (!shortcutExists(ctx, lang)) await offerShortcut(ctx, lang, out, { again: true });
  else if (!isolated(ctx.env)) createShortcut(shortcutName(lang), ctx.env);

  // Quietly: the installed agents learn about strom — none for an archive (nothing of an agent: Milan's decision,
  // 2026-10-03; found on Mac: five agents taught after "an archive (no AI)"), switching research on teaches them
  if (agent) {
    const taught = new Set<string>();
    for (const t of globalTargets(ctx.env).filter((t) => installed.includes(t.agent))) if (installGlobal(t)) taught.add(t.agent);
    for (const a of taught) out(ui(lang, "ui.setup.skill", { agent: PROFILES[a]!.name }));
  }

  // 8. The Strom app: noticed when it is here; else asked once whether they want it (pre-filled after) — the person who
  // came from it wants it
  if (noticeStromApp(s, ctx.env, { look: true }) || stromAppState(s) === "seen") out(ui(lang, archived ? "ui.setup.app.archive" : "ui.setup.app"));
  // (an isolated installation tries a version: the app is the person's own strom's — not offered, nothing opened)
  else if (!fromApp && !isolated(ctx.env)) await askStromApp(ctx, lang, first ? undefined : ui(lang, "ui.keep"));

  // 9. The Strom app may start the research here (strom-research:// links): asked while it is wanted; refreshed quietly
  // after. Installed from the app: the app and its copy kept, the links — as when the setup is not run (settleFromApp)
  if (fromApp) await settleFromApp(ctx, lang);
  else if (stromAppState(s) !== "no" && appOpensLinks(s)) await offerLinks(ctx, lang);

  // 10. The terminal for the research's windows (a link from the Strom app, a conversation handed over): asked only on a
  // Mac with more than one — the one the setup runs in suggested (run again: the one chosen); this computer's alone
  if (process.platform === "darwin" && terminalsHere(ctx.env).length > 1) {
    const now = s.terminal() ?? "system";
    const picked = await chooseTerminal(ctx, lang, suggestedTerminal(ctx), keep);
    if (picked !== undefined && picked !== now) {
      if (picked === "system") delete cfg.terminal;
      else cfg.terminal = picked;
      s.save();
    }
  }

  out();
  out(`${ui(lang, "ui.setup.done")}  (${langName(lang, lang)} · ${ctx.display(home)})`);
  // family trees already here (a folder from another computer, strom set up again): said — one sealed elsewhere taken
  // over on the person's yes, as strom seal adopt does it (every record checked first)
  const found = foundTrees(ctx, lang);
  if (found.lines.length) {
    out();
    for (const line of found.lines) out(line);
    for (const f of found.foreign) {
      if (!offerAdopt(ctx, f.root, !isAgent(ctx.env))) continue;
      const tree = Tree.open(f.root, ctx.env);
      const r = await adoptSeal(ctx, tree, tree.lang);
      out(r.adopted ? ui(tree.lang, "ui.seal.adopted", { name: f.name }) : r.why === "problems" ? ui(tree.lang, "ui.seal.problems") : ui(tree.lang, "ui.cancelled"));
    }
  }
  return { home, lang, ...(agent ? { agent } : {}), permissions: level };
}

/**
 * The setup's model step alone (the settings' first item: "only the model"): the research's model for its agent — the
 * strong ones offered, the one kept suggested, 0 changes nothing — then its reasoning effort. Where it is kept now
 * stays: this family tree's own, else this computer's for that agent.
 */
export async function modelStep(ctx: Context, run: (argv: string[], quiet?: boolean) => Promise<number>, lang: string, agent: string, tree: TreeConfig | undefined): Promise<void> {
  const back = { back: ui(lang, "ui.browse.back") };
  const kept = ctx.settings.resolve("model.lead", tree, agent);
  const now = kept ? String(kept.value) : undefined;
  const pick = await chooseModel(ctx, lang, agent, now, { first: false, ...back });
  if (!pick.picked) return;
  const scope = ["--agent", agent, ...(kept?.source === "tree" ? ["--for-tree"] : [])];
  // (--yes: its effort is asked below, not by config set)
  if (pick.value !== now) await run(pick.value ? ["config", "set", "model.lead", pick.value, ...scope, "--yes"] : ["config", "unset", "model.lead", ...scope], true);
  // with the model its reasoning effort (an agent that takes one): medium recommended, 0 changes nothing
  const effortNow = ctx.settings.resolve("model.effort", tree, agent);
  const effort = await chooseEffort(ctx, lang, agent, effortNow ? String(effortNow.value) : undefined, back);
  if (!effort?.picked || effort.value === (effortNow ? String(effortNow.value) : undefined)) return;
  const where = ["--agent", agent, ...(effortNow?.source === "tree" ? ["--for-tree"] : [])];
  await run(effort.value ? ["config", "set", "model.effort", effort.value, ...where] : ["config", "unset", "model.effort", ...where], true);
}

/**
 * Installed again over settings kept from before (strom uninstall keeps them; found on Windows: the setup was not run,
 * the links, the shortcut and what the agents knew stayed gone, and nobody said so): what the setup puts on this
 * computer goes by what is here — the agents here taught again, the shortcut offered when it is missing, the links set
 * up again on the person's yes kept (else offered; a no stands). The installer says it started strom (STROM_INSTALLER).
 */
export async function settleInstall(ctx: Context, lang: string): Promise<void> {
  const out = (line: string) => ctx.io.stdout(line + "\n");
  // an archive's settings: nothing of an agent
  const here = ctx.settings.config.mode === "archive" ? [] : agentsHere(ctx.env).map((a) => a.id);
  const taught = new Set<string>();
  for (const t of globalTargets(ctx.env).filter((t) => here.includes(t.agent))) if (installGlobal(t)) taught.add(t.agent);
  for (const a of taught) out(ui(lang, "ui.setup.skill", { agent: PROFILES[a]!.name }));
  // where to talk with the agent never chosen (kept from a strom that asked only when the agent had both) while there
  // is more than one way here: chosen now, the app suggested
  const s = ctx.settings;
  const ways = waysHere(ctx.settings.config.mode === "archive" ? [] : agentsHere(ctx.env));
  if (ways.length > 1 && !s.config.agentWhere) {
    const current = suggestedWay(ways, s.config.agent, undefined);
    const way = ways[(await chooseWay(ctx, lang, ways, current)) ?? current]!;
    s.reload();
    s.config.agent = way.agent;
    s.config.agentWhere = way.where;
    s.save();
    out(ui(lang, "ui.setup.agent.ok", { name: wayName(lang, way) }));
    if (way.agent === "codex" && way.where === "app") out(chatgptAppSaid(lang));
  }
  await offerShortcut(ctx, lang, out);
  if (noLinks(ctx.env) || stromAppState(s) === "no" || !appOpensLinks(s) || linkHandlerState(ctx.env) === "ours") return;
  // set up before on this person's yes, and nothing of another installation's there: set up again quietly
  if (s.config.links === "yes" && linksTakeable(ctx.env)) {
    let done = false;
    try {
      done = registerLinks(ctx.env);
    } catch {
      done = false;
    }
    out(ui(lang, done ? "ui.setup.links.done" : "ui.link.on.failed"));
  } else await offerLinks(ctx, lang, { ask: false });
}

/**
 * Installed from the Strom app (STROM_FROM_APP): what that needs here goes by what is here, not by whether the setup
 * ran — a setting kept from a strom installed long ago skips it (found on Windows): the app wanted, the copy of it the
 * line came from kept (its beta; stromapp.info's line: stromapp.info), the shortcut (`shortcut`: when the setup did not
 * ask) and the links offered while they do not lead here.
 */
export async function settleFromApp(ctx: Context, lang: string, opts: { shortcut?: boolean } = {}): Promise<void> {
  const s = ctx.settings;
  s.reload();
  const cfg = s.config;
  cfg.stromApp = "yes";
  // kept only where it is another than the copy this strom opens by itself (the beta channel: the app's beta)
  const copy = appCopyOfInstall(ctx.env);
  const url = copy === null ? STROM_APP_URL : copy;
  if (url === defaultAppUrl(ctx.env)) delete cfg.stromAppUrl;
  else if (url) cfg.stromAppUrl = url;
  s.save();
  if (opts.shortcut) await offerShortcut(ctx, lang, (line) => ctx.io.stdout(line + "\n"));
  // the setup asks (its own run); another line from the app: a no is not asked again
  if (appOpensLinks(s)) await offerLinks(ctx, lang, opts.shortcut ? { ask: false } : {});
}

/**
 * The shortcut on the desktop while there is none, on the person's yes (an isolated installation: never). A no is kept (`shortcut: "no"`, found on a Mac:
 * asked again by every line from the Strom app): not asked again unasked — the setup run again (`again`) asks, suggesting
 * no; a yes forgets it.
 */
export async function offerShortcut(ctx: Context, lang: string, out: (line: string) => void, opts: { again?: boolean } = {}): Promise<void> {
  // an isolated installation puts nothing on the desktop (doctor: none, on purpose)
  if (isolated(ctx.env) || shortcutExists(ctx, lang)) return;
  const said = ctx.settings.config.shortcut;
  if (said === "no" && !opts.again) return;
  const yes = await ctx.confirm(ui(lang, "ui.setup.shortcut"), said !== "no");
  if (yes) delete ctx.settings.config.shortcut;
  else ctx.settings.config.shortcut = "no";
  ctx.settings.save();
  if (!yes) return;
  try {
    for (const f of createShortcut(shortcutName(lang), ctx.env)) out(ui(lang, "ui.setup.shortcut.done", { file: ctx.display(f) }));
  } catch {
    // no desktop folder we may write to: the menu is still one command away
  }
}

/**
 * strom-research:// links: set up on the person's yes, the answer kept (a no is not asked again unasked:
 * `ask` — the wizard, doctor --fix — asks all the same, suggesting what they said). Set up before by strom: set up
 * again quietly.
 */
export async function offerLinks(ctx: Context, lang: string, opts: { ask?: boolean; platform?: NodeJS.Platform; run?: Sys } = {}): Promise<void> {
  // the system's own tools (faked in a test); undefined: the real ones
  const sys = [ctx.env, opts.platform ?? process.platform, opts.run] as const;
  // an isolated installation registers none: not asked (one with a command of its own: its own scheme)
  if (noLinks(ctx.env) || linkHandlerState(...sys) === "ours") return;
  const said = ctx.settings.config.links;
  // set up before on this person's yes: set up again quietly (after an update). Set up by another strom (another
  // installation, its own settings — found on Windows: one key for all) is not this one's to take: asked
  const made = linkFiles(...sys).length > 0 && said === "yes" && linksTakeable(...sys);
  if (!made) {
    if (said === "no" && opts.ask === false) return;
    // another installation of strom has them: said, and no suggested (Enter keeps them where they lead)
    const other = linkOwner(...sys);
    if (other.owner === "other") ctx.io.stdout(ui(lang, "ui.setup.links.other", { where: other.program ? ctx.display(other.program) : "?" }) + "\n");
    const yes = await ctx.confirm(ui(lang, ctx.archiveHere() ? "ui.setup.links.archive" : "ui.setup.links"), said !== "no" && other.owner !== "other");
    ctx.settings.reload();
    ctx.settings.config.links = yes ? "yes" : "no";
    ctx.settings.save();
    if (!yes) return;
  }
  let done = false;
  try {
    done = registerLinks(...sys);
  } catch {
    done = false;
  }
  ctx.io.stdout(ui(lang, done ? "ui.setup.links.done" : "ui.link.on.failed") + "\n");
}

/**
 * Does the person want the Strom app (not found on this computer)? Yes and
 * install it now: it opens in the browser and strom says where to click; yes
 * but later; no: strom never mentions it again (strom.app no). Undefined when
 * not answered or 0 (back) — nothing changes.
 */
export async function askStromApp(ctx: Context, lang: string, back: string | undefined = ui(lang, "ui.browse.back")): Promise<"install" | "later" | "no" | undefined> {
  const said = ctx.settings.config.stromApp;
  const answers = ["install", "later", "no"] as const;
  const i = await ctx.choose(
    ui(lang, ctx.archiveHere() ? "ui.setup.stromapp.archive" : "ui.setup.stromapp"),
    [shaped(ui(lang, "ui.setup.stromapp.install")), shaped(ui(lang, "ui.setup.stromapp.later")), shaped(ui(lang, "ui.setup.stromapp.no"))],
    said === "no" ? 2 : said === "yes" ? 1 : 0,
    back ? { back } : {},
  );
  if (i === undefined) return undefined;
  const answer = answers[i]!;
  ctx.settings.config.stromApp = answer === "no" ? "no" : "yes";
  ctx.settings.save();
  if (answer === "install") {
    // a strom.app.url that is no address of the app: nothing opened, said how it stands (strom doctor says how to put it right)
    const said = appUrlSetting(ctx.settings);
    if (said.invalid) ctx.io.stdout(ui(lang, said.invalid.source === "env" ? "ui.doc.appurl.env" : "ui.doc.appurl.config", { value: said.invalid.value }) + "\n");
    else ctx.io.stdout(ui(lang, openForUser(said.url, ctx.env) ? "ui.app.install" : "ui.app.url", { url: said.url }) + "\n");
  }
  return answer;
}

/**
 * The research to another folder: what moves is said (the trees, the shared folder with the plugins and images), and it
 * moves on the person's yes. Where it cannot (somebody at work, a folder with something in it, into itself) it stays.
 * A folder that is the home of a research already is offered to be taken as it is, nothing moved (`used`).
 * Returns the folder the research is in afterwards.
 */
async function moveResearch(ctx: Context, lang: string, from: string, to: string): Promise<{ home: string; used?: UsePlan }> {
  const out = (line: string) => ctx.io.stdout(line + "\n");
  // Set from outside (STROM_HOME): the folder is not the wizard's to change.
  if (ctx.settings.home()?.source !== "config") {
    out(ui(lang, "ui.home.env", { from: ctx.display(from) }));
    return { home: from };
  }
  const plan = planMove(from, to, ctx.knownTrees().map((k) => k.root), { settings: configDir(ctx.env) });
  if (!plan.content && !plan.problem) return { home: to };
  const where = { from: ctx.display(from), to: ctx.display(plan.to) };
  if (plan.problem === "notEmpty" && researchHome(to)) return useExisting(ctx, lang, from, to);
  if (plan.problem) {
    out(ui(lang, `ui.home.${plan.problem}`, { ...where, trees: plan.busy.join(", ") }));
    out(ui(lang, "ui.home.stays", where));
    return { home: from };
  }
  out(ui(lang, "ui.home.what", { ...where, trees: plan.trees.length ? plan.trees.join(", ") : "–" }));
  if (!(await ctx.confirm(ui(lang, "ui.home.sure"), true))) {
    out(ui(lang, "ui.home.stays", where));
    return { home: from };
  }
  try {
    const how = moveHome(plan);
    out(ui(lang, how === "moved" ? "ui.home.moved" : "ui.home.copied", where));
    return { home: plan.to };
  } catch (err) {
    out(ui(lang, "ui.home.failed", { ...where, reason: (err as Error).message }));
    return { home: from };
  }
}

/**
 * The folder chosen holds a research already: what it holds is said, and what the old folder keeps out of the list,
 * and it is taken as it is on the person's yes.
 */
async function useExisting(ctx: Context, lang: string, from: string, to: string): Promise<{ home: string; used?: UsePlan }> {
  const out = (line: string) => ctx.io.stdout(line + "\n");
  const plan = planUseExisting(from, to, knownTreesIn(ctx.treesDir(), ctx.settings.config.extraTrees ?? []), { settings: configDir(ctx.env) });
  const where = { from: ctx.display(from), to: ctx.display(to) };
  if (plan.problem) {
    const key = plan.problem === "busy" ? ("ui.home.existing.busy" as const) : (`ui.home.${plan.problem}` as const);
    out(ui(lang, key, { ...where, trees: plan.busy.join(", ") }));
    out(ui(lang, "ui.home.stays", where));
    return { home: from };
  }
  out(ui(lang, "ui.home.existing", { ...where, trees: plan.trees.length ? plan.trees.join(", ") : "–" }));
  if (plan.left.length) out(ui(lang, "ui.home.existing.left", { ...where, trees: plan.left.map((t) => t.name).join(", ") }));
  if (!(await ctx.confirm(ui(lang, "ui.home.existing.sure", where), true))) {
    out(ui(lang, "ui.home.stays", where));
    return { home: from };
  }
  return { home: to, used: plan };
}

/**
 * The ChatGPT app chosen in the setup: when strom watches its browser (in the tree's folder here, its hooks confirmed), and what
 * the person can do in ChatGPT's own dialog — said once here and in strom doctor, never at each conversation (spec 062 K6.2).
 */
export function chatgptAppSaid(lang: string): string {
  return ui(lang, "ui.setup.chatgpt", { browser: ui(lang, "ui.doc.chatgptapp.browser"), advice: ui(lang, "ui.doc.chatgptapp.advice") });
}
