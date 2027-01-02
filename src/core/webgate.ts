// What an archive's terms let an agent's own web tools do on its site (the tree's hook before each web fetch, core/web.ts;
// strom net web --check for the agents without a hook): the same level as strom's own requests (core/terms.ts
// archiveLevel), with what strom read of the host — its robots.txt, a refusal of strom's client — and never a request
// of its own. Read only: it fetches nothing (robots.txt neither), writes nothing.
//
//   · a host that refused strom's client, an archive whose terms forbid automated access: nothing — only the terms page
//     the person saw (strom's list of terms, the address kept when the person decided), HTML, at most TERMS_PER_DAY a
//     day, and /robots.txt of an archive whose terms forbid it (a host that refused strom is asked nothing again);
//   · an archive only a person's browser goes to (its robots.txt keeps automated tools off the whole site, or strom's
//     list says so): no web fetch at all — the person's browser with their permission, else by hand;
//   · a path its robots.txt keeps automated tools off — strom's groups, those of the agent's own tool (Claude Code's
//     WebFetch is Claude-User), else those for every robot, and the paths strom's list keeps off: refused, the line said
//     (robots.txt alone yields where strom's list says the terms expressly allow automated use and it names no AI agent);
//   · images of an archive that restricts automation, allows them by hand only or whose terms are not known: never
//     through a web tool — strom fetch (the person's permission, a person's pace), else by hand; its pages stay open;
//   · a failure reading what strom keeps of the host: refused where strom's list says the archive forbids automation
//     or a refusal is kept (D8), else as if nothing were known.
//
// The agent's browser (Claude in Chrome's navigate, strom net web --check --browser) goes by browserGate: the same,
// except that an archive only a person's browser goes to, and the images of one that restricts automation, open to it
// as the archive's level and the person's permission "through the browser" let them — at a person's pace.

import path from "node:path";
import type { Env } from "./paths.ts";
import { allows, archiveLevel, archivesMode, autoReason, ownHandSaid, keyHost, loadArchives, termsFor, termsOpen, wayOf, type ArchiveLevel, type ConnectorLike } from "./terms.ts";
import { AGENT_TOOL_TOKENS, clock, hostAllowed, hostState, REFUSED_FOREVER, robotsYields, toolRobotsVerdict, type RobotsState } from "./net.ts";
import { archiveOfPage, browserDisallow, knownDisallow } from "./knownterms.ts";
import { agentBrowserAdvice, browserState, handOnlyReason, signedArchive } from "./browserhelp.ts";
import { listConnectors } from "./connector.ts";
import { metricsDir, termsPagesToday } from "./metrics.ts";
import { coversOf, coversWork, type Signed } from "./signed.ts";
import { settingsTrust } from "./trust.ts";
import { loadSaves } from "./browser.ts";
import type { Tree } from "./tree.ts";
import type { RecordSet, Task } from "./model.ts";

/** The terms page of a forbidden or refusing archive: at most this many times a day through an agent's web tools. */
export const TERMS_PER_DAY = 3;

export type GateWhy = "refused" | "forbidden" | "browser" | "robots" | "images" | "terms-limit" | "terms-kind";

export interface WebGate {
  /** The web fetch may go (the hook's pace, count and thresholds still hold). */
  allow: boolean;
  /** Why not; or "terms": the one page of a closed archive let through. */
  why?: GateWhy | "terms" | "robots.txt";
  /** For the agent: why, and the way on. */
  reason?: string;
  host: string;
  url: string;
  level?: ArchiveLevel;
  /** The robots.txt line that keeps the agent's tool off the path (`list`: a path of strom's list, the site's robots.txt says nothing of it). */
  robots?: { line: string; path: string; list?: true };
  /** The host is left alone now (a refusal, its limit): until when. */
  blocked?: { until: number; reason?: string };
  /** The terms pages of the host read today through the web tools (a closed archive). */
  termsToday?: number;
  /** Through a person's browser (browserGate): at a person's pace (terms.ts humanPace), the slower of it and the host's. */
  human?: true;
  /** Open for the person's consent to the images of an archive by hand alone (core/signed.ts): this page, nothing done on it but the save. */
  consent?: true;
}

