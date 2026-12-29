// Links from the Strom app: strom-research://send?tree=… and
// strom-research://excerpt?tree=…&source=…&clip=… (the app's spec
// docs/ZADANI_VYZKUM_ODKAZY_Z_APLIKACE.md in the Strom repository). A web page
// may not start a program on the computer — only through a scheme of links the
// program registered with the system, and the browser asks first. strom
// registers it for this user alone, no admin rights, on the user's yes (the
// wizard, strom doctor --fix, strom link on):
//
//   macOS    a small AppleScript applet ~/Applications/Strom Research.app —
//            the system hands a link over as an Apple Event, never as an argument
//   Windows  HKCU\Software\Classes\strom-research, straight to strom's Node
//            (never through cmd, which would read the link again: %, &, ")
//   Linux    a .desktop entry, the default for x-scheme-handler/strom-research
//
// Any page can open such a link, so what it carries is never trusted: strom
// checks each part's shape, writes nothing without the user's word in the
// terminal, and an unknown action, research or excerpt is only said.
// The app learns that links work from strom itself (the bridge's /status,
// the GEDCOM it serves): only while the scheme here leads to this strom.
// A second strom beside the person's own (isolated, with a command of its own:
// strom-beta) has a scheme of its own, strom-research-beta://, registered and
// taken off the same way — never the person's strom-research://.

import { DECIDE_SOURCES, type DecideSource } from "./handoverdecide.ts";
import fs from "node:fs";
import path from "node:path";
import { execFile, spawnSync } from "node:child_process";
import type { Env } from "./paths.ts";
import { noLinks, ownSuffix, userHome } from "./paths.ts";
import { holdsPath, installation, lastingLauncher, mayTakeOver, ownFolder, stromLauncher, type Installation } from "./self.ts";
import { ICON } from "./shortcut.ts";
import { browserKind, type BrowserKind } from "./chromium.ts";
import { RUN_PARALLEL_MAX } from "./config.ts";
import { normalizeKinds } from "./eventkinds.ts";
import { HANDOFF } from "./handoffs.ts";
import { oneLineName } from "./text.ts";
import { RECORD_TYPES } from "./model.ts";
import { ASK_FROM, ERROR_CODE, type AskFrom } from "./helpmode.ts";
import { isAppVersion } from "./stromapp.ts";

export const LINK_SCHEME = "strom-research";

/** The scheme of this strom's links: strom-research; a second installation's with a command of its own strom-research-<suffix>. */
export function linkScheme(env: Env): string {
  const suffix = ownSuffix(env);
  return suffix ? `${LINK_SCHEME}-${suffix}` : LINK_SCHEME;
}

/** The name the system shows for the links' handler: Strom Research, a second installation's "Strom Research (beta)". */
function handlerName(env: Env): string {
  const suffix = ownSuffix(env);
  return suffix ? `Strom Research (${suffix})` : "Strom Research";
}

/**
 * The title of the window a link opened (Windows: the console of node.exe the system starts for the link, titled with
 * node.exe's path otherwise) — the handler's name, as the system shows it. Elsewhere the terminal's own, untouched.
 */
export function titleLinkWindow(env: Env, platform: NodeJS.Platform = process.platform, set: (title: string) => void = (t) => void (process.title = t)): string | undefined {
  if (platform !== "win32") return undefined;
  const title = handlerName(env);
  try {
    set(title);
  } catch {
    // the window keeps its title
  }
  return title;
}
/**
 * Is this the console Windows opened for a link (strom link open in a terminal, on Windows, not a window strom opened
 * itself — its script waits on an error by itself)? It closes with strom: what went wrong waits for Enter (K074).
 */
export function isLinkWindow(tty: boolean, env: Env, platform: NodeJS.Platform = process.platform): boolean {
  return tty && platform === "win32" && env.STROM_HANDOVER !== "1";
}

/**
 * What the links strom understands do: send the edited tree back, open an excerpt in full, send the research
 * as it is now into the app's window, open the research's menu, a conversation with the agent (of one person),
 * a task (answered, put aside, given up, back in the queue), a person's review, a new direction from a person —
 * and (the app's second wave) a new research with a tree of the app, strom's update, the agent's sessions and
 * what they cost, a conflict decided (by the user or the agent), a story approved, a sync taken back, the setup —
 * and (the app's 3.5.0) the research followed live in the app's window (do=start: only its bridge started, at its last address — after strom live stop, whose secret is dropped, its new address into the app's window as without do); a direction of the research paused, ended or
 * taken up again, a conversation about one direction, a session at work asked to finish — and the question about an
 * archive's images (the answer is the person's, in the terminal); the research sealed on another computer taken over
 * here (strom seal adopt: checked, then the person's yes in the terminal — never by itself); an experiment turned on (the
 * person's question in the terminal) or off for the research (at once); the history of a place and its surroundings
 * looked for (the estimate and the person's question in the terminal); the places to identify, the queue or one place
 * (the queue and the estimate, the session on the person's yes in the terminal); the agent working on the queue alone,
 * n tasks or for as long as there is work (what starts shown, started on the person's yes in the terminal); strom's fixes of the research, one of them, or one
 * put back (shown, then set right or put back only on the person's word in the terminal); the research back in time (the
 * earlier changes to pick from, or the one the app names by its hash: the preview, then the person's yes in the terminal);
 * a hypothesis decided, left open or its decision changed (the person's, in the terminal; a variant picked in the app,
 * none holds, left open or the decision taken back — only confirmed there), and who decides the hypotheses (the agent
 * only on the person's yes in the terminal) or the agent's proposals of several taken (listed, then the person's yes); a task
 * somebody sent (its file asked for in the terminal, what is in it shown, opened on the person's yes: strom unpack).
 */
/** A story: approved (or, beside an approved one, its new version approved in its place), or that new version not wanted. */
export const LINK_STORY_DOS = ["final", "keep"] as const;
/** The research followed live: start: only its bridge started (at its last address), no window of the app opened. */
export const LINK_LIVE_DOS = ["start"] as const;

export const LINK_ACTIONS = ["send", "excerpt", "app", "open", "chat", "task", "review", "research", "new", "update", "sessions", "conflict", "story", "sync-undo", "setup", "live", "direction", "finish", "sync", "media", "archive", "seal", "experiment", "history", "fixes", "back", "places", "history-kinds", "history-align", "hypothesis", "hypotheses", "work", "book", "house", "ask", "runs", "handover"] as const;
/** A task somebody sent (spec 201): open — its file asked for in the terminal, then as strom unpack; of no research here. */
export const LINK_HANDOVER_DOS = ["open"] as const;
/**
 * A house (spec 030): import — a research of the person's own taken in, in the terminal (strom house import); search —
 * the history of a house of the tree asked for (the estimate and the person's yes in the terminal, strom house request).
 */
export const LINK_HOUSE_DOS = ["import", "search", "chat"] as const;
/** Which of its sources a house is asked for (spec 210 K5.5; strom house request --scope), or the chosen ones by their IDs (sources). */
export const LINK_HOUSE_SCOPES = ["unpassed", "all"] as const;
/** The house alone, or its people too (strom house request --house-only, --with-people). */
export const LINK_HOUSE_WHATS = ["house", "people"] as const;
/** At most this many sources chosen of one house. */
export const LINK_HOUSE_SOURCES = 200;
/** A source by its ID: a shipped one ("schaller"), a region's own ("cz-bohemia:s3"). */
const SOURCE_REF = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}:._-]{0,199}$/u;
/** At most this many neighbouring houses go with a house asked for (house&with=; HOUSE_GROUP_MAX − 1). */
export const LINK_HOUSE_WITH = 2;
/** A person's review: the person, with the family, with the ancestors (strom review --scope). */
export const LINK_SCOPES = ["person", "family", "line"] as const;
/** A new direction from a person (strom research new --direction). */
export const LINK_DIRECTIONS = ["ancestors", "descendants"] as const;
/**
 * What a link does with a task: put it aside, give it up, back into the queue, the person's check of a site; one that
 * waits: a conversation about it (and what waits with it), its request's text or its folder of images opened, its
 * request marked sent, a file that came for it (none: answer it).
 */
