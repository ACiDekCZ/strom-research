// User configuration and setting resolution.
//
// Every setting is resolved in one order: command flag > environment variable
// > the tree (strom.json) > the user config > a derived default. Settings a
// tree can carry are marked `tree`. If a required setting is still missing,
// the caller asks the user (TTY) or fails with NeedsInputError (no TTY).

import path from "node:path";
import { configDir, defaultHome, downloadsFolder, expandHome, type DownloadsFrom, type Env } from "./paths.ts";
import { canonicalize, readJsonIfExists, writeJson } from "./json.ts";
import { detectLang, isValidLang } from "./lang.ts";
import { UsageError } from "./errors.ts";
import { DEFAULT_AGENT, PROFILES, TIERS, type Tier } from "../agents/profiles.ts";
import { ALL_EFFORTS, EFFORTS, hasEffort, RECOMMENDED_EFFORT } from "../agents/effort.ts";
import { EXCERPT_QUALITIES, EXCERPT_SCOPES, EXCERPTS_MAX_MB, OFF_LINE_CHOICES, STRATEGIES, type OffLine, type ExcerptQuality, type ExcerptScope, type Strategy, type TreeConfig } from "./model.ts";
import { TILE_WAIT_MAX_S, TILE_WAIT_MIN_S, TILE_WAIT_SUGGESTED_S } from "./browser.ts";
import { acquireLock } from "./lock.ts";
import { defaultAppUrl, isAppVersion, isStromAppOrigin, STROM_APP_BETA_URL, STROM_APP_URL } from "./stromapp.ts";
import { updateChannel } from "./update.ts";
import { EVENT_KINDS, kindsOf, normalizeKinds, type EventKind } from "./eventkinds.ts";
import { WEB_PER_HOST, WEB_SOFT } from "./metrics.ts";
import { TERMINAL_CHOICES, terminalChoices } from "./terminal.ts";
import type { BackupRecord } from "./backup.ts";
import type { ViewCalibration } from "./viewsizes.ts";
import type { KeyTuning } from "./tune.ts";
import type { TuneAnswer } from "./tuneask.ts";

/** A family tree seen on this computer: where it was, its id and name (strom.json). */
export interface SeenTree {
  root: string;
  id: string;
  name: string;
}

/** The second reader of the scans as it is kept: read back only through core/secondreader.ts, which checks it. */
export interface SecondReaderValue {
  mode: "off" | "smart" | "always";
  /** The checks (a verify task, the check of a batch from the app): as the mode says, or always by the second reader. */
  verify: "mode" | "always";
  agent?: string;
  /** "": the agent's own model. */
  model?: string;
  /** "": the agent's own effort. */
  effort?: string;
}

export interface UserConfig {
  /** Strom home: default parent of trees and shared data. */
  home?: string;
  /** Shared data (media, catalog, tools, cache); defaults to <home>/shared. */
  shared?: string;
  /** Folder holding trees; defaults to <home>. */
  trees?: string;
  /** Default research language for new trees. */
  lang?: string;
  /** Trees living outside the trees folder, remembered by `strom init <dir>`, `strom trees use` and the research's bridge or menu (K074). */
  extraTrees?: string[];
  /** The tree used when no other says which (`strom trees use`). */
  currentTree?: string;
  /**
   * The family trees seen on this computer (strom's own memory): one gone from its folder and found nowhere else is
   * said (moved?) — never another opened in its place; `strom trees remove` and `strom trees forget` take it out.
   */
  seenTrees?: SeenTree[];
  /** Default AI agent: claude, codex, antigravity, opencode, grok. */
  agent?: string;
  /**
   * The second reader of the scans (strom agents second; core/secondreader.ts): who reads a blind reading, and when a
   * second reading is asked for. Here alone, written by the person's yes: never a value of a research's own folder (its
   * strom.json is written by an agent's sandbox too) — none there turns it on or changes it.
   */
  secondReader?: SecondReaderValue;
  /** The same for one research, by its folder on this computer (its choice instead of the computer's). */
  secondReaders?: Record<string, SecondReaderValue>;
  /** Who decides the result of a task handed over, of one's own computer and of somebody else (core/handoverdecide.ts): for every research here, and for one by its folder. Here alone, never in a research. */
  handoverDecide?: { own?: "human" | "agent"; other?: "human" | "agent" };
  handoverDecides?: Record<string, { own?: "human" | "agent"; other?: "human" | "agent" }>;
  /** What a new research is: an archive (the person's own choice: the setup wizard, the settings, strom config set mode), else one with an agent. */
  mode?: "archive";
  /** The agent whose steps of the setup wizard were asked (its model, where to talk, what it may do alone…). */
  agentAsked?: string;
  /** Which GEDCOM files to write: both (default), standard, strom. */
  gedcomFor?: string;
  /** The protection of the living in a GEDCOM file going out (spec 151): full (default), initials, surname, hidden, omit. */
  gedcomLiving?: string;
  /** The Strom app version the Strom GEDCOM is for. */
  stromVersion?: string;
  /** Stories of the ancestors: yes (the default) or no. */
  stories?: string;
  /** The gate the agent working alone asks before each session (plugins/gates/<name>). */
  runGate?: string;
  /** The condition of working alone switched off by the person (`strom config set run.gate off`, B088): kept apart from runGate, so an older strom reads it as none set, never as a gate named "off". */
  runGateOff?: boolean;
  /** When the gate would not start the tasks a person starts by hand: ask (the default) or start (one line says so). */
  runGateAnyway?: string;
  /** Before the agent starts from a link of the Strom app: ask (the default) or no — the person's standing yes (spec 123). */
  runConfirm?: string;
  /** A person's pace for the images of restricted archives: "<seconds> <requests an hour>" (core/terms.ts humanPace). */
  archivePace?: string;
  /** How strom goes to a restricted archive the person decided nothing for: auto (the default), ask or manual (core/terms.ts archivesMode). */
  archiveWay?: string;
  /** A person's pace for the images the agent's browser saves: "<seconds> <requests an hour>" (core/terms.ts browserPace). */
  browserPace?: string;
  /** The browser the agent's Claude in Chrome uses on this computer, as its list of connected browsers names it (browser.name). */
  browserName?: string;
  /** Readings of documents the Strom app may ask: "<an hour> <a day>" (core/live-read.ts appReadLimits). */
  readApp?: string;
  /** Hooks told of what is saved into a research (plugins/hooks/<name>), turned on by the user. */
  hooks?: string[];
  /** What each of them was when it was turned on (core/hooks.ts hookPrint): changed since, it is not started. `said`: the change said. */
  hookPins?: Record<string, { print: string; said?: string }>;
  /** Model per tier, per agent, and its reasoning effort (model.effort): { claude: { vision: "opus" }, codex: { effort: "high" } }. */
  models?: Record<string, Partial<Record<Tier | "effort", string>>>;
  /** Size of the brief in tokens. */
  briefBudget?: number;
  /** Time limit of one `strom run` session in minutes. */
  runMinutes?: number;
  /** Runs of strom run at once in one tree (run.parallel). */
  runParallel?: number;
  /** Minutes a task's hold lasts without a sign of life of its holder (task.hold; spec 127). */
  taskHold?: number;
  /** Minutes a restricted archive's hold lasts without a request of its session (archive.hold). */
  archiveHold?: number;
  /** Minutes a run waits for a restricted archive another session holds before it stops (archive.wait). */
  archiveWait?: number;
  /** After how long images the agent's browser did not save are tried again, one time after another (browser.again). */
  browserAgain?: string;
  /** Web requests to one server in one session through an agent's own web fetch before strom refuses or asks (web.perHost). */
  webPerHost?: number;
  /** Readers of strom read at the same time (read.parallel). */
  readParallel?: number;
  /** Order of the task queue: balanced (default), depth, priority. */
  queueStrategy?: string;
  /** Work off the lines of a research of several (core/offline.ts): occasional (default), last, normal, never. */
  queueOffLine?: string;
  queueOffLineShare?: number;
  queueSuggestLines?: string;
  queueSuggestTasks?: number;
  queueSuggestPersons?: number;
  /** Days after which a closed suggestion of a line may come back (queue.suggestAgainDays; spec 183). */
  queueSuggestAgainDays?: number;
  /** The books most tasks need (spec 105): how many tasks a book needs to be offered to download (books.minTasks). */
  booksMinTasks?: number;
  /** The people one send of the Strom app adds from which What waits asks whether they came of a family tree (sync.importAsk; 0 never). */
  syncImportAsk?: number;
  /** Years either side of a date estimated from an age a search has to cover (search.ageMargin; spec 131). */
  searchAgeMargin?: number;
  /** After a session in a book on disk, the next task of that book (queue.sameBook): no (default) or yes. */
  queueSameBook?: string;
  /** Ask the user before a connector runs: off (default) or on. */
  connectorsConsent?: string;
  /** The route chosen for a connector (strom connector use): its images come directly or through the browser. */
  connectorRoutes?: Record<string, RouteChoice>;
  /** The folder the browser saves downloads into (default: the system's Downloads folder). */
  browserDownloads?: string;
  /** What the agent may do without asking: ask, auto (default) or full — see AgentPermissions. */
  agentPermissions?: string;
  /** Where the user talks with the agent: its desktop app or the terminal (unset: the app when it is installed). */
  agentWhere?: string;
  /** Conversations with Claude Code strom starts with Remote Control: on, off (default); never working alone. */
  agentRemote?: string;
  agentBrowser?: string;
  /** Claude Code's own folder (agent.claudeConfigDir; CLAUDE_CONFIG_DIR wins). */
  claudeConfigDir?: string;
  /** The agent's personal add-ons in the sessions it works alone: off (default — the research's tools only) or on. */
  agentAddons?: string;
  /** The experiment of history at the places of the trees (core/pastevents.ts): on, off (default). */
  experimentsHistory?: string;
  /** How often the experiment of history takes a session of strom run (core/pastevents.ts historyTurn): rare, sometimes (default), idle. */
  experimentsHistoryPace?: string;
  /** The history of the places with coordinates looked for by itself (core/placehistory.ts): on, off (default). */
  experimentsHistoryPlaces?: string;
  /** What the history looks for by itself (core/pastevents.ts raiseHistoryTasks): auto (default) or planned. */
  experimentsHistoryMode?: string;
  /** The history of the places and their surroundings at all (core/placehistory.ts): on, off; unset: as experimentsHistory. */
  experimentsPlaceHistory?: string;
  /** The kinds of the history's events looked for (core/eventkinds.ts): all (unset), none, "war,epidemic", "-economy,-law". */
  historyKinds?: string;
  /** Census records as a source of the research (core/census.ts): on, off (default). */
  census?: string;
  /** The history of the tree's houses looked for by itself (spec 030 part 2, core/houseauto.ts): on, off (default). */
  houses?: string;
  /**
   * When the person was asked about the history of the places (the setup, the settings, or once at the menu after an
   * update to a strom that has it — never again there, whatever the answer).
   */
  historyAsked?: string;
  /** The Strom app on this computer: the user said so ("yes") or does not want to hear of it ("no"). */
  stromApp?: string;
  /** strom-research:// links from the Strom app: the person said yes (set up) or no (never asked again; strom link on changes it). */
  links?: "yes" | "no";
  /** The shortcut on the desktop: the person said no — not asked again unasked (the setup run again asks, suggesting no). */
  shortcut?: "no";
  /** Another copy of the Strom app to open (its beta, its development) instead of https://stromapp.info/run/. */
  stromAppUrl?: string;
  /** The browser the Strom app is opened in (the one it came from, or the person's choice): chrome, edge, … */
  appBrowser?: string;
  /** The terminal strom opens its windows in (macOS): system (default), terminal, iterm2 — this computer's alone. */
  terminal?: string;
  /** Look for new versions of strom: check (default, at most once a day) or off. */
  updates?: string;
  /** The entries cut out of their scans for the Strom app: quality, whose, limit in MB. */
  excerptsQuality?: string;
  excerptsFor?: string;
  excerptsMb?: number;
  /** The main person of a tree (P…): first in the GEDCOM files, where the Strom app opens. */
  mainPerson?: string;
  /** The last look for a new version: when, and the newest one then. */
  updateCheck?: { at: string; latest: string; channel?: "beta" };
  /** When and how strom noticed the Strom app (it started strom, or it is installed from the browser). */
  stromAppSeen?: { via: string; at: string; version?: string };
  /** The version of strom that last ran here: a newer one brings what it put outside the trees up to date. */
  lastVersion?: string;
  /** The channel of that strom (beta, stable): another one than last time is a change of channel. */
  lastChannel?: "beta" | "stable";
  /**
   * The channel strom installed with npm takes for a release (strom update --channel; npm keeps no word of its tag, and
   * its beta moves to each release too): unset, the channel it was on (core/update.ts npmChannel).
   */
  npmChannel?: "beta" | "stable";
  /** The folder of that strom's program (core/self.ts ownFolder): another installation running here is its guest. */
  lastProgram?: string;
  /** The PATH of the last strom the person ran in a terminal: a strom the system starts (a link, the bridge) gets it (core/userpath.ts). */
  terminalPath?: string;
  /** The backups made before another channel or an older version (core/backup.ts), the newest last. */
  backups?: BackupRecord[];
  /** What an agent in a conversation was told to tell the user once — the stories, the Strom app, asking about the tree — and when. */
  told?: Record<string, string>;
  /** The last answer to "watch the work live in the Strom app?" when the agent was set to work alone from the menu. */
  stromAppFollow?: "yes" | "no";
  /** The sizes of scan views a calibration found, per agent and model ("claude opus"): strom media calibrate. */
  viewSizes?: Record<string, ViewCalibration>;
  /** Claude Code's transcripts of the sessions strom started read for the tuning of scan reading: on (default) or off. */
  tuneTranscripts?: string;
  /** What strom set by itself for reading scans, per agent and model ("claude opus"): core/tune.ts. */
  tuning?: Record<string, KeyTuning>;
  /** strom tunes the reading of scans by itself (only towards accuracy or fewer requests): on (default) or off. */
  tuneAuto?: string;
  /** A person's answers to the questions about the reading of scans of an agent and model (core/tuneask.ts): [key][kind]. */
  tuneAnswers?: Record<string, Record<string, TuneAnswer>>;
  /** Minutes the bridge (strom live) runs on with nobody asking it before it ends by itself; 0: never (default 120). */
  liveIdleMinutes?: number;
  /** browser.tileWait: seconds a viewer's tiles are waited for while they still come (unset: 30 s, as before). */
  browserTileWait?: number;
  /** devices.mode: off — the phone's server is the phone's page alone; on or unset (the default): also the gateway of other devices (core/devices.ts). */
  devicesMode?: string;
}