/** An address of an image (or a scan's file): what an archive's images are, never a page. */
export function imageUrl(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  const p = decodeURIComponent(u.pathname).toLowerCase();
  if (/\.(jpe?g|png|gif|tiff?|webp|jp2|j2k|bmp|heic|heif|avif|djvu?)$/u.test(p)) return true;
  // the IIIF Image API: …/<region>/<size>/<rotation>/<quality>.<format>
  return /\/(full|square|\d+,\d+,\d+,\d+|pct:[^/]+)\/[^/]+\/!?\d+\/(default|color|gray|bitonal|native)\.[\p{L}\p{N}]+$/u.test(p);
}

/** Not a page of HTML by its address: a file of another kind (an image, a PDF, an archive of files). */
function fileUrl(url: string): boolean {
  try {
    return imageUrl(url) || /\.(pdf|zip|tar|gz|7z|rar|xml|json|csv|txt|mp3|mp4|wav)$/u.test(decodeURIComponent(new URL(url).pathname).toLowerCase());
  } catch {
    return true;
  }
}

/** Two addresses of the same page: scheme aside, the same host, path (a trailing slash aside) and query. */
function samePage(a: string, b: string): boolean {
  try {
    const x = new URL(a);
    const y = new URL(b);
    const p = (u: URL) => u.pathname.replace(/\/+$/u, "") || "/";
    return x.hostname.toLowerCase() === y.hostname.toLowerCase() && p(x) === p(y) && x.search === y.search;
  } catch {
    return false;
  }
}

/**
 * The terms pages of a host an agent may read on a closed archive (S2): strom's list of terms (its terms and its terms
 * page), the address kept when the person decided (their permission's record, a connector's reading the person
 * accepted or strom took over) — never an address a connector names now, which an agent may write.
 */
export function termsPages(env: Env, host: string, keyed: string): string[] {
  const out = new Set<string>();
  for (const h of [host, keyed]) {
    const k = termsFor(env, h);
    if (k?.terms && k.quoteFrom !== "robots") out.add(k.terms);
    if (k?.termsPage) out.add(k.termsPage);
  }
  if (settingsTrust(env).verified) {
    const rec = loadArchives(env).archives[keyed];
    if (rec?.terms) out.add(rec.terms);
    for (const s of Object.values(rec?.seen ?? {})) if (s.terms && (s.by === "person" || s.by === "takeover")) out.add(s.terms);
  }
  return [...out];
}

/** The connector of the plugins folder for a host (one whose hosts take it): its reading counts in the level. */
function connectorOf(shared: string | undefined, env: Env, host: string): ConnectorLike | undefined {
  if (!shared) return undefined;
  return listConnectors(shared, env).find((c) => hostAllowed(host, c.manifest.hosts));
}

/** "the terms of X (address)", or the host, for the agent. */
const archiveText = (a: ArchiveLevel | undefined, host: string) => `${a?.title && a.title !== host ? `${a.title} (${host})` : host}`;

/**
 * The way on when a site gives the agent's web tools nothing: another way to the same records first, the search
 * recorded, and only when the source stays necessary a task for the person to check the site.
 */
export function otherWay(host: string, url: string, task?: string): string {
  return (
    `First another way to the same records: another archive or fonds of the jurisdiction, the parish, an index, secondary sources (strom recordset list --place <place>, strom place show <place>, strom repo list); ` +
    `record the search: strom search add "<what was looked for>" --method web --result inconclusive --note "${host}: <why it gave nothing>"; ` +
    `only if this source stays necessary for the task: strom task wait ${task ?? "T…"} --check ${url} --on "<what the person checks there — impersonal, in the research language>". ` +
    "Never round it (curl, a script, another tool, the browser, another address of the same server)."
  );
}

/**
 * At the research of a house, an archive the person decided nothing about yet: its source waits for that decision (it was
 * taken for one by hand for good) — left on the list, no step by hand. Any other task: as ever (`otherwise`).
 */
function undecided(tree: Tree | undefined, task: string | undefined, a: ArchiveLevel, otherwise: string): string {
  if (a.permission || !tree || !task || !tree.get<Task>(task)?.origin.startsWith("house:")) return otherwise;
  return `${otherwise.startsWith(",") ? ". " : ""}Nobody decided about it yet: it waits for the person's decision and is not by hand for good. A source of the house there: no step by hand for it (strom house add manual), no other way to it — go through the others, put its ID into --left at the end (the next task of the house takes it once the person decides) and say in your last words that it waits.`;
}

