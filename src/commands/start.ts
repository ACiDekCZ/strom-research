// How a person starts: the guided menu, a conversation with the agent set up
// the way they chose, the Strom app, the shortcut on the desktop, and teaching
// the agents about strom in any folder.

import { BEAT_MS, beatHolds } from "../core/holds.ts";
import fs from "node:fs";
import path from "node:path";
import { configDir, userHome, type Env } from "../core/paths.ts";
import { prependPath, spawnAgent } from "../runners/runner.ts";
import { sandboxOfRun } from "../core/sandbox.ts";
import type { Relay } from "../core/relay.ts";
import { readerRelay } from "./readers.ts";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, numberIn, truncate } from "../cli/format.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { auditOf, audited, type AuditKind } from "../core/taskaudit.ts";
import { diskFull, EXIT, StromError, UsageError } from "../core/errors.ts";
import { resolvePerson } from "../core/people.ts";
import { personUrl, treeUrl, withTree } from "../core/widget.ts";
import type { Person } from "../core/model.ts";
import { PROFILES } from "../agents/profiles.ts";
import { conversationArgs, conversationEnv } from "../agents/launch.ts";
import { modeEnv } from "../runners/claude.ts";
import { globalTargets, installGlobal, isInstalled, uninstallGlobal } from "../agents/global.ts";
import { syncAgentFiles } from "../agents/files.ts";
import { AGENTS, findAgent, isAgent, withoutAgentMarks } from "../core/which.ts";
import { SESSION_BROWSER_ENV } from "../core/browsernext.ts";
import { withoutSecret } from "../core/bridgeguard.ts";
import { DESKTOP_APPS, agentsHere, whereToTalk } from "../core/apps.ts";
import { codexHookState } from "../core/codexhook.ts";
import { assertIntact } from "../core/integrity.ts";
import { agentBrowser } from "../core/connector.ts";
import { browserNote } from "./connectors.ts";
import { offerLinks } from "../cli/wizard.ts";
import { isDemo } from "../core/mode.ts";
import { appOpensLinks, appOpensResearch, appUrlSetting, importAppUrl, installedStromApp, isAppVersion, liveAppUrl, liveAppUrlShown, noticeStromApp, stromAppUrl } from "../core/stromapp.ts";
import { dropLiveSecret, forgetLive, liveFile, liveRunning, notStartedWhy, serveLive, startLive, stopLive, type LiveInfo } from "../core/live.ts";
import { appHeard, appWaitMs, awaitApp, familyOf, type Connection } from "../core/liveapp.ts";
import { clock } from "../core/net.ts";
import { openForUser } from "../core/open.ts";
import { createShortcut, openInNewTerminal } from "../core/shortcut.ts";
import { browserKind, openFileWith, revealFile } from "../core/chromium.ts";
import { fromWords } from "../cli/move.ts";
import { ownWords } from "../core/theirs.ts";
import { finishMovedByFile, movedByFile } from "../core/transfer.ts";
import { appWindow, openAppIn, replaceGone } from "../core/appbrowser.ts";
import { endProcess, notOurs, ownProcesses, uninstallPlan, type Removal } from "../core/uninstall.ts";
import { stopPhone } from "../core/phone.ts";
import { newerTree, Tree, TREE_FILE, VERSION } from "../core/tree.ts";
import { readJsonIfExists } from "../core/json.ts";
import type { Task, TreeConfig } from "../core/model.ts";
import { findHouse } from "../core/houses.ts";
import { requireRecord } from "../core/records.ts";
import { waitGroupOf } from "../core/waitkind.ts";
import { sameGroup } from "../core/waiting.ts";
import type { Research } from "../core/model.ts";
import { commitNow, shimDir } from "./session.ts";
import { helpShimDir, unpinShim } from "../core/self.ts";
import { abandonedSessions, closeSession, openSessions } from "../core/session.ts";
import { enterWorker, liveWorkers } from "../core/workers.ts";
import { phrase } from "../core/phrases.ts";
import { ASK_FROM, codeFolder, ERROR_CODE, HELP_ENV, type AskFrom } from "../core/helpmode.ts";

import { imageSettings, qualityIn, writeGedcoms, writeTreeGed } from "./output.ts";
import { shortcutName } from "../cli/wizard.ts";
import { refuseInArchive, settleWaiting } from "../core/state.ts";
import { claudeStateFile, saysDefaultClaudeDir } from "../core/claudedir.ts";
import { assertNotHanded } from "../core/handover.ts";

/** Has the user trusted this folder in Claude Code already? (Its own record, read only.) */
function claudeTrusts(root: string, env: Env): boolean {
  const file = claudeStateFile(env);
  try {
    const projects = (JSON.parse(fs.readFileSync(file, "utf8")) as { projects?: Record<string, { hasTrustDialogAccepted?: boolean }> }).projects ?? {};
    const real = fs.realpathSync(root);
    return Boolean(projects[root]?.hasTrustDialogAccepted || projects[real]?.hasTrustDialogAccepted);
  } catch {
    return false;
  }
}

/** An argument as a shell would need it (for --print). */
function shellQuote(a: string): string {
  return /^[\w./:=@,+-]+$/.test(a) ? a : `'${a.replace(/'/g, "'\\''")}'`;
}

/** Wait for a child that has the terminal. */
function waitFor(child: ReturnType<typeof spawnAgent>): Promise<number> {
  return new Promise((resolve) => {
    child.on("error", () => resolve(127));
    child.on("close", (code) => resolve(code ?? 1));
  });
}


/**
 * The tree a bridge command is for. A research a newer strom wrote (a beta's, this strom back on the releases) is never
 * opened, but its bridge still starts, stops and serves — /status says it is locked, so the app says why (found
 * 2026-10-07: strom update back to the stable could not start its bridges again, nor strom live stop end the beta's).
 */
function bridgeTree(ctx: Context): { root: string; lang: string } {
  const root = ctx.locateTree();
  if (root && newerTree(root, ctx.env)) return { root, lang: readJsonIfExists<TreeConfig>(path.join(root, TREE_FILE))?.lang ?? ctx.uiLang() };
  const tree = ctx.tree();
  return { root: tree.root, lang: tree.lang };
}

/**
 * What strom live and live start say of the app that follows the bridge: its address — or, where strom.app.url says no
 * address of the app, how that stands, and no address built on it with the bridge's secret (the bridge runs all the same).
 */
function liveAppLine(ctx: Context, lang: string, bridge: string): string {
  const url = liveAppUrlShown(bridge, ctx.settings);
  if (url) return ui(lang, "ui.live.app", { url });
  const bad = appUrlSetting(ctx.settings).invalid!;
  return ui(lang, bad.source === "env" ? "ui.doc.appurl.env" : "ui.doc.appurl.config", { value: bad.value });
}

/** When the Strom app was last heard from by this bridge, or that it never was; nothing for a bridge that keeps no note of it. */
function liveSeen(lang: string, root: string, info: LiveInfo): { line?: string; data: { appSeen?: { first?: string; last?: string; refused: number } } } {
  const h = appHeard(root, info);
  if (!h) return { data: {} };
  return {
    line: h.last ? ui(lang, "ui.live.seen", { time: clock(Date.parse(h.last)) }) : ui(lang, "ui.live.unseen"),
    data: { appSeen: { ...(h.first ? { first: h.first } : {}), ...(h.last ? { last: h.last } : {}), refused: h.refused ?? 0 } },
  };
}

/**
 * What strom app says of a research the app is to follow: that it follows it only when a window of it began to after
 * the browser opened — else what is true, and what to look at.
 */