/** A route chosen for a connector: when, and from where (a terminal, or a command without one — an agent or the app). */
export interface RouteChoice {
  via: "direct" | "browser";
  at: string;
  by: string;
}

/**
 * What the agent may do without asking the user:
 *   ask   what the tree's permissions allow; anything else it asks about
 *   auto  what they allow; anything else the agent CLI's own review decides, asking only when it is risky (default)
 *   full  everything but what the tree's permissions deny
 * A run without a person (strom run) never asks: under ask and auto it does what the tree allows and nothing else.
 */
export type AgentPermissions = "ask" | "auto" | "full";
export const PERMISSION_LEVELS: readonly AgentPermissions[] = ["ask", "auto", "full"];
/** Earlier names of the levels, still understood. */
const PERMISSION_ALIASES: Record<string, AgentPermissions> = { list: "auto", bypass: "full" };

export type Source = "flag" | "env" | "config" | "tree" | "default" | "detected";

export interface Resolved<T> {
  value: T;
  source: Source;
}

export interface Flags {
  home?: string | undefined;
  shared?: string | undefined;
  trees?: string | undefined;
  lang?: string | undefined;
  agent?: string | undefined;
  model?: string | undefined;
  budget?: string | undefined;
  minutes?: string | undefined;
}

/**
 * The brief's room in real tokens (`tokens()` of brief.ts). It was 25 000 when a token was counted as 3.5 characters,
 * i.e. about 87 500 characters; a brief in a language with diacritics takes 1.6–1.9 characters a token, so the same
 * room is about 55 000 — what is saved comes from a smaller brief, never from cutting one that used to fit (P3).
 */
export const DEFAULT_BUDGET = 55_000;
export const DEFAULT_RUN_MINUTES = 60;
/** The holds' times (task.hold, archive.hold, archive.wait; spec 127 K5): 30 minutes unless set, from 5 minutes to 24 hours. */
export const DEFAULT_HOLD_MINUTES = 30;
export const HOLD_MIN_MINUTES = 5;
export const HOLD_MAX_MINUTES = 24 * 60;
export type HoldKey = "task.hold" | "archive.hold" | "archive.wait";

/**
 * A time of the holds as typed: minutes ("30"), or with a unit ("45m", "2h", "1h30m"); its minutes, or undefined when it
 * says no time. The range is checked apart (checkValue).
 */
export function parseDuration(raw: string): number | undefined {
  const v = raw.trim().toLowerCase().replace(",", ".");
  if (/^\d+(?:\.\d+)?$/u.test(v)) return Number(v);
  const m = /^(?:(\d+(?:\.\d+)?)\s*h(?:ours?)?)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in(?:utes?)?)?)?$/u.exec(v);
  if (!m || (m[1] === undefined && m[2] === undefined)) return undefined;
  return Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0);
}
/** browser.again: an hour, six hours and a day after a try that saved nothing; then the images are the person's. */
export const DEFAULT_SAVE_AGAIN = "1h 6h 24h";
const SAVE_AGAIN_MAX_MINUTES = 30 * 24 * 60;

/** The times of browser.again as typed ("1h 6h 24h": one to ten, each from 5 minutes to 30 days) in minutes; undefined: none. */
export function parseSaveAgain(raw: string): number[] | undefined {
  const list = raw.trim().split(/[\s,;]+/u).filter(Boolean).map(parseDuration);
  return list.length >= 1 && list.length <= 10 && list.every((n) => n !== undefined && n >= HOLD_MIN_MINUTES && n <= SAVE_AGAIN_MAX_MINUTES) ? (list as number[]) : undefined;
}
/** How often the experiment of history takes a session of strom run, from the most often (core/pastevents.ts historyTurn). */
export const HISTORY_PACES = ["sometimes", "rare", "idle"] as const;
export type HistoryPace = (typeof HISTORY_PACES)[number];
/** What the history looks for by itself (experiments.historyMode, spec 171): auto (default) or planned — only what is planned. */
export const HISTORY_MODES = ["auto", "planned"] as const;
export type HistoryMode = (typeof HISTORY_MODES)[number];
export const DEFAULT_HISTORY_PACE: HistoryPace = "sometimes";
/** Readers of strom read at the same time: the default, and the most one research may set (each reader is an agent process). */
export const DEFAULT_READ_PARALLEL = 5;
export const READ_PARALLEL_MAX = 10;
/** Runs of strom run at once in one tree (run.parallel, spec 126): conversations are not counted. */
export const DEFAULT_RUN_PARALLEL = 3;
export const RUN_PARALLEL_MAX = 10;

/** The word of run.gate that switches the condition of working alone off (kept as runGateOff, never as a gate's name). */
export const GATE_OFF = "off";
/** How strom goes to a restricted archive the person decided nothing for (archive.way), from the mildest to the strictest. */
export const ARCHIVE_WAYS = ["auto", "ask", "manual"] as const;
export type ArchiveWaySetting = (typeof ARCHIVE_WAYS)[number];

/**
 * Minutes the bridge (strom live) runs on with nobody asking it and nobody working in the tree, then ends by itself
 * (live.idleMinutes; 0: never). Two hours by default (K063, B-K046c: a bridge left running costs the computer a little
 * all the same, its CPU and its memory; 0 the default from 1.29.0 until then); a value stored, 0 too, stays.
 */
export const DEFAULT_LIVE_IDLE_MINUTES = 120;
/** The other choice the Strom app offers beside never (/status live.idleChoices): ended after two hours with nobody asking. */
export const LIVE_IDLE_AFTER_MINUTES = 120;
/** What the Strom app offers for live.idleMinutes: never by itself, or after two hours (/status live.idleChoices). */
export const LIVE_IDLE_CHOICES = [0, LIVE_IDLE_AFTER_MINUTES] as const;
/** The most minutes live.idleMinutes takes from the Strom app (POST <token>/live): a week. */
export const LIVE_IDLE_MAX_MINUTES = 7 * 24 * 60;

/** One setting: where it can live and how it is checked. */
export interface SettingDef {
  key: string;
  env: string;
  /** Can a tree carry its own value (strom.json)? */
  tree: boolean;
  kind: "path" | "lang" | "agent" | "model" | "number" | "choice" | "version" | "person" | "url" | "plugin" | "views" | "tuned" | "pace" | "limits" | "kinds" | "duration" | "durations" | "text";
  /** The values a "choice" allows. */
  choices?: readonly string[];
  description: string;
  /** Left out of the lists of settings (strom config where while unset, help): set only when strom says so for a need. */
  hidden?: boolean;
}

/** occasional: one task off the lines in so many sessions (queue.offLineShare). */
export const OFF_LINE_SHARE = 10;
/** A line proposed for a branch off the lines from so many open tasks, or so many people (queue.suggestTasks, queue.suggestPersons). */
export const SUGGEST_TASKS = 10;
export const SUGGEST_PERSONS = 5;
/** A suggestion of a new line closed by the person (or a branch kept off the lines) comes back no sooner than after so many days (queue.suggestAgainDays; spec 183). */
export const SUGGEST_AGAIN_DAYS = 30;
export const SUGGEST_AGAIN_DAYS_MAX = 365;
/** A book is offered to download by hand once so many tasks need it (books.minTasks; spec 105). */
export const BOOKS_MIN_TASKS = 5;
/** books.minTasks at most (a whole number). */
export const BOOKS_MIN_TASKS_MAX = 999;
/** Years either side of a date estimated from an age that a search has to cover (search.ageMargin; spec 131). */
export const AGE_MARGIN = 5;
/** What waits asks whether a send of the Strom app came of a family tree once it added so many people (sync.importAsk; 1127). */
export const IMPORT_ASK = 20;
/** search.ageMargin at most (a whole number of years). */
export const AGE_MARGIN_MAX = 30;