/** The book of the task (its `where`, else the research's book at that address) on a host: named in the advice, not B…. */
export function bookOn(tree: Tree | undefined, task: string | undefined, host: string, url: string): string {
  if (!tree) return "B…";
  const onHost = (b: RecordSet) => {
    if (!b.url || b.retracted || b.mergedInto) return false;
    try {
      const h = new URL(b.url).hostname.toLowerCase();
      return h === host || h.endsWith(`.${host}`) || host.endsWith(`.${h}`);
    } catch {
      return false;
    }
  };
  const t = task ? tree.get<Task>(task) : undefined;
  const own = (t?.where ?? []).map((w) => tree.get<RecordSet>(w)).filter((b): b is RecordSet => !!b && b.type === "recordset" && onHost(b));
  if (own.length === 1) return own[0]!.id;
  const at = tree.list<RecordSet>("recordset").filter((b) => onHost(b) && samePage(b.url!, url));
  return at.length === 1 ? at[0]!.id : "B…";
}

/**
 * What strom would let an agent's own web tool fetch now at an address, and why: read only. `agent`: whose tool (its
 * robots.txt token); none: every tool strom knows (the strictest). `runner`: the agent whose browser the way on names
 * (strom net web --check run by it), else `agent`.
 */
export function webGate(o: { env: Env; tree?: Tree; url: string; shared: string | undefined; agent?: string; task?: string; now?: number; runner?: string }): WebGate {
  let u: URL;
  try {
    u = new URL(o.url);
  } catch {
    return { allow: true, host: "", url: o.url };
  }
  const host = u.hostname.toLowerCase().replace(/\.$/u, "");
  const now = o.now ?? Date.now();
  const dir = netDirOf(o.shared, o.tree);
  const target = `${u.pathname}${u.search}`;
  const robotsTxt = u.pathname === "/robots.txt" && !u.search;
  const base = { host, url: o.url };
  let a: ArchiveLevel;
  let keyed = host;
  try {
    const c = archiveOfPage(o.url) ? undefined : connectorOf(o.shared, o.env, host);
    keyed = keyHost(c, o.url);
    a = archiveLevel(o.env, { ...(c ? { connector: c } : {}), url: o.url, ...(o.tree ? { tree: o.tree } : {}), readOnly: true, ...(dir ? { net: dir } : {}) });
  } catch {
    // D8: what strom keeps cannot be read — a closed archive stays closed
    let closed = termsFor(o.env, host)?.level === "forbidden";
    try {
      closed ||= Object.values(loadArchives(o.env).archives).some((r) => r.refused?.host === host);
    } catch {
      closed = true;
    }
    if (!closed || robotsTxt) return { allow: true, ...base };
    return { allow: false, why: "refused", ...base, reason: `strom: what strom keeps of ${host} cannot be read, and its archive does not let automated tools in — nothing goes to it through your web tools either. ${otherWay(host, o.url, o.task)}` };
  }
  const name = archiveText(a, host);
  // an archive by hand whose images the person let the agent's browser save, one by one, for its task (core/signed.ts):
  // closed to a web fetch as before, only the way on is that one
  const out = (g: Omit<WebGate, "host" | "url" | "level">): WebGate => ({ ...g, ...(a.signed && !g.allow && g.reason && (g.why === "browser" || g.why === "images" || g.why === "robots") ? { reason: signedReason(o, a, name, bookOn(o.tree, o.task, host, o.url)) } : {}), ...base, level: a });
  // closed: refused strom's client, or its terms forbid automated access — its terms page and robots.txt only
  if (a.refused || a.level === "forbidden") {
    // (a host that refused strom's client gets nothing at all, its robots.txt neither: never asked again after a refusal)
    if (robotsTxt && !a.refused) return out({ allow: true, why: "robots.txt" });
    const why = a.refused ? "refused" : "forbidden";
    const head = a.refused
      ? `strom: ${host} refused strom's client — the site does not let automated tools in (${a.refused.until && a.refused.until < REFUSED_FOREVER ? `until ${clock(a.refused.until)}` : "until the person lifts it: strom allow host " + a.refused.host + " --unblock — the person's, never yours"}); nothing goes to it through your web tools or a browser either.`
      : `strom: the terms of ${name} allow no automated access${a.terms ? ` (${a.terms})` : ""} — nothing goes to it through your web tools or a browser either.`;
    if (termsPages(o.env, host, keyed).some((p) => samePage(p, o.url))) {
      if (fileUrl(o.url)) return out({ allow: false, why: "terms-kind", reason: `${head} Only its terms page as a page of text — not this file. ${otherWay(host, o.url, o.task)}` });
      const n = o.tree ? termsPagesToday(o.tree.root, host, now) : 0;
      if (n >= TERMS_PER_DAY) return out({ allow: false, why: "terms-limit", termsToday: n, reason: `${head} Its terms page was read ${n} times today already (at most ${TERMS_PER_DAY}). ${otherWay(host, o.url, o.task)}` });
      return out({ allow: true, why: "terms", termsToday: n });
    }
    return out({ allow: false, why, reason: `${head} ${otherWay(host, o.url, o.task)}` });
  }
  // only a person's browser goes there: no web fetch at all (its robots.txt itself aside)
  if (a.browserOnly) {
    if (robotsTxt) return out({ allow: true, why: "robots.txt" });
    const book = bookOn(o.tree, o.task, host, o.url);
    const by = a.browserOnly.by === "robots" ? `its robots.txt keeps automated tools off the whole site ("${a.browserOnly.line ?? "Disallow: /"}")` : a.browserOnly.by === "check" ? `it checks whether a person is there${a.browserOnly.line ? ` (${a.browserOnly.line})` : ""}` : "strom's list of archives' terms says only a person's browser goes there";
    // by hand only (its terms, the person's word, or a path strom's list keeps every automated tool off): the agent's
    // browser neither — no permission that could help
    const known = browserDisallow(o.url);
    const listed = known.length > 0 && !toolRobotsVerdict({ at: 0, status: 200, groups: [{ agents: ["*"], allow: [], disallow: known }] }, target, []).allowed;
    const hand = ownHandSaid(a);
    if (hand) return out({ allow: false, why: "browser", reason: handOnlyReason(hand, name, o.task, book, otherWay(host, o.url, o.task)) });
    // strom's default there is the browser, only none is here for this agent: said as it is (what would bring it)
    if (!listed && a.auto?.why === "no-browser" && !a.permission)
      return out({ allow: false, why: "browser", reason: `strom: ${name} lets automated tools in only through a person's browser — ${by}: no web fetch. ${throughBrowser(o, a, book)} ${otherWay(host, o.url, o.task)}` });
    if (wayOf(a) === "manual" || listed)
      return out({
        allow: false,
        why: "browser",
        reason:
          `strom: ${name} lets automated tools in only through a person's browser — ${by} — and ${listed && wayOf(a) !== "manual" ? `strom's list of archives keeps every automated tool off ${target}` : a.permission === "manual" ? "the person chose its images by hand" : `nobody decided for it, so by hand (${autoReason(a.auto!.why)}; the person alone changes it: strom allow archive ${a.host} --way browser)`}: no web fetch, not through your browser either. ` +
          `The person saves what is needed by hand: strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>" (strom makes the inbox folder they go into; saved there, they bring the task back by themselves). ${otherWay(host, o.url, o.task)}`,
      });
    // the person allowed it "through the browser" already (or its level lets a browser in): the way on is the agent's
    // browser as it is here, never a permission that already stands (found in the K045 simulation, 20 November 2026)
    if (allows(a, imageUrl(o.url) ? "images" : "pages", "browser").ok)
      return out({ allow: false, why: "browser", reason: `strom: ${name} lets automated tools in only through a person's browser — ${by}: no web fetch. ${throughBrowser(o, a, book)} ${otherWay(host, o.url, o.task)}` });
    return out({
      allow: false,
      why: "browser",
      reason:
        `strom: ${name} lets automated tools in only through a person's browser — ${by}: no web fetch. ` +
        `Its images through the person's browser only with their permission "through the browser" (strom allow archive ${a.host} --way browser — the person's, never yours)${undecided(o.tree, o.task, a, `, else the person saves what is needed by hand: strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>" (strom makes the inbox folder they go into; saved there, they bring the task back by themselves). ${otherWay(host, o.url, o.task)}`)}`,
    });
  }
  // the path its robots.txt keeps the agent's tool off (what strom read of it — never read here), and strom's list's paths
  let read: RobotsState | undefined;
  try {
    read = dir ? hostState(dir, host).robots : undefined;
  } catch {
    read = undefined;
  }
  // terms that expressly allow automated use: its robots.txt alone yields, unless it names AI agents (core/net.ts)
  if (robotsYields(read, termsOpen(o.env, host))) read = undefined;
  const known = knownDisallow(host);
  const robots: RobotsState | undefined = known.length ? { at: read?.at ?? 0, status: read?.status ?? 200, groups: [...(read?.groups ?? []), { agents: ["*"], allow: [], disallow: known }], ...(read?.tools ? { tools: read.tools } : {}) } : read;
  const tokens = o.agent ? (AGENT_TOOL_TOKENS[o.agent] ?? []) : Object.values(AGENT_TOOL_TOKENS).flat();
  const v = toolRobotsVerdict(robots, target, tokens);
  if (!v.allowed) {
    // a path strom's list alone keeps off is never said to be the site's robots.txt's
    const list = known.length > 0 && toolRobotsVerdict(read, target, tokens).allowed;
    return out({
      allow: false,
      why: "robots",
      robots: { line: v.line!, path: target, ...(list ? { list: true as const } : {}) },
      reason: `strom: ${list ? `strom's list of archives keeps automated tools off ${target} of ${host}` : `${host}/robots.txt keeps automated tools off ${target}`} ("${v.line}") — not through your web tools either. ${otherWay(host, o.url, o.task)}`,
    });
  }
  // images of an archive that restricts automation, keeps them by hand, or whose terms are not known: never a web tool's
  if (a.level !== "allowed" && imageUrl(o.url)) {
    const book = bookOn(o.tree, o.task, host, o.url);
    const way =
      a.level === "manual" || wayOf(a) === "manual"
        ? `its images by hand only${a.level !== "manual" && a.auto ? ` (${autoReason(a.auto.why)})` : ""}: strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>"`
        : `its images through strom fetch with its connector, at a person's pace${wayOf(a) || archivesMode(o.env) !== "ask" ? "" : " once the person allowed it (strom fetch asks them)"}, else by hand: strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "…"`;
    return out({ allow: false, why: "images", reason: `strom: ${name} — ${a.level === "unknown" || a.termsUnknown ? "its terms are not known" : a.level === "manual" ? "its terms allow its images by hand only" : "its terms restrict automated downloading"}: no image of it through your web tools; ${way}. Its pages stay open to the web fetch tool.` });
  }
  const blocked = hostBlocked(dir, host, now);
  return out({ allow: true, ...(blocked ? { blocked } : {}) });
}

