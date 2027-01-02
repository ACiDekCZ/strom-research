// Connectors: plugins that know one archive portal — how to find its books,
// list their images and fetch them. strom does not ship any; the user copies
// one into the plugins folder (<shared>/plugins/connectors/<name>/ — the
// folder's name is the connector's name) or builds one there with their agent
// (strom connector new). The core keeps them honest: a connector is a program
// speaking JSON lines on stdin/stdout, every request it makes goes through
// strom's polite limiter (core/net.ts) to the hosts it names, strom writes the
// files and checks the images. The user may ask to be asked first (setting
// connectors.consent on): then nothing runs without their consent — for the
// program, and for automated access to each host. Code that goes round strom's
// limiter needs their yes either way.
//
// The contract — interface 1, meant never to change — is
// assets/plugins/connectors/README.md, which strom also puts next to the
// plugins. This file implements it.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import readline from "node:readline";
import { spawn, spawnSync } from "node:child_process";
import { StromError, UsageError } from "./errors.ts";
import { which } from "./which.ts";
import { configDir, type Env } from "./paths.ts";
import { loadUserConfig, Settings, type RouteChoice } from "./config.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import { readAsset } from "./assets.ts";
import { foldText } from "./text.ts";
import { CookieJar, hostAllowed, hostState, NetError, paceOf, paceText, politeRequest, REFUSED_FOREVER, releaseForeground, type CutWhy, type NetVerdict, type Pace, type RefusedKind, type ServicePace, type WaitWhy } from "./net.ts";
import { loginOf, redactor } from "./logins.ts";
import type { Media, RecordSet, Region, Repository, Source, Task } from "./model.ts";
import { HYPOTHESIS_LINKS_ORIGIN } from "./hypolinks.ts";
import type { Tree } from "./tree.ts";
import { decodeImage, encodeImage, imageSize, imageSizeOfFile } from "../image/index.ts";
import { blank, paste, toRgb, type RawImage } from "../image/image.ts";
import { botCheck, VIEWERS, type PageAnswer, type PageRequest, type Viewer } from "./browser.ts";
import { allows, archiveLevel, browserPermitted, knownTerms, loadArchives, termsOpen, shutOf, wayOf } from "./terms.ts";
import { pageHosts } from "./knownterms.ts";
import { goesThroughSources, houseSourceHosts } from "./housesites.ts";
import { archiveEntries, coversWork, signedOf } from "./signed.ts";
import { browserNext, browserNextHosts } from "./browsernext.ts";
import { bookBrowserArchive, signedImages, treeBrowserArchives } from "./browserhelp.ts";
import { writeInto } from "./inside.ts";

/** The newest version of the contract. */
export const INTERFACE = 1;
/**
 * Every version of the contract this strom runs — each one it ever had: a connector someone built stays
 * working. Within a version the contract only grows (optional fields, capabilities, routes); what a newer
 * strom added, an older one leaves out and runs the rest (ConnectorManifest.newer).
 */
export const INTERFACES: readonly number[] = [1];
export const MANIFEST = "connector.json";
export const CAPABILITIES = ["find", "list", "fetch", "part", "locate"] as const;
export type Capability = (typeof CAPABILITIES)[number];
/** How its images come: through strom's limiter (direct), or through the user's own browser. */
export const ROUTES = ["direct", "browser"] as const;
export type Route = (typeof ROUTES)[number];
/** A connector's name: its folder's name — lowercase letters, digits and dashes. */
export const NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

/** What a connector says the portal's terms allow (core/terms.ts: the levels, the strictest source wins). */
export const AUTOMATIONS = ["allowed", "restricted", "manual", "forbidden", "unknown"] as const;
export type Automation = (typeof AUTOMATIONS)[number];

/** The terms allow no automated images at all: manual or forbidden. */
export function byHandOnly(c: Pick<Connector, "manifest">): boolean {
  return c.manifest.policy.automation === "manual" || c.manifest.policy.automation === "forbidden";
}

