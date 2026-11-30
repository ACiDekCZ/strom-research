// Images through the user's own browser. strom does not drive a browser — the
// agent does, with its browser tools (Claude in Chrome). strom plans what the
// browser fetches: the addresses the connector located, the file names, the
// times its limiter reserved. It gives the agent a script to run in a tab of
// the images' site, which fetches them one by one at that pace and saves each
// into the browser's downloads folder under its name. strom then takes the
// files over from there, checks them like any download and registers them with
// where they came from. What the browser got from the archive (a refusal) goes
// into the limiter's memory, as if strom had got it.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { userHome, type Env } from "./paths.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import type { Region } from "./model.ts";

/** The longest one script waits between its images: a browser tool call must end in time. */
export const SCRIPT_MS = 40_000;
/** A plan is run within this time, or it is over (its times are long past): fetch again. */
export const PLAN_TTL_MS = 15 * 60_000;
/** A plan whose files never came is forgotten after this. */
export const KEEP_MS = 7 * 24 * 3600_000;

/** Browser tools of Claude in Chrome an agent may use for a connector's site. */
export const CHROME_ALLOW = [
  "tabs_context_mcp",
  "tabs_create_mcp",
  "tabs_close_mcp",
  "navigate",
  "javascript_tool",
  "read_page",
  "get_page_text",
  "find",
  "form_input",
  "computer",
  "read_console_messages",
  "read_network_requests",
  "list_connected_browsers",
  "select_browser",
  "switch_browser",
  "resize_window",
].map((t) => `mcp__claude-in-chrome__${t}`);

/** The tools of Claude in Chrome, by the names Claude Code gives them. */
export const CHROME_TOOL_PREFIX = "mcp__claude-in-chrome__";
export const CHROME_NAVIGATE = `${CHROME_TOOL_PREFIX}navigate`;
/** Claude in Chrome's JavaScript tool: strom's hook after it too (what a save script of strom's answered, 1130). */
export const CHROME_JAVASCRIPT = `${CHROME_TOOL_PREFIX}javascript_tool`;
/** The tools that act on the page a tab shows (no address of their own): kept off a host strom must leave alone (core/chromehook.ts). */
export const CHROME_PAGE_TOOLS = ["computer", "find", "read_page", "get_page_text", "form_input", "javascript_tool", "read_network_requests", "read_console_messages"] as const;
/** Claude Code's matcher of strom's hook before the browser's navigate and its page tools (agents/files.ts). */
export const CHROME_HOOK_MATCHER = `${CHROME_TOOL_PREFIX}(navigate|${CHROME_PAGE_TOOLS.join("|")})`;

/**
 * The built-in browser of Claude's desktop app (its browser pane), by the names Claude Code gives its tools there: in
 * the app itself, and in a session elsewhere linked to the person's computer (the same names after either prefix).
 * Seen 6 November 2026 (Claude desktop 2.1.317): the app runs the tree's hooks before them too.
 */
export const APP_BROWSER_PREFIXES = ["mcp__Claude_Browser__", "mcp__remote-devices__Claude_Browser__"] as const;
/** Its tools that go to an address (tool_input.url): preview_start opens a new tab at it, tabs_create one too. */
export const APP_BROWSER_NAVIGATE = ["navigate", "preview_start", "tabs_create"] as const;
/** Its tools on the page a tab shows (tool_input.tabId; none: the active tab) — the same as Claude in Chrome's. */
export const APP_BROWSER_PAGE_TOOLS = CHROME_PAGE_TOOLS;
const APP_BROWSER_PREFIX_RE = "mcp__(remote-devices__)?Claude_Browser__";
/** Claude Code's matcher of strom's hook before the built-in browser's tools to an address and on a page. */
export const APP_BROWSER_HOOK_MATCHER = `${APP_BROWSER_PREFIX_RE}(${[...APP_BROWSER_NAVIGATE, ...APP_BROWSER_PAGE_TOOLS].join("|")})`;
/** After those to an address ran or failed: the tab it opened (its tabId) and the person's yes counted. */
export const APP_BROWSER_NAVIGATE_MATCHER = `${APP_BROWSER_PREFIX_RE}(${APP_BROWSER_NAVIGATE.join("|")})`;

/** Never: a file of this computer uploaded to a web site, the user's own browser shortcuts, a batch the rules cannot see into. */
export const CHROME_DENY = ["file_upload", "upload_image", "shortcuts_execute", "gif_creator", "browser_batch"].map((t) => `mcp__claude-in-chrome__${t}`);

/**
 * Codex's browser and computer use: the MCP servers its desktop app (ChatGPT, Codex) adds — node_repl runs its in-app
 * browser and its Chrome extension, cua_repl (the plugin unified-computer-use) and computer-use its computer use. They
 * run JavaScript: strom's hook reads only the addresses node_repl's code names, and only once the person confirmed the
 * tree's hooks in Codex (core/codexhook.ts, core/browserhelp.ts); computer use it neither watches nor recommends.
 * Nothing of them is switched off in a research (the person's choice, Milan 5 November 2026) — only a run
 * without the person's add-ons (agent.addons off) goes without them, as without the rest (runners/codex.ts).
 */
export const CODEX_BROWSER_SERVERS = ["node_repl", "cua_repl", "computer-use", "computer_use"];

/** The permission rule of Claude in Chrome for one site. */
export const chromeDomain = (host: string) => `ClaudeInChromeDomain(${host.replace(/^\*\./, "").toLowerCase()})`;

/** Claude in Chrome in the Chrome Web Store: the extension Claude Code's browser tools work through. */
export const CLAUDE_IN_CHROME_ID = "fcoeoabgfenejglbffodgkkbkcdhcgfn";
export const CLAUDE_IN_CHROME_URL = `https://chromewebstore.google.com/detail/${CLAUDE_IN_CHROME_ID}`;

/** The folders of the browsers' profiles (Chrome, Edge, Brave take extensions from the Chrome Web Store). */
function browserDataDirs(env: Env, platform: NodeJS.Platform): { browser: string; dir: string }[] {
  const home = userHome(env);
  if (platform === "darwin") {
    const base = path.join(home, "Library", "Application Support");
    return [
      { browser: "Chrome", dir: path.join(base, "Google", "Chrome") },
      { browser: "Edge", dir: path.join(base, "Microsoft Edge") },
      { browser: "Brave", dir: path.join(base, "BraveSoftware", "Brave-Browser") },
    ];
  }
  if (platform === "win32") {
    const base = env.LOCALAPPDATA ?? path.join(home, "AppData", "Local");
    return [
      { browser: "Chrome", dir: path.join(base, "Google", "Chrome", "User Data") },
      { browser: "Edge", dir: path.join(base, "Microsoft", "Edge", "User Data") },
      { browser: "Brave", dir: path.join(base, "BraveSoftware", "Brave-Browser", "User Data") },
    ];
  }
  const base = env.XDG_CONFIG_HOME ?? path.join(home, ".config");
  return [
    { browser: "Chrome", dir: path.join(base, "google-chrome") },
    { browser: "Edge", dir: path.join(base, "microsoft-edge") },
    { browser: "Brave", dir: path.join(base, "BraveSoftware", "Brave-Browser") },
  ];
}

/**
 * Is Claude in Chrome installed — in which browsers? Only the extension's folder in the profiles is looked for (its
 * name), nothing else of the browser is read. Whether it is signed in and connected strom cannot see.
 */
export function claudeInChrome(env: Env, platform: NodeJS.Platform = process.platform): { browsers: string[]; extension: string[] } {
  const browsers: string[] = [];
  const extension: string[] = [];
  for (const { browser, dir } of browserDataDirs(env, platform)) {
    let profiles: string[];
    try {
      profiles = fs.readdirSync(dir).filter((n) => n === "Default" || /^Profile \d+$/u.test(n));
    } catch {
      continue;
    }
    browsers.push(browser);
    if (profiles.some((p) => fs.existsSync(path.join(dir, p, "Extensions", CLAUDE_IN_CHROME_ID)))) extension.push(browser);
  }
  return { browsers, extension };
}

export interface PlanItem {
  n: number;
  /** The image's own address. */
  src: string;
  /** The page a person opens (provenance). */
  url?: string;
  page?: string;
  region?: Region;
  /** The name the browser saves it under, without the extension. */
  file: string;
  /** Not before this time (ms): the slot the limiter reserved. */
  at: number;
}

/** A request of a connector whose portal gives its pages to a real browser only (browser.pages): the browser asks it. */
export interface PageRequest {
  method: "GET" | "POST" | "HEAD";
  url: string;
  headers: Record<string, string>;
  body?: string;
}

/** A page the browser got, kept for the connector's next run. */
export interface PageAnswer {
  status: number;
  contentType: string;
  headers: Record<string, string>;
  url: string;
  body: Buffer;
}

export interface PlanPage {
  key: string;
  method: PageRequest["method"];
  url: string;
  headers: Record<string, string>;
  body?: string;
  /** The name the browser saves it under, without the extension (.json). */
  file: string;
  at: number;
}