export const SETTINGS: SettingDef[] = [
  { key: "home", env: "STROM_HOME", tree: false, kind: "path", description: "folder with the trees and shared data" },
  { key: "shared", env: "STROM_SHARED", tree: false, kind: "path", description: "shared data: scans, catalog, tools (default <home>/shared)" },
  { key: "trees", env: "STROM_TREES", tree: false, kind: "path", description: "folder holding the trees (default <home>)" },
  { key: "lang", env: "STROM_LANG", tree: true, kind: "lang", description: "research language: the agent talks and writes in it" },
  { key: "agent", env: "STROM_AGENT", tree: true, kind: "agent", description: "AI agent doing the research: claude, codex, antigravity, opencode, grok" },
  ...TIERS.map((t): SettingDef => ({
    key: `model.${t}`,
    env: t === "lead" ? "STROM_MODEL" : `STROM_MODEL_${t.toUpperCase()}`,
    tree: true,
    kind: "model",
    description: {
      lead: "model of the main researcher (default: the agent's own)",
      vision: "model for handwriting and scans — never weaker than lead",
      text: "model for print, catalogues, web pages",
      cheap: "model for mechanical work",
    }[t],
  })),
  // (kept per agent beside its models; checked against the agent's own levels where the agent is known) — read from
  // the config files only (the user's or the tree's), no variable: a higher level uses up a plan's limits sooner, so
  // raising it is the user's decision (as agent.addons on)
  { key: "model.effort", env: "", tree: true, kind: "model", description: "reasoning effort of the agent's model in the sessions strom starts (Codex, Claude Code, Antigravity, Grok): medium recommended — in a test it read old handwriting as well as high, for about three quarters of the cost and two thirds of the time; a higher one uses up a plan's limit sooner. Unset: the agent's own settings (Codex: its config.toml); only you raise it" },
  { key: "brief.budget", env: "STROM_BRIEF_BUDGET", tree: true, kind: "number", description: `size of the brief in tokens (default ${DEFAULT_BUDGET})` },
  { key: "run.minutes", env: "STROM_RUN_MINUTES", tree: true, kind: "number", description: `time limit of one \`strom run\` session (default ${DEFAULT_RUN_MINUTES})` },
  // This computer's, from the config file only: more runs at once spend the agent's plan sooner — raised by the person
  // alone (as web.perHost); lowering it is anyone's.
  { key: "run.parallel", env: "", tree: false, kind: "number", description: `runs of \`strom run\` at once in one family tree — the whole queue and each line's own (strom run --research) together; conversations are not counted (default ${DEFAULT_RUN_PARALLEL}, 1 to ${RUN_PARALLEL_MAX}; each run spends the agent's plan: they add up) — only you raise it` },
  // This computer's (the user config alone, as run.gate and archive.pace): on a research shared over a network disk the
  // value of whoever judges a hold decides (spec 127 K5.2).
  { key: "task.hold", env: "", tree: false, kind: "duration", description: `how long a task stays held by the session working on it without a sign of life (a command of strom, its run or conversation alive): then the next one who wants it takes it over (default ${DEFAULT_HOLD_MINUTES} minutes; minutes or with a unit, 45m, 2h; ${HOLD_MIN_MINUTES} min to 24 h; this computer's). An older strom beside this one holds no task: its sessions are judged by its run and its writes` },
  { key: "archive.hold", env: "", tree: false, kind: "duration", description: `how long an archive that restricts automated access stays held by the session using it without a request to it: then another may use it (default ${DEFAULT_HOLD_MINUTES} minutes; minutes or with a unit, 45m, 2h; ${HOLD_MIN_MINUTES} min to 24 h; this computer's). An older strom beside this one holds no archive: it is kept to the archive's pace by the limiter alone` },
  { key: "archive.wait", env: "", tree: false, kind: "duration", description: `how long a run waits for an archive that restricts automated access while another session holds it, when no other work is left: then it stops (default ${DEFAULT_HOLD_MINUTES} minutes; minutes or with a unit, 45m, 2h; ${HOLD_MIN_MINUTES} min to 24 h; this computer's)` },
  { key: "read.parallel", env: "", tree: true, kind: "number", description: `readers of \`strom read\` at the same time, 1 to ${READ_PARALLEL_MAX} (default ${DEFAULT_READ_PARALLEL}): --parallel of the command, else the tree's, else yours — the same readers and requests, only sooner; fewer when the agent's usage runs out too fast. Counted for the computer: every reading here (any research, any session) shares as many readers at once, a reader waits for a free one` },
  // Read from the config files only (the user's or the tree's) — no variable: more requests to one server is the
  // user's decision (as model.effort higher); lowering it is anyone's.
  { key: "web.perHost", env: "", tree: true, kind: "number", description: `web requests to one site (its mirrors with it) in one session through an agent's own web fetch (default ${WEB_PER_HOST}; past ${WEB_SOFT} they go slower and the agent builds a connector): past it a run refuses and a conversation asks you, and more pages of that site go through strom fetch with a connector — only you raise it. Counted for the computer too: the requests to the site of every session here within the last run.minutes count against it` },
  // Read from the config file only, changed by the user alone: the gate decides what working alone spends.
  { key: "run.gate", env: "", tree: false, kind: "plugin", description: "a condition on the agent working alone: the gate (plugins/gates/<name>) strom asks before each session of strom run — go on, wait or stop; its name, then what it is given (strom gate list; e.g. claude-usage 10: the Claude subscription's daily ration, 10 points in hand; claude-usage 10 --cap 95: and never past 95 % of the week, before every session of every run, no “start anyway”) — only you set it. Runs side by side on this computer ask it one at a time (the next once the session the gate let go has begun), and a plan limit one run meets holds every run of that agent here until it resets. off: none is asked and nothing watches the use — work started from the Strom app starts at once, on and on too (every research on this computer; only you, in your own terminal; back: strom config unset run.gate)" },
  // Read from the config file only, changed by the user alone: a standing "start anyway" past the gate's answer.
  { key: "run.gate.anyway", env: "", tree: false, kind: "choice", choices: ["ask", "start"], description: "when the gate run.gate would not start the tasks a person starts by hand (strom run in their terminal, a link of the Strom app): ask (default — “start anyway?”) or start (started without the question, one line says so) — the agent working on and on by itself (--loop, --until), an agent's own strom run and a script keep to the gate as before, and no cap of the gate (--cap) is ever gone past; every research on this computer; only you set it" },
  // Read from the config file only, changed by the user alone: a standing yes to the agent's subscription or credit.
  { key: "run.confirm", env: "", tree: false, kind: "choice", choices: ["ask", "no"], description: "the question before the agent starts from a link of the Strom app (a conversation, a task, the work on the queue, a conflict left to the agent, the identification of places, the history of a house): ask (default — said and asked in the terminal) or no (started at once, one line says so; what says a price in money — save the history of a house asked for, its estimate one line —, a consent, a deletion, a request sent and the gate run.gate still ask; an agent's own command is never let through) — every research on this computer; only you set it, in your terminal or the Strom app on this computer" },
  // Read from the config file only, changed by the user alone: how fast strom may take images of an archive whose
  // terms restrict automation, slowly — with the user's permission, else by default (core/terms.ts).
  { key: "archive.pace", env: "", tree: false, kind: "pace", description: "a person's pace for the images of an archive whose terms restrict automated access, taken slowly: seconds between two images, then requests to the archive an hour, its catalogue counted too (default \"10 120\"; auto: the default) — the service's own pace stays the slowest; one archive's own: strom allow host <host> --pace/--per-hour — only you set it" },
  // Read from the config file only; milder (ask → auto, manual → anything) by the user alone, stricter by anyone.
  { key: "archive.way", env: "", tree: false, kind: "choice", choices: ARCHIVE_WAYS, description: "how strom takes the images of an archive whose terms restrict automated access (or are not known) where you decided nothing for it: auto (default — slowly through strom, else through the agent's browser, else by hand: the first way the archive lets, without a question; by hand where it wants its own consent first or names AI tools it keeps out), ask (a question for each archive) or manual (by hand only) — your decision for one archive goes first: strom allow archive <host> --way slow|browser|manual; an agent may only make it stricter" },
  // Read from the config file only, changed by the user alone: how fast the agent's browser saves the images of an
  // archive only a person's browser goes to, once the user allowed it "through the browser" (core/terms.ts browserPace).
  { key: "browser.pace", env: "", tree: false, kind: "pace", description: "a person's pace for the images the agent's browser saves at an archive only a person's browser goes to, once you allowed it \"through the browser\": seconds between two images (a small random part on top of each), then images from the archive an hour, every session and research on this computer counted together, then images in a row and the pause after them in seconds (default \"5 120 20 180\": at most 20 in a row, then 3 minutes; in a row 0: no such limit; auto: the default) — one archive's own: strom allow host <host> --pace/--per-hour/--burst — — never faster than the archive's own pace, never more an hour than its own cap; past the hour the agent works on other things and goes on later — only you set it" },
  { key: "browser.again", env: "", tree: false, kind: "durations", description: `after how long images the agent's browser did not save are tried again, one time after another, each counted from the try before (default "${DEFAULT_SAVE_AGAIN}"; one to ten times, each from 5 minutes to 30 days; auto: the default) — meanwhile the task is put aside and comes back by itself; only when the last try saves nothing either does it wait for you` },
  // Read from the config file only, changed by the user alone (their answer in What waits sets it too): which browser
  // the agent drives when several are connected and none is this computer's — another's may be somebody's at work.
  { key: "browser.name", env: "", tree: false, kind: "text", description: "the browser the agent uses through Claude in Chrome when several are connected and none is on this computer, as its list of connected browsers names it (default: none — the agent asks, or a task waits for the answer in What waits, which sets it) — only you set it" },
  { key: "read.app", env: "", tree: false, kind: "limits", description: "readings of documents the Strom app may ask (its \"Read a document\"; each reader costs as one of strom read): at most so many an hour, then so many a day (default \"20 60\"; auto: the default) — one at a time, three more queued; never in an archive — only you raise it" },
  { key: "queue.strategy", env: "STROM_QUEUE_STRATEGY", tree: true, kind: "choice", choices: STRATEGIES, description: "order of the task queue: balanced (default — nearest ancestors first, spread over the lines, nothing taken forever), depth (stay on one line), priority (strict priority)" },
  { key: "queue.offLine", env: "STROM_QUEUE_OFFLINE", tree: true, kind: "choice", choices: OFF_LINE_CHOICES, description: "work off the lines of a research with several (a task of no line about people none of its lines reaches — a side branch — that helps no line: no hypothesis or conflict of a line, not joining people to the tree, no --helps): occasional (default — now and then one, the nearest to a line first: one in queue.offLineShare; at once when the lines have nothing to do), last (taken only once the lines have nothing to do), normal (by priority, as the lines' work), never (not taken; a session at work goes on). A branch's own choice wins: strom offline set" },
  { key: "queue.offLineShare", env: "", tree: true, kind: "number", description: `with queue.offLine occasional: one task off the lines in so many sessions (default ${OFF_LINE_SHARE}, a whole number from 2)` },
  { key: "queue.suggestLines", env: "", tree: true, kind: "choice", choices: ["yes", "no"], description: "a line proposed for a branch off the lines that grows (What waits for you, the Strom app): yes (default), no" },
  { key: "queue.suggestTasks", env: "", tree: true, kind: "number", description: `the open tasks of a branch off the lines from which a line is proposed for it (default ${SUGGEST_TASKS}; again only at twice as many after an answer)` },
  { key: "queue.suggestAgainDays", env: "", tree: true, kind: "number", description: `days after which a suggestion of a new line the person closed (an end of the tree no line covers, a branch kept off the lines) may come back — and only once it grew to twice as much or reached further: default ${SUGGEST_AGAIN_DAYS}, a whole number from 1 to ${SUGGEST_AGAIN_DAYS_MAX}` },
  { key: "queue.sameBook", env: "", tree: true, kind: "choice", choices: ["no", "yes"], description: "after a session in a book that is on disk, the next task of the same book first (at most 5 sessions in a row in one book; the person's own turn, the lines and the work off the lines still go first): no (default — the agent is only told which other tasks need the book) or yes" },
  { key: "search.ageMargin", env: "", tree: true, kind: "number", description: `years either side of a date estimated from an age (ABT 1761: born about 1761 by the age at death) that the images searched should cover: the agent is told when they do not (search add, session close, task done), never refused — default ${AGE_MARGIN}, a whole number from 1 to ${AGE_MARGIN_MAX}; more for older books, where ages were given loosely` },
  { key: "books.minTasks", env: "", tree: true, kind: "number", description: `how many tasks a book needs to be offered to download by hand (strom task books, the Strom app's "Speed up by downloading"): default ${BOOKS_MIN_TASKS}, a whole number from 1 to ${BOOKS_MIN_TASKS_MAX}` },
  { key: "queue.suggestPersons", env: "", tree: true, kind: "number", description: `the people of a branch off the lines from which a line is proposed for it (default ${SUGGEST_PERSONS}; again only at twice as many after an answer)` },
  { key: "gedcom.for", env: "STROM_GEDCOM_FOR", tree: true, kind: "choice", choices: ["both", "standard", "strom"], description: "GEDCOM files written: both (default), standard (any program), strom (the Strom app)" },
  { key: "gedcom.living", env: "STROM_GEDCOM_LIVING", tree: true, kind: "choice", choices: ["full", "initials", "surname", "hidden", "omit"], description: "the living in a GEDCOM file going out (strom export gedcom --out, --living without a mode): full (all their details), initials (initials and the year of birth), surname (the surname alone), hidden (no name), omit (not in the file at all); unset: a file going out initials, as the Strom app's outputs, the files of output/ full — set and not full: strom export gedcom writes a protected output/tree-<mode>.ged beside the full files too (never in the history)" },
  { key: "stories", env: "STROM_STORIES", tree: true, kind: "choice", choices: ["yes", "no"], description: "stories of the ancestors for the family, written from the facts: yes (default — strom proposes one once a person's life is told by records), no — the user is told when the research starts and may say no" },
  { key: "stories.sources", env: "STROM_STORIES_SOURCES", tree: true, kind: "choice", choices: ["yes", "no"], description: "before a story is written, a search beyond the registers — newspapers, directories, military, land and court records, graves, the history of the place — so the story can tell more, every word still on a record: yes (default, while stories are on), no (the story from what the research found)" },
  { key: "stories.history", env: "STROM_STORIES_HISTORY", tree: true, kind: "choice", choices: ["yes", "no"], description: "the history of the places (experiments.history) in the stories: the events of their time at the ancestors' places, each with its source, told as the background of the life — never as what the person did: yes (default, while the history is on), no (the stories without it); an approved story is never rewritten for it" },
  { key: "sync.edits", env: "STROM_SYNC_EDITS", tree: true, kind: "choice", choices: ["conflict", "user"], description: "your edits in the Strom app (or another program's file) to a fact a record proves, where the research changed it since the app loaded it or it is not certain what you saw there (a file taken in for you, one that does not say what the app had loaded): conflict (default — the research keeps the record's, a conflict for you to decide) or user (your edit wins, the record's fact is withdrawn with the reason). What you saw in the app, changed and sent yourself holds at once with either" },
  { key: "sync.importAsk", env: "", tree: true, kind: "number", description: `the people one send of the Strom app adds with no mark of an import (an older app's) from which What waits asks whether they came of a family tree taken over — an import or a merge in the app — and not of your own edits (strom sync as-import): default ${IMPORT_ASK}, a whole number, 0 never` },
  // Read from the config files only (the user's or the tree's) — no variable: turning it off is the user's decision.
  { key: "sync.review", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "what the Strom app sends: off (default — written at once: additions, the leads corrected, what you changed of a value you saw; a conflict for you to decide where the research changed it since; strom sync undo takes a send back) or on (each send waits for your word: the menu's What waits for you) — an archive writes always" },
  // Read from the config files only (the user's or the tree's) — no variable: what a reading again asks of the person is theirs.
  { key: "read.sourceTask", env: "", tree: true, kind: "choice", choices: ["ask", "always", "never"], description: "a source read again from its original that differs from its transcript in a matter of fact both its readers are sure of: ask (default — no task, the reading kept beside the source, said to differ and not verified until you decide: now with the agent, into the queue, or just keep it; a transcript you confirmed: set aside for your review or just keep it — strom source reading S…, the Strom app; a task of the source not ended takes nothing until then), always (a task to hold the two against each other at once, or the source's task not ended takes the places; a transcript you confirmed: a wording with the new places proposed to you for review, never a task of the agent's) or never (kept beside the source, said not verified, no task)" },
  // Read from the config files only (the user's or the tree's) — no variable: letting the agent decide is the user's decision.
  { key: "hypotheses.decide", env: "", tree: true, kind: "choice", choices: ["person", "agent"], description: "who decides the hypotheses (the uncertain links between people) and the tasks to look at again after a change of the tree: agent (default where nothing is set — the agent decides once a cited record points to one variant; a branch of 10 or more people off the tree only with two sources and no objection, else it proposes; the marked tasks it keeps, rewords, drops or merges in its run, each undone with strom task review --undo — your own tasks and what it is not sure of it only proposes; it never changes your decision) or person (the agent proposes, you decide in What waits for you; back to it: strom config set hypotheses.decide person) — only you let the agent decide where person is set (strom setup recommends agent); a value set for the hypotheses before holds for the tasks too; an archive: nobody decides" },
  // Read from this computer's settings only (core/handoverdecide.ts; --for-tree too) — no variable, nothing of a
  // research's strom.json: letting the agent decide is the user's decision on this computer.
  { key: "handover.decide.own", env: "", tree: false, kind: "choice", choices: ["human", "agent"], description: "who decides the result of a task handed over to another computer of yours: human (default — you take it in) or agent (an agent looks at it first and strom writes what it is sure of as one change, undone with strom task undo; the rest waits for you; it costs the agent's usage). Kept on this computer only (--for-tree: for this research here), never with the research; agent is set only by you, in your own terminal or for one research in the Strom app on this computer, human by anybody" },
  { key: "handover.decide.other", env: "", tree: false, kind: "choice", choices: ["human", "agent"], description: "the same for a result of somebody else: human (default) or agent — a person who may be one of the tree already always waits for you, and so does every new person, family and detail not compared with a scan" },
  { key: "main.person", env: "STROM_MAIN_PERSON", tree: true, kind: "person", description: "the main person of the tree (P…): first in the GEDCOM files — the Strom app opens on them (default: worked out from the lines: the person the most of them lead to — descended from a line's focus, or its focus — the nearest one; lines with nobody in common: the first line's focus)" },
  { key: "excerpts.quality", env: "STROM_EXCERPTS_QUALITY", tree: true, kind: "choice", choices: EXCERPT_QUALITIES, description: "the entries cut out of their scans in the file for the Strom app (output/tree-strom.ged): small (1000 px, grey — half the size), normal (default, 1200 px), sharp (1600 px)" },
  { key: "excerpts.for", env: "STROM_EXCERPTS_FOR", tree: true, kind: "choice", choices: EXCERPT_SCOPES, description: "whose entries get their image in the Strom app: none (the file without images), line (the ancestors), family (default: the ancestors and their families), connected (anyone linked to them), all (every source with an excerpt: the entries nobody cites too, where they still fit under excerpts.mb, the cited never made smaller for them)" },
  { key: "excerpts.mb", env: "STROM_EXCERPTS_MB", tree: true, kind: "number", description: `limit of all the images in one file for the Strom app, MB (default ${EXCERPTS_MAX_MB}): over it they are made smaller, then the farthest from the research left out; with excerpts.for all, the entries nobody cites only where there is room — strom says so` },
  { key: "strom.version", env: "STROM_APP_VERSION", tree: true, kind: "version", description: "version of the Strom app the Strom GEDCOM is for (set by the app)" },
  { key: "connectors.consent", env: "STROM_CONNECTORS_CONSENT", tree: false, kind: "choice", choices: ["off", "on"], description: "off (default): connectors run without asking — paced by strom, only to their hosts; on: each needs the user's yes, in their terminal, to it and to each archive host" },
  { key: "browser.tileWait", env: "", tree: false, kind: "number", hidden: true, description: `seconds at most a script that saves from an archive's viewer (OpenSeadragon) through the browser waits for the viewer's tiles while they still come, ${TILE_WAIT_MIN_S} to ${TILE_WAIT_MAX_S} (${TILE_WAIT_SUGGESTED_S} suggested) — for a browser that draws the tab slowly (about a frame a second), whose images otherwise end "tiles did not all come in 30 s"; the script answers "strom-wait" meanwhile and is run again. Unset (default): 30 s` },
  // Read from the user's config file only — no variable, no flag, no tree: turned on by the person alone in their own
  // terminal (an agent is refused without a window, commands/setup.ts devicesDecision); off is anyone's and is stored as
  // nothing. Hidden while it is tried: nothing says it but strom config where once it is on.
  { key: "devices.mode", env: "", tree: false, kind: "choice", choices: ["on", "off"], description: "the phone's server is also the gateway of the Strom app on other devices of the home network (a phone, a tablet, another computer): on (default) — the app for the devices, paired with a key of their own, everything between them encrypted; off — the phone's page alone. Turned off by anyone, on again by the person alone in their own terminal; off keeps the devices paired" },
  { key: "browser.downloads", env: "STROM_BROWSER_DOWNLOADS", tree: false, kind: "path", description: "the folder your browser saves downloads into (default: the system's Downloads folder) — strom takes a connector's images over from there" },
  // Read from the config file only — no variable, no flag, no tree: nothing an agent can set.
  { key: "agent.permissions", env: "", tree: false, kind: "choice", choices: PERMISSION_LEVELS, description: "what the agent may do without asking you: ask (what the tree allows; anything else it asks), auto (default: what the tree allows; anything else the agent's own review decides, asking only when risky), full (everything but what the tree denies) — only you raise it" },
  { key: "agent.where", env: "STROM_AGENT_WHERE", tree: false, kind: "choice", choices: ["app", "terminal"], description: "where you talk with the agent: app (its desktop app — the easiest), terminal (its CLI) — unset: the app when it is installed" },
  { key: "agent.browser", env: "", tree: true, kind: "choice", choices: ["archives", "always"], description: "browser tools (Claude in Chrome) for the Claude Code sessions strom starts: archives (default) — only in a research whose connectors fetch through the browser, or with an archive only a person's browser goes to allowed “through the browser”, for their sites; always — in every session, for the sites of the research's archives (a conversation asks about others) — only you turn it on" },
  { key: "agent.remote", env: "", tree: false, kind: "choice", choices: ["on", "off"], description: "the conversations with Claude Code strom starts in the terminal (strom chat, strom run --interactive) with Remote Control: on — follow and steer them from claude.ai or the Claude app on your phone; off (default) — only you turn it on. Never working alone (strom run without --interactive): Claude Code has no Remote Control for a session nobody talks to" },
  { key: "agent.claudeConfigDir", env: "CLAUDE_CONFIG_DIR", tree: false, kind: "path", description: "Claude Code's own folder — its login (the subscription), settings and conversations — for every Claude Code strom starts (strom run, strom chat, the gate claude-usage) and what strom reads of it there; e.g. the folder of a second subscription. Unset: ~/.claude. The variable CLAUDE_CONFIG_DIR wins over it. Claude Code only" },
  // Read from the config files only (the user's or the tree's) — no variable: turning them on is the user's decision.
  { key: "agent.addons", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "the agent's personal add-ons (its skills, plugins, MCP servers, memory) when it works alone (strom run, the readers of strom read): off (default — it loads the research's tools only; the Strom app's connection and the browser work on) or on (as in a conversation, which loads them always) — Claude Code and Codex; Grok without what it takes in of the other agents (their skills, MCP servers, hooks) and its memory, its own skills and plugins kept (it has no switch for them); only you turn it on" },
  // Read from the config files only — no variable: the person alone turns it on (a search spends the agent's time and
  // the plan), for every research on this computer or for one (strom.json, both ways); off is anyone's.
  { key: "experiments.history", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "the history of the regions of the tree's places (wars, epidemics, censuses, changes of the state), looked for now and then between the sessions of the family research (experiments.historyPace): on or off (unset: off; the first setup suggests on) — only you turn it on, for every research on this computer or with --for-tree for one (a tree's own value wins both ways); the places' own history is experiments.placeHistory" },
  { key: "experiments.placeHistory", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "the history of a place of the tree and its surroundings (fires, floods, battles nearby, the parish, the school): on — looked for when you ask for a place (strom history place L…, the Strom app's person card), by itself only with experiments.historyPlaces; off — never, not even when asked (unset: as experiments.history) — only you turn it on, for every research on this computer or with --for-tree for one (a tree's own value wins both ways)" },
  // Which kinds of events: the user's config for every research, a tree's strom.json for one (its own wins both ways);
  // a kind added is the person's alone (it spends sessions), a kind left out anyone's.
  { key: "history.kinds", env: "", tree: true, kind: "kinds", description: `the kinds of events the history looks for, in the regions (experiments.history) and at the places (experiments.placeHistory, with the events of the tree's own sources): all (default), none, the kinds looked for ("war,epidemic") or all but some ("all,-economy,-law"); the kinds: ${EVENT_KINDS.join(", ")} — only the person adds a kind, in their terminal, for every research on this computer or with --for-tree for one (a tree's own value wins both ways); what was found already stays until strom history align hides it` },
  // The places' own history by itself: the user's config turns it on (the person alone, in the terminal), a tree's
  // strom.json may only turn it off.
  { key: "experiments.historyPlaces", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "the history of each place of the tree with coordinates and its surroundings, looked for by itself one place at a time at the pace of the history (experiments.historyPace), the places of the most people first, while experiments.placeHistory is on: on or off (unset: off) — only you turn it on, for every research on this computer or with --for-tree for one (a tree's own value wins both ways)" },
  // What the history looks for by itself: the tree's strom.json both ways, else the user's config; planned is anyone's
  // (it only spends less), auto again the person's alone (spec 171 O1).
  { key: "experiments.historyMode", env: "", tree: true, kind: "choice", choices: HISTORY_MODES, description: "what the history looks for by itself: auto (default — the regions, their gaps and, with experiments.historyPlaces, the places, at the pace of the history) or planned (only what is planned: strom history plan, the Strom app's Plan; the places of the facts are still mapped to their regions) — planned is anyone's, auto again only yours, for every research on this computer or with --for-tree for one (a tree's own value wins both ways)" },
  // How often: the user's config, a tree's strom.json only less often; more often than before is the person's alone.
  { key: "experiments.historyPace", env: "", tree: true, kind: "choice", choices: HISTORY_PACES, description: "how often the history of the places takes a session when the agent works alone (strom run): sometimes (default — about every 5th session), rare (about every 10th) or idle (only when the family research has nothing to do); a region a session just worked at goes first — only you make it more often; a tree may only make it less often" },
  // Read from the config files only — no variable, no flag: the person alone turns it on (the menu's settings, the Strom
  // app, a terminal), for every research on this computer or for one (strom.json, both ways); off is anyone's.
  // the person's switch alone (like census): an agent never turns it on — sorting spends the plan and changes the tree
  { key: "intake.auto", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "files sent to the research — a batch of the Strom app or a phone once whole, a single file of the app, material the person adds (strom intake): off (default — nothing of an agent starts by itself: the files wait in the material unsorted until the person asks: the app's Sort by agent…, strom input batch done --sort, strom intake --sort) or on (tasks for the agent: a batch's sorting tasks of about 25 files each, taken up first; an intake task for a file; a task to read the scan of a source). Turned on by the person alone" },
  { key: "sort.confirm", env: "", tree: true, kind: "choice", choices: ["ask", "no"], description: "the question before files of the material are sorted by readers of the research (strom material sort, the person's ask): ask (default — the person's yes to the paid readings before every sort) or no (sorted at once on the person's own ask, no question about the readings; never by itself, a run nobody watches still asks) — for this tree with --for-tree, else every research on this computer; only you set it, in your terminal or the Strom app on this computer" },
  { key: "census", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "census records as a source of the research: a household in one year shows who lived with whom and where each came from — tasks of kind census and the method's page for them (most archives only show their census sheets: they come by hand, as a screenshot, a task waiting for its images; nothing promises them fetched): on or off (unset: off) — only you turn it on (the menu's settings, the Strom app, strom config set census on in a terminal), for every research on this computer or with --for-tree for one (a tree's own value wins both ways); the agent may propose it once (strom census propose); off is anyone's" },
  { key: "houses", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "the history of the tree's houses looked for by itself: a municipality's skeleton (its lordship, parish, land registers, maps) once, then the houses where the direct ancestors lived long enough over a hundred years ago, a few at a time after the family research (one house the person asks for comes on top whatever this is: strom house request): on or off (unset: off) — only you turn it on (the menu's settings, the Strom app, strom config set houses on in a terminal), for every research on this computer or with --for-tree for one (a tree's own value wins both ways); off is anyone's — the houses' tasks raised by themselves are set aside, back once on" },
  { key: "houses.look", env: "", tree: true, kind: "choice", choices: ["on", "off"], description: "with the history of the houses, also their look: a task of a house's look after its research, only where its look check says there is more to find (material nobody read, a picture of the municipality that seems to show it, a source that describes the building more) or material is given to a researched house: on (default) or off (the look stays as the house's research wrote it)" },
  // Read from the config files only — no variable, no flag: the person alone turns it on (the Strom app, a terminal), off is anyone's.
  { key: "regions.auto", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "frames of people and houses on photos (spec 188): off (default — frames only by hand, or the person's Find people and houses on a photo) or on (the agent proposes frames of the people and houses on the photos of the material: in the same task that sorts them, with intake.auto on, and in the same reading of a sort — strom material sort, --what says otherwise; a file sorted as a photo by hand gets a task of its own; a photo looked at once is not looked at again unasked. Proposals only, nothing assigned). Turned on by the person alone" },
  { key: "read.together", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "more questions in one reading (spec 212): off (default) or on (before a book is read, strom read shows at most 4 more tasks waiting for the same book and years; the agent asks their questions in the same reading, and each task gets a search of its own). Little or nothing is saved in all: a reading with four more questions takes longer and costs about a sixth more. Tried with Claude, Opus 5.6, effort medium. An agent never turns it on: the person's decision (a terminal, or the Strom app on this computer); off is anyone's" },
  { key: "houses.privatePictures", env: "", tree: true, kind: "choice", choices: ["off", "on"], description: "pictures of a house for private use (spec 145 T15): off (default — only a picture under a free licence is taken in) or on (a picture of the house anywhere on the web is taken in too, its licence unknown: marked private — the research's own outputs carry it with its source, what goes out to others only its link; robots.txt and each site's pace hold as ever). Turned on by the person alone" },
  { key: "mode", env: "", tree: false, kind: "choice", choices: ["research", "archive"], description: "what a new research on this computer is: research (default — an agent works on it; while none is here it waits for one, kept as an archive) or archive (the data come from the Strom app, no agent — the person's choice: the setup wizard asks it with an agent here, the menu's settings) — a research's own: strom mode" },
  { key: "updates", env: "STROM_UPDATES", tree: false, kind: "choice", choices: ["check", "off"], description: "look for new versions of strom: check (default — at most once a day, one small file from the project's releases; strom says so, strom update installs it) or off" },
  { key: "strom.app", env: "", tree: false, kind: "choice", choices: ["yes", "no"], description: "you use the Strom app: yes (strom says which file to import into it), no (strom never mentions it) — unset: strom notices it itself" },
  { key: "app.browser", env: "STROM_APP_BROWSER", tree: false, kind: "choice", choices: ["chrome", "edge", "brave", "opera", "firefox", "chromium"], description: "the browser strom opens the Strom app in — the one its tree came from (strom keeps it), or yours: chrome, edge, brave, opera, firefox, chromium (another Chromium: Vivaldi, Arc). The Strom app installed from a browser always comes first (from this one when it is installed from several); without one, a tab of this browser — unset: of the default browser when the app reaches strom from it, else of the first such browser here" },
  // This computer's alone (never a research's strom.json: a research is packed and shared, its folder would choose the
  // program that runs) and never from a link; fixed values only, each a fixed bundle ID (core/terminal.ts).
  { key: "terminal", env: "STROM_TERMINAL", tree: false, kind: "choice", choices: TERMINAL_CHOICES, description: "the terminal strom opens its windows in (a link from the Strom app, a conversation handed over): system (default: what opens .command files), terminal, iterm2 — macOS; one not installed: the system's (said in the window). Windows: the system's default terminal application decides" },
  // Measured, never typed: strom media calibrate (a person starts it) keeps it per agent and model; unset: the defaults.
  { key: "views.size", env: "", tree: false, kind: "views", description: "the size of the scan views for the research's agent and model: find (a whole image, to find an entry; default 1400 px) and read (a half, a crop, a reader's view; default what the model takes) — set by strom media calibrate, which a person starts; strom config unset views.size returns to the defaults" },
  { key: "tune.transcripts", env: "STROM_TUNE_TRANSCRIPTS", tree: false, kind: "choice", choices: ["on", "off"], description: "the transcripts Claude Code keeps on this computer of the sessions strom started, read to tune how scans are read (the context cleared, files opened again, what each reader cost): on (default — only the tokens of each request, the names of the tools and the files read, never the conversation; nothing leaves this computer) or off (nothing read)" },
  { key: "tune.auto", env: "STROM_TUNE_AUTO", tree: false, kind: "choice", choices: ["on", "off"], description: "strom tunes how scans are read by itself, from what it measured of the reading: on (default — only towards accuracy or fewer requests to an archive: a book read worse shown bigger, smaller batches, whole images first where an archive's limit was reached, no parts a portal has none sharper; each said with its reason, logged, back to the default once not needed) or off (nothing changed by itself, what it set not used)" },
  // Measured and set by strom itself (tune.auto), never typed: shown with their reason; unset returns to the default.
  { key: "reading.batch", env: "", tree: false, kind: "tuned", description: "how many scans are read in one batch (by a delegate, the agent itself, a reader of strom read) and how many views one call of strom media view gives — default about 6 scans, 24 views; strom makes it smaller by itself when the context clears or readers end without a result; strom config unset reading.batch returns to the default" },
  { key: "reading.views", env: "", tree: false, kind: "tuned", description: "after how many views a reader stops and reports (the agent reading itself writes down and goes on) — default about 30; strom makes it smaller by itself from the context it measured; strom config unset reading.views returns to the default" },
  { key: "live.idleMinutes", env: "", tree: false, kind: "number", description: `minutes the bridge to the Strom app (strom live) runs on while nobody asks it anything and nobody works in the tree, then it ends by itself; ${DEFAULT_LIVE_IDLE_MINUTES} (the default): after two hours; 0: it never ends by itself — only strom live stop (or the Strom app's switch) ends it. A value stored stays; a bridge running takes a new one within a minute` },
  { key: "strom.app.url", env: "STROM_APP_URL", tree: false, kind: "url", description: "another copy of the Strom app to open instead of {appUrl} — e.g. its development (http://127.0.0.1:8080/); installed from a browser, that copy opens as its own app" },
];

