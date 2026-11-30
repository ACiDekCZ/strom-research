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
//     Claude Code's auto mode (the hook's permission_mode "auto"): its review of a call comes before the hook, and a
//     call whose input a hook changed is refused as not reviewed — so there the hook never changes a call: a short call
//     is refused with the way on (the whole script in the call, strom media save --full; a batch's script from strom
//     media save --next-batch), and the mode is kept (agentModeOf) so that strom media save gives those at once.
//
// What the hook cannot see: a click or a typed address that leads to another page or another site (the tab's host is
// known from navigate alone), and requests a page makes by itself. The rules say it: from page to page of an archive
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
import { APP_BROWSER_NAVIGATE, APP_BROWSER_PAGE_TOOLS, APP_BROWSER_PREFIXES, CHROME_NAVIGATE, CHROME_PAGE_TOOLS, CHROME_TOOL_PREFIX } from "./browser.ts";
import { bridgeMarks, bridgeRefusal, reachesBridge } from "./bridgeguard.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import { metricsDir, samePage, webHost } from "./metrics.ts";
import { clock } from "./net.ts";
import { Settings } from "./config.ts";
import { currentSession } from "./session.ts";
import { findTreeUpwards, Tree } from "./tree.ts";
import { answerWebEvent, type WebAnswer, type WebEvent } from "./web.ts";
import { archiveHeldText, takeSiteFor } from "./archiveholds.ts";
import { browserGate } from "./webgate.ts";
import { wakeBrowserWaits } from "./browserwait.ts";
import { loadSaves, markedSaveScript, noteSaveAnswer, parseSaveCall, savedCallScript } from "./browser.ts";
import { phrase } from "./phrases.ts";
import { batchAfter, batchCallAnswer, batchMarkOf, batchPage, batchRefused, parseBatchCall, type BatchHookContext } from "./browserbatch.ts";
import { browserPace } from "./terms.ts";
import { netDirOf } from "./webgate.ts";
import { registeredImages } from "./inboxwait.ts";
import { runs, runsArg } from "../cli/format.ts";
import type { Env } from "./paths.ts";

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
  /** After a call of the built-in browser: the tabs its answer lists, each with its address now. */
  tabs?: { tab: string; url: string }[];
  /** navigate: the address as given (back, forward too). */
  url?: string;
  /** javascript_tool: its script. */
  text?: string;
  /** javascript_tool: the tool's whole input as the agent gave it (a short call of strom's given back expanded — 1129). */
  input?: Record<string, unknown>;
  /** javascript_tool, after it ran: what it answered (strom's save script: kept on its image's record, 1130). */
  answer?: string;
  /** Claude Code's permission mode of the call (its hook's permission_mode: default, auto, dontAsk, bypassPermissions …). */
  mode?: string;
  agentSession?: string;
  toolUse?: string;
  cwd?: string;
  phase?: "post" | "failed";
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
    if (tool !== CHROME_NAVIGATE && !(CHROME_PAGE_TOOLS as readonly string[]).includes(name)) return undefined;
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
    const tabs: { tab: string; url: string }[] = [];
    for (const m of said.matchAll(/^[ \t]*[•*-][ \t]*tabId[ \t]+([^\s:]{1,80}):.*\("([^"\s]+)"\)[ \t]*$/gmu)) {
      const t = appTab(m[1]);
      if (t) tabs.push({ tab: t, url: m[2]! });
    }
    if (tabs.length) ev.tabs = tabs;
  }
  return ev;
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
interface TabNote {
  url: string;
  host: string;
  at: number;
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
export function noteAgentMode(root: string, mode: string, now: number): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  const file = path.join(metricsDir(root), AGENT_MODE);
  const was = readJsonIfExists<{ mode?: unknown; at?: unknown }>(file);
  if (was?.mode === mode && typeof was.at === "number" && now - was.at < 10 * 60_000 && was.at <= now) return;
  writeJson(file, { mode, at: now });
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

/** Claude Code's auto mode: a call whose input a hook changed is refused there (its review came before the hook). */
export function hookMayNotChange(mode: string | undefined): boolean {
  return mode === "auto";
}

/** Keep the tab's address (written whole, atomically; old tabs forgotten). */
function keepTab(root: string, ev: ChromeEvent, url: string, host: string, now: number): void {
  keepTabs(root, ev, [{ url, host }], now);
}

/**
 * Keep the addresses of tabs (each its own tab, else the event's): one of no host strom keeps (this computer's, a page of
 * the browser itself) forgets what the tab showed before — its page tools go by nothing known against them.
 */
function keepTabs(root: string, ev: ChromeEvent, notes: { tab?: string; url: string; host?: string }[], now: number): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  const tabs = readTabs(root);
  for (const n of notes) {
    const key = tabKey(ev, n.tab ?? ev.tab);
    if (n.host) tabs[key] = { url: n.url, host: n.host, at: now };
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
function keptHost(url: string): string | undefined {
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
  if (ev.mode && !ev.codex && !ev.phase) {
    try {
      noteAgentMode(root, ev.mode, now());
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
        keepTab(root, ev, url, web.netHost!, now());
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
        const context = batchAfter(task, ev.answer, { ...batchContext(root, ev, o.env, now()), ...(hookMayNotChange(ev.mode) ? { auto: true } : {}) });
        return context ? { context, event: "PostToolUse" } : {};
      } catch {
        return {};
      }
    }
    try {
      noteSaveAnswer(root, { script: ev.text, answer: ev.answer, tabUrl: tabOf(root, ev)?.url, at: now(), same: samePage });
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
  // Claude Code's auto mode: never a call changed (its review came before this hook) — a short call refused, the way on said
  const auto = hookMayNotChange(ev.mode);
  const expanded = (): WebAnswer =>
    auto && call ? autoSaveWay(root, call) : auto && batch ? autoBatchWay(batch.task) : call ? expandSaveCall(root, ev, call, o.env) : batch ? batchCallAnswer(batch, { ...batchContext(root, ev, o.env, now()), input: ev.input ?? {}, ...(ev.app ? { app: true } : {}) }) : {};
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
    if (!call) return {};
    // its record names no page the checks can go by: refused, the way on said (never a script without the checks)
    if (loadSaves(root).some((r) => r.task === call.task && r.n === call.n))
      return { decision: "deny", reason: `strom: this tab is not known to strom — navigate to the page of image ${call.n} first (its address as strom media save gave it), then the same call in that tab.` };
    return expanded();
  }
  const tree = Tree.open(root, o.env);
  const settings = new Settings(o.env, {});
  const session = currentSession(tree, o.env);
  // a page of the agent's is a sign of life of its session: its task stays held (core/holds.ts; at most once a minute)
  if (session) beatSession(root, session, o.env);
  const g = browserGate({ env: o.env, tree, url: tab.url, shared: settings.shared()?.value, agent: ev.codex ? "codex" : "claude", ...(session?.task ? { task: session.task } : {}), now: now() });
  if (!g.allow && (g.why === "refused" || g.why === "forbidden")) return refuse(g.reason ?? `strom: ${tab.host} — not through the browser.`);
  if (g.blocked)
    return refuse(`strom: ${g.host} is left alone until ${clock(g.blocked.until)}${g.blocked.reason ? ` — ${g.blocked.reason}` : ""}; nothing goes to it before then, through the browser either — its page in this tab neither. Go on with other work.`);
  // an archive that restricts automated access, another session uses now (spec 127 K2): its page tools refused too
  const shared = settings.shared()?.value;
  const taken = shared ? takeSiteFor(shared, { env: o.env, tree, host: g.host, ...(g.level ? { level: g.level } : {}), ...(g.human ? { human: true } : {}), ...(session ? { session } : {}), ...(ev.agentSession ? { agentSession: ev.agentSession } : {}) }) : undefined;
  if (taken && !taken.ok) return refuse(archiveHeldText(g.host, taken, root));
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

/**
 * A short call of strom media save in Claude Code's auto mode: refused (the hook may not give it its script there),
 * with the whole script's way — the same command with --full, the script in the call itself.
 */
function autoSaveWay(root: string, call: { task: string; n: number }): WebAnswer {
  const rec = loadSaves(root).find((r) => r.task === call.task && r.n === call.n);
  const cmd = rec && typeof rec.url === "string" ? `strom media save ${call.task} --image ${call.n} --recordset ${rec.recordset} --at ${rec.url} --full` : `strom media save ${call.task} --image ${call.n} --at <its page> --full`;
  return {
    decision: "deny",
    reason: `strom: in Claude Code's auto mode strom's hook may not give a call its script (the mode's review came before it) — nothing ran. The whole script then: ${cmd} prints it; run that script, as it is, in this tab with the JavaScript tool (from now on strom media save gives the whole script at once here).`,
  };
}

/** A batch's short call in Claude Code's auto mode: refused, each call's script from strom media save --next-batch. */
function autoBatchWay(task: string): WebAnswer {
  return {
    decision: "deny",
    reason: `strom: in Claude Code's auto mode strom's hook may not give a call its batch (the mode's review came before it) — nothing ran. Each call's script from strom then: strom media save ${task} --next-batch prints it; run that script, as it is, in this tab with the JavaScript tool, and so again after each answer (for "the same call again": strom media save ${task} --next-batch and its script) until strom says the batch is over.`,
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