/** What strom does again once the pages are there: the command the plan was made for. */
export type Resume =
  | { cmd: "fetch"; request: Record<string, unknown>; recordset?: string }
  | { cmd: "test"; request: Record<string, unknown>; max: number }
  | { cmd: "probe"; save?: string };

export interface BrowserPlan {
  id: string;
  connector: string;
  book: string;
  recordset?: string;
  /** Pages for the connector (browser.pages), instead of images. */
  pages?: PlanPage[];
  resume?: Resume;
  /** The page the tab opens first: on the images' site, so that the script may fetch them. */
  open: string;
  origin: string;
  host: string;
  /** The pause between two images (ms). */
  gap: number;
  /**
   * The images are saved from the portal's own viewer in the tab (browser.viewer): its page n shown, what the
   * browser drew of it kept — the viewer's own requests, none of strom's.
   */
  viewer?: Viewer;
  created: number;
  /** The script refuses to run after this. */
  until: number;
  items: PlanItem[];
  /**
   * The session that planned it (spec 126 U8): only it takes the plan over while it is at work — a plan of a session
   * that ended (or lapsed), or of none (planned outside a session, by a strom before), is anyone's.
   */
  session?: string;
}

/** The folder a browser saves downloads into by default: ~/Downloads, or what the desktop names it (Linux). */
export function downloadsDir(env: Env, platform: NodeJS.Platform = process.platform): string {
  const home = userHome(env);
  if (platform === "linux") {
    const cfg = env.XDG_CONFIG_HOME || path.join(home, ".config");
    try {
      const m = /^XDG_DOWNLOAD_DIR="([^"]*)"/m.exec(fs.readFileSync(path.join(cfg, "user-dirs.dirs"), "utf8"));
      if (m?.[1]) return m[1].replace(/^\$HOME/, home);
    } catch {
      // no desktop settings: the usual name
    }
  }
  return path.join(home, "Downloads");
}

/**
 * The image viewers strom saves an image from (browser.viewer): OpenSeadragon (2.x–4.x, its canvas) — as a global of
 * the page, or held by the page's framework (React) when bundled with the page's own code.
 */
export const VIEWERS = ["openseadragon"] as const;
export type Viewer = (typeof VIEWERS)[number];

/** How many images one script of the viewer saves: each waits its turn and for the viewer's tiles. */
export function viewerBatch(paceMs: number): number {
  return Math.max(1, Math.floor(SCRIPT_MS / (paceMs + VIEWER_LOAD_MS)));
}
/** About how long the viewer takes to show a page whole. */
const VIEWER_LOAD_MS = 6000;
/** The longer side of a whole image saved from a viewer (device pixels; never above the image's own): what a viewer shows of a page. */
export const VIEWER_WHOLE_PX = 2000;
/** The longer side of a part saved from a viewer: as sharp as the image, never more than this. */
export const VIEWER_PART_PX = 2400;
/**
 * How long a tab the browser does not draw may hold a viewer's image up. A browser draws no frame of a tab behind
 * another tab or in a window covered or minimized — also when the page is told it is visible (a covered window) —, and
 * a viewer (OpenSeadragon) counts its tiles only when it draws: they come, yet it never says they are all there. The
 * waits count only the time frames come; no frame for this long in all is said.
 */
export const VIEWER_HIDDEN_MS = 30_000;

/**
 * browser.tileWait (a setting not listed, for a browser that draws a viewer's tab slowly — about a frame a second, in
 * which OpenSeadragon asks about one tile a frame and a page's tiles take minutes): its seconds, a whole number from
 * TILE_WAIT_MIN_S to TILE_WAIT_MAX_S. Unset, the viewer's tiles are waited for 30 s, as ever; set, the wait goes on past
 * 30 s while tiles still come — until none came for TILE_QUIET_MS, at most this long —, over several calls of the
 * browser's JavaScript tool (each answers "strom-wait …" after WAIT_CALL_MS; the same script again goes on).
 */
export const TILE_WAIT_MIN_S = 60;
export const TILE_WAIT_MAX_S = 600;
export const TILE_WAIT_SUGGESTED_S = 180;
/** With browser.tileWait: the wait goes on past 30 s only when a tile came within this time (they still come). */
export const TILE_RECENT_MS = 10_000;
/** With browser.tileWait: no tile for this long, and the wait is over. */
export const TILE_QUIET_MS = 30_000;
/** With browser.tileWait: a call of the script that still waits answers "strom-wait" after this (a browser tool's call ends at about 45 s). */
export const WAIT_CALL_MS = 35_000;
/** Options of the scripts that save from a viewer: browser.tileWait in ms (unset: as before it was there). */
export interface CaptureOptions {
  tileWaitMs?: number;
}

const safe = (s: string) => s.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}._-]+/gu, "_").replace(/^[._]+/, "") || "x";

/** The name a planned image is saved under: strom-<connector>-<book>-0009 (a part: …-0009-part). */
export function fileBase(connector: string, book: string, n: number, part: boolean): string {
  return `strom-${connector}-${safe(book)}-${String(n).padStart(4, "0")}${part ? "-part" : ""}`;
}

function plansDir(root: string): string {
  return path.join(root, ".strom", "browser");
}

export function savePlan(root: string, plan: BrowserPlan): void {
  writeJson(path.join(plansDir(root), `${plan.id}.json`), plan);
}

/** The plans of a tree still waiting for their files (of one connector), oldest first; forgotten ones removed. */
export function loadPlans(root: string, connector?: string, now = Date.now()): BrowserPlan[] {
  const dir = plansDir(root);
  if (!fs.existsSync(dir)) return [];
  const out: BrowserPlan[] = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
    const p = readJsonIfExists<BrowserPlan>(path.join(dir, f));
    if (!p || !Array.isArray(p.items)) continue;
    if ((!p.items.length && !p.pages?.length) || now - p.created > KEEP_MS) {
      fs.rmSync(path.join(dir, f), { force: true });
      continue;
    }
    if (!connector || p.connector === connector) out.push(p);
  }
  return out;
}

export function removePlan(root: string, id: string): void {
  fs.rmSync(path.join(plansDir(root), `${id}.json`), { force: true });
}

/** The script the agent runs in a tab of the plan's site (top-level await). It returns one line: "strom-result 9:200:412918 10:403". */
export function planScript(plan: BrowserPlan): string {
  // the page of the image as the referrer, as the portal's own viewer sends it (a browser allows it on the same site)
  const ref = (u: string | undefined) => (u && URL.canParse(u) && new URL(u).origin === plan.origin ? { ref: u } : {});
  const data = { origin: plan.origin, open: plan.open, until: plan.until, gap: plan.gap, items: plan.items.map((i) => ({ n: i.n, src: i.src, file: i.file, at: i.at, ...ref(i.url) })) };
  return `await (async () => {
  const plan = ${JSON.stringify(data)};
  if (location.origin !== plan.origin) return "strom: this tab is on " + location.origin + " — open the page strom gave first";
  if (Date.now() > plan.until) return "strom: this plan is over — run strom fetch again for a new one";
  const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/tiff": ".tif", "image/webp": ".webp", "image/gif": ".gif", "image/jp2": ".jp2" };
  const out = [];
  let last = 0;
  for (const it of plan.items) {
    const wait = Math.max(it.at, last + plan.gap) - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    let res;
    try {
      res = await fetch(it.src, it.ref ? { credentials: "include", referrer: it.ref } : { credentials: "include" });
    } catch (e) {
      out.push(it.n + ":failed");
      break;
    }
    if (!res.ok) {
      out.push(it.n + ":" + res.status);
      break;
    }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = it.file + (ext[blob.type.split(";")[0].trim()] || ".jpg");
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    out.push(it.n + ":" + res.status + ":" + blob.size);
  }
  return "strom-result " + out.join(" ");
})()`;
}

export interface ScriptResult {
  n: number;
  /** A page (its key), not an image. */
  page?: string;
  status?: number;
  bytes?: number;
  failed?: boolean;
}

