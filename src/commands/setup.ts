// setup · doctor · config — the environment around the trees.

import { terminalHere } from "../core/terminal.ts";
import { terminalName, terminalState } from "../cli/terminals.ts";
import { archivesFile, loadArchives, refusedHosts } from "../core/terms.ts";
import { gitSize, lastCompacted } from "../core/history.ts";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { APP_URL_INVALID_SETTING, register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, secondsIn, shellArg, table } from "../cli/format.ts";
import { decidesOf, decideSource, keepDecide, letsAgent, type Decides } from "../core/handoverdecide.ts";
import { appWebPages, ARCHIVE_WAYS, GATE_OFF, checkValue, configFile, DEFAULT_BUDGET, IMPORT_ASK, DEFAULT_HISTORY_PACE, DEFAULT_LIVE_IDLE_MINUTES, DEFAULT_READ_PARALLEL, DEFAULT_RUN_MINUTES, DEFAULT_RUN_PARALLEL, DEFAULT_SAVE_AGAIN, HISTORY_PACES, historySwitches, OTHER_ENV, readStored, SETTINGS, settingDef, settingDescription, writeStored, type SettingDef } from "../core/config.ts";
import { syncAgentFiles } from "../agents/files.ts";
import type { Input, Media, Task, TreeConfig } from "../core/model.ts";
import type { UserConfig } from "../core/config.ts";
import { gitVersion, runGit } from "../core/git.ts";
import { linuxGitCommand } from "../core/deps.ts";
import { fixGit, offerAgent, offerAgentCli } from "../cli/fixes.ts";
import { appWithoutCli, claudeInstallLine, CLI_MISSING } from "../core/agentcli.ts";
import { createShortcut } from "../core/shortcut.ts";
import { openForUser } from "../core/open.ts";
import { isValidLang, langName } from "../core/lang.ts";
import { detectAgent, isAgent, withoutAgentMarks } from "../core/which.ts";
import { agentName, sandboxHere, writeProblems } from "../core/writable.ts";
import { inHelp } from "../core/helpmode.ts";
import { atWorkIn } from "../core/session.ts";
import { agentInAncestry } from "../core/trust.ts";
import { agentsHere, DESKTOP_APPS, inDesktopApp, whereToTalk } from "../core/apps.ts";
import { codexBrowserSkill, codexHookState } from "../core/codexhook.ts";
import { codexInChatgptApp } from "../core/browserhelp.ts";
import { setupWizard } from "../cli/wizard.ts";
import { holdsPath, insideProgram, installation, lastingLauncher, replacedHolding, shimNeedsCodePage, stromLauncher } from "../core/self.ts";
import { busyIn, isBusy, type Busy } from "../core/busy.ts";
import { otherVersionsAtWork } from "../core/workers.ts";
import { liveRunning } from "../core/live.ts";
import { bridgesHere, type BridgesHere } from "../core/bridgeprocs.ts";
import { mb, sharedMedia, tidyPlan, TIDY_SAID } from "../core/tidy.ts";

/** So many bytes of the shared store no research here names: worth a warning. */
const MEDIA_UNNAMED_SAID = 500 * 1024 * 1024;
import { Tree, VERSION } from "../core/tree.ts";
import { timed } from "../core/timing.ts";
import { actsAsArchive } from "../core/state.ts";
import { verifyCounts } from "../core/verify.ts";
import { verifyWaitsMore } from "../cli/human.ts";
import { appDirsInUse, checked, installUpdate, oldVersions, isNewer, knownNewerVersion, lastChannelOf, latestRelease, newerNode, newerVersion, setInstallChannel, updateChannel, UpdateHeld, whatsNewUrl, type Channel, type Updated } from "../core/update.ts";
import { privateCopies, writesPrivately } from "../core/packaged.ts";
import { moveToTrash } from "../core/trash.ts";
import { configDir, defaultHome, desktopDir, downloadsFolder, expandHome, isolated, noLinks, ownCommand, userHome, type Env } from "../core/paths.ts";
import { claudeConfigDir, claudeLoggedIn, claudeLoginCommand } from "../core/claudedir.ts";
import { backupBefore, backupSaid, lastBackupLine } from "../cli/backups.ts";
import { BACKUP_SAID_DAYS, lastBackup, type BackupRecord } from "../core/backup.ts";
import { planMove, planUseExisting, researchHome, sameFolder, useExistingHome, type UsePlan } from "../core/relocate.ts";
import { findTreeUpwards, knownTreesIn } from "../core/tree.ts";
import { treeKnown } from "../core/remember.ts";
import { readJsonIfExists } from "../core/json.ts";
import { parseArchivePace, parseBrowserPace } from "../core/terms.ts";
import { BROWSER_PACE, HUMAN_PACE } from "../core/net.ts";
import { appOpensLinks, appUrlSetting, researchUrl, stromAppUrl, stromAppState } from "../core/stromapp.ts";
import { isInstalled } from "../agents/global.ts";
import { offerLinks, shortcutName } from "../cli/wizard.ts";
import { linkHandlerState, linkScheme, linkStateText } from "../core/links.ts";
import type { UIKey } from "../cli/ui.ts";
import { docLangOf, docUrl } from "../core/doc.ts";
import { TOGETHER_DOC } from "../core/together.ts";

import { globalTargets, installGlobal } from "../agents/global.ts";
import { placeholders, ui, UI } from "../cli/ui.ts";
import { adoptSeal, foundTrees } from "../cli/seal.ts";
import { PERMISSION_LEVELS, type AgentPermissions, type ArchiveWaySetting, type HistoryPace } from "../core/config.ts";
import { kindsAdded, kindsOf } from "../core/eventkinds.ts";
import { PROFILES, type Tier } from "../agents/profiles.ts";
import { agentSettingsSaid, EFFORTS, hasEffort, ownEffort, raisesEffort, RECOMMENDED_EFFORT } from "../agents/effort.ts";
import { agentSettingsLine, aliasesHere, chooseEffort, modelSaid } from "../cli/model-choice.ts";
import { calibrationKey, calibrationLabel, calibrationOffer, forgetCalibration, researchKey, sizesText, viewModel, viewSizesFor } from "../core/viewsizes.ts";
import { bookTuned, bookViewSizes, forgetTuning, keyTuningOf, readingOf, selfTune, treeTuning, type KeyTuning, type Tuned } from "../core/tune.ts";
import { loadAliases } from "../core/modelkey.ts";
import { ownModel } from "../agents/models.ts";
import { EXIT, NeedsConsentError, NeedsInputError, StromError, UsageError, type Need } from "../core/errors.ts";
import { censusProposal } from "../core/census.ts";
import { raiseHouseTasks } from "../core/houseauto.ts";
import { update } from "../core/records.ts";
import { phrase } from "../core/phrases.ts";
import { worsenings, type Worsening } from "../core/tunereset.ts";
import { dearerText, DEARER_DETAILS, resetReading, worseText } from "../cli/tunereset.ts";
import { loadRollup, manyWeb, type Unit } from "../core/readstats.ts";
import { WEB_PER_HOST, WEB_SOFT } from "../core/metrics.ts";
import { isArchive } from "../core/mode.ts";
import { fixEnv, fixesDoctorLine } from "./fixchecks.ts";
import { unreadableImages } from "../core/excerpt.ts";
import { unreadableLine } from "./output.ts";
import { followArchiveWay } from "./archives.ts";
import { placeOf, sampleFiles } from "../core/clouddrive.ts";
import { check } from "../core/check.ts";
import { underWay } from "../cli/takenback.ts";
import { assertIntact, OTHER_KEY, verifyFull } from "../core/integrity.ts";
import { ensurePluginsDir } from "../core/connector.ts";
import { checkGate, ensureGatesDir } from "../core/gate.ts";
import { ensureHooksDir, hookState, listHooks } from "../core/hooks.ts";
import { claudeInChrome, CLAUDE_IN_CHROME_URL, downloadsDir } from "../core/browser.ts";
import { browserState, NO_BROWSER_ADVICE, treeBrowserArchives } from "../core/browserhelp.ts";
import { browserFix, browserFixWords } from "../core/browserfix.ts";
import { floorLine, floorNotes, floorWhat } from "../core/floor.ts";
import { browserConnectors, fenceKeepsNetOff, listConnectors } from "../core/connector.ts";
import { appReadLimits } from "../core/live-read.ts";
import { markWidget } from "../core/widget.ts";

export const SHARED_DIRS = ["media", "catalog", "tools", "cache", "inbox"];

export function ensureShared(dir: string): void {
  for (const d of SHARED_DIRS) fs.mkdirSync(path.join(dir, d), { recursive: true });
  ensurePluginsDir(dir);
  ensureGatesDir(dir);
  ensureHooksDir(dir);
}

register({
  path: ["setup"],
  summary: "First-time setup: where Strom keeps trees and shared data, research language",
  group: "setup",
  description:
    "A person at a terminal gets a wizard in their language (run it again any time to change an answer): language,\n" +
    "folder, git and an AI agent (offered to install), the model, what the agent may do without asking, a desktop\n" +
    "shortcut. Without a terminal (an agent): pass the values or --yes to accept the suggestions.\n" +
    "Trees and shared data (scans, catalog) live under one home by default; --shared/--trees separate them.\n" +
    "Either way the installed agents learn about strom in any folder (strom agents install).",
  options: [
    { name: "where", type: "string", value: "<app|terminal>", description: "where the user talks with the agent: its desktop app or the terminal (agent.where; asked in the wizard)" },
    { name: "research", type: "boolean", description: "the wizard for research being switched on (the menu): the agent's steps asked in an archive too", hidden: true },
    {
      name: "use-existing",
      type: "boolean",
      description: "--home names the folder of a research already (a copy put back, a restore): it becomes the home as it is — nothing moved, the old folder left as it was, its trees out of the list (the person's decision: an agent asks them)",
    },
  ],
  examples: ["strom setup", "strom setup --yes --lang cs", "strom setup --yes --where terminal", 'strom setup --home "~/Documents/Strom" --shared "/Volumes/Big/strom-shared" --lang cs'],
  run: async (ctx, { opts }) => {
    const s = ctx.settings;
    if (ctx.interactive && !isAgent(ctx.env)) {
      const r = await setupWizard(ctx, { research: Boolean(opts.research) });
      // the widget on the desktop (macOS, Windows) learns this strom writes its files
      markWidget(ctx.env);
      // run in an archive (the Strom app's link to the research's settings too): research offered beside it
      let root: string | undefined;
      try {
        root = opts.research ? undefined : ctx.locateTree();
      } catch {
        // no tree to say
      }
      if (root) {
        const { main } = await import("../cli/main.ts");
        const { offerResearch } = await import("../cli/menu-mode.ts");
        await offerResearch(ctx, (argv, quiet) => main(argv, quiet ? { ...ctx.io, stdout: () => undefined } : ctx.io, ctx.env, root), root);
      }
      return { text: "", data: { ...r, trees: s.trees()!.value, shared: s.shared()!.value, config: configFile(ctx.env) } };
    }
    const cfg = s.config;
    const flags = s.flags;
    const suggestedHome = s.home()?.value ?? ctx.homeSuggestion();

    if (!flags.home && !ctx.yes && !ctx.interactive && !cfg.home)
      throw new NeedsInputError([
        {
          key: "home",
          kind: "config",
          question: "Where should Strom keep the research (trees and shared data)?",
          default: ctx.display(suggestedHome),
          scopes: ["user"],
          set: `strom setup --home "${ctx.display(suggestedHome)}" --yes`,
        },
      ]);

    // never inside strom's program folder (a folder set before goes on: doctor says it)
    for (const key of ["home", "shared", "trees"] as const) if (flags[key]) refuseInProgram(ctx, key, flags[key]);
    // none named: the default — refused where it lies inside it (settings in node/), the way on said (--home)
    if (!flags.home && !s.home() && !ctx.interactive) ctx.refuseProgramFolder("home", s.suggestedHome(), { asDefault: true });
    // the folder named is the home of a research already: taken as it is on the person's word (--use-existing)
    const existing = cfg.home && flags.home ? existingHome(ctx, flags.home, opts["use-existing"] === true) : undefined;
    if (cfg.home && flags.home && !existing) guardResearchFolder(ctx, "home", flags.home);
    if (flags.shared) guardResearchFolder(ctx, "shared", flags.shared);
    if (flags.trees) guardResearchFolder(ctx, "trees", flags.trees);
    let home = flags.home ? ctx.resolvePath(flags.home) : suggestedHome;
    let shared = flags.shared ? ctx.resolvePath(flags.shared) : undefined;
    let trees = flags.trees ? ctx.resolvePath(flags.trees) : undefined;
    let lang = flags.lang ?? cfg.lang ?? s.lang().value;
    const langDetected = !flags.lang && !cfg.lang && s.lang().source === "detected" && !ctx.interactive;
    // Suggest the configured agent, else the first one installed, else Claude Code.
    const installed = agentsHere(ctx.env).map((a) => a.id);
    // Set up by an agent: that one is the user's (unless they chose already); else the first one here.
    const running = detectAgent(ctx.env);
    let agent = (flags.agent ?? cfg.agent ?? (running && PROFILES[running] ? running : undefined) ?? installed[0] ?? "claude").toLowerCase();

    if (ctx.interactive) {
      if (!flags.home) {
        home = ctx.resolvePath(await ctx.ask("Where should Strom keep the research?", ctx.display(home)));
        refuseInProgram(ctx, "home", home);
      }
      if (!flags.shared && !flags.trees && (await ctx.confirm("Keep scans and the archive catalog in a separate folder (e.g. a bigger disk)?", false))) {
        shared = ctx.resolvePath(await ctx.ask("Folder for shared data:", ctx.display(path.join(home, "shared"))));
        refuseInProgram(ctx, "shared", shared);
      }
      if (!flags.lang) lang = (await ctx.ask(`Research language (the agent talks with the user in it):`, lang)).toLowerCase();
      if (!flags.agent) agent = (await ctx.ask(`Which AI agent does the research? (${Object.keys(PROFILES).join(", ")})`, agent)).toLowerCase();
    }
    if (!PROFILES[agent]) throw new UsageError(`unknown agent "${agent}"`, { hint: Object.keys(PROFILES).join(", ") });
    if (opts.where !== undefined && opts.where !== "app" && opts.where !== "terminal") throw new UsageError(`strom setup --where takes app or terminal, not "${String(opts.where)}"`, { hint: "strom setup --yes --where terminal" });
    if (!isValidLang(lang)) throw new UsageError(`invalid language code "${lang}"`, { hint: "use a code like cs, en, de" });

    // a first setup without the wizard (--yes, an agent): nothing to tell as new after an update — the history of the
    // places is in the settings from the start, never asked at the menu as news (K1.6); set up before: asked there once
    if (!cfg.home) markHistoryAsked(ctx);
    if (existing) useExistingHome(s, existing.from, home);
    cfg.home = home;
    cfg.lang = lang;
    cfg.agent = agent;
    // Set up by an agent working in its desktop app: that is where this person talks with it.
    if (opts.where === "app" || opts.where === "terminal") cfg.agentWhere = opts.where;
    else if (!cfg.agentWhere && inDesktopApp(ctx.env)) cfg.agentWhere = "app";
    if (shared) cfg.shared = shared;
    if (trees) cfg.trees = trees;
    s.save();
    fs.mkdirSync(home, { recursive: true });
    markWidget(ctx.env);
    const sharedDir = s.shared()!.value;
    const treesDir = s.trees()!.value;
    fs.mkdirSync(treesDir, { recursive: true });
    ensureShared(sharedDir);
    // The installed agents learn about strom in any folder.
    const taught = [...new Set(globalTargets(ctx.env).filter((t) => installed.includes(t.agent) && installGlobal(t)).map((t) => t.agent))];
    // Where the user talks with it: said, and the other way when both are here (the user's choice, never guessed)
    const has = agentsHere(ctx.env).find((a) => a.id === agent);
    const where = has ? whereToTalk(agent, s.agentWhere(), ctx.env) : undefined;
    // in the research's language, also when an agent or a script runs it (found on Windows: English to STROM_LANG=cs)
    const t = (k: UIKey, v: Record<string, string> = {}) => ui(lang, k, v);
    const cliGone = !!has?.app && !has.cli;
    const talk = !where
      ? undefined
      : `${where === "app" ? t("ui.setup.summary.app", { app: DESKTOP_APPS[agent]!.name }) : t("ui.setup.summary.terminal")}${has!.app && has!.cli ? t("ui.setup.summary.both", { where: where === "app" ? "terminal" : "app" }) : ""}`;

    // family trees already in the folder (strom set up again, a folder from another computer): said, with how one
    // sealed elsewhere is taken over — the way on is then strom, never a new tree (found in the audit)
    const found = foundTrees(ctx, lang);
    const text = lines(
      t("ui.setup.summary"),
      table([
        [`  ${t("ui.setup.summary.home")}`, ctx.display(home)],
        [`  ${t("ui.setup.summary.trees")}`, ctx.display(treesDir)],
        [`  ${t("ui.setup.summary.shared")}`, ctx.display(sharedDir)],
        [`  ${t("ui.setup.summary.lang")}`, `${langName(lang, lang)} (${lang})${langDetected ? t("ui.setup.summary.detected") : ""}`],
        [`  ${t("ui.setup.summary.agent")}`, `${PROFILES[agent]!.name}${installed.includes(agent) ? "" : t("ui.setup.summary.missing")}`],
        ...(talk ? [[`  ${t("ui.setup.summary.talk")}`, talk]] : []),
        ...taught.map((a) => [`  ${t("ui.setup.summary.knows")}`, t("ui.setup.summary.anywhere", { agent: PROFILES[a]!.name })]),
        [`  ${t("ui.setup.summary.config")}`, ctx.display(configFile(ctx.env))],
      ]),
      // its app here without its CLI: said in one line, nothing installed (--yes; the wizard and strom doctor --fix offer it)
      ...(cliGone ? ["", t("ui.setup.cli.apponly", { app: DESKTOP_APPS[agent]!.name, cli: PROFILES[agent]!.name })] : []),
      // Codex in the terminal: strom's rules before its browser wait for the person's confirmation in Codex (spec 062 K3.3);
      // the ChatGPT app working in the tree's folder calls the same hooks, confirmed in either (spec 213 K1.5)
      ...(agent === "codex" && installed.includes("codex") ? ["", t("ui.setup.codex.hooks", { how: t(where === "app" ? "ui.doc.codexhooks.how" : "ui.doc.codexhooks.how.terminal") })] : []),
      // the ChatGPT app chosen: when strom watches its browser, and what to do in ChatGPT's dialog (spec 062 K6.2, 213 K1.5)
      ...(agent === "codex" && where === "app" ? ["", t("ui.setup.chatgpt", { browser: t("ui.doc.chatgptapp.browser"), advice: t("ui.doc.chatgptapp.advice") })] : []),
      "",
      ...(existing ? [...usedSaid(ctx, lang, existing), ""] : []),
      ...(found.lines.length ? [...found.lines, ""] : []),
      t("ui.init.next", { command: found.lines.length ? "strom" : placeholders(lang, 'strom init "<family tree name>"') }),
    );
    return { text, data: { home, trees: treesDir, shared: sharedDir, lang, agent, ...(where ? { where } : {}), ...(cliGone ? { cliMissing: true } : {}), config: configFile(ctx.env), ...(existing ? { usedExisting: { from: existing.from, left: existing.left } } : {}), ...(found.lines.length ? { found: ctx.knownTrees().map((k) => ({ name: k.name, root: k.root, sealed: !found.foreign.some((f) => f.root === k.root) })) } : {}) } };
  },
});

interface Check {
  name: string;
  /** The name for a person, in their language. */
  label: string;
  status: "ok" | "warn" | "fail";
  detail: string;
  fix?: string;
  /** What strom doctor --fix can do about it itself. */
  repair?: "git" | "agent" | "cli" | "knows" | "shortcut" | "app" | "links" | "tune" | "packaged" | "unite";
  /** What a program reads of a problem (--json), where the detail alone would not say it. */
  code?: string;
}

function nodeOk(version: string): boolean {
  const [maj = 0, min = 0] = version.replace(/^v/, "").split(".").map(Number);
  return maj > 22 || (maj === 22 && min >= 18);
}

const FIX = "strom doctor --fix";