function followSaid(lang: string, c: Connection, name: string, where: string): string {
  const time = c.last ? clock(Date.parse(c.last)) : "";
  if (c.state === "connected") return ui(lang, "ui.app.following", { name, where });
  if (c.state === "unasked") return ui(lang, "ui.app.follow.unasked", { name, where });
  if (c.state === "unclear") return ui(lang, "ui.app.follow.unclear", { where, time });
  return lines(c.last ? ui(lang, "ui.app.follow.older", { where, time }) : ui(lang, "ui.app.follow.none", { name, where }), ui(lang, "ui.app.follow.check"));
}

/**
 * The bridge as an agent is told of it: that it runs, never its secret address (what the Strom app sends there is the
 * person's — core/bridgeguard.ts); the person opens the app with strom app.
 */
function liveForAgent(lang: string, info: LiveInfo, more?: string): { text: string; data: Record<string, unknown> } {
  const url = `http://127.0.0.1:${info.port}/…`;
  return {
    text: lines(ui(lang, "ui.live.runs", { url }), "The address is the Strom app's (strom app opens it); you never call the bridge.", more),
    data: { running: true, port: info.port, pid: info.pid, url, started: info.started, ...(info.version ? { version: info.version } : {}), ...(info.moved ? { moved: true } : {}) },
  };
}

function liveAppData(ctx: Context, bridge: string): { app?: string } {
  const url = liveAppUrlShown(bridge, ctx.settings);
  return url ? { app: url } : {};
}

/**
 * The first message of a conversation about a task that waits for the person (the menu's What waits, the Strom app's
 * Chat): the task, what it waits for and where, and the other tasks waiting at the same place — in the research
 * language, the person's own words to the agent. A task that waits for nothing is refused.
 */
/** A finding of the audit of a wait, said in a few words in the research language (strom chat --task). */
const AUDIT_SAY: Record<AuditKind, UIKey> = {
  "images-as-text": "ui.chat.task.audit.images.say",
  "several-books": "ui.chat.task.audit.books.say",
  "book-unknown": "ui.chat.task.audit.unknown.say",
  "folder-missing": "ui.chat.task.audit.folder.say",
};

function aboutWaiting(tree: Tree, ref: string, shared: string | undefined): { id: string; say: string } {
  const t = requireRecord<Task>(tree, ref, "task");
  if (t.type !== "task" || t.retracted) throw new UsageError(`no task ${t.id}`, { hint: "strom task list --state waiting" });
  assertNotHanded(t);
  const lang = tree.lang;
  // a task in the queue the person wants gone through now (the Strom app's link to it): taken up in the conversation
  if (t.state === "open") return { id: t.id, say: ui(lang, "ui.chat.task.open.say", { task: t.id, what: ((w) => (/[.?!…]$/u.test(w) ? w : `${w}.`))(truncate(ownWords(tree, t.id, t.what), 160)) }) };
  if (t.state !== "waiting")
    throw new UsageError(`${t.id} neither waits for the user nor is in the queue (it is ${t.state}) — strom chat --task takes a task that waits, or one in the queue`, { hint: "strom task list --state waiting · strom chat", code: "chat.task-not-waiting" });
  // the task's words end their sentence by themselves (a question its "?"); what it waits for runs on into its place
  const what = truncate(ownWords(tree, t.id, t.what), 160);
  const first = ui(lang, "ui.chat.task.say", {
    task: t.id,
    what: /[.?!…]$/u.test(what) ? what : `${what}.`,
    on: truncate(ownWords(tree, t.id, t.waitingOn || "–"), 200).replace(/(?<!\.)\.$/u, ""),
    group: waitGroupOf(tree, t, lang).name,
  });
  const others = sameGroup(tree, t, shared);
  const more = others.length ? ui(lang, "ui.chat.task.more.say", { tasks: others.map((x) => `${x.id} (${truncate(ownWords(tree, x.id, x.what), 60)})`).join(", ") }) : undefined;
  // its wait not written as strom needs it (and not kept so by the person): the agent checks it, the fix after a yes (V11)
  const a = audited(t) ? auditOf(tree, t, { shared }) : undefined;
  const check = a?.findings.length && !a.kept ? ui(lang, "ui.chat.task.audit.say", { task: t.id, how: a.findings.map((f) => ui(lang, AUDIT_SAY[f.kind])).join(", ") }) : undefined;
  return { id: t.id, say: [first, check, more].filter(Boolean).join(" ") };
}

/**
 * The first message of a conversation about a house (spec 145 T2, the Strom app's house page): the house, its
 * municipality's skeleton, the house method and its list of sources loaded first; only what is found written into the
 * house, a follow-up task only when the person asks — in the research language, the person's own words to the agent.
 * An archive never comes here (strom chat refuses it before).
 */
function aboutHouse(tree: Tree, ref: string): { ref: string; say: string } {
  const row = findHouse(tree, ref);
  const id = row.id ?? row.key;
  const town = row.place.id;
  const house = `${row.place.name} ${row.house}`;
  return { ref: id, say: ui(tree.lang, town ? "ui.chat.house.say" : "ui.chat.house.notown.say", { house, ref: id, town: town ?? "" }) };
}

/**
 * A bridge that did not start, and why where strom can tell (found on Mac: "the bridge did not start" on a full disk,
 * nothing more): no room on the disk said as everywhere, else what its log said last, else where to see it.
 */
function notStarted(root: string, since: number): StromError {
  const why = notStartedWhy(root, since);
  if (why.full) return diskFull(root);
  if (why.line) return new StromError(`the bridge did not start: ${why.line}`, { hint: `its log (.strom/live.log) says: ${why.line}\nstrom live serve shows more`, code: "live.not-started", hintCode: "live.not-started.why", params: { why: why.line } });
  return new StromError("the bridge did not start", { hint: "strom live serve shows why", code: "live.not-started" });
}

register({
  path: ["chat"],
  summary: "Talk with the AI agent about the research — in its desktop app or in this terminal, set up the way you chose",
  group: "start",
  tree: true,
  description:
    "The default way to research: the agent works in the tree folder with the tree's permissions and your level\n" +
    "(agent.permissions: ask, auto, full), your model, and asks you what matters. Where you talk (agent.where): the\n" +
    "agent's desktop app when it is installed (Claude, ChatGPT/Codex, OpenCode — the tree folder and the first message\n" +
    "filled in; you confirm the folder and send it), else its CLI in this terminal (Claude Code, Codex, Antigravity,\n" +
    "OpenCode, Grok). The first message is yours to give (--say); without it the agent reports where things\n" +
    "stand and suggests what next. What strom watches in each agent and app: strom doc R12.",
  options: [
    { name: "say", type: "string", value: "<text>", description: "your first message to the agent" },
    { name: "house", type: "string", value: "<A…|key>", description: "a conversation about a house (the Strom app's house page): the first message has the agent load the house, its municipality's skeleton, the house method and its list of sources; it writes only what it finds, a follow-up task only when asked" },
    { name: "task", type: "string", value: "<T…>", description: "a conversation about a task that waits for the user (the menu's What waits, the Strom app): the first message names it, what it waits for and the other tasks waiting at the same place; a task in the queue (open): gone through now, taken up in the conversation" },
    { name: "where", type: "string", value: "<app|terminal>", description: "this time in the agent's desktop app or in this terminal (default: agent.where)" },
    { name: "print", type: "boolean", description: "print the command line instead of starting the agent" },
  ],
  examples: ["strom chat", 'strom chat --say "Find the baptism of Karel"', "strom chat --task T0003", "strom chat --house A0001", "strom chat --agent codex", "strom chat --where terminal", "strom chat --print"],
  run: (ctx: Context, { opts }) => converse(ctx, opts),
});