/**
 * The way on at an archive only a person's browser goes to that the person allowed "through the browser" (or whose
 * level lets a browser in): the browser of the agent running this as it is here — Claude Code with Claude in Chrome,
 * Codex with strom's hooks confirmed: through it, page by page at a person's pace; without the extension, or an agent
 * whose browser strom does not keep: the person's hand (browserhelp.ts agentBrowserAdvice). No agent known: the
 * browser of an agent strom keeps.
 */
function throughBrowser(o: { env: Env; tree?: Tree; url: string; agent?: string; task?: string; runner?: string }, a: ArchiveLevel, book: string): string {
  const said = a.permission === "browser" ? `The person allowed it "through the browser"` : a.auto?.way === "browser" || a.auto?.why === "no-browser" ? `Strom's default way there is the browser (the person decided nothing)` : `Its terms let a browser in`;
  const check = `strom net web --check ${o.url} --browser`;
  const agent = o.runner ?? o.agent;
  if (!agent) return `${said}: through the browser of an agent strom keeps (Claude Code with Claude in Chrome), one page at a time at a person's pace — ${check} says what opens.`;
  const archive = { host: a.host, ...(a.title ? { title: a.title } : {}), permitted: true };
  const advice = agentBrowserAdvice(o.env, agent, archive, o.task, book, true, o.tree?.root);
  if (browserState(o.env, agent, o.tree?.root).state !== "ready") return `${said}, but ${advice}`;
  return `${said}: not your web fetch, but your browser — its pages one at a time at a person's pace (${check} says what opens); its images ${advice}`;
}

