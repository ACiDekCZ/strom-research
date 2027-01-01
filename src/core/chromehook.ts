// The agent's browser (Claude in Chrome) kept like its web fetch (core/web.ts): the tree's Claude Code settings run
// `strom net web --hook` before the browser's navigate and before each tool that acts on a page, and after a navigate
// ran or failed (agents/files.ts). It answers:
//
//   - navigate (an address; one without its scheme is https://, as the browser takes it): the same decision as a web
//     fetch of it, on the route of a person's browser (core/webgate.ts browserGate) — the bridge's address refused; a
//     closed archive, a refusal of strom's client, a path robots.txt keeps automated tools off, images by hand only:
//     refused with the web fetch's words and the way on; an archive only a person's browser goes to opens to it within
//     its level and the person's permission ("through the browser"), at a person's pace (core/terms.ts humanPace, the
//     slower of it and the host's). Recorded in .strom/metrics/fetch.jsonl (via "web", the tool's own name), counted
//     and paced together with the web fetches of the same site and host (the same thresholds of a session, the same
//     question past web.perHost in a conversation, refused in a run nobody watches). back/forward: as a navigate to the
//     tab's last address known; a tab of none: let go, not counted.
//   - a tool on a page (computer, find, read_page, get_page_text, form_input, javascript_tool, read_network_requests,
//     read_console_messages): it names no address — the host is the one of the tab's last navigate let through (kept in
//     .strom/metrics/chrome-tabs.json by the agent's session and the tab). A host strom must leave alone now — its
//     archive forbids automated access, it refused strom's client, it is left alone after a refusal or its limit —
//     refused; a script that names the bridge refused; the rest let go, never counted: strom's own browser plan runs its
//     requests through javascript_tool at times its limiter reserved, counted there once. A short call of strom media
//     save (core/browser.ts saveCall, 1129) let go is given to the tool as the image's script (updatedInput, no
//     decision with it): the agent never writes the ~12,000 characters out again for each image. In a tab the hook
//     knows nothing of, the same checks go by the page the image was given for (its record), before any script.
//     Claude Code's auto and dontAsk modes (the hook's permission_mode; dontAsk is strom run's): its review of a call of
//     the browser comes before the hook, and a call whose input a hook changed is refused as not reviewed — so there the
//     hook never changes a call: a short call is refused with the way on (the whole script in the call, strom media save
//     --full; a batch's script from strom media save --next-batch), and the mode is kept (agentModeOf; strom run gives
//     it in STROM_AGENT_MODE too) so that strom media save gives those at once. Whatever a mode is named: once Claude
//     Code refused a call the hook changed (its PermissionDenied hook, the call's id kept as it was changed), the hook
//     changes no call in that agent session any more, and a save script refused counts as saved nothing (the agent's
//     to do once more, never held back by the browser for the person).
//
// What the hook cannot see: a click or a typed address that leads to another page or another site (the tab's host is
// known from navigate alone; where the page navigated to sent the tab on by itself is read from the list of tabs in the
// navigate's answer: a site by hand is shut at once, its page not read either), and requests a page makes by itself. The rules say it: from page to page of an archive
// through navigate to the address, never by clicking through a series of pages. Codex's browser is kept by the address
// its code names (core/codexhook.ts, once the person confirmed the tree's hooks in Codex). Agents without strom's hooks
// before a browser (OpenCode, Grok, Antigravity's own browser) are held by their rules alone: strom net web --check <url>
// --browser, and never to an archive only a person's browser goes to (core/browserhelp.ts; checked 4 November 2026:
// none of them has a hook before its browser strom could read an address from).
// The hook never stands in the way by itself: anything wrong lets the call go.
//
// The built-in browser of Claude's desktop app (its browser pane: mcp__Claude_Browser__*, mcp__remote-devices__…) is
// kept the same way (seen 6 November 2026, the app 2.1.317 runs the tree's hooks before its tools): navigate,
// preview_start and tabs_create go to an address (tool_input.url) and are answered as navigate; its page tools by the
// host of their tab (tool_input.tabId — a word like "seed", none: the active one). preview_start opens a new tab and says
// its tabId only after it ran: the hook after it keeps the tab under that id, and the tabs its answer lists (its "Tab
// Context": each tab with its address) by their address now. Its tabs are kept apart from Chrome's (their own key: the
// same tabId never stands for both). An address of this computer (localhost, 127.0.0.1) is nothing of an archive's: let
// go uncounted — the bridge refused first, as everywhere.

import { beatSession } from "./holds.ts";
import fs from "node:fs";
import path from "node:path";
import { APP_BROWSER_NAVIGATE, APP_BROWSER_PAGE_TOOLS, APP_BROWSER_PREFIXES, CHROME_NAVIGATE, CHROME_PAGE_TOOLS, CHROME_TABS_CONTEXT, CHROME_TOOL_PREFIX } from "./browser.ts";
import { bridgeMarks, bridgeRefusal, reachesBridge } from "./bridgeguard.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import { metricsDir, samePage, webHost } from "./metrics.ts";
import { clock, hostState } from "./net.ts";
import { Settings } from "./config.ts";
import { currentSession } from "./session.ts";
import { findTreeUpwards, Tree } from "./tree.ts";
import { answerWebEvent, type WebAnswer, type WebEvent } from "./web.ts";
import { archiveHeldText, takeSiteFor } from "./archiveholds.ts";
import { browserGate, type WebGate } from "./webgate.ts";
import { wakeBrowserWaits } from "./browserwait.ts";
import { loadSaves, markedSaveScript, noteNoAnswers, noteSaveAnswer, parseSaveCall, savedCallScript } from "./browser.ts";
import { phrase } from "./phrases.ts";
import { batchAfter, batchCallAnswer, batchMarkOf, batchPage, batchRefused, batchStarting, hostStopped, parseBatchCall, stopOf, type BatchHookContext } from "./browserbatch.ts";
import { browserPace, loadArchives } from "./terms.ts";
import { netDirOf } from "./webgate.ts";
import { registeredImages } from "./inboxwait.ts";
import { runs, runsArg, shellArg } from "../cli/format.ts";
import type { Env } from "./paths.ts";
import { askTrouble, levelAt } from "./archivetrouble.ts";
import { isLook, isStep, refusedUnderConsent, signedToolRefused } from "./signedsave.ts";
import { coversWork, signedOf } from "./signed.ts";