register({
  path: ["ask"],
  summary: "Ask the AI agent about Strom — a conversation as Strom's help: it explains, gives the exact command, changes nothing",
  group: "start",
  tree: true,
  description:
    "Strom's help in a conversation with the agent (on the person's subscription or AI credit, as strom chat): how to do\n" +
    "something in Strom (the research or the Strom app), why strom refused something, what a message means. The agent\n" +
    "answers from the documentation strom carries (strom doc), the help of the commands, the state of this tree and the\n" +
    "code of the very version installed (the public repositories at its tag); it reads only — strom refuses every command\n" +
    "that writes or starts work in it — and gives the exact command to run. Not knowing, it says so and offers a report\n" +
    "for the author (strom error). The agent's guide for it: strom guide ask.",
  args: [{ name: "question", description: "the question, as the first message (none: the agent asks)", variadic: true, max: 2000 }],
  options: [
    { name: "error", type: "string", value: "<code>", description: "a message of strom's to explain: its code (what strom --json says as code)" },
    { name: "app", type: "string", value: "<version>", description: "the version of the Strom app the question is about (the app's link gives it)" },
    { name: "from", type: "string", value: `<${ASK_FROM.join("|")}>`, description: "where in the Strom app the question comes from (the app's link gives it)" },
    { name: "where", type: "string", value: "<app|terminal>", description: "this time in the agent's desktop app or in this terminal (default: agent.where)" },
    { name: "print", type: "boolean", description: "print the command line instead of starting the agent" },
  ],
  examples: ["strom ask", 'strom ask "Why does the app not show the whole tree?"', "strom ask --error tree.changed-outside", "strom ask --print"],
  run: (ctx: Context, { args, opts }) => {
    const question = args.join(" ").trim();
    // (the code as given; typed in capitals, in small letters)
    const said = typeof opts.error === "string" && opts.error.trim() ? opts.error.trim() : undefined;
    const error = said === undefined || ERROR_CODE.test(said) ? said : said.toLowerCase();
    if (error !== undefined && !ERROR_CODE.test(error)) throw new UsageError(`--error takes the code of a message of strom's (tree.changed-outside), not "${truncate(error, 40)}"`, { hint: "strom ask --error tree.changed-outside", code: "ask.error-code" });
    const app = typeof opts.app === "string" && opts.app.trim() ? opts.app.trim() : undefined;
    if (app !== undefined && !isAppVersion(app)) throw new UsageError(`--app takes a version of the Strom app (3.34.1), not "${truncate(app, 40)}"`, { hint: "strom ask --app 3.34.1", code: "ask.app-version" });
    const from = typeof opts.from === "string" && opts.from.trim() ? opts.from.trim() : undefined;
    if (from !== undefined && !(ASK_FROM as readonly string[]).includes(from)) throw new UsageError(`--from takes ${ASK_FROM.join(", ")}, not "${truncate(from, 40)}"`, { hint: "strom ask --from error", code: "ask.from" });
    return converse(ctx, opts, { ...(question ? { question } : {}), ...(error ? { error } : {}), ...(app ? { app } : {}), ...(from ? { from: from as AskFrom } : {}) });
  },
});

/** A help conversation (strom ask): the question, the code of a message, the app's version, where it came from. */
interface HelpAsk {
  question?: string;
  error?: string;
  app?: string;
  from?: AskFrom;
}

/**
 * The first message of a help conversation, in the research language (the person's words to the agent): answer as
 * Strom's help by its guide (strom guide ask), change nothing; then where it came from, the message and the question.
 */