/** Everything strom needs and has on this computer, in the user's language. */
/** The checks of the agents: what they are, know, may do, where the person talks with them, their model and browser. */
const AGENT_CHECKS = new Set(["agent", "cli", "login", "knows", "where", "level", "model", "views", "codex", "chatgptapp", "codexhooks", "codexbrowser", "desktop", "browser", "remote", "fence", "tuneworse", "web", "shim", "floor"]);

/** What doctor says of an isolated installation: its folder — a second one with a command of its own: the command and its links too. */
function secondLine(ctx: Context, t: (key: UIKey, values?: Record<string, string | number>) => string): string {
  if (!isolated(ctx.env)) return "";
  const folder = ctx.display(installation().root ?? configDir(ctx.env));
  const command = ownCommand(ctx.env);
  return ` · ${command ? t("ui.doc.second", { command, folder, scheme: linkScheme(ctx.env) }) : t("ui.doc.isolated", { folder })}`;
}

/** Does git, started in `dir`, fail to tell the folder it works in (a network or redirected drive)? */
function gitLost(dir: string): boolean {
  try {
    const r = runGit(dir, ["rev-parse", "--git-dir"]);
    return r.status !== 0 && /unable to get current working directory/i.test(r.stderr);
  } catch {
    return false;
  }
}

/** The code of a check that itself failed (--json). */
export const CHECK_CRASHED = "check.crashed";