/** One call of a tool of Claude in Chrome (or of the desktop app's built-in browser) as Claude Code's hook gives it. */
export interface ChromeEvent {
  /** The tool's full name (mcp__claude-in-chrome__navigate). */
  tool: string;
  /** Its own name (navigate, computer, …). */
  name: string;
  /** The built-in browser of Claude's desktop app (mcp__Claude_Browser__…), not Claude in Chrome. */
  app?: true;
  /** Codex's browser (its node_repl's code, core/codexhook.ts): one tab per agent session, the agent named codex. */
  codex?: true;
  tab?: string;
  /** After a call of the built-in browser: the tab it ran in or opened (its answer's tabId). */
  opened?: string;
  /** After a call that lists the browser's tabs: each with its address now. */
  tabs?: { tab: string; url: string }[];
  /** navigate: the address as given (back, forward too). */
  url?: string;
  /** javascript_tool: its script. */
  text?: string;
  /** computer: its action (screenshot, left_click, key …). */
  action?: string;
  /** computer: what it writes ends a line (a form sent). */
  sends?: true;
  /** Codex: the whole code of the call, its page's address in it or not. */
  code?: string;
  /** javascript_tool: the tool's whole input as the agent gave it (a short call of strom's given back expanded — 1129). */
  input?: Record<string, unknown>;
  /** javascript_tool, after it ran: what it answered (strom's save script: kept on its image's record, 1130). */
  answer?: string;
  /** Claude Code's permission mode of the call (its hook's permission_mode: default, auto, dontAsk, bypassPermissions …). */
  mode?: string;
  agentSession?: string;
  toolUse?: string;
  cwd?: string;
  /** After the call (post), after it failed (failed), or Claude Code refused it (denied: its PermissionDenied hook). */
  phase?: "post" | "failed" | "denied";
  error?: string;
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** The agent's hook event on stdin: a call of Claude in Chrome's navigate or a page tool, else undefined. */
export function chromeEvent(text: string): ChromeEvent | undefined {
  let j: Record<string, unknown>;
  try {
    const v = JSON.parse(text) as unknown;
    if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
    j = v as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const tool = str(j.tool_name);
  if (!tool) return undefined;
  const appPrefix = APP_BROWSER_PREFIXES.find((p) => tool.startsWith(p));
  let name: string;
  if (tool.startsWith(CHROME_TOOL_PREFIX)) {
    name = tool.slice(CHROME_TOOL_PREFIX.length);
    if (tool !== CHROME_NAVIGATE && tool !== CHROME_TABS_CONTEXT && !(CHROME_PAGE_TOOLS as readonly string[]).includes(name)) return undefined;
  } else if (appPrefix) {
    name = tool.slice(appPrefix.length);
    if (!(APP_BROWSER_NAVIGATE as readonly string[]).includes(name) && !(APP_BROWSER_PAGE_TOOLS as readonly string[]).includes(name)) return undefined;
  } else return undefined;
  const input = (j.tool_input ?? {}) as Record<string, unknown>;
  const ev: ChromeEvent = { tool, name, ...(appPrefix ? { app: true as const } : {}) };
  const tab = appTab(input.tabId);
  // Claude in Chrome's tabs are numbers; the built-in browser's words ("seed")
  if (tab && (appPrefix || /^\d+$/.test(tab))) ev.tab = tab;
  if (isNavigate(ev)) {
    const url = str(input.url);
    if (!url) return undefined;
    ev.url = url;
  }
  if (name === "computer") {
    const action = str(input.action);
    if (action) ev.action = action;
    if (action === "type" && typeof input.text === "string" && /[\r\n]/u.test(input.text)) ev.sends = true;
  }
  if (name === "javascript_tool") {
    const script = typeof input.text === "string" ? input.text : undefined;
    if (script) ev.text = script;
    ev.input = input;
    if (!appPrefix && (str(j.hook_event_name) ?? "").toLowerCase() === "posttooluse") ev.answer = responseText(j.tool_response).slice(0, 4000);
  }
  const event = (str(j.hook_event_name) ?? "").toLowerCase();
  if (event === "posttooluse") ev.phase = "post";
  else if (event === "posttoolusefailure") {
    ev.phase = "failed";
    const error = str(j.error);
    if (error) ev.error = error;
  } else if (event === "permissiondenied") {
    ev.phase = "denied";
    const reason = str(j.reason);
    if (reason) ev.error = reason;
  }
  const sid = str(j.session_id);
  if (sid) ev.agentSession = sid;
  const mode = str(j.permission_mode);
  if (mode) ev.mode = mode;
  const use = str(j.tool_use_id);
  if (use) ev.toolUse = use;
  const cwd = str(j.cwd);
  if (cwd) ev.cwd = cwd;
  // after a call of the built-in browser: the tab it opened or ran in, and the tabs it lists with their addresses
  if (appPrefix && ev.phase === "post") {
    const said = responseText(j.tool_response);
    const opened = /"tabId"\s*:\s*(?:"([^"\\]{1,80})"|(\d{1,15}))/u.exec(said) ?? /Executed on tabId:\s*([^\s,;]{1,80})/u.exec(said);
    const id = appTab(opened?.[1] ?? opened?.[2]);
    if (id) ev.opened = id;
    const tabs = listedTabs(said);
    if (tabs.length) ev.tabs = tabs;
  } else if (ev.phase === "post" && (name === "computer" || tool === CHROME_NAVIGATE || tool === CHROME_TABS_CONTEXT)) {
    // (never after a tool whose answer is the page's own text: its words are no list of tabs)
    const tabs = listedTabs(responseText(j.tool_response));
    if (tabs.length) ev.tabs = tabs;
  }
  return ev;
}

/** The tabs a tool's answer lists: "• tabId 12: "title" ("https://…")", or tabs_context_mcp's availableTabs. */
function listedTabs(said: string): { tab: string; url: string }[] {
  const tabs = new Map<string, string>();
  const json = /\{\s*"availableTabs"\s*:.*\}/su.exec(said)?.[0].split(/\n\s*\n/u)[0];
  if (json)
    try {
      const v = JSON.parse(json) as { availableTabs?: unknown };
      for (const x of Array.isArray(v.availableTabs) ? (v.availableTabs as { tabId?: unknown; url?: unknown }[]) : []) {
        const t = appTab(x?.tabId);
        if (t && typeof x.url === "string") tabs.set(t, x.url);
      }
    } catch {
      // not as strom knows it: the lines below, if any
    }
  for (const m of said.matchAll(/^[ \t]*[•*-][ \t]*tabId[ \t]+([^\s:]{1,80}):.*\("([^"\s]+)"\)[ \t]*$/gmu)) {
    const t = appTab(m[1]);
    if (t) tabs.set(t, m[2]!);
  }
  return [...tabs].map(([tab, url]) => ({ tab, url }));
}

/** A call that goes to an address: Claude in Chrome's navigate; the built-in browser's navigate, preview_start, tabs_create. */
export function isNavigate(ev: Pick<ChromeEvent, "name" | "app">): boolean {
  return ev.name === "navigate" || (!!ev.app && (APP_BROWSER_NAVIGATE as readonly string[]).includes(ev.name));
}

/** A tab's id as a tool gives it: a number, or a word of the built-in browser's ("seed"); else nothing. */
function appTab(v: unknown): string | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return /^[\p{L}\p{N}_.:-]{1,80}$/u.test(t) ? t : undefined;
}