/** Fields of the stored settings whose key is not the field name. */
const FIELDS: Record<string, string> = {
  "brief.budget": "briefBudget",
  "run.minutes": "runMinutes",
  "run.parallel": "runParallel",
  "task.hold": "taskHold",
  "archive.hold": "archiveHold",
  "archive.wait": "archiveWait",
  "read.parallel": "readParallel",
  "web.perHost": "webPerHost",
  "gedcom.for": "gedcomFor",
  "gedcom.living": "gedcomLiving",
  "strom.version": "stromVersion",
  "queue.strategy": "queueStrategy",
  "queue.offLine": "queueOffLine",
  "queue.offLineShare": "queueOffLineShare",
  "queue.suggestLines": "queueSuggestLines",
  "queue.suggestTasks": "queueSuggestTasks",
  "queue.suggestPersons": "queueSuggestPersons",
  "queue.suggestAgainDays": "queueSuggestAgainDays",
  "queue.sameBook": "queueSameBook",
  "books.minTasks": "booksMinTasks",
  "sync.importAsk": "syncImportAsk",
  "search.ageMargin": "searchAgeMargin",
  "connectors.consent": "connectorsConsent",
  "browser.downloads": "browserDownloads",
  "browser.tileWait": "browserTileWait",
  "devices.mode": "devicesMode",
  "agent.permissions": "agentPermissions",
  "agent.where": "agentWhere",
  "agent.remote": "agentRemote",
  "agent.browser": "agentBrowser",
  "agent.claudeConfigDir": "claudeConfigDir",
  "agent.addons": "agentAddons",
  "experiments.history": "experimentsHistory",
  "experiments.historyPace": "experimentsHistoryPace",
  "experiments.historyPlaces": "experimentsHistoryPlaces",
  "experiments.historyMode": "experimentsHistoryMode",
  "experiments.placeHistory": "experimentsPlaceHistory",
  "history.kinds": "historyKinds",
  "strom.app": "stromApp",
  "strom.app.url": "stromAppUrl",
  "app.browser": "appBrowser",
  "main.person": "mainPerson",
  "excerpts.quality": "excerptsQuality",
  "excerpts.for": "excerptsFor",
  "excerpts.mb": "excerptsMb",
  "run.gate": "runGate",
  "run.gate.anyway": "runGateAnyway",
  "run.confirm": "runConfirm",
  "archive.pace": "archivePace",
  "archive.way": "archiveWay",
  "browser.pace": "browserPace",
  "browser.name": "browserName",
  "browser.again": "browserAgain",
  "read.app": "readApp",
  "tune.transcripts": "tuneTranscripts",
  "tune.auto": "tuneAuto",
  "live.idleMinutes": "liveIdleMinutes",
};