export const LINK_TASK_DOS = ["park", "drop", "wake", "check", "chat", "note", "folder", "sent", "file"] as const;
/**
 * What a link does with a book the tasks need (spec 105): its folder of the shared inbox opened — made first when not
 * there — no terminal, nothing written in the research.
 */
export const LINK_BOOK_DOS = ["folder"] as const;
/** What a link does with a direction of the research (strom research pause|done|resume). */
export const LINK_DIRECTION_DOS = ["pause", "done", "resume"] as const;
/** A tree the app sent that waits in the research's inbox: shown, then written or thrown away on the person's word. */
export const LINK_SYNC_DOS = ["show"] as const;
/**
 * The experiments a link turns on (the person's question in the terminal) or off (for the research, at once): the
 * history of the regions, of the places (asked for), both (history: an app before the two were apart), the places
 * looked for by themselves (places).
 */
export const LINK_EXPERIMENTS = ["history", "places", "regions", "placeHistory"] as const;
/** What a link does with the history of a place: its search asked for (the person's yes in the terminal). */
export const LINK_HISTORY_DOS = ["search"] as const;
/**
 * What a link does with the places to identify: the queue (or one place) identified by the agent — the queue and the
 * estimate shown, the session started only on the person's yes in the terminal (the bridge never starts one).
 */
export const LINK_PLACES_DOS = ["run"] as const;
export const LINK_EXPERIMENT_DOS = ["on", "off"] as const;
/**
 * What a link does with the queue (the Strom app's "work on the queue"): the agent working alone — for as long as there
 * is work (loop: strom run --loop, only under a gate), n tasks settled (tasks: strom run --tasks n) or the tasks the link
 * names (tasks with task=T…,T…: strom run --task, one session each — the app's "work on them now" after a try of the
 * verification, spec 065 K7.2). What starts is shown and started only on the person's yes in the terminal (the bridge
 * never starts one).
 */
export const LINK_WORK_DOS = ["loop", "tasks"] as const;
/** The most tasks a link asks for (strom run --tasks: 1–100); none named: the app's default. */
export const LINK_WORK_MAX = 100;
export const LINK_WORK_DEFAULT = 5;
/**
 * strom's fixes a link names (commands/fixchecks.ts FIX_CHECKS, the same ids — a test holds them together): only one of
 * these, never a name the link brings.
 */
export const LINK_FIX_IDS = ["blind-reduced", "new-model", "participant-names", "app-shapes", "street-places", "edit-decisions", "woken-waits", "readers", "proven-originals", "origins", "verify-originals", "name-status", "contact-residences", "house-numbers", "book-counts", "again-waits", "child-occupations", "image-pages", "house-people", "fact-numbers", "app-edits"] as const;
/** What a link does with a fix besides showing it: put back what it set right (strom fixes undo asks the person). */
export const LINK_FIX_DOS = ["undo"] as const;
/** For whom a link sets the kinds of history looked for: this research, or this computer (the researches without their own). */
export const LINK_KINDS_SCOPES = ["tree", "default"] as const;
/**
 * What a link does with a conflict: the user decides it, or leaves it to the agent, or writes the value its decision
 * chose into the fact (spec 196 §G.3: strom conflict apply --from-app, confirmed in the terminal).
 */
export const LINK_CONFLICT_DOS = ["decide", "agent", "apply"] as const;
/** The side a conflict of the user's edit is decided for, picked in the app: the terminal asks only to confirm and why. */
export const LINK_CONFLICT_TAKES = ["user", "research"] as const;
/**
 * What a link does with a hypothesis: the person decides it in the terminal (open, proposed or decided — changed) —
 * with a variant picked in the Strom app (variant=), only confirmed there; none of the variants holds (abandon); left
 * open, the proposal not taken (keep-open); a decision taken back (reopen) — spec 074.
 */
