// The terms of archives strom ships (assets/archives.json): a curated list of hosts with the level their published
// terms give automated access, the address of the terms and the sentence quoted, checked on a day said. A level from
// the list is a confirmed one — a connector's "allowed" there needs no person's word, a connector taken over there no
// confirmation — and still the strictest of all that is known holds (core/terms.ts). Besides the level an entry may
// give a pace (a site's Crawl-delay: only ever slower), paths no automated request takes (its robots.txt, kept here
// as well), an archive only a person's browser goes to, a note of what the level covers (for the agent), and whether
// the terms quoted expressly allow automated use (`automatedUse`: then a Disallow of the site's robots.txt alone
// yields, carefully — core/net.ts robotsYields; the paths kept here never do).
// Read by core/terms.ts (the levels) and core/net.ts (the pace, the paths) — nothing of either is imported here.

import { assetPath } from "./assets.ts";
import { readJsonIfExists } from "./json.ts";

/** A level as the list gives it (unknown: the terms not found — as restricted). */
export type KnownLevel = "allowed" | "restricted" | "manual" | "forbidden" | "unknown";
export const KNOWN_LEVELS: readonly KnownLevel[] = ["allowed", "restricted", "manual", "forbidden", "unknown"];
const RANK: Record<KnownLevel, number> = { allowed: 0, unknown: 1, restricted: 1, manual: 2, forbidden: 3 };