/** What is let in at an archive with the person's consent to its images (ArchiveLevel.signed), for the agent: that, and nothing else. */
function signedReason(o: { env: Env; tree?: Tree; url: string; agent?: string; task?: string; runner?: string }, a: ArchiveLevel, name: string, book: string): string {
  const agent = o.runner ?? o.agent;
  if (coversWork(a.signed)) {
    const why = !o.task ? "only for the task of an open session, and none is open (strom session start T…)" : fileUrl(o.url) && !imageUrl(o.url) ? "a file of data, not a page" : "not through a web fetch";
    return `strom: ${name} — not this address so: ${why}. The person let your browser work there for the task at hand as they would themselves: search, open a page or a sheet, save the image it shows — one step after another at a person's pace, nothing ahead, no web fetch. ${agentBrowserAdvice(o.env, agent, signedArchive(a), o.task, book, true, o.tree?.root)}`;
  }
  const only = `strom: ${name} — not this address: the person let your browser save the images the task needs there, one after another at a person's pace, and nothing else (no web fetch, no catalogue, no paging through the book; the page strom media save gave and the address of the task's book alone).`;
  const save = `strom media save ${o.task ?? "T…"} --image <n> --recordset ${book} --at <the archive's page of that image>`;
  if (!agent) return `${only} An image of the task: ${save}.`;
  if (browserState(o.env, agent, o.tree?.root).state !== "ready") return `${only} ${agentBrowserAdvice(o.env, agent, signedArchive(a), o.task, book, true, o.tree?.root)}`;
  return `${only} An image of the task: ${save}, then as it says. Never the archive's other pages for it; the page's address not known: the person saves it by hand (strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>").`;
}