/** Where an error strom did not expect came from: its functions, the innermost first (for strom's report; none of an error said on purpose). */
function crashedIn(err: Error): string {
  if (err instanceof StromError) return "";
  const at = [...(err.stack ?? "").matchAll(/^\s+at (?:async )?([\p{L}$_][\p{L}\p{N}$_.]*) \(/gmu)].map((m) => m[1]!).filter((x) => x !== "step").slice(0, 3);
  return at.length ? ` (${at.join(" ← ")})` : "";
}

function diagnose(ctx: Context, pre: { bridges?: BridgesHere; name?: (name: string) => string } = {}): Check[] {
  const lang = ctx.uiLang();
  const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
  const checks: Check[] = [];
  const add = (name: string, status: Check["status"], detail: string, fix?: string, repair?: Check["repair"]) =>
    checks.push({ name, label: t(`ui.doc.${name}` as UIKey), status, detail, ...(fix ? { fix } : {}), ...(repair ? { repair } : {}) });
  // one check on its own: one that fails is said as a problem of its own and the others go on (K081: one missing text
  // ended the whole of doctor, and strom error's report said nothing of the computer)
  const told = new Set<string>();
  const step = <T>(name: string, fn: () => T): T | undefined => {
    try {
      return fn();
    } catch (e) {
      const err = e as Error;
      // (the same thing met by a check after it — a research's file broken: said once)
      if (told.has(err.message)) return undefined;
      told.add(err.message);
      add(name, "fail", t("ui.doc.crashed", { error: `${err.message}${crashedIn(err)}` }), (err instanceof StromError ? err.hint : undefined) ?? "strom error");
      checks.at(-1)!.code = CHECK_CRASHED;
      return undefined;
    }
  };
  // what is being checked, on one line of the person's terminal rewritten (a research on a slow drive takes minutes:
  // found on Windows, a research on OneDrive — doctor said nothing for five and a half)
  const showing = ctx.io.tty && !ctx.json && !isAgent(ctx.env);
  const progress = (name: string, of?: string) => {
    if (showing) ctx.io.stderr(`\r\x1b[K${t("ui.doc.progress", { what: of ? `${t(`ui.doc.${name}` as UIKey)} · ${of}` : t(`ui.doc.${name}` as UIKey) })}`);
  };
  try {
    diagnoseInto(ctx, checks, t, add, progress, step, pre);
  } finally {
    if (showing) ctx.io.stderr("\r\x1b[K");
  }
  return checks;
}

/** strom doctor's table: each check with its mark, then the sum. */
function doctorTable(checks: Check[], lang: string): string {
  const bad = checks.filter((c) => c.status === "fail").length;
  const mark = { ok: "✓", warn: "!", fail: "✗" } as const;
  return lines(
    // what to do right after its detail: a long detail of another check (every tree's name) pads no column before it
    table(checks.map((c) => [` ${mark[c.status]}`, c.label, c.fix ? `${c.detail}  → ${c.fix}` : c.detail])),
    "",
    bad === 0 ? ui(lang, "ui.doc.allok") : ui(lang, "ui.doc.problems", { n: bad }),
  );
}

/**
 * strom doctor as strom error's report reads it (spec 070 K1.2): its checks and its table, nothing repaired, no new
 * version looked for (no network), no write tried — ctx a reading one (Context.readOnly), in its language.
 */
/**
 * pre.name: how a research's name is said in the checks (strom error's report: by its code — a folder named by a word
 * of strom's, "Beta", "update", is left readable by the text's masking)
 */
export function doctorChecks(ctx: Context, pre: { bridges?: BridgesHere; name?: (name: string) => string } = {}): { ok: boolean; checks: { name: string; status: string; detail: string; fix?: string; code?: string }[]; text: string } {
  const all = diagnose(ctx, pre);
  const checks = ctx.archiveHere() ? all.filter((c) => !AGENT_CHECKS.has(c.name)) : all;
  return {
    ok: !checks.some((c) => c.status === "fail"),
    checks: checks.map((c) => ({ name: c.name, status: c.status, detail: c.detail, ...(c.fix ? { fix: c.fix } : {}), ...(c.code ? { code: c.code } : {}) })),
    text: doctorTable(checks, ctx.uiLang()),
  };
}

/** How long strom doctor counts the shared scans at most (STROM_DOCTOR_MEDIA_MS: the tests). */
function mediaMs(env: Env): number {
  const n = Number(env.STROM_DOCTOR_MEDIA_MS);
  return Number.isFinite(n) && n >= 0 && env.STROM_DOCTOR_MEDIA_MS ? n : 20_000;
}

function diagnoseInto(
  ctx: Context,
  checks: Check[],
  t: (key: UIKey, values?: Record<string, string | number>) => string,
  add: (name: string, status: Check["status"], detail: string, fix?: string, repair?: Check["repair"]) => void,
  progress: (name: string, of?: string) => void,
  step: <T>(name: string, fn: () => T) => T | undefined,
  pre: { bridges?: BridgesHere; name?: (name: string) => string } = {},
): void {
  const lang = ctx.uiLang();
  // a research's name as the checks say it
  const said = pre.name ?? ((n: string) => n);

  // (one research that cannot be read ends none of the checks: said as the trees' own)
  const known = step("trees", () => ctx.knownTrees());
  const trees = known ?? [];
  // The program itself: the installer's (its own Node), or npm's or the sources' on the Node of the computer.
  // the channel said only when it is beta (the releases are what strom is: nothing said)
  step("program", () => {
    const beta = updateChannel(ctx.env) === "beta" ? ` · ${t("ui.doc.beta")}` : "";
    if (installation().kind === "installed")
      add("program", "ok", `${t("ui.doc.installed", { version: VERSION, node: process.version })}${beta}${secondLine(ctx, t)}`);
    // run from the sources or npm as a second strom (STROM_ISOLATED with STROM_COMMAND): said all the same
    else if (ownCommand(ctx.env) && nodeOk(process.version)) add("program", "ok", `${t("ui.doc.innode", { version: VERSION, node: process.version })}${beta}${secondLine(ctx, t)}`);
    else if (nodeOk(process.version)) add("program", "ok", `${t("ui.doc.innode", { version: VERSION, node: process.version })}${beta}`);
    else add("program", "fail", t("ui.doc.oldnode", { node: process.version }), "https://nodejs.org");
  });
  // an update an app packaged for Windows installed for itself alone (core/packaged.ts): that app runs another strom
  step("packaged", () => {
    const copies = installation().kind === "installed" ? privateCopies(ctx.env, installation().root!) : [];
    if (copies.length) add("packaged", "warn", t("ui.doc.packaged.copy", { folders: copies.map((c) => ctx.display(c)).join(", ") }), "strom doctor --fix", "packaged");
  });
  // the older versions of strom an update could not remove (another program held them): strom tidy takes them
  step("versions", () => {
    if (installation().kind === "installed") {
      const root = installation().root!;
      const old = oldVersions(root, appDirsInUse(root, trees.map((k) => k.root)), ctx.researchFolders());
      const names = [...old.dirs, ...(old.prune ? ["app"] : [])];
      if (names.length) add("versions", "warn", t("ui.doc.versions.left", { names: names.join(", ") }), "strom tidy");
    }
  });
  // The backup before another channel or an older version: one that could not be made (nothing switches until it is),
  // else where the last one is, for a month
  step("backup", () => {
    const backup = lastBackup(ctx.env, BACKUP_SAID_DAYS);
    if (ctx.backupFailed) add("backup", "fail", t("ui.error.backup.failed", ctx.backupFailed.params ?? {}), t(`ui.error.${ctx.backupFailed.hintCode ?? "backup.failed"}.hint` as UIKey, ctx.backupFailed.params ?? {}));
    else if (backup) add("backup", "ok", lastBackupLine(lang, backup));
  });
  // A connector runs fenced in on the Node strom runs on; only from Node 25 does the fence keep it off the network too.
  // The installer's Node comes with strom update; npm's and the sources' are the person's own.
  step("fence", () => {
    if (installation().kind !== "installed" && !fenceKeepsNetOff(process.version) && listConnectors(ctx.settings.shared()?.value).length)
      add("fence", "warn", t("ui.doc.fence.net", { node: process.version }), "https://nodejs.org");
  });
  // the tree's strom.cmd of an installation whose path no folder of the profile names in ASCII: it works by chcp alone
  // (no console, no chcp: the agents' hooks and their strom through the research fail)
  step("shim", () => {
    const launcher = stromLauncher();
    if (process.platform === "win32" && shimNeedsCodePage(launcher.command, launcher.args, ctx.env)) add("shim", "warn", t("ui.doc.shim.codepage"));
  });
  step("update", () => {
    const newer = knownNewerVersion(ctx.settings, ctx.env);
    if (newer) add("update", "warn", t("ui.doc.update.new", { version: newer }), "strom update");
  });

  progress("git");
  const g = step("git", () => {
    const g = timed("doctor.git", () => gitVersion(ctx.env));
    if (g) add("git", "ok", g);
    else add("git", "fail", t("ui.doc.missing"), process.platform === "linux" ? linuxGitCommand() : FIX, "git");
    return g;
  });

  const home = ctx.settings.home();
  if (!home) add("home", "fail", t("ui.doc.notsetup"), "strom setup");
  else {
    const exists = fs.existsSync(home.value);
    // a second installation in the regular strom's folder: two installations on one research (its own: Strom <suffix>)
    const { STROM_ISOLATED: _iso, STROM_COMMAND: _cmd, ...regular } = ctx.env;
    // set up before inside strom's program folder (an isolated installation's research lay there): it goes on, said —
    // on the line of the folder that lies there, with its own path (found on a Mac: the home's said for the trees')
    const inProgram = (p: string | undefined) => !!p && !!insideProgram(p, { settings: configDir(ctx.env) });
    const program = (p: string) => `${ctx.display(p)} · ${t("ui.doc.home.program")}`;
    const homeIn = inProgram(home.value);
    step("home", () => {
      if (homeIn) add("home", "warn", program(home.value), "strom setup");
      else if (isolated(ctx.env) && path.resolve(home.value) === path.resolve(defaultHome(regular))) add("home", "warn", `${ctx.display(home.value)} · ${t("ui.doc.home.regular")}`, "strom setup");
      else add("home", exists ? "ok" : "fail", ctx.display(home.value), exists ? undefined : "strom setup");
    });
    // git where the family trees are (ticket B4): on a network or redirected drive git cannot tell the folder it works
    // in, and no tree there keeps its history — said as strom init says it
    step("gitdir", () => {
      if (g)
        for (const dir of [...new Set([home.value, ctx.settings.trees()?.value].filter((p): p is string => !!p && fs.existsSync(p)))])
          if (timed("doctor.gitdir", () => gitLost(dir))) add("gitdir", "warn", t("ui.doc.gitdir.cwd", { where: ctx.display(dir) }), t("ui.error.init.failed.hint"));
    });
    const shared = ctx.settings.shared()!;
    const sharedOk = SHARED_DIRS.every((d) => fs.existsSync(path.join(shared.value, d)));
    step("shared", () => {
      if (inProgram(shared.value)) add("shared", "warn", program(shared.value), "strom setup");
      else add("shared", sharedOk ? "ok" : "warn", ctx.display(shared.value), sharedOk ? undefined : "strom setup --yes");
    });
    // a network drive, a cloud's folder: each file strom looks at goes over the network, one kept only online is
    // downloaded whole — said with what to do (the person's; nothing downloaded or changed here, core/clouddrive.ts)
    progress("place");
    step("place", () => {
      const place = timed("doctor.place", () =>
        exists ? placeOf(home.value, sampleFiles([path.join(shared.value, "media"), ...trees.slice(0, 3).map((k) => path.join(k.root, "data"))]), ctx.env) : undefined,
      );
      if (place) {
        const where = ctx.display(home.value);
        const detail = place.kind === "network" ? t("ui.doc.place.network", { where, what: place.what }) : t("ui.doc.place.cloud", { where, what: place.what });
        const online = place.online ? ` · ${t("ui.doc.place.online", { looked: place.looked, online: place.online })}` : "";
        // (iCloud on a Mac: Finder's own words, and a folder outside it — K067)
        const fix = place.kind === "network" && !place.online ? "ui.doc.place.network.fix" : place.what === "iCloud" ? "ui.doc.place.cloud.fix.icloud" : "ui.doc.place.cloud.fix";
        add("place", "warn", detail + online, t(fix, { folder: ctx.display(path.join(userHome(ctx.env), "Strom")) }));
      }
    });
    // the trees' folder and the trees known elsewhere that lie there — what the home's line said already left out
    if (known) step("trees", () => {
      const treeFolders = [...new Set([ctx.settings.trees()?.value, ...trees.map((k) => k.root)].filter((p): p is string => inProgram(p)))];
      const treesIn = treeFolders.filter((p) => !(homeIn && holdsPath(home.value, p)) && !treeFolders.some((o) => o !== p && holdsPath(o, p)));
      // the research of this folder strom does not know (outside the trees' folder, never remembered): links of the Strom
      // app do not find it — said, with what adds it (K074; its bridge or its menu remembers it too)
      const here = findTreeUpwards(ctx.cwd);
      const unknownHere = here && !treeKnown(ctx.settings, here) ? (readJsonIfExists<TreeConfig>(path.join(here, "strom.json"))?.name ?? path.basename(here)) : undefined;
      const listed = trees.length ? trees.map((k) => said(k.name)).join(", ") : t("ui.doc.none");
      if (treesIn.length) add("trees", "warn", treesIn.map(program).join(" · "), "strom setup");
      else if (unknownHere !== undefined) add("trees", "warn", `${listed} · ${t("ui.doc.trees.unknown", { name: said(unknownHere) })}`, "strom trees use .");
      else add("trees", "ok", listed);
    });
    // the disk: what strom keeps beside each research (strom tidy frees it), the shared scans (only said)
    const named = new Set<string>();
    // (what no research names is said only when every one was asked)
    const allNamed = step("disk", () => {
      let beside = 0;
      let history = 0;
      const much: string[] = [];
      const wrong: string[] = [];
      const cuts: { text: string; ended: boolean; hint?: string | undefined }[] = [];
      for (const k of trees) {
        // the history: how much it takes; a check of it that found something wrong (packing it: core/history.ts)
        progress("disk", k.name);
        const size = timed("doctor.history", () => gitSize(k.root));
        history += size ? size.loose + size.packed : 0;
        const cut = underWay(k.root, () => Tree.open(k.root, ctx.env).key, lang);
        if (cut) cuts.push({ text: `${said(k.name)}: ${cut.text}`, ended: cut.state === "ended", hint: cut.hint });
        const last = lastCompacted(k.root);
        if (last && !last.ok) wrong.push(t("ui.doc.history.wrong", { name: said(k.name), error: last.error ?? "" }));
        try {
          // one step, the records read once: the research worked on is the one its check reads below (found on Windows,
          // 2026-10-28: a research on a network's disk read twice)
          const tree = timed("doctor.records", () => {
            const opened = ctx.hasTree() && path.resolve(ctx.tree().root) === path.resolve(k.root) ? ctx.tree() : Tree.open(k.root, ctx.env);
            for (const r of [...opened.list<Media>("media"), ...opened.list<Input>("input")]) if (r.sha) named.add(r.sha.toLowerCase());
            return opened;
          });
          const plan = timed("doctor.tidy", () => tidyPlan(tree));
          beside += plan.size.strom;
          if (plan.frees >= TIDY_SAID) much.push(t("ui.doc.disk.tree", { name: said(k.name), size: mb(plan.frees, lang) }));
        } catch {
          // a tree not readable here: said by its own checks
        }
      }
      // a warning, never a repair: tidying takes the person's yes (strom tidy, the menu's settings → maintenance → disk space)
      if (trees.length) add("disk", much.length ? "warn" : "ok", much.length ? much.join(" · ") : t("ui.doc.disk.ok", { size: mb(beside, lang) }), much.length ? t("ui.doc.disk.fix") : undefined);
      if (cuts.length) add("unfinished", cuts.some((c) => c.ended) ? "warn" : "ok", cuts.map((c) => c.text).join(" · "), cuts.find((c) => c.hint)?.hint ?? (cuts.some((c) => c.ended) ? "strom check" : undefined));
      if (trees.length) add("history", wrong.length ? "warn" : "ok", wrong.length ? wrong.join(" · ") : t("ui.doc.history.ok", { size: mb(history, lang) }));
      return trees.length > 0;
    });
    step("media", () => {
      if (sharedOk) {
        progress("media");
        const m = timed("doctor.media", () => sharedMedia(shared.value, named, Date.now() + mediaMs(ctx.env)));
        add(
          "media",
          // files nobody here names, much of them: said as a warning (a material taken back, a tree taken off) — never removed
          m.unnamed.bytes >= MEDIA_UNNAMED_SAID && allNamed ? "warn" : "ok",
          t("ui.doc.media.ok", { size: mb(m.bytes, lang), n: m.files }) +
            (m.twice.n ? t("ui.doc.media.twice", { n: m.twice.n, size: mb(m.twice.bytes, lang) }) : "") +
            (m.unnamed.n && allNamed ? t("ui.doc.media.unnamed", { n: m.unnamed.n, size: mb(m.unnamed.bytes, lang) }) : "") +
            (m.partial ? t("ui.doc.media.partial", { s: Math.round(mediaMs(ctx.env) / 1000) }) : ""),
        );
      }
    });
  }

  // Agents: their CLI or their desktop app — found, never started here.
  progress("agent");
  const agents = step("agent", () => timed("doctor.agents", () => agentsHere(ctx.env)));
  const here = agents ?? [];
  const found = here.map((a) => a.id);
  // (a research that cannot be opened: said once, the checks of the computer go on without it)
  const tree = step("tree", () => treeSettings(ctx));
  const treeFailed = tree === undefined && checks.some((c) => c.code === CHECK_CRASHED && (c.name === "tree" || c.name === "trees"));
  const chosen = ctx.settings.agent(tree).value;
  // None strom knows, and no person at a terminal: another agent or program runs strom (a bot on its own
  // server, found live: Grok Bot) — it does the research through strom, nothing is missing for it.
  if (agents) step("agent", () => {
    if (!found.length && (isAgent(ctx.env) || !ctx.io.tty)) add("agent", "ok", t("ui.doc.agent.other"));
    else if (!found.length) add("agent", "fail", t("ui.doc.noagent"), `${FIX}  (${researchUrl(lang, "agents")})`, "agent");
    else {
      const names = found.map((id) => `${PROFILES[id]?.name ?? id}${id === chosen ? ` (${t("ui.doc.default")})` : ""}`).join(", ");
      add("agent", found.includes(chosen) ? "ok" : "warn", names, found.includes(chosen) ? undefined : `strom agents use ${found[0]}`);
      // Do the agents here know strom in any folder, and may they run it?
      step("knows", () => {
        const missing = globalTargets(ctx.env).filter((x) => found.includes(x.agent) && !isInstalled(x));
        const agentsMissing = [...new Set(missing.map((x) => PROFILES[x.agent]?.name ?? x.agent))];
        if (isolated(ctx.env)) add("knows", "ok", t("ui.doc.knows.isolated"));
        else if (agentsMissing.length) add("knows", "warn", t("ui.doc.knows.no", { agents: agentsMissing.join(", ") }), FIX, "knows");
        else add("knows", "ok", t("ui.doc.knows.yes"));
      });
      const level = ctx.settings.agentPermissions();
      step("where", () => {
        if (found.includes(chosen)) {
          const where = whereToTalk(chosen, ctx.settings.agentWhere(), ctx.env);
          const other = here.find((a) => a.id === chosen)!;
          add(
            "where",
            "ok",
            where === "app" ? t("ui.doc.where.app", { app: DESKTOP_APPS[chosen]!.name }) : t("ui.doc.where.terminal", { agent: PROFILES[chosen]!.name }),
            other.app && other.cli ? `strom config set agent.where ${where === "app" ? "terminal" : "app"}` : undefined,
          );
          // its app here, its CLI not (Claude without Claude Code in the terminal): the conversation works, what strom starts by
          // itself does not — a warning, never a failure; strom doctor --fix offers Claude Code (core/agentcli.ts)
          if (other.app && !other.cli) {
            add("cli", "warn", t("ui.doc.cli.missing", { cli: PROFILES[chosen]!.name }), chosen === "claude" ? `${FIX}  (${claudeInstallLine()})` : PROFILES[chosen]!.url, "cli");
            checks.at(-1)!.code = CLI_MISSING;
          }
          // Claude Code in the terminal logged in? What strom starts by itself (working alone, the readers, work from the
          // Strom app) has its login, not the Claude app's (K040): said when `claude auth status` tells, nothing when it cannot
          // (not in an archive: that line is not shown there, so nothing of the agent is started for it)
          if (chosen === "claude" && other.cli && !ctx.archiveHere()) {
            const env = withoutAgentMarks(ctx.env);
            const loggedIn = timed("doctor.login", () => claudeLoggedIn(env, "claude", "doctor"));
            if (loggedIn === true) add("login", "ok", t("ui.doc.login.ok"));
            else if (loggedIn === false) add("login", "warn", t("ui.doc.login.no"), t("ui.doc.login.fix", { command: claudeLoginCommand(env) }));
          }
        }
      });
      add("level", "ok", t(`ui.setup.level.${level}` as UIKey));
      step("model", () => {
        const model = ctx.settings.models(chosen, tree).lead;
        // an alias with the model it last ran on, where a research here saw it run ("opus (now Opus 5.5)")
        if (model) add("model", "ok", modelSaid(lang, chosen, model, aliasesHere(ctx), model));
        else {
          // none chosen: the agent's own, when strom knows it is weak or refused — said with the command, never set here
          // (the model is the person's choice); the code for a program (--json)
          const own = ownModel(chosen, ctx.env, tree ? loadAliases(rootHere(ctx)) : undefined);
          if (own && (own.refused || own.weak)) {
            const why = own.refused ? "refused" : "weak";
            add("model", "warn", t(`ui.doc.model.own.${why}`, { agent: PROFILES[chosen]?.name ?? chosen, model: own.model }), placeholders(lang, "strom config set model.lead <model>"));
            checks.at(-1)!.code = `model.own.${why}`;
          }
        }
      });
      // the size of the scan views: the defaults, a calibration of this agent and model, or one of another (offered again)
      step("views", () => {
        const views = viewSizesFor(ctx.settings, chosen, tree, undefined, tree ? rootHere(ctx) : undefined);
        const offer = calibrationOffer(ctx.settings, chosen, tree, tree ? rootHere(ctx) : undefined);
        if (offer) add("views", "warn", t("ui.views.offer", { before: calibrationLabel(offer.before[0]!, t("ui.settings.model.own")), now: calibrationLabel(offer.now, t("ui.settings.model.own")) }), "strom media calibrate");
        else add("views", "ok", views.calibrated ? t("ui.doc.views.done", { date: views.calibrated.at, find: views.find, read: views.read }) : t("ui.doc.views.default", { find: views.find, read: views.read }));
      });
    }
  });
  // Codex's model and reasoning effort as strom's sessions get them: strom's setting, else its own config.toml (read only)
  step("codex", () => {
    if (found.includes("codex")) {
      const said = agentSettingsSaid(ctx.env, "codex", { model: ctx.settings.models("codex", tree).lead, effort: ctx.settings.effort("codex", tree)?.value });
      add("codex", "ok", agentSettingsLine(lang, said, (p) => ctx.display(p)) ?? "");
    }
  });

  const shared = ctx.settings.shared()?.value;
  step("browser", () => {
    // Archives through the browser: only Claude Code has browser tools, and they work through the Claude in Chrome extension.
    // Claude's app without Claude Code in the terminal: its conversation has Claude in Chrome, a run of strom's
    // (strom run) does not — said beside the extension found
    const appOnly = chosen === "claude" && appWithoutCli("claude", ctx.env) ? t("ui.doc.browser.apponly", { app: DESKTOP_APPS.claude!.name, cli: PROFILES.claude!.name }) : "";
    // Codex: strom run without the person's add-ons (agent.addons off, the default) starts Codex without its browser
    // (runners/codex.ts CODEX_CLEAN) — said beside the browser ready, as for Claude's app
    const codexAlone = chosen === "codex" && !ctx.settings.agentAddons(tree) ? t("ui.doc.browser.codexaddons") : "";
    const viaBrowser = shared ? timed("doctor.browser", () => browserConnectors(ctx.env, shared)) : [];
    if (viaBrowser.length) {
      const names = viaBrowser.map((c) => c.manifest.title ?? c.name).join(", ");
      const ext = claudeInChrome(ctx.env).extension;
      // Codex: no "switch to Claude Code" (spec 156, 1 December 2026)
      if (chosen !== "claude") add("browser", "warn", t("ui.doc.browser.agent", { names, agent: PROFILES[chosen]?.name ?? chosen }), found.includes("claude") && !NO_BROWSER_ADVICE.includes(chosen) ? "strom agents use claude" : undefined);
      else if (ext.length) add("browser", "ok", t("ui.doc.browser.ok", { browsers: ext.join(", ") }) + appOnly);
      else add("browser", "warn", t("ui.doc.browser.noext", { names }), CLAUDE_IN_CHROME_URL);
    }
    // Archives only a person's browser goes to, named by the tree's records: the agent saves their images itself only
    // with Claude Code, the extension and the person's permission "through the browser" — else by hand (spec 048 K5.1)
    // (a research a newer strom wrote: none read)
    const only = tree && !ctx.archiveHere() ? timed("doctor.browser.archives", () => treeBrowserArchives(ctx.tree(), shared)) : [];
    // images waiting by hand there that the agent would save itself after one step: that step, as the bridge's
    // browser.fix and What waits say it (spec 156 K3.5) — none with Codex
    const fix = only.length ? timed("doctor.browser.fix", () => browserFix(ctx.tree(), ctx.env, chosen, shared)) : undefined;
    if (fix) add("browser", "warn", browserFixWords(lang, fix), fix.kind === "install-extension" ? (fix.url ?? CLAUDE_IN_CHROME_URL) : fix.kind === "other-agent" && found.includes("claude") ? "strom agents use claude" : undefined);
    else if (only.length) {
      const names = only.map((a) => a.title ?? a.host).join(", ");
      const s = browserState(ctx.env, chosen, rootHere(ctx));
      // Codex: the images by hand, said as a fact — nothing of Claude Code (spec 156, 1 December 2026)
      if (s.state === "agent-without-browser" && NO_BROWSER_ADVICE.includes(chosen)) add("browser", "ok", t("ui.doc.browser.archives.byhand", { names }));
      else if (s.state === "agent-without-browser") add("browser", "warn", t("ui.doc.browser.archives.agent", { names, agent: PROFILES[chosen]?.name ?? chosen }), found.includes("claude") ? "strom agents use claude" : undefined);
      else if (s.state === "no-extension") add("browser", "warn", t("ui.doc.browser.archives.noext", { names }), CLAUDE_IN_CHROME_URL);
      else if (only.some((a) => !a.permitted)) add("browser", "warn", t("ui.doc.browser.archives.permission", { names: only.filter((a) => !a.permitted).map((a) => a.title ?? a.host).join(", ") }));
      else add("browser", "ok", t("ui.doc.browser.archives.ok", { names }) + appOnly + codexAlone);
    }
  });
  // Where strom takes over what the browser saved (a connector's images, the agent's browser's): the person's setting,
  // the folder the system names (Windows' known folder, a Linux desktop's) or the default — said with who said it
  // (win139 N1); a folder the person set that is not there, said so
  step("downloads", () => {
    const downloads = ctx.settings.downloadsFrom();
    const downloadsThere = ((d) => d?.isDirectory() === true)(fs.statSync(downloads.dir, { throwIfNoEntry: false }));
    if (downloads.from === "setting" && !downloadsThere)
      add("downloads", "warn", `${t("ui.doc.downloads.setting", { dir: ctx.display(downloads.dir) })} · ${t("ui.doc.downloads.missing")}`, "strom config unset browser.downloads");
    // set by the environment variable: no setting changes it — the variable is removed where it is set (1201 N1)
    else if (downloads.from === "env" && !downloadsThere)
      add("downloads", "warn", `${t("ui.doc.downloads.env", { dir: ctx.display(downloads.dir) })} · ${t("ui.doc.downloads.missing")}`, t("ui.doc.downloads.env.unset"));
    else add("downloads", "ok", t(`ui.doc.downloads.${downloads.from}`, { dir: ctx.display(downloads.dir) }));
  });
  // A level strom keeps stricter than strom's list of the archive's terms (its floor: a downloader or a research's record
  // read it so once) shuts the agent's browser there and keeps its images by hand — said, with what holds it and who
  // decides (spec K045 A); nothing changed
  // The settings of archives that cannot be read: what they held is asked again and nothing is written over them —
  // strom allow archive refuses and points here, so said with the file (K045)
  step("archives", () => {
    if (loadArchives(ctx.env).broken) {
      add("archives", "warn", t("ui.doc.archives.broken", { file: ctx.display(archivesFile(ctx.env)) }));
      checks.at(-1)!.code = "archives.unreadable";
    }
  });
  step("floor", () => {
    if (!ctx.archiveHere()) {
      const floors = timed("doctor.floor", () => floorNotes(ctx.env, { ...(tree ? { tree: ctx.tree() } : {}), ...(shared ? { shared } : {}) }));
      for (const n of floors) add("floor", "warn", floorLine(lang, n), floorWhat(lang, n));
    }
  });
  // The desktop apps' own browser and computer use (Claude's, ChatGPT's/Codex's, OpenCode's): nothing switched off, never
  // recommended — what strom watches of each, said where those agents are here (strom doc R12.1; computer use R12.10)
  step("desktop", () => {
    const apps = (["claude", "codex", "opencode"] as const).filter((a) => found.includes(a));
    if (apps.length && !ctx.archiveHere()) add("desktop", "ok", apps.map((a) => t(`ui.doc.desktop.${a}`)).join("; ") + "  (strom doc R12.1, R12.10)");
  });
  // Codex's hooks: strom's rules before its browser run once the person confirms them in Codex (/hooks) — strom never
  // confirms them for the person (spec 062 K3.3); said with what to do (strom doc R12.5)
  // The ChatGPT app chosen for the conversation: working in the tree's folder on this computer it calls strom's hooks as Codex
  // in the terminal does, once confirmed (found live 30 December 2026, spec 213 K1.5); a conversation in ChatGPT's cloud
  // calls none — said, with what the person can do in ChatGPT's own dialog; a warning until the hooks are confirmed
  const chatgptApp = step("chatgptapp", () => chosen === "codex" && found.includes("codex") && !ctx.archiveHere() && codexInChatgptApp(ctx.env));
  if (chatgptApp) {
    const root = tree ? rootHere(ctx) : undefined;
    const kept = !!root && (["pre_tool_use", "post_tool_use"] as const).every((e) => codexHookState(root, ctx.env, process.platform, e) === "trusted");
    add("chatgptapp", kept ? "ok" : "warn", t("ui.doc.chatgptapp.browser"), t("ui.doc.chatgptapp.advice"));
    checks.at(-1)!.code = "chatgpt.app.browser";
  }
  step("codexhooks", () => {
    const codexRoot = found.includes("codex") && tree && !ctx.archiveHere() ? rootHere(ctx) : undefined;
    if (codexRoot) {
      const state = codexHookState(codexRoot, ctx.env);
      // a hook file only missing or out of date is written again by itself the next time strom starts the agent (strom
      // chat, strom run, strom session start: agents/files.ts syncAgentFiles) — said so, not a warning; the command only
      // an option. Turned off in Codex or an untrusted folder stays a warning (nothing of strom's mends it).
      const fine = state === "trusted" || state === "disabled" || state === "missing";
      const fix = state === "missing" ? "strom agents sync" : state === "untrusted" || state === "modified" ? `${t("ui.doc.codexhooks.how")}  (strom doc R12.5)` : "strom doc R12.5";
      // the hook after the call (since 213): Codex asks for it apart, the one before it holds meanwhile
      const after = state === "trusted" ? codexHookState(codexRoot, ctx.env, process.platform, "post_tool_use") : undefined;
      if (after === "untrusted" || after === "modified") {
        add("codexhooks", "warn", t("ui.doc.codexhooks.after"), `${t("ui.doc.codexhooks.how")}  (strom doc R12.5)`);
        checks.at(-1)!.code = "codex.hooks.after";
      } else {
        add("codexhooks", fine ? "ok" : "warn", t(`ui.doc.codexhooks.${state}` as UIKey), fine && state !== "missing" ? undefined : fix);
        checks.at(-1)!.code = `codex.hooks.${state}`;
      }
      // its hooks confirmed, yet Codex in the terminal drives its browser only with its browser plugin's skill (installed
      // by the ChatGPT app, the plugin may come without one): said, the images then saved by the person (strom doc R12.5)
      const skill = state === "trusted" && !chatgptApp ? codexBrowserSkill(ctx.env) : "skill";
      if (skill !== "skill") {
        add("codexbrowser", skill === "no-skill" ? "warn" : "ok", t(skill === "no-skill" ? "ui.doc.codexbrowser.noskill" : "ui.doc.codexbrowser.off"), skill === "no-skill" ? "strom doc R12.5" : undefined);
        checks.at(-1)!.code = `codex.browser.${skill}`;
      }
    }
  });

  // For a person: the shortcut on the desktop, the Strom app.
  // a hook changed since the person turned it on: not started until they turn it on again (core/hooks.ts)
  step("hooks", () => {
    const shared = ctx.settings.config.hooks?.length ? ctx.settings.shared()?.value : undefined;
    if (!shared) return;
    for (const h of listHooks(shared).filter((h) => hookState(ctx.settings.config, h, shared) === "changed"))
      add("hooks", "warn", t("ui.hooks.changed", { name: h.manifest.title ?? h.name }), `strom hook on ${h.name}`);
  });
  step("shortcut", () => {
    const desktop = desktopDir(ctx.env);
    const shortcut = [`${shortcutName(lang)}.command`, `${shortcutName(lang)}.lnk`, `${shortcutName(lang)}.cmd`, "strom-research.desktop"].some((f) => fs.existsSync(path.join(desktop, f)));
    if (shortcut) add("shortcut", "ok", t("ui.doc.yes"));
    // an isolated installation puts nothing on the desktop (found on Mac: "none → strom doctor --fix")
    else if (isolated(ctx.env)) add("shortcut", "ok", t("ui.doc.shortcut.isolated"));
    // the person said no to it: not missing (the setup run again asks)
    else if (ctx.settings.config.shortcut === "no") add("shortcut", "ok", t("ui.doc.shortcut.no"));
    else add("shortcut", "warn", t("ui.doc.none"), FIX, "shortcut");
  });
  const app = step("app", () => stromAppState(ctx.settings));
  // (an isolated installation uses none on purpose: the app is the person's own strom's)
  if (isolated(ctx.env)) add("app", "ok", t("ui.doc.app.isolated"));
  else if (app) add("app", "ok", t(`ui.doc.app.${app}` as UIKey), app === "unknown" ? FIX : undefined, app === "unknown" ? "app" : undefined);
  // the copy of the app strom opens: a setting that says no address of it (STROM_APP_URL, or written by hand into the
  // settings) is a problem said with its way out — doctor never fails on it (strom app refuses to open it)
  step("appurl", () => {
    const appUrl = appUrlSetting(ctx.settings).invalid;
    if (appUrl)
      add(
        "appurl",
        "fail",
        t(appUrl.source === "env" ? "ui.doc.appurl.env" : "ui.doc.appurl.config", { value: appUrl.value }),
        appUrl.source === "env"
          ? t("ui.doc.appurl.env.fix", { web: appWebPages(ctx.env) })
          : placeholders(lang, "strom config set strom.app.url <address> · strom config unset strom.app.url"),
      );
  });
  // The terminal strom opens its windows in (a link from the Strom app, a conversation handed over): the one chosen
  // (macOS), gone: said with the way back to the system's; Windows: the system decides it. A value this system does not
  // take (by hand, a newer strom's, another system's) counts as the system's: said with the way back too
  step("terminal", () => {
    const unknownTerm = ctx.settings.terminalUnknown();
    if (unknownTerm !== undefined) add("terminal", "warn", t("ui.doc.terminal.unknown", { value: unknownTerm.replace(/\p{Cc}/gu, "").slice(0, 40) }), "strom config unset terminal");
    else if (process.platform === "darwin") {
      const term = ctx.settings.terminal();
      if (term && !terminalHere(term, ctx.env)) add("terminal", "warn", t("ui.doc.terminal.missing", { name: terminalName(lang, term) }), "strom config unset terminal");
      else add("terminal", "ok", terminalState(ctx, lang));
    } else if (process.platform === "win32") add("terminal", "ok", t("ui.terminal.windows"));
  });
  // …and whether it may start the research here (strom-research:// links): only while the app is wanted
  step("links", () => {
    if (app !== "no" && appOpensLinks(ctx.settings)) {
      const links = timed("doctor.links", () => linkHandlerState(ctx.env));
      if (noLinks(ctx.env)) add("links", "ok", t("ui.doc.links.isolated"));
      else if (links === "ours") add("links", "ok", t("ui.doc.links.ours"));
      else {
        const said = linkStateText(links, ctx.env, (p) => ctx.display(p));
        add("links", "warn", t(said.key as UIKey, said.where ? { where: said.where } : {}), FIX, "links");
      }
    }
  });

  // the bridges running on this computer, each with its research's folder and memory, and their sum (K046: a computer
  // slow with nothing to see, a bridge of each research running on for days) — only said: none ended, none changed
  progress("bridges");
  // (strom error's report: read once for it and its own area)
  step("bridges", () => {
    const bridges = pre.bridges ?? timed("doctor.bridges", () => bridgesHere(trees, { env: ctx.env }));
    add("bridges", "ok", bridgesText(bridges, lang));
  });

  if (!treeFailed) step("tree", () => {
    const locked = lockedTree(ctx);
    if (locked) add("tree", "fail", t("ui.error.tree.newer", locked.params ?? {}), (locked.details as { way?: string } | undefined)?.way);
    else if (ctx.hasTree()) {
      const tr = ctx.tree();
      step("tree", () => {
        progress("tree", tr.config.name);
        const sealErrs = timed("doctor.verify", () => verifyFull(tr).findings.filter((f) => f.level === "error"));
        const errs = timed("doctor.check", () => check(tr).filter((f) => f.level === "error").length) + sealErrs.length;
        if (errs === 0) add("tree", "ok", t("ui.doc.tree.ok", { name: said(tr.config.name) }));
        // two seal keys of this computer (strom of an app packaged for Windows and of a terminal): united, never repaired
        else if (sealErrs.length === errs && sealErrs.every((f) => f.code === OTHER_KEY)) add("tree", "fail", t("ui.doc.tree.twokeys", { name: said(tr.config.name) }), "strom seal adopt", "unite");
        else add("tree", "fail", t("ui.doc.tree.bad", { name: said(tr.config.name), n: errs }), "strom verify ; strom check");
      });
      // facts with the original cited waiting to be verified against it (spec 065 K6.9): a sentence, never a problem;
      // nothing in an archive
      step("verify", () => {
        if (!actsAsArchive(tr)) {
          const v = timed("doctor.verifyfacts", () => verifyCounts(tr));
          if (v.waiting) add("verify", "ok", t("ui.doc.verify.detail", { n: v.waiting, more: verifyWaitsMore(lang, v) }));
        }
      });
      // can it be written — its locks (.strom) and history (.git) tried: found on Windows, an agent's sandbox refused
      // writing while doctor said all was fine; a disk without hard links works, the lock another way (core/lock.ts)
      // (strom error only reads: no write tried)
      step("write", () => {
        const problems = ctx.readOnly ? undefined : timed("doctor.write", () => writeProblems(tr.root, isAgent(ctx.env)));
        const worst = problems?.find((p) => p.cause !== "nolink") ?? problems?.[0];
        if (!problems) {
          // not tried
        } else if (!worst) add("write", "ok", t("ui.doc.write.ok"));
        else {
          const where = problems.filter((p) => p.cause === worst.cause).map((p) => ctx.display(p.where)).join(", ");
          const here = worst.cause === "sandbox" ? sandboxHere(ctx.env) : undefined;
          // refused with no agent's marks, an agent among strom's parent processes (found on Windows: Codex's sandbox ran
          // strom with none of them): its sandbox named as the likely cause
          const above = worst.cause === "refused" ? agentInAncestry(ctx.env) : undefined;
          const win = process.platform === "win32" ? ".windows" : "";
          const fix = above ? `ui.doc.write.refused.fix.agent${win}` : worst.cause === "refused" ? `ui.doc.write.refused.fix${win}` : here ? `ui.doc.write.sandbox.fix.${here}` : `ui.doc.write.${worst.cause}.fix`;
          add("write", worst.cause === "nolink" ? "warn" : "fail", t(`ui.doc.write.${worst.cause}` as UIKey, { where }), t(fix as UIKey, above ? { agent: agentName(above) } : {}));
          checks[checks.length - 1]!.code = `write.${worst.cause}`;
        }
      });
      // the reading of scans looked at again (core/tune.ts): what only adds accuracy or saves requests set by itself —
      // free, local, never failing; a session at work goes on by the values of its start
      progress("views");
      const tuned = step("tuneworse", () => {
        const tuned = timed("doctor.tune", () => selfTune(tr, { settings: ctx.settings }));
        // …and a change of strom's after which the reading got clearly worse (core/tunereset.ts): the readings less sure —
        // taken back by selfTune itself at once (A8), said here only where it could not be (another strom held the moment);
        // only dearer — kept, its way back said (strom doctor --fix: on the person's yes)
        const worse = tuneWorse(tr, ctx, tuned.rollup?.units);
        for (const w of worse.filter((x) => x.kind === "accuracy")) add("tuneworse", "warn", worseText(w, lang), w.command, "tune");
        // only dearer: one line however many sets (found on a real research: ten lines of the same), each set in --report
        const dearer = worse.filter((x) => x.kind === "cost");
        if (dearer.length) add("tuneworse", "ok", dearerText(dearer, lang), dearer.length === 1 ? dearer[0]!.command : DEARER_DETAILS);
        return tuned;
      });
      // a site an agent asked many pages of in one session with its own web tools, lately: a connector is the gentle way
      // (an archive: nobody works there, nothing said of an agent)
      // (past the soft threshold, where the hook advises the connector)
      step("web", () => {
        const many = isArchive(tr) ? [] : manyWeb(tuned?.rollup?.units ?? [], Date.now(), Math.min(WEB_SOFT, ctx.settings.webPerHost(tr.config)));
        if (many.length) add("web", "warn", t("ui.doc.web.many", { list: many.slice(0, 3).map((h) => `${h.host} (${h.most})`).join(", ") }), "strom connector new");
      });
      // images here that no excerpt can be cut out of: the file for the app is without them (K086)
      step("images", () => {
        progress("images", tr.config.name);
        const bad = timed("doctor.images", () => unreadableImages(tr, ctx.settings.shared()?.value));
        if (bad.length) add("images", "warn", `${said(tr.config.name)}: ${unreadableLine(bad, lang)}`, t("ui.doc.images.fix"));
      });
      // what a fix of strom's left behind here, waiting for the person's decision (strom fixes); nothing in an archive
      step("fixes", () => {
        if (!isArchive(tr)) {
          progress("fixes");
          const fixes = timed("doctor.fixes", () => fixesDoctorLine(tr, fixEnv(ctx, tr), lang, !ctx.backupFailed && !ctx.readOnly));
          add("fixes", fixes.status, fixes.text, fixes.fix);
        }
      });
    }
  });
  // archives that refused strom's client: left alone until the person lifts it (only once the archive said it is fine)
  step("refused", () => {
    const sharedNet = ctx.settings.shared()?.value;
    const refused = refusedHosts(ctx.env, sharedNet ? path.join(sharedNet, "net") : undefined);
    if (refused.length) add("refused", "warn", t(refused.length > 1 ? "ui.doc.refused.hosts.more" : "ui.doc.refused.hosts", { hosts: refused.join(", ") }), t("ui.doc.refused.fix", { host: refused[0]! }));
  });
}

/** The bridges running here as doctor says them: how many, each with its research's folder, PID and memory, the sum. */
export function bridgesText(b: BridgesHere, lang: string): string {
  const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
  if (!b.read) return t("ui.doc.bridges.unread");
  if (!b.list.length) return t("ui.doc.bridges.none");
  const each = b.list.map((x) => {
    const name = x.state === "unknown" ? t("ui.doc.bridges.unknown") : x.name!;
    const one = x.rss !== undefined ? t("ui.doc.bridges.one", { name, pid: x.pid, size: mb(x.rss, lang) }) : t("ui.doc.bridges.nomem", { name, pid: x.pid });
    return x.state === "orphan" ? t("ui.doc.bridges.orphan", { name: one }) : x.state === "other" ? t("ui.doc.bridges.other", { name: one }) : one;
  });
  // the sum of those measured, when any was
  const total = b.unmeasured < b.list.length ? ` · ${t("ui.doc.bridges.total", { size: mb(b.rss, lang) })}` : "";
  return t("ui.doc.bridges.running", { n: b.list.length, list: each.join(" · ") }) + total;
}

/** The changes strom made by itself for the research's agent and model after which the reading got worse (none in an archive). */
function tuneWorse(tree: Tree, ctx: Context, units?: Unit[]): Worsening[] {
  if (isArchive(tree) || !ctx.settings.tuneAuto()) return [];
  try {
    return worsenings(tree.root, ctx.settings.config, readingKey(ctx, tree.config), units ?? loadRollup(tree.root)?.units ?? []);
  } catch {
    return [];
  }
}

/** strom doctor --fix: each change after which the reading got less sure returned to the default — on the person's yes. */
async function fixTuneWorse(ctx: Context, out: (line: string) => void): Promise<void> {
  if (!ctx.hasTree()) return;
  const tree = ctx.tree();
  for (const w of tuneWorse(tree, ctx).filter((x) => x.kind === "accuracy")) {
    try {
      const r = await resetReading(ctx, tree, { key: w.key, only: [w.part], ...(w.scope.startsWith("book:") ? { recordset: w.scope.slice(5) } : {}) });
      out(r.text);
    } catch (e) {
      // nobody to ask here (no terminal, no window), or a no in the window: the command stays for the person
      if (!(e instanceof StromError)) throw e;
      out(ui(tree.lang, "ui.tune.reset.dry", { command: w.command }));
    }
  }
}

/**
 * What strom can put right itself, each with the user's yes: git, an agent
 * (a person here only), what the agents know, the shortcut and the Strom app
 * (a person here only — an agent's user does not need them from it).
 */
async function repair(ctx: Context, checks: Check[], out: (line: string) => void): Promise<void> {
  const lang = ctx.uiLang();
  const person = ctx.interactive && !isAgent(ctx.env);
  const todo = new Set(checks.filter((c) => c.status !== "ok" || c.repair === "app").map((c) => c.repair).filter(Boolean));
  if (todo.has("git")) await fixGit(ctx, out);
  if (todo.has("agent") && person) await offerAgent(ctx, out);
  // the agent's app here without its CLI: Claude Code offered (a person here), else the line that installs it
  if (todo.has("cli")) await offerAgentCli(ctx, out, ctx.settings.agent(treeSettings(ctx)).value);
  if (todo.has("knows") || todo.has("agent")) {
    const found = agentsHere(ctx.env).map((a) => a.id);
    for (const a of new Set(globalTargets(ctx.env).filter((x) => found.includes(x.agent) && installGlobal(x)).map((x) => x.agent)))
      out(ui(lang, "ui.setup.skill", { agent: PROFILES[a]!.name }));
  }
  if (todo.has("shortcut") && person && (await ctx.confirm(ui(lang, "ui.setup.shortcut", {}), true))) {
    for (const f of createShortcut(shortcutName(lang), ctx.env)) out(ui(lang, "ui.setup.shortcut.done", { file: ctx.display(f) }));
  }
  if (todo.has("links") && person) await offerLinks(ctx, lang);
  // two seal keys of this computer united: as strom seal adopt, the person's yes at a terminal (never an agent)
  if (todo.has("unite") && person && ctx.hasTree()) {
    const r = await adoptSeal(ctx, ctx.tree(), lang);
    if (r.adopted) out(ui(lang, "ui.seal.united", { name: ctx.tree().config.name }));
  }
  // the private copies of the program into the trash, on the person's yes in a terminal of their own (from the packaged
  // app itself the copy is what it reads: nothing done there)
  if (todo.has("packaged") && person && !writesPrivately(ctx.env, installation().root!) && (await ctx.confirm(ui(lang, "ui.fix.packaged"), true))) {
    for (const c of privateCopies(ctx.env, installation().root!)) {
      moveToTrash(c, ctx.env, "Strom (copy of an app)");
      out(ui(lang, "ui.fix.packaged.done", { folder: ctx.display(c) }));
    }
  }
  // a change of strom's that made the reading less sure: returned on the person's yes (a window when an agent asks)
  if (todo.has("tune")) await fixTuneWorse(ctx, out);
  // (never into the address of an invalid strom.app.url: its check says how to put it right)
  if (todo.has("app") && person && !appUrlSetting(ctx.settings).invalid && (await ctx.confirm(ui(lang, "ui.fix.app"), false))) {
    openForUser(stromAppUrl(ctx.settings), ctx.env);
    out(ui(lang, "ui.app.install"));
  }
}

const NOT_FOR_WORK =
  "Nothing to check here: strom doctor looks over this computer, for the user. What a session writes strom checks itself —\n" +
  "each write as it is made, and how it fits together when the session closes (strom session close).";

register({
  path: ["doctor"],
  summary: "Check everything strom needs: the program, git, folders, AI agents, what they know and may do, the Strom app, the current tree",
  group: "setup",
  description:
    "In the user's language; each problem says what to do. --fix puts right what strom can itself, each with the user's yes\n" +
    "(in the terminal, or in a window of the system when an agent runs it): git (Windows: strom's own; macOS: Apple's tools),\n" +
    "an AI agent, what the agents know, the shortcut on the desktop, the Strom app. The agent's desktop app without its CLI\n" +
    "(Claude without Claude Code in the terminal) is a warning, check cli (code agent.cli-missing in --json): working\n" +
    "alone, reading scans and work from the Strom app need the CLI; --fix offers to install Claude Code. What strom watches\n" +
    "of each way of working (the desktop apps' browsers, computer use, Codex's hooks — check codexhooks, codes codex.hooks.*):\n" +
    "strom doc R12. In a session's work it checks nothing: it is about the computer, not about what was written.",
  options: [
    { name: "fix", type: "boolean", description: "put right what strom can, with the user's yes" },
    { name: "asked", type: "boolean", description: "in a conversation with a session open: the user asked how this computer is" },
  ],
  examples: ["strom doctor", "strom doctor --fix", "strom doctor --json"],
  async run(ctx, { opts }) {
    const lang = ctx.uiLang();
    const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
    // an agent at work ran it as the last check of what it wrote (44 times in a week, two minutes each): not what it is for
    const session = opts.fix || inHelp(ctx.env) ? undefined : atWorkIn(ctx.env, () => (ctx.hasTree() ? ctx.tree() : undefined));
    if (session && (ctx.env.STROM_SESSION || !opts.asked)) return { text: lines(NOT_FOR_WORK, ctx.env.STROM_SESSION ? undefined : "The user asked how this computer is: strom doctor --asked"), data: { skipped: "session", session } };
    await newerVersion(ctx.settings, ctx.env, { fresh: true, timeoutMs: 3000 });
    // an archive: nothing of an agent or AI checked or said (Milan's decision, 2026-10-03)
    const archive = ctx.archiveHere();
    const shown = (all: Check[]) => (archive ? all.filter((c) => !AGENT_CHECKS.has(c.name)) : all);
    let checks = shown(diagnose(ctx));
    const said: string[] = [];
    if (opts.fix) {
      const fixable = checks.some((c) => c.repair && (c.status !== "ok" || c.repair === "app"));
      if (fixable) await repair(ctx, checks, (line) => (ctx.interactive ? ctx.io.stdout(line + "\n") : said.push(line)));
      checks = shown(diagnose(ctx));
    }
    const bad = checks.filter((c) => c.status === "fail").length;
    const text = lines(...said, ...(said.length ? [""] : []), doctorTable(checks, lang));
    return { text, data: { ok: bad === 0, checks: checks.map(({ repair: _, ...c }) => c) }, exitCode: bad === 0 ? 0 : 1 };
  },
});

register({
  path: ["update"],
  summary: "Install the newest version of strom (from the project's releases, checked like the installer does) — with the user's yes",
  group: "setup",
  description:
    "strom looks for a new version at most once a day and says so (the menu, strom, strom doctor); the setting updates off\n" +
    "stops it. A person at their terminal is asked there (--yes: no question); asked by an agent, strom asks in a window of the\n" +
    "system. Installed with npm: npm install -g strom-research@latest.\n" +
    "Each version lies in a folder of its own: work under way (a run, a conversation, an open session) finishes with the\n" +
    "version it started with (a run all its sessions), what starts after it the new one. While work goes on a person is asked first (update\n" +
    "now, wait for the session to end, or back); without a terminal it ends with needs-input (code update.busy) unless --now.",
  options: [
    { name: "check", type: "boolean", description: "only say whether there is a new version" },
    { name: "now", type: "boolean", description: "update while work goes on in a research (it finishes with the version it started with)" },
    // which versions the installation takes from now on: the newest of that channel installed, an older one too
    { name: "channel", type: "string", value: "<beta|stable>", description: "the versions to take from now on", hidden: true, beta: true },
  ],
  examples: ["strom update --check", "strom update"],
  async run(ctx, { opts }) {
    const lang = ctx.uiLang();
    const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
    const said = opts.channel as string | undefined;
    if (said !== undefined && said !== "beta" && said !== "stable") throw new UsageError(`--channel takes beta or stable, not "${said}"`, { hint: "strom update --channel stable" });
    const to = said as Channel | undefined;
    const channel = to ?? updateChannel(ctx.env);
    const latest = await latestRelease(ctx.env, { channel, timeoutMs: 8000 });
    // the person's words in their language (the → line too); a program reads the English and the code (--json)
    if (!latest) throw new StromError(UI["ui.error.update.unknown"], { hint: UI["ui.error.update.unknown.hint"], code: "update.unknown" });
    const newest = latest.version;
    ctx.settings.config.updateCheck = checked(newest, channel);
    ctx.settings.save();
    const inst = installation();
    // npm's strom is npm's to update: its tag of the channel
    // (and kept: npm keeps no word of its tag, and its beta moves to each release too — the channel holds for a release)
    if (to && inst.kind === "npm") {
      ctx.settings.config.npmChannel = to;
      ctx.settings.save();
      return { text: t("ui.update.npm.channel", { tag: to === "beta" ? "beta" : "latest" }), data: { current: VERSION, latest: newest, channel: to, npm: true } };
    }
    // another channel: its newest version, an older one too (back from a beta); the installer's only
    const switching = !!to && inst.kind === "installed";
    // The installer's Node: the newest release of its line (security fixes) is taken along.
    const node = inst.kind === "installed" ? await newerNode(ctx.env, inst.node, latest.base).catch(() => undefined) : undefined;
    const newer = switching ? newest !== VERSION : isNewer(newest, VERSION);
    const extra = to ? { channel: to } : {};
    if (!newer && !node) {
      // the same version on the other channel: only what the installation takes from now on changes
      if (switching && !opts.check && to !== (inst.channel ?? "stable")) {
        refuseResearchInProgram(ctx, inst.root!);
        // the research backed up first: the next run is of another channel
        const backup = backupForUpdate(ctx, newest, to!);
        setInstallChannel(inst.root!, to!);
        return {
          text: lines(backup ? backupSaid(ctx, backup) : undefined, t("ui.update.current", { version: VERSION }), t(`ui.update.channel.${to!}.now` as UIKey)),
          data: { current: VERSION, latest: newest, newer: false, ...extra, ...(backup ? { backup: { path: backup.path, bytes: backup.bytes } } : {}) },
        };
      }
      return { text: t("ui.update.current", { version: VERSION }), data: { current: VERSION, latest: newest, newer: false, ...extra } };
    }
    const nodeLine = node ? t("ui.update.node.available", { from: inst.node ?? "?", to: node.version }) : undefined;
    if (opts.check)
      return { text: lines(newer ? t("ui.update.available", { version: newest, current: VERSION }) : undefined, nodeLine), data: { current: VERSION, latest: newest, newer, ...(node ? { node: node.version } : {}), ...extra } };
    if (inst.kind !== "installed")
      return { text: inst.kind === "npm" ? t("ui.update.npm", { version: newest, tag: channel === "beta" ? "beta" : "latest" }) : t("ui.update.source", { version: newest }), data: { current: VERSION, latest: newest, newer: true, npm: inst.kind === "npm" } };
    // the research where the update replaces the program: nothing asked, backed up or installed
    refuseResearchInProgram(ctx, inst.root!);
    // started by a packaged app (Claude's desktop app): the update would be that app's alone (core/packaged.ts)
    refusePackaged(ctx, inst.root!);
    const older = newer && isNewer(VERSION, newest);
    const question = switching
      ? `${t(`ui.update.channel.${to!}.sure` as UIKey, { version: newest, current: VERSION })} ${older ? t("ui.update.older", { version: newest, current: VERSION }) : t("ui.update.stays")}`
      : newer
        ? t("ui.update.sure", { version: newest, current: VERSION })
        : t("ui.update.node.sure", { from: inst.node ?? "?", to: node!.version });
    const again = to ? `strom update --channel ${to}` : "strom update";
    // Work under way in a research (spec 037 K2.1): it goes on with the version it started with. A person at the
    // terminal chooses once the new version is downloaded; without a terminal (an agent, a script): needs-input, unless --now.
    const working = opts.now ? [] : workUnderWay(ctx);
    const askBusy = working.length > 0 && !isAgent(ctx.env) && ctx.interactive;
    if (working.length && !askBusy) throw busyError(ctx, working, again);
    if (askBusy) {
      // the question once the download is checked (installUpdate's ready)
    } else if (isAgent(ctx.env) || !ctx.yes) {
      // said no: said so, nothing installed and the version it stays at, and not ok (exit 1) — never a quiet 0 that
      // reads as done (found: strom update --channel beta ended 0 at the old version, nobody knew why)
      if (!isAgent(ctx.env) && ctx.interactive) {
        if (!(await ctx.confirm(question, true))) return { text: t("ui.update.later", { current: VERSION, command: again }), data: { current: VERSION, latest: newest, updated: false, refused: true, ...extra }, exitCode: EXIT.error };
      } else ctx.requireHuman(`update strom to ${newest}${to ? ` (--channel ${to})` : ""}`, again, "update", question);
    }
    // Another channel, or an older version: every research and the settings backed up before anything is installed —
    // none made, nothing installed (Milan, 2026-10-07: "přechod beta ↔ produkce nikdy nepřijde o data")
    const backup = backupForUpdate(ctx, newest, to ?? channel);
    if (backup) ctx.io.stderr(`${backupSaid(ctx, backup)}\n`);
    if (ctx.interactive) ctx.io.stdout(`${t("ui.update.downloading", { version: newest })}\n`);
    let done: Updated;
    const trees = ctx.knownTrees().map((k) => k.root);
    try {
      done = await installUpdate(ctx.env, inst.root!, process.platform, {
        release: latest,
        keep: ctx.researchFolders(),
        inUse: appDirsInUse(inst.root!, trees),
        ...(switching ? { channel: to! } : {}),
        ...(askBusy ? { ready: (version: string) => busyChoice(ctx, version) } : {}),
      });
    } catch (e) {
      if (e instanceof UpdateHeld) return { text: t("ui.update.later", { current: VERSION, command: again }), data: { current: VERSION, latest: newest, updated: false, refused: true, ...extra }, exitCode: EXIT.error };
      // the person's language for a person (ui.error.update.failed and its hint), the English for an agent and a program
      const params = { detail: (e as Error).message, current: VERSION, command: again };
      throw new StromError(ui("en", "ui.error.update.failed", params), { hint: ui("en", "ui.error.update.failed.hint", params), code: "update.failed", params });
    }
    // The agents learn what the new version tells them (the new version through the entry: this process is the one before).
    const { command, args } = lastingLauncher(inst);
    spawnSync(command, [...args, "agents", "install"], { stdio: "ignore", env: ctx.env as NodeJS.ProcessEnv, windowsHide: true });
    // The bridges the Strom app follows go on with the new version, at their addresses (the app goes on by itself) —
    // where another version still works the bridge stays until that work ends (it renews itself then: core/live.ts)
    let bridges = 0;
    for (const k of ctx.knownTrees()) {
      if (!liveRunning(k.root) || otherVersionsAtWork(k.root, done.version).length > 0) continue;
      const r = spawnSync(command, [...args, "live", "start", "--current", "--json"], { cwd: k.root, env: { ...(ctx.env as NodeJS.ProcessEnv), STROM_TREE: k.root }, stdio: "ignore", windowsHide: true, timeout: 60_000 });
      if (r.status === 0) bridges++;
    }
    // work under way that goes on with the version it started with, one sentence a research (found 2026-11-29: a run
    // went on with the version before and nothing said so)
    const goesOn = stillOn(ctx, done.version);
    return {
      text: lines(
        newer ? t("ui.update.done", { version: done.version, previous: VERSION }) : undefined,
        // what is new in the version installed: the changelog in the research language, on the branch of its channel
        newer ? t("ui.update.whatsnew", { url: whatsNewUrl(done.version, channel, lang) }) : undefined,
        done.node ? t("ui.update.node.done", done.node) : undefined,
        bridges ? t("ui.update.bridges", { n: bridges }) : undefined,
        ...goesOn.map((w) => t("ui.update.busy.stays", { name: w.name, work: busyWords(lang, w.busy), version: w.versions.join(", ") })),
      ),
      data: {
        previous: VERSION,
        version: done.version,
        updated: true,
        ...(done.node ? { node: done.node } : {}),
        bridges,
        ...(goesOn.length ? { work: goesOn.map((w) => ({ tree: w.name, versions: w.versions, ...w.busy })) } : {}),
        ...extra,
        ...(backup ? { backup: { path: backup.path, bytes: backup.bytes } } : {}),
      },
    };
  },
});

/** The researches with work under way now (an archive has none), each with what works there. */
function workUnderWay(ctx: Context): { name: string; root: string; busy: Busy }[] {
  const out: { name: string; root: string; busy: Busy }[] = [];
  for (const k of ctx.knownTrees()) {
    try {
      const tree = Tree.open(k.root, ctx.env);
      if (isArchive(tree)) continue;
      const busy = busyIn(tree);
      if (isBusy(busy)) out.push({ name: k.name, root: k.root, busy });
    } catch {
      // a research this strom cannot open (a newer one's): not its work to wait for
    }
  }
  return out;
}

/**
 * After the update to `version`: the researches whose work under way goes on with another version until it is started
 * again (a run's or a conversation's strom pinned its version: core/self.ts putShim), each with the versions its
 * workers say (a worker of a strom before 1.25 says none: the one that ran until now). What works with the new one
 * already, or only through the research's shim (a conversation strom did not start), is not said. Never an error.
 */
function stillOn(ctx: Context, version: string): { name: string; busy: Busy; versions: string[] }[] {
  try {
    return workUnderWay(ctx).flatMap((w) => {
      const versions = [...new Set(otherVersionsAtWork(w.root, version).map((v) => v || VERSION))].filter((v) => v !== version);
      return versions.length ? [{ name: w.name, busy: w.busy, versions }] : [];
    });
  } catch {
    return [];
  }
}

/**
 * What works in one research, in the person's words: "session N0011 on task T0004, a run of tasks" — no brackets of
 * its own, as a sentence puts it in brackets (found on Windows: "(sezení N0002 (úkol T0002), běh úloh)", win139 P4).
 */
export function busyWords(lang: string, b: Busy): string {
  const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
  return [
    ...b.sessions.map((s) => (s.task ? t("ui.update.busy.session.task", { id: s.id, task: s.task }) : t("ui.update.busy.session", { id: s.id }))),
    ...(b.runs === 1 ? [t("ui.update.busy.run")] : b.runs > 1 ? [t("ui.update.busy.runs", { n: b.runs })] : []),
    ...(b.conversations === 1 ? [t("ui.update.busy.chat")] : b.conversations > 1 ? [t("ui.update.busy.chats", { n: b.conversations })] : []),
  ].join(", ");
}

/** Work under way and no terminal to ask at: needs-input (code update.busy), what works and the way on. */
class UpdateBusyError extends StromError {
  readonly work: { tree: string; sessions: { id: string; task?: string }[]; runs: number; conversations: number }[];
  readonly set: string;
  constructor(message: string, hint: string, work: UpdateBusyError["work"], set: string, params: Record<string, string>) {
    super(message, { exitCode: EXIT.needsInput, hint, code: "update.busy", params, details: { work } });
    this.name = "UpdateBusyError";
    this.work = work;
    this.set = set;
  }

  override toJSON(): Record<string, unknown> {
    return {
      status: "needs-input",
      code: "update.busy",
      message: this.message,
      hint: this.hint,
      work: this.work,
      needs: [{ key: "update.now", kind: "config", question: "update while this work goes on (it finishes with the version it started with)?", set: this.set }],
    };
  }
}

function busyError(ctx: Context, working: { name: string; busy: Busy }[], again: string): StromError {
  const work = working.map((w) => `"${w.name}": ${busyWords("en", w.busy)}`).join("; ");
  const set = `${again} --yes --now`;
  return new UpdateBusyError(
    `work goes on in a research: ${work}`,
    `the user decides: ${set} (the work under way finishes with the version it started with — a run all its sessions —, what starts after it runs the new one), or wait for it to end (strom status) and update then`,
    working.map((w) => ({ tree: w.name, ...w.busy })),
    set,
    { work: working.map((w) => `„${w.name}“: ${busyWords(ctx.uiLang(), w.busy)}`).join("; "), command: set },
  );
}

/** How long the wait for the sessions' end looks again (ms). */
const BUSY_POLL_MS = 2000;

/**
 * The new version downloaded and checked while work goes on: update now, wait for the sessions open now to end, or
 * back (nothing changes). Whether to put it in place.
 */
async function busyChoice(ctx: Context, version: string): Promise<boolean> {
  const lang = ctx.uiLang();
  const t = (key: UIKey, values: Record<string, string | number> = {}) => ui(lang, key, values);
  const working = workUnderWay(ctx);
  if (!working.length) return true; // it ended meanwhile
  const question = lines(...working.map((w) => t("ui.update.busy.tree", { name: w.name, work: busyWords(lang, w.busy) })), t("ui.update.busy.ready", { version }));
  const pick = await ctx.choose(question, [{ label: t("ui.update.busy.now") }, { label: t("ui.update.busy.wait") }], 0, { back: t("ui.update.busy.back") });
  if (pick === undefined) return false;
  if (pick === 0) return true;
  // the sessions open now (in each research), till each is closed; Ctrl-C: nothing installed
  const waited = new Map(working.map((w) => [w.root, new Set(w.busy.sessions.map((s) => s.id))]));
  const names = working.flatMap((w) => w.busy.sessions.map((s) => s.id));
  ctx.io.stdout(`${t("ui.update.busy.waiting", { sessions: names.join(", ") || "—" })}
`);
  let stop = false;
  const onSignal = () => {
    stop = true;
  };
  process.on("SIGINT", onSignal);
  try {
    for (;;) {
      const left = [...waited].some(([root, ids]) => {
        try {
          return busyIn(Tree.open(root, ctx.env)).sessions.some((s) => ids.has(s.id));
        } catch {
          return false;
        }
      });
      if (!left) break;
      await new Promise((r) => setTimeout(r, BUSY_POLL_MS));
      if (stop) return false;
    }
  } finally {
    process.off("SIGINT", onSignal);
  }
  ctx.io.stdout(`${t("ui.update.busy.waited")}
`);
  return true;
}

/**
 * strom update replaces app/ and node/ of the installer's folder (app.old/ goes): a research, its backups, the settings
 * inside them would go with it (found 2026-10-07: a home set inside app/ went with the update, and the backup made
 * just before it). Then nothing is asked, backed up or installed — said why and how to move the research.
 */
function refuseResearchInProgram(ctx: Context, root: string): void {
  const at = replacedHolding(root, ctx.researchFolders())[0];
  if (!at) return;
  const { folder: hit, entry } = at;
  throw new StromError(`${ctx.display(hit)} lies inside ${ctx.display(entry)}, which strom update replaces — the research would go with it; nothing was installed`, {
    hint: "move the research out of strom's program folder first: the user runs strom setup in their own terminal (its folder question moves the research along), then strom update again",
    code: "update.in-program",
    params: { folder: ctx.display(hit), entry: ctx.display(entry) },
    details: { folder: hit, entry },
  });
}

function refusePackaged(ctx: Context, root: string): void {
  if (!writesPrivately(ctx.env, root)) return;
  throw new StromError(`this strom was started by an app packaged for Windows (MSIX): what it installed into ${ctx.display(root)} only that app would see, the terminal would stay at ${VERSION}; nothing was installed`, {
    hint: "the user runs strom update in their own terminal (PowerShell); the app takes the new version from there",
    code: "update.packaged",
    params: { folder: ctx.display(root), current: VERSION },
  });
}

/**
 * Before strom update installs another channel or an older version: the backup the next run of that version would
 * otherwise make (the same change: from what ran here last, its channel, to the version and channel installed). Made
 * by this strom, before anything is installed; throws when it cannot (nothing installed). None needed: undefined.
 */
function backupForUpdate(ctx: Context, newest: string, target: Channel): BackupRecord | undefined {
  const current = updateChannel(ctx.env);
  if (target === current && !isNewer(VERSION, newest)) return undefined;
  // the channel that ran here last kept (a config from before channels: stable, a strom before them was a release;
  // none recorded at all: this strom's), so the next run knows the change
  ctx.settings.config.lastChannel ??= lastChannelOf(ctx.settings.config) ?? current;
  const made = backupBefore(ctx, { from: ctx.settings.config.lastVersion ?? VERSION, to: newest, fromChannel: ctx.settings.config.lastChannel, toChannel: target }, { update: { channel: target } });
  ctx.settings.save();
  return made;
}

function display(ctx: Context, def: SettingDef, value: string | number | undefined): string {
  if (value === undefined) return "(unset)";
  // a pace's auto with what it means, as it is written (found on Windows: "auto" alone said nothing, win139 P2)
  const means = value === "auto" ? autoPace(def.key) : undefined;
  if (means) return `auto (${means})`;
  return def.kind === "path" ? ctx.display(String(value)) : String(value);
}

/** What a pace's "auto" means, written as the setting takes it: browser.pace "5 120 20 180", archive.pace "10 120". */
function autoPace(key: string): string | undefined {
  const p = key === "browser.pace" ? BROWSER_PACE : key === "archive.pace" ? HUMAN_PACE : undefined;
  if (!p) return undefined;
  return [p.minIntervalMs / 1000, p.perHour, ...(p.burst !== undefined ? [p.burst, (p.burstPauseMs ?? 0) / 1000] : [])].join(" ");
}

/**
 * The research here, when a newer strom wrote it (never opened: tree.newer), else none. Its own settings are not read
 * then: the settings of this computer go on — config get, doctor (found on Windows: config get home said nothing).
 */
function lockedTree(ctx: Context): StromError | undefined {
  if (!ctx.hasTree()) return undefined;
  try {
    ctx.tree();
    return undefined;
  } catch (e) {
    if (e instanceof StromError && (e.details as { locked?: boolean } | undefined)?.locked) return e;
    throw e;
  }
}

/** The settings of the research here (strom.json), none where there is none or a newer strom wrote it. */
function treeSettings(ctx: Context): TreeConfig | undefined {
  return ctx.hasTree() && !lockedTree(ctx) ? ctx.tree().config : undefined;
}

/** "tuned (2026-10-14: B0003: unsure readings 41 % …)" — where a value strom set by itself comes from. */
const tunedSource = (t: Pick<Tuned, "at" | "why">) => `tuned (${t.at.slice(0, 10)}: ${t.why})`;

/** The research here, when strom runs in one (its aliases name the model its agent runs on). */
const rootHere = (ctx: Context): string | undefined => (ctx.hasTree() ? ctx.tree().root : undefined);

/** The agent and model key of the research here (as the views and the tuning go by it: core/modelkey.ts). */
function readingKey(ctx: Context, tree: TreeConfig | undefined): string {
  const agent = ctx.settings.agent(tree).value;
  return researchKey(ctx.settings, agent, tree, tree ? rootHere(ctx) : undefined);
}

/** What gedcom.living says while nobody set it: a file going out initials, output/ full (core/config.ts gedcomLiving). */
export const GEDCOM_LIVING_UNSET = "initials (a file going out) · full (output/)";

/** The defaults of the settings read with one where nobody set them (the others have none: the agent's own, noticed, …). */
const FALLBACKS: Record<string, (s: Context["settings"], tree: TreeConfig | undefined) => string | number> = {
  terminal: () => "system",
  "agent.claudeConfigDir": (s) => claudeConfigDir(s.env, s.config),
  "queue.strategy": (s, tree) => s.strategy(tree),
  "queue.offLine": (s, tree) => s.offLine(tree),
  "queue.offLineShare": (s, tree) => String(s.offLineShare(tree)),
  "queue.suggestLines": (s, tree) => (s.suggestLines(tree).on ? "yes" : "no"),
  "queue.suggestTasks": (s, tree) => String(s.suggestLines(tree).tasks),
  "queue.sameBook": (s, tree) => (s.sameBook(tree) ? "yes" : "no"),
  "books.minTasks": (s, tree) => String(s.booksMinTasks(tree)),
  "search.ageMargin": (s, tree) => String(s.ageMargin(tree)),
  "queue.suggestPersons": (s, tree) => String(s.suggestLines(tree).persons),
  "queue.suggestAgainDays": (s, tree) => String(s.suggestLines(tree).againDays),
  "gedcom.for": () => "both",
  // unset, a file going out has the living as initials (spec 166 K1.7) and the files of output/ all their details: said
  // both, never "full" alone (a reader of the value alone would think --out gives everything)
  "gedcom.living": () => GEDCOM_LIVING_UNSET,
  stories: () => "yes",
  "stories.sources": () => "yes",
  "stories.history": () => "yes",
  "houses.look": () => "on",
  "houses.privatePictures": () => "off",
  "sync.edits": () => "conflict",
  "sync.review": () => "off",
  "read.sourceTask": () => "ask",
  "run.confirm": () => "ask",
  "run.gate.anyway": () => "ask",
  "sort.confirm": () => "ask",
  "hypotheses.decide": () => "agent",
  "handover.decide.own": () => "human",
  "handover.decide.other": () => "human",
  "excerpts.quality": (s, tree) => s.excerpts(tree).quality,
  "excerpts.for": (s, tree) => s.excerpts(tree).for,
  "excerpts.mb": (s, tree) => s.excerpts(tree).mb,
  "agent.browser": () => "archives",
  "agent.remote": () => "off",
  mode: () => "research",
  updates: () => "check",
  "archive.pace": () => "auto",
  "archive.way": () => "auto",
  "browser.pace": () => "auto",
  "browser.again": () => DEFAULT_SAVE_AGAIN,
  "read.app": () => "auto",
  "live.idleMinutes": () => DEFAULT_LIVE_IDLE_MINUTES,
  "task.hold": (s) => s.holdMinutes("task.hold"),
  "archive.hold": (s) => s.holdMinutes("archive.hold"),
  "archive.wait": (s) => s.holdMinutes("archive.wait"),
};

/** Effective value of a setting, with the default filled in (views.size of one book: `recordset`). */
function effective(ctx: Context, def: SettingDef, recordset?: string): { value: string | number | undefined; source: string; invalid?: true } {
  const s = ctx.settings;
  // the address of the Strom app: read as everything reads it (appUrlSetting) — never failing; one that is no address of
  // the app is shown as found, marked invalid (B1-e)
  if (def.key === "strom.app.url") {
    const said = appUrlSetting(s);
    if (said.invalid) return { value: said.invalid.value, source: said.invalid.source, invalid: true };
    const r = s.resolve(def.key);
    return r ?? { value: said.url, source: "default" };
  }
  const tree = treeSettings(ctx);
  const handed = decideSource(def.key);
  if (handed) return decidesOf(s.config, handed, tree ? rootHere(ctx) : undefined);
  if (def.key === "home") return s.home() ?? { value: undefined, source: "unset" };
  if (def.key === "shared") return s.shared() ?? { value: undefined, source: "unset" };
  if (def.key === "trees") return s.trees() ?? { value: undefined, source: "unset" };
  if (def.key === "lang") return s.lang(tree);
  if (def.key === "agent") return s.agent(tree);
  // measured per agent and model (strom media calibrate): the sizes the research's views take now, and from where
  if (def.key === "views.size") {
    const v = viewSizesFor(s, s.agent(tree).value, tree, undefined, tree ? rootHere(ctx) : undefined);
    // one book: bigger where strom tuned it (a book read worse than the others), before a calibration and the defaults
    if (recordset && tree && ctx.hasTree()) {
      const state = treeTuning(ctx.tree(), s);
      const b = bookViewSizes(v, state, recordset);
      const why = bookTuned(state, v.key, recordset);
      if (b.tuned && why.at) return { value: `${sizesText(b)}${b.halves ? " · a double page in halves" : ""}`, source: tunedSource({ at: why.at, why: why.why ?? "" }) };
    }
    return { value: sizesText(v), source: v.calibrated ? `calibrated (${v.calibrated.at})` : "default" };
  }
  // what strom set by itself for the reading of the research's agent and model (core/tune.ts)
  if (def.key === "reading.batch" || def.key === "reading.views") {
    const key = readingKey(ctx, tree);
    const root = tree ? rootHere(ctx) : undefined;
    const r = readingOf(s.config, key, { on: s.tuneAuto(), root });
    const kt: KeyTuning | undefined = s.tuneAuto() ? keyTuningOf(s.config, key, loadAliases(root)) : undefined;
    if (def.key === "reading.batch") {
      const t = kt?.batch ?? kt?.viewsPerCall;
      return { value: `${r.batch} scans a batch · ${r.viewsPerCall} views a call · ${r.readerBatch} views a reader of strom read`, source: t ? tunedSource(t) : "default" };
    }
    return { value: `${r.viewsStop} views before a reader stops`, source: kt?.viewsStop ? tunedSource(kt.viewsStop) : "default" };
  }
  const r = s.resolve(def.key, tree);
  if (r) return r;
  if (def.kind === "model") {
    const v = PROFILES[s.agent(tree).value]?.models[def.key.slice(6) as Tier];
    return { value: v ?? "(the agent's own)", source: "default" };
  }
  if (def.key === "brief.budget") return { value: DEFAULT_BUDGET, source: "default" };
  if (def.key === "run.minutes") return { value: DEFAULT_RUN_MINUTES, source: "default" };
  if (def.key === "sync.importAsk") return { value: IMPORT_ASK, source: "default" };
  if (def.key === "web.perHost") return { value: WEB_PER_HOST, source: "default" };
  if (def.key === "read.parallel") return { value: DEFAULT_READ_PARALLEL, source: "default" };
  if (def.key === "run.parallel") return { value: DEFAULT_RUN_PARALLEL, source: "default" };
  if (def.key === "connectors.consent") return { value: "off", source: "default" };
  if (def.key === "agent.addons") return { value: "off", source: "default" };
  if (def.key === "experiments.history") return { value: "off", source: "default" };
  if (def.key === "census") return { value: "off", source: "default" };
  if (def.key === "houses") return { value: "off", source: "default" };
  if (def.key === "intake.auto") return { value: "off", source: "default" };
  if (def.key === "regions.auto") return { value: "off", source: "default" };
  if (def.key === "read.together") return { value: "off", source: "default" };
  if (def.key === "experiments.historyPace") return { value: ctx.settings.historyPace(tree), source: "default" };
  if (def.key === "experiments.historyMode") return { value: ctx.settings.historyMode(tree), source: "default" };
  if (def.key === "experiments.historyPlaces") return { value: "off", source: "default" };
  if (def.key === "history.kinds") return { value: "all", source: "default" };
  // unset: as experiments.history at the same layer (an older strom's one switch kept both)
  if (def.key === "experiments.placeHistory") return { value: ctx.settings.historyPlace(tree) ? "on" : "off", source: "default" };
  if (def.key === "tune.transcripts") return { value: "on", source: "default" };
  if (def.key === "devices.mode") return { value: "on", source: "default" };
  if (def.key === "tune.auto") return { value: "on", source: "default" };
  if (def.key === "browser.downloads") return { value: downloadsDir(ctx.env), source: "detected" };
  if (def.key === "agent.permissions") return { value: ctx.settings.agentPermissions(), source: ctx.settings.config.agentPermissions ? "config" : "default" };
  // what holds while nobody set it (as each is read: core/config.ts) — config unset says it, never "(unset) (unset)"
  const fallback = FALLBACKS[def.key]?.(s, tree);
  if (fallback !== undefined) return { value: fallback, source: "default" };
  return { value: undefined, source: "unset" };
}

/**
 * Change a setting of one tree (strom.json): a logged operation, committed
 * together with the agent files that depend on it.
 */
/**
 * A setting as it is and as this write leaves it, in the reach of the layer written (what a consent compares; a
 * variable or a flag of this one command aside): the user's layer reaches every tree without its own value — not only
 * this one, whose own value would hide a raise of the others —, the tree's layer this tree, with the user's below it
 * (its own value removed: the user's holds again). Undefined: the default.
 */
function layerChange(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user", agent = ""): { now: string | number | undefined; next: string | number | undefined } {
  const user = readStored(ctx.settings.config, key, agent);
  if (scope === "user") return { now: user, next: value };
  return { now: readStored(treeSettings(ctx), key, agent) ?? user, next: value ?? user };
}

/**
 * The agent let decide in this research from the Strom app on this computer (spec 201 K3.12): the bridge writes it in
 * the app's environment once the app said what it means and the person agreed (live.ts lowersFrom) — never an agent, a
 * device of the home network, nor for every research at once.
 */
const decidedInApp = (ctx: Context, value: string | number | undefined, forTree: boolean): boolean =>
  forTree && value === "agent" && ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env) && ctx.env.STROM_VIA_DEVICE === undefined;