export interface KnownTerms {
  /** A host, or a site with its subdomains. */
  host: string;
  level: KnownLevel;
  name?: string;
  terms?: string;
  quote?: string;
  /**
   * Where the quote is from when not the terms at `terms`: robots, the site's robots.txt (its address `terms`), not its
   * terms of use; reply, the archive's written reply to strom's author on the day `replied` — not public terms, so never
   * said as terms nor with an address (`terms`, when given, is a public page of its own), and it never opens automated
   * use (openByTerms). Both said so to the person.
   */
  quoteFrom?: "robots" | "reply";
  /**
   * The day of the archive's written reply the entry follows: with quoteFrom reply the reply quoted; without it the
   * quote stays its public terms at `terms`, which the reply named (said as its terms).
   */
  replied?: string;
  /** The terms page itself, where `terms` is the robots.txt (what it says: termsPageSays). */
  termsPage?: string;
  checked?: string;
  /** The archive lets automated tools in only through a person's browser (no direct request at all). */
  browserOnly?: boolean;
  /** The slowest pace the site asks (its Crawl-delay): a floor of every pace strom keeps there. */
  pace?: { minIntervalMs?: number };
  /** Paths no automated request takes (robots.txt syntax), whatever strom reads of its robots.txt. */
  disallow?: string[];
  /**
   * Where the archive's own pages are when they lie on a host it shares with another service (host and path, a prefix:
   * "ags.example.org/archive/"): such an address is this archive's — its level, its way, the person's word —, not the
   * host's (archiveOfPage). Only through a browser: a direct request keeps to the paths each host's `disallow` says.
   */
  pagesAt?: string[];
  /** What the level covers (for the agent): "catalogue only", "public-domain works through the API". */
  scope?: string;
  /** The site's own search, an address the agent's web tools fetch as given ({q} the words, {from} {to} the years, {pid} an item found). */
  search?: KnownSearch[];
  /**
   * strom takes nothing of it by default: its images by the person's hand, until the person decides otherwise for it
   * (core/terms.ts autoWay). consent — its terms want the archive's own consent before any use; ai — it names AI tools
   * it does not let in. `says`: the words it rests on, as the entry quotes them. Not a level: the person's permission
   * opens it as before, and a strom that does not know the field asks.
   */
  byDefault?: { way: "manual"; why: "consent" | "ai" | "account"; says: string };
  /**
   * The archive the host belongs to: a key that never changes between releases (ARCHIVE_KEY). Hosts with the same key
   * are one archive to the person — only where their level and their quote are the same; an image server (`imagesFrom`)
   * belongs to the archive whose viewer shows it. None: the host is an archive of its own.
   */
  archive?: string;
  /**
   * What the archive's main quote (refusalQuote) refuses — only with a quote word for word; none: what it says word for
   * word was not read, and nothing may be built on it. all — every automated tool, or any use without its consent;
   * ai — AI tools, their names word for word from the quote ([]: AI tools in general, none named); slow — one image
   * after another slowly too; humanCheck — the site checks whether a person is there; selectedOnly — only selected
   * images, never the whole.
   */
  refuses?: { all?: true; ai?: string[]; slow?: true; humanCheck?: true; selectedOnly?: true };
  /** A second thing the archive said, beside its main quote, word for word: at most two. Nothing is decided by it. */
  more?: SaidMore[];
  /** What its robots.txt said when it was checked. */
  robots?: string;
  /**
   * The addresses the archive had before (an entry of its own each, for the links written down): one archive to the
   * person — what was decided of it there and restricts holds here too, until the person decides here
   * (core/terms.ts decidedBefore).
   */
  movedFrom?: string[];
  /**
   * The hosts its viewer shows its images from (an image server of its own). One the list keeps every automated tool
   * off whole (`disallow` "/") makes the archive's images the person's by hand: the entry's level is "manual" then —
   * the agent's browser would ask that server for every image it shows (test/unit/known-terms.test.ts keeps it so).
   */
  imagesFrom?: string[];
  /**
   * Its terms (the quote, word for word, at `terms`) expressly allow automated use — open data, a licence for any use,
   * an interface for programs: a Disallow of its robots.txt alone yields (core/net.ts robotsYields), carefully — one
   * request after another, at least its Crawl-delay, strom's User-Agent, its limits and backoff as ever. Never a
   * robots.txt that names AI agents or strom, never the paths `disallow` keeps off. Optional: none, robots.txt holds.
   */
  automatedUse?: boolean;
  /**
   * What a person may download of a book by hand (spec 105: the offer to speed up the tasks of a book): offered — the
   * archive offers the whole book (a ZIP, a button); allowed — its terms or reply let the whole book be downloaded;
   * selected — only selected images, never a whole book nor a substantial part; never — nothing to offer. `says` word
   * for word from its terms (`terms`), its terms page (`termsPage`) or its reply (`reply`). None: the images the tasks
   * need, nothing more. `zip`: the whole book comes as one ZIP file; `login`: only to a person logged in to the
   * archive (an account of theirs) — each only where `says` says so (spec 105 K6.1). The person may have no such
   * download yet (a new account): their setting of the archive says so (core/wholebook.ts).
   */
  wholeBook?: { how: WholeBook; says: string; from: "terms" | "termsPage" | "reply"; zip?: boolean; login?: boolean };
  /**
   * The image number in the name of a file as the portal names it (.jp2) is the image × this (MZA: its viewer's file
   * …/0570.jp2 is image 57) — counted back when a folder of the inbox is taken; a .jp2 named so that is no multiple, not
   * taken. A file the person named by the number its viewer counts (57.jpg) is that image.
   */
  imageFileTimes?: number;
  /**
   * The page of one image in the portal's viewer, after the address of its book: {name} where the image's file name
   * goes, as the book's page lists the names (MZA: "?image={name}" — …/detail/4711?image=…-00010.jp2). For strom
   * recordset pages (1221): a book's list of images noted from its page in the agent's browser, each image's page from it.
   */
  imagePage?: string;
  /**
   * The paths of the site (a prefix, as /actapublica/) whose books `imagePage` names the images of — another viewer of
   * the same site (MZA's /aron/) names them otherwise. None: the whole site.
   */
  imagePaths?: string[];
  /**
   * The page of image n after its book's address alone, no list needed (1221): the address of the book's page on the
   * site with {id} where the book stands and {n} where the image's number does, the part from the last /, ?, # or &
   * before {n} left out of a book's address or not ("/d/{id}/{n}": the book /d/6767/1 or /d/6767, its image 83 /d/6767/83;
   * "/labsa/pdf/{id}#page={n}": a PDF, its page n). Only where the archive's viewer counts the images as its sources do.
   */
  imageAt?: string;
  /**
   * Paths of the site (a prefix, as /wiki/File:) whose address is the page of one file of its own, no book: a source
   * linking it links its image already (no list of images, no page of an image to tell).
   */
  filePages?: string[];
  /**
   * Paths of the site (a prefix) whose address is the download of an image's file (ARON's /api/aron/referencedfiles/:
   * the whole scan as a file, as the viewer's download button asks for it), no page a person opens: the image's page in
   * the viewer goes before it where strom knows it (a book's list of images, strom recordset pages).
   */
  downloadPaths?: string[];
  /**
   * The census records the host holds (spec 106): the years online, the area, a name index, how a household is found
   * there, the way for strom — never milder than the entry's level (test/unit/known-terms.test.ts keeps it so) —, what
   * its terms or pages say of them (word for word), the day the census part was read. For the agent's brief of a census
   * task (core/census.ts censusHoldings); nothing of the level comes from it.
   */
  census?: KnownCensus;
  /**
   * Paths of the site (a prefix, as /aron/) whose viewer strom media save does not know: the agent's browser reads its
   * images from the screen only, none is saved (spec 089 K1.2b — What waits says so beside "return to the agent").
   * Taken off the list once media save knows that viewer. Optional.
   */
  screenOnly?: string[];
  /** A test's own (STROM_ARCHIVES_FILE), not strom's. */
  extra?: boolean;
}

