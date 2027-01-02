// Codex's browser kept like Claude in Chrome (core/chromehook.ts), as far as an address can be seen. Codex drives its
// browser (the in-app browser, its Chrome extension) through the `js` tool of a JavaScript REPL — node_repl
// (mcp__node_repl__js), and since the ChatGPT app 26.1021 cua_repl (mcp__cua_repl__js, `cua.createBrowserTab("iab",
// "<url>")`, found live 8 November 2026): JavaScript code, not an address. The tree's .codex/hooks.json runs
// `strom net web --hook` before each call of any such REPL's `js` (CODEX_HOOK_MATCHER: a REPL renamed again is still
// kept) — Codex runs a project's hooks once the person trusted the folder and confirmed the hooks in /hooks, the
// person's step, never strom's: no trusted_hash written or passed, no --dangerously-bypass-hook-trust. That holds for
// Codex in the terminal (codex, codex exec, strom run) and for the ChatGPT app working in the research's folder on this
// computer (its hooks called, the same confirmation: found live 30 December 2026, spec 213); a conversation in ChatGPT's
// cloud or in another folder calls none. The hook answers:
//
//   - an address in the code or its title (a literal http(s) address: tab.goto("…"), cua.createBrowserTab("iab", "…"),
//     browser.tabs.content({ urls }), agent.browsers.getForUrl("…")): the same decision as Claude in Chrome's navigate
//     to it — the bridge refused; an archive only a person's browser goes to opens within its level and the person's
//     permission "through the browser", at a person's pace; recorded in .strom/metrics/fetch.jsonl (agent codex, the
//     tool as Codex named it), counted and paced with the web fetches of the same site. Two addresses of archives in
//     one call: refused (one page at a time).
//   - code that works on a page or goes somewhere without an address strom can read (a click, back, an address made up
//     from parts or kept from an earlier call, tab.getAXState()): the host of the session's last address let through
//     stands for it, as a tab's for Claude in Chrome's page tools (a host strom must leave alone refused); none known:
//     nothing refused, the call written down as unwatched (.strom/metrics/unwatched.jsonl, counted in strom net web),
//     and the agent told once in its session to name the address in tab.goto("…").
//   - after a step (a click, a key, a value set, an address strom cannot read, a method it does not know) the page shown
//     is unknown (spec 213 K1.2): the next step is refused until the page is read in a call of its own or opened by its
//     address. After each call (PostToolUse) Codex says the browser's address (_meta.browser_use.url): the step's own
//     call still says the one before, so only a call begun after it counts. A page of an archive shut to the agent's
//     browser: nothing more of it, a look neither. No such answer (the call failed, the person has not confirmed the hook
//     after the call): the page stays unknown.
//   - an archive's page: one page opened, one step or one request a call, never in a loop (K1.3).
//   - computer use (the code drives other apps, `sky.…`, without the browser): nothing — strom neither watches nor
//     records it (Milan's decision, 6 November 2026).
//
// Codex cannot ask the person from a hook ("ask" is not taken): a question strom would ask is a refusal here. Codex's web
// search is a hosted tool no hook sees (counted from its stream, runners/codex.ts). The hook never stands in the way by
// itself: anything wrong lets the call go.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { codexConfigFile } from "../agents/effort.ts";
import { answerChromeEvent, bareHost, gateAt, keepTabs, keptHost, shut, tabOf, workHosts, type ChromeEvent } from "./chromehook.ts";
import { codexDoes, plainCode, type CodexDoes, type CodexNames } from "./codexcode.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import { bridgeMarks, bridgeRefusal, reachesBridge } from "./bridgeguard.ts";
import { appendMetric, metricsDir, metricsOn, webHost } from "./metrics.ts";
import { currentSession } from "./session.ts";
import { findTreeUpwards, Tree } from "./tree.ts";
import { treeHookCommand, WEB_HOOK_TIMEOUT_S, type WebAnswer } from "./web.ts";
import { browserGate } from "./webgate.ts";
import { Settings } from "./config.ts";
import { isolated, type Env } from "./paths.ts";
import { withoutGiven } from "./signedsave.ts";