/** What only the user decides: their edits in the Strom app winning over records, sends written unasked, the agent deciding the hypotheses. */
function syncDecisions(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key === "hypotheses.decide") {
    // undefined is the default (the agent): storing agent where the person is set, or removing the person, lets the agent
    // decide — the person's yes alone; agent stored where nothing is set changes nothing of who decides now, still the person's
    const { now, next } = layerChange(ctx, key, value, scope);
    if (next !== now && (next ?? "agent") === "agent" && now !== "agent" && !decidedInApp(ctx, value, scope === "tree"))
      ctx.requireHuman(
        "Let the agent decide the hypotheses (the uncertain links between people) itself, once a cited record points to one variant — and the tasks to look at again after a change of the tree?",
        next === undefined ? `strom config unset hypotheses.decide${scope === "tree" ? " --for-tree" : ""}` : `strom config set hypotheses.decide agent${scope === "tree" ? " --for-tree" : ""}`,
        "hypotheses.decide",
        ui(ctx.uiLang(), "ui.consent.hypotheses.agent"),
      );
    return;
  }
  if (key !== "sync.edits" && key !== "sync.review") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (key === "sync.edits" && next === "user" && now !== "user")
    ctx.requireHuman("Let your edits in the Strom app win over what a record says also where the research changed it since or it is not certain what you saw (the record's fact withdrawn with the reason)?", "strom config set sync.edits user", "sync.edits", ui(ctx.uiLang(), "ui.consent.edits.user"));
  if (key === "sync.review" && next !== "on" && now === "on")
    ctx.requireHuman("Write what the Strom app sends at once, without your word for each send?", "strom config set sync.review off", "sync.review", ui(ctx.uiLang(), "ui.consent.review.off"));
}