/** The template's download as `strom connector new` writes it: its TODO with the made-up address right under it. */
const TEMPLATE_FETCH = /\/\/ TODO: the URL of image n of book req\.book[^\n]*\r?\n[ \t]*const url = `[^`\n]*\/\$\{encodeURIComponent\(req\.book\)\}\/\$\{n\}`;/u;

/**
 * A connector started and never written: its download is still the template's (strom connector new), so nothing can be
 * downloaded with it, whatever its connector.json says it can. Only the template's own words tell it — a connector
 * written another way, in another language or one that cannot be read is never said to be unfinished.
 */
export function unwritten(c: Pick<Connector, "dir" | "manifest">): boolean {
  if (!c.manifest.run.includes("connector.ts")) return false;
  try {
    return TEMPLATE_FETCH.test(fs.readFileSync(path.join(c.dir, "connector.ts"), "utf8"));
  } catch {
    return false;
  }
}

/** Hosts of this computer: a test's archive (STROM_TEST_HOSTS=1), never an archive's. */
const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

/** A host written as an address (an IP literal) rather than a name — the terms of a site go by its name. */
export function ipLiteral(h: string): boolean {
  const x = h.replace(/^\*\./, "").toLowerCase();
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(x) || x.includes(":") || /^\[.*\]$/.test(x);
}

export interface ConnectorManifest {
  interface: number;
  title: string;
  version?: string;
  /** The program: ["node", "connector.ts"], ["python3", "main.py"] — run in the connector's folder. */
  run: string[];
  /** The only hosts it may contact ("example.org" includes its subdomains). */
  hosts: string[];
  can: Capability[];
  /** The ways its images may come, the usual one first (default: direct). ["browser"]: only through the browser. */
  routes?: Route[];
  /**
   * Through the browser: the page a tab opens first (where the user's login lives; default: a light page of
   * the image's site). pages: the portal answers a real browser only (a bot check) — every request goes
   * through the user's browser, planned by strom. viewer: the images are saved from the portal's own viewer in the
   * tab (its page n: image n; `locate` gives the book's page as `url`), what the browser drew of them — never fetched
   * again (a portal whose tiles are meant for its viewer alone).
   */
  browser?: { open?: string; pages?: boolean; viewer?: Viewer };
  /** What the portal allows — found out before the connector was written. */
  policy: {
    /**
     * allowed · restricted (the terms restrict automation: images only with the person's permission, slowly or
     * through their browser) · manual (images by hand only; the catalogue may still be read) · forbidden (no
     * automated request at all) · unknown (core/terms.ts)
     */
    automation: Automation;
    terms?: string;
    termsSummary?: string;
    robots?: string;
    officialExport?: string;
    pace?: ServicePace;
  };
  /** An account on the portal the user may have: what it gives, where to get one, what they type in. */
  login?: {
    about: string;
    url?: string;
    /** Each field and what the user is asked: {"user": "User name or e-mail", "password": "Password"}. */
    fields: Record<string, string>;
    /** It cannot work without one. */
    required?: boolean;
  };
  /** Not in the file: what it declares that this strom does not know (from a newer contract) — left out. */
  newer?: string[];
  /** Not in the file: what it can that its terms ("manual", "forbidden") do not let tools do — left out. */
  withheld?: Capability[];
}

export interface Connector {
  /** The folder's name. */
  name: string;
  dir: string;
  manifest: ConnectorManifest;
}

/** A folder in the plugins folder that is not a working connector, and why. */
export interface BrokenConnector {
  name: string;
  dir: string;
  problem: string;
  /** What to do about it, when it is not a fix in the connector (a newer contract: update strom). */
  hint?: string;
}

// ── the plugins folder ───────────────────────────────────────────────────────

export function pluginsDir(shared: string): string {
  return path.join(shared, "plugins");
}

export function connectorsDir(shared: string): string {
  return path.join(pluginsDir(shared), "connectors");
}

/** The plugins folder, with strom's own files: what goes where, the interface, the .gitignore. */
export function ensurePluginsDir(shared: string): string {
  const dir = connectorsDir(shared);
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch (err) {
    if (!readOnly(err)) throw err;
    return dir; // a folder strom may not write here (an agent's sandbox): reading still works
  }
  const own: [string, string | undefined][] = [
    [path.join(pluginsDir(shared), ".gitignore"), readAsset("plugins", "gitignore")],
    [path.join(pluginsDir(shared), "README.md"), readAsset("plugins", "README.md")],
    [path.join(dir, "README.md"), readAsset("plugins", "connectors", "README.md")],
    // the newest SDK, for a connector written with an older one to copy over its own
    [path.join(dir, "sdk.ts"), readAsset("plugins", "connectors", "sdk.ts")],
  ];
  for (const [file, text] of own) {
    if (text === undefined) continue;
    let old: string | undefined;
    try {
      old = fs.readFileSync(file, "utf8");
    } catch {
      old = undefined;
    }
    if (old === text) continue;
    try {
      writeInto(file, text);
    } catch (err) {
      // strom's own copies are refreshed when it may write here; a read-only sandbox keeps the old ones
      if (!readOnly(err)) throw err;
    }
  }
  return dir;
}

/** A write refused by the system (permissions, a read-only sandbox or disk). */
function readOnly(err: unknown): boolean {
  return ["EACCES", "EPERM", "EROFS"].includes((err as NodeJS.ErrnoException)?.code ?? "");
}

/** A name for a folder that has none usable: "Archiv Čížkov" → "archiv-cizkov". */
export function suggestName(folder: string): string | undefined {
  const s = foldText(folder)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s && NAME_RE.test(s) ? s : undefined;
}

// ── reading and checking ─────────────────────────────────────────────────────

export function readManifest(dir: string, env: Env = process.env): ConnectorManifest {
  const file = path.join(dir, MANIFEST);
  if (!fs.existsSync(file)) throw new UsageError(`no ${MANIFEST} in ${dir}`, { hint: "a connector is a folder with connector.json — strom connector new <name> --url <portal> makes one" });
  let m: ConnectorManifest;
  try {
    m = JSON.parse(fs.readFileSync(file, "utf8")) as ConnectorManifest;
  } catch (err) {
    throw new UsageError(`${MANIFEST} is not valid JSON: ${(err as Error).message}`);
  }
  const problems: string[] = [];
  if (typeof m.interface === "number" && m.interface > Math.max(...INTERFACES))
    throw new UsageError(`${MANIFEST}: written for version ${m.interface} of the contract — this strom runs ${INTERFACES.join(", ")}`, { hint: "a newer strom runs it: strom update" });
  if (!INTERFACES.includes(m.interface)) problems.push(`interface: ${INTERFACE} — the version of the contract it is written for`);
  // Capabilities and routes of a newer contract: left out, the rest runs (an older strom, a connector built for a newer one).
  const newer: string[] = [];
  const known = <T extends string>(list: unknown, all: readonly T[], what: string): T[] | unknown => {
    if (!Array.isArray(list) || list.some((x) => typeof x !== "string")) return list;
    const unknown = list.filter((x) => !all.includes(x as T) && /^[a-z][a-z-]*$/.test(x));
    newer.push(...unknown.map((x) => `${what} ${x}`));
    return list.filter((x) => !unknown.includes(x));
  };
  m.can = known(m.can, CAPABILITIES, "can") as Capability[];
  if (m.routes !== undefined) m.routes = known(m.routes, ROUTES, "route") as Route[];
  if (newer.length) m.newer = newer;
  if (!m.title || typeof m.title !== "string") problems.push("title: the archive or portal");
  if (!Array.isArray(m.run) || !m.run.length || m.run.some((x) => typeof x !== "string")) problems.push('run: the program, e.g. ["node", "connector.ts"]');
  if (!Array.isArray(m.hosts) || !m.hosts.length || m.hosts.some((h) => typeof h !== "string" || !/^(\*\.)?[a-z0-9.-]+$/i.test(h))) problems.push('hosts: the host names it contacts, e.g. ["digi.example.org"]');
  // an archive's terms go by its name: an address in place of it would go round them (a test's own server aside)
  else if (m.hosts.some((h) => (ipLiteral(h) || bareHost(h) === "localhost") && !(env.STROM_TEST_HOSTS === "1" && LOOPBACK.has(bareHost(h)))))
    problems.push('hosts: the archive\'s host names, not addresses (an IP address or localhost), e.g. ["digi.example.org"]');
  if (!Array.isArray(m.can) || !m.can.length || m.can.some((c) => !CAPABILITIES.includes(c))) problems.push(`can: some of ${CAPABILITIES.join(", ")}`);
  if (!m.policy || !AUTOMATIONS.includes(m.policy.automation)) problems.push("policy.automation: allowed, restricted, manual, forbidden or unknown — what the portal's terms say");
  // a connector of an archive whose terms allow no automated images fetches none: its fetch, part and locate are left
  // out (said by connector show and test) — one written so before keeps finding books as it did
  else if ((m.policy.automation === "manual" || m.policy.automation === "forbidden") && Array.isArray(m.can) && m.can.some((x) => x === "fetch" || x === "part" || x === "locate")) {
    m.withheld = m.can.filter((x) => x === "fetch" || x === "part" || x === "locate");
    m.can = m.can.filter((x) => !m.withheld!.includes(x));
    if (!m.can.length) problems.push(`can: an archive whose terms are "${m.policy.automation}" gives no images to tools — no fetch, part or locate; ${m.policy.automation === "manual" ? '"can": ["find", "list"]' : "the user saves what the research needs by hand"}`);
  }
  if (m.routes !== undefined) {
    if (!Array.isArray(m.routes) || !m.routes.length || m.routes.some((r) => !ROUTES.includes(r)) || new Set(m.routes).size !== m.routes.length)
      problems.push(`routes: some of ${ROUTES.join(", ")}, the usual one first`);
    else if (m.routes.includes("browser") && Array.isArray(m.can) && !m.can.includes("locate") && !m.withheld?.includes("locate"))
      problems.push('routes "browser": the connector says where the images are — add "locate" to can (see the contract)');
  }
  if (m.browser !== undefined) {
    const open = m.browser && typeof m.browser === "object" ? m.browser.open : undefined;
    const u = typeof open === "string" && URL.canParse(open) ? new URL(open) : undefined;
    if (!m.browser || typeof m.browser !== "object" || (open !== undefined && (!u || !/^https?:$/.test(u.protocol) || !Array.isArray(m.hosts) || !hostAllowed(u.hostname, m.hosts))))
      problems.push("browser.open: a page on one of its hosts, e.g. the portal's start page");
    if (m.browser && typeof m.browser === "object" && m.browser.pages !== undefined) {
      if (typeof m.browser.pages !== "boolean") problems.push("browser.pages: true or false");
      else if (m.browser.pages && JSON.stringify(m.routes) !== JSON.stringify(["browser"]))
        problems.push('browser.pages: every request goes through the browser — routes must be ["browser"] alone');
      else if (m.browser.pages && m.login !== undefined) problems.push("browser.pages: the user logs in in their own browser — no login in connector.json");
    }
    if (m.browser && typeof m.browser === "object" && m.browser.viewer !== undefined) {
      if (!VIEWERS.includes(m.browser.viewer)) problems.push(`browser.viewer: one of ${VIEWERS.join(", ")}`);
      else if (!Array.isArray(m.routes) || !m.routes.includes("browser")) problems.push('browser.viewer: the images come from the viewer in the browser — routes must include "browser"');
    }
  }
  if (m.login !== undefined) {
    const l = m.login;
    const fields = l && typeof l.fields === "object" && !Array.isArray(l.fields) ? Object.entries(l.fields) : [];
    if (!l || typeof l.about !== "string" || !l.about.trim()) problems.push("login.about: what an account of the portal gives");
    if (!fields.length || fields.length > 5 || fields.some(([k, v]) => !/^[a-z][a-z0-9_]*$/.test(k) || typeof v !== "string" || !v.trim()))
      problems.push('login.fields: what the user types in, e.g. {"user": "User name", "password": "Password"}');
    if (l && l.url !== undefined && typeof l.url !== "string") problems.push("login.url: where to get an account");
    if (l && l.required !== undefined && typeof l.required !== "boolean") problems.push("login.required: true or false");
  }
  if (problems.length) throw new UsageError(`${MANIFEST}: ${problems.join("; ")}`);
  return m;
}

/**
 * Every folder in the plugins folder: the connectors that work, and those that do not (and why). Reading writes nothing:
 * strom's own files there are brought to this version by the setup, a new or added connector and the first run of a new
 * version (src/cli/main.ts) — no folder yet: no connector.
 */
export function scanConnectors(shared: string | undefined, env: Env = process.env): { connectors: Connector[]; broken: BrokenConnector[] } {
  const connectors: Connector[] = [];
  const broken: BrokenConnector[] = [];
  if (!shared) return { connectors, broken };
  const base = connectorsDir(shared);
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(base, { withFileTypes: true });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    return { connectors, broken };
  }
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (!e.isDirectory() || e.name.startsWith(".") || e.name.startsWith("_")) continue;
    const dir = path.join(base, e.name);
    if (!NAME_RE.test(e.name)) {
      const s = suggestName(e.name);
      broken.push({ name: e.name, dir, problem: `the folder's name is the connector's name: lowercase letters a–z, digits and dashes — rename it${s ? ` (e.g. ${s})` : ""}` });
      continue;
    }
    try {
      connectors.push({ name: e.name, dir, manifest: readManifest(dir, env) });
    } catch (err) {
      broken.push({ name: e.name, dir, problem: (err as Error).message, ...(err instanceof UsageError && err.hint ? { hint: err.hint } : {}) });
    }
  }
  return { connectors, broken };
}

export function listConnectors(shared: string | undefined, env: Env = process.env): Connector[] {
  return scanConnectors(shared, env).connectors;
}

/** The ways a connector's images may come, the usual one first. */
export function routesOf(c: Connector): Route[] {
  return c.manifest.routes?.length ? c.manifest.routes : ["direct"];
}

/**
 * The route the user chose for a connector (strom connector use), or its usual one — never the browser by itself
 * where the archive's terms need the person's word for it and a direct way is there (core/terms.ts).
 */
export function routeOf(env: Env, c: Connector): { via: Route; chosen?: RouteChoice } {
  const chosen = loadUserConfig(env).connectorRoutes?.[c.name];
  const routes = routesOf(c);
  // strom's own way straight there met its robots.txt or its check (never where the person decided "slowly"): the browser
  if (routes.includes("browser") && shutOf(env, c)) return { via: "browser", ...(chosen?.via === "browser" ? { chosen } : {}) };
  if (chosen && routes.includes(chosen.via)) return { via: chosen.via, chosen };
  if (routes[0] === "browser" && routes.includes("direct") && !browserPermitted(env, c)) return { via: "direct" };
  return { via: routes[0]! };
}

/**
 * Connectors whose images come through the user's own browser on this computer — not one of an archive whose terms
 * allow no automation, nor of one that restricts it without the person's permission "through the browser".
 */
export function browserConnectors(env: Env, shared: string | undefined): Connector[] {
  // (strom's own way straight there shut — its robots.txt, its check: the browser saves the images from the archive's
  // pages though the connector itself knows no way through it)
  return listConnectors(shared).filter((c) => !byHandOnly(c) && (routeOf(env, c).via === "browser" || !!shutOf(env, c)) && browserPermitted(env, c));
}

/** A site as written anywhere: lower case, without "*." or "www.". */
function siteOf(host: string): string {
  return bareHost(host).replace(/^www\./, "");
}

/**
 * The browser connectors a tree works with — the agent gets browser tools for their hosts, and only there: images
 * fetched through one, or an archive, book or record of the tree on its site. The plugins folder is shared by every
 * tree; a tree whose research never goes to that archive gets no browser.
 */
export function treeBrowserConnectors(tree: Tree, shared: string | undefined): Connector[] {
  const all = browserConnectors(tree.env, shared);
  if (!all.length) return [];
  const fetchedBy = new Set(tree.list<Media>("media").flatMap((m) => (m.fetched ? [m.fetched.connector] : [])));
  const hosts = new Set(treeSites(tree));
  return all.filter((c) => fetchedBy.has(c.name) || c.manifest.hosts.some((h) => hosts.has(siteOf(h))));
}

/** The sites of the archives a tree's records name (repositories, record sets, sources with an address). */
function treeSites(tree: Tree): string[] {
  return [...new Set(treeHosts(tree).map(siteOf))];
}

/** The hosts those records name. */
function treeHosts(tree: Tree): string[] {
  const hosts = new Set<string>();
  for (const r of [...tree.list<Repository>("repository"), ...tree.list<RecordSet>("recordset"), ...tree.list<Source>("source")])
    if (r.url && !r.retracted)
      try {
        hosts.add(new URL(r.url).hostname.toLowerCase());
      } catch {
        // not an address
      }
  return [...hosts].filter(Boolean);
}

/**
 * Browser tools for the tree's agent (Claude in Chrome): whether its sessions get them, and for which sites.
 * `agent.browser` archives (default): only where a connector of the tree fetches through the browser, or an archive of
 * the tree only a person's browser goes to has the person's permission "through the browser" — for their sites;
 * always (the user's choice): every session, for the sites of the tree's archives and of the connectors — a
 * conversation asks about any other, a run nobody watches uses none other. A source of a house's task at a site only a
 * browser goes to: for that task (housesOnly: nothing else of the tree needs one).
 */
export function agentBrowser(tree: Tree, shared: string | undefined): { on: boolean; hosts: string[]; always: boolean; housesOnly?: true } {
  const via = treeBrowserConnectors(tree, shared);
  const always = new Settings(tree.env, {}).resolve("agent.browser", tree.config)?.value === "always";
  const hosts = new Set(via.flatMap((c) => c.manifest.hosts));
  // an archive of the tree only a person's browser goes to, which the person allowed "through the browser"
  const archives = treeBrowserArchives(tree, shared).filter((a) => a.permitted);
  for (const a of archives) for (const h of [a.host, ...pageHosts(a.host)]) hosts.add(h);
  // one by hand whose images the person let the browser save (core/signed.ts): every host of it, its viewer's too
  const signed = signedHosts(tree, shared);
  for (const h of signed) hosts.add(h);
  const net = shared ? path.join(shared, "net") : undefined;
  // an archive a session without the browser met, its task handed over to one with it (core/browsernext.ts)
  const next = browserNextHosts(tree.root).filter((h) => throughBrowser(tree, shared, h));
  for (const h of next) hosts.add(h);
  const houses = houseSourceHosts(tree);
  if (houses.length) {
    const known = knownTerms(tree.env);
    for (const h of houses) for (const k of [h, ...pageHosts(h), ...archiveEntries(known, h).map((e) => e.host)]) hosts.add(k);
  }
  if (always) {
    // never the sites whose terms allow no automation, nor those that restrict it without the person's "through the browser",
    // nor one that refused strom's client (core/terms.ts reads the limiter's state)
    for (const c of shared ? scanConnectors(shared).connectors : []) if (!byHandOnly(c) && browserPermitted(tree.env, c, net)) for (const h of c.manifest.hosts) hosts.add(h);
    for (const h of treeSites(tree)) if (allows(archiveLevel(tree.env, { url: h, tree, readOnly: true, ...(net ? { net } : {}) }), "images", "browser").ok) hosts.add(h);
  }
  // a host left alone now (it refused, it asked for a pause): not through the browser either until then
  const now = Date.now();
  const paused = (h: string) => {
    if (!net) return false;
    try {
      const s = hostState(net, h.replace(/^\*\./, "").toLowerCase());
      return (!!s.blockedUntil && s.blockedUntil > now) || (!!s.waitUntil && s.waitUntil > now);
    } catch {
      return false;
    }
  };
  const on = always || via.length > 0 || archives.length > 0 || signed.length > 0 || next.length > 0;
  return { on: on || houses.length > 0, hosts: [...hosts].filter((h) => !paused(h)), always, ...(!on && houses.length ? { housesOnly: true as const } : {}) };
}

/** The hosts of the tree's archives whose images the person's consent opens to the agent's browser now — each archive whole. */
function signedHosts(tree: Tree, shared: string | undefined): string[] {
  const out = new Set<string>();
  const net = shared ? path.join(shared, "net") : undefined;
  let known: ReturnType<typeof knownTerms> | undefined;
  for (const host of treeHosts(tree)) {
    if (out.has(host)) continue;
    try {
      const a = archiveLevel(tree.env, { url: `https://${host}/`, tree, readOnly: true, ...(net ? { net } : {}) });
      if (!signedImages(a)) continue;
      out.add(a.host);
      for (const k of archiveEntries((known ??= knownTerms(tree.env)), a.host)) out.add(k.host);
    } catch {
      // what strom keeps of it cannot be read: closed
    }
  }
  // a site the person let the agent work at for a task, where a task to be done names it: its record may not exist yet
  const work = workHosts(tree);
  if (work.length)
    for (const t of tree.list<Task>("task")) {
      if (t.retracted || (t.state !== "open" && t.state !== "doing" && t.state !== "waiting")) continue;
      for (const h of taskHosts(t))
        if (!out.has(h) && work.some((w) => h === w || h.endsWith(`.${w}`)) && throughBrowser(tree, shared, h)) {
          out.add(h);
          for (const k of archiveEntries((known ??= knownTerms(tree.env)), h)) out.add(k.host);
        }
    }
  return [...out];
}