export function helpKickoff(lang: string, h: HelpAsk): string {
  return [
    ui(lang, "ui.ask.say"),
    h.from ? ui(lang, `ui.ask.from.${h.from}.say` as UIKey) : undefined,
    h.app ? ui(lang, "ui.ask.app.say", { version: h.app }) : undefined,
    h.error ? ui(lang, "ui.ask.error.say", { code: h.error }) : undefined,
    h.question ? ui(lang, "ui.ask.question.say", { question: h.question }) : !h.error ? ui(lang, "ui.ask.none.say") : undefined,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Does strom write to this tree (nothing changed outside it, its git readable, its seal this computer's)? */
function isIntact(tree: Tree): boolean {
  try {
    assertIntact(tree);
    return true;
  } catch {
    return false;
  }
}

/** strom chat, and strom ask (help: Strom's help — the agent reads only, strom refuses what writes: core/helpmode.ts). */
async function converse(ctx: Context, opts: Record<string, string | boolean | string[] | undefined>, help?: HelpAsk): Promise<{ text: string; data: unknown }> {
  {
    const command = help ? "strom ask" : "strom chat";
    // An agent strom started (a conversation, a run) is where the research happens already. Any other
    // agent — the one that set strom up from the web page, one opened in some folder — hands the
    // research over: its own conversation, opened where it lives (the tree folder, its permissions).
    // A window strom opened to hand the research over is the person's (STROM_HANDOVER): never handed over again from there.
    const agentHere = isAgent(ctx.env) && !ctx.env.STROM_HANDOVER;
    if (agentHere && (ctx.env.STROM_WORKER || ctx.env.STROM_SESSION) && !opts.print)
      throw new UsageError(`${command} opens a conversation for the user — you are in one already`, { hint: help ? "answer the question here: strom guide ask (how), strom doc <words> (the rules)" : "go on with strom here" });
    const tree = ctx.tree();
    // Strom's help opens also on a tree strom refuses to write (changed outside, git damaged, another seal) — that is
    // when it is asked most; it writes nothing to such a tree, not even the agent's instructions
    const intact = !help || isIntact(tree);
    if (!help) assertIntact(tree);
    refuseInArchive(tree, command, ctx.settings.agent(tree.config).value);
    // the agent starts: what was put aside while the research waited for it back in the queue (no research in a help conversation)
    if (!opts.print && !help) settleWaiting(tree, true);
    const lang = tree.lang;
    const agent = ctx.settings.agent(tree.config).value;
    const profile = PROFILES[agent];
    if (!profile) throw new UsageError(`${command} does not know agent "${agent}"`, { hint: `${Object.keys(PROFILES).join(", ")} — strom agents use claude` });
    if (opts.where !== undefined && opts.where !== "app" && opts.where !== "terminal") throw new UsageError(`${command} --where takes app or terminal, not "${String(opts.where)}"`, { hint: `${command} --where terminal` });
    const where = whereToTalk(agent, typeof opts.where === "string" ? opts.where : ctx.settings.agentWhere(), ctx.env);
    const program = findAgent(profile.command, ctx.env);
    if (!program && where === "terminal" && !opts.print) throw new StromError(ui(lang, "ui.chat.agent.missing", { agent: profile.name }), { hint: `strom setup — or install it: ${profile.url}` });
    const shared = ctx.settings.shared()?.value;
    const files = intact ? syncAgentFiles(tree) : [];
    if (files.length) tree.withTreeLock(() => tree.commit(`Agent instructions: ${files.join(", ")}`, files));
    const researches = tree.list<Research>("research");
    const said = typeof opts.say === "string" && opts.say.trim() ? opts.say.trim() : undefined;
    if ([said, opts.task, opts.house].filter((x) => x !== undefined).length > 1) throw new UsageError("strom chat takes one of --say, --task or --house", { hint: "strom chat --task T… · strom chat --house A…" });
    const about = opts.task !== undefined ? aboutWaiting(tree, String(opts.task), shared) : undefined;
    const house = opts.house !== undefined ? aboutHouse(tree, String(opts.house)) : undefined;
    const kickoff = help ? helpKickoff(lang, help) : (about?.say ?? house?.say ?? said ?? ui(lang, researches.length ? "ui.chat.continue" : "ui.chat.first"));
    // a help conversation reads only: the agent's own mode, where what its rules do not allow is the person's to approve —
    // never everything allowed nor the agent's own review (strom refuses what writes in it whatever the level; 1201 N1)
    const level = help ? "ask" : ctx.settings.agentPermissions();
    // Codex runs strom's rules before its browser only once the person confirms them in Codex (/hooks): said until then,
    // never confirmed by strom (spec 062 K3.3)
    // — Codex in the terminal only: the ChatGPT app's browser calls no hook of the tree (spec 062 K6.3)
    const hooksSay = agent === "codex" && where === "terminal" && ["untrusted", "modified"].includes(codexHookState(tree.root, ctx.env)) ? ui(lang, "ui.setup.codex.hooks", { how: ui(lang, "ui.doc.codexhooks.how.terminal") }) : undefined;

    // In the agent's desktop app: a link opens a conversation in the tree folder with the first
    // message filled in. The app reads the tree's instructions and permissions itself; the level of
    // a Claude app is the person's pick in the app (it cannot be set from outside), so strom says which.
    if (where === "app") {
      const app = DESKTOP_APPS[agent]!;
      const link = app.link(tree.root, kickoff);
      if (opts.print) return { text: link, data: { app: app.name, link, cwd: tree.root } };
      const opened = openForUser(link, ctx.env);
      const say = [opened ? ui(lang, "ui.chat.app.open", { app: app.name }) : ui(lang, "ui.chat.app.closed", { app: app.name, dir: ctx.display(tree.root), message: kickoff })];
      if (agent === "claude" && level !== "ask") say.push(ui(lang, level === "full" ? "ui.chat.app.full" : "ui.chat.app.auto"));
      // Claude's app takes the model from the tree's settings, OpenCode's from the tree's opencode.json; the others' the
      // person picks there — the one chosen in strom named
      const chosen = ctx.settings.models(agent, tree.config).lead;
      if (agent !== "claude" && !(agent === "opencode" && chosen)) say.push(chosen ? ui(lang, "ui.chat.app.model.chosen", { app: app.name, model: chosen }) : ui(lang, "ui.chat.app.model", { app: app.name }));
      // (no word of Codex's hooks here: the ChatGPT app calls no hook of the tree, nothing to confirm for its browser —
      // spec 062 P6; its browser said in the setup and strom doctor, never at each conversation)
      if (agentHere && opened) say.push(ui(lang, "ui.chat.handover.end"));
      return { text: say.join("\n"), data: { agent, app: app.name, link, opened, ...(agentHere ? { handover: "app" } : {}) } };
    }
    // In a terminal: a new window, not a conversation inside this one.
    if (agentHere && !opts.print) {
      const say = help
        ? [...(help.error ? ["--error", help.error] : []), ...(help.app ? ["--app", help.app] : []), ...(help.from ? ["--from", help.from] : []), ...(help.question ? ["--", help.question] : [])]
        : about ? ["--task", about.id] : house ? ["--house", house.ref] : said ? ["--say", said] : [];
      // in the terminal the person chose (this computer's setting), said in the research's language
      const terminal = ctx.settings.terminal();
      const opened = openInNewTerminal([help ? "ask" : "chat", "--agent", agent, "--where", "terminal", ...say], tree.root, ctx.env, process.platform, { ...(terminal ? { terminal } : {}), lang });
      if (opened === "recent") return { text: ui(lang, "ui.chat.handover.recent", { agent: profile.name }), data: { agent, handover: "recent", cwd: tree.root } };
      return {
        text: ui(lang, opened ? "ui.chat.handover" : "ui.chat.handover.failed", { agent: profile.name }),
        data: { agent, handover: opened ? "window" : "none", cwd: tree.root, ...(opened === "fallback" ? { terminal: "fallback" } : {}) },
      };
    }
    const base = {
      root: tree.root,
      kickoff,
      level,
      model: ctx.settings.models(agent, tree.config).lead,
      // the reasoning effort the person chose (none: the agent's own settings)
      effort: ctx.settings.effort(agent, tree.config)?.value,
      settingsFile: path.join(tree.root, ".claude", "settings.json"),
      // Found again in Claude Code's list of sessions (/resume) and the terminal's title: the family,
      // its research when there is one, the day.
      name: ["Strom", help ? ui(lang, "ui.ask.title") : undefined, tree.config.name, !help && researches.length === 1 ? researches[0]!.name : undefined, new Date().toLocaleDateString(lang, { day: "numeric", month: "numeric" })].filter(Boolean).join(" · "),
      shared,
      env: ctx.env,
      ...(agent === "claude" ? { chrome: !help && agentBrowser(tree, shared).on, remote: ctx.settings.agentRemote() } : {}),
      // a help conversation: the agent's own read-only switches where it has them, the code of this strom to read
      ...(help ? { help: { code: codeFolder() } } : {}),
    };
    const args = conversationArgs(agent, base);
    // Claude Code's permission mode for strom's own commands in it (STROM_AGENT_MODE, runners/claude.ts modeEnv); a help
    // conversation's strom refuses what writes (core/helpmode.ts)
    const agentEnv = { ...conversationEnv(agent, ctx.env), ...(agent === "claude" ? modeEnv(args) : {}), ...(help ? { [HELP_ENV]: "1" } : {}) };
    if (opts.print) {
      const vars = Object.entries(agentEnv).map(([k, v]) => `${k}=${shellQuote(v)}`);
      // Claude Code's default folder said outright: the conversation goes without it, as every `claude` of strom (forClaude)
      const unset = agent === "claude" && saysDefaultClaudeDir(ctx.env) ? ["CLAUDE_CONFIG_DIR"] : [];
      const envLine = (vars.length || unset.length) && process.platform !== "win32" ? ["env", ...unset.flatMap((k) => ["-u", k]), ...vars] : [];
      return { text: [...envLine, ...[program ?? profile.command, ...args].map(shellQuote)].join(" "), data: { command: program ?? profile.command, args, cwd: tree.root, ...(vars.length ? { env: agentEnv } : {}), ...(unset.length ? { unset } : {}) } };
    }

    // Other agents may work in this tree too: this one gets a name of its own, is present while it
    // works, and has its own session. Sessions of conversations that ended without closing are closed.
    for (const s of abandonedSessions(Tree.open(tree.root, ctx.env))) {
      const t = Tree.open(tree.root, ctx.env);
      // a run that is gone (each has a worker of its own), or a conversation
      closeSession(t, s, { summary: phrase(t.lang, s.runner ? "session.run" : "session.chat"), next: "", interrupted: true, endedBy: s.runner ? "run" : "chat" });
      commitNow(t, `${s.id} interrupted: its ${s.runner ? "run had stopped" : "conversation had ended"}`);
    }
    const worker = `${agent}-${process.pid}-${Date.now().toString(36)}`;
    let code: number;
    // present from here to the end, whatever fails between (else the app shows a conversation that never ends)
    let leave: (() => void) | undefined;
    let relay: Relay | undefined;
    // the sign of life of the conversation's session while its agent lives (its task stays held: core/holds.ts)
    const beating = setInterval(() => beatHolds(tree.root, { STROM_WORKER: worker }, { force: true }), BEAT_MS);
    beating.unref();
    try {
      leave = enterWorker(tree.root, worker, `${profile.name} ${help ? "help" : "conversation"}`, VERSION);
      ctx.io.stdout(ui(lang, "ui.chat.open", { agent: profile.name, exit: profile.exit }) + "\n");
      const browserSays = browserNote(ctx, tree, agent);
      if (browserSays) ctx.io.stdout(browserSays + "\n");
      if (hooksSay) ctx.io.stdout(hooksSay + "\n");
      // Claude Code asks once whether the folder is to be trusted — its own safety step, kept; the user knows what to answer.
      if (agent === "claude" && !claudeTrusts(tree.root, ctx.env)) ctx.io.stdout(ui(lang, "ui.chat.trust") + "\n");
      // a help conversation's own strom first on the PATH: it sets the help's mark itself (an agent that takes it off its
      // environment still runs a strom that only reads); the research's shim stays for the tree's hooks
      const path0 = prependPath(withoutAgentMarks(ctx.env), shimDir(tree, { pin: true }));
      const env: Record<string, string | undefined> = { ...(help ? prependPath(path0, helpShimDir(tree.root)) : path0), ...agentEnv, STROM_WORKER: worker, STROM_IN_AGENT: agent, ...(base.model ? { STROM_MODEL: base.model } : {}), ...(base.effort ? { STROM_MODEL_EFFORT: base.effort } : {}) };
      delete env.STROM_HANDOVER;
      // whether it has the browser: what it is told of an archive only a browser goes to (core/browsernext.ts)
      if (agent === "claude" && !help) env[SESSION_BROWSER_ENV] = base.chrome ? "on" : "off";
      // Codex below full works in its sandbox, which lets no reader start: this strom starts them for it, outside it, while
      // the conversation lasts (core/relay.ts) — never for a help conversation, which reads only
      relay = help ? undefined : readerRelay(sandboxOfRun(agent, level), tree.root, worker, env, shared);
      const withRelay = relay ? { ...env, ...relay.env } : env;
      const started = Date.now();
      code = await waitFor(spawnAgent(profile.command, args, { cwd: tree.root, env: withRelay, stdio: "inherit" }));
      // A Claude Code without the auto mode (an older one, or a plan without it) stops at once: go on in its own mode.
      if (code !== 0 && agent === "claude" && level === "auto" && Date.now() - started < 5000)
        code = await waitFor(spawnAgent(profile.command, conversationArgs(agent, { ...base, level: "ask" }), { cwd: tree.root, env: withRelay, stdio: "inherit" }));
    } finally {
      await relay?.stop();
      clearInterval(beating);
      leave?.();
      unpinShim(tree.root);
    }
    // A session the agent left open goes back: its task returns to the queue.
    for (const s of openSessions(Tree.open(tree.root, ctx.env)).filter((x) => x.worker === worker)) {
      const t = Tree.open(tree.root, ctx.env);
      closeSession(t, s, { summary: phrase(t.lang, "session.chat"), next: "", interrupted: true, endedBy: "chat" });
    }
    // A help conversation recorded nothing; what a conversation recorded goes into the results at once.
    if (help) return { text: "", data: { agent, exitCode: code, help: true } };
    const after = Tree.open(tree.root, ctx.env);
    writeGedcoms(ctx, after);
    commitNow(after, "Results after a conversation with the agent");
    return { text: "", data: { agent, exitCode: code } };
  }
}

/** The person strom app --person opens the app on: a person of the tree, never one retracted or merged. */
function appPerson(tree: Tree, ref: string): Person {
  const p = resolvePerson(tree, ref);
  if (p.retracted) throw new UsageError(`${p.id} is retracted: the app shows no such person`, { hint: "strom query or strom person list: the people of the tree" });
  return p;
}

register(
  {
    path: ["app"],
    summary: "Open the Strom app (the family tree app) — the installed one, else in the browser",
    group: "output",
    description:
      "In a tree, with an app that can take it (from its version 3.0.0), the app opens this research itself — the first time as\n" +
      "a new tree, after that the same tree updated — and follows it while somebody is at work on it (the live bridge);\n" +
      "a person is told whether the app connected (waited for 15 s at most), an agent is not kept waiting: strom live.\n" +
      `Otherwise the results are ready for it in output/tree-strom.ged (in the app: Import). Each entry comes with its image,\n` +
      `cut out of its scan (the settings excerpts.*; excerpts.for none: without). Web: {appUrl}`,
    options: [
      { name: "live", type: "boolean", description: "the app follows this research while it goes on (the live bridge)" },
      { name: "images", type: "boolean", description: "each entry with its image (the default; kept for older scripts)" },
      { name: "person", type: "string", value: "<P…>", description: "open the app on this person of the tree (an app before 3.21 opens the tree)" },
    ],
    examples: ["strom app", "strom app --live", "strom app --person P0001", "strom app install"],
    async run(ctx, { opts }) {
      const lang = ctx.uiLang();
      // a person to open the app on (?person=, with the tree it is of): one of the tree, never one taken back
      const person = typeof opts.person === "string" && opts.person.trim() ? appPerson(ctx.tree(), opts.person) : undefined;
      const atPerson = (url: string): string => (person ? personUrl(withTree(url, ctx.tree().config.name, ctx.tree().config.id), person.id) : url);
      const personPage = (p: Person) => {
        const url = personUrl(treeUrl(ctx.env, ctx.tree().config.name, ctx.tree().config.id), p.id);
        const opened = openForUser(url, ctx.env);
        return { text: opened ? ui(lang, "ui.app.opened", { where: ui(lang, "ui.app.browser") }) : ui(lang, "ui.app.url", { url }), data: { opened, url, person: p.id } };
      };
      // a strom.app.url that is no address of the app (the variable, or written by hand into the settings): refused
      // before anything starts — nothing opened, no address built on it with the bridge's secret (B1-c)
      stromAppUrl(ctx.settings);
      const root = appOpensResearch(ctx.settings) ? ctx.locateTree() : undefined;
      if (root) {
        ctx.worksIn(root);
        const tree = Tree.open(root, ctx.env);
        const name = tree.config.name;
        // Followed while somebody is at work on it: an agent strom started, or the agent asking for it now.
        const follow = Boolean(opts.live) || liveWorkers(root).length > 0 || isAgent(ctx.env);
        // The file as the research is now, each entry with its image: the installed app takes it, or the user drags it in.
        const ged = writeTreeGed(tree, { for: "strom", stromVersion: ctx.settings.stromVersion(tree.config) });
        const file = ged.file;
        // what strom decided itself (smaller, left out) the user hears, in their language
        const r = ged.images;
        const set = ged.imageSettings;
        const withImages =
          r && set
            ? lines(
                ui(lang, "ui.app.images", { n: String(r.excerpts), mb: numberIn(lang, r.bytes / 1024 / 1024, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }),
                r.level !== r.asked ? ui(lang, "ui.app.images.smaller", { limit: numberIn(lang, set.mb, { maximumFractionDigits: 3, useGrouping: false }), level: qualityIn(r.level, lang), asked: qualityIn(r.asked, lang) }) : undefined,
                r.dropped.length ? ui(lang, "ui.app.images.left", { n: String(r.dropped.length), limit: numberIn(lang, set.mb, { maximumFractionDigits: 3, useGrouping: false }) }) : undefined,
                r.uncitedLeft.length ? ui(lang, "ui.app.images.uncited", { n: String(r.uncitedLeft.length), limit: numberIn(lang, set.mb, { maximumFractionDigits: 3, useGrouping: false }) }) : undefined,
                r.outOfScope ? ui(lang, "ui.app.images.scope", { n: String(r.outOfScope), for: set.for }) : undefined,
                set.for !== "all" && r.uncited ? ui(lang, "ui.app.images.uncitedOut", { n: String(r.uncited) }) : undefined,
                r.unclipped.length ? ui(lang, "ui.app.images.unclipped", { n: String(r.unclipped.length) }) : undefined,
              )
            : undefined;
        // B, D: the app reaches strom on this computer — the app installed from a browser first (that of the browser
        // its tree came from, app.browser, when several), else a tab of that browser, else of the default one when the
        // app reaches strom from it, else of the first such browser; never one it cannot (Safari). The copy of the app strom opens (strom.app.url: its beta, its development).
        const installed = installedStromApp(ctx.env, process.platform, stromAppUrl(ctx.settings));
        const win = appWindow(ctx.settings, ctx.env);
        // the browser kept for the app is no longer here: said, the one it opens in now kept instead
        const replaced = replaceGone(ctx.settings, win);
        const goneText = replaced && ui(lang, replaced.now ? "ui.app.browser.gone" : "ui.app.browser.gone.none", { gone: replaced.gone, now: replaced.now ?? "" });
        if (win.webApp || win.browser) {
          // The first time a person opens the research in an app that opens links: may it start the research here? (once;
          // never for the sample research, which starts nothing)
          if (ctx.interactive && !isAgent(ctx.env) && !isDemo(tree.config) && appOpensLinks(ctx.settings, ctx.settings.stromVersion(tree.config)) && ctx.settings.config.links === undefined)
            await offerLinks(ctx, lang, { ask: false });
          // The bridge serves the tree's GEDCOM to the app; it ends by itself when nobody asks it anything.
          const info = startLive(root, ctx.env, { current: true });
          if (!info) throw new StromError("the bridge did not start", { hint: "strom live serve shows why" });
          const url = atPerson(follow ? liveAppUrl(info.url, ctx.settings) : importAppUrl(`${info.url}/tree.ged`, ctx.settings));
          const was = appHeard(root, info);
          const since = Date.now();
          const { opened, via } = openAppIn(win, url, ctx.env);
          const browser = win.browser ?? (win.webApp ? { name: win.webApp.browser } : undefined);
          const where = via === "app" ? ui(lang, "ui.app.where.installed") : (browser?.name ?? "");
          // a research made from the file of a move (no browser then): the move finished in this one (opened, or its address
          // said), kept for the app (D10)
          const moved = win.browser ? movedByFile(root) : undefined;
          let movedText: string | undefined;
          if (moved && win.browser) {
            finishMovedByFile(root);
            if (!ctx.settings.config.appBrowser) {
              ctx.settings.config.appBrowser = win.browser.kind;
              ctx.settings.save();
            }
            movedText = ui(lang, "ui.app.moved", { browser: win.browser.name, from: fromWords((k) => ui(lang, k), browserKind(moved.from) ?? "other"), file: ctx.display(moved.file) });
          }
          // a browser opened is no app connected (K083): a person hears whether it did, waited for a moment — never an
          // agent, a program (--json) nor what strom runs for the app or a run (STROM_APP_WAIT_MS=0)
          let connection: Connection | undefined;
          if (follow && opened) {
            const waits = !isAgent(ctx.env) && !ctx.json && ctx.env.STROM_FOR_APP !== "1" && ctx.env.STROM_NONINTERACTIVE !== "1";
            const waitMs = waits ? appWaitMs(ctx.env) : 0;
            if (waitMs && was && ctx.io.tty) ctx.io.stderr(`${ui(lang, "ui.app.follow.waiting")}\n`);
            connection = await awaitApp(root, info, { since, was, browser: familyOf(win.browser?.kind), waitMs });
          }
          const text = lines(goneText, movedText, connection ? followSaid(lang, connection, name, where) : opened ? ui(lang, "ui.app.research", { name, where }) : ui(lang, "ui.app.url", { url }), withImages);
          const said = { text, data: { opened, via: via ?? "browser", ...(browser ? { browser: browser.name } : {}), url, bridge: info.url, follow, ...(connection ? { connection: connection.state } : {}), ...(person ? { person: person.id } : {}) } };
          // an agent opens the app for the person, never learns where the bridge takes what the person sends
          return isAgent(ctx.env) ? withoutSecret(said, info.token) : said;
        }
        // a person and no browser to hand the research over: the tree's page in the app on that person (as the app has it)
        if (person) return personPage(person);
        // A: no such browser to hand it over, but the Strom app installed from one takes the file itself (its file handler).
        if (!follow && installed && /Chrome|Edge|Brave|Chromium|Vivaldi/.test(installed.kind) && openFileWith(installed.path, file, ctx.env))
          return { text: lines(ui(lang, "ui.app.research", { name, where: installed.kind }), withImages), data: { opened: true, via: "file", file, app: installed.path, follow } };
        // C: no such browser — the app opens, the file is shown, the user drags it into the app's window.
        openForUser(installed?.path ?? stromAppUrl(ctx.settings), ctx.env);
        const shown = revealFile(file, ctx.env);
        return {
          text: lines(goneText, follow ? ui(lang, "ui.app.nolive") : undefined, ui(lang, "ui.app.drag", { file: ctx.display(file), shown: shown ? ui(lang, "ui.app.drag.shown") : "" }), withImages),
          data: { opened: shown, via: "drag", file, follow },
        };
      }
      if (opts.live) {
        const since = Date.now();
        const info = startLive(ctx.tree().root, ctx.env);
        if (!info) throw notStarted(ctx.tree().root, since);
        const url = atPerson(liveAppUrl(info.url, ctx.settings));
        const opened = openForUser(url, ctx.env);
        const said = { text: opened ? ui(lang, "ui.app.opened", { where: ui(lang, "ui.app.browser") }) : ui(lang, "ui.app.url", { url }), data: { opened, url, bridge: info.url, ...(person ? { person: person.id } : {}) } };
        return isAgent(ctx.env) ? withoutSecret(said, info.token) : said;
      }
      // a person: the tree's page in the app on that person (the tree as the app has it)
      if (person) return personPage(person);
      const app = noticeStromApp(ctx.settings, ctx.env, { look: true }) ?? installedStromApp(ctx.env, process.platform, stromAppUrl(ctx.settings));
      const opened = openForUser(app?.path ?? stromAppUrl(ctx.settings), ctx.env);
      const text = opened ? ui(lang, "ui.app.opened", { where: app ? app.kind : ui(lang, "ui.app.browser") }) : ui(lang, "ui.app.url", { url: stromAppUrl(ctx.settings) });
      return { text, data: { opened, url: stromAppUrl(ctx.settings), ...(app ? { installed: app } : {}) } };
    },
  },
  {
    path: ["live"],
    summary: "The live bridge: the Strom app follows this research while it goes on (read only, this computer only)",
    group: "output",
    tree: true,
    description:
      "A small web server on this computer only (127.0.0.1, a secret address), that only reads: the Strom app, opened with\n" +
      "strom app --live, takes the tree from it and hears what changes — who is at work on what, what was recorded, what\n" +
      "waits for the user; strom live says when the app was last heard from.\n" +
      "It runs until strom live stop (or the Strom app's switch: its address kept) or the computer\n" +
      "goes off, or ends by itself after two hours with nobody asking it anything and nobody working in the tree\n" +
      "(live.idleMinutes: minutes, 120 the default; never by itself: strom config set live.idleMinutes 0).\n" +
      "One error does not end it (a read that fails is tried again); what it did and what went wrong is in .strom/live.log.\n" +
      "Started again by itself (strom updated, one that ended without a word or when idle) it takes the address it had\n" +
      "(its port while free), so the app following it goes on by itself; one that ended without a word or when idle is\n" +
      "started again when a session starts (idle: only one the app was given, never in an archive). Stopped with strom\n" +
      "live stop, the next one gets a new secret address.\n" +
      "The person answers a task that waits for them and sends its scans from the Strom app through the bridge (strom task\n" +
      "wake as theirs, strom media original --task): an agent never reads or calls the bridge (strom agents shell).",
    examples: ["strom live", "strom live start", "strom live stop"],
    run(ctx) {
      const tree = bridgeTree(ctx);
      const lang = tree.lang;
      const info = liveRunning(tree.root);
      if (!info) return { text: ui(lang, "ui.live.none"), data: { running: false } };
      const seen = liveSeen(lang, tree.root, info);
      if (isAgent(ctx.env)) {
        const said = liveForAgent(lang, info, lines(seen.line, ui(lang, "ui.live.stophow")));
        return { ...said, data: { ...said.data, ...seen.data } };
      }
      return { text: lines(ui(lang, "ui.live.runs", { url: info.url }), liveAppLine(ctx, lang, info.url), seen.line, ui(lang, "ui.live.stophow")), data: { running: true, ...info, ...liveAppData(ctx, info.url), ...seen.data } };
    },
  },
  {
    path: ["live", "start"],
    summary: "Start the live bridge in the background (or say where it runs)",
    group: "output",
    tree: true,
    options: [{ name: "current", type: "boolean", description: "a bridge of this strom's version: one of another version running is ended and started again, at its address (strom update does so)" }],
    run(ctx, { opts }) {
      const tree = bridgeTree(ctx);
      const lang = tree.lang;
      const since = Date.now();
      const info = startLive(tree.root, ctx.env, { current: !!opts.current });
      if (!info) throw notStarted(tree.root, since);
      if (isAgent(ctx.env)) return liveForAgent(lang, info, info.moved ? ui(lang, "ui.live.moved") : undefined);
      return {
        text: lines(ui(lang, "ui.live.runs", { url: info.url }), liveAppLine(ctx, lang, info.url), info.moved ? ui(lang, "ui.live.moved") : undefined),
        data: { ...info, ...liveAppData(ctx, info.url) },
      };
    },
  },
  {
    path: ["live", "stop"],
    summary: "Stop the live bridge",
    group: "output",
    tree: true,
    description:
      "Ended for good: the next bridge gets a new secret (its port while free) — the address the Strom app kept no longer\n" +
      "works, and the app gets the new one when the research is opened in it again (strom app). --forget: its port too.\n" +
      "(A bridge started again by itself — strom updated, one that ended when idle — keeps its address.)\n" +
      "The bridge runs on in the background after the menu closes, until stopped (or idle: live.idleMinutes);\n" +
      "a whole family tree is deleted with strom trees remove (its bridge stopped first).",
    options: [{ name: "forget", type: "boolean", description: "the next bridge gets a new port too, not only a new secret" }],
    examples: ["strom live stop", "strom live stop --forget"],
    run(ctx, { opts }) {
      const { root, lang } = bridgeTree(ctx);
      const how = stopLive(root);
      if (how === "alive") throw new StromError("the bridge could not be ended", { hint: `its process: see .strom/live.json — end it in the system's task manager`, code: "live.alive" });
      // Windows could not say whether the process is the bridge (K076): sent nothing — another program may have its number
      if (how === "unheard") {
        let pid = "?";
        try {
          pid = String(readJsonIfExists<{ pid?: number }>(liveFile(root))?.pid ?? "?");
        } catch {
          // its note unreadable: the number not said
        }
        throw new StromError(`the bridge did not end when asked, and the system could not say whether process ${pid} is the bridge: it was sent nothing`, {
          hint: `process ${pid} in the system's task manager: the bridge when it is node.exe — ended there; otherwise another program has its number, left running (strom live stop again after the computer starts again)`,
          code: "live.unheard",
          params: { pid },
        });
      }
      // ended for good: its secret dropped (the address that may have got out dies with it)
      const dropped = dropLiveSecret(root, "strom live stop");
      if (opts.forget) forgetLive(root);
      const said = ui(lang, how === "none" ? "ui.live.noneran" : how === "killed" ? "ui.live.killed" : "ui.live.stopped");
      const next = opts.forget ? ui(lang, "ui.live.forgotten") : dropped ? ui(lang, "ui.live.newsecret") : undefined;
      return { text: lines(said, next), data: { stopped: how !== "none", how, ...(dropped ? { newSecret: true } : {}), ...(opts.forget ? { forgotten: true } : {}) } };
    },
  },
  {
    path: ["live", "serve"],
    summary: "Run the live bridge here, in the foreground (strom live start runs it in the background)",
    group: "output",
    tree: true,
    async run(ctx) {
      const tree = bridgeTree(ctx);
      const held = await serveLive(tree.root, ctx.env);
      // a bridge that ended is gone as a process, whatever still holds it (found on Mac: bridges of folders long removed
      // still running, nobody to follow them)
      setTimeout(() => process.exit(), 3000).unref();
      // ended for another bridge of the tree (exit EXIT.locked): the bridge that started it to take over knows it from
      // a start that failed
      if (held) return { text: ui(tree.lang, "ui.live.ended"), data: { heldBy: held }, exitCode: EXIT.locked };
      return { text: ui(tree.lang, "ui.live.ended"), data: {} };
    },
  },
  {
    path: ["app", "install"],
    summary: "Help install the Strom app: it opens in the browser and strom says where to click",
    group: "output",
    run(ctx) {
      const lang = ctx.uiLang();
      const app = installedStromApp(ctx.env, process.platform, stromAppUrl(ctx.settings));
      if (app) {
        noticeStromApp(ctx.settings, ctx.env, { look: true });
        const opened = openForUser(app.path, ctx.env);
        return { text: ui(lang, "ui.app.installed", { kind: app.kind }), data: { installed: app, opened } };
      }
      const opened = openForUser(stromAppUrl(ctx.settings), ctx.env);
      return { text: opened ? ui(lang, "ui.app.install") : ui(lang, "ui.app.url", { url: stromAppUrl(ctx.settings) }), data: { installed: false, opened, url: stromAppUrl(ctx.settings) } };
    },
  },
);

register(
  {
    path: ["agents", "install"],
    summary: "Teach the installed AI agents about strom in any folder (a Claude Code skill, a note in the others' instructions) and let them run it without asking",
    group: "setup",
    description: "Done by the setup already. A user who opens their agent anywhere and asks about their family gets an agent that knows\nstrom is there. The user's own text in those files is kept; strom agents uninstall takes it away again.",
    options: [{ name: "all", type: "boolean", description: "also for agents not installed yet" }],
    run(ctx, { opts }) {
      const installed = agentsHere(ctx.env).map((a) => a.id);
      // One file may serve two agents: written once.
      const seen = new Set<string>();
      const rows = globalTargets(ctx.env)
        .filter((t) => (opts.all || installed.includes(t.agent)) && !seen.has(`${t.kind}:${t.file}`) && seen.add(`${t.kind}:${t.file}`))
        .map((t) => ({ agent: t.agent, file: t.file, written: installGlobal(t) }));
      const lang = ctx.uiLang();
      const text = rows.length
        ? lines(...rows.map((r) => (r.written ? `${PROFILES[r.agent]!.name}: ${ctx.display(r.file)}` : ui(lang, "ui.agents.already", { agent: PROFILES[r.agent]!.name, file: ctx.display(r.file) }))))
        : ui(lang, "ui.agents.none");
      return { text, data: { agents: rows } };
    },
  },
  {
    path: ["agents", "uninstall"],
    summary: "Take strom's note out of the AI agents' own instructions again",
    group: "setup",
    run(ctx) {
      const rows = globalTargets(ctx.env)
        .filter((t) => isInstalled(t))
        .map((t) => ({ agent: t.agent, file: t.file, removed: uninstallGlobal(t) }))
        .filter((r) => r.removed);
      const lang = ctx.uiLang();
      const text = rows.length ? lines(...rows.map((r) => ui(lang, "ui.agents.removed", { agent: PROFILES[r.agent]!.name, file: ctx.display(r.file) }))) : ui(lang, "ui.agents.nothing");
      return { text, data: { agents: rows } };
    },
  },
  {
    path: ["uninstall"],
    summary: "Take strom off this computer: what the agents were taught, the shortcut, its own git, its PATH lines, the widget's files and the program — the research and the settings stay",
    group: "setup",
    description:
      "The user's decision: a person at their terminal is asked there (--yes: no question); asked by an agent, strom asks\n" +
      "in a window of the system. Installed through npm, the program itself goes with npm uninstall -g strom-research.",
    examples: ["strom uninstall"],
    async run(ctx) {
      const lang = ctx.uiLang();
      const home = ctx.settings.home()?.value;
      // never taken, nor a folder that holds it: the research and what is the person's (found 2026-10-07: an isolated
      // installation's research and its backups lay in its folder, which went whole)
      const keep = ctx.researchFolders();
      const plan = uninstallPlan(ctx.env, ["en", "cs", "de", "pl"].map(shortcutName), { keep });
      const label = (r: Removal) => ui(lang, `ui.uninstall.${r.kind}`, { agent: r.agent ?? "" });
      const keeps = ui(lang, "ui.uninstall.keeps", { home: home ? ctx.display(home) : "—", config: ctx.display(configDir(ctx.env)) });
      if (!plan.remove.length)
        return { text: lines(ui(lang, "ui.uninstall.nothing"), plan.npm ? ui(lang, "ui.uninstall.npm") : undefined, keeps), data: { removed: [], npm: plan.npm } };
      const list = plan.remove.map((r) => `  ${label(r)}: ${ctx.display(r.path)}`);
      // strom of this installation still at work in another window (a menu, a conversation, a run): its folder would
      // stay (Windows) or go from under it — closed first; nothing removed. Its bridges are stopped below.
      const others = plan.program ? ownProcesses(plan.program).filter((p) => !p.bridge) : [];
      if (others.length)
        return {
          text: ui(lang, "ui.uninstall.running", { list: others.map((p) => `strom ${p.args || "menu"} (${p.pid})`).join(", ") }),
          data: { removed: [], running: others },
          exitCode: 1,
        };
      if (isAgent(ctx.env) || !ctx.yes) {
        if (!isAgent(ctx.env) && ctx.interactive) {
          ctx.io.stdout(`${lines(ui(lang, "ui.uninstall.list"), ...list, "", keeps)}
`);
          if (!(await ctx.confirm(ui(lang, "ui.uninstall.sure"), false))) return { text: ui(lang, "ui.uninstall.kept"), data: { removed: [] } };
        } else ctx.requireHuman("uninstall strom from this computer", isAgent(ctx.env) ? "strom uninstall" : "strom uninstall --yes", "uninstall", ui(lang, "ui.uninstall.window"));
      }
      // the bridges of the research (the Strom app following it) end first: they run this installation's Node
      for (const k of ctx.knownTrees()) {
        try {
          // ended for good: its secret too (installed again, the app gets the new address through strom app)
          if (!["alive", "unheard"].includes(stopLive(k.root, "strom uninstall"))) dropLiveSecret(k.root, "strom uninstall");
        } catch {
          // its tree unreadable: its bridge, if any, is found below
        }
      }
      // the phone connection off: nothing of strom listens on the local network after it (its phones stay paired)
      try {
        stopPhone(ctx.env, "strom uninstall");
      } catch {
        // its server, if any, is found below
      }
      if (plan.program) for (const p of ownProcesses(plan.program).filter((p) => p.bridge)) endProcess(p.pid);
      const later: Removal[] = [];
      const removed = plan.remove.filter((r) => {
        try {
          const done = r.remove();
          if (done === "later") later.push(r);
          return done === true;
        } catch {
          return false;
        }
      });
      const failed = plan.remove.filter((r) => !removed.includes(r) && !later.includes(r));
      // the program's folder with what strom did not put there (a research, backups, a file of the person's): it stays
      const left = plan.program && fs.existsSync(plan.program) ? notOurs(plan.program, plan.launchers, keep) : [];
      const folderKept = left.length ? ui(lang, "ui.uninstall.folderKept", { folder: ctx.display(plan.program!), what: left.join(", ") }) : undefined;
      // what install.json names as a launcher but is none (another name, or it lies in the research): left, said
      const skipped = (plan.skipped ?? []).map((p) => ui(lang, "ui.uninstall.skipped", { path: ctx.display(p) }));
      return {
        text: lines(
          ...removed.map((r) => `✓ ${label(r)}: ${ctx.display(r.path)}`),
          ...later.map((r) => `✓ ${label(r)}: ${ctx.display(r.path)} — ${ui(lang, "ui.uninstall.later")}`),
          ...failed.map((r) => `✗ ${label(r)}: ${ctx.display(r.path)}`),
          "",
          plan.npm ? ui(lang, "ui.uninstall.npm") : undefined,
          folderKept,
          ...skipped,
          keeps,
          failed.length ? undefined : ui(lang, "ui.uninstall.done"),
        ),
        data: { removed: removed.map((r) => ({ kind: r.kind, path: r.path })), later: later.map((r) => ({ kind: r.kind, path: r.path })), failed: failed.map((r) => ({ kind: r.kind, path: r.path })), npm: plan.npm, ...(left.length ? { kept: { folder: plan.program, entries: left } } : {}), ...(plan.skipped?.length ? { skipped: plan.skipped.map((p) => ({ kind: "launcher", path: p })) } : {}) },
      };
    },
  },
  {
    path: ["shortcut"],
    summary: 'Put a "Strom research" shortcut on the desktop — a double-click opens strom\'s menu',
    group: "setup",
    run(ctx) {
      const lang = ctx.uiLang();
      const files = createShortcut(shortcutName(lang), ctx.env);
      return { text: lines(...files.map((f) => ui(lang, "ui.shortcut.done", { file: ctx.display(f) }))), data: { files } };
    },
  },
  {
    path: ["menu"],
    summary: "The guided menu for a person — what `strom` opens in a terminal",
    group: "start",
    run: async (ctx) => {
      if (isAgent(ctx.env)) throw new UsageError("the menu is for a person at a terminal", { hint: "strom (orientation) — or strom --json" });
      // nobody at a terminal to answer (stdin closed or not one, STROM_NONINTERACTIVE, --yes/--json): said at once —
      // never a menu waiting for an answer that cannot come
      if (!ctx.interactive)
        throw new StromError("the menu is for a person at a terminal — none here", { exitCode: EXIT.needsInput, code: "menu.no-terminal", hint: "strom (orientation) — or strom --json" });
      const { runMenu } = await import("../cli/menu.ts");
      const { main } = await import("../cli/main.ts");
      ctx.io.menu = true;
      // the menu of a tree named outright (strom menu --tree): what it starts works on that one too
      const env = () => (ctx.treeFlag && ctx.hasTree() ? { ...ctx.env, STROM_TREE: ctx.locateTree()! } : ctx.env);
      await runMenu(ctx, (argv, quiet) => main(argv, quiet ? { ...ctx.io, stdout: () => undefined } : ctx.io, env(), ctx.cwd));
      return { text: "" };
    },
  },
);