/**
 * The agent working alone with the user's own add-ons (agent.addons on): an unwatched session then has the person's
 * MCP servers (mail, documents), plugins and skills at hand — the user's decision alone; turning them off is anyone's.
 */
function addonsDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "agent.addons") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next === "on" && now !== "on")
    ctx.requireHuman("Let the agent working alone load your own add-ons (skills, plugins, MCP servers), as in a conversation?", "strom config set agent.addons on", "agent.addons", ui(ctx.uiLang(), "ui.consent.addons"));
}

/**
 * The gateway of other devices (devices.mode: the phone's server gives the Strom app to the devices of the home network,
 * on by default): turned off by anyone; on again — set on, or unset back to the default — only where it was off, by
 * the person alone in their own terminal. Anywhere else — an agent, a command with nobody at a terminal — refused
 * without a window (no dialog says it is there), nothing written. Where it is not off, on changes nothing: anyone's.
 */
function devicesDecision(ctx: Context, key: string, value: string | number | undefined): void {
  if (key !== "devices.mode" || value === "off") return;
  if (readStored(ctx.settings.config, key, "") !== "off") return;
  if (ctx.interactive && !isAgent(ctx.env)) return;
  throw new NeedsConsentError([
    {
      key,
      kind: "consent",
      question: `${key} on again is the person's own choice, typed in their own terminal — never an agent's (an agent cannot answer this)`,
      set: `strom config set ${key} on`,
    },
  ]);
}