export const LINK_HYPOTHESIS_DOS = ["decide", "abandon", "keep-open", "reopen"] as const;
/** What a link does with the hypotheses: who decides them (decide=), or the agent's proposals taken (do=accept&ids=). */
export const LINK_HYPOTHESES_DOS = ["accept"] as const;
/** The most hypotheses one link takes the proposals of (hypotheses?do=accept&ids=). */
export const LINK_ACCEPT_MAX = 50;
/** Who decides the hypotheses of the research (hypotheses.decide): the agent only on the person's yes in the terminal. */
export const LINK_HYPOTHESES_DECIDE = ["agent", "person"] as const;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SOURCE = /^S\d{1,9}$/;
const PERSON = /^P\d{1,9}$/;
const TASK = /^T\d{1,9}$/;
const PLACE = /^L\d{1,9}$/;
const CONFLICT = /^X\d{1,9}$/;
const HYPOTHESIS = /^H\d{1,9}$/;
/** A variant of a hypothesis, by its label (A, B, … AA). */
const VARIANT = /^[A-Z]{1,3}$/;
const INPUT = /^I\d{1,9}$/;
/** A tree the app sent, as the bridge marked it (core/sync.ts receiveTree). */
const RECEIVED = /^R\d{17}-[0-9a-f]{4}$/;
const RESEARCH = /^G\d{1,9}$/;
const BOOK = /^B\d{1,9}$/;
const SESSION = /^N\d{1,9}$/;
/** A run (strom run's worker, as /status runs[] says it), a line of a run and an agent's id (spec 126). */
const LINK_RUN = /^run-[A-Za-z0-9._-]{1,36}$/;
const LINK_LINE = /^G\d{1,7}$/;
const LINK_AGENT = /^[a-z0-9-]{1,32}$/;
/** A model's id as a link and the bridge take it (the Strom app's modelId: "opus", "gpt-6-astra", "provider/model", "" = its own). */
export const MODEL_ID = /^[A-Za-z0-9._:/@+\-[\]]{0,80}$/;
/** An effort's word as a link and the bridge take it ("" = the agent's own). */
export const EFFORT_ID = /^[a-z0-9-]{0,20}$/;
/** A change of the research's history by its commit hash (the app's /log head, or its first 8 as strom history shows it). */
const CHANGE = /^[0-9a-f]{7,40}$/;
/** An archive's host, as a connector names it (www.example.org): letters, digits, hyphens and dots only. */
/** A house of the tree: its record (A…) or its key (town|number, as the app keys it) — only looked up, never written. */
const HOUSE_ID = /^A\d{1,9}$/u;
/** At most so many characters of open&grep= — as GET /find takes (core/find.ts FIND_QUERY_MAX). */
export const FIND_TEXT_MAX = 200;
/** A record of any type by its ID (open&show=, spec 165 U3): the prefixes of the record types. */
const RECORD_ID = new RegExp(`^[${Object.values(RECORD_TYPES).map((t) => t.prefix).join("")}]\\d{1,9}$`, "u");
const HOUSE_KEY = /^[^|,\p{C}]{1,120}\|[^|,\p{C}]{1,80}$/u;
const HOST = /^(?=.{1,253}$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/;
/** The id of a request the app keeps for this computer (core/archivesign.ts): it links a window to it, no more. */
export const REQ = /^[A-Za-z0-9-]{8,40}$/u;
/** The name the app gives the tree's file of a move (its strom-prenos-<8 of its mark>.json). */
const TRANSFER_NAME = /^strom-prenos-[A-Za-z0-9_-]{8}\.json$/;
/** The app's own mark of a tree it hands over (32 random bytes, base64url). */
export const APP_TOKEN = /^[A-Za-z0-9_-]{22,43}$/;
/** The longest name a link new suggests (the Strom app's dialog allows 120 characters). */
export const NEW_NAME_MAX = 120;

/**
 * The longest question a link ask brings (spec 099 P2 4): one line, shown in the terminal and asked yes or no before the
 * agent gets it — never sent unasked, whatever run.confirm says.
 */
export const ASK_QUESTION_MAX = 300;
/**
 * The tree of the Strom app the person installed strom for: its mark, given to the installer by the line the app
 * shows (STROM_FROM_APP) — strom installed, that tree becomes a research as from the link new?app=. Only the mark.
 */
export function appMarkFromInstall(env: { STROM_FROM_APP?: string | undefined }): string | undefined {
  const m = env.STROM_FROM_APP?.trim();
  return m && APP_TOKEN.test(m) ? m : undefined;
}

/** What the one variable of the app's line gives, in the five of an older line. */
const FROM_VARS = ["STROM_FROM_APP", "STROM_FROM_BROWSER", "STROM_FROM_FILE", "STROM_APP_URL", "STROM_FROM_APP_NAME"] as const;

/**
 * The app's install line in one variable (the app's 3.9.1-beta.4, research 1.12.1: Win + R takes 259 characters, five
 * variables left no room for the tree's name): STROM_FROM = "1|<mark>|<browser>|<the file's 8 characters>|<app: empty —
 * stromapp.info, beta, or the copy's address>|<name: all after the fifth |>", every separator kept. A later shape adds
 * its fields before the name: read by the same places, its name the last field. Read too without the shape ("<mark>|
 * <browser>|<1: the file named after the mark>|<app>|<name: all after the fourth |>"; a mark is never digits alone).
 * Set, it alone counts — the five variables of an older line are put as it says (empty: none) and read as before;
 * unset, the five are read as they are.
 */
export function expandFromLine(env: Env): void {
  const line = env.STROM_FROM?.trim();
  if (!line) return;
  let parts = line.split("|");
  // a shape before the mark: 1 (its name all after the fifth |); a later one: the same places, its name the last field
  let name: string;
  if (/^\d{1,3}$/.test(parts[0]!.trim())) {
    const shape = parts[0]!.trim();
    parts = parts.slice(1);
    name = shape === "1" ? parts.slice(4).join("|") : parts.length > 4 ? parts[parts.length - 1]! : "";
  } else name = parts.slice(4).join("|");
  const [mark = "", browser = "", file = "", app = ""] = parts.map((p) => p.trim());
  for (const k of FROM_VARS) delete env[k];
  if (!APP_TOKEN.test(mark)) return;
  env.STROM_FROM_APP = mark;
  if (browser) env.STROM_FROM_BROWSER = browser;
  // the file the app names after the mark (transferFileName: strom-prenos-<its first 8>.json), or its 8 characters
  if (file === "1") env.STROM_FROM_FILE = `strom-prenos-${mark.slice(0, 8)}.json`;
  else if (/^[A-Za-z0-9_-]{8}$/.test(file)) env.STROM_FROM_FILE = `strom-prenos-${file}.json`;
  if (app) env.STROM_APP_URL = app === "beta" ? "https://beta.stromapp.info/run/" : app;
  if (name.trim()) env.STROM_FROM_APP_NAME = name.trim();
}

/** An excerpt's mark (_STROM_CLIP): letters, digits and "-", at most 32. */
export const CLIP_MARK = /^[A-Za-z0-9-]{1,32}$/;

export type Link =
  | { action: "send"; tree: string }
  | { action: "app"; tree: string }
  | { action: "live"; tree: string; do?: (typeof LINK_LIVE_DOS)[number] }
  | { action: "open"; tree: string; show?: string; grep?: string }
  | { action: "update"; tree: string }
  | { action: "sessions"; tree: string }
  | { action: "setup"; tree: string }
  | { action: "seal"; tree: string }
  | { action: "excerpt"; tree: string; source: string; clip: string }
  | { action: "media"; tree: string; sha: string }
  | { action: "book"; tree: string; id: string; do: (typeof LINK_BOOK_DOS)[number] }
  | { action: "chat"; tree: string; person?: string; research?: string }
  // Strom's help (spec 099, strom ask): where in the app it came from, the app's version, a message's code — fixed values
  // and shapes — and the question, the second text a link carries (shown and asked first)
  | { action: "ask"; tree: string; from?: AskFrom; app?: string; error?: string; q?: string }
  | { action: "task"; tree: string; task: string; do?: (typeof LINK_TASK_DOS)[number] }
  | { action: "review"; tree: string; person: string; scope: (typeof LINK_SCOPES)[number] }
  | { action: "research"; tree: string; person: string; direction: (typeof LINK_DIRECTIONS)[number] }
  | { action: "conflict"; tree: string; id: string; do: (typeof LINK_CONFLICT_DOS)[number]; take?: (typeof LINK_CONFLICT_TAKES)[number] }
  | { action: "hypothesis"; tree: string; id: string; do: (typeof LINK_HYPOTHESIS_DOS)[number]; variant?: string }
  | { action: "hypotheses"; tree: string; decide: (typeof LINK_HYPOTHESES_DECIDE)[number] }
  | { action: "hypotheses"; tree: string; do: (typeof LINK_HYPOTHESES_DOS)[number]; ids: string }
  | { action: "story"; tree: string; person: string; partner?: string; do: (typeof LINK_STORY_DOS)[number] }
  // the story of a house (spec 145 T4): by its record alone (A…)
  | { action: "story"; tree: string; house: string; do: (typeof LINK_STORY_DOS)[number] }
  | { action: "sync-undo"; tree: string; intake: string }
  | { action: "sync"; tree: string; do: (typeof LINK_SYNC_DOS)[number]; intake?: string }
  | { action: "direction"; tree: string; id: string; do: (typeof LINK_DIRECTION_DOS)[number] }
  | { action: "finish"; tree: string; session: string }
  | { action: "finish"; tree: string; run: string }
  | { action: "archive"; tree: string; host: string; do?: "sign"; req?: string }
  | { action: "experiment"; tree: string; name: (typeof LINK_EXPERIMENTS)[number]; do: (typeof LINK_EXPERIMENT_DOS)[number] }
  | { action: "history"; tree: string; place: string; do: (typeof LINK_HISTORY_DOS)[number] }
  | { action: "places"; tree: string; do: (typeof LINK_PLACES_DOS)[number]; place?: string }
  | { action: "runs"; tree: string; max: string }
  | { action: "work"; tree: string; do: (typeof LINK_WORK_DOS)[number]; n?: string; task?: string; research?: string; agent?: string; model?: string; effort?: string }
  | { action: "fixes"; tree: string; id?: (typeof LINK_FIX_IDS)[number]; do?: (typeof LINK_FIX_DOS)[number] }
  | { action: "back"; tree: string; change?: string }
  | { action: "house"; tree: string; do: "import" }
  | { action: "house"; tree: string; do: "search"; house: string; with?: string; town?: "add"; scope?: (typeof LINK_HOUSE_SCOPES)[number]; sources?: string; what?: (typeof LINK_HOUSE_WHATS)[number] }
  | { action: "house"; tree: string; do: "chat"; house: string }
  | { action: "history-kinds"; tree: string; scope: (typeof LINK_KINDS_SCOPES)[number]; kinds?: string; inherit?: "1" }
  | { action: "history-align"; tree: string; prune?: "1" }
  | { action: "new"; app: string; browser?: BrowserKind; file?: string; name?: string }
  | { action: "handover"; do: (typeof LINK_HANDOVER_DOS)[number] }
  | { action: "handover"; tree: string; source: DecideSource; decide: "agent" }
  | { action: "menu" };

/**
 * A link with the app's id of it (handoff=<uuid>, feature handoffs): written when the link was taken (core/handoffs.ts)
 * and said by the bridge for the app to know the terminal opened. Only a UUID; any other value is as if none were given.
 */
export type TakenLink = Link & { handoff?: string };

/**
 * The text of open&grep= (spec 165 U3): what the app's search looked for, searched in the research's files as one
 * argument of strom grep — NFC, at most FIND_TEXT_MAX characters, no control character (else none: the terminal only).
 */
function findText(raw: string | null): string | undefined {
  const text = (raw ?? "").normalize("NFC").trim();
  if (!text || [...text].length > FIND_TEXT_MAX || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(text) || /\uFFFD/u.test(text)) return undefined;
  return text;
}

/** Why a link was not taken: said to the user, never acted on. */
export class LinkError extends Error {}

/** One of fixed values, the default when none is given; anything else is a LinkError. */
function oneOf<T extends string>(q: URLSearchParams, name: string, values: readonly T[], fallback?: T): T {
  const v = q.get(name) ?? fallback;
  if (v === undefined || !(values as readonly string[]).includes(v)) throw new LinkError(`unknown ${name} "${(v ?? "").slice(0, 32)}"`);
  return v as T;
}

/** An ID of a kind (P…, T…): upper-cased, checked; none when not given and not needed. */
function idOf(q: URLSearchParams, name: string, shape: RegExp, needed: boolean): string | undefined {
  if (!q.has(name) && !needed) return undefined;
  const v = (q.get(name) ?? "").toUpperCase();
  if (!shape.test(v)) throw new LinkError(`no ${name} named`);
  return v;
}

/**
 * A link, checked part by part; anything else is a LinkError. No link at all (the applet opened by itself): the menu.
 * The app's id of the link (handoff) kept beside it when it is a UUID — an older app sends none, any other value is
 * left out, never refused (core/handoffs.ts).
 */
export function parseLink(text: string | undefined, scheme: string = LINK_SCHEME): TakenLink {
  const link = linkParts(text, scheme);
  if (link.action === "menu") return link;
  const handoff = new URL(text!.trim()).searchParams.get("handoff")?.toLowerCase();
  return handoff && HANDOFF.test(handoff) ? { ...link, handoff } : link;
}

function linkParts(text: string | undefined, scheme: string): Link {
  if (!text?.trim()) return { action: "menu" };
  const raw = text.trim();
  if (raw.length > 2048) throw new LinkError("too long");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new LinkError("not a link");
  }
  if (url.protocol !== `${scheme}:`) throw new LinkError(`not a ${scheme} link`);
  // strom-research://send?… — and the forms systems make of it: …//send/?…, strom-research:send?…
  const action = (url.host || url.pathname).replace(/^\/+|\/+$/g, "").toLowerCase();
  const q = url.searchParams;
  // the links without a research: a task somebody sent becomes one — the file is asked for in the terminal, never named
  // by the link (whatever else it carries is not read) —, or a tree of the app
  // (…&decide=agent of a research: the agent deciding the results of its tasks handed over, the person's yes in the terminal)
  if (action === "handover" && !q.has("decide")) return { action, do: oneOf(q, "do", LINK_HANDOVER_DOS) };
  if (action === "new") {
    const app = q.get("app") ?? "";
    if (!APP_TOKEN.test(app)) throw new LinkError("no tree of the app named");
    // the browser the app runs in (its 3.9.1): one of fixed words, any other "other"
    const browser = browserKind(q.get("browser") ?? undefined);
    // the tree's file of a move (Safari: strom-prenos-<8 of its mark>.json) — only a name of that one shape, never a path
    const file = q.get("file") ?? "";
    // the name the app suggests for the research (a copy of a tree, spec 139 K5.4): the one text a link carries — only
    // offered in the terminal for the person to keep or write over, never acted on; one line, at most 120 characters
    const name = oneLineName(q.get("name"), NEW_NAME_MAX);
    return { action, app, ...(browser ? { browser } : {}), ...(TRANSFER_NAME.test(file) ? { file } : {}), ...(name ? { name } : {}) };
  }
  const tree = q.get("tree") ?? "";
  if (!UUID.test(tree)) throw new LinkError("no research named");
  const id = tree.toLowerCase();
  const person = idOf(q, "person", PERSON, false);
  switch (action) {
    case "live":
      return { action, tree: id, ...(q.has("do") ? { do: oneOf(q, "do", LINK_LIVE_DOS) } : {}) };
    case "open": {
      // what the app's search found (spec 165 U3, feature find): one record shown, or the research's files searched for
      // the text — only a record's ID, only one line of text; anything else just opens the terminal, never refused
      const show = (q.get("show") ?? "").toUpperCase();
      const grep = findText(q.get("grep"));
      return { action, tree: id, ...(RECORD_ID.test(show) ? { show } : grep ? { grep } : {}) };
    }
    case "send":
    case "app":
    case "update":
    case "sessions":
    case "setup":
    case "seal":
      return { action, tree: id };
    case "excerpt": {
      const source = (q.get("source") ?? "").toUpperCase();
      const clip = q.get("clip") ?? "";
      if (!SOURCE.test(source) || !CLIP_MARK.test(clip)) throw new LinkError("no excerpt named");
      return { action, tree: id, source, clip };
    }
    case "media": {
      // an original the app sent, by its content: only the hash
      const sha = (q.get("sha") ?? "").toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(sha)) throw new LinkError("no file named");
      return { action, tree: id, sha };
    }
    case "book": {
      // a book by its ID alone (B…), and what is done with it: one of fixed values
      return { action, tree: id, id: idOf(q, "id", BOOK, true)!, do: oneOf(q, "do", LINK_BOOK_DOS, "folder") };
    }
    case "ask": {
      const from = q.has("from") ? oneOf(q, "from", ASK_FROM) : undefined;
      const app = q.get("app") ?? "";
      if (q.has("app") && !isAppVersion(app)) throw new LinkError("no version of the app named");
      // a code as the message has it (`cite.olderApp`); what is no code of one — a bare word (`gone`, `kept`: strom doc
      // finds none), anything else — is left out, the question asked all the same
      const said = q.get("error") ?? "";
      const error = ERROR_CODE.test(said) && said.includes(".") ? said : "";
      const question = oneLineName(q.get("q"), ASK_QUESTION_MAX);
      return { action, tree: id, ...(from ? { from } : {}), ...(app ? { app } : {}), ...(error ? { error } : {}), ...(question ? { q: question } : {}) };
    }
    case "chat": {
      const research = idOf(q, "research", RESEARCH, false);
      return { action, tree: id, ...(person ? { person } : {}), ...(research ? { research } : {}) };
    }
    case "task": {
      const task = idOf(q, "task", TASK, true)!;
      return { action, tree: id, task, ...(q.has("do") ? { do: oneOf(q, "do", LINK_TASK_DOS) } : {}) };
    }
    case "review":
    case "research":
    case "story": {
      // the story of a house (spec 145 T4): its record alone, no person with it
      if (action === "story" && q.has("house")) {
        const house = (q.get("house") ?? "").toUpperCase();
        if (!HOUSE_ID.test(house) || person) throw new LinkError("no house named");
        return { action, tree: id, house, do: oneOf(q, "do", LINK_STORY_DOS) };
      }
      if (!person) throw new LinkError("no person named");
      if (action === "review") return { action, tree: id, person, scope: oneOf(q, "scope", LINK_SCOPES, "person") };
      if (action === "research") return { action, tree: id, person, direction: oneOf(q, "direction", LINK_DIRECTIONS, "ancestors") };
      // a couple's story: the app knows no family IDs, so the family of the two partners
      const partner = idOf(q, "partner", PERSON, false);
      return { action, tree: id, person, ...(partner ? { partner } : {}), do: oneOf(q, "do", LINK_STORY_DOS) };
    }
    case "conflict": {
      const how = oneOf(q, "do", LINK_CONFLICT_DOS, "decide");
      // the side, only of a decision, only one of its fixed values
      const take = how === "decide" && q.has("take") ? oneOf(q, "take", LINK_CONFLICT_TAKES) : undefined;
      return { action, tree: id, id: idOf(q, "id", CONFLICT, true)!, do: how, ...(take ? { take } : {}) };
    }
    case "hypothesis": {
      // one hypothesis, by its ID: its screen in the terminal (decided there, left open, or its decision changed) — or
      // the variant picked in the app (only a label, only of a decision), none holds, left open, taken back: only
      // confirmed there (never a text: the reason is asked in the terminal)
      const how = oneOf(q, "do", LINK_HYPOTHESIS_DOS, "decide");
      if (q.has("variant") && how !== "decide") throw new LinkError("variant only with do=decide");
      const variant = q.has("variant") ? (q.get("variant") ?? "").toUpperCase() : undefined;
      if (variant !== undefined && !VARIANT.test(variant)) throw new LinkError("no variant named");
      return { action, tree: id, id: idOf(q, "id", HYPOTHESIS, true)!, do: how, ...(variant ? { variant } : {}) };
    }
    case "handover":
      return { action, tree: id, source: oneOf(q, "source", DECIDE_SOURCES), decide: oneOf(q, "decide", ["agent"] as const) };
    case "hypotheses": {
      // the agent's proposals taken: the hypotheses by their IDs only (at most LINK_ACCEPT_MAX), listed and confirmed
      // in the terminal
      if (q.has("do")) {
        if (q.has("decide")) throw new LinkError("do or decide, not both");
        const how = oneOf(q, "do", LINK_HYPOTHESES_DOS);
        const ids = [...new Set((q.get("ids") ?? "").split(",").map((x) => x.trim().toUpperCase()).filter(Boolean))];
        if (!ids.length || ids.length > LINK_ACCEPT_MAX || !ids.every((x) => HYPOTHESIS.test(x))) throw new LinkError("no hypotheses named");
        return { action, tree: id, do: how, ids: ids.join(",") };
      }
      // who decides the hypotheses: a fixed value only — the agent on the person's yes in the terminal
      return { action, tree: id, decide: oneOf(q, "decide", LINK_HYPOTHESES_DECIDE) };
    }
    case "sync-undo":
      return { action, tree: id, intake: idOf(q, "intake", INPUT, true)! };
    case "sync": {
      // the send the app knows by the mark the bridge gave it; none: the newest that waits
      const intake = q.get("intake") ?? "";
      if (intake && !RECEIVED.test(intake)) throw new LinkError("no send named");
      return { action, tree: id, do: oneOf(q, "do", LINK_SYNC_DOS, "show"), ...(intake ? { intake } : {}) };
    }
    case "direction":
      return { action, tree: id, id: idOf(q, "id", RESEARCH, true)!, do: oneOf(q, "do", LINK_DIRECTION_DOS) };
    case "finish": {
      // a session at work, or a run (spec 126: its session's agent writes down what it found, the run ends) — one of them
      if (q.has("run")) {
        if (q.has("session")) throw new LinkError("run or session, not both");
        const run = q.get("run") ?? "";
        if (!LINK_RUN.test(run)) throw new LinkError("no run named");
        return { action, tree: id, run };
      }
      return { action, tree: id, session: idOf(q, "session", SESSION, true)! };
    }
    case "archive": {
      // the archive whose question the person answers in the terminal — only its host, never the answer
      const host = (q.get("host") ?? "").toLowerCase();
      if (!HOST.test(host)) throw new LinkError("no archive named");
      // the app's request the person answers there (core/archivesign.ts): its id beside it, one never without the other
      if (q.has("do") || q.has("req")) {
        const req = q.get("req") ?? "";
        if (q.get("do") !== "sign" || !REQ.test(req)) throw new LinkError("no request named");
        return { action, tree: id, host, do: "sign", req };
      }
      return { action, tree: id, host };
    }
    case "experiment":
      // which experiment and on or off: fixed values only
      return { action, tree: id, name: oneOf(q, "name", LINK_EXPERIMENTS), do: oneOf(q, "do", LINK_EXPERIMENT_DOS) };
    case "history":
      // a place's record and the one thing done: only its ID, never its name
      return { action, tree: id, place: idOf(q, "place", PLACE, true)!, do: oneOf(q, "do", LINK_HISTORY_DOS) };
    case "places": {
      // the places to identify: the one thing done (required), one place by its ID or the whole queue — never a name
      if (!q.has("do")) throw new LinkError("nothing to do named");
      const place = idOf(q, "place", PLACE, false);
      return { action, tree: id, do: oneOf(q, "do", LINK_PLACES_DOS), ...(place ? { place } : {}) };
    }
    case "work": {
      // the agent working on the queue: the one thing done (required); n tasks only with tasks, a whole number 1–100 of
      // at most three digits — never a text
      if (!q.has("do")) throw new LinkError("nothing to do named");
      const what = oneOf(q, "do", LINK_WORK_DOS);
      // a run of one line (spec 126, feature run.lines): its ID as the app sends it
      const line = q.has("research") ? (q.get("research") ?? "") : undefined;
      if (line !== undefined && !LINK_LINE.test(line)) throw new LinkError("research is a line's ID, G…");
      // what this run alone works with (spec 181, feature run.choose; with every kind of work): an agent's id, a model's
      // id ("": the agent's own), an effort's word ("": the agent's own) — never a text; checked in the terminal against
      // what the research offers, never kept
      const agent = q.has("agent") ? (q.get("agent") ?? "") : undefined;
      if (agent !== undefined && !LINK_AGENT.test(agent)) throw new LinkError("agent is an agent's id");
      const model = q.has("model") ? (q.get("model") ?? "") : undefined;
      if (model !== undefined && !MODEL_ID.test(model)) throw new LinkError("model is a model's id");
      const effort = q.has("effort") ? (q.get("effort") ?? "") : undefined;
      if (effort !== undefined && !EFFORT_ID.test(effort)) throw new LinkError("effort is an effort's word");
      const choice = { ...(agent ? { agent } : {}), ...(model !== undefined ? { model } : {}), ...(effort !== undefined ? { effort } : {}) };
      const run = { ...(line ? { research: line } : {}), ...choice };
      if (q.has("task")) {
        if (line) throw new LinkError("task not with research");
        // the tasks named (feature work.tasks): only with do=tasks, never with n; IDs alone, at most LINK_WORK_MAX, each once
        if (what !== "tasks" || q.has("n")) throw new LinkError("task only with do=tasks, not with n");
        const ids = (q.get("task") ?? "").split(",").map((x) => x.trim().toUpperCase());
        if (!ids.length || ids.length > LINK_WORK_MAX || !ids.every((x) => TASK.test(x))) throw new LinkError(`task is 1–${LINK_WORK_MAX} task IDs, T…,T…`);
        return { action, tree: id, do: what, task: [...new Set(ids)].join(","), ...choice };
      }
      if (!q.has("n")) return { action, tree: id, do: what, ...run };
      if (what !== "tasks") throw new LinkError("n only with do=tasks");
      const n = q.get("n") ?? "";
      if (!/^\d{1,3}$/.test(n) || Number(n) < 1 || Number(n) > LINK_WORK_MAX) throw new LinkError(`n is 1–${LINK_WORK_MAX}`);
      return { action, tree: id, do: what, n: String(Number(n)), ...run };
    }
    case "runs": {
      // more runs of the agent at once (B087, feature run.limitLink): the new limit alone, a whole number run.parallel
      // takes — shown beside today's and set only on the person's yes in the terminal
      const max = q.get("max") ?? "";
      if (!/^\d{1,2}$/.test(max) || Number(max) < 1 || Number(max) > RUN_PARALLEL_MAX) throw new LinkError(`max is 1–${RUN_PARALLEL_MAX}`);
      return { action, tree: id, max: String(Number(max)) };
    }
    case "fixes": {
      // strom's fixes: all of them, one of strom's own by its id, or what one set right put back — only shown in the
      // terminal, set right or put back on the person's word there
      if (!q.has("id")) {
        if (q.has("do")) throw new LinkError("no fix named");
        return { action, tree: id };
      }
      const fix = oneOf(q, "id", LINK_FIX_IDS);
      return { action, tree: id, id: fix, ...(q.has("do") ? { do: oneOf(q, "do", LINK_FIX_DOS) } : {}) };
    }
    case "history-kinds": {
      // the kinds of history looked for: only the known kinds (normalized as strom config writes them), all or none,
      // or this computer's again (inherit=1, the research's own only) — the change, its estimate and the person's yes
      // in the terminal
      const scope = oneOf(q, "scope", LINK_KINDS_SCOPES, "tree");
      if (q.get("inherit") === "1") {
        if (scope !== "tree" || q.has("kinds")) throw new LinkError("inherit only for the research, without kinds");
        return { action, tree: id, scope, inherit: "1" };
      }
      if (q.has("inherit")) throw new LinkError("inherit=1 only");
      let kinds: string;
      try {
        kinds = normalizeKinds(q.get("kinds") ?? "");
      } catch {
        throw new LinkError("no kinds named");
      }
      return { action, tree: id, scope, kinds };
    }
    case "history-align": {
      // the history aligned with the kinds looked for: the preview and the person's yes in the terminal; prune=1 the
      // shared catalogs too (asked there again)
      if (q.has("prune") && q.get("prune") !== "1") throw new LinkError("prune=1 only");
      return { action, tree: id, ...(q.get("prune") === "1" ? { prune: "1" as const } : {}) };
    }
    case "house": {
      // a research of a house of the person's own taken in: the path asked in the terminal, never in the link
      const what = oneOf(q, "do", LINK_HOUSE_DOS);
      if (what === "import") return { action, tree: id, do: what };
      // the history of a house asked for: the house (and at most LINK_HOUSE_WITH neighbouring ones) by its record or its
      // key alone — looked up in the tree in the terminal, refused there when it is none of its houses
      const ref = (v: string) => {
        const x = v.normalize("NFC");
        if (HOUSE_ID.test(x.toUpperCase())) return x.toUpperCase();
        if (HOUSE_KEY.test(x)) return x;
        throw new LinkError("no house named");
      };
      const house = ref(q.get("house") ?? "");
      // a conversation about the house (spec 145 T2): the house alone, never neighbours
      if (what === "chat") {
        if (q.has("with")) throw new LinkError("a conversation is about one house");
        return { action, tree: id, do: what, house };
      }
      // town=add (spec 145 T31 Z2): its municipality made a place from the facts' text first, a fixed value only
      if (q.has("town") && q.get("town") !== "add") throw new LinkError("town=add only");
      const town = q.get("town") === "add" ? { town: "add" as const } : {};
      // which of its sources, and whether its people (spec 210): fixed words and IDs only
      if (q.has("scope") && q.has("sources")) throw new LinkError("scope or sources, not both");
      const chosen = q.has("sources") ? (q.get("sources") ?? "").split(",").map((x) => x.normalize("NFC")) : [];
      if (chosen.length > LINK_HOUSE_SOURCES || !chosen.every((x) => SOURCE_REF.test(x))) throw new LinkError("no sources named");
      const of = {
        ...(q.has("scope") ? { scope: oneOf(q, "scope", LINK_HOUSE_SCOPES) } : {}),
        ...(chosen.length ? { sources: chosen.join(",") } : {}),
        ...(q.has("what") ? { what: oneOf(q, "what", LINK_HOUSE_WHATS) } : {}),
      };
      if (!q.has("with")) return { action, tree: id, do: what, house, ...town, ...of };
      const more = (q.get("with") ?? "").split(",").map(ref);
      if (more.length > LINK_HOUSE_WITH) throw new LinkError(`at most ${LINK_HOUSE_WITH} houses with it`);
      return { action, tree: id, do: what, house, with: more.join(","), ...town, ...of };
    }
    case "back": {
      // back in time: the change by its hash only (never a day or a text); none: the earlier changes to pick from
      if (!q.has("change")) return { action, tree: id };
      const change = (q.get("change") ?? "").toLowerCase();
      if (!CHANGE.test(change)) throw new LinkError("no change named");
      return { action, tree: id, change };
    }
  }
  throw new LinkError(`unknown action "${action.slice(0, 32)}"`);
}

