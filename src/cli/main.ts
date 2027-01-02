// CLI entry: find the command, parse options, run it, print the result,
// and commit what a writing command changed. Returns the exit code.

import { queueVerify, settleVerify } from "../core/verify.ts";
import { settleNameStatus } from "../core/namestatusfix.ts";
import { settleEventWords } from "../core/eventwords.ts";
import fs from "node:fs";
import { signEnded, takeOverConnectors } from "../core/terms.ts";
import { wakeSettled } from "../core/archivewait.ts";
import { settlePutOff } from "../core/putaside.ts";
import { resumeStoppedSaves } from "../core/retry.ts";
import { settleConsentSaves } from "../core/signedsave.ts";
import { followSigned, followSignedAll } from "../core/signedwait.ts";
import { theirsNamed } from "../core/theirs.ts";
import { agentInAncestry, ancestryUnread, notePersonFolder } from "../core/trust.ts";
import { netTrust } from "../core/net.ts";
import { connectorsDir, ensurePluginsDir, listConnectors } from "../core/connector.ts";
import path from "node:path";
import { Cancelled, diskFull, DISK_FULL, EXIT, folderOf, isDiskFull, notFound, StromError, UsageError } from "../core/errors.ts";
import { ownCommand, type Env } from "../core/paths.ts";
import { Context, type IO } from "./context.ts";
import { commands, match, type CommandDef, type Result } from "./registry.ts";
import { asCommand, asCommandJson, counted, shellArg } from "./format.ts";
import { groupHelpAs, helpAs } from "./help.ts";
import { withArgsFile } from "./argsfile.ts";
import { autoCommit } from "./commit.ts";
import { takeOverOldSettings } from "../core/oldsettings.ts";
import { assertIntact, settleCut, settleNotesBack } from "../core/integrity.ts";
import { head as gitHead, resetCache } from "../core/git.ts";
import type { HeldError } from "../core/json.ts";
import { findTreeUpwards, newerTree, Tree, VERSION } from "../core/tree.ts";
import { settleArchive } from "../core/mode.ts";
import { settleWaiting, stateOf } from "../core/state.ts";
import { startTiming, stepEnd, stepStart, stopTiming, timed, timingOn } from "../core/timing.ts";
import { timingSaid } from "./timing.ts";
import { quiet as nobodyAtWork, raiseHypothesisLinkTasks, settleHypothesisLinks } from "../core/hypolinks.ts";
import { settleAppEdits } from "../core/appeditfix.ts";
import { settleReaders } from "../core/readerfix.ts";
import { settleProven } from "../core/provenfix.ts";
import { settleHeldProposals, settleOrigins } from "../core/originfix.ts";
import { settleClips } from "../core/clipmerge.ts";
import { settleSharperWaits } from "../core/sharperwaitfix.ts";
import { settleCropsBack } from "../core/cropfix.ts";
import { settleNotes } from "../core/notefix.ts";
import { liveRunning, reviveLive, startLive } from "../core/live.ts";
import { revivePhone } from "../core/phone.ts";
import { fireHooks, HOOK_INTERFACE, saidChanged, takeOverHooks } from "../core/hooks.ts";
import { prependPath } from "../runners/runner.ts";
import { shimDir } from "../commands/session.ts";
import { isAgent } from "../core/which.ts";
import { takenBackSaid, underWay } from "./takenback.ts";
import { takenBackHere, unfinishedFile } from "../core/unfinished.ts";
import { followMainPerson, mainPersonLine, mainPersonTold } from "../core/mainperson.ts";
import { owedAfterWrite } from "../core/secondowed.ts";
import { RELAYED_ENV, relayCall, relayedCommand } from "../core/relay.ts";
import { noteCall } from "../core/sandbox.ts";
import { sayGitWaiting } from "../core/gitwait.ts";
import { ERROR_CODE, refuseInHelp, refuseInJudge, UNCLEAR_ERRORS } from "../core/helpmode.ts";
import { noPermission } from "../core/writable.ts";
import { completePath, pathOf, pathToRemember } from "../core/userpath.ts";
import { appUrlShown, noticeStromApp } from "../core/stromapp.ts";
import { isNewer, lastChannelOf, npmChannelKept, pendingTransition, updateChannel, whatsNewUrl } from "../core/update.ts";
import { backupBefore, backupSaid } from "./backups.ts";
import { diskVersion, guestOf, installation, ownFolder, refreshTreeShim } from "../core/self.ts";
import { otherVersionsAtWork } from "../core/workers.ts";
import { refreshGlobal } from "../agents/global.ts";
import { expandFromLine, refreshLinks } from "../core/links.ts";
import { clockLine, FINISH_LINE, finishLimitLine, finishOf, timeLine } from "../core/clock.ts";
import { currentSession, fence } from "../core/session.ts";
import { backgroundOf } from "../core/fetching.ts";
import { markWidget } from "../core/widget.ts";
import { callMistake, checkArgs, GroupOnly, parseOptions, resolveCommand, firstWord, severalRecords, splitPassthrough, usageOf } from "./execute.ts";
import { placeholders, UI, ui, type UIKey } from "./ui.ts";
import { catalog, localized, placeholdersOf, sayCommandAs } from "../core/phrases.ts";
import "../commands/index.ts";
import { noteCommand } from "../core/cmdlog.ts";
import { withoutOwnNote } from "../core/ownnote.ts";
import { settleAgentHooks } from "../agents/files.ts";
import { Masker, maskKey } from "../core/redact.ts";
import { userHome } from "../core/paths.ts";
import { stromVocabulary } from "./vocab.ts";

export { splitCommand } from "./execute.ts";

/**
 * Besides the writing ones, the commands that start work or write into a research or beside it: none runs while the
 * backup before another channel or an older version could not be made.
 */
const STARTS_WORK = new Set(["menu", "run", "chat", "app", "live start", "init", "unpack", "trees remove", "compact", "repair", "repair undo", "seal adopt", "seal accept", "sync discard", "agents sync", "session finish", "link open"]);

/** Compact JSON: indentation costs an agent tokens and adds nothing for a parser. */
function toJson(value: unknown): string {
  return JSON.stringify(value) + "\n";
}

function print(io: IO, ctx: Context | undefined, result: Result): void {
  // what the person wrote for themselves is in no output an agent reads
  if (ctx?.json) io.stdout(isAgent(ctx.env) ? withoutOwnNote(toJson(result.data ?? { text: result.text }).trimEnd()) + "\n" : toJson(result.data ?? { text: result.text }));
  else if (result.text) io.stdout(result.text.endsWith("\n") ? result.text : result.text + "\n");
}

/**
 * File-system errors in plain words (a missing @file, a folder without rights — under an agent most likely its
 * sandbox, core/writable.ts).
 */