/**
 * Whether an address is one that the consent to an archive opens to the agent's browser (spec 206 B8): the page of an
 * image the task asked for through strom media save (`image`: it asks now; else as its record says, not taken yet), or
 * the address of a book the task works in. The image files a page loads come with it; nothing else of the archive does —
 * unless the consent covers a person's whole work there (spec 211): then any page or sheet of it for the task ("page"),
 * never a file of data.
 */
function openedBySigned(o: { tree?: Tree; url: string; task?: string; image?: boolean; now?: number }, signed: Signed): "image" | "book" | "page" | undefined {
  if (!o.tree || !o.task) return undefined;
  if (o.image) return "image";
  const { tree, task } = o;
  try {
    if (loadSaves(tree.root).some((r) => r.task === task && r.taken === undefined && (r.until ?? Infinity) > (o.now ?? Date.now()) && samePage(r.url, o.url))) return "image";
    const book = (tree.get<Task>(task)?.where ?? []).some((w) => {
      const b = tree.get<RecordSet>(w);
      return b?.type === "recordset" && !b.retracted && !!b.url && samePage(b.url, o.url);
    });
    if (book) return "book";
    return coversOf(signed).includes("pages") && (imageUrl(o.url) || !fileUrl(o.url)) ? "page" : undefined;
  } catch {
    return undefined;
  }
}

/** The host left alone now (a refusal, its limit used up), as the limiter keeps it: until when, and why. */
export function hostBlocked(dir: string | undefined, host: string, now: number): WebGate["blocked"] {
  try {
    const s = dir ? hostState(dir, host) : undefined;
    if (s?.blockedUntil && s.blockedUntil > now) return { until: s.blockedUntil, ...(s.reason ? { reason: s.reason } : {}) };
    if (s?.waitUntil && s.waitUntil > now) return { until: s.waitUntil, reason: "its limit is used up" };
  } catch {
    // what strom keeps of it cannot be read: nothing known against it here (the limiter puts it right)
  }
  return undefined;
}

/** The limiter's folder of the hosts: the shared one's, else the tree's own beside its metrics. */
export function netDirOf(shared: string | undefined, tree: Tree | undefined): string | undefined {
  return shared ? path.join(shared, "net") : tree ? path.join(metricsDir(tree.root), "net") : undefined;
}

/**
 * A path its robots.txt keeps programs off, where strom's own way straight to the images ended at it and the way there
 * is a person's browser now (spec 205 K2.1): open to it — never where robots.txt says so to an AI tool by name.
 */