/** A link written again from what was checked in it: only its known parts (and the app's id of it), in one form (handed to a new terminal). */
export function linkText(link: Exclude<TakenLink, { action: "menu" }>, scheme: string = LINK_SCHEME): string {
  const { action, ...parts } = link;
  const q = new URLSearchParams(Object.entries(parts).filter((e): e is [string, string] => typeof e[1] === "string"));
  return `${scheme}://${action}?${q}`;
}

// ── the handler, per system ──

/**
 * Where it is: whether the scheme leads to this strom, to another program (or an older place of strom), or nowhere —
 * or unknown: the system did not answer (its program failed or took too long), which says nothing of the links.
 */
export type HandlerState = "ours" | "other" | "none" | "unknown";

/**
 * What the handler runs: this strom's Node and script, "link open", the link. A strom of its own settings folder
 * (STROM_CONFIG_DIR) gives its links that folder too (macOS, Linux: through env) — the same researches answer them.
 */
function handlerArgv(env: Env = {}, platform: NodeJS.Platform = process.platform): string[] {
  // the version in use (the entry), never this version's own folder an update removes later
  const { command, args } = lastingLauncher();
  const own = env.STROM_CONFIG_DIR && platform !== "win32" ? ["/usr/bin/env", `STROM_CONFIG_DIR=${env.STROM_CONFIG_DIR}`] : [];
  return [...own, command, ...args, "link", "open"];
}