/** Environment variables that are not settings but steer strom. */
export const OTHER_ENV: { env: string; description: string }[] = [
  { env: "STROM_TREE", description: "the tree to work on (a folder or a tree name)" },
  { env: "STROM_CONFIG_DIR", description: "where the user config and seal keys live" },
  { env: "STROM_NONINTERACTIVE", description: "1 = never ask, fail with needs-input instead" },
  { env: "STROM_DOCUMENTS", description: "the Documents folder, where strom suggests its home (default: the system's; on a Mac whose Documents iCloud keeps, the home folder instead)" },
  { env: "STROM_APP", description: "set by the Strom app when it starts strom (or an agent for it): strom then knows the app is there" },
];

/**
 * A setting's description as it is said here: {appUrl} the copy of the Strom app strom opens when strom.app.url says
 * none — the channel's (defaultAppUrl: the beta its beta, the releases stromapp.info) (B1-g).
 */
export function settingDescription(def: SettingDef, env: Env): string {
  return def.description.replace(/\{appUrl\}/g, defaultAppUrl(env));
}

export function settingDef(key: string): SettingDef {
  const def = SETTINGS.find((s) => s.key === key);
  if (!def) throw new UsageError(`unknown setting "${key}"`, { hint: `settings: ${SETTINGS.filter((s) => !s.hidden).map((s) => s.key).join(", ")}` });
  return def;
}

export function configFile(env: Env): string {
  return path.join(configDir(env), "config.json");
}

export function loadUserConfig(env: Env): UserConfig {
  return readJsonIfExists<UserConfig>(configFile(env)) ?? {};
}

export function saveUserConfig(env: Env, cfg: UserConfig): void {
  writeJson(configFile(env), cfg);
}

function asPath(value: string, env: Env): string {
  return path.resolve(expandHome(value, env));
}

/** An address of a copy of the Strom app the bridge lets in (strom.app.url): its pages on the web, its beta, a copy on this computer. */
function isAppAddress(v: string): boolean {
  try {
    return isStromAppOrigin(new URL(v).origin);
  } catch {
    return false; // not an address
  }
}

/** The Strom app's pages on the web strom names as its addresses: the releases stromapp.info only (production says nothing of a beta), the beta its beta too. */
export function appWebPages(env: Env): string {
  return updateChannel(env) === "beta" ? `${STROM_APP_BETA_URL} · ${STROM_APP_URL}` : STROM_APP_URL;
}

/**
 * strom.app.url that says no address of the Strom app — typed (`set`: strom config set), in the variable STROM_APP_URL
 * (`env`), or in the settings however it got there (`config`: written by hand): refused, with what is an address of it
 * and how to put it right — in the person's language (ui.error.config.app-url…). The app's pages on the web it names go
 * by the channel: the releases name stromapp.info only (production says nothing of a beta, B1-d), the beta its beta too;
 * a copy on this computer (its development) both.
 */
export function appUrlInvalid(raw: string, how: "set" | "env" | "config", env: Env): UsageError {
  const web = appWebPages(env);
  const allowed = `the Strom app: ${web}, or a copy on this computer http://127.0.0.1:<port>/`;
  const fix = how === "config" ? "\nset it right: strom config set strom.app.url <address> — or remove it: strom config unset strom.app.url" : how === "env" ? "\nthe variable STROM_APP_URL set right, or removed" : "";
  const code = "config.app-url";
  return new UsageError(`invalid strom.app.url "${raw}": no address of the Strom app`, { hint: allowed + fix, code, params: { value: raw, web }, hintCode: how === "set" ? code : `${code}.${how}` });
}