/** Codex's tool that drives its browser (and its computer use): the Node REPL's `js`. */
export const CODEX_BROWSER_TOOL = "mcp__node_repl__js";
/** The same tool of the ChatGPT app's computer-use REPL (26.1021: its browser too, cua.createBrowserTab). */
export const CODEX_CUA_TOOL = "mcp__cua_repl__js";
/**
 * The hook's matcher (Codex's matchers are regular expressions — Rust's): the `js` of every REPL of Codex's (node_repl,
 * cua_repl, one renamed again), the browser's work told apart in the code. Tool names are ASCII.
 */
export const CODEX_HOOK_MATCHER = "^mcp__[a-z0-9_]+_repl__js$";
const CODEX_REPL_JS = new RegExp(CODEX_HOOK_MATCHER);
/** The tree's hook file for Codex. */
export const CODEX_HOOKS = path.join(".codex", "hooks.json");
/** The unwatched calls of an agent's browser: no address strom could read. */
export const UNWATCHED = "unwatched.jsonl";

/** One call of a Codex REPL's `js` (node_repl, cua_repl) as its hook gives it. */
export interface CodexEvent {
  /** The tool as Codex named it. */
  tool: string;
  /** The code and its title, as given. */
  code: string;
  title?: string;
  agentSession?: string;
  toolUse?: string;
  cwd?: string;
  /** After the call (PostToolUse). */
  after?: true;
  /** …where the browser is, as Codex says it (never the page's own words). */
  landed?: string;
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

/** The agent's hook event on stdin: a Codex REPL's `js` (node_repl, cua_repl) before it runs or after it did, else undefined. */
export function codexEvent(text: string): CodexEvent | undefined {
  let j: Record<string, unknown>;
  try {
    const v = JSON.parse(text) as unknown;
    if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
    j = v as Record<string, unknown>;
  } catch {
    return undefined;
  }
  const tool = str(j.tool_name);
  if (!tool || !CODEX_REPL_JS.test(tool)) return undefined;
  const event = (str(j.hook_event_name) ?? "PreToolUse").toLowerCase();
  if (event !== "pretooluse" && event !== "posttooluse") return undefined;
  const input = (j.tool_input ?? {}) as Record<string, unknown>;
  const code = typeof input.code === "string" ? input.code : undefined;
  if (!code) return undefined;
  const ev: CodexEvent = { tool, code };
  const title = str(input.title);
  if (title) ev.title = title;
  const sid = str(j.session_id);
  if (sid) ev.agentSession = sid;
  const use = str(j.tool_use_id);
  if (use) ev.toolUse = use;
  const cwd = str(j.cwd);
  if (cwd) ev.cwd = cwd;
  if (event === "posttooluse") {
    ev.after = true;
    const of = (v: unknown, k: string): unknown => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>)[k] : undefined);
    const url = str(of(of(of(j.tool_response, "_meta"), "browser_use"), "url"));
    if (url) ev.landed = url;
  }
  return ev;
}

/**
 * The literal http(s) addresses in a text, each once, in order (never `\b` or `[a-z]`: any script). One whose host the
 * code puts together (`https://${h}/…`, "https://" + h) is none; one whose path goes on so is known as far as written.
 */