/** macOS: the applet strom makes (a second installation's: "Strom Research (beta).app"). */
export function macApp(env: Env): string {
  return path.join(userHome(env), "Applications", `${handlerName(env)}.app`);
}

/** Linux: the entry that takes the links (the shortcut's own is strom-research.desktop). */
export const LINUX_ENTRY = "strom-research-link.desktop";

/** Linux: the entry's name for this strom's scheme (a second installation's: strom-research-beta-link.desktop). */
export function linuxEntryName(env: Env): string {
  return `${linkScheme(env)}-link.desktop`;
}

function linuxEntry(env: Env): string {
  return path.join(env.XDG_DATA_HOME ?? path.join(userHome(env), ".local", "share"), "applications", linuxEntryName(env));
}

/** Windows: the key of this strom's scheme, for this user. */
function winKey(env: Env): string {
  return `HKCU\\Software\\Classes\\${linkScheme(env)}`;
}

/** AppleScript string literal. */
function appleString(s: string): string {
  return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

/** A POSIX shell word. */
function shellWord(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

/**
 * The applet's script: a link comes as an Apple Event (open location); opened by itself, the menu. strom runs in
 * the background, so the applet ends at once; what strom has to say it says in a window or a terminal of its own.
 */
export function macScript(argv: string[]): string {
  const run = argv.map(shellWord).join(" ");
  return [
    "on open location theURL",
    `\tdo shell script ${appleString(`${run} `)} & quoted form of theURL & ${appleString(" >/dev/null 2>&1 &")}`,
    "end open location",
    "on run",
    `\tdo shell script ${appleString(`${run} >/dev/null 2>&1 &`)}`,
    "end run",
    "",
  ].join("\n");
}

/** Windows: the command in the registry — strom's Node itself, the link one argument. */
export function windowsCommand(argv: string[] = handlerArgv({}, "win32")): string {
  return [...argv, "%1"].map((a) => `"${a}"`).join(" ");
}

/** A word of a .desktop Exec line, quoted as the spec says; "%" doubled. */
function desktopWord(s: string): string {
  const quoted = /[\s"'\\$`<>~|&;*?#()]/.test(s) ? `"${s.replace(/([\\"`$])/g, "\\$1")}"` : s;
  // …and a .desktop value escapes its backslashes once more
  return quoted.replace(/\\/g, "\\\\").replace(/%/g, "%%");
}

export function linuxDesktopEntry(argv: string[], scheme: string = LINK_SCHEME, name = "Strom Research"): string {
  return [
    "[Desktop Entry]",
    "Type=Application",
    `Name=${name}`,
    "NoDisplay=true",
    `Exec=${argv.map(desktopWord).join(" ")} %u`,
    `Icon=${ICON.png}`,
    "Terminal=false",
    `MimeType=x-scheme-handler/${scheme};`,
    "",
  ].join("\n");
}

export type Sys = (cmd: string, args: string[]) => { status: number | null; stdout: string };

const sys: Sys = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 30_000, windowsHide: true });
  return { status: r.error ? null : r.status, stdout: r.stdout ?? "" };
};

const LSREGISTER = "/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister";

/** The app the system opens a link of this scheme with (macOS), "" for none, undefined when the system did not answer. */
function macHandlerPath(run: Sys, scheme: string): string | undefined {
  const js = `ObjC.import("AppKit");var u=$.NSWorkspace.sharedWorkspace.URLForApplicationToOpenURL($.NSURL.URLWithString("${scheme}://status"));u.isNil()?"":u.path.js`;
  const r = run("osascript", ["-l", "JavaScript", "-e", js]);
  return r.status === 0 ? r.stdout.trim() : undefined;
}

/** The mark inside strom's applet: what it runs (another strom's applet, or one of an older place, is not ours). */
function macMark(app: string): string {
  return path.join(app, "Contents", "Resources", "strom-link.json");
}

/**
 * linkHandlerState without waiting: the system asked by a program in the background (the bridge answers meanwhile).
 * What it answers is read the same way.
 */
export type SysLater = (cmd: string, args: string[]) => Promise<{ status: number | null; stdout: string }>;

const sysLater: SysLater = (cmd, args) =>
  new Promise((resolve) => {
    // a program that failed to start or was stopped for taking too long: no status (no answer)
    execFile(cmd, args, { encoding: "utf8", timeout: 30_000, windowsHide: true }, (err, stdout) => resolve({ status: err ? (typeof err.code === "number" ? err.code : null) : 0, stdout: stdout ?? "" }));
  });

export async function linkHandlerStateLater(env: Env, platform: NodeJS.Platform = process.platform, exec: SysLater = sysLater): Promise<HandlerState> {
  if (env.STROM_NO_INSTALL === "1" && exec === sysLater) return "none";
  const calls: { cmd: string; args: string[]; r: { status: number | null; stdout: string } }[] = [];
  // the commands it would run, found by a dry pass, then each asked in the background
  linkHandlerState(env, platform, (cmd, args) => {
    calls.push({ cmd, args, r: { status: null, stdout: "" } });
    return { status: null, stdout: "" };
  });
  for (const c of calls) c.r = await exec(c.cmd, c.args);
  return linkHandlerState(env, platform, (cmd, args) => calls.find((c) => c.cmd === cmd && JSON.stringify(c.args) === JSON.stringify(args))?.r ?? { status: null, stdout: "" });
}

/**
 * Does the scheme lead to this strom? No system is asked from a test (STROM_NO_INSTALL). "none" only when the system
 * answered that nothing takes the links; a query that failed or timed out is "unknown" (found: a bridge said no links
 * for a minute while osascript was slow, and the Strom app forgot them).
 */
export function linkHandlerState(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys): HandlerState {
  if (env.STROM_NO_INSTALL === "1" && run === sys) return "none";
  const argv = handlerArgv(env, platform);
  if (platform === "darwin") {
    const at = macHandlerPath(run, linkScheme(env));
    if (at === undefined) return "unknown";
    if (!at) return "none";
    const app = macApp(env);
    if (path.resolve(at) !== path.resolve(app)) return "other";
    try {
      return JSON.stringify((JSON.parse(fs.readFileSync(macMark(app), "utf8")) as { argv?: string[] }).argv) === JSON.stringify(argv) ? "ours" : "other";
    } catch {
      return "other";
    }
  }
  if (platform === "win32") {
    const r = run("reg.exe", ["query", `${winKey(env)}\\shell\\open\\command`, "/ve"]);
    // reg.exe that answered: no such key (1); one that did not run or answer: nothing known
    if (r.status === null) return "unknown";
    if (r.status !== 0) return "none";
    const value = /REG_(?:EXPAND_)?SZ\s+(.*)$/m.exec(r.stdout)?.[1]?.trim();
    return value === windowsCommand(argv) ? "ours" : value ? "other" : "none";
  }
  const r = run("xdg-mime", ["query", "default", `x-scheme-handler/${linkScheme(env)}`]);
  if (r.status === null) return "unknown";
  const entry = r.status === 0 ? r.stdout.trim() : "";
  if (!entry) return "none";
  if (entry !== linuxEntryName(env)) return "other";
  try {
    return fs.readFileSync(linuxEntry(env), "utf8") === linuxDesktopEntry(argv, linkScheme(env), handlerName(env)) ? "ours" : "other";
  } catch {
    return "other";
  }
}

/** The actions a link can do here: all of them while the scheme leads to this strom, else none. */
export function linkActions(state: HandlerState): string[] {
  return state === "ours" ? [...LINK_ACTIONS] : [];
}

/** Register the scheme for this user (or register it again: this strom moved, was updated); true when it leads to this strom now. */
export function registerLinks(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys): boolean {
  if (env.STROM_NO_INSTALL === "1" && run === sys) return false;
  // an isolated installation without a command of its own: the links stay the person's own strom's
  if (noLinks(env)) return false;
  const argv = handlerArgv(env, platform);
  const scheme = linkScheme(env);
  const name = handlerName(env);
  const suffix = ownSuffix(env);
  if (platform === "darwin") {
    const app = macApp(env);
    fs.mkdirSync(path.dirname(app), { recursive: true });
    // The new applet is made beside, whole (its mark, its seal), and only then put in the old one's place: the links
    // lead here at every moment (found on Mac: made again in place, a bridge said no links meanwhile and the Strom app
    // forgot them). An applet that cannot be made leaves the one there as it was.
    const work = path.join(path.dirname(app), `.strom-link-${process.pid}`);
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work);
    try {
      const fresh = path.join(work, path.basename(app));
      const script = path.join(work, "strom-link.applescript");
      fs.writeFileSync(script, macScript(argv));
      if (run("osacompile", ["-o", fresh, script]).status !== 0 || !fs.existsSync(fresh)) return false;
      const plist = path.join(fresh, "Contents", "Info.plist");
      run("plutil", ["-replace", "CFBundleIdentifier", "-string", `info.stromapp.research.link${suffix ? `.${suffix}` : ""}`, plist]);
      run("plutil", ["-replace", "CFBundleName", "-string", name, plist]);
      run("plutil", ["-replace", "LSUIElement", "-bool", "true", plist]);
      run("plutil", ["-replace", "CFBundleURLTypes", "-json", JSON.stringify([{ CFBundleURLName: name, CFBundleURLSchemes: [scheme] }]), plist]);
      // its icon: Strom Research's own
      if (fs.existsSync(ICON.png)) run("sips", ["-s", "format", "icns", ICON.png, "--out", path.join(fresh, "Contents", "Resources", "applet.icns")]);
      fs.writeFileSync(macMark(fresh), JSON.stringify({ argv }, null, 2));
      // the applet's seal covers its Info.plist: sealed again, by itself (no one's certificate)
      run("codesign", ["--force", "--sign", "-", fresh]);
      // into its place: a folder is not renamed over another, so the old one aside first — a moment of two renames
      if (fs.existsSync(app)) fs.renameSync(app, path.join(work, "old.app"));
      fs.renameSync(fresh, app);
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
    }
    run(LSREGISTER, ["-f", app]);
    return linkHandlerState(env, platform, run) === "ours";
  }
  if (platform === "win32") {
    // each value written over the one there (reg add /f): the command is never missing meanwhile
    const add = (key: string, args: string[]) => run("reg.exe", ["add", key, ...args, "/f"]).status === 0;
    const key = winKey(env);
    const ok =
      add(key, ["/ve", "/d", `URL:${name}`]) &&
      add(key, ["/v", "URL Protocol", "/d", ""]) &&
      add(`${key}\\DefaultIcon`, ["/ve", "/d", ICON.ico]) &&
      add(`${key}\\shell\\open\\command`, ["/ve", "/d", windowsCommand(argv)]);
    return ok && linkHandlerState(env, platform, run) === "ours";
  }
  const file = linuxEntry(env);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // written beside, then put in its place: never read half written
  fs.writeFileSync(`${file}.${process.pid}`, linuxDesktopEntry(argv, scheme, name));
  fs.renameSync(`${file}.${process.pid}`, file);
  run("xdg-mime", ["default", linuxEntryName(env), `x-scheme-handler/${scheme}`]);
  run("update-desktop-database", [path.dirname(file)]);
  return linkHandlerState(env, platform, run) === "ours";
}

/**
 * After an update: the links lead to this strom again — only where strom set them up on this person's yes (`said`,
 * the user config's `links`); another installation's (one key for all on Windows) is never taken quietly.
 */
export function refreshLinks(said: string | undefined, env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys, inst: Installation = installation()): boolean {
  if (said !== "yes" || noLinks(env) || !linkFiles(env, platform, run).length || linkHandlerState(env, platform, run) === "ours") return false;
  if (!linksTakeable(env, platform, run, inst)) return false;
  return registerLinks(env, platform, run);
}

/**
 * May this strom set the links up again without asking: nothing of strom's there, this strom's own, one of a strom no
 * longer there, an older place of this very installation with the same settings folder, or a run of strom's sources —
 * never another installation still on this computer (`mayTakeOver`): it keeps them, strom doctor and strom link status
 * say where they lead, strom link on (the person's) takes them.
 */
export function linksTakeable(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys, inst: Installation = installation()): boolean {
  const owner = linkOwner(env, platform, run);
  if (owner.owner !== "other") return true;
  if (!mayTakeOver(owner.program, inst)) return false;
  // this installation with another settings folder is another strom's researches: kept (Windows names none)
  const mine = !!owner.program && holdsPath(ownFolder(inst), owner.program);
  return !mine || platform === "win32" || (owner.config ?? "") === (env.STROM_CONFIG_DIR ?? "");
}

/** What strom put there for the links (for strom uninstall): the applet, the registry key or the entry. */
export function linkFiles(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys): string[] {
  if (platform === "darwin") return fs.existsSync(macApp(env)) && fs.existsSync(macMark(macApp(env))) ? [macApp(env)] : [];
  if (platform === "win32") {
    if (env.STROM_NO_INSTALL === "1" && run === sys) return [];
    const r = run("reg.exe", ["query", `${winKey(env)}\\shell\\open\\command`, "/ve"]);
    return r.status === 0 && /link"? "?open/.test(r.stdout) ? [winKey(env)] : [];
  }
  return fs.existsSync(linuxEntry(env)) ? [linuxEntry(env)] : [];
}

/**
 * Whose the registration is: this strom's, another strom's still on this computer (another installation — on Windows
 * one key for all), one of a strom no longer there (its program gone: stale), or none.
 */
export function linkOwner(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys): { owner: "ours" | "other" | "stale" | "none"; program?: string; config?: string } {
  if (!linkFiles(env, platform, run).length) return { owner: "none" };
  const argv = handlerArgv(env, platform);
  // what it runs: the words before "link open", the files among them
  const whose = (words: string[], ours: boolean) => {
    if (ours) return { owner: "ours" as const };
    const files = words.slice(0, Math.max(0, words.indexOf("link"))).filter((w) => (platform === "win32" ? path.win32 : path.posix).isAbsolute(w) && !w.includes("="));
    const program = files[files.length - 1];
    // the settings folder it was set up with (macOS, Linux: env STROM_CONFIG_DIR=…)
    const config = words.find((w) => w.startsWith("STROM_CONFIG_DIR="))?.slice("STROM_CONFIG_DIR=".length);
    return { owner: files.every((f) => fs.existsSync(f)) && files.length ? ("other" as const) : ("stale" as const), ...(program ? { program } : {}), ...(config ? { config } : {}) };
  };
  if (platform === "darwin") {
    let words: string[] = [];
    try {
      words = (JSON.parse(fs.readFileSync(macMark(macApp(env)), "utf8")) as { argv?: string[] }).argv ?? [];
    } catch {
      // a mark not read: a strom no longer known
    }
    return whose(words, JSON.stringify(words) === JSON.stringify(argv));
  }
  if (platform === "win32") {
    const value = /REG_(?:EXPAND_)?SZ\s+(.*)$/m.exec(run("reg.exe", ["query", `${winKey(env)}\\shell\\open\\command`, "/ve"]).stdout)?.[1]?.trim() ?? "";
    return whose([...value.matchAll(/"([^"]*)"|(\S+)/g)].map((m) => m[1] ?? m[2]!), value === windowsCommand(argv));
  }
  const text = fs.readFileSync(linuxEntry(env), "utf8");
  const exec = /^Exec=(.*)$/m.exec(text)?.[1] ?? "";
  const words = [...exec.matchAll(/"((?:[^"\\]|\\.)*)"|(\S+)/g)].map((m) => (m[1] ?? m[2]!).replace(/\\(.)/g, "$1"));
  return whose(words, text === linuxDesktopEntry(argv, linkScheme(env), handlerName(env)));
}

/**
 * What strom doctor and strom link status say of links that do not lead here: another strom still on this computer
 * by its program (strom link on takes them, the person's), else the plain state.
 */
export function linkStateText(state: HandlerState, env: Env, display: (p: string) => string = (p) => p, platform: NodeJS.Platform = process.platform, run: Sys = sys): { key: "ui.doc.links.elsewhere" | `ui.doc.links.${HandlerState}`; where?: string } {
  if (state === "other") {
    const owner = linkOwner(env, platform, run);
    if (owner.owner === "other" && owner.program) return { key: "ui.doc.links.elsewhere", where: display(owner.program) };
  }
  return { key: `ui.doc.links.${state}` };
}

/** Take the scheme off again (strom link off, strom uninstall); true when nothing of strom's is left for it. */
export function unregisterLinks(env: Env, platform: NodeJS.Platform = process.platform, run: Sys = sys): boolean {
  if (noLinks(env)) return true;
  // another installation's stays (found on Windows: a test installation's uninstall took the main one's key)
  if (linkOwner(env, platform, run).owner === "other") return true;
  if (platform === "darwin") {
    const app = macApp(env);
    if (fs.existsSync(macMark(app))) {
      run(LSREGISTER, ["-u", app]);
      fs.rmSync(app, { recursive: true, force: true });
    }
    return !fs.existsSync(app) || !fs.existsSync(macMark(app));
  }
  if (platform === "win32") {
    if (!linkFiles(env, platform, run).length) return true;
    return run("reg.exe", ["delete", winKey(env), "/f"]).status === 0;
  }
  const file = linuxEntry(env);
  fs.rmSync(file, { force: true });
  // the default the entry was given goes with it
  const list = path.join(env.XDG_CONFIG_HOME ?? path.join(userHome(env), ".config"), "mimeapps.list");
  try {
    const text = fs.readFileSync(list, "utf8");
    const kept = text.split("\n").filter((l) => !(l.startsWith(`x-scheme-handler/${linkScheme(env)}=`) && l.includes(linuxEntryName(env))));
    if (kept.length !== text.split("\n").length) fs.writeFileSync(list, kept.join("\n"));
  } catch {
    // no list
  }
  return true;
}