/** The hosts whose signature covers a person's whole work there (core/signed.ts). */
function workHosts(tree: Tree): string[] {
  try {
    return Object.entries(loadArchives(tree.env).archives).filter(([, r]) => coversWork(signedOf(r))).map(([h]) => h.toLowerCase());
  } catch {
    return [];
  }
}

/** The hosts of the addresses a task names. */
function taskHosts(t: Partial<Pick<Task, "what" | "where" | "why" | "waitingOn" | "wait" | "awaitsCheck" | "taken">>): string[] {
  const text = [t.what, ...(t.where ?? []), t.why, t.waitingOn, t.wait?.url, t.awaitsCheck?.url, t.taken?.url].filter(Boolean).join("\n");
  return [...new Set([...text.matchAll(/https?:\/\/[^\s<>"'()]+/giu)].flatMap(([u]) => (URL.canParse(u) ? [new URL(u).hostname.toLowerCase()] : [])))];
}

/** Is the browser the way of an archive's images now (the person's word, else strom's default way)? */
function throughBrowser(tree: Tree, shared: string | undefined, host: string): boolean {
  if (!host) return false;
  try {
    const connector = listConnectors(shared, tree.env).find((c) => c.manifest.hosts.map(bareHost).includes(host));
    // a connector the person set to the browser, at an archive of no restriction
    if (connector && browserConnectors(tree.env, shared).some((c) => c.name === connector.name)) return true;
    const a = archiveLevel(tree.env, { url: `https://${host}/`, tree, readOnly: true, ...(connector ? { connector } : {}), ...(shared ? { net: path.join(shared, "net") } : {}) });
    return signedImages(a) || (!a.refused && !a.handOnly && wayOf(a) === "browser");
  } catch {
    return false;
  }
}

/** The site of an address, or nothing when it is none. */
function urlSite(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return siteOf(new URL(url).hostname);
  } catch {
    return undefined;
  }
}

/** Tasks that fetch nothing from an archive: a story, a letter to an archive, the links of the hypotheses. */
const FETCHES_NOTHING: readonly Task["level"][] = ["narrate", "request"];

/**
 * Browser tools for one session of a run (Claude in Chrome): only when its task needs them — agent.browser always
 * (the user's choice); a task that fetches nothing never; a task whose record sets are all known by their sites
 * (the book's address, its archive's, the connector that fetched its images) only when one of them is served
 * through the browser; a task that names no record set, or one whose site is not known, as the tree (it may search
 * an archive through the browser). Readers and the scan reader never get them (their own tools).
 */
export function sessionBrowser(tree: Tree, shared: string | undefined, task: Pick<Task, "level" | "origin" | "where"> & Partial<Pick<Task, "what" | "why" | "taken">> & { id?: string }): { on: boolean; why: string } {
  const web = agentBrowser(tree, shared);
  if (!web.on) return { on: false, why: "no archive of this research goes through the browser" };
  if (web.always) return { on: true, why: "agent.browser always" };
  if (web.housesOnly && !(typeof task.origin === "string" && goesThroughSources(task))) return { on: false, why: "only a task of the houses goes to a source through the browser" };
  // handed over by a session that had no browser ("": the agent needed one, the archive not said)
  const met = task.id ? Object.keys(browserNext(tree.root, task.id)?.hosts ?? {}).find((h) => !h || throughBrowser(tree, shared, h)) : undefined;
  if (met !== undefined) return { on: true, why: `handed over by a session without the browser${met ? ` (${met})` : ""}` };
  if (FETCHES_NOTHING.includes(task.level) || task.origin === HYPOTHESIS_LINKS_ORIGIN) return { on: false, why: `a ${task.origin === HYPOTHESIS_LINKS_ORIGIN ? "hypothesis-links" : task.level} task fetches nothing` };
  if (typeof task.origin === "string" && task.origin.startsWith("reconsider:")) return { on: false, why: "a review of tasks fetches nothing" };
  const books = task.where.map((w) => tree.get<RecordSet>(w)).filter((b): b is RecordSet => b?.type === "recordset");
  if (!books.length) return { on: true, why: "no record set named: it may search an archive through the browser" };
  const work = workHosts(tree);
  const named = work.length ? taskHosts(task).find((h) => work.some((w) => h === w || h.endsWith(`.${w}`)) && throughBrowser(tree, shared, h)) : undefined;
  if (named) return { on: true, why: `the person let the browser work for the task at ${named}` };
  const via = browserConnectors(tree.env, shared);
  const ids = new Set(books.map((b) => b.id));
  const fetchedBy = new Map<string, Set<string>>();
  for (const m of tree.list<Media>("media"))
    if (m.fetched && m.recordset && ids.has(m.recordset)) fetchedBy.set(m.recordset, (fetchedBy.get(m.recordset) ?? new Set()).add(m.fetched.connector));
  let unknown = false;
  for (const b of books) {
    const sites = [urlSite(b.url), urlSite(b.repository ? tree.get<Repository>(b.repository)?.url : undefined)].filter((x): x is string => !!x);
    const fetched = fetchedBy.get(b.id) ?? new Set<string>();
    if (via.some((c) => fetched.has(c.name) || c.manifest.hosts.some((h) => sites.includes(siteOf(h))))) return { on: true, why: `${b.id} is served through the browser` };
    const open = bookBrowserArchive(tree, b.url, shared);
    if (open?.permitted) return { on: true, why: open.imagesOnly ? `the person let the browser save the images the task needs of ${b.id}` : open.forTask ? `the person let the browser work for the task at the archive of ${b.id}` : `${b.id} is of an archive only a person's browser goes to, allowed "through the browser"` };
    if (!sites.length && !fetched.size) unknown = true;
  }
  return unknown ? { on: true, why: "a record set whose archive is not known: it may be one served through the browser" } : { on: false, why: "its record sets are served without the browser" };
}

export function findConnector(shared: string | undefined, name: string): Connector {
  if (!shared) throw new StromError("Strom is not set up yet", { hint: "strom setup" });
  const { connectors, broken } = scanConnectors(shared);
  const hit = connectors.find((c) => c.name === name);
  if (hit) return hit;
  const bad = broken.find((b) => b.name === name);
  if (bad) throw new UsageError(`connector ${name} cannot run: ${bad.problem}`, { hint: bad.hint ?? `fix it in ${bad.dir} — the contract is ${path.join(connectorsDir(shared), "README.md")}` });
  const base = connectorsDir(shared);
  if (/[\\/]/.test(name) || fs.existsSync(path.join(name, MANIFEST)))
    throw new UsageError(`a connector runs from the plugins folder, by its name — not from ${name}`, { hint: `copy the folder into ${base} (or: strom connector add ${name}), then use its folder's name` });
  throw new UsageError(`no connector "${name}"`, {
    hint: connectors.length ? `known: ${connectors.map((c) => c.name).join(", ")}` : `none yet: copy a connector's folder into ${base}, or build one: strom connector new <name> --url <portal>`,
  });
}

/** Not part of the code: git, libraries (reported by directNetwork), the output of tests. */
const SKIP = new Set([".git", "node_modules", "__pycache__", ".venv", "venv", ".DS_Store", ".test"]);

function codeFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (SKIP.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) out.push(p);
    }
  };
  walk(dir);
  return out;
}

/** The connector as it is now: the manifest and every file of it. */
export function connectorHash(dir: string): string {
  const h = crypto.createHash("sha256");
  for (const f of codeFiles(dir)) {
    h.update(path.relative(dir, f).split(path.sep).join("/") + "\0");
    h.update(fs.readFileSync(f));
    h.update("\0");
  }
  return h.digest("hex");
}

/** The language of a code file: each check below looks only where its words mean what it looks for. */
type Lang = "js" | "py" | "sh" | "other";
const LANG: Record<string, Lang> = {
  ".ts": "js", ".mts": "js", ".cts": "js", ".js": "js", ".mjs": "js", ".cjs": "js",
  ".py": "py", ".sh": "sh", ".bash": "sh",
  ".rb": "other", ".pl": "other", ".ps1": "other", ".bat": "other", ".cmd": "other",
};
/** Code that reaches the network or other programs directly — past strom's limiter — or that strom cannot read.
 *  `in`: the languages a check applies to; the manifest's `run` gets them all. */
const DIRECT: { re: RegExp; what: string; in: Lang[] }[] = [
  { re: /\bfetch\s*\(/, what: "fetch()", in: ["js", "other"] },
  { re: /(from|require\(|import\()\s*["'](node:)?(https?|http2|net|tls|dgram|dns|undici)["']/, what: "a network module", in: ["js", "other"] },
  { re: /(from|require\(|import\()\s*["'](node:)?(child_process|vm|worker_threads)["']/, what: "child_process, vm or workers (other programs, code strom cannot check)", in: ["js", "other"] },
  { re: /\bnew\s+(XMLHttpRequest|WebSocket|EventSource)\b/, what: "XMLHttpRequest/WebSocket", in: ["js", "other"] },
  { re: /(?<![.\w$])eval\s*\(|\bnew\s+Function\s*\(|\bprocess\.(binding|dlopen)\b/, what: "code built at run time", in: ["js", "other"] },
  { re: /\b(import|require)\s*\(\s*[^"'`\s)]/, what: "a module named at run time (strom cannot check it)", in: ["js", "other"] },
  { re: /^\s*(import|from)\s+(requests|urllib3?|http|socket|httpx|aiohttp|subprocess|ctypes|ftplib|pycurl|importlib)\b/, what: "a Python module for the network or other programs", in: ["py", "other"] },
  { re: /\bos\.(system|popen|exec\w*|spawn\w*|fork)\s*\(|\b__import__\s*\(|(?<![.\w])(exec|eval)\s*\(/, what: "Python: other programs or code built at run time", in: ["py", "other"] },
  { re: /\b(curl|wget|ncat|socat|telnet|Invoke-WebRequest|Invoke-RestMethod)\b/, what: "a downloader program", in: ["sh", "other"] },
];
/** Libraries inside the folder: strom cannot check what they do. */
const LIBRARIES = ["node_modules", ".venv", "venv", "site-packages"];

/**
 * What the code seems to do past strom — for a person to read (connector show, test, the consent's warning). A
 * report, never the boundary: words found or not decide nothing about whether a program runs without a consent;
 * sandboxedRun does (a check of words is passed by words it does not know).
 */
export function directNetwork(c: Pick<Connector, "dir"> & { manifest?: Pick<ConnectorManifest, "run"> }): string[] {
  const found: string[] = [];
  for (const lib of LIBRARIES) if (fs.existsSync(path.join(c.dir, lib))) found.push(`${lib}/ — libraries strom cannot check`);
  const run = c.manifest?.run?.join(" ") ?? "";
  for (const d of DIRECT) if (d.re.test(run)) found.push(`${MANIFEST} run: ${d.what}`);
  for (const f of codeFiles(c.dir)) {
    const lang = LANG[path.extname(f).toLowerCase()];
    if (!lang) continue;
    fs.readFileSync(f, "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (/^\s*(\/\/|#|\*|\/\*)/.test(line)) return;
        for (const d of DIRECT) if (d.in.includes(lang) && d.re.test(line)) found.push(`${path.relative(c.dir, f)}:${i + 1} ${d.what}`);
      });
  }
  return found;
}

/**
 * The one command strom runs in Node's permission model: "node" and files of the connector's own folder — no switch
 * of Node's, no path outside it (no "..", none absolute, none through a link), each file there. Anything else (another
 * program, node.exe, a node by its path, `--allow-child-process`, `-e`) is a program strom cannot fence in: it runs
 * only with the person's yes to its code exactly as it is.
 */
export function sandboxedRun(c: Pick<Connector, "dir"> & { manifest: Pick<ConnectorManifest, "run"> }): boolean {
  const [cmd, ...files] = c.manifest.run;
  if (cmd !== "node" || !files.length) return false;
  let dir: string;
  try {
    dir = fs.realpathSync(c.dir);
  } catch {
    return false;
  }
  return files.every((f) => {
    if (typeof f !== "string" || !f || f.startsWith("-") || path.isAbsolute(f) || path.win32.isAbsolute(f) || f.split(/[\\/]/).includes("..")) return false;
    try {
      const real = fs.realpathSync(path.resolve(dir, f));
      const rel = path.relative(dir, real);
      return !!rel && !rel.startsWith("..") && !path.isAbsolute(rel) && fs.statSync(real).isFile();
    } catch {
      return false;
    }
  });
}

/** Does Node's permission model of this Node keep a fenced connector off the network too? (From Node 25: no --allow-net, no network.) */
export function fenceKeepsNetOff(nodeVersion: string): boolean {
  return (Number(nodeVersion.replace(/^v/, "").split(".")[0]) || 0) >= 25;
}

/** Code strom cannot fence in or that seems to go round it: it runs only as the person allowed it, file by file. */
export function lockedCode(c: Connector): boolean {
  return !sandboxedRun(c) || directNetwork(c).length > 0;
}

// ── consents (the user's, on a terminal — never an agent's) ──────────────────

export interface ConnectorConsent {
  /** The folder the user allowed. */
  dir: string;
  /** The code as it was then — binding for code strom cannot fence in or that seems to go round it (lockedCode). */
  hash: string;
  hosts: string[];
  at: string;
  source?: string;
}

export interface Consents {
  connectors: Record<string, ConnectorConsent>;
  hosts: Record<string, { at: string; connector?: string; terms?: string }>;
}

export function consentsFile(env: Env): string {
  return path.join(configDir(env), "consents.json");
}

export function loadConsents(env: Env): Consents {
  const c = readJsonIfExists<Partial<Consents>>(consentsFile(env)) ?? {};
  return { connectors: c.connectors ?? {}, hosts: c.hosts ?? {} };
}

export function saveConsents(env: Env, c: Consents): void {
  writeJson(consentsFile(env), c);
}

export const bareHost = (h: string) => h.replace(/^\*\./, "").toLowerCase();

/** Did the user ask to be asked before a connector runs? (strom config set connectors.consent on) */
export function consentRequired(env: Env): boolean {
  return new Settings(env, {}).connectorsConsent();
}

/**
 * What is still missing before this connector may run. With consents on: the
 * user's yes to its folder, and to each of its hosts. The folder is allowed as
 * a whole — the user's agent may go on improving it — as long as it runs in
 * Node's permission model (sandboxedRun) and its code seems to reach the network
 * only through strom. Any other code (lockedCode) needs a yes exactly as it is,
 * consents on or off, so every change of it needs a new one.
 */
export function missingConsents(env: Env, c: Connector): { code?: "new" | "changed"; hosts: string[] } {
  const all = loadConsents(env);
  const given = all.connectors[c.name];
  const known = !!given && path.resolve(given.dir) === path.resolve(c.dir);
  const locked = lockedCode(c);
  if (!consentRequired(env)) {
    const code = !locked ? undefined : !known ? "new" : given.hash !== connectorHash(c.dir) ? "changed" : undefined;
    return { ...(code ? { code } : {}), hosts: [] };
  }
  const code = !known ? "new" : locked && given.hash !== connectorHash(c.dir) ? "changed" : undefined;
  return { ...(code ? { code } : {}), hosts: c.manifest.hosts.map(bareHost).filter((h) => !all.hosts[h]) };
}

/** Has the code changed since the user allowed it? (Only a note while it keeps to strom's network.) */
export function changedSinceConsent(env: Env, c: Connector): boolean {
  const given = loadConsents(env).connectors[c.name];
  return !!given && given.hash !== connectorHash(c.dir);
}

/** Connectors that may fetch now — nothing left to allow, not manual — for the host of a URL. */
export function readyConnectors(env: Env, shared: string | undefined, url: string): Connector[] {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return [];
  }
  return listConnectors(shared).filter((c) => {
    if (!c.manifest.can.includes("fetch") || byHandOnly(c) || !hostAllowed(host, c.manifest.hosts)) return false;
    const miss = missingConsents(env, c);
    return !miss.code && !miss.hosts.length;
  });
}

/** The warning the user reads before allowing automated access to an archive. */
export function hostWarning(host: string, c?: Connector, pace: Pace = paceOf(c?.manifest.policy.pace)): string {
  const p = c?.manifest.policy;
  return [
    `Automated access to ${host}${c ? ` (${c.manifest.title}, connector ${c.name})` : ""}`,
    "  · Archives run small servers: going too fast slows the archive for everyone and gets this computer's address blocked.",
    `  · Terms of use: ${p?.terms || "not found yet — to be read on the portal before allowing this"}${p?.termsSummary ? `\n    ${p.termsSummary}` : ""}`,
    p ? `  · The connector's reading of them: automation ${p.automation}${p.officialExport ? `; official export: ${p.officialExport}` : ""}` : undefined,
    `  · strom sends one request at a time, ${paceText(pace)}; it stops at the first`,
    "    refusal (401/403) and leaves the archive alone for a day, and for an hour when it asks twice to",
    "    slow down or stops answering.",
    "  · How the archive is used is the responsibility of whoever allows it. Its official export first, where there is one;",
    "    when in doubt, the archive is to be asked.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function codeWarning(c: Connector, source: string, direct: string[]): string {
  const m = c.manifest;
  return [
    `Connector ${c.name}${m.version ? ` ${m.version}` : ""} — ${m.title}`,
    `  from:      ${source}`,
    `  runs:      ${m.run.join(" ")}  (a program on this computer, in ${c.dir})`,
    !sandboxedRun(c)
      ? `  ⚠ not in Node's permission model — it may read and change any file of this user and start other programs;\n    the only shape strom fences in: "node" and files of its folder, nothing else\n    asked again after every change of it`
      : undefined,
    `  contacts:  ${m.hosts.join(", ")} — only through strom's limiter`,
    `  can:       ${m.can.join(", ")}`,
    direct.length
      ? `  ⚠ its code reaches the network or other programs directly — strom cannot pace or stop that:\n${direct.slice(0, 8).map((d) => `      ${d}`).join("\n")}\n    asked again after every change of it`
      : sandboxedRun(c)
        ? "  its code seems to use no network of its own (a check of its words, not a guarantee); it runs in Node's permission model, so the agent may go on improving it without asking again"
        : undefined,
    byHandOnly(c) ? "  ⚠ its own reading of the portal's terms: automation is not allowed — it only helps download by hand" : m.policy.automation === "restricted" ? "  ⚠ its own reading of the portal's terms: automation is restricted — images only with your permission for the archive (slowly, or through your browser)" : undefined,
  ]
    .filter(Boolean)
    .join("\n");
}

// ── images: an error page or a broken download is not a scan ─────────────────

const MAGIC: { kind: string; at: number; bytes: number[] }[] = [
  { kind: "jpeg", at: 0, bytes: [0xff, 0xd8, 0xff] },
  { kind: "png", at: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { kind: "gif", at: 0, bytes: [0x47, 0x49, 0x46, 0x38] },
  { kind: "tiff", at: 0, bytes: [0x49, 0x49, 0x2a, 0x00] },
  { kind: "tiff", at: 0, bytes: [0x4d, 0x4d, 0x00, 0x2a] },
  { kind: "jp2", at: 0, bytes: [0x00, 0x00, 0x00, 0x0c, 0x6a, 0x50, 0x20, 0x20] },
  { kind: "jp2", at: 0, bytes: [0xff, 0x4f, 0xff, 0x51] },
  { kind: "webp", at: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
  { kind: "bmp", at: 0, bytes: [0x42, 0x4d] },
  { kind: "heic", at: 4, bytes: [0x66, 0x74, 0x79, 0x70] },
];

/** Width and height from the file's header, when strom can read them (JPEG, PNG). */
export function sizeOf(bytes: Uint8Array): { width: number; height: number } | undefined {
  try {
    const s = imageSize(bytes);
    return s && s.width > 0 && s.height > 0 ? s : undefined;
  } catch {
    return undefined; // too short to hold a size
  }
}

/** The longer side a whole image has at least — anything smaller is a placeholder or a thumbnail (a part: a sliver). */
export const MIN_SIDE = { whole: 400, part: 64 } as const;

/**
 * Why a downloaded file is not a whole image, or undefined when it is one. A
 * portal may answer 200 with a stand-in: an error page, a file cut short, a
 * picture of 1×1 or 120×97 px in place of an image it will not give.
 * A tile is only checked for being a whole file (the last of a row may be a few pixels).
 */
export function imageProblem(file: string, want: "whole" | "part" | "tile" = "whole"): string | undefined {
  const size = fs.statSync(file).size;
  if (size < 64) return `${size} bytes — too small for an image`;
  const fd = fs.openSync(file, "r");
  try {
    const head = Buffer.alloc(16);
    fs.readSync(fd, head, 0, 16, 0);
    const tail = Buffer.alloc(Math.min(1024, size));
    fs.readSync(fd, tail, 0, tail.length, size - tail.length);
    const kind = MAGIC.find((m) => m.bytes.every((b, i) => head[m.at + i] === b))?.kind;
    if (!kind) {
      const start = head.toString("latin1").replace(/[^\x20-\x7e]+/g, " ").trim().slice(0, 16);
      return `not an image (it begins "${start}") — an error page?`;
    }
    // FF D9 ends a JPEG; inside the compressed data an FF is never followed by D9
    if (kind === "jpeg" && !tail.includes(Buffer.from([0xff, 0xd9]))) return "a JPEG cut short (no end marker) — the download broke off";
    if (kind === "png" && !tail.includes(Buffer.from("IEND"))) return "a PNG cut short (no end) — the download broke off";
    if (want === "tile") return undefined;
    const dims = imageSizeOfFile(file);
    if (dims && Math.max(dims.width, dims.height) < MIN_SIDE[want])
      return `${dims.width}×${dims.height} px — a placeholder or a thumbnail, not ${want === "part" ? "a part of" : ""} a scan`.replace("  ", " ");
    return undefined;
  } finally {
    fs.closeSync(fd);
  }
}

const TILES_MAX = 4096;
const PIXELS_MAX = 40_000_000; // about 600 MB of memory to put together; a whole page at full size is rarely wanted (a part is)

/**
 * An image a portal gives only in tiles (Zoomify, DeepZoom …), put together
 * into one: each tile at its x, y (top left corner, in pixels of the image) of
 * a width × height picture, written to `out` (JPEG, or PNG for a .png name);
 * the tiles are removed. Overlaps are fine; a gap — a tile left out — is not.
 * Why it could not, or undefined.
 */
export function assembleTiles(workDir: string, tiles: unknown, width: unknown, height: unknown, out: string): string | undefined {
  const W = Number(width);
  const H = Number(height);
  if (!Number.isInteger(W) || !Number.isInteger(H) || W < 1 || H < 1 || W > 65_535 || H > 65_535 || W * H > PIXELS_MAX)
    return `tiles need the image's width and height: whole pixels, at most ${PIXELS_MAX / 1e6} million together (got ${String(width)} × ${String(height)})`;
  if (!Array.isArray(tiles) || !tiles.length || tiles.length > TILES_MAX) return `tiles: a list of 1–${TILES_MAX} tiles, each {file, x, y}`;
  const CELL = 8; // a grid of 8 px cells: each must be covered by a tile
  const cols = Math.ceil(W / CELL);
  const covered = new Uint8Array(cols * Math.ceil(H / CELL));
  let canvas: RawImage | undefined;
  const files: string[] = [];
  for (const t of tiles) {
    const { file, x, y } = (t && typeof t === "object" ? t : {}) as Record<string, unknown>;
    if (typeof file !== "string" || !file || !Number.isInteger(x) || !Number.isInteger(y)) return `a tile needs file, x and y (whole pixels): ${JSON.stringify(t)?.slice(0, 120)}`;
    const f = path.join(workDir, safeName(file));
    if (!fs.existsSync(f)) return `tile ${file}: no such file was saved`;
    const problem = imageProblem(f, "tile");
    if (problem) return `tile ${file}: ${problem}`;
    let img: RawImage;
    try {
      img = decodeImage(fs.readFileSync(f));
    } catch (err) {
      return `tile ${file}: ${(err as Error).message}`;
    }
    files.push(f);
    const [tx, ty] = [x as number, y as number];
    canvas ??= blank(W, H, img.channels);
    if (img.channels > canvas.channels) canvas = toRgb(canvas);
    paste(canvas, img.channels < canvas.channels ? toRgb(img) : img, tx, ty);
    for (let cy = Math.max(0, Math.floor(ty / CELL)); cy < Math.min(Math.ceil(H / CELL), Math.ceil((ty + img.height) / CELL)); cy++) {
      const my = Math.min(cy * CELL + CELL / 2, H - 1);
      if (my < ty || my >= ty + img.height) continue;
      for (let cx = Math.max(0, Math.floor(tx / CELL)); cx < Math.min(cols, Math.ceil((tx + img.width) / CELL)); cx++) {
        const mx = Math.min(cx * CELL + CELL / 2, W - 1);
        if (mx >= tx && mx < tx + img.width) covered[cy * cols + cx] = 1;
      }
    }
  }
  const gap = covered.indexOf(0);
  if (gap >= 0)
    return `the tiles leave a gap near ${Math.min((gap % cols) * CELL + CELL / 2, W - 1)},${Math.min(Math.floor(gap / cols) * CELL + CELL / 2, H - 1)} px of ${W}×${H} — a tile is missing, or its x, y is wrong`;
  writeInto(out, encodeImage(canvas!, /\.png$/i.test(out) ? "png" : "jpeg", 90));
  for (const f of files) if (f !== out) fs.rmSync(f, { force: true });
  return undefined;
}

// ── running ──────────────────────────────────────────────────────────────────

export type ConnectorRequest =
  | { cmd: "find"; place: string; years?: string }
  | { cmd: "list"; book: string }
  | { cmd: "fetch"; book: string; images: number[] }
  | { cmd: "part"; book: string; image: number; region: Region }
  | { cmd: "locate"; book: string; images: number[]; region?: Region };

export interface FoundBook {
  id?: string;
  title: string;
  callNumber?: string;
  years?: string;
  kinds?: string[];
  places?: string[];
  url?: string;
  images?: number;
}

export interface FetchedImage {
  n?: number;
  file: string;
  url?: string;
  page?: string;
  /** A part of the image (cmd part): where it is in the whole image. */
  region?: Region;
}

/** Where an image is (cmd locate): its own address — one request gives it — and the page a person opens. */
export interface LocatedImage {
  n: number;
  src: string;
  url?: string;
  page?: string;
  /** A part of the image: where it is in the whole image. */
  region?: Region;
}

export interface RunReport {
  books: FoundBook[];
  images: FetchedImage[];
  located: LocatedImage[];
  /** The requests the connector asked strom to make. */
  requests: number;
  /**
   * The requests that went to the archive's hosts — each redirect followed and each retry too: what the host's hourly
   * counter takes, and what strom says a run asked of the archive.
   */
  sent: number;
  /** Pages answered from what the browser got (browser.pages). */
  pages?: number;
  /** browser.pages: the request the browser has to make before the connector can go on. */
  needs?: PageRequest;
  logs: string[];
  /** Why the run ended early, if it did. */
  stopped?: string;
  /** It ended at a limit used up (an hourly cap), or at a host left alone for a while: when it takes requests again (ms). */
  later?: number;
  /** later: the host left alone after it went silent or asked to slow down (no refusal) — not a limit used up. */
  laterDown?: string;
  /** It ended at an answer that did not come whole, asked twice (net.ts NetError.cut): the archive answers, slowly. */
  cut?: CutWhy;
  /** It ended because the host did not answer, answered with an error of its own (5xx), or broke off: mostly over in a while. */
  down?: "silent" | "error" | "cut";
  /**
   * It ended at a refusal: the host refused (401/403 — `now`), was left alone after one, or its robots.txt keeps
   * automated tools off the path (`robots`) — why, and what the agent is told to do (the limiter's hint).
   */
  /** origin: the scheme, host and port of the address refused (a check of the site by the person goes there). */
  refused?: { host: string; origin?: string; kind?: RefusedKind; status?: number; until?: number; robots?: { line: string; path: string; all: boolean }; hint?: string; now: boolean };
  /** It ended at the site's check whether a person is there (stopAtCheck): the host, the path asked, and whose check it is. */
  check?: { host: string; name: string; path: string };
}

export interface RunOptions {
  env: Env;
  /** Where strom writes what the connector saves. */
  workDir: string;
  /** <shared>/net — the limiter's state. */
  netDir: string;
  /** The hosts whose check whether a person is there ends the run (strom's default way: the browser is next), not only said. */
  stopAtCheck?: (host: string) => boolean;
  /** At most this many requests (a test run). */
  maxRequests?: number;
  onLog?: (line: string) => void;
  /** An image taken in, checked (cmd fetch, part): how many this run has now — for a count as they come — and the image. */
  onImage?: (got: number, image: FetchedImage) => void;
  /** Aborted (the person's Ctrl-C): the connector is stopped, what it gave until then is in the report. */
  signal?: AbortSignal;
  /** browser.pages: the pages the browser got; a request without one stops the run (report.needs). */
  pages?: (r: PageRequest) => PageAnswer | undefined;
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
  /** How long a request may wait for a limit used up (net.ts NetOptions.waitMs), and who is told first. */
  waitMs?: number;
  onWait?: (w: { host: string; until: number; ms: number; why: WaitWhy }) => void;
  /** The measure of the load on the archive (core/metrics.ts): every pause and every request, as the limiter makes them. */
  onPause?: (p: { host: string; ms: number; why: "pace" | WaitWhy }) => void;
  onRequest?: (host: string) => void;
  /**
   * The pace of a request's host, where it is not the service's own: an archive whose terms restrict automation,
   * its images at a person's pace (core/terms.ts) — the service's pace as the person last saw it, and the person's.
   */
  paceFor?: (host: string) => { pace: ServicePace; human: Pace } | undefined;
  /** The person's permission for a host's archive (images slowly): paths its robots.txt keeps tools off go at this pace. */
  robotsPermitFor?: (host: string) => Pace | undefined;
  /** A host strom goes to by its default way (nobody decided for it): kept back where its robots.txt names AI tools. */
  refuseNamedAiFor?: (host: string) => boolean;
  /** What strom read and decided of a host (its robots.txt, a refusal): kept beside the person's settings (core/terms.ts). */
  onVerdict?: (v: NetVerdict) => void;
  /** strom fetch --background: its requests wait while a fetch in the foreground asks the same host (onYield told). */
  background?: boolean;
  onYield?: (waiting: boolean) => void;
  /** A piece of an answer came (net.ts NetOptions.onBody). */
  onBody?: () => void;
}

/** A minimal environment: the connector gets no secrets of the shell that runs strom. */
function connectorEnv(env: Env, workDir: string): NodeJS.ProcessEnv {
  const keep = ["PATH", "HOME", "USERPROFILE", "SYSTEMROOT", "TEMP", "TMP", "TMPDIR", "LANG", "LC_ALL", "APPDATA", "LOCALAPPDATA"];
  const out: NodeJS.ProcessEnv = {};
  for (const k of keep) if (env[k]) out[k] = env[k];
  out.STROM_CONNECTOR_WORKDIR = workDir;
  return out;
}

/**
 * The command line. A Node connector runs in the Node that runs strom (new
 * enough for TypeScript), under Node's permission model: it reads its own
 * folder and the work folder, writes only into the work folder, starts no
 * other programs — and from Node 25 on, reaches no network at all. Only the
 * shape sandboxedRun names keeps to that; a "node" with switches of its own
 * (they add to strom's) and any other program run only with the person's yes
 * to their code (missingConsents).
 */
function commandLine(c: Connector, dir: string, workDir: string, env: Env): [string, string[]] {
  const [cmd, ...args] = c.manifest.run;
  if (cmd !== "node") return [cmd!, args];
  return [nodeForPlugins(env), ["--permission", `--allow-fs-read=${dir}`, `--allow-fs-read=${workDir}`, `--allow-fs-write=${workDir}`, ...args]];
}

/** The Node a connector written in TypeScript runs in: strom's own (22.18 and newer run TypeScript as it is). */
function nodeForPlugins(_env: Env): string {
  return process.execPath;
}

const safeName = (s: string) => path.basename(s).replace(/[^\p{L}\p{M}\p{N}._-]+/gu, "_").replace(/^\.+/, "_");

/** A part of an image as fractions of it (0–1), or undefined when it is not one. */
export function regionOf(v: unknown): Region | undefined {
  if (!v || typeof v !== "object") return undefined;
  const r = v as Record<string, unknown>;
  const [x, y, w, h] = [r.x, r.y, r.w, r.h].map(Number);
  if (![x, y, w, h].every((n) => Number.isFinite(n) && n! >= 0 && n! <= 1) || !(w! > 0) || !(h! > 0) || x! + w! > 1.0001 || y! + h! > 1.0001) return undefined;
  return { x: x!, y: y!, w: w!, h: h! };
}

/** Hosts of this computer: a login may go there over plain http (a portal the user runs, a test). */
const LOCAL = new Set(["127.0.0.1", "localhost", "[::1]"]);
const TEXT_MAX = 5 * 1024 * 1024;
const METHODS = new Set(["GET", "POST", "HEAD"]);

/** What the runs of one fetch share: what came, the images by their content, the hosts asked. */
interface Shared {
  report: RunReport;
  seen: Map<string, number | undefined>;
  asked: Set<string>;
}

/** So many images of one fetch are set aside at most because their answer did not come whole; two in a row end it. */
const CUT_ASIDE = 3;

/**
 * A run of a connector. An image whose answer did not come whole twice (the archive stopped sending, or sends too
 * slowly) does not take the others with it: a connector ends with its first request that failed, so it is run again for
 * the images after it — at the archive's pace as any request, never more than CUT_ASIDE times, and never after two such
 * in a row (the archive has trouble now: the rest later).
 */
export async function runConnector(c: Connector, request: ConnectorRequest, opts: RunOptions): Promise<RunReport> {
  const shared: Shared = { report: { books: [], images: [], located: [], requests: 0, sent: 0, logs: [] }, seen: new Map(), asked: new Set() };
  const { report } = shared;
  if (request.cmd !== "fetch" || opts.maxRequests !== undefined) return runOnce(c, request, opts, shared);
  const aside: number[] = [];
  let why: string | undefined;
  let left = request.images;
  for (;;) {
    const before = report.images.length;
    await runOnce(c, { ...request, images: left }, opts, shared);
    if (!report.cut || opts.signal?.aborted) break;
    why = report.stopped;
    // the one it was at: the first of those asked for that did not come
    const got = new Set(report.images.map((i) => i.n));
    const missing = left.filter((n) => !got.has(n));
    if (!missing.length) break;
    const again = aside.length > 0 && report.images.length === before;
    aside.push(missing[0]!);
    left = missing.slice(1);
    if (again || !left.length || aside.length >= CUT_ASIDE) break;
    const line = `image ${missing[0]} did not come whole (${why}) — going on with the others`;
    report.logs.push(line);
    opts.onLog?.(line);
    delete report.stopped;
    delete report.cut;
    delete report.down;
  }
  // the others came: the run still ended with an image left, and says why
  if (aside.length && !report.stopped && why) report.stopped = why;
  return report;
}

/** Whether a request ended at a trouble of the host's own that mostly passes by itself (no refusal, no limit, nobody's stop). */
function outage(err: NetError): RunReport["down"] {
  if (err.cut) return err.cut === "stopped" ? undefined : "cut";
  if (err.failure === "silent" || (err.failure === "blocked" && err.asSilent)) return "silent";
  return err.failure === "http" && (err.status ?? 0) >= 500 ? "error" : undefined;
}

async function runOnce(c: Connector, request: ConnectorRequest, opts: RunOptions, shared: Shared): Promise<RunReport> {
  if (!c.manifest.can.includes(request.cmd)) throw new UsageError(`connector ${c.name} cannot ${request.cmd}`, { hint: `it can: ${c.manifest.can.join(", ")}` });
  // never a program strom cannot fence in without the person's yes to it as it is now, whoever calls this
  if (lockedCode(c) && missingConsents(opts.env, c).code) throw new UsageError(`connector ${c.name} needs the user's consent to its code as it is now`, { hint: `the user, in their terminal: strom allow connector ${c.name}` });
  fs.mkdirSync(opts.workDir, { recursive: true });
  // real paths: the permission model compares the paths the program uses with these
  const dir = fs.realpathSync(c.dir);
  const workDir = fs.realpathSync(opts.workDir);
  // seen: the images of this run by their content; asked: the hosts this run has asked — a refusal of its first request
  // may be one of the client
  const { report, seen, asked } = shared;
  const cookies = new CookieJar(); // the cookies of this run, and of no other
  // the user's login, put into requests by strom and taken out of every answer
  const login = c.manifest.login ? loginOf(opts.env, c) : undefined;
  const clean = redactor(login);
  const [cmd, args] = commandLine(c, dir, workDir, opts.env);
  const child = spawn(cmd, args, { cwd: dir, env: connectorEnv(opts.env, workDir), stdio: ["pipe", "pipe", "pipe"] });
  const send = (o: unknown) => {
    if (!child.stdin.destroyed && child.stdin.writable) child.stdin.write(JSON.stringify(o) + "\n");
  };
  const log = (s: string) => {
    report.logs.push(s);
    opts.onLog?.(s);
  };
  child.stdin.on("error", () => undefined); // a connector that ended does not read its answers
  let stderr = "";
  child.stderr.setEncoding("utf8").on("data", (d: string) => (stderr = (stderr + d).slice(-4000)));
  const exited = new Promise<number | null>((resolve) => {
    child.on("error", (err) => {
      report.stopped ??= `the connector could not start: ${err.message}`;
      resolve(null);
    });
    child.on("close", (code) => resolve(code));
  });
  const stop = (why: string) => {
    report.stopped ??= why;
    child.kill();
  };
  if (opts.signal) {
    if (opts.signal.aborted) stop("interrupted");
    else opts.signal.addEventListener("abort", () => stop("interrupted"), { once: true });
  }
  send({ interface: c.manifest.interface, ...request, ...(login ? { login: true } : {}) });
  const lines = readline.createInterface({ input: child.stdout });
  let queue = Promise.resolve();
  lines.on("line", (line) => {
    // one message at a time, in order: the limiter paces the requests anyway
    queue = queue.then(() => (report.stopped ? undefined : handle(line))).catch((err) => {
      if (/TimeoutError|timeout|fetch failed/u.test(`${(err as Error).name} ${(err as Error).message}`)) report.down ??= "silent";
      stop(`strom failed: ${(err as Error).message}`);
    });
  });
  const handle = async (line: string) => {
    if (!line.trim()) return;
    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(line) as Record<string, unknown>;
    } catch {
      log(line.slice(0, 300)); // plain output is a log line
      return;
    }
    if (typeof msg.log === "string") return log(msg.log);
    if (typeof msg.error === "string") return stop(`the connector: ${msg.error}`);
    if (msg.done) {
      child.stdin.end(); // nothing more to answer: its input closes, it can exit
      return;
    }
    if (msg.book && typeof msg.book === "object") {
      const b = msg.book as FoundBook;
      if (typeof b.title === "string" && b.title.trim()) report.books.push({ ...b, title: b.title.normalize("NFC") });
      else log(`a book without a title: ${line.slice(0, 200)}`);
      return;
    }
    if (msg.located && typeof msg.located === "object") {
      const l = msg.located as Record<string, unknown>;
      if (request.cmd !== "locate") return log(`"located" answers locate only: ${line.slice(0, 200)}`);
      const n = Number(l.n);
      const src = typeof l.src === "string" && URL.canParse(l.src) ? new URL(l.src) : undefined;
      if (!Number.isInteger(n) || !request.images.includes(n)) return stop(`located image ${String(l.n ?? "?")}: not one of the images asked for (${request.images.join(", ")})`);
      if (!src || !/^https?:$/.test(src.protocol)) return stop(`located image ${n}: src must be the image's own http(s) address`);
      if (!hostAllowed(src.hostname, c.manifest.hosts)) return stop(`located image ${n}: ${src.hostname} is not one of its hosts (${c.manifest.hosts.join(", ")})`);
      report.located.push({
        n,
        src: src.toString(),
        ...(typeof l.url === "string" && l.url ? { url: l.url } : {}),
        ...(typeof l.page === "string" && l.page ? { page: l.page } : {}),
        ...(request.region ? { region: regionOf(l.region) ?? request.region } : {}),
      });
      return;
    }
    if (msg.image && typeof msg.image === "object") {
      const { region: got, tiles, width, height, ...im } = msg.image as FetchedImage & { tiles?: unknown; width?: unknown; height?: unknown };
      const file = path.join(workDir, safeName(String(im.file ?? "")));
      if (tiles !== undefined) {
        // a portal that gives the image in tiles only: strom puts them together into the file
        if (!im.file) return stop(`image ${im.n ?? "?"}: tiles are put together into its file — give the file a name`);
        const why = assembleTiles(workDir, tiles, width, height, file);
        if (why) return stop(`image ${im.n ?? "?"}: ${why}`);
      }
      if (!im.file || !fs.existsSync(file)) return stop(`image ${im.n ?? "?"}: no file ${im.file ?? ""} was saved`);
      const problem = imageProblem(file, request.cmd === "part" ? "part" : "whole");
      if (problem) return stop(`image ${im.n ?? "?"} (${path.basename(file)}): ${problem}`);
      if (request.cmd !== "part") {
        // the same file as another image: what a portal gives in place of the images it will not give
        const hash = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
        if (seen.has(hash) && seen.get(hash) !== im.n) {
          // two scans are never the same to the byte: neither is the image asked for
          const same = seen.get(hash);
          report.images = report.images.filter((i) => i.n !== same);
          return stop(`image ${im.n ?? "?"} (${path.basename(file)}): the same file as image ${same ?? "?"} — a placeholder in place of both, neither is kept`);
        }
        seen.set(hash, im.n);
      }
      if (request.cmd === "part") {
        if (im.n !== request.image) return stop(`asked for a part of image ${request.image}, it gave image ${im.n ?? "?"}`);
        // the part it got, when the portal cut it a little differently; else the part asked for
        report.images.push({ ...im, file, region: regionOf(got) ?? request.region });
      } else report.images.push({ ...im, file });
      opts.onImage?.(report.images.length, report.images[report.images.length - 1]!);
      return;
    }
    if (msg.http && typeof msg.http === "object") {
      const id = msg.id;
      const h = msg.http as { url?: unknown; method?: unknown; headers?: unknown; body?: unknown; form?: unknown; save?: unknown };
      const refuse = (error: string, message: string) => {
        send({ id, error, message });
        stop(message);
      };
      const method = String(h.method ?? (h.form !== undefined ? "POST" : "GET")).toUpperCase();
      if (typeof h.url !== "string") return refuse("http", "a request without a url");
      if (!METHODS.has(method)) return refuse("http", `method ${method}: GET, POST or HEAD`);
      if (h.body !== undefined && typeof h.body !== "string") return refuse("http", "body: a string");
      // a value of a form or a header may be the user's login: {"login":"password"} — strom puts it in
      const missing: string[] = [];
      const secret: string[] = [];
      const value = (v: unknown, where: string): string => {
        if (v === null || typeof v !== "object" || typeof (v as { login?: unknown }).login !== "string") return String(v);
        const field = (v as { login: string }).login;
        secret.push(where);
        if (login?.values[field] === undefined) missing.push(field);
        return login?.values[field] ?? "";
      };
      const headers: Record<string, string> = {};
      if (h.headers && typeof h.headers === "object") for (const [k, v] of Object.entries(h.headers)) headers[k] = value(v, k);
      const privateHeaders = [...secret];
      let body = typeof h.body === "string" ? h.body : undefined;
      if (h.form !== undefined) {
        if (!h.form || typeof h.form !== "object" || Array.isArray(h.form)) return refuse("http", "form: an object of fields");
        if (body !== undefined) return refuse("http", "a request has a body or a form, not both");
        if (method !== "POST") return refuse("http", "a form is sent with POST");
        body = new URLSearchParams(Object.entries(h.form).map(([k, v]): [string, string] => [k, value(v, "form")])).toString();
        if (!Object.keys(headers).some((k) => k.toLowerCase() === "content-type")) headers["Content-Type"] = "application/x-www-form-urlencoded";
      }
      if (secret.length) {
        const u = URL.canParse(h.url) ? new URL(h.url) : undefined;
        if (!login) return refuse("login", `no login of the user for ${c.name} — the user saves one in their terminal: strom login ${c.name}`);
        if (missing.length) return refuse("login", `the login saved for ${c.name} has no ${[...new Set(missing)].join(", ")} — the user saves it again: strom login ${c.name}`);
        if (!u || (u.protocol !== "https:" && !LOCAL.has(u.hostname))) return refuse("login", `a login goes only over https, not to ${u?.origin ?? h.url}`);
        if (!hostAllowed(u.hostname, login.hosts)) return refuse("login", `the login was saved for ${login.hosts.join(", ")}, not for ${u.hostname} — the user saves it again for the connector as it is now: strom login ${c.name}`);
        const unfit = privateHeaders.find((k) => !/^[\t\x20-\x7e\x80-\xff]*$/.test(headers[k] ?? ""));
        if (unfit) return refuse("login", `the login cannot go in the header ${unfit}: it has letters a header cannot carry — send it in a form`);
      }
      if (opts.pages) {
        // a portal that answers a real browser only: the page comes from the user's browser, or the run waits for it
        if (secret.length) return refuse("login", `through the browser the user logs in in their own tab — ${c.name} sends no login there`);
        const u = URL.canParse(h.url) ? new URL(h.url) : undefined;
        if (!u || !/^https?:$/.test(u.protocol) || !hostAllowed(u.hostname, c.manifest.hosts)) return refuse("host", `${u?.hostname ?? h.url} is not one of its hosts (${c.manifest.hosts.join(", ")})`);
        const want: PageRequest = { method: method as PageRequest["method"], url: u.toString(), headers, ...(body !== undefined ? { body } : {}) };
        const got = opts.pages(want);
        if (!got) {
          report.needs = want;
          send({ id, error: "browser", message: "this page comes from the user's browser: strom plans it" });
          return stop(`it needs a page from your browser: ${method} ${u.toString()}`);
        }
        report.pages = (report.pages ?? 0) + 1;
        if (got.status === 401 || got.status === 403) return refuse("refused", `${u.hostname} answered ${got.status} in your browser — strom stops and leaves it alone for a day`);
        const answer = { id, status: got.status, type: got.contentType, headers: got.headers, url: got.url };
        if (typeof h.save === "string" && h.save) {
          const file = path.join(workDir, safeName(h.save));
          writeInto(file, got.body);
          send({ ...answer, file, bytes: got.body.length, ...sizeOf(got.body) });
        } else if (got.body.length > TEXT_MAX) refuse("too-big", `an answer of ${got.body.length} bytes is too big as text — ask with "save"`);
        else send({ ...answer, text: got.body.toString("utf8") });
        return;
      }
      if (opts.maxRequests !== undefined && Math.max(report.requests, report.sent) >= opts.maxRequests) return refuse("cap", `the run's limit of ${opts.maxRequests} requests (a test: --max <n>, at most 50)`);
      report.requests++;
      const reqHost = URL.canParse(h.url) ? new URL(h.url).hostname : "";
      const paced = opts.paceFor?.(reqHost);
      const permit = opts.robotsPermitFor?.(reqHost);
      try {
        const res = await politeRequest(h.url, {
          stateDir: opts.netDir,
          hosts: c.manifest.hosts,
          pace: paced?.pace ?? c.manifest.policy.pace ?? {},
          ...(paced ? { human: paced.human } : {}),
          ...(permit ? { robotsPermit: permit } : {}),
          ...(opts.refuseNamedAiFor?.(reqHost) ? { refuseNamedAi: true } : {}),
          robots: true,
          termsOpen: (h) => termsOpen(opts.env, h),
          run: asked,
          login: !!c.manifest.login,
          ...(opts.onVerdict ? { onVerdict: opts.onVerdict } : {}),
          lane: opts.background ? "background" : "foreground",
          ...(opts.onYield ? { onYield: opts.onYield } : {}),
          ...(opts.signal ? { stop: opts.signal } : {}),
          ...(opts.onBody ? { onBody: opts.onBody } : {}),
          method: method as "GET" | "POST" | "HEAD",
          headers,
          ...(body !== undefined ? { body } : {}),
          ...(secret.length ? { private: { headers: privateHeaders, body: secret.includes("form") } } : {}),
          cookies,
          ...(opts.fetchImpl ? { fetchImpl: opts.fetchImpl } : {}),
          ...(opts.sleep ? { sleep: opts.sleep } : {}),
          ...(opts.now ? { now: opts.now } : {}),
          ...(opts.waitMs !== undefined ? { waitMs: opts.waitMs } : {}),
          ...(opts.onWait ? { onWait: opts.onWait } : {}),
          ...(opts.onPause ? { onPause: opts.onPause } : {}),
          // what goes to the host, counted as its hourly counter counts it (a redirect, a retry)
          onRequest: (host: string) => {
            report.sent++;
            opts.onRequest?.(host);
          },
        });
        const check = botCheck(res.body, res.headers);
        if (check && opts.stopAtCheck?.(reqHost)) {
          report.check = { host: reqHost, name: check, path: new URL(h.url).pathname };
          return refuse("refused", `${reqHost} answered with ${check}'s check whether a person is there, not the page — strom asks it nothing more this way`);
        }
        if (check)
          log(`${new URL(h.url).hostname} answered with ${check}'s check whether a person is there, not the page — it gives its pages to a real browser only: "browser": {"pages": true} (the contract, section 5)`);
        const answer = { id, status: res.status, type: res.contentType, headers: Object.fromEntries(Object.entries(res.headers).map(([k, v]) => [k, clean(v)])), url: clean(res.url) };
        if (typeof h.save === "string" && h.save) {
          const file = path.join(workDir, safeName(h.save));
          writeInto(file, res.body);
          // an image's size from its header: a connector sees a thumbnail or a placeholder before it gives it as the image
          send({ ...answer, file, bytes: res.body.length, ...sizeOf(res.body) });
        } else if (res.body.length > TEXT_MAX) {
          refuse("too-big", `an answer of ${res.body.length} bytes is too big as text — ask with "save"`);
        } else send({ ...answer, text: clean(res.body.toString("utf8")) });
      } catch (err) {
        if (!(err instanceof NetError)) throw err;
        // a refusal: why, and the limiter's advice with it (the agent reads it with what strom fetch says next)
        const refusal = (err.failure === "refused" && (err.status === 401 || err.status === 403)) || (err.failure === "blocked" && !!err.refusedKind) || err.failure === "robots";
        // a limit used up, or a host left alone for a while (silence, "slow down"): when to try again — exit 7
        if (!refusal && err.until !== undefined && err.until < REFUSED_FOREVER && (err.failure === "cap" || err.failure === "blocked" || err.failure === "silent" || err.failure === "refused")) {
          report.later = err.until;
          if (err.failure !== "cap") report.laterDown = err.host;
        }
        if (refusal)
          report.refused = {
            host: err.host,
            ...(URL.canParse(h.url) && new URL(h.url).hostname === err.host ? { origin: new URL(h.url).origin } : {}),
            ...(err.refusedKind ? { kind: err.refusedKind } : {}),
            ...(err.status !== undefined ? { status: err.status } : {}),
            ...(err.until !== undefined ? { until: err.until } : {}),
            ...(err.robots ? { robots: err.robots } : {}),
            ...(err.hint ? { hint: err.hint } : {}),
            now: err.failure === "refused",
          };
        // an answer that did not come whole: the archive answers — the images after this one are still worth asking for
        if (err.cut && err.cut !== "stopped") report.cut = err.cut;
        const down = outage(err);
        if (down) report.down = down;
        // every refusal ends the run: nothing more goes to an archive that said no, or went silent
        refuse(err.failure, clean(err.message));
      }
      return;
    }
    log(`unknown message: ${line.slice(0, 200)}`);
  };
  const code = await exited;
  await queue;
  lines.close();
  // its hosts let go: a fetch in the background goes on at once
  if (!opts.background) releaseForeground();
  if (code && !report.stopped) report.stopped = `the connector ended with code ${code}${stderr.trim() ? `: ${stderr.trim().split("\n").slice(-3).join(" | ")}` : ""}`;
  return report;
}