/** The line the script returned: "strom-result 9:200:412918 10:403 11:failed". */
export function parseResult(s: string): ScriptResult[] {
  const out: ScriptResult[] = [];
  for (const tok of s.replace(/^\s*["']?\s*strom-result\s*/i, "").split(/[\s,"']+/)) {
    const m = /^(\d+|p[0-9a-f]{16}):(\d{3}|failed)(?::(\d+))?$/.exec(tok);
    if (!m) continue;
    const page = m[1]!.startsWith("p") ? m[1]!.slice(1) : undefined;
    out.push({ n: page ? 0 : Number(m[1]), ...(page ? { page } : {}), ...(m[2] === "failed" ? { failed: true } : { status: Number(m[2]) }), ...(m[3] ? { bytes: Number(m[3]) } : {}) });
  }
  return out;
}

const UNFINISHED = /\.(crdownload|part|download|tmp)$/i;

/**
 * The downloaded file of a planned name: "<base>.jpg", or "<base> (1).jpg" when the
 * browser had one of that name already — the newest. Names are compared composed
 * (a folder may give them back decomposed); the path is the folder's own.
 */
export function findDownload(dir: string, base: string): { file?: string; others: string[]; unfinished?: boolean } {
  let names: string[];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return { others: [] };
  }
  const want = base.normalize("NFC");
  const esc = want.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^${esc}(?: \\(\\d+\\))?\\.[\\p{L}\\p{N}]{2,5}$`, "u");
  const found: { file: string; at: number }[] = [];
  let unfinished = false;
  for (const name of names) {
    const nfc = name.normalize("NFC");
    if (!nfc.startsWith(want)) continue;
    if (UNFINISHED.test(nfc)) {
      unfinished = true;
      continue;
    }
    if (!re.test(nfc)) continue;
    const file = path.join(dir, name);
    // gone since the folder was read (the browser renaming its download, another strom taking it): not there
    let at: number;
    try {
      at = fs.statSync(file).mtimeMs;
    } catch {
      continue;
    }
    found.push({ file, at });
  }
  found.sort((a, b) => b.at - a.at);
  const [best, ...rest] = found;
  return { ...(best ? { file: best.file } : {}), others: rest.map((f) => f.file), ...(!best && unfinished ? { unfinished: true } : {}) };
}

// ── pages through the browser (a portal behind a bot check) ─────────────────

/** A request's key: the same request is the same page (and the connector asks the same, run after run). */
export function pageKey(r: Pick<PageRequest, "method" | "url" | "body">): string {
  return crypto.createHash("sha256").update(`${r.method} ${r.url}\n${r.body ?? ""}`).digest("hex").slice(0, 16);
}

/** A page kept this long answers the connector again; then the browser asks for it anew. */
export const PAGE_TTL_MS = 24 * 3600_000;

const pagesDir = (root: string, connector: string) => path.join(root, ".strom", "browser", "pages", connector);

interface KeptPage {
  key: string;
  method: string;
  url: string;
  at: number;
  status: number;
  type: string;
  headers: Record<string, string>;
  finalUrl: string;
  body: string; // base64
}

export function loadPage(root: string, connector: string, key: string, now = Date.now()): PageAnswer | undefined {
  const p = readJsonIfExists<KeptPage>(path.join(pagesDir(root, connector), `${key}.json`));
  if (!p || now - p.at > PAGE_TTL_MS) return undefined;
  return { status: p.status, contentType: p.type, headers: p.headers, url: p.finalUrl, body: Buffer.from(p.body, "base64") };
}

export function savePage(root: string, connector: string, req: PlanPage, got: PageAnswer, now = Date.now()): void {
  const kept: KeptPage = { key: req.key, method: req.method, url: req.url, at: now, status: got.status, type: got.contentType, headers: got.headers, finalUrl: got.url, body: got.body.toString("base64") };
  writeJson(path.join(pagesDir(root, connector), `${req.key}.json`), kept);
}

/** What a browser saved for a page: the file the page script wrote, or why it is not one. */
export function readSavedPage(file: string): PageAnswer | string {
  let o: Record<string, unknown>;
  try {
    o = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
  } catch {
    return "not a page saved by strom's script (not JSON)";
  }
  if (o.strom !== "page" || typeof o.status !== "number" || typeof o.body !== "string") return "not a page saved by strom's script";
  const headers = o.headers && typeof o.headers === "object" ? Object.fromEntries(Object.entries(o.headers as Record<string, unknown>).map(([k, v]) => [k.toLowerCase(), String(v)])) : {};
  return { status: o.status, contentType: String(o.type ?? ""), headers, url: String(o.url ?? ""), body: Buffer.from(o.body, "base64") };
}

/**
 * A page that is a check whether a person is there (Imperva/Incapsula, Cloudflare, DDoS-Guard, Anubis, a captcha), not
 * the page asked for: its name, or undefined. The services put their scripts into every page they
 * guard, so a script alone is no check: a check is a small page with little else (found live).
 */
export function botCheck(body: Buffer | string, headers: Record<string, string> = {}): string | undefined {
  const buf = typeof body === "string" ? Buffer.from(body) : body;
  const text = buf.subarray(0, 64 * 1024).toString("latin1").toLowerCase();
  const small = buf.length < 16 * 1024;
  // what a reader sees of it: the text without tags and scripts
  const words = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ").trim().length;
  const bare = small && words < 400;
  const header = (name: string) => Object.entries(headers).find(([k]) => k.toLowerCase() === name)?.[1];
  if (/incapsula incident id|request unsuccessful\. incapsula/.test(text) || (bare && /_incapsula_resource/.test(text))) return "Imperva (Incapsula)";
  if (/^challenge/i.test(header("cf-mitigated") ?? "") || /<title>(just a moment\.\.\.|attention required! \| cloudflare)<\/title>/.test(text) || (bare && /cf-challenge|cf_chl_|challenge-platform/.test(text))) return "Cloudflare";
  if (bare && /ddos-guard/.test(text)) return "DDoS-Guard";
  // Anubis (a proof of work in the browser, set up against AI companies' crawlers): its challenge page in any language
  if (/id="anubis_challenge"/.test(text) || (bare && /\/\.within\.website\/x\/cmd\/anubis\//.test(text))) return "Anubis";
  if (bare && /g-recaptcha|h-captcha|hcaptcha\.com|recaptcha\/api\.js/.test(text)) return "a captcha";
  return undefined;
}

/** Headers a page's own script may send (a browser sets the rest itself: cookies, the user agent). */
const PAGE_HEADERS = new Set(["accept", "accept-language", "content-type", "x-requested-with"]);

/** The script that asks the plan's pages in the tab (top-level await): each saved as <file>.json; it returns "strom-result p<key>:200:5120". */
export function pageScript(plan: BrowserPlan): string {
  const pages = (plan.pages ?? []).map((p) => {
    const h = Object.fromEntries(Object.entries(p.headers).filter(([k]) => PAGE_HEADERS.has(k.toLowerCase())));
    const ref = Object.entries(p.headers).find(([k]) => k.toLowerCase() === "referer")?.[1];
    return { key: p.key, method: p.method, url: p.url, file: p.file, at: p.at, headers: h, ...(p.body !== undefined ? { body: p.body } : {}), ...(ref && URL.canParse(ref) && new URL(ref).origin === plan.origin ? { ref } : {}) };
  });
  const data = { origin: plan.origin, open: plan.open, until: plan.until, gap: plan.gap, pages };
  return `await (async () => {
  const plan = ${JSON.stringify(data)};
  if (location.origin !== plan.origin) return "strom: this tab is on " + location.origin + " — open the page strom gave first";
  if (Date.now() > plan.until) return "strom: this plan is over — run the strom command again for a new one";
  const out = [];
  let last = 0;
  for (const p of plan.pages) {
    const wait = Math.max(p.at, last + plan.gap) - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    let res;
    try {
      res = await fetch(p.url, { method: p.method, headers: p.headers, credentials: "include", ...(p.body !== undefined ? { body: p.body } : {}), ...(p.ref ? { referrer: p.ref } : {}) });
    } catch (e) {
      out.push("p" + p.key + ":failed");
      break;
    }
    const bytes = new Uint8Array(await res.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    const headers = {};
    res.headers.forEach((v, k) => (headers[k] = v));
    const saved = { strom: "page", status: res.status, type: res.headers.get("content-type") || "", url: res.url, headers, body: btoa(bin) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(saved)], { type: "application/json" }));
    a.download = p.file + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    out.push("p" + p.key + ":" + res.status + ":" + bytes.length);
    if (res.status === 401 || res.status === 403 || res.status === 429) break;
  }
  return "strom-result " + out.join(" ");
})()`;
}

// ── images saved from what the tab shows (a viewer, an image) ───────────────

/**
 * The functions both scripts share (plain JavaScript of the tab): the viewer found on the page; one of its pages shown
 * whole or in part, at most as sharp as the image, waited for until every tile is there; what the browser drew of it
 * cut out and saved as a JPEG under a name. No request of its own: the tiles are the ones the viewer asks for.
 */
export function captureJs(o: CaptureOptions = {}): string {
  const slow = o.tileWaitMs !== undefined;
  return `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // a tab the browser does not draw (another tab in front, its window covered or minimized — the page may still be
  // told it is visible) gets no frame, and the viewer, which counts its tiles only when it draws, never says they are
  // all there: a wait counts only the time frames come (one asked at each look), and gives up once none came for
  // ${VIEWER_HIDDEN_MS / 1000} s in all
  let lastFrame = 0;
  const drawing = () => document.visibilityState !== "hidden" && Date.now() - lastFrame < 1500;
  let unseen = 0;
  const notShown = () => unseen > ${VIEWER_HIDDEN_MS};
  const NOT_SHOWN = "the browser did not draw the tab with the viewer for ${VIEWER_HIDDEN_MS / 1000} s — it draws nothing in a tab behind another tab or in a window covered or minimized, so the viewer never finishes its image: the tab in front, its window uncovered, then the script again";
  const until = async (ok, ms) => {
    let left = ms;
    let t = Date.now();
    for (;;) {
      requestAnimationFrame(() => (lastFrame = Date.now()));
      try {
        if (ok()) return true;
      } catch (e) {}
      const now = Date.now();
      if (drawing()) left -= now - t;
      else unseen += now - t;
      t = now;
      if (left <= 0 || notShown()${slow ? " || live.cancel" : ""}) return false;
      await sleep(200);
    }
  };
  // two frames drawn (none comes while the browser does not draw the tab): at once where it draws, as fast as before
  // the waits counted frames; where it does not, the wait that counts the time without them
  const frames = async () => {
    let drawn = false;
    await new Promise((r) => {
      requestAnimationFrame(() => requestAnimationFrame(() => ((drawn = true), (lastFrame = Date.now()), r())));
      setTimeout(r, 100);
    });
    return drawn || until(() => drawn, 5000);
  };
  // the viewer of the page: OpenSeadragon as a global of the page first (as ever), else one the page's framework holds
  // (bundled with the page's own code, no global of it): only read of the page's objects, never a request
  const findViewer = () => {
    const OSD = window.OpenSeadragon;
    if (OSD && OSD.Viewer) {
      for (const k of Object.keys(window)) {
        try {
          if (window[k] instanceof OSD.Viewer) return window[k];
        } catch (e) {}
      }
      if (OSD._viewers && OSD._viewers.values) for (const v of OSD._viewers.values()) return v;
    }
    return heldViewer();
  };
  // the viewers' containers OpenSeadragon makes (its class in 2.x–5.x)
  const osdBoxes = () => {
    try {
      return document.querySelectorAll ? [...document.querySelectorAll(".openseadragon-container")] : [];
    } catch (e) {
      return [];
    }
  };
  // an OpenSeadragon viewer known by its shape (never by its class: the page's copy of it has none strom can see),
  // and the viewer of this container
  const viewerOf = (x, box) => {
    try {
      return !!x && typeof x === "object" && typeof x.addHandler === "function" && typeof x.removeHandler === "function" && !!x.viewport && typeof x.viewport.fitBounds === "function" && !!x.world && typeof x.world.getItemAt === "function" && !!x.drawer && !!x.element && (x.container === box || x.element === box.parentNode);
    } catch (e) {
      return false;
    }
  };
  // a viewer the page's framework holds (React: its fibers on the elements, the component's state, refs, memos and
  // props up from the viewer's element) — each container's own, found within a few steps, or none
  const heldViewer = () => {
    for (const box of osdBoxes()) {
      let fiber;
      let el = box;
      for (let up = 0; el && up <= 10 && !fiber; up++, el = el.parentNode) {
        try {
          const k = Object.keys(el).find((x) => x.startsWith("__reactFiber$") || x.startsWith("__reactInternalInstance$"));
          if (k) fiber = el[k];
        } catch (e) {}
      }
      const seen = new Set();
      const look = (x) => {
        if (!x || typeof x !== "object" || seen.has(x)) return undefined;
        seen.add(x);
        if (viewerOf(x, box)) return x;
        try {
          if (viewerOf(x.current, box)) return x.current;
          if (Array.isArray(x)) for (const y of x.slice(0, 4)) if (viewerOf(y, box)) return y;
        } catch (e) {}
        return undefined;
      };
      for (let f = fiber, up = 0; f && up < 40; f = f.return, up++) {
        try {
          // hooks: useState (the value), useRef (its current), useMemo ([value, deps])
          let h = f.memoizedState;
          for (let i = 0; h && typeof h === "object" && i < 60; i++, h = h.next) {
            const v = look(h.memoizedState);
            if (v) return v;
            if (!("next" in h)) break;
          }
          // a class component's state and its own fields; the props
          const s = f.stateNode;
          if (s && typeof s === "object" && !s.nodeType) {
            const v = look(s.state) || (s.state && typeof s.state === "object" ? Object.values(s.state).map(look).find(Boolean) : undefined) || Object.keys(s).slice(0, 60).map((k) => look(s[k])).find(Boolean);
            if (v) return v;
          }
          const p = f.memoizedProps;
          if (p && typeof p === "object") {
            const v = Object.keys(p).slice(0, 60).map((k) => look(p[k])).find(Boolean);
            if (v) return v;
          }
        } catch (e) {}
      }
    }
    return undefined;
  };
  const save = (blob, name) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  const jpeg = (canvas) => new Promise((r) => { try { canvas.toBlob((b) => r(b), "image/jpeg", 0.92); } catch (e) { r(undefined); } });
  // the viewer's page idx (0: the first; -1: the one it shows), whole or the region, cut out of what it drew
  const capture = async (v, idx, region, target) => {
    const pages = Array.isArray(v.tileSources) ? v.tileSources.length : 1;
    unseen = 0;
    if (idx >= 0 && idx >= pages) return { why: "the viewer has " + pages + " page" + (pages === 1 ? "" : "s") + ", not " + (idx + 1) };
    // the addresses a viewer's page holds of its images may expire (the archive answers 410): the viewer opens nothing then
    let gone = false;
    const onGone = () => (gone = true);
    const stale = { why: "the viewer could not open its page " + (idx + 1) + ": the book's page in this tab is out of date (the archive's addresses of its images expire) — open the book's page again, once, then run strom fetch again", stale: true };
    v.addHandler("open-failed", onGone);
    try {
      if (idx >= 0 && pages > 1 && v.currentPage() !== idx) {
        const before = v.world.getItemAt(0);
        v.goToPage(idx);
        if (!(await until(() => gone || (v.currentPage() === idx && v.world.getItemCount() > 0 && v.world.getItemAt(0) !== before), 30000))) return { why: notShown() ? NOT_SHOWN : "the viewer did not show page " + (idx + 1) + " in 30 s" };
        if (gone) return stale;
      }
      if (!(await until(() => gone || v.world.getItemCount() > 0, 30000))) return notShown() ? { why: NOT_SHOWN } : { why: "the viewer shows no image after 30 s — a check whether a person is there is the user's to pass", check: true };
      if (gone) return stale;
    } finally {
      v.removeHandler("open-failed", onGone);
    }
    const item = v.world.getItemAt(0);
    const page = typeof v.currentPage === "function" ? v.currentPage() : 0;
    const canvas = v.drawer && v.drawer.canvas;
    if (!canvas || !canvas.getContext || (v.drawer.getType && v.drawer.getType() === "webgl")) return { why: "this viewer does not draw on a canvas strom can save" };
    const dim = item.source && item.source.dimensions ? item.source.dimensions : item.getContentSize();
    const r = region || { x: 0, y: 0, w: 1, h: 1 };
    const rw = dim.x * r.w, rh = dim.y * r.h;
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.min(1, target / Math.max(rw, rh));
    const cw = Math.max(64, Math.round((rw * scale) / dpr)), ch = Math.max(64, Math.round((rh * scale) / dpr));
    const el = v.element;
    const style = el.getAttribute("style");
    let failed = 0;
    const onFail = () => failed++;
    v.addHandler("tile-load-failed", onFail);${slow ? `
    // the tiles that come (browser.tileWait): a wait past 30 s goes on only while they come
    let lastTile = 0;
    const onTile = () => ((lastTile = Date.now()), (live.tiles = (live.tiles || 0) + 1));
    v.addHandler("tile-loaded", onTile);` : ""}
    try {
      el.style.cssText = (style || "") + ";position:fixed;left:0;top:0;width:" + cw + "px;height:" + ch + "px;max-width:none;max-height:none;z-index:2147483646";
      await until(() => { const s = v.viewport.getContainerSize(); return Math.abs(s.x - cw) < 2 && Math.abs(s.y - ch) < 2; }, 5000);
      if (notShown()) return { why: NOT_SHOWN };
      const rect = item.imageToViewportRectangle(r.x * dim.x, r.y * dim.y, rw, rh);
      v.viewport.fitBounds(rect, true);
      if (!(await frames()) && notShown()) return { why: NOT_SHOWN };
      await sleep(300);
      const loaded = () => (typeof item.getFullyLoaded === "function" ? item.getFullyLoaded() : true);
      const jobs = () => (v.imageLoader ? v.imageLoader.jobsInProgress : 0);
      const done = () => loaded() && jobs() === 0;${slow ? `
      const begun = Date.now();
      let slowNow = false;
      // 30 s over and a tile came within the last ${TILE_RECENT_MS / 1000} s: a browser that draws the tab slowly — waited on
      // while tiles come (no tile for ${TILE_QUIET_MS / 1000} s: over), at most ${o.tileWaitMs! / 1000} s; the call of the
      // script answers "strom-wait" meanwhile, the same script again goes on
      const slowTiles = async () => {
        if (!lastTile || Date.now() - lastTile > ${TILE_RECENT_MS} || live.cancel) return false;
        // tiles that come are no tab left undrawn: from here, that is a tab with no frame for ${VIEWER_HIDDEN_MS / 1000} s
        slowNow = live.slow = true;
        unseen = 0;
        live.begun = live.begun || begun;
        if (live.wake) live.wake();
        for (;;) {
          requestAnimationFrame(() => (lastFrame = Date.now()));
          try {
            if (done() || (typeof v.currentPage === "function" && v.currentPage() !== page)) return true;
          } catch (e) {}
          if (live.cancel || Date.now() - lastTile > ${TILE_QUIET_MS} || Date.now() - begun > ${o.tileWaitMs}) return false;
          await sleep(200);
        }
      };` : ""}
      if (!(await until(done, 30000))${slow ? " && !(await slowTiles())" : ""}) {${slow ? `
        if (live.cancel) return { why: "another script of strom took this tab over" };
        // waited on: the tab not drawn only when no frame came either
        if (slowNow ? Date.now() - lastFrame > ${VIEWER_HIDDEN_MS} : notShown()) return { why: NOT_SHOWN };` : `
        if (notShown()) return { why: NOT_SHOWN };`}
        // what the viewer said when the wait ended (no token of it a result could be taken for: no "n:nnn")
        const said = [];
        try {
          said.push("all there " + (loaded() ? "yes" : "no"), "requests open " + jobs());
          if (typeof item._tilesLoading === "number") said.push("tiles loading " + item._tilesLoading);
          said.push("tab " + (document.visibilityState || "visible"), "last frame " + (lastFrame ? Math.round((Date.now() - lastFrame) / 100) / 10 + " s ago" : "none"), "drawn " + canvas.width + "x" + canvas.height + " px");
          const osd = window.OpenSeadragon && window.OpenSeadragon.version;
          if (osd && osd.versionStr) said.push("OpenSeadragon " + osd.versionStr);
        } catch (e) {}
        return { why: "the viewer's tiles did not all come in ${slow ? `" + (slowNow ? Math.round((Date.now() - begun) / 1000) : 30) + "` : "30"} s (" + said.join(", ") + ")${slow ? "" : ` — if they were still coming (a browser that draws the tab slowly, the last frame often a second ago or more): strom config set browser.tileWait ${TILE_WAIT_SUGGESTED_S}, then the same strom command again for a new script, which waits while they come`}" };
      }
      if (!(await frames()) && notShown()) return { why: NOT_SHOWN };
      if (failed) return { why: failed + " tile" + (failed === 1 ? "" : "s") + " of the image did not come — the archive may be busy", stop: true };
      // paged meanwhile (by the person, or the page itself): what it drew is another image — never saved under this name
      if (typeof v.currentPage === "function" && v.currentPage() !== page) return { why: "the viewer was paged to another image while this one was being saved — nothing saved; run the script again" };
      const ratio = canvas.width / (canvas.clientWidth || cw) || dpr;
      const a = v.viewport.pixelFromPoint(rect.getTopLeft(), true), b = v.viewport.pixelFromPoint(rect.getBottomRight(), true);
      const sx = Math.max(0, Math.round(a.x * ratio)), sy = Math.max(0, Math.round(a.y * ratio));
      const ex = Math.min(canvas.width, Math.round(b.x * ratio)), ey = Math.min(canvas.height, Math.round(b.y * ratio));
      if (ex - sx < 64 || ey - sy < 64) return { why: "the viewer drew too little of the image" };
      const out = document.createElement("canvas");
      out.width = ex - sx;
      out.height = ey - sy;
      out.getContext("2d").drawImage(canvas, sx, sy, out.width, out.height, 0, 0, out.width, out.height);
      const blob = await jpeg(out);
      if (!blob) return { why: "the browser does not let this page save what its viewer drew (images of another site)" };
      return { blob };
    } finally {
      v.removeHandler("tile-load-failed", onFail);${slow ? `
      v.removeHandler("tile-loaded", onTile);` : ""}
      if (style === null) el.removeAttribute("style");
      else el.setAttribute("style", style);
      try { v.viewport.goHome(true); } catch (e) {}
    }
  };`;
}

/**
 * With browser.tileWait, a script that saves from a viewer runs in the tab's own keeping (window.__stromCapture): a call
 * of the browser's JavaScript tool must end in time (about 45 s), the tiles of a slowly drawn tab may take minutes. A
 * call that still waits for them answers "strom-wait …" after WAIT_CALL_MS; the same script run again (the same plan)
 * goes on with the wait at work — nothing shown, paged or asked anew — and answers its "strom-result …" once it is over.
 * Another script of strom in the same tab stops the one at work first (the viewer as it was). Unset: none of this.
 */
const RESUME_HEAD = `
  // browser.tileWait: the run kept in the tab, so that a call ends in time while the viewer's tiles still come
  const key = JSON.stringify(plan);
  const attach = async (live) => {
    const t0 = Date.now();
    if (!live.slow && !live.done) await Promise.race([live.promise, new Promise((r) => (live.wake = r))]);
    while (!live.done && Date.now() - t0 < ${WAIT_CALL_MS}) await new Promise((r) => setTimeout(r, 200));
    if (!live.done) return "strom-wait — the viewer's tiles still come in (" + (live.tiles || 0) + " so far, " + Math.round((Date.now() - live.begun) / 1000) + " s waited): run this same script again in this tab — it goes on waiting where it is and asks nothing anew; only its last answer, strom-result …, counts";
    if (window.__stromCapture === live) delete window.__stromCapture;
    if (live.error) throw live.error;
    return live.result;
  };
  const was = window.__stromCapture;
  if (was && was.key === key) return attach(was);`;
const RESUME_TAKE = `
  // another script of strom at work in this tab: it stops first, the viewer as it was
  if (was && !was.done) {
    was.cancel = true;
    await was.promise;
  }
  const live = (window.__stromCapture = { key, slow: false, cancel: false, done: false, tiles: 0 });`;
const RESUME_RUN = `
  live.promise = (async () => {`;
const RESUME_TAIL = `
  })().then((r) => ((live.result = r), (live.done = true)), (e) => ((live.error = e), (live.done = true)));
  return attach(live);`;

/**
 * The script that saves the plan's images from the portal's own viewer in the tab (browser.viewer; top-level await):
 * the tab on the book's page, each image its page n of the viewer, shown and saved at its time, one after the other.
 * Never a reload, never a request of its own. It returns "strom-result 9:200:412918 10:failed".
 */
export function viewerScript(plan: BrowserPlan, o: CaptureOptions = {}): string {
  const slow = o.tileWaitMs !== undefined;
  const open = new URL(plan.open);
  const data = { origin: plan.origin, path: open.pathname, open: plan.open, until: plan.until, gap: plan.gap, items: plan.items.map((i) => ({ n: i.n, file: i.file, at: i.at, ...(i.region ? { region: i.region } : {}) })) };
  return `await (async () => {
  const plan = ${JSON.stringify(data)};${slow ? RESUME_HEAD : ""}
  if (location.origin !== plan.origin || location.pathname !== plan.path) return "strom: this tab is not on the book's page — open it as strom media save gave it (once; then page through it, never reload it)";
  if (Date.now() > plan.until) return "strom: this plan is over — run strom fetch again for a new one";${slow ? RESUME_TAKE : ""}
  ${captureJs(o)}${slow ? RESUME_RUN : ""}
  const v = findViewer();
  if (!v) return "strom: no image viewer on this page yet — wait until it shows an image; a check whether a person is there is the user's to pass";
  const out = [];
  let last = 0;
  for (const it of plan.items) {
    const wait = Math.max(it.at, last + plan.gap) - Date.now();
    if (wait > 0) await sleep(wait);${slow ? `
    if (live.cancel) return "strom: another script of strom took this tab over";` : ""}
    last = Date.now();
    const got = await capture(v, it.n - 1, it.region, it.region ? ${VIEWER_PART_PX} : ${VIEWER_WHOLE_PX});
    if (!got.blob) {
      out.push(it.n + ":failed");
      return "strom-result " + out.join(" ") + " — image " + it.n + ": " + got.why;
    }
    save(got.blob, it.file + ".jpg");
    out.push(it.n + ":200:" + got.blob.size);
  }
  return "strom-result " + out.join(" ");${slow ? RESUME_TAIL : ""}
})()`;
}

/**
 * An image strom media save gave the agent's tab a script for: what takes the downloads over (strom media add --inbox
 * --waiting) looks for its file, and says when none came — Chrome saves one file of a site by itself and holds the
 * next back until the person allows the site to download several files. Kept in .strom (never data/), gone once the
 * task waits for it no more, or a while after its image is registered (`taken`). `held`: said so already (the task's wait says it to the person).
 */
export interface SaveRecord {
  task: string;
  n: number;
  recordset: string;
  host: string;
  url: string;
  /** The file's name without its extension (strom-3f2a9c1b-T0007-0040; given before the research's mark: strom-T0007-0040). */
  file: string;
  /** When the script was given (ms). */
  at: number;
  /** Until when its script saves (ms; strom media save gives it): the script the hook expands a short call into ends then too. */
  until?: number;
  held?: boolean;
  /**
   * Saved once more (strom media save --again): its image was registered already, a new copy of it is waited for — the
   * image counts as missing for its task until the file is taken (`taken`).
   */
  again?: boolean;
  /**
   * The SHA-256 of the file strom moved from the downloads folder into the task's folder for it (strom media add --inbox
   * --waiting): a save once more whose file is exactly that one is taken as the image at once, never set aside (1124).
   */
  got?: string;
  /**
   * Given with other images in one script (strom media save --image 40,41,…, 1124): its page is opened later, by the
   * agent's navigate — waited for (and said held back by the browser) only once a tab of the agent's shows that page, or
   * an image after it in the list (order) came.
   */
  paged?: boolean;
  /** Its place in the list it was given with (paged, batch). */
  order?: number;
  /**
   * One of a batch strom paces (spec 155 K6.1, core/browserbatch.ts): saved from a frame of the archive's page in the
   * agent's tab at its reserved slot, never a page of the agent's navigate — waited for (and said held back by the
   * browser) only once its script answered it saved it.
   */
  batch?: boolean;
  /**
   * What its script answered in the agent's tab, as the tree's hook saw it after the browser's JavaScript tool ran
   * (Claude Code, 1130): saved — "strom-result n:200:…"; anything else (another image shown, an answer the browser tool
   * held back, "[BLOCKED …]") — nothing saved: the agent's to do once more, never held back by the browser for the person
   * to allow. Gone when the image is given again (noteSave).
   */
  answer?: { at: number; saved: boolean; said?: string };
  /**
   * Given by a strom whose tree's hook keeps its script's answer (`answer`, 1130; noteSave marks every record so). One
   * without it and without an answer was given by an older strom (up to 1.39.0-beta.2): its `held` was said with no
   * answer to tell held back from saved nothing — read as saved nothing (savedNothing), never as the person's to allow.
   */
  answers?: boolean;
  /**
   * When its image was found registered (ms): kept a while after, so a copy the browser saves late (a script run
   * again, "… (1).jpg") is known as strom's own and tidied from the downloads folder (strom media add --inbox --waiting).
   */
  taken?: number;
}

/** How long a record of an image registered is kept for a late copy of its file to be tidied. */
export const TAKEN_KEEP_MS = 14 * 24 * 3600_000;

/** A file the browser has had this long to come before it counts as held back (the script runs after strom media save). */
export const HELD_AFTER_MS = 5_000;

function savesFile(root: string): string {
  return path.join(root, ".strom", "browser-saves.json");
}

export function loadSaves(root: string): SaveRecord[] {
  let all: SaveRecord[] | undefined;
  try {
    all = readJsonIfExists<SaveRecord[]>(savesFile(root));
  } catch {
    all = undefined; // a broken file: as if none were given
  }
  return Array.isArray(all) ? all.filter((r) => r && typeof r.task === "string" && Number.isInteger(r.n) && typeof r.file === "string") : [];
}

export function storeSaves(root: string, saves: SaveRecord[]): void {
  if (saves.length) writeJson(savesFile(root), saves);
  else fs.rmSync(savesFile(root), { force: true });
}

/**
 * A range's script the archive stopped (strom media save --result, spec 132 K1.5): the task it was for, its book, the
 * host of the viewer, the image it stopped at, when. While that task waits for images of that book (by the person's
 * hand), no other range of that archive is given (strom media save --images) — for no task.
 */
export interface RangeStop {
  task: string;
  recordset: string;
  host: string;
  n: number;
  at: number;
}

function stopsFile(root: string): string {
  return path.join(root, ".strom", "browser-stops.json");
}

/** The file of the stops: its path, said to the person when it cannot be read. */
export const STOPS_FILE = path.join(".strom", "browser-stops.json");

/**
 * The stops kept — "broken" when the file is there but cannot be read as stops (not JSON, not a list, a stop without
 * its task, book, host or image): then strom cannot tell which archive stopped, so it takes every one as stopped
 * (no range through the browser anywhere) until the person looks at the file; one image at a time is not held back.
 */
export function loadStops(root: string): RangeStop[] | "broken" {
  let all: unknown;
  try {
    all = readJsonIfExists<unknown>(stopsFile(root));
  } catch {
    return "broken";
  }
  if (all === undefined) return [];
  if (!Array.isArray(all)) return "broken";
  const ok = (r: RangeStop) => r && typeof r.task === "string" && typeof r.recordset === "string" && typeof r.host === "string" && Number.isInteger(r.n);
  return all.every(ok) ? (all as RangeStop[]) : "broken";
}

export function storeStops(root: string, stops: RangeStop[]): void {
  if (stops.length) writeJson(stopsFile(root), stops);
  else fs.rmSync(stopsFile(root), { force: true });
}

/** A range stopped now: the one record of the task at that host (an earlier one replaced). */
export function noteStop(root: string, stop: RangeStop): void {
  const all = loadStops(root);
  // a broken file is left as it is: it holds every range back already, and the person decides what becomes of it
  if (all === "broken") return;
  storeStops(root, [...all.filter((r) => r.task !== stop.task || r.host !== stop.host), stop]);
}

/** The mark of strom's save script for image n of a task (a short call, or the script the hook gave for it): its first line. */
const SAVE_MARK = /\/\*\s*strom-save\s+(T\d{1,9})\s+(\d{1,6})\s*\*\//u;

/** The script the tree's hook gives a short call (saveCall) for, marked with it: its answer is known as that image's after. */
export function markedSaveScript(call: { task: string; n: number }, script: string): string {
  // on the script's own first line: a tool that runs it as `return <script>` must not end at a line break (ASI)
  return `/* strom-save ${call.task} ${call.n} */ ${script}`;
}

/** An answer of a script as said to the agent again: one line, short, no address in it (a browser tool holds those back). */
export function answerSaid(answer: string): string {
  const line = answer.replace(/https?:\/\/\S+/gu, "…").replace(/\s+/gu, " ").trim();
  return line.length > 200 ? `${line.slice(0, 199)}…` : line;
}

/**
 * The answer of a strom save script in the agent's tab, after the browser's JavaScript tool ran (the tree's hook,
 * 1130): kept on the record of its image — the image its mark names (a short call), else the one its answer names
 * ("strom-result n:…"), else the one whose page the tab was last let go to. A script of the agent's own, or no record
 * of it: nothing kept. Returns the record kept.
 */
export function noteSaveAnswer(root: string, o: { script: string | undefined; answer: string; tabUrl?: string; at: number; same?: (a: string, b: string) => boolean }): SaveRecord | undefined {
  const script = o.script ?? "";
  const mark = SAVE_MARK.exec(script);
  const result = /strom-result\s+(\d{1,6}):(\w+)(?::(\d+))?/u.exec(o.answer);
  // strom's script: its mark, or its own words (its plan, its answer)
  if (!mark && !/strom-result/u.test(script)) return undefined;
  const task = mark?.[1] ?? /"task":"(T\d{1,9})"/u.exec(script)?.[1];
  const saves = loadSaves(root);
  const open = saves.filter((r) => r.taken === undefined && (!task || r.task === task));
  const latest = (rs: SaveRecord[]) => rs.sort((x, y) => y.at - x.at)[0];
  const rec = mark
    ? open.find((r) => r.n === Number(mark[2]))
    : result
      ? latest(open.filter((r) => r.n === Number(result[1])))
      : o.tabUrl && o.same
        ? latest(open.filter((r) => o.same!(r.url, o.tabUrl!)))
        : undefined;
  if (!rec) return undefined;
  const saved = !!result && Number(result[1]) === rec.n && result[2] === "200";
  const kept: SaveRecord = { ...rec, answer: { at: o.at, saved, ...(saved ? {} : { said: answerSaid(o.answer) || "(no answer)" }) } };
  storeSaves(root, saves.map((r) => (r === rec ? kept : r)));
  return kept;
}

/** The script for image n of a task was given now: the one record of it (an earlier one of the same image replaced). */
export function noteSave(root: string, rec: SaveRecord): void {
  storeSaves(root, [...loadSaves(root).filter((r) => r.task !== rec.task || r.n !== rec.n), { ...rec, answers: true }]);
}

/** A record given by an older strom (no `answers` mark) and with no answer kept: what its script did is not known. */
export function givenBeforeAnswers(r: SaveRecord): boolean {
  return r.answers !== true && r.answer === undefined;
}

/**
 * A save whose script saved nothing — the agent's to save once more, never the person's: its script answered so (the
 * tree's hook), or an older strom said it held back by the browser with no answer to go by (1130: a script whose answer
 * the browser tool held back was said held, the person asked to allow downloads that would never come). Decided as the
 * record is read, the file left as it is.
 */
export function savedNothing(r: SaveRecord, saves?: readonly SaveRecord[]): boolean {
  return (r.answer !== undefined && !r.answer.saved) || (r.held === true && givenBeforeAnswers(r)) || (!!saves && neverRan(r, saves));
}

/**
 * One of several images given one script (paged) with no answer of its own, while another given with it answered: the
 * tree's hook keeps the answers there, so its script never ran — the agent went past it, its call was refused, the
 * session ended (1130: a run stopped by hand, image 401 of 400–408 said held back by the browser because 402 came,
 * the person asked to allow downloads that never were held). The agent's to save, never the person's to allow.
 */
export function neverRan(r: SaveRecord, saves: readonly SaveRecord[]): boolean {
  return !!r.paged && r.answers === true && r.answer === undefined && saves.some((o) => o !== r && o.paged && o.task === r.task && o.recordset === r.recordset && o.at === r.at && o.answer !== undefined);
}

/** A save held back by the browser, the person's to allow its site's downloads: said so, and not one that saved nothing (savedNothing). */
export function heldBack(r: SaveRecord, saves?: readonly SaveRecord[]): boolean {
  return r.held === true && !savedNothing(r, saves);
}

/**
 * A short mark of the research in the names of the files strom has the browser save: the downloads folder is every
 * research's of this computer, and two of them may each have a task T0007 waiting for image 40. The first 8 hex digits
 * of its id (strom.json, a random UUID), else 8 of the id's hash. Stable: the id never changes.
 */
export function researchMark(treeId: string): string {
  const m = /^[0-9a-f]{8}/u.exec(treeId.trim().toLowerCase());
  return m ? m[0] : crypto.createHash("sha256").update(treeId.normalize("NFC")).digest("hex").slice(0, 8);
}

/**
 * The name an image saved from the tab for a waiting task is saved under: strom-3f2a9c1b-T0007-0040, the research's
 * mark first (taken by strom media add --inbox --waiting). Before the mark: strom-T0007-0040 — a file of that name is
 * taken only where a record of this research gives it (SaveRecord.file).
 */
export function waitFileBase(treeId: string, task: string, n: number): string {
  return `strom-${researchMark(treeId)}-${safe(task)}-${String(n).padStart(4, "0")}`;
}

/**
 * The script that saves the one image the tab shows (top-level await), for a task waiting for it: a viewer's page as
 * it shows it, else the largest image of the page as the browser has it. Only on the page strom was told of — its
 * site, path, parameters and anchor, so a viewer paged to another image is refused, nothing saved (`other`: that
 * said for the person, in the research language). It returns "strom-result 40:200:412918", or why not.
 */
export function saveScript(o: { url: string; file: string; n: number; until: number; other?: string; task?: string }, c: CaptureOptions = {}): string {
  const u = new URL(o.url);
  const data = { origin: u.origin, path: u.pathname, search: u.search, hash: u.hash, url: o.url, until: o.until, n: o.n, file: o.file, ...(o.other ? { other: o.other } : {}), ...(o.task ? { task: o.task } : {}) };
  return compactJs(oneSaveScript(`const plan = ${JSON.stringify(data)};`, c));
}

/**
 * The most images one call of strom media save --image 40,41,… gives one script for (1124): each still on a page of its
 * own, opened by the agent one at a time. Few enough that a helper's context stays small (agents/imagesaver.ts).
 */
export const SAVE_PAGES_MAX = 10;

/** One page of several a script saves (savePagesScript): image n, its page's address, the name it is saved under. */
export interface SavePage {
  n: number;
  url: string;
  file: string;
}

/**
 * One script for several images, each on a page of its own (strom media save --image 40,41,… — 1124): run in the tab
 * after each navigate to one of the pages, it knows by the tab's address which image the page is of and saves that one,
 * as saveScript does — the same text every time, so it is given once. A page not one of them: nothing saved. The
 * script asks nothing of the archive: each page is opened by the agent's navigate (the tree's hook paces it, one page at
 * a time), never paged through or fetched by the script — no range.
 */
export function savePagesScript(o: { pages: SavePage[]; until: number; task?: string }, c: CaptureOptions = {}): string {
  if (o.pages.length === 1) return saveScript({ ...o.pages[0]!, until: o.until, ...(o.task ? { task: o.task } : {}) }, c);
  const pages = o.pages.map((p) => {
    const u = new URL(p.url);
    return { n: p.n, file: p.file, url: p.url, origin: u.origin, path: u.pathname, search: u.search, hash: u.hash };
  });
  const all = { until: o.until, ...(o.task ? { task: o.task } : {}), pages };
  const numbers = o.pages.map((p) => p.n).join(", ");
  const head = `const all = ${JSON.stringify(all)};
  const keys = (q) => [...new URLSearchParams(q)].map((kv) => kv.join("=")).sort().join("&");
  const bare = (h) => (h === "#" ? "" : h);
  const at = all.pages.find((p) => location.origin === p.origin && location.pathname === p.path && keys(location.search || "") === keys(p.search) && bare(location.hash || "") === bare(p.hash));
  if (!at) return "strom: this tab shows another page than any of images ${numbers} given to save (the viewer was paged, or the archive showed another image) — nothing saved. Navigate to the page of the image due once more, exactly as strom media save gave it, then this same script again; so again: stop and tell the user which image";
  const plan = { until: all.until, n: at.n, file: at.file, url: at.url, origin: at.origin, path: at.path, search: at.search, hash: at.hash, task: all.task };`;
  return compactJs(oneSaveScript(head, c));
}

/**
 * The short call of one image's save (strom media save, Claude Code — 1129): what the agent gives the browser's
 * JavaScript tool for image n of a task on its page, in place of the whole script (some 12,000 characters of capture
 * code the agent would write out again for every image: ~50 s and ~5,000 tokens of its output each). The tree's hook
 * before the tool (core/chromehook.ts) sees it and gives the tool, in its place, the script for that image as strom
 * media save keeps it (saveScript: its page, its file, the check of the tab's address). Nothing of it reaches the archive's
 * page but that script: no storage, no eval, nothing outside the archive — any archive's CSP is the same to it. Run
 * without the hook (an older agent, no hook of the tree), it is a comment and a string: it answers what to do instead.
 */
export function saveCall(task: string, n: number): string {
  return `/* strom-save ${task} ${n} */ "strom: nothing ran — the tree's hook gives this call its script; without it, the same strom media save with --full prints the whole script (a range in a row goes in batches then: each batch's script from strom media save ${task} --next-batch)"`;
}

/** The task and image of a short call (saveCall) — the call as strom gave it, nothing more in it; else undefined. */
export function parseSaveCall(text: string): { task: string; n: number } | undefined {
  const m = /^\s*\/\*\s*strom-save\s+(T\d{1,9})\s+(\d{1,6})\s*\*\/\s*(?:"[^"\\]*"\s*;?\s*)?$/u.exec(text);
  if (!m) return undefined;
  const n = Number(m[2]);
  return Number.isInteger(n) && n >= 1 ? { task: m[1]!, n } : undefined;
}

/**
 * The script a short call of image n of a task stands for (saveCall): saveScript for its one page, as strom media save
 * recorded it (browser-saves.json) — the same page, file and end; none recorded (never given, or forgotten): undefined.
 */
export function savedCallScript(root: string, call: { task: string; n: number }, o: { /** said for the person ({n}, {url} filled in) */ other?: string } = {}, c: CaptureOptions = {}): string | undefined {
  const rec = loadSaves(root).find((r) => r.task === call.task && r.n === call.n);
  if (!rec || typeof rec.url !== "string" || !URL.canParse(rec.url) || typeof rec.file !== "string") return undefined;
  const until = typeof rec.until === "number" ? rec.until : rec.at + PLAN_TTL_MS;
  // one image given alone says the person's words of another image shown (as strom media save gave its script)
  const other = !rec.paged && o.other ? { other: o.other.split("{n}").join(String(rec.n)).split("{url}").join(rec.url) } : {};
  return saveScript({ url: rec.url, file: rec.file, n: rec.n, until, task: rec.task, ...other }, c);
}

/**
 * A script of strom's as the agent's browser tool takes it, shorter: its whole-line comments and its indentation left
 * out (each call of the tool carries the script, and the agent's context keeps it — 1124). Safe for strom's scripts:
 * none has a string over more lines (no template literal), so no line starts inside one.
 */
export function compactJs(js: string): string {
  return js
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("//"))
    .join("\n");
}

/** saveScript's body after `head`, which defines `plan` (its one image). */
function oneSaveScript(head: string, c: CaptureOptions): string {
  const slow = c.tileWaitMs !== undefined;
  return `await (async () => {
  ${head}${slow ? RESUME_HEAD : ""}
  if (location.origin !== plan.origin || location.pathname !== plan.path) return "strom: this tab is not on the page of image " + plan.n + " — that page was allowed, no other; navigate to it as strom media save gave it, then the same call again";
  // the page of image n, as the viewer keeps it in the address: the same parameters and anchor, or another image shown
  const params = (q) => [...new URLSearchParams(q)].map((kv) => kv.join("=")).sort().join("&");
  const anchor = (h) => (h === "#" ? "" : h);
  if (params(location.search || "") !== params(plan.search) || anchor(location.hash || "") !== anchor(plan.hash))
    return "strom: this tab shows another image than " + plan.n + " (the viewer was paged, or the archive showed another image) — nothing saved. Navigate to the page of image " + plan.n + " once more, exactly as strom media save gave it, then the same call again; so again: tell the user" + (plan.other ? ": " + plan.other : "");
  if (Date.now() > plan.until) return "strom: this script is over — run strom media save again";${slow ? RESUME_TAKE : ""}
  ${captureJs(c)}${slow ? RESUME_RUN : ""}
  const v = findViewer();
  if (v) {
    const got = await capture(v, -1, undefined, ${VIEWER_WHOLE_PX});
    if (!got.blob) return "strom-result " + plan.n + ":failed — " + got.why;
    save(got.blob, plan.file + ".jpg");
    return "strom-result " + plan.n + ":200:" + got.blob.size;
  }
  // the largest image of the page, as the browser has it (an image opened on its own is one too)
  let best;
  for (const img of document.images) if (img.complete && img.naturalWidth && (!best || img.naturalWidth * img.naturalHeight > best.naturalWidth * best.naturalHeight)) best = img;
  if (!best || Math.max(best.naturalWidth, best.naturalHeight) < 400) {
    // an OpenSeadragon viewer is there, held where strom does not look: what the person does instead, said to the agent
    if (osdBoxes().length)
      return "strom: an OpenSeadragon viewer is on this page, but strom cannot reach it (not on the page's window, not held where strom looks) — nothing saved. " + (plan.task ? plan.task + " waits for image " + plan.n + " already" : "The task waits for image " + plan.n + " already") + ": tell the user, in one sentence in the research language, which image of which book is needed and its link (" + (plan.task ? "strom task show " + plan.task + " gives it" : "as strom media save gave it") + "); the person saves it in their own browser — the viewer's own download button if it has one, else a screenshot of the image — into the task's folder of the inbox (" + (plan.task ? "strom task show " + plan.task : "strom task show") + " names it). Never fetch the image's file yourself, never another image of the book; go on with other work — strom media add --inbox --waiting takes it once it is there";
    return "strom: no image of a page shown here (a viewer strom does not know, or it is still loading) — the person saves it by hand";
  }
  let blob;
  try {
    const c = document.createElement("canvas");
    c.width = best.naturalWidth;
    c.height = best.naturalHeight;
    c.getContext("2d").drawImage(best, 0, 0);
    blob = await jpeg(c);
  } catch (e) {}
  if (!blob) {
    // another site's image: as the browser keeps it, as "save image as" would
    try {
      const res = await fetch(best.currentSrc || best.src, { cache: "force-cache", credentials: "include" });
      if (!res.ok) return "strom-result " + plan.n + ":" + res.status;
      blob = await res.blob();
    } catch (e) {
      return "strom-result " + plan.n + ":failed — the browser does not let this page save the image";
    }
  }
  const ext = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif", "image/tiff": ".tif" }[(blob.type || "").split(";")[0].trim()] || ".jpg";
  save(blob, plan.file + ext);
  return "strom-result " + plan.n + ":200:" + blob.size;${slow ? RESUME_TAIL : ""}
})()`;
}

/** One image of a range the agent's browser saves from a viewer (strom media save --images): its file, its slot. */
export interface RangeItem {
  n: number;
  /** The name it is saved under, without the extension (waitFileBase). */
  file: string;
  /** Not before this time (ms): the slot the limiter reserved. */
  at: number;
}

/** What a range's script said of one image: saved (status 200 and its bytes), what stopped it, or failed. */
export interface RangeResult {
  n: number;
  status?: number;
  bytes?: number;
  /** The archive's check whether a person is there, or a login, shown instead of the image. */
  stop?: "check" | "login";
  failed?: boolean;
}

/** The line a range's script returned: "strom-result 3:200:412918 4:200:398112 5:429 — image 5: …" (5:check, 5:login, 5:failed). */
export function parseRangeResult(s: string): RangeResult[] {
  const out: RangeResult[] = [];
  const head = s.replace(/^\s*["']?\s*strom-result\s*/iu, "").split(/\s—\s/u)[0] ?? "";
  for (const tok of head.split(/[\s,"']+/u)) {
    const m = /^(\d+):(\d{3}|check|login|failed)(?::(\d+))?$/u.exec(tok);
    if (!m) continue;
    const n = Number(m[1]);
    if (m[2] === "check" || m[2] === "login") out.push({ n, stop: m[2] });
    else if (m[2] === "failed") out.push({ n, failed: true });
    else out.push({ n, status: Number(m[2]), ...(m[3] ? { bytes: Number(m[3]) } : {}) });
  }
  return out;
}

/**
 * The script that saves a range of a book's images from the archive's own viewer in the tab (strom media save
 * --images; spec 132; top-level await): the tab on the book's page, each image its page n−1 of the viewer, shown and
 * saved at its slot, one after the other — never a reload, never a request of its own. It runs in the tab's keeping
 * (window.__stromRange): a call of the browser's JavaScript tool ends in time with "strom-wait …" while it works, and
 * `await window.__stromResume()` in the same tab goes on with it (the whole script again does too). It stops at the
 * first image that does not come: what stopped it (an answer of the archive the browser saw, its check whether a person
 * is there, a login) after the images saved — "strom-result 3:200:412918 4:429 — image 4: …". A viewer of one image a
 * page saves nothing: "one image per page here".
 */
export function rangeScript(o: { url: string; task: string; until: number; gap: number; items: RangeItem[] }, c: CaptureOptions = {}): string {
  const u = new URL(o.url);
  const data = { origin: u.origin, path: u.pathname, url: o.url, task: o.task, until: o.until, gap: o.gap, items: o.items.map((i) => ({ n: i.n, file: i.file, at: i.at })) };
  return `await (async () => {
  const plan = ${JSON.stringify(data)};
  if (location.origin !== plan.origin || location.pathname !== plan.path) return "strom: this tab is not on the book's page — open it as strom media save gave it (once; the script pages through its viewer itself, never reload it)";
  const key = JSON.stringify(plan);
  // the run kept in the tab: a call answers within ${WAIT_CALL_MS / 1000} s, the next goes on where it is
  const answer = async (live) => {
    const t0 = Date.now();
    while (!live.done && Date.now() - t0 < ${WAIT_CALL_MS}) await new Promise((r) => setTimeout(r, 200));
    if (!live.done) return "strom-wait — " + live.out.length + " of " + plan.items.length + " images saved so far" + (live.out.length ? " (" + live.out.join(" ") + ")" : "") + ": run in this same tab: await window.__stromResume() — it goes on where it is and asks nothing anew; only its last answer, strom-result …, counts";
    if (window.__stromRange === live) delete window.__stromResume;
    if (live.error) throw live.error;
    return live.result;
  };
  const was = window.__stromRange;
  if (was && was.key === key) return answer(was);
  if (Date.now() > plan.until) return "strom: this script is over — run strom media save again";
  // another script of strom at work in this tab: it stops first, the viewer as it was
  for (const other of [was, window.__stromCapture]) {
    if (other && !other.done) {
      other.cancel = true;
      await other.promise;
    }
  }
  const live = (window.__stromRange = { key, cancel: false, done: false, slow: false, tiles: 0, out: [] });
  window.__stromResume = () => answer(live);
  ${captureJs(c)}
  // what the archive answered the browser since a time (its addresses' own answers, as the browser keeps them)
  const answered = (since) => {
    try {
      const bad = performance.getEntriesByType("resource").filter((e) => e.startTime >= since && e.responseStatus >= 400);
      const worst = bad.find((e) => [401, 403, 429, 503].includes(e.responseStatus)) || bad[0];
      return worst ? worst.responseStatus : undefined;
    } catch (e) {
      return undefined;
    }
  };
  // the page shows the archive's check whether a person is there, or asks for a login
  const shown = (sel) => {
    try {
      const el = document.querySelector(sel);
      return !!el && (!el.getBoundingClientRect || el.getBoundingClientRect().width > 0 || el.tagName === "ALTCHA-WIDGET");
    } catch (e) {
      return false;
    }
  };
  const person = () => (shown("altcha-widget, .g-recaptcha, .h-captcha, #anubis_challenge, iframe[src*='captcha'], iframe[src*='challenges.cloudflare.com']") ? "check" : shown("input[type=password]") ? "login" : undefined);
  live.promise = (async () => {
    const v = findViewer();
    if (!v) return "strom: no image viewer on this page yet — wait until it shows an image; a check whether a person is there or a login is the user's to pass, never yours";
    if (!Array.isArray(v.tileSources) || v.tileSources.length < 2)
      return "strom: one image per page here — the viewer of this page shows one image, nothing saved: one at a time, strom media save " + plan.task + " --image <n> --at <the page of that one image>";
    let last = 0;
    for (const it of plan.items) {
      const wait = Math.max(it.at, last + plan.gap) - Date.now();
      if (wait > 0) await sleep(wait);
      if (live.cancel) return "strom-result " + live.out.join(" ") + " — another script of strom took this tab over";
      last = Date.now();
      const since = typeof performance !== "undefined" && performance.now ? performance.now() : 0;
      const got = await capture(v, it.n - 1, undefined, ${VIEWER_WHOLE_PX});
      if (!got.blob) {
        const status = answered(since);
        const what = status || person() || (got.check ? "check" : "failed");
        live.out.push(it.n + ":" + what);
        return "strom-result " + live.out.join(" ") + " — image " + it.n + ": " + (status ? "the archive answered HTTP " + status + "; " : what === "check" ? "the archive's check whether a person is there; " : what === "login" ? "the archive asks for a login; " : "") + got.why;
      }
      save(got.blob, it.file + ".jpg");
      live.out.push(it.n + ":200:" + got.blob.size);
    }
    return "strom-result " + live.out.join(" ");
  })().then((r) => ((live.result = r), (live.done = true)), (e) => ((live.error = e), (live.done = true)));
  return answer(live);
})()`;
}