/** Check and normalise a value for a setting; throws a UsageError with the allowed values. */
export function checkValue(def: SettingDef, raw: string, resolvePath: (p: string) => string, env: Env = {}): string | number {
  const v = raw.trim();
  switch (def.kind) {
    case "path":
      return resolvePath(v);
    case "lang": {
      const code = v.toLowerCase();
      if (!isValidLang(code)) throw new UsageError(`invalid language code "${raw}"`, { hint: "use a code like cs, en, de" });
      return code;
    }
    case "agent": {
      const id = v.toLowerCase();
      if (!PROFILES[id]) throw new UsageError(`unknown agent "${raw}"`, { hint: Object.keys(PROFILES).join(", ") });
      return id;
    }
    case "model":
      if (!v) throw new UsageError("the model name is empty");
      if (v.startsWith("-")) throw optionLikeModel(def.key, raw);
      if (def.key === "model.effort" && !ALL_EFFORTS.includes(v.toLowerCase())) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: `${RECOMMENDED_EFFORT} (recommended), ${ALL_EFFORTS.filter((e) => e !== RECOMMENDED_EFFORT).join(", ")}` });
      return def.key === "model.effort" ? v.toLowerCase() : v;
    case "choice": {
      const c = def.key === "agent.permissions" ? (PERMISSION_ALIASES[v.toLowerCase()] ?? v.toLowerCase()) : v.toLowerCase();
      // the terminal: what this system takes (macOS its terminals, elsewhere the system's alone)
      const choices = def.key === "terminal" ? terminalChoices() : def.choices;
      if (!choices?.includes(c)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: choices?.join(", ") });
      return c;
    }
    case "pace": {
      // seconds between two images, then requests to the archive an hour (its catalogue counted too): "10 120" — or auto, the default
      if (v.toLowerCase() === "auto") return "auto";
      // the agent's browser: so many in a row and the pause after them may follow ("5 120 20 180"; in a row 0: none)
      if (def.key === "browser.pace") {
        const b = /^(\d+(?:\.\d+)?)\s+(\d+)(?:\s+(\d+)\s+(\d+(?:\.\d+)?))?$/u.exec(v);
        if (!b || Number(b[1]) < 0.25 || !(Number(b[2]) >= 1) || (b[3] !== undefined && Number(b[3]) > 0 && Number(b[4]) < 1))
          throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: 'seconds between two images (at least 0.25), images from one archive an hour, then — if given — images in a row and the pause after them in seconds (at least 1): "5 120 20 180" (in a row 0: no such limit) — or auto' });
        return [b[1], b[2], b[3], b[4]].filter((x) => x !== undefined).map(Number).join(" ");
      }
      const m = /^(\d+(?:\.\d+)?)\s+(\d+)$/u.exec(v);
      if (!m || Number(m[1]) < 0.25 || !(Number(m[2]) >= 1)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: 'seconds between two images (at least 0.25), then requests to the archive an hour, its catalogue counted too: "10 120" — or auto' });
      return `${Number(m[1])} ${Number(m[2])}`;
    }
    case "limits": {
      // so many an hour, then so many a day: "20 60" — or auto, the default
      if (v.toLowerCase() === "auto") return "auto";
      const m = /^(\d+)\s+(\d+)$/u.exec(v);
      if (!m || Number(m[1]) > Number(m[2])) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: 'so many an hour, then so many a day (not fewer than an hour\'s): "20 60" — 0 0: none; or auto' });
      return `${Number(m[1])} ${Number(m[2])}`;
    }
    case "plugin":
      // its name, then what it is given: "claude-usage 10"
      if (!/^[a-z0-9][a-z0-9-]*(\s+\S+)*$/.test(v)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: 'a plugin\'s name (lowercase letters, digits and dashes), then what it is given, e.g. "claude-usage 10"' });
      return v.split(/\s+/).join(" ");
    case "text":
      if (!v || [...v].length > 200) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: "a name, at most 200 characters" });
      return v.normalize("NFC");
    case "person":
      if (!/^[Pp]\d{4,}$/.test(v)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: "a person's ID, e.g. P0009 (strom find <name>)" });
      return v.toUpperCase();
    case "url":
      // A copy of the Strom app the bridge lets in (core/live.ts) — the bridge's address goes to it.
      if (!isAppAddress(v)) throw appUrlInvalid(raw, "set", env);
      return v;
    case "version":
      // as the app says it to the bridge (its header): its betas too
      if (!isAppVersion(v)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: "a version like 3.9.0 or 3.10.0-beta.6" });
      return v;
    case "views":
      throw new UsageError(`${def.key} is measured, not set: strom media calibrate`, { hint: "strom media calibrate (a person starts it: paid readings of the research's own records) · strom config unset views.size returns to the defaults" });
    case "kinds":
      return normalizeKinds(v, def.key);
    case "tuned":
      throw new UsageError(`${def.key} is set by strom itself from the reading of scans, not typed`, { hint: `strom media calibrate --report says why · strom config unset ${def.key} returns to the default` });
    case "durations": {
      if (v.toLowerCase() === "auto") return "auto";
      if (!parseSaveAgain(v)) throw new UsageError(`invalid ${def.key} "${raw}"`, { hint: `one to ten times, each from 5 minutes to 30 days: "${DEFAULT_SAVE_AGAIN}" — or auto` });
      return v.split(/[\s,;]+/u).filter(Boolean).join(" ").toLowerCase();
    }
    case "duration": {
      const n = parseDuration(v);
      const range = `from ${HOLD_MIN_MINUTES} minutes to 24 hours`;
      if (n === undefined || !(n >= HOLD_MIN_MINUTES && n <= HOLD_MAX_MINUTES))
        throw new UsageError(`${def.key} is a time ${range}: minutes (30) or with a unit (45m, 2h) — not "${raw}"`, {
          hint: `strom config set ${def.key} ${DEFAULT_HOLD_MINUTES} (the default) — allowed ${HOLD_MIN_MINUTES} to ${HOLD_MAX_MINUTES} minutes`,
          code: "config.duration",
          params: { key: def.key, value: raw, min: String(HOLD_MIN_MINUTES), max: String(HOLD_MAX_MINUTES) },
        });
      return Math.round(n * 100) / 100;
    }
    case "number": {
      const n = Number(v);
      // the bridge's idle time: whole minutes, 0 for never
      if (def.key === "live.idleMinutes") {
        if (!v || !Number.isInteger(n) || n < 0) throw new UsageError(`${def.key} is a whole number of minutes, 0 or more`, { hint: `minutes with nobody asking the bridge before it ends (${DEFAULT_LIVE_IDLE_MINUTES}, the default: two hours; 0: never by itself) — strom config set live.idleMinutes ${LIVE_IDLE_AFTER_MINUTES}` });
        return n;
      }
      // years either side of an estimated date: its range said for 0 and a word too, as for 31
      if (def.key === "search.ageMargin" && (!Number.isInteger(n) || n < 1 || n > AGE_MARGIN_MAX))
        throw new UsageError(`${def.key} is a whole number of years from 1 to ${AGE_MARGIN_MAX}`, { hint: `years either side of a date estimated from an age — strom config set search.ageMargin ${AGE_MARGIN} --for-tree` });
      // the people of a send asked about: a whole number, 0 never
      if (def.key === "sync.importAsk") {
        if (!v || !Number.isInteger(n) || n < 0) throw new UsageError(`${def.key} is a whole number, 0 or more`, { hint: `the people a send of the Strom app adds before What waits asks whether they came of a family tree; 0: never — strom config set sync.importAsk ${IMPORT_ASK} --for-tree` });
        return n;
      }
      if (!Number.isFinite(n) || n <= 0) throw new UsageError(`${def.key} must be a positive number`);
      if (def.key === "queue.offLineShare" && (!Number.isInteger(n) || n < 2)) throw new UsageError(`${def.key} is a whole number from 2`, { hint: `one task off the lines in so many sessions — strom config set queue.offLineShare ${OFF_LINE_SHARE}` });
      if ((def.key === "queue.suggestTasks" || def.key === "queue.suggestPersons") && !Number.isInteger(n)) throw new UsageError(`${def.key} is a whole number from 1`);
      if (def.key === "queue.suggestAgainDays" && (!Number.isInteger(n) || n > SUGGEST_AGAIN_DAYS_MAX))
        throw new UsageError(`${def.key} is a whole number of days from 1 to ${SUGGEST_AGAIN_DAYS_MAX}`, { hint: `days before a closed suggestion of a line may come back — strom config set queue.suggestAgainDays ${SUGGEST_AGAIN_DAYS} --for-tree` });
      if (def.key === "books.minTasks" && (!Number.isInteger(n) || n > BOOKS_MIN_TASKS_MAX))
        throw new UsageError(`${def.key} is a whole number from 1 to ${BOOKS_MIN_TASKS_MAX}`, { hint: `the tasks a book needs to be offered to download — strom config set books.minTasks ${BOOKS_MIN_TASKS} --for-tree` });
      if (def.key === "browser.tileWait" && (!Number.isInteger(n) || n < TILE_WAIT_MIN_S || n > TILE_WAIT_MAX_S))
        throw new UsageError(`${def.key} is a whole number of seconds from ${TILE_WAIT_MIN_S} to ${TILE_WAIT_MAX_S}`, { hint: `strom config set browser.tileWait ${TILE_WAIT_SUGGESTED_S} · back to 30 s: strom config unset browser.tileWait` });
      if (def.key === "run.parallel" && (!Number.isInteger(n) || n > RUN_PARALLEL_MAX)) throw new UsageError(`${def.key} is a whole number from 1 to ${RUN_PARALLEL_MAX}`, { hint: `runs at once in one family tree — strom config set run.parallel ${DEFAULT_RUN_PARALLEL}` });
      if (def.key === "read.parallel" && (!Number.isInteger(n) || n > READ_PARALLEL_MAX)) throw new UsageError(`${def.key} is a whole number from 1 to ${READ_PARALLEL_MAX}`, { hint: `readers at the same time — strom config set read.parallel ${DEFAULT_READ_PARALLEL}` });
      return def.key === "brief.budget" || def.key === "web.perHost" ? Math.max(1, Math.round(n)) : n;
    }
  }
}

/** A model that would be an option of the agent's command line (begins with "-"): refused, with how to clear it. */
function optionLikeModel(key: string, value: string, inTree?: boolean): UsageError {
  return new UsageError(`${key} "${value}" begins with "-": it would be an option of the agent's command line, never a model`, {
    hint: `strom config unset ${key}${inTree ? " --for-tree" : ""} (or strom config set ${key} <model>)`,
  });
}

/** Where a setting is stored in the user config or in strom.json. */
export function readStored(store: UserConfig | TreeConfig | undefined, key: string, agent: string): string | number | undefined {
  if (!store) return undefined;
  if (key.startsWith("model.")) return store.models?.[agent]?.[key.slice(6) as Tier];
  const v = (store as Record<string, unknown>)[FIELDS[key] ?? key];
  return typeof v === "string" || typeof v === "number" ? v : undefined;
}

/**
 * The history of the regions and of the places as the stores hold them: the tree's own value both ways, else the
 * user's; a layer whose experiments.placeHistory is unset follows its own experiments.history (K8.7: the history on
 * before the two were apart meant both). Unset: off.
 */
export function historySwitches(user: UserConfig | undefined, tree: TreeConfig | undefined): { regions: boolean; places: boolean } {
  const places = (store: UserConfig | TreeConfig | undefined) => readStored(store, "experiments.placeHistory", "") ?? readStored(store, "experiments.history", "");
  return {
    regions: (readStored(tree, "experiments.history", "") ?? readStored(user, "experiments.history", "")) === "on",
    places: (places(tree) ?? places(user)) === "on",
  };
}

/** Census records as a source (spec 106) as the stores hold them: the tree's own value both ways, else the user's. Unset: off. */
export function censusSwitch(user: UserConfig | undefined, tree: TreeConfig | undefined): boolean {
  return (readStored(tree, "census", "") ?? readStored(user, "census", "")) === "on";
}

/** The history of the houses by itself (spec 030 part 2) as the stores hold it: the tree's own value both ways, else the user's. Unset: off. */
export function housesSwitch(user: UserConfig | undefined, tree: TreeConfig | undefined): boolean {
  return (readStored(tree, "houses", "") ?? readStored(user, "houses", "")) === "on";
}

/** Write (or with undefined, remove) a setting in a store. */
export function writeStored(store: UserConfig | TreeConfig, key: string, agent: string, value: string | number | undefined): void {
  const s = store as Record<string, unknown> & { models?: Record<string, Record<string, string>> };
  if (key.startsWith("model.")) {
    const tier = key.slice(6);
    const models = (s.models ??= {});
    const forAgent = (models[agent] ??= {});
    if (value === undefined) delete forAgent[tier];
    else forAgent[tier] = String(value);
    if (Object.keys(forAgent).length === 0) delete models[agent];
    if (Object.keys(models).length === 0) delete s.models;
    return;
  }
  const field = FIELDS[key] ?? key;
  if (value === undefined) delete s[field];
  else s[field] = value;
}

export class Settings {
  readonly env: Env;
  readonly flags: Flags;
  config: UserConfig;
  /** The config as it was read: save() writes only what changed since. */
  private baseline: UserConfig;

  constructor(env: Env, flags: Flags, config?: UserConfig) {
    this.env = env;
    this.flags = flags;
    this.config = config ?? loadUserConfig(env);
    this.baseline = structuredClone(this.config);
  }

  /** Read the config file again (another strom process may have changed it). */
  reload(): void {
    this.replace(loadUserConfig(this.env));
  }

  /** Take these values in place: whoever holds `config` sees them. */
  private replace(next: UserConfig): void {
    const cur = this.config as Record<string, unknown>;
    for (const k of Object.keys(cur)) delete cur[k];
    Object.assign(cur, next);
    this.baseline = structuredClone(this.config);
  }

  private flagOf(key: string): string | undefined {
    if (key === "model.lead") return this.flags.model;
    if (key === "brief.budget") return this.flags.budget;
    if (key === "run.minutes") return this.flags.minutes;
    return (this.flags as Record<string, string | undefined>)[key];
  }

  /**
   * Resolve any setting: flag > env > tree > user config. Undefined when none
   * of them has it (the caller applies its default). Model keys resolve for
   * `agent` (default: the resolved agent).
   */
  resolve(key: string, tree?: TreeConfig, agent?: string): Resolved<string | number> | undefined {
    const def = settingDef(key);
    if (key === "agent") return this.agent(tree);
    const who = agent ?? (def.kind === "model" ? this.agent(tree).value : "");
    const check = (raw: string) => checkValue(def, raw, (p) => asPath(p, this.env), this.env);
    const flag = this.flagOf(key);
    if (flag) return { value: check(flag), source: "flag" };
    const env = def.env ? this.env[def.env] : undefined;
    if (env) return { value: check(env), source: "env" };
    if (def.tree) {
      const t = readStored(tree, key, who);
      if (t !== undefined) return { value: t, source: "tree" };
    }
    // the condition switched off is kept apart from its name (runGateOff)
    if (key === "run.gate" && this.runGateOff()) return { value: GATE_OFF, source: "config" };
    const u = readStored(this.config, key, who);
    if (u !== undefined) return { value: def.kind === "path" ? asPath(String(u), this.env) : u, source: "config" };
    return undefined;
  }

  /** Home, or undefined when nothing is configured (the caller asks). */
  home(): Resolved<string> | undefined {
    return this.resolve("home") as Resolved<string> | undefined;
  }

  suggestedHome(): string {
    return defaultHome(this.env);
  }