function systemError(e: HeldError, agent: Env | false): StromError | undefined {
  const where = e.path ? `: ${e.path}` : "";
  // a file another program held past the waits (Windows: an antivirus, a sync tool, an editor) — no lack of rights:
  // running it again does it (what the command wrote was taken back)
  if (e.heldFile) return new StromError(`another program is holding ${e.heldFile} (an antivirus, a sync or backup tool, an editor)`, { hint: "run the same command again in a moment — nothing of it was saved", code: "fs.held", params: { file: e.heldFile } });
  switch (e.code) {
    case "ENOENT":
      return e.path ? notFound(e.path) : new UsageError("no such file or folder", { hint: "check the path (relative paths start in the current folder)" });
    case "EACCES":
    case "EPERM":
    case "EROFS":
      // git not let to start under an agent: said as the research's folder (underAgent)
      return noPermission((agent && e.gitFolder) || e.path, agent);
    case "EISDIR":
      return new UsageError(`a folder was given where a file is expected${where}`, { code: "fs.folder", ...(e.path ? { params: { path: e.path } } : {}) });
    case "ENOTDIR":
      return new UsageError(`a file was given where a folder is expected${where}`);
  }
  return undefined;
}

/**
 * An error with a code, as a person reads it: in the research's language (found on Windows: a Czech research refusing
 * a person's file in English); the English message where the language has no text, or the text needs what the error
 * does not carry. The boundary (Milan, 2026-10-18): an error a person reads — a terminal, the menu, a script with no
 * agent — is in the research's language; an error an agent reads (isAgent: an agent's shell or a session strom
 * started, its fetch in the background too) is English, "error:" and its hint; a program reads the English and the
 * code (--json).
 */
function inLanguage(e: StromError, lang: string | undefined): { message: string; hint?: string; prefix?: string } {
  const key = `ui.error.${e.textCode ?? e.code}`;
  // a person in English (a research in English, or in a language strom has no catalog of) reads the person's English
  // text built in, as a person in Czech reads the Czech one — never the agent's message (found 2026-10-23: a seal
  // taken elsewhere said "consent required" and "ask the user" to a person in English)
  const english = lang !== undefined && Object.keys(catalog(lang)).length === 0;
  const own = (k: string) => (lang && e.code && k in UI && (english || catalog(lang)[k]) ? UI[k as UIKey] : undefined);
  const fits = (text: string) => placeholdersOf(text).every((name) => e.params?.[name] !== undefined);
  const message = own(key);
  if (!message || !fits(message)) return { message: e.message, ...(e.hint ? { hint: e.hint } : {}) };
  const hintKey = `ui.error.${e.hintCode ?? e.textCode ?? e.code}.hint`;
  const hint = e.hint && own(hintKey);
  // the word before it too, where the message is the person's language (never "chyba:" before English words), and
  // the placeholders of the commands it names (<input> → <podklad>)
  const say = (text: string) => placeholders(lang!, text);
  return { message: say(localized(lang!, key, message, e.params)), ...(e.hint ? { hint: say(hint ? localized(lang!, hintKey, hint, e.params) : e.hint) } : {}), prefix: ui(lang!, "ui.error.prefix") };
}

const REFUSALS = new Set(["fs.no-permission", "git.unwritable", "init.unwritable"]);

/**
 * A refusal to write under an agent: most likely its sandbox — said so, with what the agent does (core/writable.ts).
 * Without an agent's marks, an agent among strom's parent processes (read here only, on a refusal: found on Windows,
 * Codex's sandbox ran strom with none of its marks) is named to the person as the likely cause — not certain, so
 * the other causes after it.
 */
function underAgent(e: StromError, env: Env, gitFolder?: string): StromError {
  if (!REFUSALS.has(e.code ?? "")) return e;
  // git not let to start under an agent: the research's folder is where (found on Windows: "…\Git\cmd\git.exe"),
  // what the agent's sandbox is to let strom use; with no agent the program refused stays said (an antivirus)
  const where = gitFolder ?? e.params?.where;
  if (isAgent(env)) return noPermission(where, env);
  const above = agentInAncestry(env);
  if (above) return noPermission(where, false, process.platform, above);
  return ancestryUnread(env) ? noPermission(where, false, process.platform, "?") : e;
}

/** Where a full disk is said: the research's folder when the file lies in it, else the folder of the file (the shared images), else the research's. */
function fullAt(file: string | undefined, root: string | undefined): string {
  const rel = file && root ? path.relative(root, path.resolve(file)) : undefined;
  const inRoot = rel !== undefined && !rel.startsWith("..") && !path.isAbsolute(rel);
  if (file && !inRoot) return folderOf(file);
  return root ?? process.cwd();
}

function printError(io: IO, json: boolean, err: unknown, debug: boolean, lang: string | undefined, env: Env, folder?: string, quoted: (text: string) => string = (text) => text): number {
  const agent = isAgent(env) && env;
  // no room on the disk, whatever met it (a write of strom's, git, a lock): said one way, the research's folder named,
  // never strom's inner file (found on Mac: "the disk is full: …/.strom/tree.lock.….tmp" in English in a Czech research)
  const full = isDiskFull(err) && !(err instanceof StromError && err.code === DISK_FULL) ? diskFull(fullAt((err as HeldError).path, folder)) : undefined;
  const sys = full ?? (err instanceof StromError ? err : (systemError(err as HeldError, agent) ?? err));
  const e = sys instanceof StromError ? underAgent(sys, env, (err as HeldError | undefined)?.gitFolder) : sys;
  if (e instanceof StromError) {
    if (json) io.stdout(toJson(e.toJSON()));
    else if (e instanceof Cancelled) io.stderr(`${lang ? ui(lang, "ui.cancelled") : e.message}\n`); // the person's Ctrl-C: no error
    else {
      const said = inLanguage(e, lang);
      said.message = quoted(said.message);
      if (said.hint) said.hint = quoted(said.hint);
      io.stderr(`${said.prefix ?? "error"}: ${said.message}\n`);
      const cands = (e.details as { candidates?: { label: string }[] } | undefined)?.candidates;
      if (cands) for (const c of cands) io.stderr(`  ${quoted(c.label)}\n`);
      if (said.hint) for (const h of said.hint.split("\n")) io.stderr(`→ ${h}\n`);
      if (e.usage) io.stderr(`${e.usage}\n`);
      if (debug && (err as Error).stack) io.stderr((err as Error).stack + "\n");
    }
    return e.exitCode;
  }
  const x = e as Error;
  if (json) io.stdout(toJson({ status: "error", message: x.message }));
  else {
    io.stderr(`error: ${x.message}\n`);
    io.stderr(debug ? `${x.stack}\n` : "→ run again with --debug for details\n");
  }
  return EXIT.error;
}

/**
 * A second installation's own command (strom-beta): every command strom names to run next — doctor, errors, the
 * orientation, the menu, help — is said as that one is started (found on Windows: strom-beta doctor said strom …).
 */