/** The key of an archive (KnownTerms.archive). */
export const ARCHIVE_KEY = /^[a-z0-9][a-z0-9-]{0,59}$/;

/** What an archive said beside its main quote; letter: its written reply on the day `checked`, no address. */
export interface SaidMore {
  kind: "letter" | "robots" | "terms";
  quote: string;
  checked?: string;
  url?: string;
}

/** The words an archive refuses with, where they are from, and what it said besides. */
export interface RefusalQuote extends SaidMore {
  refuses: NonNullable<KnownTerms["refuses"]>;
  more?: SaidMore[];
}

/**
 * The main quote of an archive that refuses something (KnownTerms.refuses) — undefined where the list knows none word
 * for word. Where the default way by hand stands on words of their own (`byDefault.says`: its robots.txt for ai, its
 * terms for consent), those are the main quote and the sentence of its terms goes beside them; a `quote` that holds
 * them already is given whole, alone.
 */
export function refusalQuote(k: KnownTerms): RefusalQuote | undefined {
  if (!k.refuses) return undefined;
  const checked = k.checked ? { checked: k.checked } : {};
  const own: SaidMore | undefined = !k.quote
    ? undefined
    : k.quoteFrom === "reply"
      ? { kind: "letter", quote: k.quote, ...(k.replied ? { checked: k.replied } : {}) }
      : { kind: k.quoteFrom === "robots" ? "robots" : "terms", quote: k.quote, ...checked, ...(k.terms ? { url: k.terms } : {}) };
  const by = k.byDefault && k.byDefault.why !== "account" ? k.byDefault : undefined;
  const apart = by && !k.quote?.includes(by.says);
  const main: SaidMore | undefined = !apart
    ? own
    : by.why === "ai"
      ? { kind: "robots", quote: by.says, ...checked, url: `https://${k.host}/robots.txt` }
      : { kind: "terms", quote: by.says, ...checked, ...(k.terms ? { url: k.terms } : {}) };
  if (!main) return undefined;
  const more = [...(apart && own ? [own] : []), ...(k.more ?? [])];
  return { ...main, refuses: k.refuses, ...(more.length ? { more } : {}) };
}

/**
 * The way for strom to census records at a host, mildest first: agent — the agent itself; slow — one record at a time;
 * by-hand — the person saves the sheet (mostly a screenshot); link — only a link and a task for the person.
 */
export const CENSUS_WAYS = ["agent", "slow", "by-hand", "link"] as const;
export type CensusWay = (typeof CENSUS_WAYS)[number];

export interface KnownCensus {
  years?: number[];
  area?: string;
  nameIndex?: boolean;
  /** How a household is found there: place, street, house, name. */
  search?: string[];
  how: CensusWay;
  says?: string;
  checked?: string;
}

/** The mildest way to census records an entry's level allows (core/census.ts and the list's test). */
export function censusWayFloor(k: Pick<KnownTerms, "level" | "browserOnly">): CensusWay {
  if (k.level === "forbidden") return "link";
  if (k.level === "manual" || k.browserOnly) return "by-hand";
  if (k.level === "allowed") return "agent";
  return "slow";
}

/** What a person may download of a book by hand, as an archive's terms say (KnownTerms.wholeBook). */
export type WholeBook = "offered" | "allowed" | "selected" | "never";