/**
 * The history of the regions (experiments.history) and of the places (experiments.placeHistory): turned on by the
 * person alone — a search spends the agent's time and the plan — for every research on this computer (the user's
 * config) or for one (its strom.json, which wins both ways, K8.1); off is anyone's. Compared as each switch holds before
 * and after the write in the reach of the layer written: experiments.history moves the places too where their own
 * switch is unset in that layer (K8.7) — what turns the regions alone writes the places' first (the link, the bridge,
 * the menu).
 */
function experimentsDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key === "experiments.historyPace") return paceDecision(ctx, value, scope);
  if (key === "experiments.historyPlaces") return placesDecision(ctx, value, scope);
  if (key === "experiments.historyMode") return modeDecision(ctx, value, scope);
  if (key === "history.kinds") return kindsDecision(ctx, value, scope);
  if (key !== "experiments.history" && key !== "experiments.placeHistory") return;
  const user = ctx.settings.config;
  const tree = scope === "tree" ? treeSettings(ctx) : undefined;
  const now = historySwitches(user, tree);
  const changed = { ...((scope === "tree" ? tree : user) ?? {}) } as UserConfig & TreeConfig;
  writeStored(changed, key, "", value);
  const next = scope === "tree" ? historySwitches(user, changed) : historySwitches(changed, undefined);
  const forTree = scope === "tree" ? " --for-tree" : "";
  if (key === "experiments.history" && next.regions && !now.regions)
    ctx.requireHuman(
      scope === "tree" ? "Look for the events of history of the regions at the places of this research (now and then between the sessions of the family research)?" : "Look for the events of history at the places of every research on this computer (now and then between the sessions of the family research)?",
      `strom config set experiments.history on${forTree}`,
      "experiments.history",
      ui(ctx.uiLang(), scope === "tree" ? "ui.consent.history.tree" : "ui.consent.history"),
    );
  if (key === "experiments.placeHistory" && next.places && !now.places)
    ctx.requireHuman(
      scope === "tree" ? "Look for the history of a place of this research and its surroundings when it is asked for?" : "Look for the history of a place and its surroundings when it is asked for, in every research on this computer?",
      `strom config set experiments.placeHistory on${forTree}`,
      "experiments.placeHistory",
      ui(ctx.uiLang(), scope === "tree" ? "ui.consent.placeHistory.tree" : "ui.consent.placeHistory"),
    );
}

/**
 * The history of the places by itself (experiments.historyPlaces): turned on by the person alone, in the user's config —
 * each place a session of the agent; a tree's strom.json may only turn it off; off is anyone's.
 */
function placesDecision(ctx: Context, value: string | number | undefined, scope: "tree" | "user"): void {
  const { now, next } = layerChange(ctx, "experiments.historyPlaces", value, scope);
  if (next !== "on" || now === "on") return;
  // the Strom app's switch (spec 171 O1): the bridge writes this tree's in the app's environment — the person's there
  if (scope === "tree" && ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree"
      ? "Look for the history of each place of this research with coordinates and its surroundings by itself (one session of the agent a place)?"
      : "Look for the history of each place with coordinates and its surroundings by itself (one session of the agent a place)?",
    `strom config set experiments.historyPlaces on${forTree}`,
    "experiments.historyPlaces",
    ui(ctx.uiLang(), "ui.consent.history.places"),
  );
}

/**
 * What the history looks for by itself (experiments.historyMode, spec 171 O1): planned is anyone's (it only looks for
 * less); auto again — its tasks raised at the pace — the person's alone: their terminal, a window, or the Strom app (the
 * bridge writes in the app's environment: the person's decision there). Compared in the reach of the layer written.
 */
function modeDecision(ctx: Context, value: string | number | undefined, scope: "tree" | "user"): void {
  const { now, next } = layerChange(ctx, "experiments.historyMode", value, scope);
  if ((next ?? "auto") !== "auto" || (now ?? "auto") === "auto") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Let the history of this research look for its regions and places by itself again?" : "Let the history look for its regions and places by itself again, in every research on this computer?",
    `strom config set experiments.historyMode auto${forTree}`,
    "experiments.historyMode",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.history.mode.tree" : "ui.consent.history.mode"),
  );
}

/**
 * The kinds of events the history looks for (history.kinds): a kind added is the person's alone — its search spends
 * sessions, and strom history align would look for it back where the history was searched already —; a kind left out
 * is anyone's. Compared in the reach of the layer written (a tree's own value wins both ways, as the switches).
 */
function kindsDecision(ctx: Context, value: string | number | undefined, scope: "tree" | "user"): void {
  const { now, next } = layerChange(ctx, "history.kinds", value, scope);
  const added = kindsAdded(kindsOf(now), kindsOf(next));
  if (added.length === 0) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    `Look for events of the kinds ${added.join(", ")} in the history${scope === "tree" ? " of this research" : " of every research on this computer"} too?`,
    `strom config set history.kinds ${value ?? "all"}${forTree}`,
    "history.kinds",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.history.kinds.tree" : "ui.consent.history.kinds", { kinds: added.map((k) => ui(ctx.uiLang(), `ui.history.kind.${k}` as UIKey)).join(", ") }),
  );
}

/** Said after history.kinds changes: nothing found is hidden or looked for again by the change itself. */
const KINDS_ALIGN = "What was found already stays as it is: strom history align says what the kinds now set would hide and look for again, and does it on the person's yes.";

/** A pace more often than another (experiments.historyPace: sometimes before rare before idle). */
function oftener(a: HistoryPace, b: HistoryPace): boolean {
  return HISTORY_PACES.indexOf(a) < HISTORY_PACES.indexOf(b);
}

/**
 * How often the experiment of history takes a session (experiments.historyPace): more often is the person's alone — a
 * search spends the agent's time and the plan —, less often anyone's; a tree's strom.json only less often than the user's.
 */
function paceDecision(ctx: Context, value: string | number | undefined, scope: "tree" | "user"): void {
  const user = ctx.settings.historyPace(undefined);
  if (scope === "tree") {
    if (value !== undefined && oftener(value as HistoryPace, user))
      throw new UsageError(`a tree may only make the history less often than the user's own pace (${user})`, {
        hint: `the user, in their terminal: strom config set experiments.historyPace ${value} (every research on this computer)`,
      });
    return;
  }
  const next = (value ?? DEFAULT_HISTORY_PACE) as HistoryPace;
  if (oftener(next, user))
    ctx.requireHuman(
      `Look for the events of history more often (${next})?`,
      `strom config set experiments.historyPace ${next}`,
      "experiments.historyPace",
      ui(ctx.uiLang(), "ui.consent.history.pace", { pace: ui(ctx.uiLang(), `ui.history.pace.${next}` as UIKey) }),
    );
}

/**
 * Turned on by the person in their terminal (strom config set experiments.history on, the link of the Strom app):
 * how often, asked once — while no pace was chosen yet; Enter takes the default. Anywhere else (a window, no
 * terminal) nothing asked: the default, or the pace chosen before.
 */
async function askPace(ctx: Context, key: string, value: string | number | undefined): Promise<HistoryPace | undefined> {
  if (key !== "experiments.history" || value !== "on" || ctx.settings.experimentsHistory(undefined)) return undefined;
  if (!ctx.interactive || isAgent(ctx.env) || readStored(ctx.settings.config, "experiments.historyPace", "") !== undefined) return undefined;
  return choosePace(ctx, DEFAULT_HISTORY_PACE);
}

/** The pace chosen of the three, in the person's language (Enter: `suggested`; no answer: undefined). */
export async function choosePace(ctx: Context, suggested: HistoryPace): Promise<HistoryPace | undefined> {
  const lang = ctx.uiLang();
  const at = await ctx.choose(
    ui(lang, "ui.history.pace.ask"),
    HISTORY_PACES.map((p) => ({ label: `${ui(lang, `ui.history.pace.${p}` as UIKey)}${p === DEFAULT_HISTORY_PACE ? ui(lang, "ui.history.pace.default") : ""}` })),
    HISTORY_PACES.indexOf(suggested),
  );
  if (at === undefined) return undefined;
  ctx.io.stdout(`${ui(lang, "ui.history.pace.later")}\n`);
  return HISTORY_PACES[at];
}

/**
 * History on at one of the paces, or off (the setup's step, the settings): Enter takes `suggested`, the default pace is
 * the one marked — on, sometimes (Milan, 28 Oct 2026: no longer an experiment); `back` adds 0 — nothing changes
 * (undefined, as when a test ran out of answers). `off` says off otherwise ("not now", the question after an update):
 * then no pace is marked — Enter takes what is suggested.
 */
export async function chooseHistory(ctx: Context, question: string, suggested: HistoryPace | "off", opts: { back?: string; off?: string } = {}): Promise<HistoryPace | "off" | undefined> {
  const lang = ctx.uiLang();
  const all = [...HISTORY_PACES, "off" as const];
  const label = (p: HistoryPace | "off") =>
    p === "off" && opts.off ? opts.off : `${ui(lang, `ui.history.pace.${p}` as UIKey)}${p === DEFAULT_HISTORY_PACE && !opts.off ? ui(lang, "ui.history.pace.default") : ""}`;
  const at = await ctx.choose(question, all.map((p) => ({ label: label(p) })), all.indexOf(suggested), opts.back ? { back: opts.back } : {});
  return at === undefined ? undefined : all[at];
}

/**
 * The history of the places never asked about here (an installation set up before strom had it): neither on nor off in the person's own config, no answer kept — asked once at the menu (K1.6).
 */
export function historyOfferDue(ctx: Context): boolean {
  return !ctx.settings.config.historyAsked && readStored(ctx.settings.config, "experiments.history", "") === undefined;
}

/** The person was asked about the history of the places: kept, never asked again at the menu. */
export function markHistoryAsked(ctx: Context): void {
  ctx.settings.config.historyAsked ??= new Date().toISOString();
}

/** What the choice of history suggests now: the pace while it is on, else off. */
export function historySuggested(ctx: Context): HistoryPace | "off" {
  return ctx.settings.experimentsHistory(undefined) ? ctx.settings.historyPace(undefined) : "off";
}

/** The browser in every session (agent.browser always): the user's decision alone, for them or for one tree. */
function browserDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "agent.browser") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next === "always" && now !== "always")
    ctx.requireHuman("Give the agent browser tools (Claude in Chrome) in every research session?", `strom config set agent.browser always${scope === "tree" ? " --for-tree" : ""}`, "agent.browser", ui(ctx.uiLang(), "ui.consent.browser"));
}

/**
 * The reasoning effort of the sessions strom starts (model.effort): a higher level (high, xhigh) uses up the plan's
 * limits sooner — raised by the person alone, as the add-ons are turned on; lowering it is anyone's. Compared in the
 * layer written, before and after: the user's (it reaches every tree without its own value, whatever this tree has),
 * else the tree's over the user's; none: the agent's own setting.
 */
function effortDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "model.effort") return;
  const tree = treeSettings(ctx);
  const agent = ctx.settings.agent(tree).value;
  if (!hasEffort(agent)) return;
  const known = (v: string | number | undefined) => (v !== undefined && EFFORTS[agent]!.includes(String(v)) ? String(v) : undefined);
  const given = value === undefined ? undefined : String(value);
  const change = layerChange(ctx, key, value, scope, agent);
  const now = known(change.now);
  const next = known(change.next);
  const own = ownEffort(ctx.env, agent);
  if (!raisesEffort(next, now, own)) return;
  const name = PROFILES[agent]?.name ?? agent;
  const lang = ctx.uiLang();
  const level = next ?? own ?? ui(lang, "ui.effort.default", { agent: name });
  ctx.requireHuman(
    `Let ${name}'s sessions reason at ${level} (a higher effort uses up the plan's limits sooner)?`,
    given === undefined ? `strom config unset model.effort --agent ${agent}${scope === "tree" ? " --for-tree" : ""}` : `strom config set model.effort ${given} --agent ${agent}${scope === "tree" ? " --for-tree" : ""}`,
    "model.effort",
    ui(lang, "ui.consent.effort", { agent: name, effort: level }),
  );
}

/**
 * The web requests to one server in one session an agent's own web fetch makes before strom refuses or asks
 * (web.perHost): more is more load on that server — raised by the person alone, as model.effort; lowering it is
 * anyone's. Compared in the layer written, before and after: the user's (it reaches every tree without its own value,
 * whatever this tree has), else the tree's over the user's; none: the default.
 */
/**
 * More runs at once in a tree (run.parallel, spec 126): each spends the agent's plan, they add up — raised by the person
 * alone, as web.perHost; lowering it is anyone's.
 */
function runsDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "run.parallel") return;
  const given = value === undefined ? undefined : Math.round(Number(value));
  if (given !== undefined && !Number.isFinite(given)) return; // (checkValue says what is wrong with it)
  const count = (v: string | number | undefined) => (typeof v === "number" && v >= 1 ? Math.round(v) : DEFAULT_RUN_PARALLEL);
  const change = layerChange(ctx, key, given, scope);
  const now = count(change.now);
  const next = count(change.next);
  if (next <= now) return;
  ctx.requireHuman(
    `Let up to ${next} runs of the agent work at once in one family tree (now ${now})? Each spends the agent's plan: they add up`,
    given === undefined ? "strom config unset run.parallel" : `strom config set run.parallel ${given}`,
    "run.parallel",
    ui(ctx.uiLang(), "ui.consent.runParallel", { n: next, now }),
  );
}

function webDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "web.perHost") return;
  const given = value === undefined ? undefined : Math.max(1, Math.round(Number(value)));
  if (given !== undefined && !Number.isFinite(given)) return; // (checkValue says what is wrong with it)
  const count = (v: string | number | undefined) => (typeof v === "number" && v >= 1 ? Math.round(v) : WEB_PER_HOST);
  const change = layerChange(ctx, key, given, scope);
  const now = count(change.now);
  const next = count(change.next);
  if (next <= now) return;
  ctx.requireHuman(
    `Let the agent's own web fetch make up to ${next} requests to one site (its servers and mirrors together) in a session (now ${now})? More of one site is more load on it — a connector is the gentle way`,
    given === undefined ? `strom config unset web.perHost${scope === "tree" ? " --for-tree" : ""}` : `strom config set web.perHost ${given}${scope === "tree" ? " --for-tree" : ""}`,
    "web.perHost",
    ui(ctx.uiLang(), "ui.consent.webPerHost", { n: next, now }),
  );
}

/**
 * Census records as a source (spec 106): turned on by the person alone — in their terminal, the menu, a window of the
 * system the agent can neither see nor click, or the Strom app (the bridge writes in the app's environment: the
 * person's decision there, no window); an agent never turns them on — it proposes them once (strom census propose).
 * Off is anyone's.
 */
function censusDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "census") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  try {
    ctx.requireHuman(
      scope === "tree" ? "Use census records as a source of this research?" : "Use census records as a source of every research on this computer?",
      `strom config set census on${forTree}`,
      "census",
      ui(ctx.uiLang(), scope === "tree" ? "ui.consent.census.tree" : "ui.consent.census"),
    );
  } catch (e) {
    // an agent: never round it — the proposal is its way (once in a research)
    if (!(e instanceof NeedsConsentError) || !isAgent(ctx.env)) throw e;
    const tree = scope === "tree" || ctx.locateTree() ? safeTree(ctx) : undefined;
    const had = tree ? censusProposal(tree) : undefined;
    throw new NeedsConsentError(
      e.needs,
      undefined,
      had
        ? `census records are the person's switch; proposed already (${had.id}, ${had.state}) — never again, go on without them`
        : `census records are the person's switch, never yours: propose them once instead — strom census propose --why "<what a census could show, in the research language>" [--person P…]`,
    );
  }
}

/**
 * The history of the tree's houses by itself (spec 030 part 2): turned on by the person alone — in their terminal, the
 * menu, a window of the system the agent can neither see nor click, or the Strom app (the bridge writes in the app's
 * environment: the person's decision there, no window); an agent never turns it on (it spends the plan). Off is
 * anyone's.
 */
function housesDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "houses") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Look for the history of the tree's houses by itself in this research?" : "Look for the history of the tree's houses by itself in every research on this computer?",
    `strom config set houses on${forTree}`,
    "houses",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.houses.tree" : "ui.consent.houses"),
  );
}

/**
 * The batches from the Strom app sorted by the agent by themselves (spec 130): turned on by the person alone — in their
 * terminal, the menu, a window of the system the agent can neither see nor click, or the Strom app (the bridge writes in
 * the app's environment: the person's decision there, no window); an agent never turns it on (it spends the plan and
 * changes the tree unasked). Off is anyone's.
 */
function intakeDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "intake.auto") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Let the agent go through the files sent to this research by itself (the Strom app's batches and files, a phone, material added)?" : "Let the agent go through the files sent to the research by itself (the Strom app's batches and files, a phone, material added), in every research on this computer?",
    `strom config set intake.auto on${forTree}`,
    "intake.auto",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.intake.tree" : "ui.consent.intake"),
  );
}

/**
 * Pictures of a house for private use (spec 145 T15, houses.privatePictures on): turned on by the person alone — their
 * terminal, the menu, a window of the system the agent can neither see nor click, or the Strom app (the bridge writes in
 * the app's environment: the person's decision there, no window); an agent never turns it on (what it takes in would go
 * beyond a free licence). Off is anyone's.
 */
function privatePicturesDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "houses.privatePictures") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Take in pictures of a house without a free licence too in this research, for private use?" : "Take in pictures of a house without a free licence too, for private use, in every research on this computer?",
    `strom config set houses.privatePictures on${forTree}`,
    "houses.privatePictures",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.pictures.tree" : "ui.consent.pictures"),
  );
}

/**
 * Frames on photos proposed by the agent by itself when a file is sorted as a photo (spec 188, regions.auto on): turned
 * on by the person alone — their terminal, the menu, a window of the system the agent can neither see nor click, or the
 * Strom app (the bridge writes in the app's environment: the person's decision there, no window); an agent never turns
 * it on (it spends the plan unasked). Off is anyone's.
 */
function regionsDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "regions.auto") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Let the agent propose frames of the people and houses on photos sorted in this research?" : "Let the agent propose frames of the people and houses on photos sorted, in every research on this computer?",
    `strom config set regions.auto on${forTree}`,
    "regions.auto",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.regions.tree" : "ui.consent.regions"),
  );
}

/**
 * More questions in one reading (spec 212 P2, read.together on): each reading then costs more, so it is turned on by the
 * person alone — as the frames on photos above. Off is anyone's.
 */
function togetherDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): void {
  if (key !== "read.together") return;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "on" || now === "on") return;
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env) && ctx.env.STROM_VIA_DEVICE === undefined) return;
  const forTree = scope === "tree" ? " --for-tree" : "";
  ctx.requireHuman(
    scope === "tree" ? "Ask the questions of more tasks in one reading of a book in this research?" : "Ask the questions of more tasks in one reading of a book, in every research on this computer?",
    `strom config set read.together on${forTree}`,
    "read.together",
    ui(ctx.uiLang(), scope === "tree" ? "ui.consent.together.tree" : "ui.consent.together", { url: docUrl(docLangOf(ctx.uiLang()).lang, TOGETHER_DOC) }),
  );
}

/**
 * A sort of the material without the question about its paid readings (sort.confirm no, spec 102 U8): a standing yes
 * to what the readers spend — turned on by the person alone, their yes in a terminal too (a window where an agent asks),
 * or their switch in the Strom app on this computer (the bridge; never a device of the home network nor an agent: 403
 * sort.raise); back to ask is anyone's. false: the person said no — nothing changed.
 */
async function sortDecision(ctx: Context, key: string, value: string | number | undefined, scope: "tree" | "user"): Promise<boolean> {
  if (key !== "sort.confirm") return true;
  const { now, next } = layerChange(ctx, key, value, scope);
  if (next !== "no" || now === "no") return true;
  // the Strom app on this computer (spec 123 P2): the bridge writes it in the app's environment — the person's switch
  // there, confirmed in the app's own dialog; never a device of the home network nor an agent (the bridge refuses them)
  if (ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)) return true;
  const forTree = scope === "tree" ? " --for-tree" : "";
  return !!(await ctx.requireHumanYes(
    scope === "tree"
      ? "Sort files of this research's material by its readers at once when asked, without the question about the paid readings?"
      : "Sort files of the material by the readers of the research at once when asked, without the question about the paid readings, in every research on this computer?",
    value === undefined ? `strom config unset sort.confirm${forTree}` : `strom config set sort.confirm no${forTree}`,
    "sort.confirm",
    ui(ctx.uiLang(), "ui.consent.sort.confirm"),
  ));
}

/**
 * Who decides the results of tasks handed over (core/handoverdecide.ts), of this computer or of one research on it: the
 * agent only on the person's own yes in their terminal or, for one research, in the Strom app on this computer
 * (decidedInApp) — no window and no link stands for it —, the person again by anybody. Undefined: another setting.
 * false: the person said no — nothing changed.
 */
async function decideSetting(ctx: Context, key: string, value: string | undefined, forTree: boolean): Promise<boolean | undefined> {
  const source = decideSource(key);
  if (!source) return undefined;
  const root = forTree ? ctx.tree().root : undefined;
  const next = value as Decides | undefined;
  if (letsAgent(ctx.settings.config, source, next, root) && !decidedInApp(ctx, next, forTree)) {
    const set = `strom config ${next === undefined ? "unset" : "set"} ${key}${next === undefined ? "" : ` ${next}`}${forTree ? " --for-tree" : ""}`;
    const question = `Let the agent decide the results of tasks handed over ${source === "own" ? "to another computer of the user" : "to somebody else"}${forTree ? " in this research" : ", in every research on this computer"} — strom writes what it is sure of, the rest waits for the user?`;
    if (!(await ctx.requireHumanYes(question, set, key, ui(ctx.uiLang(), source === "own" ? "ui.consent.handover.own" : "ui.consent.handover.other"), { window: false }))) return false;
  }
  keepDecide(ctx.settings, source, next, root);
  return true;
}

/** The tree here, or undefined where none opens. */
function safeTree(ctx: Context): Tree | undefined {
  try {
    return ctx.tree();
  } catch {
    return undefined;
  }
}

/** Census records on in this tree: the agent's proposal to turn them on, still open or waiting, is done (spec 106). */
function closeCensusProposal(tree: Tree): string[] {
  const p = censusProposal(tree);
  if (!p || !["open", "waiting", "parked"].includes(p.state)) return [];
  update<Task>(tree, p.id, "task", (x) => ({ ...x, state: "done", result: phrase(tree.lang, "census.propose.done") }), { op: "task.done", summary: `${p.id} done: census records turned on` });
  return [path.relative(tree.root, tree.recordPath("task", p.id)).split(path.sep).join("/"), ...tree.opsFilesTouched()];
}

export function setTreeSetting(ctx: Context, key: string, value: string | number | undefined): Tree {
  syncDecisions(ctx, key, value, "tree");
  censusDecision(ctx, key, value, "tree");
  housesDecision(ctx, key, value, "tree");
  intakeDecision(ctx, key, value, "tree");
  privatePicturesDecision(ctx, key, value, "tree");
  regionsDecision(ctx, key, value, "tree");
  togetherDecision(ctx, key, value, "tree");
  addonsDecision(ctx, key, value, "tree");
  experimentsDecision(ctx, key, value, "tree");
  browserDecision(ctx, key, value, "tree");
  effortDecision(ctx, key, value, "tree");
  webDecision(ctx, key, value, "tree");
  runsDecision(ctx, key, value, "tree");
  const def = settingDef(key);
  if (!def.tree) throw new UsageError(`${key} is a setting of this computer, not of a tree`, { hint: `strom config set ${key} <value>` });
  const tree = ctx.tree();
  assertIntact(tree);
  const agent = ctx.settings.agent(tree.config).value;
  tree.updateConfig((c) => writeStored(c, key, agent, value), {
    op: "config.set",
    summary: value === undefined ? `tree setting ${key} removed` : `tree setting ${key} = ${value}`,
  });
  const files = syncAgentFiles(tree);
  // census records on here: the proposal to turn them on is done, in the same commit
  const closed = key === "census" && ctx.settings.census(tree.config) ? closeCensusProposal(tree) : [];
  // the houses on here: the first of their tasks raised now, in the same commit (the queue shows them at once)
  const raised = key === "houses" && ctx.settings.houses(tree.config) && raiseHouseTasks(tree, ctx.settings).length ? tree.touchedFiles() : [];
  tree.withTreeLock(() => tree.commit(`Setting ${key}${value === undefined ? " removed" : `: ${value}`}`, [...new Set(["strom.json", ...tree.opsFilesTouched(), ...files, ...closed, ...raised])]));
  tree.settle();
  return tree;
}

/** The person said no in their terminal: nothing changed, said in their language (exit 1, as a refusal). */
function kept(ctx: Context, def: SettingDef) {
  const r = effective(ctx, def);
  const value = r.value === undefined ? "—" : display(ctx, def, r.value);
  return { text: ui(ctx.uiLang(), "ui.consent.kept", { key: def.key, value }), data: { key: def.key, value: r.value ?? null, changed: false }, exitCode: 1 };
}

/** Does this value let the agent do more than now? */
function raises(now: AgentPermissions, value: string | number | undefined): boolean {
  const next = (value ?? "auto") as AgentPermissions;
  return PERMISSION_LEVELS.indexOf(next) > PERMISSION_LEVELS.indexOf(now);
}

/** Change a user setting (the config file on this computer). */
/**
 * Where the research lives (home, trees, shared) changes only with the research moving along — which the person does in
 * the wizard (strom setup in a terminal, the menu's settings). A folder set to another place with the research left in
 * the old one would lose the trees from the list and the plugins and images from sight.
 */
function guardResearchFolder(ctx: Context, key: string, next: string | undefined): void {
  if (key !== "home" && key !== "trees" && key !== "shared") return;
  // the folder as it is set (strom setup --home names the new one by a flag, which the settings would give back)
  const flagged = Boolean(ctx.settings.flags.home || ctx.settings.flags.trees || ctx.settings.flags.shared);
  const now = flagged ? storedFolder(ctx, key) : (key === "home" ? ctx.settings.home() : key === "trees" ? ctx.settings.trees() : ctx.settings.shared())?.value;
  // unset: back to the default under home (none for home itself)
  const home = flagged ? storedFolder(ctx, "home") : ctx.settings.home()?.value;
  const target = next !== undefined ? ctx.resolvePath(next) : key === "shared" && home ? path.join(home, "shared") : key === "trees" ? home : undefined;
  if (!now || (target && path.resolve(target) === path.resolve(now))) return;
  if (!planMove(now, target ?? now, []).content) return;
  // the home of a research already: taken as it is, on the person's word — the way to it said
  if (key === "home" && target && researchHome(target)) throw new NeedsInputError([useNeed(ctx, now, target)]);
  throw new UsageError(`the research is in ${ctx.display(now)} — changing ${key} would leave it behind`, {
    hint: "the user moves it: strom setup in their terminal (or the menu: Settings → the setup), which moves the trees and the shared folder along",
  });
}

/** What the person is asked before a folder that is the home of a research already becomes the home (strom setup --use-existing). */
function useNeed(ctx: Context, from: string, to: string): Need {
  const trees = researchHome(to)?.trees.map((t) => t.name) ?? [];
  return {
    key: "home",
    kind: "config",
    question: `${ctx.display(to)} is the home of a research already (family trees: ${trees.length ? trees.join(", ") : "none, its shared folder"}) — the user decides whether to use it as it is: nothing moved, ${ctx.display(from)} left as it was, its trees out of the list`,
    default: ctx.display(from),
    scopes: ["user"],
    set: `strom setup --home "${ctx.display(to)}" --use-existing`,
  };
}

/**
 * strom setup --home <a folder that is the home of a research already> with the research in the folder set before:
 * the plan of taking it as it is (planUseExisting) — without --use-existing the person is asked (needs-input with the
 * command), an agent's --use-existing asks the person themselves (a window, else needs-consent). Undefined where the
 * folder is no research's (moved into, refused when it holds something: guardResearchFolder) or nothing is left behind.
 */
function existingHome(ctx: Context, next: string, use: boolean): UsePlan | undefined {
  const from = storedFolder(ctx, "home");
  if (!from) return undefined;
  const to = ctx.resolvePath(next);
  if (sameFolder(to, from) || !planMove(from, to, []).content || !researchHome(to)) return undefined;
  // the trees known as the settings keep them (the flag names the new folder)
  const known = knownTreesIn(storedFolder(ctx, "trees"), ctx.settings.config.extraTrees ?? []);
  const plan = planUseExisting(from, to, known, { settings: configDir(ctx.env) });
  const where = `${ctx.display(to)} (the research in ${ctx.display(from)})`;
  if (plan.problem === "busy")
    throw new UsageError(`somebody works in ${plan.busy.join(", ")} of ${ctx.display(from)} now (an agent, a run, or the Strom app following it live) — ${where} can be taken once that has finished`, { hint: "strom setup again then", code: "home.busy" });
  if (plan.problem === "inside") throw new UsageError(`${ctx.display(to)} is inside ${ctx.display(from)} (or the other way round)`, { hint: "a folder beside it", code: "home.inside" });
  if (plan.problem) ctx.refuseProgramFolder("home", to);
  const need = useNeed(ctx, from, to);
  if (!use) throw new NeedsInputError([need]);
  // the person's decision: an agent asks them, nobody else can (a window; no window: needs-consent)
  if (isAgent(ctx.env)) ctx.requireHuman(need.question, need.set, "home", ui(ctx.uiLang(), "ui.home.existing.ask", { from: ctx.display(from), to: ctx.display(to) }));
  return plan;
}

/** What taking the home of a research as it is did, in the person's language: the folder used, the old one as it was, its trees left there. */
function usedSaid(ctx: Context, lang: string, plan: UsePlan): string[] {
  const where = { from: ctx.display(plan.from), to: ctx.display(plan.to) };
  return [ui(lang, "ui.home.used", where), ...(plan.left.length ? [ui(lang, "ui.home.left", { ...where, trees: plan.left.map((t) => t.name).join(", ") })] : [])];
}

/** The folder of the research as the settings of this computer keep it (a flag of this command aside). */
function storedFolder(ctx: Context, key: "home" | "trees" | "shared"): string | undefined {
  const cfg = ctx.settings.config;
  const p = key === "home" ? cfg.home : key === "trees" ? (cfg.trees ?? cfg.home) : (cfg.shared ?? (cfg.home ? path.join(cfg.home, "shared") : undefined));
  return p ? ctx.resolvePath(p) : undefined;
}

/**
 * A folder of the research set anew (strom setup, config set) never inside strom's program folder: an update replaces
 * what is there, an uninstall takes it away. The one the settings name already goes on (an isolated installation set
 * up before kept its research in its program's folder; doctor says to move it).
 */
export function refuseInProgram(ctx: Context, key: "home" | "trees" | "shared", value: string): void {
  const target = ctx.resolvePath(value);
  const now = storedFolder(ctx, key);
  if (now && sameFolder(target, now)) return;
  ctx.refuseProgramFolder(key, target);
}