  shared(): Resolved<string> | undefined {
    const r = this.resolve("shared") as Resolved<string> | undefined;
    if (r) return r;
    const home = this.home();
    return home ? { value: path.join(home.value, "shared"), source: "default" } : undefined;
  }

  trees(): Resolved<string> | undefined {
    const r = this.resolve("trees") as Resolved<string> | undefined;
    if (r) return r;
    const home = this.home();
    return home ? { value: home.value, source: "default" } : undefined;
  }

  /** Research language: flag > STROM_LANG > the tree > the user's default > detected from the system. */
  lang(tree?: TreeConfig): Resolved<string> {
    return (this.resolve("lang", tree) as Resolved<string> | undefined) ?? { value: detectLang(this.env), source: "detected" };
  }

  /** Which agent does the research: flag > STROM_AGENT > tree > user > default. */
  agent(tree?: TreeConfig): Resolved<string> {
    // Flags and env are not checked here: `strom run` says which agents it can
    // drive (it also knows the test runner "script").
    const r = this.agentAsSaid(tree);
    // Gemini CLI ended for personal accounts (2026): Google's agent is Antigravity now.
    return r.value === "gemini" ? { ...r, value: "antigravity" } : r;
  }

  private agentAsSaid(tree?: TreeConfig): Resolved<string> {
    const f = this.flags.agent;
    if (f) return { value: f.toLowerCase(), source: "flag" };
    const env = this.env.STROM_AGENT;
    if (env) return { value: env.toLowerCase(), source: "env" };
    if (tree?.agent) return { value: tree.agent, source: "tree" };
    if (this.config.agent) return { value: this.config.agent, source: "config" };
    return { value: DEFAULT_AGENT, source: "default" };
  }

  /** Model per tier for an agent: profile defaults < user config < tree < env < flag. */
  models(agent: string, tree?: TreeConfig): Partial<Record<Tier, string>> {
    const out: Partial<Record<Tier, string>> = { ...(PROFILES[agent]?.models ?? {}) };
    for (const t of TIERS) {
      const r = this.resolve(`model.${t}`, tree, agent);
      // goes on to the agent's command line (a session's, a reader's outside every sandbox): never as an option of it,
      // wherever it was written (the research's strom.json is written by an agent's sandbox too: 1212)
      if (r && String(r.value).trimStart().startsWith("-")) throw optionLikeModel(`model.${t}`, String(r.value), r.source === "tree");
      if (r) out[t] = String(r.value);
    }
    // Handwriting never with a weaker model than the research's: an agent with no reader of its own (all but Claude
    // Code) reads with the model chosen for the research — never its own default (Antigravity's is a Flash one).
    if (out.vision === undefined && out.lead !== undefined) out.vision = out.lead;
    return out;
  }

  /**
   * The reasoning effort the person chose for this agent's sessions (model.effort: tree > user, no variable), when the
   * agent takes it — else none: the agent's own settings hold.
   */
  effort(agent: string, tree?: TreeConfig): Resolved<string> | undefined {
    if (!hasEffort(agent)) return undefined;
    const r = this.resolve("model.effort", tree, agent);
    return r && EFFORTS[agent]!.includes(String(r.value)) ? { value: String(r.value), source: r.source } : undefined;
  }

  number(key: "brief.budget" | "run.minutes" | "run.parallel" | "excerpts.mb" | "web.perHost" | "read.parallel", tree: TreeConfig | undefined, fallback: number): number {
    const r = this.resolve(key, tree);
    return r ? Number(r.value) : fallback;
  }

  /**
   * How long the bridge (strom live) runs on with nobody asking it, ms (0: it never ends by itself): STROM_LIVE_IDLE_MS
   * (tests) > live.idleMinutes > DEFAULT_LIVE_IDLE_MINUTES. A stored value that is no whole number of minutes: the default.
   */
  liveIdleMs(): number {
    const raw = this.env.STROM_LIVE_IDLE_MS;
    if (raw !== undefined && raw !== "" && Number.isFinite(Number(raw)) && Number(raw) >= 0) return Number(raw);
    return this.liveIdleMinutes() * 60_000;
  }

  /** live.idleMinutes as stored (whole minutes, 0: never by itself), else DEFAULT_LIVE_IDLE_MINUTES — what /status live says. */
  liveIdleMinutes(): number {
    const v = readStored(this.config, "live.idleMinutes", "");
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
    return Number.isInteger(n) && n >= 0 ? n : DEFAULT_LIVE_IDLE_MINUTES;
  }

  /** browser.tileWait in ms (a whole number of seconds in its range), else undefined: the viewer's tiles waited for 30 s. */
  tileWaitMs(): number | undefined {
    const v = readStored(this.config, "browser.tileWait", "");
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
    return Number.isInteger(n) && n >= TILE_WAIT_MIN_S && n <= TILE_WAIT_MAX_S ? n * 1000 : undefined;
  }

  /** Readers of strom read at the same time (read.parallel: tree > user, else DEFAULT_READ_PARALLEL); a stored value out of range is brought into it. */
  readParallel(tree?: TreeConfig): number {
    const n = Math.round(this.number("read.parallel", tree, DEFAULT_READ_PARALLEL));
    return Number.isFinite(n) ? Math.min(READ_PARALLEL_MAX, Math.max(1, n)) : DEFAULT_READ_PARALLEL;
  }

  /** Web requests to one server in one session through an agent's own web fetch before strom refuses or asks (web.perHost: tree > user). */
  webPerHost(tree?: TreeConfig): number {
    const n = Math.round(this.number("web.perHost", tree, WEB_PER_HOST));
    return Number.isFinite(n) && n >= 1 ? n : WEB_PER_HOST;
  }

  /**
   * A time of the holds in minutes (task.hold, archive.hold, archive.wait: the user config alone, this computer's), else
   * DEFAULT_HOLD_MINUTES — a stored value out of the range (written by hand) brought into it.
   */
  holdMinutes(key: HoldKey): number {
    const v = readStored(this.config, key, "");
    const n = typeof v === "number" ? v : typeof v === "string" ? (parseDuration(v) ?? NaN) : NaN;
    return Number.isFinite(n) ? Math.min(HOLD_MAX_MINUTES, Math.max(HOLD_MIN_MINUTES, n)) : DEFAULT_HOLD_MINUTES;
  }

  /** When images the agent's browser did not save are tried again (browser.again: the user config alone), in minutes. */
  saveAgainMinutes(): number[] {
    const v = this.config.browserAgain;
    return (typeof v === "string" && v !== "auto" ? parseSaveAgain(v) : undefined) ?? parseSaveAgain(DEFAULT_SAVE_AGAIN)!;
  }

  /** How the task queue is ordered (core/queue.ts). */
  strategy(tree?: TreeConfig): Strategy {
    return String(this.resolve("queue.strategy", tree)?.value ?? "balanced") as Strategy;
  }

  /**
   * Work off the lines (core/offline.ts): occasional (the default — also for a research that never set it: what 1.25 took
   * as its default "last" is now this), last, normal, never. A value set (the tree's, the user's) stays as set.
   */
  offLine(tree?: TreeConfig): OffLine {
    const v = String(this.resolve("queue.offLine", tree)?.value ?? "occasional");
    return (OFF_LINE_CHOICES as readonly string[]).includes(v) ? (v as OffLine) : "occasional";
  }

  /** occasional: one task off the lines in so many sessions (queue.offLineShare, a whole number from 2). */
  offLineShare(tree?: TreeConfig): number {
    const n = Number(this.resolve("queue.offLineShare", tree)?.value ?? OFF_LINE_SHARE);
    return Number.isInteger(n) && n >= 2 ? n : OFF_LINE_SHARE;
  }

  /** A line proposed for a branch off the lines that grows (queue.suggestLines, yes by default), and from what size. */
  suggestLines(tree?: TreeConfig): { on: boolean; tasks: number; persons: number; againDays: number } {
    const whole = (key: string, fallback: number) => {
      const n = Number(this.resolve(key, tree)?.value ?? fallback);
      return Number.isInteger(n) && n >= 1 ? n : fallback;
    };
    const days = whole("queue.suggestAgainDays", SUGGEST_AGAIN_DAYS);
    return { on: this.resolve("queue.suggestLines", tree)?.value !== "no", tasks: whole("queue.suggestTasks", SUGGEST_TASKS), persons: whole("queue.suggestPersons", SUGGEST_PERSONS), againDays: days > SUGGEST_AGAIN_DAYS_MAX ? SUGGEST_AGAIN_DAYS : days };
  }

  /** How many tasks a book needs to be offered to download by hand (books.minTasks, a whole number from 1; spec 105). */
  booksMinTasks(tree?: TreeConfig): number {
    const n = Number(this.resolve("books.minTasks", tree)?.value ?? BOOKS_MIN_TASKS);
    return Number.isInteger(n) && n >= 1 && n <= BOOKS_MIN_TASKS_MAX ? n : BOOKS_MIN_TASKS;
  }

  /** Years either side of a date estimated from an age a search has to cover (search.ageMargin, a whole number; spec 131). */
  ageMargin(tree?: TreeConfig): number {
    const n = Number(this.resolve("search.ageMargin", tree)?.value ?? AGE_MARGIN);
    return Number.isInteger(n) && n >= 1 && n <= AGE_MARGIN_MAX ? n : AGE_MARGIN;
  }

  /** After a session in a book on disk, the next task of that book first (queue.sameBook: no by default). */
  sameBook(tree?: TreeConfig): boolean {
    return this.resolve("queue.sameBook", tree)?.value === "yes";
  }

  /** The GEDCOM files to write: standard (any program), strom (the Strom app), or both. */
  gedcomFor(tree?: TreeConfig): ("standard" | "strom")[] {
    const v = String(this.resolve("gedcom.for", tree)?.value ?? "both");
    return v === "both" ? ["standard", "strom"] : [v as "standard" | "strom"];
  }

  /**
   * The protection of the living in a GEDCOM file going out (spec 151): full unless set — the caller decides what unset
   * means (strom export gedcom: a file going out initials, spec 166 K1.7; config get says both).
   */
  gedcomLiving(tree?: TreeConfig): "full" | "initials" | "surname" | "hidden" | "omit" {
    const v = String(this.resolve("gedcom.living", tree)?.value ?? "full").toLowerCase();
    return v === "initials" || v === "surname" || v === "hidden" || v === "omit" ? v : "full";
  }

  /** Does a connector need the user's consent before it runs? (Off unless they turned it on.) */
  connectorsConsent(): boolean {
    return this.resolve("connectors.consent")?.value === "on";
  }

  /** The folder the browser saves downloads into: the setting, else the system's Downloads folder. */
  downloads(): string {
    return this.downloadsFrom().dir;
  }

  /**
   * The downloads folder and who said it: the person's setting (browser.downloads), the environment variable
   * STROM_BROWSER_DOWNLOADS (env: no setting changes it — the variable is removed where it is set), the system (Windows,
   * a Linux desktop), else the default.
   */
  downloadsFrom(): { dir: string; from: DownloadsFrom } {
    const set = this.resolve("browser.downloads");
    if (set === undefined) return downloadsFolder(this.env);
    return { dir: String(set.value), from: set.source === "env" ? "env" : "setting" };
  }

  /** Conversations with Claude Code strom starts with Remote Control (agent.remote: on); never working alone. */
  agentRemote(): boolean {
    return this.resolve("agent.remote")?.value === "on";
  }

  /**
   * The agent working alone (strom run, readers) with its personal add-ons — skills, plugins, MCP servers, memory —
   * as in a conversation (agent.addons on); off by default: the research's tools only.
   */
  agentAddons(tree?: TreeConfig): boolean {
    return this.resolve("agent.addons", tree)?.value === "on";
  }

  /**
   * The history at the places of the tree looked for at all (core/pastevents.ts): its regions or its places (spec 020,
   * K8.1) — what was found stays shown either way.
   */
  experimentsHistory(tree?: TreeConfig): boolean {
    return this.historyRegions(tree) || this.historyPlace(tree);
  }

  /**
   * The history of the regions (experiments.history): the tree's strom.json both ways, else the user's own config —
   * never a variable or a flag. Unset: off (the first setup suggests on).
   */
  historyRegions(tree?: TreeConfig): boolean {
    return historySwitches(this.config, tree).regions;
  }

  /**
   * The history of the places and their surroundings (experiments.placeHistory, K8.3): asked for by the person, by
   * itself only with experiments.historyPlaces. Each layer unset follows its own experiments.history (what the history
   * on meant before the two were apart, K8.7): the tree's, else the user's.
   */
  historyPlace(tree?: TreeConfig): boolean {
    return historySwitches(this.config, tree).places;
  }

  /**
   * Census records as a source (spec 106): the tree's strom.json both ways, else the user's own config — never a
   * variable or a flag. Unset: off.
   */
  census(tree?: TreeConfig): boolean {
    return censusSwitch(this.config, tree);
  }

  /**
   * The history of the tree's houses looked for by itself (spec 030 part 2): the tree's strom.json both ways, else the
   * user's own config — never a variable or a flag. Unset: off.
   */
  houses(tree?: TreeConfig): boolean {
    return housesSwitch(this.config, tree);
  }