export function codeUrls(given: string): string[] {
  const seen = new Set<string>();
  const text = given.normalize("NFC");
  for (const m of text.matchAll(/(?<![\p{L}\p{M}\p{N}])https?:\/\/[^\s'"`<>()[\]{}\\]+/giu)) {
    const rest = text.slice(m.index + m[0].length);
    const templated = m[0].endsWith("$") && rest.startsWith("{");
    const more = templated || /^["'`]\s*(?:\+|\.\s*concat)/u.test(rest);
    // (the host itself not ended yet: what comes after it may make another of it)
    if (more && !/^https?:\/\/[^/?#]+[/?#]/iu.test(m[0])) continue;
    const url = (templated ? m[0].slice(0, -1) : m[0]).replace(/[.,;:!?]+$/u, "");
    try {
      new URL(url);
    } catch {
      continue;
    }
    seen.add(url);
  }
  return [...seen];
}

/**
 * Code that goes somewhere or works on a page of the browser — node_repl's (tab.goto, browser.tabs…) and cua_repl's
 * (cua.createBrowserTab, a tab kept in a variable of its own name: exampleTab.getAXState()).
 */
const BROWSER_WORK =
  /\.\s*(?:goto|getForUrl|expectNavigation|reload|back|forward|playwright|dom_cua|cua|screenshot|domSnapshot|content|click|fill|evaluate|locator|createBrowserTab|getTab|getAXState|getAXStateAndScreenshot|getScreenshot|pressKey|typeText|setValue|paste|performSecondaryAction|selectText|downloadMedia|capabilities|cdp)\s*[.(]|(?<![\p{L}\p{N}_$])(?:browser|browsers|tab|tabs|page)\s*\.|[\p{L}\p{N}_$](?:Tab|Tabs|Page|Browser)\s*\.|location\s*\.\s*(?:href|assign|replace)|window\s*\.\s*open\s*\(/u;
/** Computer use: the code drives other apps (`sky.click`, `sky.type_text`…). */
const COMPUTER_USE = /(?<![\p{L}\p{N}_$])sky\s*\./u;

export function browserWork(code: string): boolean {
  return BROWSER_WORK.test(code);
}

export function computerUseOnly(code: string): boolean {
  // its own calls (sky.click(…)) left out before the browser's are looked for
  return COMPUTER_USE.test(code) && !BROWSER_WORK.test(code.replace(/(?<![\p{L}\p{N}_$])sky\s*\.\s*[\p{L}\p{N}_$]+/gu, ""));
}

/** An address of this computer: nothing of an archive's. */
function loopback(url: string): boolean {
  try {
    const h = new URL(url).hostname.replace(/^\[|\]$/g, "").toLowerCase();
    return h === "localhost" || h.endsWith(".localhost") || /^127\./.test(h) || h === "::1" || h === "0.0.0.0";
  } catch {
    return true;
  }
}

const UNWATCHED_HINT =
  "strom: this browser code names no address strom can see, so strom cannot keep the archives' rules for it (recorded as unwatched). Open each page of an archive by its address written out in the call itself — tab.goto(\"https://…\") — one page at a time; never click through a series of an archive's pages.";

/** What strom keeps of an agent's session in Codex's browser: whether the page it shows is known. */
interface CodexNote {
  at: number;
  /** Since a step (or a page of an address not readable) the page shown is unknown. */
  unsure?: true;
  /** The calls begun after it that only looked: the answer of one says the page. */
  looks?: string[];
  /** The last call that opened a page by its address, and the host shown before it. */
  opened?: { use?: string; from?: string };
  /** The names the session gave things in the REPL (they last from call to call). */
  names?: CodexNames;
}

export const CODEX_PAGES = "codex-pages.json";
const PAGE_KEEP_MS = 24 * 3600_000;
const PAGES_MAX = 100;

function readPages(root: string): Record<string, CodexNote> {
  try {
    const v = readJsonIfExists<Record<string, CodexNote>>(path.join(metricsDir(root), CODEX_PAGES));
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

function keepPage(root: string, session: string, note: CodexNote): void {
  if (!fs.existsSync(path.join(root, ".strom"))) return;
  const all = { ...readPages(root), [session]: note };
  const kept = Object.entries(all)
    .filter(([, n]) => typeof n?.at === "number" && note.at - n.at < PAGE_KEEP_MS)
    .sort((x, y) => y[1].at - x[1].at)
    .slice(0, PAGES_MAX);
  writeJson(path.join(metricsDir(root), CODEX_PAGES), Object.fromEntries(kept));
}

const UNSURE =
  "strom: the page your browser shows is not known to strom — the last step (a click, a key, an address made up in the code) may have led to another site. First read it in a call of its own (tab.getAXState(), no step in it), or open the page by its address written out: tab.goto(\"https://…\"). Still refused after reading: the person has not confirmed strom's hook after the call in Codex yet (/hooks) — then go on by addresses only.";
const ONE_STEP =
  "a page of an archive: one page opened, one click, key, choice or request a call, never in a loop or a function of your own — the next in a call of its own (reading the page beside it is fine). Images: strom media save T… --image <n>.";

/** After a call: the page Codex says the browser shows, kept where strom may trust it. */
function afterCodex(root: string, ev: CodexEvent, page: ChromeEvent, env: Env, now: number): void {
  const url = ev.landed;
  if (!url || !ev.toolUse) return;
  const key = ev.agentSession ?? "-";
  const state = readPages(root)[key];
  const host = keptHost(url);
  if (state?.unsure) {
    // the step's own answer still says the page before it: only a look begun after it tells
    if (!state.looks?.includes(ev.toolUse)) return;
    const { unsure: _unsure, looks: _looks, ...rest } = state;
    if (host) keepTabs(root, page, [{ url, host, landed: shut(gateAt(root, env, url, page, now).g), work: !!workHosts(env)?.(host) }], now);
    else keepTabs(root, page, [{ url }], now);
    keepPage(root, key, { ...rest, at: now });
    return;
  }
  const known = tabOf(root, page);
  if (!host || (known && bareHost(known.host) === bareHost(host))) return;
  // (a page just opened may not have come yet: its answer says the one before)
  if (state?.opened?.use === ev.toolUse && state.opened.from && bareHost(state.opened.from) === bareHost(host)) return;
  const { g } = gateAt(root, env, url, page, now);
  // the page opened sent the tab on by itself: only ever shuts (core/chromehook.ts noteLanded)
  if (shut(g) && !g.level?.signed) keepTabs(root, page, [{ url, host, landed: true }], now);
}

/**
 * The hook's work for one call of a Codex REPL's `js` (see the top). Throws on anything unexpected (the command lets
 * the call go then).
 */
export async function answerCodexEvent(ev: CodexEvent, o: { env: Env; cwd: string; now?: () => number; sleep?: (ms: number) => Promise<void> }): Promise<WebAnswer> {
  const root = findTreeUpwards(ev.cwd && path.isAbsolute(ev.cwd) ? ev.cwd : o.cwd);
  if (!root) return {};
  const now = o.now ?? Date.now;
  const base = { tool: ev.tool, codex: true as const, ...(ev.agentSession ? { agentSession: ev.agentSession } : {}), ...(ev.cwd ? { cwd: ev.cwd } : {}) };
  // the page of the session's last address let through: kept off a host strom must leave alone, as a tab's page tools
  const page: ChromeEvent = { ...base, name: "javascript_tool", code: ev.code, ...(ev.toolUse ? { toolUse: ev.toolUse } : {}) };
  if (ev.after) {
    afterCodex(root, ev, page, o.env, now());
    return {};
  }
  const key = ev.agentSession ?? "-";
  const state = readPages(root)[key];
  const text = ev.title ? `${ev.code}\n${ev.title}` : ev.code;
  const own = withoutGiven(root, ev.code);
  const does = codexDoes(own, state?.names);
  const works = does.browser || browserWork(does.code);
  const names = JSON.stringify(does.names) === JSON.stringify(state?.names ?? {}) ? undefined : does.names;
  // computer use: neither watched nor recorded (its names alone kept: an app's click is no page's)
  if (computerUseOnly(ev.code) && !works) return {};
  // the bridge is the person's: its address, its secret, its notes — whatever the code does with them
  const why = reachesBridge(text, bridgeMarks(root)) ?? reachesBridge(plainCode(ev.code), bridgeMarks(root));
  if (why) return { decision: "deny", reason: bridgeRefusal(why) };
  const opts = { env: o.env, cwd: o.cwd, ...(o.now ? { now: o.now } : {}), ...(o.sleep ? { sleep: o.sleep } : {}) };
  const urls = codeUrls(ev.title ? `${own}\n${ev.title}` : own).filter((u) => webHost(u) && !loopback(u));
  const known = tabOf(root, page);
  if (urls.length || works) {
    const tree = Tree.open(root, o.env);
    const shared = new Settings(o.env, {}).shared()?.value;
    const levelOf = (url: string) => browserGate({ env: o.env, tree, url, shared, agent: "codex" }).level;
    // several pages of archives at once (browser.tabs.content({ urls }) opens them all together): one at a time
    if (urls.length > 1) {
      const archives = urls.filter(levelOf);
      if (archives.length > 1)
        return {
          decision: "deny",
          reason: `strom: ${archives.length} pages of archives in one call — one page at a time: tab.goto("<one address>"), the next in a call of its own (an archive's pace). ${[...new Set(archives.map((u) => new URL(u).hostname))].join(", ")}`,
        };
    }
    // a page strom does not know (a step led from it, another tab turned to): nothing done there before it is read
    if (does.actsFirst && works && (state?.unsure || does.turns)) return { decision: "deny", reason: UNSURE };
    // an archive's page: one thing a call (one the person signed for: its own rule, core/signedsave.ts)
    const here = known && (does.actsFirst || !does.opens) ? levelOf(known.url) : undefined;
    const levels = [here, ...urls.map(levelOf)].filter((l) => l !== undefined);
    if (levels.length && works) {
      if (levels.some((l) => l.signed) ? !!does.unknown && !/^(?:cdp|capabilities|\p{L}*CDPSession)$/u.test(does.unknown) : does.opens + does.steps + does.requests > 1 || does.loop)
        return { decision: "deny", reason: `strom: ${levels.some((l) => l.signed) ? `${does.unknown} — not known to strom, so not on ` : ""}${ONE_STEP}` };
    }
  }
  // what the call does at the page shown now, before (or without) a page opened by its address
  if (works && urls.length && (!does.opens || does.leadsFirst || (does.worksFirst && (known?.landed || state?.unsure)))) {
    const a = await answerChromeEvent(page, opts);
    if (a.decision) return a;
  }
  // (the page the call ends at goes last: it is the one kept)
  const last = does.page === undefined ? undefined : codeUrls(does.page)[0];
  for (const [i, url] of [...urls.filter((u) => u !== last), ...urls.filter((u) => u === last)].entries()) {
    const chrome: ChromeEvent = { ...base, name: "navigate", url, code: ev.code, ...(ev.toolUse ? { toolUse: i ? `${ev.toolUse}#${i}` : ev.toolUse } : {}) };
    const a = await answerChromeEvent(chrome, opts);
    // Codex takes no question from a hook: what strom would ask the person is refused here
    if (a.decision === "ask")
      return {
        decision: "deny",
        reason: `strom: past the requests to ${new URL(url).hostname} a session may make through your web tools — Codex cannot put strom's question to the person, so nothing more goes to it in this session through the browser. The rest through strom fetch with the site's connector (strom connector new <site> --url https://<host>/).`,
      };
    if (a.decision === "deny") return a;
  }
  // an address only named (a link looked for, a note) moves no page: the tab stays where it was
  if (urls.length && !does.opens) keepTabs(root, page, [known ?? { url: "" }], now());
  if (!works) {
    if (names) keepPage(root, key, { ...state, names, at: now() });
    return {};
  }
  if (!urls.length) {
    const a = await answerChromeEvent(page, opts);
    if (a.decision) return a;
  }
  keepPage(root, key, nextNote(state, does, ev.toolUse, known?.host, now()));
  // nothing strom can see an address in: never refused for that — written down as unwatched, the agent told once in its session
  if (urls.length && does.opens && !does.unnamed) return {};
  const tree = Tree.open(root, o.env);
  if (!metricsOn(tree)) return {};
  const first = !ev.agentSession || !unwatchedOf(root, { agentSession: ev.agentSession }).total;
  const session = currentSession(tree, o.env);
  appendMetric(root, UNWATCHED, { agent: "codex", tool: ev.tool, ...(session ? { session: session.id } : {}), ...(ev.agentSession ? { agentSession: ev.agentSession } : {}), ...(ev.toolUse ? { toolUse: ev.toolUse } : {}) });
  return first ? { context: UNWATCHED_HINT, event: "PreToolUse" } : {};
}

/** What strom knows of the page once this call is let go. */
function nextNote(state: CodexNote | undefined, does: CodexDoes, use: string | undefined, from: string | undefined, at: number): CodexNote {
  const names = Object.keys(does.names).length ? { names: does.names } : {};
  if (does.opensWritten) return { at, opened: { ...(use ? { use } : {}), ...(from ? { from } : {}) }, ...names };
  if (does.leads) return { at, unsure: true, ...names };
  // another tab turned to: whose page, this call's own answer says (nothing led on from it)
  if (does.turns) return { at, unsure: true, looks: use ? [use] : [], ...names };
  if (state?.unsure) return { at, unsure: true, looks: [...(state.looks ?? []), ...(use ? [use] : [])].slice(-20), ...names };
  return { at, ...(state?.opened ? { opened: state.opened } : {}), ...names };
}

/** The unwatched calls of a session (a strom session, or the agent's own id of one). */
export function unwatchedOf(root: string, who: { session?: string; agentSession?: string }): { total: number } {
  let text: string;
  try {
    text = fs.readFileSync(path.join(metricsDir(root), UNWATCHED), "utf8");
  } catch {
    return { total: 0 };
  }
  let total = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const r = JSON.parse(line) as { session?: string; agentSession?: string };
      if ((who.session && r.session === who.session) || (who.agentSession && r.agentSession === who.agentSession)) total++;
    } catch {
      // a broken line: left out
    }
  }
  return { total };
}

/** The tree's hook's command for Codex: the tree's own strom; on Windows Codex runs cmd.exe — the shim whose exit is always 0. */
export function codexHookCommand(root: string, platform: NodeJS.Platform = process.platform): string {
  if (platform === "win32") return `"${path.win32.join(root, ".strom", "bin", "strom-hook.cmd")}" net web --hook`;
  return treeHookCommand(root, "net web --hook", platform).command;
}

/**
 * The tree's .codex/hooks.json: strom's hook before the `js` of Codex's REPLs (node_repl, cua_repl). Kept the same byte for byte while nothing of
 * it changes — each change makes Codex ask the person to confirm the hooks again. No statusMessage (it is part of what
 * the person confirms). Codex asks for each hook apart: the one after the call (since 213) leaves the one before it
 * confirmed as it was. `after` false: the file as a strom before it wrote it.
 */
export function codexHooks(root: string, platform: NodeJS.Platform = process.platform, after = true): Record<string, unknown> {
  const group = { matcher: CODEX_HOOK_MATCHER, hooks: [{ type: "command", command: codexHookCommand(root, platform), timeout: WEB_HOOK_TIMEOUT_S }] };
  return {
    description: "strom: the archives' rules before Codex's browser (strom net web --hook)",
    hooks: { PreToolUse: [group], ...(after ? { PostToolUse: [group] } : {}) },
  };
}

/** The two moments of a call strom's hook runs at, as Codex keeps them: before it, after it. */
export type CodexHookEvent = "pre_tool_use" | "post_tool_use";

/** A value of JSON with its objects' keys sorted (serde_json's sort_all_objects), compact. */
function sortedJson(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(sortedJson).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${sortedJson((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

/**
 * The hash Codex keeps of strom's hook once the person confirmed it (codex-rs hooks/src/engine/discovery.rs hook_hash,
 * config/src/fingerprint.rs version_for_toml): SHA-256 of the normalized declaration — the event, the matcher, the one
 * handler (its command for this system, its timeout, async) — as JSON with sorted keys.
 */
export function codexHookHash(root: string, platform: NodeJS.Platform = process.platform, event: CodexHookEvent = "pre_tool_use"): string {
  const identity = { event_name: event, matcher: CODEX_HOOK_MATCHER, hooks: [{ type: "command", command: codexHookCommand(root, platform), timeout: WEB_HOOK_TIMEOUT_S, async: false }] };
  return `sha256:${crypto.createHash("sha256").update(sortedJson(identity)).digest("hex")}`;
}

/**
 * What Codex says of strom's hook in this tree (read only, from its settings; Codex never started):
 *   trusted — the person confirmed it as it is; modified — confirmed before, changed since; untrusted — never confirmed;
 *   disabled — the person turned it off; off — Codex's hooks are off ([features] hooks = false);
 *   folder — Codex does not trust the research folder (its project hooks do not run there);
 *   missing — the tree has no hook file of strom's as it is now (strom agents sync writes it).
 */
export type CodexHookState = "trusted" | "modified" | "untrusted" | "disabled" | "off" | "folder" | "missing";

/** `event`: strom's hook before the call (the rules themselves, by default), or the one after it (where a step led). */
export function codexHookState(root: string, env: Env, platform: NodeJS.Platform = process.platform, event: CodexHookEvent = "pre_tool_use"): CodexHookState {
  let file: string;
  try {
    file = fs.readFileSync(path.join(root, CODEX_HOOKS), "utf8");
  } catch {
    return "missing";
  }
  const as = (after: boolean) => file === JSON.stringify(codexHooks(root, platform, after), null, 2) + "\n";
  // (a file of a strom before the hook after the call: the one before it holds as ever)
  if (!as(true) && !(event === "pre_tool_use" && as(false))) return "missing";
  const config = readCodexToml(env);
  if (config.features.get("hooks") === "false" || config.features.get("codex_hooks") === "false") return "off";
  const dirs = [root];
  try {
    const real = fs.realpathSync(root);
    if (real !== root) dirs.push(real);
  } catch {
    // as written
  }
  // a folder Codex was told not to trust: its project layer (the hook file with it) is not read
  if (dirs.some((d) => config.projects.get(d) === "untrusted") || !dirs.some((d) => config.projects.get(d) === "trusted")) return "folder";
  const states = dirs.map((d) => config.hooks.get(`${path.join(d, CODEX_HOOKS)}:${event}:0:0`)).filter((s) => s !== undefined);
  if (states.some((s) => s!.enabled === "false")) return "disabled";
  const hash = codexHookHash(root, platform, event);
  if (states.some((s) => s!.trusted === hash)) return "trusted";
  return states.some((s) => s!.trusted) ? "modified" : "untrusted";
}

/** Codex's rules of a tree (agents/files.ts codexRules writes them; Codex keeps .codex closed to the agent itself). */
export const CODEX_RULES = path.join(".codex", "rules", "strom.rules");

/**
 * Whether Codex, started in this research, lets strom run outside its sandbox: the tree's rules are there and Codex reads
 * them — it trusts the folder (its config, read only; an isolated installation says so itself for its run, runners/codex.ts
 * codexTrust). Not known, a folder it does not trust, no rules: false — strom works inside the sandbox there.
 */
export function codexLetsStromOut(root: string, env: Env | undefined): boolean {
  if (!env) return false;
  try {
    if (!/^prefix_rule\(pattern = \[\["strom",[^\n]*\]\], decision = "allow"/mu.test(fs.readFileSync(path.join(root, CODEX_RULES), "utf8"))) return false;
  } catch {
    return false;
  }
  return isolated(env) || codexTrusts(root, readCodexToml(env).projects);
}

/** The folder is one Codex's config trusts — as written or as the system resolves it, neither told not to be trusted. */
function codexTrusts(root: string, projects: Map<string, string>): boolean {
  const dirs = [path.resolve(root)];
  try {
    dirs.push(fs.realpathSync(root));
  } catch {
    // as written
  }
  return dirs.some((d) => projects.get(d) === "trusted") && !dirs.some((d) => projects.get(d) === "untrusted");
}

/** A TOML string or bare value of one line (basic strings unescaped, literal strings as they are). */
function tomlScalar(raw: string): string | undefined {
  const s = raw.trim();
  const basic = /^"((?:[^"\\]|\\.)*)"/u.exec(s);
  if (basic) return JSON.parse(`"${basic[1]!.replace(/\\U([0-9A-Fa-f]{8})/g, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))}"`) as string;
  const literal = /^'([^']*)'/u.exec(s);
  if (literal) return literal[1];
  return /^([^\s#,}]+)/u.exec(s)?.[1];
}

/** The parts of a dotted TOML key: hooks.state."/a/b:pre_tool_use:0:0" → ["hooks", "state", "/a/b:pre_tool_use:0:0"]. */
function tomlKey(raw: string): string[] | undefined {
  const parts: string[] = [];
  const re = /\s*(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([\p{L}\p{N}_-]+))\s*(\.|$)/uy;
  let m: RegExpExecArray | null;
  while (re.lastIndex < raw.length && (m = re.exec(raw))) {
    parts.push(m[1] !== undefined ? (JSON.parse(`"${m[1]}"`) as string) : (m[2] ?? m[3]!));
    if (!m[4]) break;
  }
  return re.lastIndex >= raw.trimEnd().length ? parts : undefined;
}

/** Codex's plugins that drive its browser in the terminal (its Chrome extension, its in-app browser), as Codex names them. */
const CODEX_BROWSER_PLUGINS: readonly string[] = ["chrome", "browser"];

/**
 * Whether Codex in the terminal can drive its browser (read only, Codex never started): a browser plugin of its own
 * (chrome@…, browser@…) turned on in its config.toml, with its skill — the manual that tells Codex how to start the
 * browser from its js tool — in its plugins' cache (<CODEX_HOME>/plugins/cache/<marketplace>/<plugin>/<version>/skills/
 * <skill>/SKILL.md). Installed by the ChatGPT app, those plugins came to the terminal with no skill (found live 30
 * November 2026, Codex 0.167.0: an empty skills/ — Codex tried js, never got a browser, the task waited for nothing):
 * without one strom takes Codex as an agent without a browser (core/browserhelp.ts browserKept).
 *   skill — a browser plugin on, with its skill; no-skill — on, none has its skill; off — none turned on.
 */
export type CodexBrowserSkill = "skill" | "no-skill" | "off";

export function codexBrowserSkill(env: Env): CodexBrowserSkill {
  const on = [...readCodexToml(env).plugins].filter(([id, enabled]) => enabled === "true" && CODEX_BROWSER_PLUGINS.includes(id.split("@")[0]!));
  if (!on.length) return "off";
  const cache = path.join(path.dirname(codexConfigFile(env)), "plugins", "cache");
  const dirs = (dir: string): string[] => {
    try {
      return fs.readdirSync(dir);
    } catch {
      return [];
    }
  };
  for (const [id] of on) {
    const at = id.indexOf("@");
    const name = id.slice(0, at);
    const market = id.slice(at + 1);
    // names from a file: never a way out of the cache — either separator, Windows' too
    if (at < 1 || !market || [name, market].some((n) => n === "." || n === ".." || /[\\/]/u.test(n))) continue;
    for (const version of dirs(path.join(cache, market, name))) {
      const skills = path.join(cache, market, name, version, "skills");
      if (dirs(skills).some((skill) => fs.existsSync(path.join(skills, skill, "SKILL.md")))) return "skill";
    }
  }
  return "no-skill";
}

/** What strom reads of Codex's config.toml: [features], [projects."…"], [hooks.state."…"], [plugins."…"] enabled. */
function readCodexToml(env: Env): { features: Map<string, string>; projects: Map<string, string>; hooks: Map<string, { trusted?: string; enabled?: string }>; plugins: Map<string, string> } {
  const features = new Map<string, string>();
  const projects = new Map<string, string>();
  const hooks = new Map<string, { trusted?: string; enabled?: string }>();
  const plugins = new Map<string, string>();
  let text = "";
  try {
    text = fs.readFileSync(codexConfigFile(env), "utf8");
  } catch {
    return { features, projects, hooks, plugins };
  }
  const put = (keyPath: string[], value: string) => {
    const [a, b, c, d] = keyPath;
    if (a === "features" && b && keyPath.length === 2) features.set(b, value);
    else if (a === "plugins" && b && c === "enabled" && keyPath.length === 3) plugins.set(b, value);
    else if (a === "projects" && b && c === "trust_level" && keyPath.length === 3) projects.set(b, value);
    else if (a === "hooks" && b === "state" && c && (d === "trusted_hash" || d === "enabled") && keyPath.length === 4) {
      const s = hooks.get(c) ?? {};
      if (d === "trusted_hash") s.trusted = value;
      else s.enabled = value;
      hooks.set(c, s);
    }
  };
  let table: string[] = [];
  for (const line of text.split(/\r?\n/u)) {
    const header = /^\s*\[\s*([^[\]]+?)\s*\]\s*(?:#.*)?$/u.exec(line);
    if (header) {
      table = tomlKey(header[1]!) ?? ["?"];
      continue;
    }
    const kv = /^\s*((?:"(?:[^"\\]|\\.)*"|'[^']*'|[\p{L}\p{N}_.\s-])+?)\s*=\s*(.*)$/u.exec(line);
    if (!kv) continue;
    const key = tomlKey(kv[1]!);
    if (!key) continue;
    const value = kv[2]!.trim();
    // an inline table: "<key>" = { trusted_hash = "…", enabled = false }
    if (value.startsWith("{")) {
      for (const m of value.matchAll(/([\p{L}\p{N}_-]+)\s*=\s*("(?:[^"\\]|\\.)*"|'[^']*'|[^,}\s]+)/gu)) {
        const v = tomlScalar(m[2]!);
        if (v !== undefined) put([...table, ...key, m[1]!], v);
      }
      continue;
    }
    const v = tomlScalar(value);
    if (v !== undefined) put([...table, ...key], v);
  }
  return { features, projects, hooks, plugins };
}