function asOwnCommand(io: IO, name: string, json: boolean, argv: string[]): IO {
  const known = commands().map((c) => c.path[0]!).filter(Boolean);
  // a command strom does not know, as it was typed: its error names it as this one is started ("strom-beta xyz")
  const first = firstWord(argv[0] && !argv[0].startsWith("-") ? [...argv[0].trim().split(/\s+/), ...argv.slice(1)] : argv);
  const typed = first && !known.includes(first) ? first : undefined;
  const words = [...new Set(["help", "<command>", ...known, ...(typed ? [typed] : [])])];
  const text = (s: string) => asCommand(s, name, words);
  return { ...io, stdout: (s) => io.stdout(json ? asCommandJson(s, name, words) : text(s)), stderr: (s) => io.stderr(text(s)) };
}

/**
 * strom --version: the version on its first line (what a script reads), then where to read what is new in it — the
 * changelog in the research language, on the branch of the installation's channel. --json gives the version alone.
 */
function versionSaid(env: Env, cwd: string, io: IO, values: Record<string, string | boolean | string[] | undefined> = {}): string {
  const first = `strom ${VERSION}\n`;
  try {
    const lang = Context.fromOptions({ env, cwd, io, json: false, values }).uiLang();
    return `${first}${ui(lang, "ui.update.whatsnew", { url: whatsNewUrl(VERSION, updateChannel(env), lang) })}\n`;
  } catch {
    // no settings to read: the version alone
    return first;
  }
}

export async function main(argv: string[], io: IO, env: Env, cwd: string): Promise<number> {
  // measured from the start (strom --timing, STROM_TIMING=1): how long each step took, said at the end
  const timing = env.STROM_TIMING === "1" || argv.includes("--timing");
  if (timing) startTiming();
  try {
    return await mainOf(argv, io, env, cwd);
  } finally {
    // an archive stopped what the person let the agent do there: its tasks are the person's by hand again, in every
    // research here — with no lock held any more (core/signedwait.ts)
    if (signEnded()) {
      try {
        const ctx = Context.fromOptions({ env, cwd, io, json: false, values: {} });
        const here = ctx.locateTree();
        followSignedAll(env, [...(here ? [here] : []), ...ctx.knownTrees().map((k) => k.root)], ctx.settings.shared()?.value, "back");
      } catch {
        // the next start of an agent's work does it
      }
    }
    if (timing) stopTiming();
  }
}