  /**
   * Files sent to the research sorted by the agent by themselves (spec 130): the Strom app's batches once whole and a
   * single file (an original, a phone's, strom intake — K1.3) alike; the tree's strom.json both ways, else the user's
   * own config — never a variable or a flag. Unset: off (a research of an older strom too).
   */
  intakeAuto(tree?: TreeConfig): boolean {
    return (readStored(tree, "intake.auto", "") ?? readStored(this.config, "intake.auto", "")) === "on";
  }

  /**
   * The question before a sort of the material (spec 102 U8): ask (the default) or no — sorted at once on the person's
   * own ask, the paid readings not asked about; the tree's strom.json both ways, else the user's own config — never a
   * variable or a flag. Set to no by the person alone (strom config set).
   */
  sortConfirm(tree?: TreeConfig): "ask" | "no" {
    return (readStored(tree, "sort.confirm", "") ?? readStored(this.config, "sort.confirm", "")) === "no" ? "no" : "ask";
  }

  /**
   * The history of the places with coordinates looked for by itself (core/placehistory.ts, K7.4): while the history of
   * the places is on, only where the user's own config turns it on and the tree's strom.json does not turn it off.
   */
  historyPlacesAuto(tree?: TreeConfig): boolean {
    return this.historyPlace(tree) && (readStored(tree, "experiments.historyPlaces", "") ?? readStored(this.config, "experiments.historyPlaces", "")) === "on";
  }

  /**
   * What the history looks for by itself (spec 171 O1): auto — what raiseHistoryTasks raises at the pace; planned — only
   * what the person plans (strom history plan), the places still mapped. The tree's strom.json both ways, else the
   * user's own config — never a variable or a flag. Unset: auto (a research of an older strom too).
   */
  historyMode(tree?: TreeConfig): HistoryMode {
    return (readStored(tree, "experiments.historyMode", "") ?? readStored(this.config, "experiments.historyMode", "")) === "planned" ? "planned" : "auto";
  }

  /**
   * How often the experiment of history takes a session of strom run (core/pastevents.ts historyTurn): the user's config
   * (default sometimes), a tree's strom.json only where it is less often — never a variable or a flag.
   */
  historyPace(tree?: TreeConfig): HistoryPace {
    const known = (v: unknown) => (HISTORY_PACES as readonly unknown[]).includes(v) ? (v as HistoryPace) : undefined;
    const user = known(readStored(this.config, "experiments.historyPace", "")) ?? DEFAULT_HISTORY_PACE;
    const own = known(readStored(tree, "experiments.historyPace", ""));
    return own && HISTORY_PACES.indexOf(own) > HISTORY_PACES.indexOf(user) ? own : user;
  }

  /**
   * The kinds of the history's events looked for here (history.kinds): the tree's strom.json, else the user's config,
   * else all — what every research did before the setting (no variable, no flag: adding a kind is the person's).
   */
  historyKinds(tree?: TreeConfig): EventKind[] {
    return kindsOf(readStored(tree, "history.kinds", "") ?? readStored(this.config, "history.kinds", ""));
  }

  /** Claude Code's transcripts of the sessions strom started read for tuning (core/transcripts.ts): on unless the user said off. */
  tuneTranscripts(): boolean {
    return this.resolve("tune.transcripts")?.value !== "off";
  }

  /** strom tunes the reading of scans by itself (core/tune.ts): on unless the user said off. */
  tuneAuto(): boolean {
    return this.resolve("tune.auto")?.value !== "off";
  }

  /** The browser the Strom app is opened in, if the person (or the tree's coming from the app) said. */
  appBrowser(): string | undefined {
    const r = this.resolve("app.browser");
    return r ? String(r.value) : undefined;
  }

  /**
   * The terminal strom opens its windows in, if the person chose one (env, else the config; never a tree's). A value of
   * the config this system does not take (written by hand, by a newer strom, on another system) counts as the system's.
   */
  terminal(platform: NodeJS.Platform = process.platform): string | undefined {
    const r = this.resolve("terminal");
    return r && r.value !== "system" && terminalChoices(platform).includes(String(r.value)) ? String(r.value) : undefined;
  }

  /** The terminal in the config this system does not take (doctor says it, with the way back): none when it takes it. */
  terminalUnknown(platform: NodeJS.Platform = process.platform): string | undefined {
    const v = readStored(this.config, "terminal", "");
    return v !== undefined && !this.env.STROM_TERMINAL && !this.flagOf("terminal") && !terminalChoices(platform).includes(String(v)) ? String(v) : undefined;
  }

  /** Where the user wants to talk with the agent, if they said (env, else the config); see whereToTalk. */
  agentWhere(): string | undefined {
    const r = this.resolve("agent.where");
    return r ? String(r.value) : undefined;
  }

  /** What the agent may do without asking — from the config file alone, which only the user raises. */
  /** The gate of working alone, if the user set one (the config file only). */
  runGate(): string | undefined {
    return this.config.runGate || undefined;
  }

  /**
   * The condition switched off by the person (run.gate off, B088): work started by hand or from the Strom app is asked
   * no gate and nothing for the want of one — none set (undefined runGate, false here) stays as it was: a loop from the
   * app offers a number of tasks or a gate instead. A gate set (by an older strom too) is never off.
   */
  runGateOff(): boolean {
    return this.config.runGateOff === true && !this.config.runGate;
  }

  /** When the gate would not start the tasks a person starts by hand: ask (the default) or start (the config file only, the person's). */
  runGateAnyway(): "ask" | "start" {
    return this.config.runGateAnyway === "start" ? "start" : "ask";
  }

  /** The question before the agent starts from a link of the Strom app: ask (the default) or no (the config file only, the person's). */
  runConfirm(): "ask" | "no" {
    return this.config.runConfirm === "no" ? "no" : "ask";
  }

  /** The readings of documents the Strom app may ask ("<an hour> <a day>"; the config file only, raised by the person alone). */
  readApp(): string | undefined {
    return this.config.readApp && this.config.readApp !== "auto" ? this.config.readApp : undefined;
  }

  agentPermissions(): AgentPermissions {
    const v = this.config.agentPermissions ?? "auto";
    return PERMISSION_ALIASES[v] ?? (PERMISSION_LEVELS.includes(v as AgentPermissions) ? (v as AgentPermissions) : "auto");
  }

  /** Stories of the ancestors: on unless the user said no; `said` — they chose (else they are to be told). */
  stories(tree?: TreeConfig): { on: boolean; said: boolean } {
    const v = this.resolve("stories", tree)?.value;
    return { on: v !== "no", said: v === "yes" || v === "no" };
  }

  /** Before a story, the sources beyond the registers (core/stories.ts): on unless the user said no. */
  /** The look of the houses (spec 145 T1): a task of a house's look after its research where its check says so. Unset: on. */
  housesLook(tree?: TreeConfig): boolean {
    return this.resolve("houses.look", tree)?.value !== "off";
  }

  /** More questions in one reading (spec 212 P2): off unless the person turned it on — for the tree, else the computer. */
  readTogether(tree?: TreeConfig): boolean {
    return (readStored(tree, "read.together", "") ?? readStored(this.config, "read.together", "")) === "on";
  }

  /**
   * Frames on photos proposed by the agent when a file is sorted as a photo (spec 188): the tree's strom.json both
   * ways, else the user's own config — never a variable or a flag. Unset: off.
   */
  regionsAuto(tree?: TreeConfig): boolean {
    return (readStored(tree, "regions.auto", "") ?? readStored(this.config, "regions.auto", "")) === "on";
  }

  /**
   * Pictures of a house for private use (spec 145 T15): a picture whose licence is unknown taken in too, marked private;
   * the tree's strom.json both ways, else the user's own config — never a variable or a flag. Unset: off.
   */
  privatePictures(tree?: TreeConfig): boolean {
    return (readStored(tree, "houses.privatePictures", "") ?? readStored(this.config, "houses.privatePictures", "")) === "on";
  }

  storySources(tree?: TreeConfig): boolean {
    return this.resolve("stories.sources", tree)?.value !== "no";
  }

  /**
   * The history of the places in the stories (K6.2, core/pastevents.ts storyHistory): on while the history of the places
   * is on, unless the user said no.
   */
  storyHistory(tree?: TreeConfig): boolean {
    return this.experimentsHistory(tree) && this.resolve("stories.history", tree)?.value !== "no";
  }

  /** A source read again that differs in a matter of fact: ask (default), always a task, never one (read.sourceTask). */
  readSourceTask(tree?: TreeConfig): "ask" | "always" | "never" {
    const v = this.resolve("read.sourceTask", tree)?.value;
    return v === "always" || v === "never" ? v : "ask";
  }

  /** strom sync: whether the user's edit to a fact a record proves wins, or becomes a conflict. */
  /** Each send of the Strom app waits for the user's word (sync.review on); off (default): written at once. */
  syncReview(tree?: TreeConfig): boolean {
    return this.resolve("sync.review", tree)?.value === "on";
  }

  /**
   * Who decides the hypotheses (hypotheses.decide): the agent where nothing is set (spec 060 K1.9 — a research of 1.28
   * or older too), the person where the person chose it; the agent again only on the person's yes.
   */
  hypothesesDecide(tree?: TreeConfig): "person" | "agent" {
    return this.resolve("hypotheses.decide", tree)?.value === "person" ? "person" : "agent";
  }

  /**
   * The people one send of the Strom app adds from which What waits asks whether they came of a family tree (sync.importAsk,
   * 1127): a whole number, 0 never; default IMPORT_ASK.
   */
  importAsk(tree?: TreeConfig): number {
    const n = Number(this.resolve("sync.importAsk", tree)?.value ?? IMPORT_ASK);
    return Number.isInteger(n) && n >= 0 ? n : IMPORT_ASK;
  }

  syncEdits(tree?: TreeConfig): "conflict" | "user" {
    return this.resolve("sync.edits", tree)?.value === "user" ? "user" : "conflict";
  }

  /** The images for the Strom app: how sharp, whose, and the limit of all together (MB). */
  excerpts(tree?: TreeConfig): { quality: ExcerptQuality; for: ExcerptScope; mb: number } {
    return {
      quality: String(this.resolve("excerpts.quality", tree)?.value ?? "normal") as ExcerptQuality,
      for: String(this.resolve("excerpts.for", tree)?.value ?? "family") as ExcerptScope,
      mb: this.number("excerpts.mb", tree, EXCERPTS_MAX_MB),
    };
  }

  /** The main person of the tree as set (strom config set main.person P…), if anybody did. */
  mainPerson(tree?: TreeConfig): string | undefined {
    const r = this.resolve("main.person", tree);
    return r ? String(r.value) : undefined;
  }

  stromVersion(tree?: TreeConfig): string | undefined {
    const r = this.resolve("strom.version", tree);
    return r ? String(r.value) : undefined;
  }

  /**
   * Only this one setting written (strom's own memory of what it saw): nothing else changed in memory goes with it,
   * nor is anything written when it is as on disk.
   */
  saveKey(key: keyof UserConfig): void {
    const file = configFile(this.env);
    const release = acquireLock(`${file}.lock`, { owner: "strom config", waitMs: 10_000, staleMs: 60_000 });
    try {
      const fresh = loadUserConfig(this.env) as Record<string, unknown>;
      const mine = (this.config as Record<string, unknown>)[key];
      if (JSON.stringify(canonicalize(fresh[key])) === JSON.stringify(canonicalize(mine))) return;
      if (mine === undefined) delete fresh[key];
      else fresh[key] = mine;
      saveUserConfig(this.env, fresh as UserConfig);
      const base = this.baseline as Record<string, unknown>;
      if (mine === undefined) delete base[key];
      else base[key] = structuredClone(mine);
    } finally {
      release();
    }
  }

  /**
   * A family tree's folder added to those remembered outside the trees' folder (extraTrees): onto the list as it is on
   * disk now, under the lock — nothing else written, nothing taken out (K074).
   */
  addExtraTree(root: string): void {
    const file = configFile(this.env);
    const release = acquireLock(`${file}.lock`, { owner: "strom config", waitMs: 10_000, staleMs: 60_000 });
    try {
      const fresh = loadUserConfig(this.env);
      const extra = fresh.extraTrees ?? [];
      if (extra.includes(root)) return;
      fresh.extraTrees = [...extra, root];
      saveUserConfig(this.env, fresh);
      this.config.extraTrees = [...fresh.extraTrees];
      this.baseline.extraTrees = [...fresh.extraTrees];
    } finally {
      release();
    }
  }

  /**
   * Write what this process changed — only that, onto the file as it is now:
   * several strom processes run side by side (the menu, a conversation with an
   * agent, a run) and none may wipe out what another saved meanwhile.
   */
  save(): void {
    const file = configFile(this.env);
    const release = acquireLock(`${file}.lock`, { owner: "strom config", waitMs: 10_000, staleMs: 60_000 });
    try {
      const fresh = loadUserConfig(this.env) as Record<string, unknown>;
      const mine = this.config as Record<string, unknown>;
      const before = this.baseline as Record<string, unknown>;
      for (const k of new Set([...Object.keys(before), ...Object.keys(mine)])) {
        if (JSON.stringify(before[k]) === JSON.stringify(mine[k])) continue;
        if (mine[k] === undefined) delete fresh[k];
        else fresh[k] = mine[k];
      }
      saveUserConfig(this.env, fresh as UserConfig);
      this.replace(fresh as UserConfig);
    } finally {
      release();
    }
  }
}