/** The text of a tool's answer as the hook after it gives it (a list of text parts, a string, an object of them). */
function responseText(r: unknown, depth = 0): string {
  if (depth > 3 || r === undefined || r === null) return "";
  if (typeof r === "string") return r;
  if (Array.isArray(r)) return r.map((x) => responseText(x, depth + 1)).join("\n");
  if (typeof r === "object") {
    const o = r as Record<string, unknown>;
    if (typeof o.text === "string") return o.text;
    if (o.content !== undefined) return responseText(o.content, depth + 1);
    try {
      return JSON.stringify(o);
    } catch {
      return "";
    }
  }
  return "";
}

/** An address of this computer: nothing of an archive's (the bridge is refused before this). */
function loopbackHost(host: string): boolean {
  const h = host.replace(/^\[|\]$/g, "").toLowerCase();
  return h === "localhost" || h.endsWith(".localhost") || /^127\./.test(h) || h === "::1" || h === "0.0.0.0" || /^::ffff:127\./.test(h);
}

/** The browser's tabs as the hook last let them go: the agent's session and tab → the address and its host. */
export interface TabNote {
  url: string;
  host: string;
  at: number;
  /** Opened while the person's consent covered their whole work at its archive, or by a click from there (core/signed.ts): what is not open without it closes with it. */
  work?: true;
  /** Where the page navigated to sent the tab on by itself: another site, shut to the agent's browser — not read either. */
  landed?: true;
}

export const CHROME_TABS = "chrome-tabs.json";
/** A tab's address is forgotten after this (a day): the agent's session is long over. */
const TAB_KEEP_MS = 24 * 3600_000;
/** At most this many tabs kept (the newest). */
const TABS_MAX = 200;

/** A tab's key: the agent's session and the tab — the built-in browser's apart from Chrome's (the same id never both). */
const tabKey = (ev: ChromeEvent, tab = ev.tab) => `${ev.agentSession ?? "-"}#${ev.app ? "app:" : ev.codex ? "codex:" : ""}${tab ?? "?"}`;