export interface KnownSearch {
  what: string;
  url: string;
}

/**
 * The hosts whose "allowed" came from a test's own list (STROM_ARCHIVES_FILE: this computer only): core/net.ts resolves
 * them again before each request and asks them only while every address is this computer's. `lookup` stands for the
 * system's resolver in a test.
 */
export const loopbackGuard: { hosts: Set<string>; lookup?: (host: string) => string[] } = { hosts: new Set() };

export const bare = (h: string) => h.replace(/^\*\./, "").toLowerCase();

export function within(host: string, of: string): boolean {
  const h = host.toLowerCase();
  const o = bare(of);
  return h === o || h.endsWith(`.${o}`);
}

export function readPack(file: string): KnownTerms[] {
  try {
    const v = readJsonIfExists<{ archives?: unknown }>(file);
    if (!v || !Array.isArray(v.archives)) return [];
    return (v.archives as Record<string, unknown>[])
      .filter((a): a is KnownTerms & Record<string, unknown> => !!a && typeof a.host === "string" && !!a.host && KNOWN_LEVELS.includes(a.level as KnownLevel))
      .map((a) => ({ ...a, host: bare(a.host) }));
  } catch {
    return [];
  }
}

let shipped: KnownTerms[] | undefined;
/** strom's own list. */
export function shippedTerms(): KnownTerms[] {
  return (shipped ??= readPack(assetPath("archives.json")));
}

/**
 * How much stricter entry `b` is than `a` at the same rank (> 0: b): only a person's browser before a direct request,
 * restricted before unknown (it is known), a slower pace, then the more specific host (the archive's own entry before
 * its site's) — never the order of the list, so a site's entry above a host cannot lift what the host's own says.
 */
function stricterAtRank(a: KnownTerms, b: KnownTerms): number {
  const pace = (k: KnownTerms) => (typeof k.pace?.minIntervalMs === "number" && Number.isFinite(k.pace.minIntervalMs) ? k.pace.minIntervalMs : 0);
  return (
    Number(!!b.browserOnly) - Number(!!a.browserOnly) ||
    Number(b.level === "restricted") - Number(a.level === "restricted") ||
    pace(b) - pace(a) ||
    b.host.split(".").length - a.host.split(".").length
  );
}

/** The strictest of entries: the highest level, at the same level the stricter entry (stricterAtRank). */
export function strictestEntry(hits: KnownTerms[]): KnownTerms | undefined {
  if (!hits.length) return undefined;
  return hits.reduce((a, b) => (RANK[b.level] > RANK[a.level] || (RANK[b.level] === RANK[a.level] && stricterAtRank(a, b) > 0) ? b : a));
}

/**
 * By how much the image number in the name of a portal's .jp2 file is the image's (KnownTerms.imageFileTimes, strom's
 * own list: the most specific entry that says it), else undefined (the name's number is the image).
 */
export function imageFileTimesOf(host: string): number | undefined {
  const hit = shippedTerms()
    .filter((k) => within(host, k.host) && Number.isInteger(k.imageFileTimes) && k.imageFileTimes! > 1)
    .sort((a, b) => b.host.split(".").length - a.host.split(".").length)[0];
  return hit?.imageFileTimes;
}

/**
 * How the portal's viewer names the page of one image after its book's address (KnownTerms.imagePage: "?image={name}"),
 * the most specific entry that says it, else undefined (strom knows no list of a book's images there).
 */
export function imagePageOf(host: string, path = "/"): string | undefined {
  const hit = shippedTerms()
    .filter((k) => within(host, k.host) && typeof k.imagePage === "string" && k.imagePage.includes("{name}") && onPaths(path, k.imagePaths))
    .sort((a, b) => b.host.split(".").length - a.host.split(".").length)[0];
  return hit?.imagePage;
}

/** A path within one of the prefixes (none given: anywhere on the site). */
function onPaths(path: string, prefixes: readonly string[] | undefined): boolean {
  return !Array.isArray(prefixes) || prefixes.some((p) => typeof p === "string" && !!p && path.startsWith(p));
}