function turnedByRobots(o: Parameters<typeof webGate>[0], g: WebGate): boolean {
  const a = g.level!;
  if (a.shut?.why !== "robots" || wayOf(a) !== "browser") return false;
  const dir = netDirOf(o.shared, o.tree);
  try {
    const read = dir ? hostState(dir, g.host).robots : undefined;
    const named = (read?.groups ?? []).filter((x) => !x.agents.includes("*"));
    if (!read || !named.length) return true;
    const u = new URL(o.url);
    return toolRobotsVerdict({ ...read, groups: named }, `${u.pathname}${u.search}`, Object.values(AGENT_TOOL_TOKENS).flat()).allowed;
  } catch {
    return false;
  }
}

/**
 * What strom would let the agent's browser (Claude in Chrome's navigate) open now at an address, and why: read only.
 * The web fetch's gate (webGate) on the route of a person's browser — a closed archive, a refusal of strom's client, a
 * path its robots.txt keeps automated tools off stay closed; an archive only a person's browser goes to, and the images
 * of one that restricts automation, open only as the archive's level and the person's permission let the browser
 * (terms.ts allows, route "browser": the permission "through the browser"), at a person's pace (`human`).
 */
export function browserGate(o: Parameters<typeof webGate>[0] & { /** strom media save asks for this page now: the page of an image of the task. */ image?: boolean }): WebGate {
  const g = webGate(o);
  // an archive by hand with the person's consent to its images: the task's own pages alone, over what its robots.txt and
  // strom's list keep off for everything else — anything more of it is as without the consent
  const by = g.level?.signed && allows(g.level, "images", "browser", g.level.signed).ok ? openedBySigned(o, g.level.signed) : undefined;
  // (a page open there without it stays as it is)
  if (g.level && by && !(by === "page" && g.allow)) {
    const blocked = hostBlocked(netDirOf(o.shared, o.tree), g.host, o.now ?? Date.now());
    return { allow: true, host: g.host, url: g.url, level: g.level, human: true, ...(by === "image" || !g.allow ? { consent: true } : {}), ...(blocked ? { blocked } : {}) };
  }
  if (g.allow || !g.level || (g.why !== "browser" && g.why !== "images" && !(g.why === "robots" && turnedByRobots(o, g)))) return g;
  const a = g.level;
  const image = imageUrl(o.url);
  const may = allows(a, image ? "images" : "pages", "browser");
  const name = archiveText(a, g.host);
  // by hand only: the web fetch's answer says so already (no permission that could help)
  if (!may.ok && may.why === "manual") return g;
  // the paths strom's list keeps off stay off, before any permission (none could open them)
  let u: URL;
  try {
    u = new URL(o.url);
  } catch {
    return g;
  }
  const target = `${u.pathname}${u.search}`;
  const known = browserDisallow(o.url);
  if (known.length) {
    const v = toolRobotsVerdict({ at: 0, status: 200, groups: [{ agents: ["*"], allow: [], disallow: known }] }, target, []);
    if (!v.allowed)
      return { ...g, why: "robots", robots: { line: v.line!, path: target, list: true }, reason: `strom: strom's list of archives keeps automated tools off ${target} of ${g.host} ("${v.line}") — not through the browser either. ${otherWay(g.host, o.url, o.task)}` };
  }
  if (!may.ok) {
    if (g.why === "images" || g.why === "robots") return g;
    const book = bookOn(o.tree, o.task, g.host, o.url);
    return {
      ...g,
      reason:
        `strom: ${name} lets automated tools in only through a person's browser, and the person has not allowed it "through the browser" (strom allow archive ${a.host} --way browser — the person's, never yours): not through the browser either. ` +
        `${undecided(o.tree, o.task, a, `Else the person saves what is needed by hand: strom task wait ${o.task ?? "T…"} --images ${book}:<numbers> --on "<the book, its link, which images — impersonal, in the research language>". ${otherWay(g.host, o.url, o.task)}`)}`,
    };
  }
  const blocked = hostBlocked(netDirOf(o.shared, o.tree), g.host, o.now ?? Date.now());
  const rest: WebGate = { ...g };
  delete rest.why;
  delete rest.reason;
  return { ...rest, allow: true, ...(a.browserOnly || may.human ? { human: true as const } : {}), ...(blocked ? { blocked } : {}) };
}