function readTabs(root: string): Record<string, TabNote> {
  try {
    const v = readJsonIfExists<Record<string, TabNote>>(path.join(metricsDir(root), CHROME_TABS));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

/** The tab's last address let through (a navigate without a tab: the one the browser took for it). */
export function tabOf(root: string, ev: ChromeEvent): TabNote | undefined {
  const tabs = readTabs(root);
  const n = tabs[tabKey(ev)] ?? (ev.tab ? tabs[tabKey(ev, "?")] : undefined);
  return n && typeof n.url === "string" && typeof n.host === "string" ? n : undefined;
}

/**
 * When the hook last let a tab of the agent's browser go to this page, at or after a time (ms), as the tabs kept tell it
 * (each tab's last page only); never, or since gone on to another page: undefined. One of several images given one
 * script (strom media save --image 40,41,…, 1124) is waited for once its page was opened.
 */
export function pageShownSince(root: string, url: string, since: number): number | undefined {
  let at: number | undefined;
  for (const n of Object.values(readTabs(root))) if (typeof n?.url === "string" && typeof n.at === "number" && n.at >= since && samePage(n.url, url)) at = Math.max(at ?? 0, n.at);
  return at;
}

/** The tab the hook last let go to a page of this host (any session's, the latest): a batch's first page shown there. */
export function lastTabOn(root: string, host: string): TabNote | undefined {
  let last: TabNote | undefined;
  for (const n of Object.values(readTabs(root))) if (typeof n?.url === "string" && n.host === host && typeof n.at === "number" && (!last || n.at > last.at)) last = n;
  return last;
}

export const AGENT_MODE = "agent-mode.json";
/** The permission mode the hook saw counts this long (a conversation's hours); older, the next call of the browser says it. */
const MODE_KEEP_MS = 6 * 3600_000;

/**
 * Keep Claude Code's permission mode the hook saw on a call of the browser (only when it changed, or every ten minutes):
 * strom media save gives the whole script at once where the hook may not give it (auto).
 */
export function noteAgentMode(root: string, mode: string, now: number, session?: string): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  const file = path.join(metricsDir(root), AGENT_MODE);
  const was = readJsonIfExists<{ mode?: unknown; at?: unknown; session?: unknown }>(file);
  if (was?.mode === mode && (was.session ?? undefined) === session && typeof was.at === "number" && now - was.at < 10 * 60_000 && was.at <= now) return;
  writeJson(file, { mode, at: now, ...(session ? { session } : {}) });
}

/** The permission mode of Claude Code the hook last saw in this tree, within MODE_KEEP_MS; else undefined. */
export function agentModeOf(root: string, now = Date.now()): string | undefined {
  try {
    const v = readJsonIfExists<{ mode?: unknown; at?: unknown }>(path.join(metricsDir(root), AGENT_MODE));
    return typeof v?.mode === "string" && typeof v.at === "number" && now - v.at < MODE_KEEP_MS ? v.mode : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The permission modes of Claude Code where a call of Claude in Chrome whose input a hook changed is refused: its review
 * (the auto mode's classifier) comes before the hook, and a changed call is "not reviewed". auto; dontAsk, the mode of
 * strom run (runners/claude.ts) — its browser's calls go through the same classifier (found 30 November 2026, Claude
 * Code 2.1.332: "a hook changed this call's input after auto mode reviewed it" for every short call of a run); and
 * bypassPermissions as well (the same day, strom run and an interactive conversation at the level full: a subagent's
 * call of the browser refused so, the agent told to go on with other tasks). Any other name a newer Claude Code gives
 * a mode too: only default, acceptEdits and plan are known to run a changed call; an event with no mode at all, as
 * before.
 */
export function hookMayNotChange(mode: string | undefined): boolean {
  return !!mode && !HOOK_MAY_CHANGE.has(mode);
}

/** The permission modes of Claude Code known to run a call whose input strom's hook changed. */
const HOOK_MAY_CHANGE: ReadonlySet<string> = new Set(["default", "acceptEdits", "plan"]);

/** The environment variable strom run gives its agent: the permission mode it started Claude Code in (runners/claude.ts). */
export const AGENT_MODE_ENV = "STROM_AGENT_MODE";

export const HOOK_CHANGES = "hook-changes.json";
/** The calls the hook changed, kept a while: a refusal of one of them is known by its id (PermissionDenied). */
const CHANGES_KEPT = 50;

interface HookChanges {
  /** The calls the hook gave a script (their tool_use_id), latest last. */
  changed?: { use: string; session?: string; at: number }[];
  /** The agent sessions in which Claude Code refused a call the hook changed: when (ms). */
  refused?: Record<string, number>;
  /** The permission modes Claude Code refused a changed call in, in this tree: when (ms) — the next sessions too. */
  refusedIn?: Record<string, number>;
}

/**
 * How long a mode Claude Code refused a changed call in is remembered for the tree's next sessions: a version of Claude
 * Code that reviews each call in it (found 30 November 2026, 2.1.332: bypassPermissions too, a subagent's call of the
 * browser) refuses the first short call of every session otherwise — a refusal each, the way on after it.
 */
const REFUSED_MODE_KEEP_MS = 14 * 24 * 3600_000;

function readChanges(root: string): HookChanges {
  try {
    return readJsonIfExists<HookChanges>(path.join(metricsDir(root), HOOK_CHANGES)) ?? {};
  } catch {
    return {};
  }
}

/** A call the hook changed (its id): kept, so a refusal of it after is known as one. */
export function noteHookChange(root: string, use: string | undefined, session: string | undefined, now: number): void {
  if (!use || !fs.existsSync(path.join(root, ".strom"))) return;
  const c = readChanges(root);
  const changed = [...(c.changed ?? []).filter((x) => now - x.at < MODE_KEEP_MS), { use, ...(session ? { session } : {}), at: now }].slice(-CHANGES_KEPT);
  writeJson(path.join(metricsDir(root), HOOK_CHANGES), { ...c, changed });
}

/**
 * Claude Code refused a call (its PermissionDenied hook): one the hook changed — from now on the hook changes no call
 * in that agent session, whatever its mode is named (and strom media save gives whole scripts). True when it was one.
 */
export function noteHookChangeRefused(root: string, use: string | undefined, session: string | undefined, now: number, mode?: string): boolean {
  if (!use || !fs.existsSync(path.join(root, ".strom"))) return false;
  const c = readChanges(root);
  const was = (c.changed ?? []).find((x) => x.use === use);
  if (!was) return false;
  const key = session ?? was.session ?? "";
  const refused = Object.fromEntries(Object.entries(c.refused ?? {}).filter(([, at]) => now - at < MODE_KEEP_MS));
  refused[key] = now;
  // the mode it was refused in (the event's, else the one the hook saw last): the tree's next sessions in it as well
  const m = mode ?? agentModeOf(root, now);
  const refusedIn = Object.fromEntries(Object.entries(c.refusedIn ?? {}).filter(([, at]) => now - at < REFUSED_MODE_KEEP_MS));
  if (m) refusedIn[m] = now;
  writeJson(path.join(metricsDir(root), HOOK_CHANGES), { ...c, refused, ...(Object.keys(refusedIn).length ? { refusedIn } : {}) });
  return true;
}

/** Whether the hook changed this call (its tool_use_id): a batch's script the agent ran as strom printed it was not. */
export function hookChanged(root: string, use: string | undefined): boolean {
  return !!use && (readChanges(root).changed ?? []).some((x) => x.use === use);
}

/**
 * Whether Claude Code refused a call the hook changed in this agent session (within MODE_KEEP_MS), or in this tree in
 * the mode given (within REFUSED_MODE_KEEP_MS): no call changed, whole scripts from strom media save.
 */
export function hookChangeRefused(root: string, session: string | undefined, now = Date.now(), mode?: string): boolean {
  const c = readChanges(root);
  const at = c.refused?.[session ?? ""];
  if (typeof at === "number" && now - at < MODE_KEEP_MS && at <= now + 60_000) return true;
  const inMode = mode ? c.refusedIn?.[mode] : undefined;
  return typeof inMode === "number" && now - inMode < REFUSED_MODE_KEEP_MS && inMode <= now + 60_000;
}

/**
 * Whether strom media save gives whole scripts (no short call the hook would change): the mode strom run started
 * Claude Code in (its environment), else the one the hook last saw — auto or dontAsk; or a call the hook changed was
 * refused in the agent session the hook last saw.
 */
export function wholeScripts(root: string, env: Env, now = Date.now()): boolean {
  const given = env[AGENT_MODE_ENV];
  if (typeof given === "string" && given.trim()) return hookMayNotChange(given.trim()) || hookChangeRefused(root, lastAgentSession(root, now), now, given.trim());
  const seen = agentModeOf(root, now);
  return hookMayNotChange(seen) || hookChangeRefused(root, lastAgentSession(root, now), now, seen);
}

/** The agent session of the last call of the browser the hook saw (agent-mode.json), within MODE_KEEP_MS. */
function lastAgentSession(root: string, now: number): string | undefined {
  try {
    const v = readJsonIfExists<{ session?: unknown; at?: unknown }>(path.join(metricsDir(root), AGENT_MODE));
    return typeof v?.session === "string" && typeof v.at === "number" && now - v.at < MODE_KEEP_MS ? v.session : undefined;
  } catch {
    return undefined;
  }
}

/** Keep the tab's address (written whole, atomically; old tabs forgotten). */
function keepTab(root: string, ev: ChromeEvent, url: string, host: string, now: number, work: boolean): void {
  keepTabs(root, ev, [{ url, host, ...(work ? { work } : {}) }], now);
  // no answer of a script is kept there: what came of an image is told by its file alone
  if (ev.app || ev.codex) noteNoAnswers(root, (page) => samePage(page, url));
}

/**
 * Keep the addresses of tabs (each its own tab, else the event's): one of no host strom keeps (this computer's, a page of
 * the browser itself) forgets what the tab showed before — its page tools go by nothing known against them.
 */
export function keepTabs(root: string, ev: ChromeEvent, notes: { tab?: string; url: string; host?: string; work?: boolean; landed?: boolean }[], now: number): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  const tabs = readTabs(root);
  for (const n of notes) {
    const key = tabKey(ev, n.tab ?? ev.tab);
    if (n.host) tabs[key] = { url: n.url, host: n.host, at: now, ...(n.work ? { work: true as const } : {}), ...(n.landed ? { landed: true as const } : {}) };
    else delete tabs[key];
  }
  const kept = Object.entries(tabs)
    .filter(([, n]) => typeof n?.at === "number" && now - n.at < TAB_KEEP_MS)
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, TABS_MAX);
  writeJson(path.join(metricsDir(root), CHROME_TABS), Object.fromEntries(kept));
}

/** The address the browser goes to: one without its scheme is https://, as Claude in Chrome takes it. */
export function navigateUrl(given: string): string {
  return /^[\p{L}][\p{L}\p{N}+.-]*:/u.test(given) && !/^[^/:]+:\d+(?:[/?#]|$)/u.test(given) ? given : `https://${given}`;
}

/** The host a tab's address keeps (core/net.ts: no port), else nothing: a page of the browser itself, a file, this computer. */
export function keptHost(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol) || !u.hostname || loopbackHost(u.hostname)) return undefined;
    return webHost(url) ? u.hostname.toLowerCase().replace(/\.$/, "") : undefined;
  } catch {
    return undefined;
  }
}

/**
 * After a call of the built-in browser: the tab it opened (preview_start says its tabId only now) at the address it went
 * to, and every tab its answer lists at its address now (a click that led elsewhere too).
 */
function noteAppTabs(root: string, ev: ChromeEvent, now: number): void {
  const notes: { tab: string; url: string; host?: string }[] = [];
  if (ev.opened && isNavigate(ev) && ev.url && !/^(back|forward)$/i.test(ev.url)) {
    const url = navigateUrl(ev.url);
    notes.push({ tab: ev.opened, url, ...(keptHost(url) ? { host: keptHost(url)! } : {}) });
  }
  for (const t of ev.tabs ?? []) notes.push({ tab: t.tab, url: t.url, ...(keptHost(t.url) ? { host: keptHost(t.url)! } : {}) });
  if (notes.length) keepTabs(root, ev, notes, now);
}