async function mainOf(argv: string[], io: IO, env: Env, cwd: string): Promise<number> {
  // the command line from a file (strom --args-file): its words in the option's place before anything reads them — no
  // shell in between, which on Windows (strom.cmd through cmd.exe) would read % ! ^ & | < > of a text as its own (B079)
  try {
    argv = withArgsFile(argv, cwd, io.stdinText);
  } catch (err) {
    return printError(io, argv.includes("--json"), err, argv.includes("--debug"), undefined, env);
  }
  const json = argv.includes("--json");
  const own = ownCommand(env);
  if (own) io = asOwnCommand(io, own, json, argv);
  // {strom} in a text: also in a window of the system or a file, which the output above does not pass
  sayCommandAs(own ?? "strom");
  const debug = argv.includes("--debug");
  resetCache(undefined, "command");
  // the app's install line in its one variable (STROM_FROM): read as the five of an older line
  expandFromLine(env);
  // strom's settings on Windows before (%APPDATA%\strom and a packaged app's copy of it) taken over, before anything
  // reads them (core/oldsettings.ts)
  try {
    takeOverOldSettings(env);
  } catch {
    // taken over next time; the old ones are read meanwhile
  }
  // what ran and how long, for the reminder of the session's time
  const startedAt = Date.now();
  let ran: Context | undefined;
  let command: string | undefined;
  let called: CommandDef | undefined;
  // what the journal of commands notes (core/cmdlog.ts): the arguments as typed, a hook's quick answer never
  let typed: string[] = argv;
  let quiet = false;
  // an agent's hook: its answer is never noted, a slow one is (K059: how long the hook took, for strom error)
  let hookCall = false;
  try {
    // "strom 'person list'" (one quoted word) means the same as strom person list.
    if (argv[0] && !argv[0].startsWith("-") && /\s/.test(argv[0].trim())) argv = [...argv[0].trim().split(/\s+/), ...argv.slice(1)];
    // A person at a terminal gets the guided menu; an agent, a script or the app the orientation.
    // (strom --timing alone: the menu, measured)
    if ((argv.length === 0 || (argv.length === 1 && argv[0] === "--timing")) && io.tty && !isAgent(env) && env.STROM_NONINTERACTIVE !== "1") argv = ["menu", ...argv];
    if (argv.length === 1 && (argv[0] === "--version" || argv[0] === "-v")) {
      io.stdout(json ? toJson({ version: VERSION }) : versionSaid(env, cwd, io));
      return EXIT.ok;
    }
    let resolved;
    try {
      resolved = resolveCommand(argv);
    } catch (err) {
      if (err instanceof GroupOnly) {
        const c = Context.fromOptions({ env, cwd, io, json, values: {} });
        io.stdout(groupHelpAs(err.group, { ...c.helpShown(), human: false, lang: c.uiLang(), appUrl: appUrlShown(c.settings), pointer: io.tty && !isAgent(env) }) + "\n");
        return EXIT.ok;
      }
      throw err;
    }
    const { def } = resolved;
    called = def;
    typed = resolved.rest;
    const { rest, passthrough } = def.passthrough ? splitPassthrough(resolved.rest) : { rest: resolved.rest, passthrough: [] };
    const parsed = parseOptions(def, rest, own);
    // an option typed by another name that means exactly it: taken, said in a line (never in --json's answer)
    if (parsed.readAs?.length) io.stderr(`${parsed.readAs.join(" ")}\n`);
    const v = parsed.values;
    // what writes the tree: a command that writes only with some of its options reads as any read without them
    const writes = !!def.writes && (!def.writesWith || def.writesWith({ args: parsed.positionals, opts: v }));
    // a hook's quick answer, strom error itself and a --dry-run (it writes nothing anywhere) never noted
    quiet = v.hook === true || def.path[0] === "error" || v["dry-run"] === true;
    hookCall = v.hook === true && HOOK_COMMANDS.has(def.path.join(" "));
    if (v.help) {
      // the agent's help, whoever asks (Milan, 2026-10-04: "výchozí je pro agenta"); a person at a terminal is told in a
      // line of their language how to get theirs (strom help <command> --human)
      const c = Context.fromOptions({ env, cwd, io, json, values: v });
      io.stdout(helpAs(def.path, { ...c.helpShown(), human: false, lang: c.uiLang(), appUrl: appUrlShown(c.settings), pointer: io.tty && !isAgent(env) }) + "\n");
      return EXIT.ok;
    }
    if (v.version) {
      io.stdout(json ? toJson({ version: VERSION }) : versionSaid(env, cwd, io, v));
      return EXIT.ok;
    }

    const ctx = Context.fromOptions({ env, cwd, io, json, values: v });
    // the IDs it names tell which session is the command's when its agent holds one in each of several researches
    ctx.refs = [...parsed.positionals, ...Object.values(v).flatMap((x) => (typeof x === "string" ? [x] : Array.isArray(x) ? x : []))]
      .flatMap((x) => String(x).split(",").map((y) => y.trim()))
      .filter((x) => /^[TNG]\d+$/i.test(x))
      .map((x) => `${x[0]!.toUpperCase()}${x.slice(1).padStart(4, "0")}`);
    ran = ctx;
    command = def.path.join(" ");
    // a git that keeps the person waiting in their terminal is said after a few seconds (K067: a research in iCloud,
    // git status minutes long, nothing said); never to an agent, in JSON or under a hook
    if (io.tty && process.stderr.isTTY && !json && !isAgent(env) && env.STROM_SPAWNED !== "1" && v.hook !== true) sayGitWaiting(ui(ctx.uiLang(), "ui.git.waiting"));
    // What the user does in their own terminal (a login, the seal, a plugin installed): refused to an agent here, after
    // every option is read — the agents' rules match only what follows the command's name (strom --json seal adopt
    // passed Codex's), so they are a second layer and strom the first
    refuseInJudge(env, def.path, parsed.positionals);
    // before the research is opened by anything below: opened without it, a dry run would write
    if (def.writes && v["dry-run"]) ctx.dryRun = true;
    if (def.refusesFirst) def.refusesFirst(ctx, { args: parsed.positionals, opts: v });
    // a help conversation (strom ask) reads only: strom refuses the rest itself, whatever the agent's permissions
    refuseInHelp(env, def.path, { writes: def.writes === true, dryRun: v["dry-run"] === true, options: Object.keys(v).filter((k) => v[k] !== undefined && v[k] !== false), hook: hookCall });
    if (def.person && isAgent(env) && !def.agentMay?.check(ctx, { args: parsed.positionals, opts: v })) {
      const said = (def.options ?? []).flatMap((o) => (v[o.name] === undefined || v[o.name] === false ? [] : o.type === "boolean" ? [`--${o.name}`] : [`--${o.name}`, String(v[o.name])]));
      ctx.requireHuman(def.person, ["strom", ...def.path, ...[...parsed.positionals, ...said].map(shellArg)].join(" "), def.path[0]!, undefined, { window: false });
    }
    // the command as typed, for a refusal that gives it to the person whole (a reader refused by an agent's sandbox)
    noteCall(argv);
    // A command that starts readers, in a session whose agent works in a sandbox no agent starts from (Codex's below
    // full): run by the strom that started the session, outside that sandbox — its output said here (core/relay.ts).
    // No relay alive: it goes on here, and the sandbox refuses it with what to do instead.
    // (the strom outside notes it in the journal of commands, never both)
    if (relayedCommand(env, def.path.join(" "))) {
      const code = await relayCall(env, argv, cwd, io);
      if (code !== undefined) return code;
    }
    // The PATH of the person's terminal remembered (never an agent's, a hook's, one strom started); a strom the system
    // started (a link from the Strom app, the bridge, the phone's server) gets what of it is missing — and so do the
    // agents and readers it starts (core/userpath.ts)
    if (io.tty && !isAgent(env) && env.STROM_SPAWNED !== "1" && v.hook !== true && ctx.settings.home()) {
      const remember = pathToRemember(env, ctx.settings.config.terminalPath);
      if (remember) {
        try {
          ctx.settings.config.terminalPath = remember;
          ctx.settings.save();
        } catch {
          // remembered next time
        }
      }
    }
    // the PATH as given, before it is made fuller: what the terminal strom was started from knows (the menu's goodbye)
    ctx.givenPath = pathOf(env);
    completePath(env, ctx.settings.config.terminalPath);
    // a person's own pace for a host taken as given until a command to an archive finds settings not the person's
    netTrust.ownPace = true;
    // the person's own settings folder (another than their default one, outside an agent): listed as theirs, so that an
    // agent's command there later reads its permissions (core/trust.ts) — never for a hook's quick answer
    if (!(v.hook === true)) {
      try {
        notePersonFolder(env, { cwd });
      } catch {
        // asked again next time
      }
    }
    // What is saved into a research, the user's hooks are told of (in the background).
    Tree.onCommit = (tree, ops, commit) => {
      // (never by a strom a readers' relay started outside an agent's sandbox: a hook's code is in the shared folder,
      // which that sandbox writes — core/relay.ts)
      if (!ctx.settings.config.hooks?.length || env.STROM_HOOK || env[RELAYED_ENV]) return;
      // this strom on the hook's PATH: it reads more of what was saved (strom person card P0012)
      const shared = ctx.settings.shared()?.value;
      // (turned on before strom kept their fingerprints: taken as they are, once)
      if (shared && ctx.settings.config.hooks.some((h) => !ctx.settings.config.hookPins?.[h])) {
        try {
          takeOverHooks(env, shared);
        } catch {
          // settings not to be written here: the next time
        }
      }
      const held = fireHooks(shared, ctx.settings.config, prependPath(env, shimDir(tree)), {
        interface: HOOK_INTERFACE,
        tree: { name: tree.config.name, id: tree.config.id, root: tree.root, lang: tree.lang },
        commit,
        at: new Date().toISOString(),
        events: ops.map((o) => ({ op: o.op, targets: o.targets, summary: o.summary, at: o.at, by: o.by, ...(o.reason ? { reason: o.reason } : {}) })),
      });
      // changed since the user turned it on: not started, said under the command's output — to an agent once a change
      const person = ctx.io.tty && !isAgent(env);
      for (const h of held) {
        const again = saidChanged(env, h, shared!);
        const line = ui(person ? ctx.uiLang() : "en", "ui.hook.changed", { name: h.manifest.title ?? h.name, command: `strom hook on ${h.name}` });
        if ((person || again) && !tree.notices.includes(line)) tree.notices.push(line);
      }
    };
    // Started by the Strom app: remembered quietly (it is where the results go).
    if (env.STROM_APP) noticeStromApp(ctx.settings, env);
    // The first run of another strom — a newer one, or an older one (back from a beta): what it taught the agents
    // outside the trees gets this version's text, the links lead to it.
    const last = ctx.settings.config.lastVersion;
    // never in a strom that strom started itself (a bridge, a send it writes): those would start bridges that start
    // bridges (found on Mac: an update started one hundreds of times over) — and claimed first, once. Never from the
    // sources against the person's own settings either (only with settings of its own, STROM_CONFIG_DIR: a test, a
    // live test): a candidate being made is no update (found 2026-10-04: the test suite claimed one in the developer's)
    const fromSources = installation().kind === "source" && !env.STROM_CONFIG_DIR;
    // …nor in a strom that is a guest of another installation's settings (npm's beside the installer's, the sources
    // with the person's settings): what the installer's strom set up stays its own — its channel, its links, its shims
    const guest = guestOf(ctx.settings.config.lastProgram);
    // Another channel than last time, or an older version than the last one (back from a beta): every research and the
    // settings are backed up first — before this strom opens any of them, before any migration (Milan, 2026-10-07:
    // "přechod beta ↔ produkce nikdy nepřijde o data"). Made once (strom update made it already, or another strom of
    // this version a moment ago); in any strom of this version, a bridge too (it may write what the app sends).
    const channelNow = updateChannel(env, undefined, undefined, ctx.settings.config);
    // an agent's hook (strom net web --hook, before each of its web requests; strom agents delegate --hook, before each
    // subagent call; strom agents shell --hook, before each shell command) does none of a new version's first run: it
    // answers within the hook's time and changes nothing outside the research's measurements (K059: the shell's hook
    // did all of it, every research settled and its bridge started, under the agent's time limit)
    const hook = HOOK_COMMANDS.has(command) && v.hook === true;
    // …nor in a strom its installation has updated meanwhile (a run's agent calls the version the run started with, spec
    // 037): a newer one in use is no way back — no backup "from the newer to this one", nothing of a first run that the
    // newer one would only do again (found on Windows: a backup "1.26.0-beta.92 to 1.26.0-beta.91" during a run)
    const superseded = installation().kind === "installed" && isNewer(diskVersion(env)?.version ?? VERSION, VERSION);
    // …nor in a report of a problem (strom error, spec 070): it only reads, a research and its bridge left as they are
    const report = def.path[0] === "error";
    const pending = fromSources || hook || guest || superseded || report ? undefined : pendingTransition(ctx.settings.config, VERSION, channelNow);
    if (pending && ctx.settings.home()) {
      try {
        const made = timed("start.backup", () => backupBefore(ctx, pending));
        if (made) io.stderr(`${backupSaid(ctx, made)}\n`);
      } catch (e) {
        if (!(e instanceof StromError)) throw e;
        // nothing switches: no research opened for writing, none migrated, no work started — reading, help, doctor and
        // update go on (strom update --channel <the one before> goes back); tried again at the next run
        ctx.backupFailed = e;
      }
    }
    if (ctx.backupFailed && (writes || STARTS_WORK.has(def.path.join(" ")))) throw ctx.backupFailed;
    const lastChannel = lastChannelOf(ctx.settings.config);
    const otherChannel = !!lastChannel && lastChannel !== channelNow;
    if (ctx.settings.home() && !ctx.backupFailed && (last !== VERSION || otherChannel) && env.STROM_SPAWNED !== "1" && def.path.join(" ") !== "live serve" && !fromSources && !hook && !guest && !superseded && !report) {
      // (measured: strom --timing — a first run that never ends as one, its settings not kept, is here each time)
      stepStart("start.newversion");
      // the connectors here when this strom first runs: taken over as they are — they run as before, the person
      // confirms them once (core/terms.ts); a strom new on this computer takes over none (every connector is new)
      try {
        // (read where the plugins folder is: nothing made on the disk before the setup makes it)
        const sharedNow = ctx.settings.shared()?.value;
        if (sharedNow && ctx.settings.config.hooks?.length) takeOverHooks(env, sharedNow);
        takeOverConnectors(env, sharedNow && fs.existsSync(connectorsDir(sharedNow)) ? listConnectors(sharedNow, env) : [], last === undefined);
      } catch {
        // asked again at the first look at an archive
      }
      // …and strom's own files beside the connectors (the contract, the SDK to copy) are this version's: here, as reading
      // the connectors writes nothing
      try {
        const sharedNow = ctx.settings.shared()?.value;
        if (sharedNow && fs.existsSync(connectorsDir(sharedNow))) ensurePluginsDir(sharedNow);
      } catch {
        // the next new or added connector brings them
      }
      // …and its channel: another one than last time is a change of channel (npm's: a beta installed after strom update
      // --channel stable, or an older release after --channel beta, is a choice made with npm since — taken as it is;
      // the channel before the version is noted: a release older than the last one is a way back to npm's latest)
      if (installation().kind === "npm") {
        const kept = npmChannelKept(ctx.settings.config, VERSION);
        if (kept) ctx.settings.config.npmChannel = kept;
        else delete ctx.settings.config.npmChannel;
      }
      const channel = updateChannel(env, undefined, undefined, ctx.settings.config);
      ctx.settings.config.lastVersion = VERSION;
      ctx.settings.config.lastChannel = channel;
      ctx.settings.save();
      refreshGlobal(env);
      // …and the widget on the desktop (macOS, Windows) learns this strom writes its files: index.json, even with no tree
      markWidget(env);
      // …and the links from the Strom app lead to this strom again (where strom made them on this person's yes —
      // never another installation's: one with its own settings asks)
      try {
        refreshLinks(ctx.settings.config.links, env);
      } catch {
        // strom doctor says so
      }
      // …and the researches catch up with what this version keeps (an archive's tasks that wait put aside, logged)
      for (const k of ctx.knownTrees()) {
        // a research a newer strom wrote: kept as it is — nothing settled, no bridge started for it
        if (newerTree(k.root, env)) continue;
        // another version still works there (a run, a conversation started before the update): nothing of this one's
        // written under it — its bridge renews itself once that work ends and settles the rest (spec 037)
        if (otherVersionsAtWork(k.root, VERSION).length > 0) continue;
        // …and the notes of the material a send of the app took off with no reason (1.35.0) given back, what waited with
        // them committed (first: nothing else is written unasked while the check of a write refuses it)
        try {
          settleNotesBack(Tree.open(k.root, env), nobodyAtWork);
        } catch {
          // another computer's seal, a tree at work: its bridge's start or the next write gives them back
        }
        try {
          settleArchive(Tree.open(k.root, env));
          settleWaiting(Tree.open(k.root, env));
          // …and the tasks that waited for a decision about an archive's images this version asks nobody for
          wakeSettled(Tree.open(k.root, env), ctx.settings.shared()?.value);
          followSigned(Tree.open(k.root, env), ctx.settings.shared()?.value);
          // …and images the agent's browser did not save are tried again by themselves, no more the person's at once
          settleConsentSaves(Tree.open(k.root, env));
          resumeStoppedSaves(Tree.open(k.root, env));
          // …nor what did not go just then: no browser connected, an archive that did not answer
          settlePutOff(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its next bridge or switch settles it
        }
        // …and the tasks an older strom made to say those links come first in the queue (once), then older hypotheses get
        // the links of their variants their claims say beyond doubt, the rest a task (once)
        try {
          raiseHypothesisLinkTasks(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start raises them
        }
        try {
          settleHypothesisLinks(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start settles it
        }
        // …and a write of the user alone is no reading of a source, proven needs the original record: the readers and the
        // facts an older strom counted otherwise set right (once, in one commit each; strom fixes undo puts them back)
        try {
          settleReaders(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start settles it
        }
        try {
          settleProven(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start settles it
        }
        // …and where the values came from (an imported family tree, the user): marked once, only marks (spec 066)
        try {
          settleOrigins(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start marks them
        }
        // …and the facts with their original cited, not yet verified against it: queued once (spec 065)
        try {
          settleVerify(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start queues them
        }
        // …and the words of an event with a name go to the Strom app in its note: said once
        try {
          settleEventWords(Tree.open(k.root, env), last ? { from: last } : {});
        } catch {
          // another computer's seal, a tree at work: its bridge's start says it
        }
        // …and how sure a name is: the names a record of the research's names made probable once (spec 066 P5)
        try {
          settleNameStatus(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start sets them
        }
        // …and what the person changed in the Strom app holds at once: the questions from before that would not be asked
        // now closed for them (once, backed up first; strom fixes undo app-edits puts them back)
        try {
          const done = settleAppEdits(Tree.open(k.root, env), last ? { from: last } : {});
          if (done?.backup) io.stderr(`${backupSaid(ctx, done.backup)}\n`);
        } catch {
          // another computer's seal, a tree at work: its bridge's start closes them
        }
        // …and an agent's proposals whose value proposed holds now: closed by themselves (no value written)
        try {
          settleHeldProposals(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start closes them
        }
        // …and the overlapping clips of one image the research wrote are one entry's: joined into one (once, one commit)
        try {
          settleClips(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: its bridge's start joins them
        }
        // …and the notes a send of the Strom app wrote to a fact alike (before 1.34.0): set right once (one commit)
        try {
          const done = settleNotes(Tree.open(k.root, env), last ? { from: last } : {});
          if (done?.backup) io.stderr(`${backupSaid(ctx, done.backup)}\n`);
        } catch {
          // another computer's seal, a tree at work: its bridge's start sets them right
        }
        // …and the waits for images registered already an older strom wrote as for images missing (before 1.40.0): waiting
        // for a sharper copy of them, or back in the queue where a copy came meanwhile (once, one commit, backed up first)
        try {
          const done = settleSharperWaits(Tree.open(k.root, env), last ? { from: last } : {});
          if (done?.backup) io.stderr(`${backupSaid(ctx, done.backup)}\n`);
        } catch {
          // another computer's seal, a tree at work: its bridge's start sets them right
        }
        // …and the crops of the portraits a send of the Strom app took off all at once, the app having kept none of them
        // (1215): put back once, of the same portrait, where the person has none since (one commit, backed up first)
        try {
          const done = settleCropsBack(Tree.open(k.root, env), last ? { from: last } : {});
          if (done?.backup) io.stderr(`${backupSaid(ctx, done.backup)}\n`);
        } catch {
          // another computer's seal, a tree at work: its bridge's start puts them back
        }
        // …and the agents' hooks this strom writes (their time limits, K059): in the research's settings before its next
        // conversation, also one opened in the agent's app without strom (once, one commit)
        try {
          settleAgentHooks(Tree.open(k.root, env));
        } catch {
          // another computer's seal, a tree at work: strom chat, strom run and strom agents sync write them
        }
        // …and the strom its agents' hooks and conversations start (.strom/bin) leads to this one — an older strom's, or one
        // whose mark went with the program folder an update replaced; only where a research has one, never an archive
        refreshTreeShim(k.root, env);
        // the bridges the Strom app follows go on with this version at their addresses: one of an older strom started
        // again, one the installer ended to replace the program (Windows: its files are held while it runs) back
        try {
          const running = liveRunning(k.root);
          if (running && running.version !== VERSION) startLive(k.root, env, { current: true });
          else if (!running) reviveLive(k.root, env);
        } catch {
          // its next session brings it back (reviveLive)
        }
      }
      // …and the phone's server, when the connection is on (it starts again with this version by itself; one the
      // installer ended to replace the program back) — not by the server itself, which would start a second one beside it
      if (def.path.join(" ") !== "phone serve") {
        try {
          revivePhone(env);
        } catch {
          // its next bridge brings it back
        }
      }
      stepEnd();
    }
    // the folder of the program that runs with these settings (from a strom that ran here before it was kept, once):
    // another installation that runs here later is their guest
    if (ctx.settings.home() && !ctx.backupFailed && env.STROM_SPAWNED !== "1" && !fromSources && !hook && !guest && !report && ctx.settings.config.lastProgram !== ownFolder()) {
      try {
        ctx.settings.config.lastProgram = ownFolder();
        ctx.settings.save();
      } catch {
        // kept next time
      }
    }
    const args = parsed.positionals;
    // several IDs to a show command of one record (person show P0001 P0002): each shown in turn, as strom show does
    const shows = severalRecords(def, args) ? match(["show"])?.def : undefined;
    if (!shows) checkArgs(def, args, parsed.fix, own, parsed.values, parsed.each);

    const work = async (): Promise<Result> => {
      // Never write on top of data that was changed outside strom.
      // (a command that locks only while it writes looks under the lock too: another strom may be in the middle of a write)
      if (!writes && def.tree && !hook) settleCut(() => ctx.tree());
      if (writes && def.tree) {
        const tree = ctx.tree();
        ctx.clock.add("start", performance.now());
        const check = () => ctx.clock.time("check", () => assertIntact(tree));
        def.lock === "sections" ? ctx.clock.locked((fn) => tree.withTreeLock(fn), "check", check) : check();
      }
      // a task another's session holds, or a session taken over from the one writing (spec 127): refused before the command,
      // a dry run too (fencing only reads) — it says what the real one would, never "done" where that is refused
      if (writes && def.tree && env.STROM_FOR_APP !== "1") fence(ctx.tree(), env, def.path, parsed.positionals);
      let result: Result;
      let blocked: ReturnType<typeof autoCommit>;
      // a write of the Strom app's (through the bridge, which holds the tree from its first read to its commit): the
      // research's head before it and after it, for the app to take its own write as its version only when nothing
      // came between (found: "the research has a newer version" after every file the app assigned)
      const forApp = writes && def.tree && def.lock !== "sections" && !ctx.dryRun && env.STROM_FOR_APP === "1";
      const headNow = () => {
        const root = ctx.tree().root;
        resetCache(root);
        return gitHead(root) ?? "";
      };
      const parent = forApp ? headNow() : undefined;
      if ((shows ?? def).quotes && !writes && !ctx.json) ctx.quoteTheirs();
      try {
        result = await (shows ?? def).run(ctx, { args, opts: v, ...(passthrough.length ? { extra: passthrough } : {}), ...(parsed.seq ? { seq: parsed.seq } : {}) });
        // a write of the Strom app's that wrote something (a source cited, a value reverted …): a fact it gave an
        // original is queued for its verification at once, in the same commit (spec 065 K6.2) — strom sync queues its
        // own, a command of verification decides itself what waits (a confirmation taken back is not queued again by it)
        if (forApp && def.path[0] !== "sync" && def.path[0] !== "verify" && ctx.current()?.uncommitted().length) {
          try {
            queueVerify(ctx.current()!);
          } catch {
            // the write stands; the sweep queues it at the next run
          }
        }
        // its commit is part of it: one that fails (found on Windows: _counters.json held by another program, its IDs
        // not written) takes back what the command wrote — a person or an agent running it again gets no second record
        if (writes) blocked = autoCommit(ctx, def);
        for (const fn of blocked ? [] : ctx.afterCommit.splice(0)) {
          try {
            fn();
          } catch {
            // the write stands
          }
        }
        if (parent !== undefined && !blocked && result.data && typeof result.data === "object" && !Array.isArray(result.data)) result.data = { ...(result.data as object), commit: { head: headNow(), parent } };
      } catch (err) {
        // A writing command is a transaction: on failure nothing it wrote remains.
        const t = writes ? ctx.current() : undefined;
        if (t) t.withTreeLock(() => t.rollback());
        throw err;
      }
      // the main person worked out from the lines is somebody else now (a line added, a relation found): said, once
      if (writes && def.tree && !ctx.dryRun && !blocked && ctx.current()?.written.length) {
        try {
          const t = ctx.current()!;
          const moved = followMainPerson(t);
          // a person's own command at a terminal tells them; an agent's or an unattended one leaves it to the menu
          const person = ctx.io.tty && !isAgent(env);
          if (moved) t.notices.push(mainPersonLine(t, moved, person ? t.lang : "en"));
          if (moved && person && ctx.interactive && def.path[0] !== "run") mainPersonTold(t, moved);
        } catch {
          // the write stands; the orientation says it
        }
      }
      // facts an agent wrote from images the second reader is to read as well (strom agents second): kept, said with the command
      if (writes && def.tree && !ctx.dryRun && !blocked && isAgent(env) && ctx.current()?.written.length) {
        try {
          const t = ctx.current()!;
          t.notices.push(...owedAfterWrite(t, { settings: ctx.settings, env, shared: ctx.settings.shared()?.value }));
        } catch {
          // the write stands; what is owed is found again with the next one
        }
      }
      // what it did otherwise than asked (a long note kept as several): said under its output
      const notices = [...(ctx.current()?.notices ?? [])];
      // a write another strom ended on the way left, as this one found it
      const here = ctx.current();
      const cut = here && takenBackHere(here.root);
      const words = ctx.io.tty && !isAgent(env) ? here?.lang ?? "en" : "en";
      if (here && writes && !blocked && !cut && !ctx.dryRun && fs.existsSync(unfinishedFile(here.root))) {
        // it could not be taken back before this write: it waits still, said as strom status says it
        const waits = underWay(here.root, () => here.key, words);
        if (waits?.held) notices.push(`${waits.text}\n${waits.hint}`);
      }
      if (cut && !ctx.dryRun) notices.push(takenBackSaid(cut, words));
      if (notices.length) {
        result.text = result.text ? `${result.text.replace(/\n+$/, "")}\n${notices.join("\n")}` : notices.join("\n");
        if (result.data && typeof result.data === "object" && !Array.isArray(result.data)) result.data = { ...(result.data as object), notices: [...notices] };
      }
      if (blocked) {
        // a write of the Strom app's (the bridge): a transaction as any failure — nothing of it left in data/ for every
        // write after it to stumble over (found: one send of the app left behind, the research stuck for all), the app
        // told why; an agent's stays for it to look at (strom check)
        const undone = writes && def.tree && !ctx.dryRun && env.STROM_FOR_APP === "1";
        if (undone) {
          const t = ctx.current();
          if (t) t.withTreeLock(() => t.rollback());
        }
        const first = blocked.problems[0];
        const why = first ? `${first.id ?? first.file ?? ""} ${first.message}`.trim() : "";
        const message = `${undone ? "nothing written" : "written but NOT committed"} — the check of the research found ${counted(blocked.problems.length, "problem")}${why ? `: ${why}` : ""}`;
        // The agent must notice: an uncommitted write is not part of the research yet.
        result.text = undone ? message : result.text ? `${result.text}\n${blocked.message}` : blocked.message;
        result.data = { ...(undone ? {} : ((result.data as object | undefined) ?? {})), status: undone ? "not-written" : "not-committed", code: "commit.blocked", message, problems: blocked.problems, hint: "strom check" };
        result.exitCode = EXIT.error;
      }
      // what of it is somebody else's: beside the answer, which stays as it is (core/theirs.ts)
      if (!writes && ctx.json && def.tree && ((shows ?? def).quotes || def.path[0] === "find" || def.path[0] === "query") && result.data && typeof result.data === "object" && !Array.isArray(result.data)) {
        const theirs = theirsNamed(ctx.tree(), result.data);
        if (theirs) result.data = { ...(result.data as object), theirs };
      }
      return result;
    };
    // Other strom processes may write to the same tree (other agents, a run): a writing
    // command has the tree to itself from its first read to its commit.
    let result: Result;
    try {
      result = writes && def.tree && def.lock !== "sections" ? await ctx.tree().holdTreeLock(work) : await work();
    } finally {
      // a large write left uncommitted for the agent to look at: no more one under way
      if (writes) ctx.current()?.letGo();
    }
    // what the command left for after its commit, the tree let go (its tidy): never a reason to fail
    for (const fn of ctx.afterLock.splice(0)) {
      try {
        fn();
      } catch {
        // order is never a reason to fail
      }
    }
    // a dry run says so, last, in the person's language — it reads as what would happen, never as done (found on
    // Windows: "taken back" of a dry run, nothing told it apart); an agent reads it in English, as the rest
    if (ctx.dryRun) {
      const said = ui(isAgent(env) ? "en" : ctx.uiLang(), "ui.dry.done");
      result.text = result.text?.trim() ? `${result.text.replace(/\n+$/, "")}\n\n${said}` : said;
      if (result.data && typeof result.data === "object" && !Array.isArray(result.data)) result.data = { ...(result.data as object), dryRun: true };
    }
    if (def.writes && !ctx.json && result.text) result.text = ctx.saidAgain(result.text, args);
    print(io, ctx, result);
    // the menu said it when it was first shown
    if (timingOn() && command !== "menu") io.stderr(`${timingSaid(isAgent(env) ? "en" : ctx.uiLang())}\n`);
    if (!hook) remind(io, ctx, command, Date.now() - startedAt);
    if (!quiet) journal(env, ctx.openedRoot(), command, typed, result.exitCode ?? EXIT.ok, undefined, startedAt);
    else if (hookCall) slowHook(io, env, cwd, ctx.openedRoot(), command, typed, result.exitCode ?? EXIT.ok, undefined, startedAt);
    return result.exitCode ?? EXIT.ok;
  } catch (err) {
    let lang: string | undefined;
    try {
      // an unknown command or option has no context yet: the person's language all the same — an agent (its shell, a
      // session strom started, a fetch in the background writing into the log the agent reads) the English it goes by
      if (!backgroundOf(env) && !isAgent(env)) lang = (ran ?? Context.fromOptions({ env, cwd, io, json, values: {} })).uiLang();
    } catch {
      // no language to say it in: English
    }
    // a person at a terminal who typed a command strom does not know: their help (strom help --human), or the menu —
    // an agent the catalog, as ever (found on Mac: "→ strom help" in English for a person)
    const said = err instanceof UsageError && err.code === "command.unknown" && io.tty && !isAgent(env)
      ? new UsageError(err.message, { hint: "strom help --human — or just strom: the menu", code: "command.unknown.person", params: err.params })
      : err;
    // a mistake in calling it (an option it needs, a value it does not take): its usage under it, no strom help needed
    if (said instanceof UsageError && !said.usage && called?.path.length && callMistake(said, called)) said.usage = usageOf(called, own);
    // the usage is the agent's (or a program's): a person reads the error and its hint in their language, no English
    if (said instanceof StromError && said.usage && !json && !isAgent(env)) said.usage = undefined;
    const code = printError(io, json, said, debug, lang, env, ran?.openedRoot(), (text) => ran?.saidAgain(text, argv) ?? text);
    // (never from strom ask itself: it is the help offered)
    if (!json && lang && !backgroundOf(env) && !isAgent(env) && called?.path.join(" ") !== "ask") offerHelp(io, said, lang, ran);
    remind(io, ran, command, Date.now() - startedAt);
    // the console Windows opened for a link of the app closes with strom: the error stays on the screen until Enter (K074)
    if (ran?.linkWindow && !json && !(err instanceof Cancelled) && !(ran.io.answers !== undefined && ran.io.answers.length === 0)) {
      try {
        await ran.ask(ui(lang ?? "en", "ui.enter.close"));
      } catch {
        // nobody to answer: closed as it was
      }
    }
    if (!quiet && !(err instanceof Cancelled)) journal(env, ran?.openedRoot(), command ?? called?.path.join(" ") ?? "?", command || called ? typed : argv, code, err, startedAt);
    else if (hookCall) slowHook(io, env, cwd, ran?.openedRoot(), command ?? called?.path.join(" ") ?? "?", command || called ? typed : argv, code, err, startedAt);
    return code;
  }
}


/**
 * After an error with no clear next step, a person (never an agent, a program or --json) reads in one line that their
 * agent explains it as Strom's help: strom ask --error <code> — only in a research with its agent here (an archive
 * says nothing of an agent; none when no tree is open).
 */
function offerHelp(io: IO, err: unknown, lang: string, ran: Context | undefined): void {
  if (err instanceof Cancelled || !ran) return;
  const strom = err instanceof StromError ? err : undefined;
  // an error of the system (no permission, a file held, none there) is said with its own way on (systemError)
  const system = !strom && typeof (err as { code?: unknown } | undefined)?.code === "string";
  const unclear = (!strom && !system) || (!!strom && (UNCLEAR_ERRORS.has(strom.code ?? "") || (!strom.hint && !(strom instanceof UsageError))));
  if (!unclear) return;
  try {
    if (!ran.hasTree() || stateOf(ran.tree()) !== "research") return;
  } catch {
    return;
  }
  const command = strom?.code && ERROR_CODE.test(strom.code) ? `strom ask --error ${strom.code}` : "strom ask";
  io.stderr(`${ui(lang, "ui.ask.offer", { command })}\n`);
}

/** The commands an agent's hook runs (with --hook): a quick answer, none of a new version's first run, noted only when slow. */
const HOOK_COMMANDS: ReadonlySet<string | undefined> = new Set(["net web", "agents delegate", "agents shell"]);

/**
 * A hook slower than this (its whole process, Node's start included) is noted in the journal of commands (K059): the
 * agent ends a hook at its time limit, and strom error then shows how long the hooks took on this computer.
 */
export const SLOW_HOOK_MS = 3000;

/** An agent's hook noted when it was slow: when, which, how long (its process and the command), how it ended — no event of the agent. */
function slowHook(io: IO, env: Env, cwd: string, root: string | undefined, command: string | undefined, args: readonly string[], exit: number, err: unknown, startedAt: number): void {
  const now = Date.now();
  const processMs = Math.round(now - Math.min(io.processStartedAt ?? startedAt, startedAt));
  if (processMs <= SLOW_HOOK_MS) return;
  // the research it ran in (a hook finds it by itself, ctx never opens it): strom error takes the research's own
  let tree = root;
  try {
    tree ??= findTreeUpwards(cwd);
  } catch {
    // none
  }
  journal(env, tree, command, args, exit, err, startedAt, { hook: true, processMs, always: true });
}

/**
 * A command noted in the journal of commands (strom error reads it, spec 070): one that ended with an error, and under
 * an agent every one, and strom app always (K083: whether the app was opened, and on what) — its arguments and its error's
 * message masked, never a name.
 */
function journal(env: Env, root: string | undefined, command: string | undefined, args: readonly string[], exit: number, err: unknown, startedAt: number, hook?: { hook: true; processMs: number; always: true }): void {
  if (exit === EXIT.ok && !isAgent(env) && !hook?.always && command !== "app") return;
  try {
    const m = new Masker({ key: maskKey(env), home: userHome(env), vocabulary: stromVocabulary });
    const message = err instanceof Error ? err.message : undefined;
    const code = err instanceof StromError ? err.code : undefined;
    noteCommand(env, root, {
      at: new Date().toISOString(),
      cmd: command ?? "?",
      args: m.args(args.slice(0, 40)),
      exit,
      ...(code ? { code } : {}),
      ...(message ? { error: m.text(message.slice(0, 600)) } : {}),
      ms: Date.now() - startedAt,
      ...(hook ? { hook: true as const, processMs: hook.processMs } : {}),
    });
  } catch {
    // not noted
  }
}

/**
 * Near the end of a session with a time limit (strom run), every command reminds the agent how long it has left;
 * a session the user asked to finish (strom session finish) is told to write down and close, from its next command.
 */
function remind(io: IO, ctx: Context | undefined, command: string | undefined, ranMs: number): void {
  if (!ctx || command === "session close" || command === "session finish") return;
  const session = ctx.env.STROM_SESSION;
  let root: string | undefined;
  if (session) {
    try {
      root = ctx.locateTree();
      const asked = root ? finishOf(root, session) : undefined;
      if (asked) {
        io.stderr((asked.by === "limit" ? finishLimitLine(asked.why) : FINISH_LINE) + "\n");
        return;
      }
    } catch {
      // no tree here: only the clock
    }
  }
  // before the reminders, the time left after a long step (and now and then): the agent never estimates it
  const line = clockLine(ctx.env) ?? timeLine(ctx.env, { ranMs, root, session });
  if (!line) return;
  try {
    // closed already: nothing to remind of
    if (ctx!.hasTree() && !currentSession(ctx!.tree(), ctx!.env, ctx!.refs)) return;
  } catch {
    return;
  }
  io.stderr(line + "\n");
}