function isFolder(p: string): boolean {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** false: the person said no in their terminal to what needs their own yes there (requireHumanYes) — nothing changed. */
async function setUserSetting(ctx: Context, key: string, value: string | number | undefined): Promise<boolean> {
  const s = ctx.settings;
  // devices.mode off stored as off (the person's: kept, never taken for the default, which is on)
  devicesDecision(ctx, key, value);
  syncDecisions(ctx, key, value, "user");
  addonsDecision(ctx, key, value, "user");
  experimentsDecision(ctx, key, value, "user");
  censusDecision(ctx, key, value, "user");
  housesDecision(ctx, key, value, "user");
  intakeDecision(ctx, key, value, "user");
  privatePicturesDecision(ctx, key, value, "user");
  regionsDecision(ctx, key, value, "user");
  togetherDecision(ctx, key, value, "user");
  if (!(await sortDecision(ctx, key, value, "user"))) return false;
  const pace = await askPace(ctx, key, value);
  browserDecision(ctx, key, value, "user");
  effortDecision(ctx, key, value, "user");
  webDecision(ctx, key, value, "user");
  runsDecision(ctx, key, value, "user");
  if ((key === "home" || key === "trees" || key === "shared") && value !== undefined) refuseInProgram(ctx, key, String(value));
  // Claude Code's folder: one that is there (Claude Code logged in there first), never a file or a typo
  if (key === "agent.claudeConfigDir" && typeof value === "string" && !isFolder(value))
    throw new UsageError(`agent.claudeConfigDir: no folder ${ctx.display(value)}`, {
      hint: `Claude Code's own folder, there already — logged in there first (CLAUDE_CONFIG_DIR=<folder> claude), then: strom config set agent.claudeConfigDir <folder>; unset: ~/.claude`,
    });
  guardResearchFolder(ctx, key, value === undefined ? undefined : String(value));
  // the calibration of the research's agent and model forgotten: the defaults again (anybody may go back to them)
  if (key === "views.size") {
    const tree = treeSettings(ctx);
    const root = tree ? rootHere(ctx) : undefined;
    forgetCalibration(s.config, viewSizesFor(s, s.agent(tree).value, tree, undefined, root).key, loadAliases(root));
    s.save();
    return true;
  }
  // what strom set by itself for the reading, taken back: the default again (logged; not set again for a while)
  if (key === "reading.batch" || key === "reading.views") {
    const tree = treeSettings(ctx);
    forgetTuning(s, tree ? ctx.tree().root : undefined, readingKey(ctx, tree), key === "reading.batch" ? ["batch", "viewsPerCall"] : ["viewsStop", "ctx"]);
    return true;
  }
  // Loosening the agent's permissions is the user's decision alone (full: config set asked their yes in a terminal).
  if (key === "agent.permissions" && raises(s.agentPermissions(), value))
    ctx.requireHuman(
      `Let the agent ${value === "full" ? "do everything but what the tree's permissions deny" : "work on its own, asking only about risky steps"}, without asking?`,
      `strom config set agent.permissions ${value}`,
      "agent.permissions",
      ui(ctx.uiLang(), value === "full" ? "ui.consent.level.full" : "ui.consent.level.auto"),
    );
  // Sessions steered from elsewhere (Remote Control): the user's decision alone — their yes in a terminal too.
  if (key === "agent.remote" && value === "on" && !s.agentRemote())
    if (!(await ctx.requireHumanYes("Start the conversations with Claude Code with Remote Control (followed and steered from claude.ai or a phone; working alone never)?", "strom config set agent.remote on", "agent.remote", ui(ctx.uiLang(), "ui.consent.remote")))) return false;
  // Asking before a connector runs is the user's safeguard: only they take it away — their yes in a terminal too.
  if (key === "connectors.consent" && value !== "on" && s.connectorsConsent())
    if (!(await ctx.requireHumanYes("Let connectors run without asking first?", `strom config set connectors.consent ${value ?? "off"}`, "connectors.consent", ui(ctx.uiLang(), "ui.consent.connectors.off")))) return false;
  // a gate that is not there (or not a gate), or a cap that is no cap, is said now — before anybody is asked, set up
  // or not, and nothing put on the disk for it (the setup makes the gates folder, a run refreshes it)
  // Switched off: nothing watches what working alone uses up — the person's alone, in their own terminal (no window: an
  // agent, the Strom app and a script get the command to run there); taken back (unset) by anyone.
  if (key === "run.gate" && value === GATE_OFF) {
    if (s.runGateOff()) return true;
    if (!(await ctx.requireHumanYes("Switch the gate of working alone off (nothing watches what the agent uses up)?", "strom config set run.gate off", "run.gate", ui(ctx.uiLang(), "ui.consent.gate.off"), { window: false }))) return false;
    delete s.config.runGate;
    s.config.runGateOff = true;
    s.save();
    return true;
  }
  if (key === "run.gate" && typeof value === "string") checkGate(s.shared()?.value, value);
  // The gate decides what working alone spends (and runs a program of its own): set and taken away by the user alone,
  // their yes in a terminal too.
  if (key === "run.gate" && value !== s.runGate())
    if (
      !(await ctx.requireHumanYes(
        value ? `Let the gate "${value}" decide when the agent working alone goes on?` : `Remove the gate "${s.runGate()}" — the agent working alone no longer asks it?`,
        value ? `strom config set run.gate ${value}` : "strom config unset run.gate",
        "run.gate",
        ui(ctx.uiLang(), value ? "ui.consent.gate.set" : "ui.consent.gate.unset", { name: String(value ?? s.runGate()) }),
      ))
    )
      return false;
  // Tasks a person starts by hand started past the gate's answer without the question (a standing "start anyway"):
  // turned on by the user alone, their yes in a terminal; asking again is anyone's.
  if (key === "run.gate.anyway" && value === "start" && s.runGateAnyway() !== "start")
    if (
      !(await ctx.requireHumanYes(
        "Start the tasks you start by hand without asking when the gate of working alone would not start them?",
        "strom config set run.gate.anyway start",
        "run.gate.anyway",
        ui(ctx.uiLang(), "ui.consent.gate.anyway"),
      ))
    )
      return false;
  // The agent started from the Strom app's links without the question (a standing yes to its subscription or credit):
  // turned on by the user alone — their yes in a terminal too, or their switch in the Strom app on this computer (the
  // bridge writes it in the app's environment; never for a device of the home network nor an agent, spec 123 P2);
  // asking again is anyone's.
  if (key === "run.confirm" && value === "no" && s.runConfirm() !== "no" && !(ctx.env.STROM_FOR_APP === "1" && !isAgent(ctx.env)))
    if (
      !(await ctx.requireHumanYes(
        "Start the agent from the Strom app's links without asking first (it works on the subscription or AI credit)?",
        "strom config set run.confirm no",
        "run.confirm",
        ui(ctx.uiLang(), "ui.consent.run.confirm"),
      ))
    )
      return false;
  // A person's pace for the images of restricted archives: theirs alone, faster or slower — never the agent's.
  if (key === "archive.pace" && value !== (s.config.archivePace ?? undefined)) {
    const p = typeof value === "string" && value !== "auto" ? parseArchivePace(value) : undefined;
    const pace = p ?? HUMAN_PACE;
    ctx.requireHuman(
      `Set the pace for the images of archives that restrict automation: at least ${pace.minIntervalMs / 1000} s apart, at most ${pace.perHour} an hour?`,
      value === undefined ? "strom config unset archive.pace" : `strom config set archive.pace "${value}"`,
      "archive.pace",
      ui(ctx.uiLang(), "ui.consent.archive.pace", { seconds: secondsIn(ctx.uiLang(), pace.minIntervalMs), n: pace.perHour }),
    );
  }
  // How strom goes to archives nothing was decided for: milder by the person alone, stricter by anyone.
  if (key === "archive.way") {
    const at = (v: unknown) => Math.max(0, ARCHIVE_WAYS.indexOf(v as ArchiveWaySetting));
    if (at(value) < at(s.config.archiveWay)) {
      const to = ARCHIVE_WAYS[at(value)]!;
      ctx.requireHuman(
        to === "auto" ? "Let strom take the images of archives that restrict automation by its default way, without a question for each?" : "Let strom ask for each archive that restricts automation (now: by hand only)?",
        value === undefined ? "strom config unset archive.way" : `strom config set archive.way ${to}`,
        "archive.way",
        ui(ctx.uiLang(), to === "auto" ? "ui.consent.archive.way.auto" : "ui.consent.archive.way.ask"),
      );
    }
  }
  // A person's pace for the images the agent's browser saves: theirs alone, faster or slower — never the agent's.
  if (key === "browser.pace" && value !== (s.config.browserPace ?? undefined)) {
    const p = typeof value === "string" && value !== "auto" ? parseBrowserPace(value) : undefined;
    const pace = p ?? BROWSER_PACE;
    const lang = ctx.uiLang();
    const run = pace.burst && pace.burstPauseMs ? ui(lang, "ui.pace.burst", { n: pace.burst, seconds: secondsIn(lang, pace.burstPauseMs) }) : ui(lang, "ui.pace.noburst");
    ctx.requireHuman(
      `Set the pace for the images the agent's browser saves: at least ${pace.minIntervalMs / 1000} s apart, at most ${pace.perHour} an hour from one archive, ${pace.burst ? `at most ${pace.burst} in a row, then ${pace.burstPauseMs! / 1000} s` : "no limit in a row"}?`,
      value === undefined ? "strom config unset browser.pace" : `strom config set browser.pace "${value}"`,
      "browser.pace",
      ui(lang, "ui.consent.browser.pace", { seconds: secondsIn(lang, pace.minIntervalMs), n: pace.perHour, run }),
    );
  }
  // Which browser the agent drives where several are connected: another computer's may be somebody's at work — the person's alone.
  if (key === "browser.name" && value !== (s.config.browserName ?? undefined)) {
    ctx.requireHuman(
      value === undefined ? "Forget the browser the agent uses (it asks again)?" : `Let the agent use the browser "${value}" when several are connected?`,
      value === undefined ? "strom config unset browser.name" : `strom config set browser.name "${value}"`,
      "browser.name",
      ui(ctx.uiLang(), value === undefined ? "ui.consent.browser.name.unset" : "ui.consent.browser.name", { name: String(value ?? "") }),
    );
  }
  // The folder strom takes what the browser saved from (the images of a connector, of the agent's browser): the person's
  // alone, as the browser's pace — an agent never points it elsewhere (found on Windows: an agent could, win139 P1)
  if (key === "browser.downloads" && value !== (s.config.browserDownloads ?? undefined)) {
    const dir = typeof value === "string" && value ? value : undefined;
    ctx.requireHuman(
      dir === undefined ? "Take what the browser saves from the system's downloads folder again?" : `Take what the browser saves from the folder ${dir}?`,
      dir === undefined ? "strom config unset browser.downloads" : `strom config set browser.downloads ${shellArg(dir)}`,
      "browser.downloads",
      dir === undefined ? ui(ctx.uiLang(), "ui.consent.browser.downloads.unset", { dir: ctx.display(downloadsFolder(ctx.env).dir) }) : ui(ctx.uiLang(), "ui.consent.browser.downloads", { dir: ctx.display(dir) }),
    );
  }
  // Which Claude Code folder — whose login, which subscription pays — is the person's alone, never an agent's.
  if (key === "agent.claudeConfigDir" && value !== (s.config.claudeConfigDir ?? undefined)) {
    const dir = typeof value === "string" && value ? value : "~/.claude";
    ctx.requireHuman(
      `Let the research's Claude Code use the folder ${dir} (its login: which subscription pays)?`,
      value === undefined ? "strom config unset agent.claudeConfigDir" : `strom config set agent.claudeConfigDir ${shellArg(String(value))}`,
      "agent.claudeConfigDir",
      ui(ctx.uiLang(), "ui.consent.claude.dir", { dir }),
    );
  }
  // What the Strom app may spend on readings of documents: raised by the person alone, their yes in a terminal too
  // (lowered by anyone).
  if (key === "read.app") {
    const was = appReadLimits(s.config.readApp);
    const now = appReadLimits(typeof value === "string" ? value : undefined);
    if (now.hour > was.hour || now.day > was.day)
      if (!(await ctx.requireHumanYes(`Let the Strom app ask up to ${now.hour} readings of documents an hour and ${now.day} a day?`, value === undefined ? "strom config unset read.app" : `strom config set read.app "${value}"`, "read.app", ui(ctx.uiLang(), "ui.consent.read.app", { hour: now.hour, day: now.day })))) return false;
  }
  writeStored(s.config, key, s.agent(treeSettings(ctx)).value, value);
  if (key === "run.gate") delete s.config.runGateOff;
  if (pace) writeStored(s.config, "experiments.historyPace", "", pace);
  s.save();
  if (key === "archive.way") followArchiveWay(ctx);
  if (key === "shared" && typeof value === "string") ensureShared(value);
  return true;
}

register(
  {
    path: ["config", "where"],
    summary: "Show every setting, its value and where it comes from (flag, env, tree, config, default)",
    group: "setup",
    run(ctx) {
      // a setting not listed: only once it is set
      const rows = SETTINGS.flatMap((def) => {
        const r = effective(ctx, def);
        if (def.hidden && r.value === undefined) return [];
        const means = r.value === "auto" ? autoPace(def.key) : undefined;
        return [{ key: def.key, value: r.value, ...(means ? { means } : {}), source: r.source, env: def.env, tree: def.tree, description: settingDescription(def, ctx.env), ...(r.invalid ? { invalid: true } : {}) }];
      });
      const invalid = rows.filter((r) => r.invalid).map((r) => r.key);
      const text = lines(
        table(rows.map((r) => [r.key, `${display(ctx, settingDef(r.key), r.value)}${r.invalid ? "  (invalid)" : ""}`, r.source, r.env])),
        "",
        ...(invalid.length ? [APP_URL_INVALID_SETTING, ""] : []),
        "order: flag > env > tree (strom.json) > config > default",
        `change: strom config set <key> <value> [--for-tree]  ·  strom config unset <key> [--for-tree]`,
        `other env: ${OTHER_ENV.map((e) => e.env).join(" ")}  (strom help config where)`,
        `config file: ${ctx.display(configFile(ctx.env))}`,
      );
      return { text, data: { settings: rows, otherEnv: OTHER_ENV, file: configFile(ctx.env), ...(invalid.length ? { invalid } : {}) } };
    },
    description:
      "Settings a tree can carry (lang, agent, model.*, brief.budget, run.minutes) are set per tree with --for-tree.\n" +
      OTHER_ENV.map((e) => `${e.env}: ${e.description}`).join("\n"),
  },
  {
    path: ["config", "get"],
    summary: "Print one setting (as it applies here)",
    group: "setup",
    args: [{ name: "key", description: `one of ${SETTINGS.filter((s) => !s.hidden).map((s) => s.key).join(", ")}`, required: true }],
    options: [{ name: "recordset", type: "string", value: "<B…>", description: "views.size of one book: bigger where strom tuned it (a book read worse than the others)" }],
    examples: ["strom config get lang", "strom config get views.size --recordset B0003", "strom config get reading.batch"],
    run(ctx, { args, opts }) {
      const def = settingDef(args[0]!);
      const book = typeof opts.recordset === "string" ? opts.recordset.trim().toUpperCase().replace(/^B(\d{1,3})$/, (_m, n: string) => `B${n.padStart(4, "0")}`) : undefined;
      const r = effective(ctx, def, book);
      const shown = r.value === undefined ? "" : display(ctx, def, r.value);
      // a strom.app.url that is no address of the app: as found, and said so (B1-e)
      if (r.invalid) return { text: lines(`${shown}  (invalid)`, APP_URL_INVALID_SETTING), data: { key: def.key, value: r.value, source: r.source, invalid: [def.key] } };
      const means = r.value === "auto" ? autoPace(def.key) : undefined;
      return { text: shown, data: { key: def.key, value: r.value, ...(means ? { means } : {}), source: r.source } };
    },
  },
  {
    path: ["config", "set"],
    summary: "Change a setting for you, or for the current tree only (--for-tree)",
    group: "setup",
    args: [
      { name: "key", description: SETTINGS.filter((s) => !s.hidden).map((s) => s.key).join(", "), required: true },
      { name: "value", description: "a folder, a language code, an agent, a model name or a number", required: true },
    ],
    description: [
      "A setting of choices takes one of its values:",
      ...SETTINGS.filter((s) => s.kind === "choice" && s.choices?.length && !s.hidden).map((s) => `  ${s.key}  ${s.choices!.join(" | ")}`),
      "hypotheses.decide: agent (default where nothing is set, a research of 1.28 or older too) — the agent decides once a",
      "cited record points to one variant (strom hypothesis decide), never changing the user's decision; person — the agent",
      "proposes a decision (strom hypothesis propose), the user decides it in What waits. Back to the person at any time:",
      "strom config set hypotheses.decide person (--for-tree: this tree only); agent again only by the user (in their own",
      "terminal, the Strom app on this computer, or strom setup — it recommends agent). strom config where shows each",
      "one. The same value decides the tasks",
      "to look at again after a change of the tree (strom task review): agent — its run keeps, rewords, drops or merges them,",
      "each undone by the user (--undo); the user's own tasks and what it is not sure of it only proposes. A value set for the",
      "hypotheses before holds for them too; proposals already waiting stay the user's.",
      "handover.decide.own, handover.decide.other: human (default) | agent — who decides the result of a task handed over, of",
      "the user's own computer and of somebody else. agent: strom task accept has an agent look at the result and strom writes",
      "what it is sure of as one change (strom task undo takes it back), the rest waits for the user. Kept on this computer",
      "only, never with the research; agent only by the user in their own terminal or, for one research, in the Strom app on",
      "this computer (an agent is refused, code 4).",
    ].join("\n"),
    options: [{ name: "for-tree", type: "boolean", description: "only for the current tree (saved in its strom.json)" }],
    examples: ["strom config set lang cs", 'strom config set shared "/Volumes/Big/strom-shared"', "strom config set model.vision opus --for-tree", "strom config set run.minutes 45", "strom config set hypotheses.decide person --for-tree"],
    run: async (ctx, { args, opts }) => {
      const def = settingDef(args[0]!);
      const value = checkValue(def, args[1]!, (p) => ctx.resolvePath(p), ctx.env);
      // In their own terminal the user reads what full means and says yes once more.
      if (def.key === "agent.permissions" && value === "full" && ctx.settings.agentPermissions() !== "full" && !opts["for-tree"] && ctx.interactive && !isAgent(ctx.env)) {
        const lang = ctx.uiLang();
        const now = ctx.settings.agentPermissions();
        if (!(await ctx.humanYes(ui(lang, "ui.full.warning"), ui(lang, "ui.full.ask")))) return { text: ui(lang, "ui.full.unchanged", { level: now }), data: { key: def.key, value: now, scope: "user" }, exitCode: 1 };
      }
      // a model is kept for one agent (the research's, or --agent): said which
      const forAgent = def.kind === "model" ? ctx.settings.agent(treeSettings(ctx)).value : undefined;
      const who = forAgent ? ` (agent ${forAgent})` : "";
      // a reasoning effort the agent does not take: said with the levels it does
      if (def.key === "model.effort" && forAgent) {
        if (!hasEffort(forAgent))
          throw new UsageError(`${PROFILES[forAgent]?.name ?? forAgent} takes no reasoning effort of its own`, { hint: forAgent === "opencode" ? "its variant goes with the model: strom config set model.lead <provider/model#high>" : "strom config unset model.effort" });
        if (!EFFORTS[forAgent]!.includes(String(value))) throw new UsageError(`${PROFILES[forAgent]?.name ?? forAgent} takes no reasoning effort "${String(value)}"`, { hint: EFFORTS[forAgent]!.join(", ") });
      }
      const scopeArgs = opts["for-tree"] ? { for: "tree" as const } : { for: "user" as const };
      let text: string;
      let data: Record<string, unknown>;
      const handed = await decideSetting(ctx, def.key, String(value), opts["for-tree"] === true);
      if (handed !== undefined) {
        if (!handed) return kept(ctx, def);
        const of = opts["for-tree"] ? ctx.tree().config.name : undefined;
        return { text: `${def.key} = ${value}${of === undefined ? "" : ` for tree "${of}" on this computer`}`, data: { key: def.key, value, scope: of === undefined ? "user" : "tree" } };
      }
      if (opts["for-tree"]) {
        if (!(await sortDecision(ctx, def.key, value, "tree"))) return kept(ctx, def);
        const tree = setTreeSetting(ctx, def.key, value);
        text = `${def.key} = ${display(ctx, def, value)}${who} for tree "${tree.config.name}"`;
        data = { key: def.key, value, scope: "tree", ...(forAgent ? { agent: forAgent } : {}) };
      } else {
        if (!(await setUserSetting(ctx, def.key, value))) return kept(ctx, def);
        text = `${def.key} = ${display(ctx, def, value)}${who}`;
        data = { key: def.key, value, scope: "user", ...(forAgent ? { agent: forAgent } : {}) };
        // Claude Code's folder: the variable of the environment, when it says another, wins — said in one sentence
        const said = def.key === "agent.claudeConfigDir" ? ctx.env.CLAUDE_CONFIG_DIR?.trim() : undefined;
        if (said && path.resolve(expandHome(said, ctx.env)) !== value) {
          text += `\nCLAUDE_CONFIG_DIR is set in this environment (${ctx.display(path.resolve(expandHome(said, ctx.env)))}) and wins over this setting: a strom started with it uses that folder.`;
          data.envWins = { CLAUDE_CONFIG_DIR: said };
        }
        // the skill and permissions strom gives Claude Code live in its folder: taught there too
        if (def.key === "agent.claudeConfigDir") text += "\nClaude Code in that folder learns strom with: strom agents install";
      }
      // with the model of the research its reasoning effort: a person at the terminal chooses it (medium recommended),
      // anybody else is told how
      if (def.key === "model.lead" && forAgent && hasEffort(forAgent)) {
        const tree = treeSettings(ctx);
        const kept = ctx.settings.resolve("model.effort", tree, forAgent);
        if (ctx.interactive && !isAgent(ctx.env)) {
          const lang = ctx.uiLang();
          const e = await chooseEffort(ctx, lang, forAgent, kept ? String(kept.value) : undefined, { back: ui(lang, "ui.keep") });
          if (e?.picked && e.value !== (kept ? String(kept.value) : undefined)) {
            if (scopeArgs.for === "tree") setTreeSetting(ctx, "model.effort", e.value);
            else await setUserSetting(ctx, "model.effort", e.value);
            text += `\nmodel.effort = ${e.value ?? "(unset)"}${who}`;
            data.effort = e.value ?? null;
          }
        } else if (!kept) text += `\nreasoning effort: the agent's own — strom config set model.effort ${RECOMMENDED_EFFORT}${opts["for-tree"] ? " --for-tree" : ""} (recommended: in a test it read old handwriting as well as high, for about three quarters of the cost and two thirds of the time)`;
      }
      if (def.key === "history.kinds") {
        text += `\n${KINDS_ALIGN}`;
        data.align = "strom history align";
      }
      return { text, data };
    },
  },
  {
    path: ["config", "unset"],
    summary: "Remove a setting (back to the next source: the user config, then the default)",
    group: "setup",
    args: [{ name: "key", description: SETTINGS.filter((s) => !s.hidden).map((s) => s.key).join(", "), required: true }],
    options: [{ name: "for-tree", type: "boolean", description: "remove the tree's own value" }],
    examples: ["strom config unset shared", "strom config unset agent --for-tree"],
    async run(ctx, { args, opts }) {
      const def = settingDef(args[0]!);
      const handed = await decideSetting(ctx, def.key, undefined, opts["for-tree"] === true);
      if (handed === false) return kept(ctx, def);
      if (handed) {
        // said below as any other
      } else if (opts["for-tree"]) {
        if (!(await sortDecision(ctx, def.key, undefined, "tree"))) return kept(ctx, def);
        setTreeSetting(ctx, def.key, undefined);
      } else if (!(await setUserSetting(ctx, def.key, undefined))) return kept(ctx, def);
      const r = effective(ctx, def);
      // a setting with no default: nothing holds now, said once (never "now (unset) (unset)")
      const now = r.value === undefined ? "nothing set now" : `now ${display(ctx, def, r.value)} (${r.source})`;
      return { text: `${def.key} unset — ${now}${def.key === "history.kinds" ? `\n${KINDS_ALIGN}` : ""}`, data: { key: def.key, value: r.value, source: r.source } };
    },
  },
);