/** The hosts of the archives where the person's consent covers their whole work there (core/signed.ts): most often none. */
export function workHosts(env: Env): ((host: string) => boolean) | undefined {
  try {
    const hosts = Object.entries(loadArchives(env).archives).filter(([, r]) => coversWork(signedOf(r))).map(([h]) => h);
    return hosts.length ? (host) => hosts.some((h) => host === h || host.endsWith(`.${h}`)) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * After a click, a key or a list of tabs of Claude in Chrome at an archive where the person's consent covers their whole
 * work: the tab the click opened, the page it led to — so its tools go by the page shown now. A look tells of a tab
 * strom did not know, never moves one it knows (a viewer writes its own address over the one given). Anywhere else
 * nothing is written: the tabs stand as their navigates were let go.
 */
function noteWorkTabs(root: string, ev: ChromeEvent, env: Env, now: number): void {
  if (!ev.tabs?.length) return;
  const hosts = workHosts(env);
  if (!hosts) return;
  const moved = ev.name !== "computer" || isStep(ev);
  const tabs = readTabs(root);
  const notes: { tab: string; url: string; host?: string; work?: boolean }[] = [];
  for (const t of ev.tabs) {
    const known = tabs[tabKey(ev, t.tab)];
    const host = keptHost(t.url);
    // (led by a click to another site, or back: that site's rules from then on)
    if (known ? !moved || samePage(known.url, t.url) || !(known.work || hosts(known.host) || (host && hosts(host))) : !host || !hosts(host)) continue;
    // (a tab of the archive that shows another site now is that site's; one of no address yet stays as it was)
    if (known && !host) continue;
    // (still at the site it was sent on to)
    notes.push({ tab: t.tab, url: t.url, host: host!, work: true, ...(known?.landed && known.host === host ? { landed: true } : {}) });
  }
  if (notes.length) keepTabs(root, ev, notes, now);
}

export const bareHost = (host: string): string => host.replace(/^www\./u, "");

/** Whether the agent's browser goes nowhere on this page: refused, forbidden, by hand only. */
export const shut = (g: WebGate): boolean => !g.allow && (g.why === "refused" || g.why === "forbidden" || g.why === "browser");

/**
 * After a navigate of Claude in Chrome its answer lists the tabs: where the page asked for sent this tab on to another
 * site by itself. One the agent's browser may not go to is kept as the tab's page at once — the rules of that site hold
 * from now, its page is not read either. A list only ever shuts: a site that is open stays kept as it was navigated to
 * (a viewer of the same archive, a login), so does a tab the list does not name.
 */
function noteLanded(root: string, ev: ChromeEvent, env: Env, now: number): void {
  const at = ev.tabs?.filter((t) => t.tab === ev.tab);
  const known = tabOf(root, ev);
  if (at?.length !== 1 || !known) return;
  const { url } = at[0]!;
  const host = keptHost(url);
  if (!host || bareHost(host) === bareHost(known.host)) return;
  const { g } = gateAt(root, env, url, ev, now);
  // (a viewer of an archive the person signed for: its pages go by the page given, as ever)
  if (shut(g) && !g.level?.signed) keepTabs(root, ev, [{ url, host, landed: true }], now);
  // (back from there: the page it shows again)
  else if (known.landed) keepTabs(root, ev, [{ url, host, work: !!workHosts(env)?.(host) }], now);
}

/** What strom lets the agent's browser do at a page now, for the session's task. */
export function gateAt(root: string, env: Env, url: string, ev: ChromeEvent, now: number) {
  const tree = Tree.open(root, env);
  const settings = new Settings(env, {});
  const session = currentSession(tree, env);
  const g = browserGate({ env, tree, url, shared: settings.shared()?.value, agent: ev.codex ? "codex" : "claude", ...(session?.task ? { task: session.task } : {}), now });
  return { tree, settings, session, g };
}

/** Whether this agent session has a tab at an archive where the person's consent covers their whole work. */
function worksThere(root: string, ev: ChromeEvent, env: Env): boolean {
  const hosts = workHosts(env);
  if (!hosts) return false;
  const mine = `${ev.agentSession ?? "-"}#`;
  return Object.entries(readTabs(root)).some(([k, n]) => k.startsWith(mine) && typeof n?.host === "string" && hosts(n.host));
}

/** The words of Claude in Chrome's failure of a tab outside the session's group ("Tab 12 is not in Claude's tab group …"). */
const NOT_IN_GROUP = /not in Claude.s tab group/iu;
/** …and of a browser that did not answer in time (a navigate or a script; "did not respond in time", "timed out after"). */
const NO_ANSWER = /did not respond in time|timed out/iu;

/**
 * After a call of Claude in Chrome failed: what to do with the tab (the brief's rule, brief/brief.ts BROWSER_TABS) —
 * a tab outside the session's group: its own tab; a browser that did not answer in time: a fresh tab, the work put aside
 * only after a second timeout. Anything else: nothing.
 */
export function failedTabAdvice(error: string | undefined): string | undefined {
  if (!error) return undefined;
  if (NOT_IN_GROUP.test(error)) return "strom: that tab is not in this session's group — open your own (tabs_create_mcp) and go on in it; never a tab of availableTabs outside the group.";
  if (NO_ANSWER.test(error))
    return "strom: the browser did not answer in time — close this tab (tabs_close_mcp), open a new one (tabs_create_mcp) and go on there; put the browser's work aside only if it does not answer a second time.";
  return undefined;
}

/**
 * The hook's work for one call of Claude in Chrome (or of the desktop app's built-in browser): navigate as a web fetch on
 * the browser's route, a page tool kept off a host strom must leave alone. Throws on anything unexpected (the command
 * lets the call go then).
 */
export async function answerChromeEvent(ev: ChromeEvent, o: { env: Env; cwd: string; now?: () => number; sleep?: (ms: number) => Promise<void> }): Promise<WebAnswer> {
  const root = findTreeUpwards(ev.cwd && path.isAbsolute(ev.cwd) ? ev.cwd : o.cwd);
  if (!root) return {};
  const now = o.now ?? Date.now;
  // Claude Code refused a call (its PermissionDenied hook): one the hook changed — no call changed in that agent session
  // from now on (whatever its mode is named); a save script of strom's refused — saved nothing, the agent's to do once more
  if (ev.phase === "denied") {
    if (ev.name !== "javascript_tool" || ev.app || ev.codex) return {};
    try {
      noteHookChangeRefused(root, ev.toolUse, ev.agentSession, now(), ev.mode);
      if (!batchMarkOf(ev.text)) noteSaveAnswer(root, { script: ev.text, answer: `refused by Claude Code's permission check${ev.error ? ` (${ev.error})` : ""}`, at: now() });
    } catch {
      // not kept: the next short call is changed and refused again, its deny says the way on
    }
    return {};
  }
  if (ev.mode && !ev.codex && !ev.phase) {
    try {
      noteAgentMode(root, ev.mode, now(), ev.agentSession);
    } catch {
      // not kept: strom media save gives short calls, and the hook says the way on in auto mode
    }
  }
  // after a call of Claude in Chrome failed: a tab outside the session's group, a browser that did not answer in time
  const advice = ev.phase === "failed" && !ev.app && !ev.codex ? failedTabAdvice(ev.error) : undefined;
  const withAdvice = (a: WebAnswer): WebAnswer => (advice ? { ...a, context: [a.context, advice].filter(Boolean).join("\n"), event: "PostToolUseFailure" } : a);
  if (ev.app && ev.phase === "post") {
    try {
      noteAppTabs(root, ev, now());
    } catch {
      // the tabs not kept: their page tools go by nothing known against them
    }
  }
  if (!ev.app && !ev.codex && ev.phase === "post" && ev.tabs) {
    try {
      if (isNavigate(ev)) noteLanded(root, ev, o.env, now());
      else noteWorkTabs(root, ev, o.env, now());
    } catch {
      // not kept: a tab strom does not know takes no click at such an archive
    }
  }
  // (its list of tabs asks nothing of any archive)
  if (`${CHROME_TOOL_PREFIX}${ev.name}` === CHROME_TABS_CONTEXT) return {};
  if (isNavigate(ev)) {
    const given = ev.url!;
    let url: string;
    if (/^(back|forward)$/i.test(given)) {
      // back and forward: the tab's last address known stands for it; a tab of none goes uncounted
      const known = tabOf(root, ev);
      if (!known) return {};
      url = known.url;
    } else url = navigateUrl(given);
    // the bridge is the person's: whatever the scheme (a file of its notes too)
    const marks = bridgeMarks(root);
    if (!ev.phase) {
      const why = reachesBridge(url, marks);
      if (why) return { decision: "deny", reason: bridgeRefusal(why) };
    }
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      return {};
    }
    // a page of this computer's browser itself (chrome://, about:) or a file: nothing of an archive's
    if (!/^https?:$/.test(u.protocol) || !u.hostname) return {};
    // the built-in browser at a page of this computer (a preview of the agent's own): nothing of an archive's
    if (ev.app && loopbackHost(u.hostname)) return {};
    const host = webHost(url);
    if (!host) return {};
    // Codex: what else the call's code does on that page, before anything is asked of the archive
    if (ev.code !== undefined && !ev.phase) {
      const no = notUnderConsent(root, o.env, url, ev, now);
      if (no) return { decision: "deny", reason: no };
    }
    const web: WebEvent = {
      agent: ev.codex ? "codex" : "claude",
      tool: ev.tool,
      via: "web",
      url,
      host,
      netHost: u.hostname.toLowerCase().replace(/\.$/, ""),
      browser: true,
      ...(ev.agentSession ? { agentSession: ev.agentSession } : {}),
      ...(ev.toolUse ? { toolUse: ev.toolUse } : {}),
      ...(ev.cwd ? { cwd: ev.cwd } : {}),
      ...(ev.phase ? { phase: ev.phase } : {}),
      ...(ev.error ? { error: ev.error } : {}),
    };
    const answer = await answerWebEvent(web, { env: o.env, cwd: o.cwd, ...(o.now ? { now: o.now } : {}), ...(o.sleep ? { sleep: o.sleep } : {}) });
    // a page the agent's browser opened (Claude in Chrome): its tasks that waited for the browser to be connected come back
    if (ev.phase === "post" && !ev.app && !ev.codex) {
      try {
        wakeBrowserWaits(root, o.env, currentSession(Tree.open(root, o.env), o.env)?.id ?? "agent");
      } catch {
        // nothing woken now: the next page, or the person's return
      }
    }
    // the tab's host from now: a navigate let go (or asked — the person's yes takes it there); back/forward keep it
    if (!ev.phase && answer.decision !== "deny" && !/^(back|forward)$/i.test(given)) {
      try {
        keepTab(root, ev, url, web.netHost!, now(), !!workHosts(o.env)?.(web.netHost!));
      } catch {
        // the tab not kept: its page tools go by nothing known against them
      }
    }
    return withAdvice(answer);
  }
  // after the browser's JavaScript tool ran a save script of strom's: its answer kept on its image's record — what
  // strom media add --inbox --waiting says of an image that did not come (saved and held back, or never saved)
  if (ev.phase === "post" && ev.name === "javascript_tool" && !ev.app && !ev.codex && ev.answer !== undefined) {
    // a batch's call (spec 155): each image's answer kept, the slots it did not use given back, what next said beside it
    const task = batchMarkOf(ev.text);
    if (task) {
      try {
        const context = batchAfter(task, ev.answer, { ...batchContext(root, ev, o.env, now()), stopped: (host, what) => void stoppedThere(root, o.env, task, host, what), ...(hookMayNotChange(ev.mode) || hookChangeRefused(root, ev.agentSession, now(), ev.mode) || !hookChanged(root, ev.toolUse) ? { auto: true } : {}) });
        return context ? { context, event: "PostToolUse" } : {};
      } catch {
        return {};
      }
    }
    try {
      const rec = noteSaveAnswer(root, { script: ev.text, answer: ev.answer, tabUrl: tabOf(root, ev)?.url, at: now(), same: samePage });
      // the archive's own answer instead of the image: what stops a batch stops here too (core/browserbatch.ts stopOf)
      const status = rec ? /strom-result\s+\d{1,6}:(\d{3})(?!\d)/u.exec(ev.answer)?.[1] : undefined;
      const no = rec && status ? stopOf({ n: rec.n, status: Number(status) }) : undefined;
      if (rec && no !== undefined) {
        let byHand = false;
        const netDir = netDirOf(new Settings(o.env, {}).shared()?.value, Tree.open(root, o.env));
        const said = hostStopped({ netDir, now: now(), stopped: (host, what) => void (byHand = stoppedThere(root, o.env, rec.task, host, what)) }, rec.host, rec.n, no, `the archive answered HTTP ${no}`);
        if (!byHand) return { context: `strom: ${said}`, event: "PostToolUse" };
        // at an archive by hand whose images the person's consent opens: refused there, it stops at once
        return { context: `strom: ${rec.host} refused (${no}) — stop there, never another way and never its page again: ${rec.task} waits for its images saved by the person now. Go on with other work.`, event: "PostToolUse" };
      }
    } catch {
      // not kept: the image is said as before (held back once its page was shown)
    }
  }
  if (ev.phase) return withAdvice({});
  // a script that names the bridge (its address, its secret, its notes)
  if (ev.text) {
    const why = reachesBridge(ev.text, bridgeMarks(root));
    if (why) return { decision: "deny", reason: bridgeRefusal(why) };
  }
  // a short call of strom media save (1129): given to the tool as the script it stands for, once nothing refuses it
  const call = ev.name === "javascript_tool" && !ev.codex && ev.text ? parseSaveCall(ev.text) : undefined;
  // a batch's call (spec 155): given its batch by strom, once nothing refuses it
  const batch = ev.name === "javascript_tool" && !ev.codex && ev.text && !call ? parseBatchCall(ev.text) : undefined;
  // a batch's whole script as strom media save --next-batch printed it (Claude Code's auto mode): let go as it is, checked
  const script = ev.name === "javascript_tool" && !ev.codex && !call && !batch ? batchMarkOf(ev.text) : undefined;
  // Claude Code's auto and dontAsk modes, or a changed call refused in this agent session already: never a call changed
  // (its review came before this hook) — a short call refused, the way on said
  const auto = hookMayNotChange(ev.mode) || hookChangeRefused(root, ev.agentSession, now(), ev.mode);
  const changed = (a: WebAnswer): WebAnswer => {
    if (a.input && !a.decision)
      try {
        noteHookChange(root, ev.toolUse, ev.agentSession, now());
      } catch {
        // not kept: a refusal of it is not known as one
      }
    return a;
  };
  const expanded = (): WebAnswer =>
    auto && call
      ? autoSaveWay(root, call, ev.mode)
      : auto && batch
        ? autoBatchWay(batch.task, ev.mode)
        : call
          ? changed(expandSaveCall(root, ev, call, o.env))
          : batch
            ? changed(batchCallAnswer(batch, { ...batchContext(root, ev, o.env, now()), input: ev.input ?? {}, ...(ev.app ? { app: true } : {}) }))
            : {};
  const refuse = (reason: string): WebAnswer => {
    const task = batch?.task ?? script;
    if (!task) return { decision: "deny", reason };
    const stop = batchRefused({ task }, { root, input: ev.input ?? {}, now: now() }, reason);
    // the plan at work in the tab stopped by strom's script in its place — never in auto mode (the call is not changed there)
    return stop && batch && !auto ? stop : { decision: "deny", reason };
  };
  const known = tabOf(root, ev);
  // a tab the hook knows nothing of (no navigate of its let through): a short call is kept by the page its image was
  // given for (its record's address) — the same checks of the archive before its script is given, never without them
  const tab = known ?? (call ? savedCallPage(root, call) : batch ? batchPage(root, batch) : script ? batchPage(root, { task: script }) : undefined);
  if (!tab) {
    if (batch) return expanded();
    if (!call) {
      // a tab a click opened at an archive where the consent covers the work: known before anything is done in it
      if (!ev.codex && !ev.app && (isStep(ev) || ev.name === "javascript_tool") && worksThere(root, ev, o.env))
        return { decision: "deny", reason: "strom: this tab is not known to strom — tabs_context_mcp first (it lists the tabs with their pages), then the same call." };
      return {};
    }
    // its record names no page the checks can go by: refused, the way on said (never a script without the checks)
    if (loadSaves(root).some((r) => r.task === call.task && r.n === call.n))
      return { decision: "deny", reason: `strom: this tab is not known to strom — navigate to the page of image ${call.n} first (its address as strom media save gave it), then the same call in that tab.` };
    return expanded();
  }
  const { tree, settings, session, g } = gateAt(root, o.env, tab.url, ev, now());
  // a page of the agent's is a sign of life of its session: its task stays held (core/holds.ts; at most once a minute)
  if (session) beatSession(root, session, o.env);
  if (!g.allow && (g.why === "refused" || g.why === "forbidden")) return refuse(g.reason ?? `strom: ${tab.host} — not through the browser.`);
  if (g.blocked)
    return refuse(`strom: ${g.host} is left alone until ${clock(g.blocked.until)}${g.blocked.reason ? ` — ${g.blocked.reason}` : ""}; nothing goes to it before then, through the browser either — its page in this tab neither. Go on with other work.`);
  // the page navigated to sent the tab on to a site by hand: nothing there, a look neither
  if ("landed" in tab && tab.landed && shut(g)) return refuse(`strom: the page you opened sent this tab on to another site (${tab.host}). ${g.reason ?? "It is not for your browser."} Go on in this tab only by a navigate to a page strom lets you open.`);
  // an archive that restricts automated access, another session uses now (spec 127 K2): its page tools refused too
  const shared = settings.shared()?.value;
  const taken = shared ? takeSiteFor(shared, { env: o.env, tree, host: g.host, ...(g.level ? { level: g.level } : {}), ...(g.human ? { human: true } : {}), ...(session ? { session } : {}), ...(ev.agentSession ? { agentSession: ev.agentSession } : {}) }) : undefined;
  if (taken && !taken.ok) return refuse(archiveHeldText(g.host, taken, root));
  // a tab opened under a consent that holds no more (the archive refused, the person took it back, its words changed), or
  // whose task's session is over: nothing goes on in it — what is shown may be read
  if ("work" in tab && tab.work && !g.allow && !g.level?.signed && !isLook(ev)) return refuse(g.reason ?? `strom: ${g.host} — not through the browser.`);
  if (g.level?.signed && (g.consent || !g.allow)) {
    // what the person's consent opens (core/signedsave.ts) — never what is open there without it: the page of the image given
    // and strom's save of it; where it covers their whole work there, the task's clicks and forms too
    if (!g.allow) return refuse(g.reason ?? `strom: ${g.host} — not through the browser.`);
    const rec = call ? loadSaves(root).find((r) => r.task === call.task && r.n === call.n) : undefined;
    if (call && !(rec?.consent && samePage(rec.url, tab.url)))
      return refuse(`strom: this tab is not on the page of image ${call.n} of ${call.task} — navigate to it as strom media save gave it, then the same call.`);
    const no = call ? undefined : signedToolRefused(root, { ...toolOf(ev), ...(session?.task ? { task: session.task } : {}), title: g.level.title ?? g.host, work: coversWork(g.level.signed) });
    if (no) return refuse(no);
    // a click, a key, a form there goes on in the archive as a page opened does: one at a time, at a person's pace
    if (coversWork(g.level.signed) && isStep(ev)) {
      const step: WebEvent = {
        agent: ev.codex ? "codex" : "claude",
        tool: ev.tool,
        via: "web",
        url: tab.url,
        host: webHost(tab.url)!,
        netHost: tab.host,
        browser: true,
        step: true,
        ...(ev.agentSession ? { agentSession: ev.agentSession } : {}),
        ...(ev.toolUse ? { toolUse: ev.toolUse } : {}),
        ...(ev.cwd ? { cwd: ev.cwd } : {}),
      };
      const answer = await answerWebEvent(step, { env: o.env, cwd: o.cwd, ...(o.now ? { now: o.now } : {}), ...(o.sleep ? { sleep: o.sleep } : {}) });
      if (answer.decision) return answer;
    }
  }
  // a plan's script as strom media save --next-batch printed it, let go: it begins now — its slots moved to when its
  // pages will go (it keeps each pause, later than the command reserved them)
  if (script)
    try {
      batchStarting(root, batchContext(root, ev, o.env, now()).netDir, script, now());
    } catch {
      // not moved: the plan's answers move them, as before
    }
  return expanded();
}

/** What a batch's call needs of the tree and the computer: the shared limiter, the pace, the downloads folder, the tab. */
function batchContext(root: string, ev: ChromeEvent, env: Env, now: number): Omit<BatchHookContext, "input"> {
  const tree = Tree.open(root, env);
  const settings = new Settings(env, {});
  const netDir = netDirOf(settings.shared()?.value, tree);
  if (!netDir) throw new Error("no shared folder: no limiter for a batch");
  const tabUrl = tabOf(root, ev)?.url;
  return { root, netDir, pace: browserPace(env), downloads: settings.downloads(), registered: (rs) => registeredImages(tree, rs), runs, runsArg, now, ...(tabUrl ? { tabUrl } : {}) };
}

/** What a page tool's call does, as core/signedsave.ts reads it. */
const toolOf = (ev: ChromeEvent) => ({ name: ev.name, ...(ev.action ? { action: ev.action } : {}), ...(ev.code !== undefined ? { code: ev.code } : ev.text ? { script: ev.text } : {}) });

/** Why code that opens a page itself (Codex) does not run at an archive whose images alone the person's consent opens. */
function notUnderConsent(root: string, env: Env, url: string, ev: ChromeEvent, now: () => number): string | undefined {
  const tree = Tree.open(root, env);
  const task = currentSession(tree, env)?.task;
  const shared = new Settings(env, {}).shared()?.value;
  const { level: a, consent } = browserGate({ env, tree, url, shared, agent: "codex", ...(task ? { task } : {}), now: now() });
  if (!a || !consent) return undefined;
  return signedToolRefused(root, { ...toolOf(ev), ...(task ? { task } : {}), title: a.title ?? a.host, work: coversWork(a.signed), opens: true });
}

/**
 * The archive stopped the agent's browser: a refusal, a login or its check whether a person is there — its one question
 * for the person (core/archivetrouble.ts), the batch's task waits for it. "Slow down" asks nobody anything. True: a
 * refusal that stopped the person's consent to its images (core/signedsave.ts) — nothing asked, by hand from now on.
 */
function stoppedThere(root: string, env: Env, task: string, host: string, what: number | "check" | "login"): boolean {
  const kind = what === "check" || what === "login" ? what : what === 401 || what === 403 || what === 451 ? "refused" : undefined;
  if (!kind) return false;
  try {
    const tree = Tree.open(root, env);
    if (kind === "refused" && refusedUnderConsent(tree, env, host, what === 401 ? "401 Unauthorized" : what === 451 ? "451 Unavailable For Legal Reasons" : "403 Forbidden")) return true;
    const shared = new Settings(env, {}).shared()?.value;
    const a = levelAt(tree, `https://${host}/`, shared);
    const netDir = netDirOf(shared, tree);
    const until = netDir ? hostState(netDir, host).blockedUntil : undefined;
    if (a) askTrouble(env, tree, a, { kind, host, ...(until ? { until } : {}), ...(typeof what === "number" ? { status: what } : {}) }, { task });
  } catch {
    // not kept: the batch's answer says it all the same, and the task's wait asks it
  }
  return false;
}

/** How the refusal names where the hook may not change a call: the mode, or what Claude Code did in this session. */
function noChangeHere(mode: string | undefined): string {
  return hookMayNotChange(mode)
    ? `in Claude Code's ${mode === "dontAsk" ? "don't-ask" : mode} mode strom's hook may not give a call its script (the mode's review came before it)`
    : `Claude Code refused a call strom's hook gave its script in this session${mode ? ` (or in its ${mode} mode in this research lately)` : ""}, so the hook gives none any more`;
}

/**
 * A short call of strom media save where the hook may not change a call (auto, dontAsk, a changed call refused in this
 * session): refused, with the whole script's way — the same command with --full, the script in the call itself; from
 * then on strom media save gives the whole script at once, a range in a row in batches through --next-batch.
 */
function autoSaveWay(root: string, call: { task: string; n: number }, mode: string | undefined): WebAnswer {
  const rec = loadSaves(root).find((r) => r.task === call.task && r.n === call.n);
  const cmd = rec && typeof rec.url === "string" ? `strom media save ${call.task} --image ${call.n} --recordset ${rec.recordset} --at ${shellArg(rec.url)} --full` : `strom media save ${call.task} --image ${call.n} --at <its page> --full`;
  return {
    decision: "deny",
    reason: `strom: ${noChangeHere(mode)} — nothing ran. This image's whole script: ${cmd} prints it; run that script, as it is, in this tab with the JavaScript tool. From now on strom media save gives the whole script at once here, and a range of images in a row in batches (each batch's script from strom media save ${call.task} --next-batch) — the rest of a range: strom media save with all of them at once, never one image at a time.`,
  };
}

/** A batch's short call where the hook may not change a call: refused, each call's script from strom media save --next-batch. */
function autoBatchWay(task: string, mode: string | undefined): WebAnswer {
  return {
    decision: "deny",
    reason: `strom: ${noChangeHere(mode)} — nothing ran. Each call's script from strom then: strom media save ${task} --next-batch prints it; run that script, as it is, in this tab with the JavaScript tool, and so again after each answer (for "the same call again": strom media save ${task} --next-batch and its script) until strom says the batch is over.`,
  };
}

/** The page a short call's image was given for (browser-saves.json), as a tab's note: its address and host; else nothing. */
function savedCallPage(root: string, call: { task: string; n: number }): { url: string; host: string } | undefined {
  const rec = loadSaves(root).find((r) => r.task === call.task && r.n === call.n);
  if (typeof rec?.url !== "string") return undefined;
  try {
    const u = new URL(rec.url);
    if (!/^https?:$/.test(u.protocol) || !u.hostname || !webHost(rec.url)) return undefined;
    return { url: rec.url, host: u.hostname.toLowerCase().replace(/\.$/, "") };
  } catch {
    return undefined;
  }
}

/**
 * A short call of strom media save (core/browser.ts saveCall) as the tool is to run it: the script of that image, as
 * strom media save recorded it — the tool's input otherwise as the agent gave it (its tab). An image not given to the
 * browser to save (or forgotten since): refused, with what to run.
 */
function expandSaveCall(root: string, ev: ChromeEvent, call: { task: string; n: number }, env: Env): WebAnswer {
  const tree = Tree.open(root, env);
  const tileWait = new Settings(env, {}).tileWaitMs();
  const script = savedCallScript(root, call, { other: phrase(tree.lang, "browser.save.other", { n: "{n}", url: "{url}" }) }, tileWait ? { tileWaitMs: tileWait } : {});
  if (!script)
    return {
      decision: "deny",
      reason: `strom: image ${call.n} of ${call.task} was not given to your browser to save (or that was long ago) — strom media save ${call.task} --image ${call.n} --at <its page> first, then the call it prints.`,
    };
  return { input: { ...(ev.input ?? {}), text: markedSaveScript(call, script) } };
}