/** The archive's page of image n after its book's address alone (KnownTerms.imageAt), the most specific entry that says it. */
export function imageAtOf(host: string): string | undefined {
  const hit = shippedTerms()
    .filter((k) => within(host, k.host) && typeof k.imageAt === "string" && /^[/#?]/u.test(k.imageAt) && k.imageAt.endsWith("{n}") && k.imageAt.includes("{id}"))
    .sort((a, b) => b.host.split(".").length - a.host.split(".").length)[0];
  return hit?.imageAt;
}

/** Whether a site's path is the page of one file of its own, no book (KnownTerms.filePages). */
export function isFilePage(host: string, path: string): boolean {
  return shippedTerms().some((k) => within(host, k.host) && Array.isArray(k.filePages) && k.filePages.some((p) => typeof p === "string" && !!p && path.startsWith(p)));
}

/** The download paths of the hosts asked about (asked of each of a research's images: tens of thousands, a few hosts). */
const downloads = new Map<string, string[]>();

/** Whether a site's path is the download of an image's file, no page (KnownTerms.downloadPaths). */
export function isDownloadPath(host: string, path: string): boolean {
  let paths = downloads.get(host);
  if (!paths) {
    paths = shippedTerms().flatMap((k) => (within(host, k.host) && Array.isArray(k.downloadPaths) ? k.downloadPaths.filter((p) => typeof p === "string" && !!p) : []));
    if (downloads.size > 1000) downloads.clear();
    downloads.set(host, paths);
  }
  return paths.some((p) => path.startsWith(p));
}

/** The slowest pause strom's list asks of a host (its Crawl-delay; 0: none) — a floor, slower only. */
export function knownPaceMs(host: string): number {
  return Math.max(0, ...shippedTerms().filter((k) => within(host, k.host)).map((k) => k.pace?.minIntervalMs ?? 0));
}

/**
 * An entry whose terms expressly allow automated use: `automatedUse` on an "allowed" one, quoted word for word from its
 * terms (not its robots.txt, not an archive's reply) and not only for a person's browser — anything less, robots.txt holds as before.
 */
export function openByTerms(k: KnownTerms | undefined): boolean {
  return !!k && k.automatedUse === true && k.level === "allowed" && !k.browserOnly && !k.quoteFrom && typeof k.quote === "string" && !!k.quote.trim() && typeof k.terms === "string" && /^https?:\/\//u.test(k.terms);
}

/** strom's own list says a host's terms expressly allow automated use (its strictest entry, a site above it too). */
export function knownOpen(host: string): boolean {
  return openByTerms(strictestEntry(shippedTerms().filter((k) => within(host, k.host))));
}

/**
 * Whether an address lies in a viewer strom media save does not know (KnownTerms.screenOnly of strom's list, a test's
 * own list too, core/terms.ts knownTerms): the agent's browser only reads its images from the screen. Its path compared
 * as given (a prefix, or the prefix without its last slash).
 */
export function knownScreenOnly(url: string | undefined, terms: KnownTerms[] = shippedTerms()): boolean {
  if (!url || !URL.canParse(url)) return false;
  const u = new URL(url);
  const host = u.hostname.toLowerCase();
  return terms
    .filter((k) => within(host, k.host) && Array.isArray(k.screenOnly))
    .some((k) => k.screenOnly!.some((p) => typeof p === "string" && p.startsWith("/") && (u.pathname.startsWith(p) || (p.endsWith("/") && u.pathname === p.slice(0, -1)))));
}

/**
 * The archive an address belongs to where its pages lie on a host shared with another service (KnownTerms.pagesAt): its
 * host in strom's own list, else undefined (the address is its host's). The path as the browser asks it; one with an
 * encoded slash or backslash is never taken for a page of the archive — the host's own rules hold there.
 */
export function archiveOfPage(url: string | undefined): string | undefined {
  if (!url || !/^https?:\/\//iu.test(url) || !URL.canParse(url)) return undefined;
  const u = new URL(url);
  if (u.port || /%(?:2f|5c)/iu.test(u.pathname)) return undefined;
  const at = `${u.hostname.toLowerCase().replace(/\.$/u, "")}${u.pathname}`;
  const on = (p: unknown) => typeof p === "string" && p.includes("/") && p.endsWith("/") && (at.startsWith(p) || at === p.slice(0, -1));
  return shippedTerms().find((k) => Array.isArray(k.pagesAt) && k.pagesAt.some(on))?.host;
}

/**
 * An address as the same page has it wherever its archive's pages lie (pagesAt) or its site moved from (movedFrom): the
 * archive's host and what follows its pages' path; any other address as it is, without its scheme, www. and last slash.
 */
export function pageAddress(url: string | undefined): string | undefined {
  if (!url || !URL.canParse(url)) return undefined;
  const u = new URL(url);
  const host = u.hostname.toLowerCase().replace(/^www\.|\.$/gu, "");
  const rest = `${u.search}${u.hash}`;
  const end = (s: string) => s.replace(/\/+$/u, "");
  const its = archiveOfPage(url);
  if (its) {
    const at = `${u.hostname.toLowerCase().replace(/\.$/u, "")}${u.pathname}`;
    const under = (shippedTerms().find((k) => k.host === its)?.pagesAt ?? []).filter((p) => at.startsWith(p)).sort((a, b) => b.length - a.length)[0];
    return `${end(`${its}/${under ? at.slice(under.length) : ""}`)}${rest}`;
  }
  const now = shippedTerms().find((k) => Array.isArray(k.movedFrom) && k.movedFrom.includes(host))?.host ?? host;
  return `${end(`${now}${u.port ? `:${u.port}` : ""}${u.pathname}`)}${rest}`;
}

/**
 * The name of an archive for a person: of an address it moved from, the name it has at the new one; what strom's list
 * notes beside a name in English ("(old address)") is the list's own, never said to a person.
 */
export function archiveName(k: KnownTerms | undefined, known: KnownTerms[]): string | undefined {
  const now = k && known.find((x) => Array.isArray(x.movedFrom) && x.movedFrom.includes(k.host));
  return (now?.name ?? k?.name)?.replace(/\s*\([^()]*\b(?:old|former)\b[^()]*\baddress\b[^()]*\)$/u, "");
}

/** The other hosts an archive's pages lie on (KnownTerms.pagesAt). */
export function pageHosts(host: string): string[] {
  const at = shippedTerms().filter((k) => k.host === host).flatMap((k) => (Array.isArray(k.pagesAt) ? k.pagesAt.map((p) => p.replace(/\/.*$/u, "")) : []));
  return [...new Set(at)].filter((h) => h !== host);
}

/** The paths strom's list keeps a browser of the agent's off too, for an address: its host's — none on the archive's own pages (pagesAt). */
export function browserDisallow(url: string): string[] {
  return archiveOfPage(url) || !URL.canParse(url) ? [] : knownDisallow(new URL(url).hostname.toLowerCase());
}

/** The paths strom's list keeps automated requests off on a host. */
export function knownDisallow(host: string): string[] {
  return [...new Set(shippedTerms().filter((k) => within(host, k.host)).flatMap((k) => (Array.isArray(k.disallow) ? k.disallow.filter((d) => typeof d === "string" && d.startsWith("/")) : [])))];
}

/** Strom's list keeps the archive for a person's hand for a reason of its own (byDefault consent, ai): no way of strom's is given there. */
export function keptByHand(host: string): boolean {
  const by = shippedTerms().find((k) => k.byDefault?.way === "manual" && within(host, k.host))?.byDefault;
  return !!by && by.why !== "account";
}

/**
 * The search addresses strom's list gives for a host (its own, else its site's): what an agent tried blind before
 * (a Solr query's brackets and spaces unencoded: HTTP 400; a search page empty without a browser).
 */
export function knownSearch(host: string): KnownSearch[] {
  const seen = new Set<string>();
  return shippedTerms()
    .filter((k) => within(host, k.host) && Array.isArray(k.search))
    .flatMap((k) => k.search!.filter((x): x is KnownSearch => !!x && typeof x.url === "string" && /^https:\/\//.test(x.url) && typeof x.what === "string"))
    .filter((x) => !seen.has(x.url) && !!seen.add(x.url));
}

/** The search addresses as lines for the agent (none: undefined). */
export function searchText(host: string): string | undefined {
  const all = knownSearch(host);
  if (!all.length) return undefined;
  return `strom: ${host}'s own search, fetched as given — {q} the words (a word, or (word OR word)), {from} {to} the years, {pid} an item found; every space %20, ( %28, ) %29, [ %5B, ] %5D, : %3A, " %22: ${all.map((x) => `${x.what}: ${x.url}`).join(" · ")}`;
}
