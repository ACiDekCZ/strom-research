// The archives as the Strom app shows them (spec 206 K1.1): one row an archive — the way its images go now, whose word
// that is, the ways the archive lets the person choose, why, what the research has of it and what waits for it. Read
// only: nothing is written, nothing asked of an archive. The bridge sends it (GET archives) and its short sum with
// /status; what is said here is what core/terms.ts goes by (archiveLevel, wayOf) — nothing is decided a second time.
//
// A row is an archive, not a host: the hosts of strom's list with one `archive` key and one level and quote, a
// connector's hosts beside them, the addresses of the research on them. The strictest host speaks for the row; what is
// written goes to every host of it (commands/archives.ts).
//
// The way (`route`), first that fits:
//   none    the list, the research or the person keeps the archive closed (not a refusal)
//   signed  the person's signed consent holds (core/signed.ts)
//   manual  the archive refused strom (`refused`, `paused`); or it keeps its images for a person's hand itself
//   the person's own decision; `direct` where the terms allow; else strom's default way, or `ask` (archive.way)
//
// `rev` is a print of all of it but `signable`: another rev, another answer. Nothing of a signature is in the sum.

import crypto from "node:crypto";
import http from "node:http";
import path from "node:path";
import type { Connector } from "./connector.ts";
import { listConnectors, unwritten } from "./connector.ts";
import { floorNotes, holdsOf, type FloorHold, type FloorNote } from "./floor.ts";
import { Settings, type ArchiveWaySetting } from "./config.ts";
import { browserState } from "./browserhelp.ts";
import { archiveName, archiveOfPage, bare, refusalQuote, strictestEntry, within, type KnownTerms, type SaidMore } from "./knownterms.ts";
import { coversOf, coversWork, signable, type Lapsed, type Paused, type SignCovers, type Signed } from "./signed.ts";
import { archiveLevel, archivesMode, knownTerms, loadArchives, treeSites, type ArchiveLevel, rank, type ArchiveRecord, type Level, type LevelInput, type Way } from "./terms.ts";
import { setHosts, waitsOnHost } from "./archivewait.ts";
import { idOrder } from "./idorder.ts";
import { ASKS_ARCHIVE, effectiveState, lacksImages, runOrder } from "./queue.ts";
import { setsWithImages } from "./mediaindex.ts";
import { taskRecordsets } from "./frontier.ts";
import type { RecordSet, Repository, Source, Task } from "./model.ts";
import { REFUSED_FOREVER } from "./net.ts";
import type { ArchivesMade } from "./livestatus.ts";
import type { Env } from "./paths.ts";
import { settingsTrust } from "./trust.ts";
import type { Tree } from "./tree.ts";
import { AGENTS, detectAgent } from "./which.ts";

export type ViewRoute = "direct" | "slow" | "browser" | "ask" | "manual" | "signed" | "none";
/** The ways a person chooses among (`direct`: strom's own, where the terms allow — their decision taken back). */
export type ViewWay = "direct" | Way;

export interface ViewReason {
  kind: SaidMore["kind"] | "unknown";
  quote?: string;
  source?: string;
  checked?: string;
  url?: string;
  refuses?: NonNullable<KnownTerms["refuses"]>;
  more?: SaidMore[];
}

export interface ViewItem {
  key: string;
  name: string;
  hosts: string[];
  route: ViewRoute;
  by: "strom" | "person";
  decided?: { at: string; where: "app" | "terminal" };
  /** What the person may choose now; archiveAllows: what the archive lets in, whatever is missing here. */
  allowed: ViewWay[];
  archiveAllows: ViewWay[];
  defaultRoute: ViewRoute;
  browser: "ok" | "not-connected" | "agent-cannot";
  agent?: string;
  reason: ViewReason;
  used: boolean;
  waiting: { n: number; first?: { id: string; title: string } };
  signable?: true;
  /** `covers`: what the person was told it lets the agent's browser do (core/signed.ts) — the images alone, of one of before. */
  signed?: { at: string; quoteAtSign: string; sourceAtSign: string; checkedAtSign?: string; covers: SignCovers[] };
  paused?: { at: string; answer: string; signedAt?: string; covers?: SignCovers[] };
  lapsed?: { at: string; signedAt?: string; quoteAtSign?: string; sourceAtSign?: string; covers?: SignCovers[] };
  refused?: { at: string; answer: string; until?: string };
  /** What holds the archive stricter than its terms do, or than any archive whose terms are not known (B096). */
  kept?: ViewKept;
  /** Its downloaders here are not written yet: nothing can be downloaded from it with them. */
  unfinished?: { connector: string; title: string };
}

/**
 * Why an archive is stricter here than strom's list says of it — or, its terms not known (`unknown`), than strom goes to
 * any such archive (core/floor.ts). `by`, `at`, `connector`: whose level it is and since when, `by` strom's own (an
 * earlier reading), the person's or an agent's; without `by` nothing is kept, only `holds` hold it now. `back`: the
 * person may take it back in the terminal (the link `archive` with `host`) — never by the app, and only said where
 * nothing else holds it.
 */
export interface ViewKept {
  host: string;
  level: Level;
  normally: Level;
  unknown?: true;
  by?: "strom" | "agent" | "person";
  at?: string;
  connector?: string;
  holds: FloorHold[];
  back?: true;
}

/** A row with what only strom needs of it: every host written to (not an image server other archives have, too), its connectors, whether archive.way moves it. */
export interface ViewRow {
  item: ViewItem;
  hosts: string[];
  connectors: Connector[];
  follows: boolean;
}

export interface ArchivesView {
  rev: string;
  common: ArchiveWaySetting;
  commonAffected: number;
  rows: ViewRow[];
  /** Until when it holds by itself (a refusal of a time ends then). */
  until?: number;
}

export interface ViewInput {
  env: Env;
  tree: Tree;
  shared?: string;
  now?: number;
  /** The one who asks may make an archive milder (the app in a browser of this computer): only then `signable` is said. */
  person?: boolean;
  /** The queue in the order strom run takes it, where it is worked out already (/status). */
  ranked?: readonly { task: { id: string } }[];
}

export const ITEMS_MAX = 400;
const HOSTS_MAX = 8;
const NAME_MAX = 120;
const TITLE_MAX = 200;
/** A quote longer than the app takes is left out, never cut: the archive's words stay whole. */
const QUOTE_MAX = 8000;

/** From the mildest: what moves a row up this list is stricter. */
export const STRICTNESS: readonly ViewRoute[] = ["direct", "slow", "browser", "ask", "signed", "manual", "none"];
const WAY_ORDER: readonly ViewWay[] = ["direct", "slow", "browser", "manual"];

/** `to` is milder than `from` (a signature is no way anybody chooses: stricter than by hand is only nothing). */
export function milder(from: ViewRoute, to: ViewRoute): boolean {
  return STRICTNESS.indexOf(to) < STRICTNESS.indexOf(from);
}

/** How one host of a row stands. */
interface HostState {
  host: string;
  level: ArchiveLevel;
  route: ViewRoute;
  by: "strom" | "person";
  allows: ViewWay[];
  defaultRoute: ViewRoute;
  /** By hand for a reason of the archive's own (its terms, AI tools, its consent, closed), not an account. */
  own: boolean;
  account: boolean;
}

/** What an archive lets in where nothing of its own keeps it by hand, and strom's own way there (rows 7 to 10). */
function openWays(u: ArchiveLevel): ViewWay[] {
  if (u.level === "allowed") return ["direct", "manual"];
  return u.browserOnly && u.browserOnly.by !== "check" ? ["browser", "manual"] : ["slow", "browser", "manual"];
}

/** The way where nobody decided — `u` read without the person's decision and without a refusal. */
function ownRoute(u: ArchiveLevel, mode: ArchiveWaySetting): ViewRoute {
  if (u.level === "forbidden") return "none";
  if (u.level === "manual" || u.handOnly) return "manual";
  if (u.level === "allowed") return "direct";
  if (mode === "ask") return "ask";
  // (nothing here takes images there yet: slowly, once something does)
  return u.auto?.way ?? (u.browserOnly && u.browserOnly.by !== "check" ? "browser" : "slow");
}

function hostState(input: Omit<LevelInput, "url">, env: Env, host: string, mode: ArchiveWaySetting): HostState {
  const url = `https://${host}/`;
  const level = archiveLevel(env, { ...input, url, readOnly: true });
  // what the archive says apart from having refused strom, and apart from what the person decided
  const u = level.refused ? archiveLevel(env, { ...input, url, readOnly: true, without: { refused: true } }) : level;
  const plain = u.permission || u.paused || u.lapsed ? archiveLevel(env, { ...input, url, readOnly: true, without: { refused: true, way: true } }) : u;
  const defaultRoute = ownRoute(plain, mode);
  const own = u.level === "manual" || !!u.closedBy;
  const account = plain.handOnly === "account";
  const of = (route: ViewRoute, by: HostState["by"], allows: ViewWay[]): HostState => ({ host, level, route, by, allows, defaultRoute, own, account });
  if (u.level === "forbidden") return of("none", "strom", []);
  if (level.signed) return of("signed", "strom", ["manual"]);
  // a decision from before: what the archive keeps by hand now stays open to it alone (closedToWay)
  const before = u.level !== "manual" && u.closedBy && u.permission && u.permission !== "manual" ? u.permission : undefined;
  const allows: ViewWay[] = own ? (before ? [before, "manual"] : ["manual"]) : openWays(u);
  if (level.refused || level.paused || (own && !before)) return of("manual", "strom", allows);
  if (u.permission === "manual") return of("manual", "person", allows);
  // where the terms allow, "slowly" and "through the browser" change nothing: strom goes as ever
  if (u.permission && u.level !== "allowed") return of(u.permission, "person", allows);
  return of(defaultRoute, "strom", allows);
}

/** The strictest host speaks for the row; of the same way the one with fewer choices, then the person's word. */
function strictestHost(all: HostState[]): HostState {
  const rankOf = (h: HostState) => STRICTNESS.indexOf(h.route) * 1000 + (h.level.refused || h.level.paused ? 500 : 0) - h.allows.filter((w) => w !== "direct").length * 10 + (h.by === "person" ? 1 : 0);
  return all.reduce((a, b) => (rankOf(b) > rankOf(a) ? b : a));
}

/** The ways every host of the row lets in (`direct` only where all of them do; it stands for any other elsewhere). */
function commonWays(all: HostState[]): ViewWay[] {
  return WAY_ORDER.filter((w) => all.every((h) => h.allows.includes(w) || (w !== "direct" && w !== "manual" && h.allows.includes("direct"))) && (w === "manual" || w === "direct" || all.some((h) => h.allows.includes(w))));
}

const day = (v: string | undefined) => (v && Number.isFinite(Date.parse(v)) ? v : undefined);
const cut = (v: string, max: number) => {
  const all = [...v.normalize("NFC").replace(/\s+/gu, " ").trim()];
  return all.length > max ? `${all.slice(0, max - 1).join("").trimEnd()}…` : all.join("");
};
const web = (u: string | undefined) => (u && /^https?:\/\//u.test(u) && URL.canParse(u) ? u : undefined);

/** Why (§2.2): the words the archive's level stands on — strom's list first, then what its robots.txt or a connector says. */
function reasonOf(k: KnownTerms | undefined, a: ArchiveLevel): ViewReason {
  const url = web(k?.terms ?? k?.termsPage ?? a.terms);
  const unknown: ViewReason = { kind: "unknown", ...(url ? { url } : {}) };
  const whole = (q: string | undefined) => (q?.trim() && q.length <= QUOTE_MAX ? q : undefined);
  const said = (x: SaidMore): ViewReason => ({
    kind: x.kind,
    quote: x.quote,
    ...(x.kind === "robots" ? { source: "robots.txt" } : {}),
    ...(day(x.checked) ? { checked: x.checked } : {}),
    // a letter has no address, whatever page stands beside it
    ...(x.kind !== "letter" && web(x.url) ? { url: x.url } : {}),
  });
  if (k && k.level === "unknown") return unknown;
  const main = k ? refusalQuote(k) : undefined;
  if (main && whole(main.quote)) {
    const more = (main.more ?? []).filter((m) => whole(m.quote)).slice(0, 2);
    return { ...said(main), refuses: main.refuses, ...(more.length ? { more: more.map((m) => ({ kind: m.kind, quote: m.quote, ...(day(m.checked) ? { checked: m.checked } : {}), ...(m.kind !== "letter" && web(m.url) ? { url: m.url } : {}) })) } : {}) };
  }
  if (k && whole(k.quote)) return said({ kind: k.quoteFrom === "reply" ? "letter" : k.quoteFrom === "robots" ? "robots" : "terms", quote: k.quote!, ...(k.quoteFrom === "reply" ? (k.replied ? { checked: k.replied } : {}) : k.checked ? { checked: k.checked } : {}), ...(url ? { url } : {}) });
  if (a.termsUnknown || !whole(a.quote)) return unknown;
  return said({ kind: a.quoteBy === "robots" ? "robots" : "terms", quote: a.quote!, ...(url ? { url } : {}) });
}

/** The words of an HTTP status, as the site answered ("403 Forbidden"). */
function answerOf(status: number | undefined): string {
  return status ? `${status} ${http.STATUS_CODES[status] ?? ""}`.trim() : "refused";
}

export function hostOfUrl(u: string | undefined): string | undefined {
  return u && URL.canParse(u) ? (archiveOfPage(u) ?? bare(new URL(u).hostname)) : undefined;
}

/** The rows' hosts and connectors: the list by its archives, the connectors, the research's own archives. */
interface Group {
  key: string;
  name: string;
  entries: KnownTerms[];
  hosts: Set<string>;
  /** Image servers of the archive: written to with it, they speak for it only when they refused strom. */
  images: Set<string>;
  connectors: Connector[];
}

function groupsOf(env: Env, tree: Tree, connectors: Connector[], treeHosts: Set<string>): Group[] {
  const known = knownTerms(env);
  const targets = new Set(known.flatMap((k) => (k.imagesFrom ?? []).map(bare)));
  const groups = new Map<string, Group>();
  const at = new Map<string, Group>();
  const put = (id: string, g: Omit<Group, "hosts" | "images" | "connectors" | "entries">): Group => {
    let have = groups.get(id);
    if (!have) groups.set(id, (have = { ...g, entries: [], hosts: new Set(), images: new Set(), connectors: [] }));
    return have;
  };
  // hosts of one key are one archive only where their level and their words are the same (KnownTerms.archive)
  const same = (k: KnownTerms) => JSON.stringify([k.level, k.quote ?? "", !!k.byDefault]);
  const keyed = new Map<string, string>();
  // an address the archive had before is no other archive: its row is the new address's
  const moved = new Map(known.flatMap((k) => (k.movedFrom ?? []).map((h) => [bare(h), k.archive ?? bare(k.host)] as const)));
  for (const k of known) {
    const host = bare(k.host);
    if (targets.has(host)) continue;
    if (k.archive && !keyed.has(k.archive)) keyed.set(k.archive, same(k));
    const key = k.archive && keyed.get(k.archive) === same(k) ? k.archive : (moved.get(host) ?? host);
    const g = put(key, { key, name: archiveName(k, known) ?? host });
    g.entries.push(k);
    g.hosts.add(host);
    at.set(host, g);
  }
  for (const k of known) for (const h of (k.imagesFrom ?? []).map(bare)) at.get(bare(k.host))?.images.add(h);
  /** The row of a host: the most specific entry of the list it is on, else a row that has it. */
  const rowOf = (host: string): Group | undefined => {
    if (at.has(host)) return at.get(host);
    const on = [...at.keys()].filter((h) => within(host, h) || host === `www.${h}` || h === `www.${host}`).sort((a, b) => b.length - a.length)[0];
    if (on) return at.get(on);
    return [...groups.values()].find((g) => g.images.has(host));
  };
  const join = (g: Group, host: string) => {
    if (!g.images.has(host)) g.hosts.add(host);
  };
  for (const c of connectors) {
    const hosts = [...new Set(c.manifest.hosts.map(bare))];
    if (!hosts.length) continue;
    const home = hosts.map(rowOf).find(Boolean) ?? put(hosts[0]!, { key: hosts[0]!, name: c.manifest.title ?? hosts[0]! });
    for (const h of hosts) {
      const g = rowOf(h) ?? home;
      join(g, h);
      if (!at.has(h) && !g.images.has(h)) at.set(h, g);
      if (!g.connectors.includes(c)) g.connectors.push(c);
    }
  }
  for (const h of treeHosts) {
    const g = rowOf(h);
    if (g) join(g, h);
  }
  // the research's own archives: a web of a source alone is a page somewhere, no archive
  for (const r of tree.list<Repository>("repository")) {
    const h = r.retracted ? undefined : hostOfUrl(r.url);
    if (h && !rowOf(h)) at.set(h, Object.assign(put(h, { key: h, name: r.name ?? h }), { hosts: new Set([h]) }));
  }
  for (const b of tree.list<RecordSet>("recordset")) {
    const h = b.retracted ? undefined : hostOfUrl(b.url);
    if (h && !rowOf(h)) at.set(h, Object.assign(put(h, { key: h, name: h }), { hosts: new Set([h]) }));
  }
  // a host the person decided for on a site of the list (www.example.org of example.org): its decision is the row's
  for (const [h, r] of Object.entries(loadArchives(env).archives)) if (r?.way && !at.has(h)) {
    const g = rowOf(h);
    if (g) join(g, h);
  }
  return [...groups.values()];
}

/** The hosts of the research's books and sources, and those of its archives' records. */
function hostsOfTree(tree: Tree): { used: Set<string>; named: Set<string> } {
  const used = new Set<string>();
  const named = new Set<string>();
  const sets = new Map(tree.list<RecordSet>("recordset").filter((b) => !b.retracted).map((b) => [b.id, b]));
  for (const b of sets.values()) for (const h of setHosts(tree, b)) used.add(bare(h));
  for (const s of tree.list<Source>("source")) {
    const h = s.retracted ? undefined : hostOfUrl(s.url);
    if (h) used.add(h);
  }
  for (const r of tree.list<Repository>("repository")) {
    const h = r.retracted ? undefined : hostOfUrl(r.url);
    if (h) named.add(h);
  }
  return { used, named: new Set([...named, ...used]) };
}

/** Why a site is by hand here, in a word the app and the terminal say (spec 211 §5): its terms, the person's setting, its refusal, no browser of the agent's, an account. */
export type HandWhy = "terms" | "setting" | "refused" | "browser" | "login";

/** What the way of an address is read from: the rows, the choice for all archives, what each host's level needs. */
interface AddressBase {
  groups: Group[];
  mode: ArchiveWaySetting;
  input: Omit<LevelInput, "url">;
  store: ReturnType<typeof loadArchives>;
  /** The agent of the research has a browser here. */
  ready: boolean;
}

function addressBase(env: Env, tree: Tree, shared: string | undefined): AddressBase {
  const connectors = listConnectors(shared, env);
  const agent = detectAgent(env) ?? new Settings(env, {}).agent(tree.config).value;
  const store = loadArchives(env);
  return {
    groups: groupsOf(env, tree, connectors, hostsOfTree(tree).named),
    mode: archivesMode(env),
    input: { tree, sites: treeSites(tree), store, ...(shared ? { net: path.join(shared, "net") } : {}) },
    store,
    ready: browserState(env, agent, tree.root).state === "ready",
  };
}

/** How a row stands: each of its hosts as its connectors take it, its image servers only where they refused strom; the strictest speaks. */
function rowState(g: Group, o: { env: Env; mode: ArchiveWaySetting; input: Omit<LevelInput, "url"> }): { main: HostState[]; s: HostState } {
  const statesOf = (h: string): HostState[] => {
    const by = g.connectors.filter((c) => c.manifest.hosts.map(bare).includes(h));
    return by.length ? by.map((c) => hostState({ ...o.input, connector: c }, o.env, h, o.mode)) : [hostState(o.input, o.env, h, o.mode)];
  };
  const main = [...g.hosts].flatMap(statesOf);
  return { main, s: strictestHost([...main, ...[...g.images].flatMap(statesOf).filter((x) => x.level.refused)]) };
}

/** Why a host by hand is so, in a word; undefined: it is not. */
function handWhy(s: HostState): HandWhy | undefined {
  if (s.level.refused || s.level.paused) return "refused";
  if (s.route !== "manual" && s.route !== "none") return undefined;
  if (s.by === "person") return "setting";
  return s.account ? "login" : "terms";
}

/** Why a site signed for its images alone is by hand in all else: as it would be with no signature. */
function handBeside(s: HostState): HandWhy | undefined {
  if (s.route !== "signed" || coversWork(s.level.signed)) return undefined;
  if (!s.own && s.level.permission === "manual") return "setting";
  return s.account ? "login" : "terms";
}

export interface HandReason {
  why?: HandWhy;
  /** Why what is no image there (a search, a page) is by hand, where the images alone are signed for. */
  beside?: HandWhy;
  archive?: string;
}

/** Why what waits at an address is the person's, where strom knows it, and the archive (its key in GET archives): each host looked at once. */
export function handReasons(o: { env: Env; tree: Tree; shared?: string }): (url: string) => HandReason {
  const env: Env = { ...o.env };
  const { tree } = o;
  const seen = new Map<string, HandReason>();
  let base: AddressBase | undefined;
  const look = (host: string): HandReason => {
    const { groups, mode, input, ready } = (base ??= addressBase(env, tree, o.shared));
    const on = (h: string) => within(host, h) || within(h, host);
    const g = groups.find((x) => x.hosts.has(host) || x.images.has(host)) ?? groups.find((x) => [...x.hosts, ...x.images].some(on));
    const by = g?.connectors.filter((c) => c.manifest.hosts.map(bare).includes(host)) ?? [];
    const s = strictestHost(by.length ? by.map((c) => hostState({ ...input, connector: c }, env, host, mode)) : [hostState(input, env, host, mode)]);
    const why = handWhy(s) ?? ((s.route === "signed" || s.route === "browser") && !ready ? "browser" : undefined);
    const beside = handBeside(s);
    return { ...(why ? { why } : {}), ...(beside ? { beside } : {}), ...(g ? { archive: g.key } : {}) };
  };
  return (url) => {
    const host = hostOfUrl(url);
    if (!host) return {};
    if (!seen.has(host)) seen.set(host, look(host));
    return seen.get(host)!;
  };
}

/** The way to an address as the archives view shows its archive (spec 211 K3.3): the same row speaks, so the two never differ. */
export interface AddressRoute {
  route: ViewRoute;
  /** Only by hand: the person's consent stopped or ended there. */
  sign?: "paused" | "lapsed";
  /** Only by hand and closed. */
  why?: HandWhy;
  /** Only signed: what the person's consent lets the agent's browser do there, as at its archive. */
  covers?: SignCovers[];
  /** Its key in GET archives; none: a site no archive of strom's. */
  archive?: string;
  /** The agent goes there itself: not by hand, not closed, nor where only the images of its books are let in. */
  agent: boolean;
  /** Since when, where the person opened what was by hand, or waited for their decision, before. */
  since?: string;
}

/** When the person opened an archive last: at any of its hosts (one it moved from has a decision of its own from before). */
const openedAt = (archives: Record<string, ArchiveRecord | undefined>, hosts: string[]): string | undefined =>
  hosts.flatMap((h) => (archives[h]?.way && archives[h]!.way !== "manual" ? (archives[h]!.at ?? []) : [])).sort().at(-1);

/** The way to each address, each archive looked at once; undefined: no address of a site. */
export function addressRoutes(o: { env: Env; tree: Tree; shared?: string }): (url: string) => AddressRoute | undefined {
  const env: Env = { ...o.env };
  const seen = new Map<string, AddressRoute>();
  const rows = new Map<Group, HostState>();
  let base: AddressBase | undefined;
  const look = (host: string): AddressRoute => {
    const b = (base ??= addressBase(env, o.tree, o.shared));
    const g = groupOn(b.groups, host);
    let s = g && rows.get(g);
    if (!s) {
      s = g ? rowState(g, { ...b, env }).s : hostState(b.input, env, host, b.mode);
      if (g) rows.set(g, s);
    }
    const closed = s.route === "manual" || s.route === "none";
    const auto = s.level.auto?.why;
    const why = closed ? (s.level.refused || s.level.paused || s.by === "person" || s.own || s.account ? handWhy(s) : auto === "no-browser" ? "browser" : auto === "setting" ? "setting" : handWhy(s)) : undefined;
    const sign = s.route !== "manual" ? undefined : s.level.paused ? "paused" : s.level.lapsed && !s.level.refused ? "lapsed" : undefined;
    const since = closed ? undefined : s.route === "signed" ? s.level.signed?.at : s.by === "person" && (s.defaultRoute === "manual" || s.defaultRoute === "ask") ? openedAt(b.store.archives, g ? [...g.hosts] : [s.host]) : undefined;
    return {
      route: s.route,
      ...(sign ? { sign } : {}),
      ...(why ? { why } : {}),
      ...(s.route === "signed" ? { covers: coversOf(s.level.signed) } : {}),
      ...(g ? { archive: g.key } : {}),
      agent: !closed && (s.route !== "signed" || coversWork(s.level.signed)),
      ...(since ? { since } : {}),
    };
  };
  return (url) => {
    const host = hostOfUrl(url);
    if (!host) return undefined;
    if (!seen.has(host)) seen.set(host, look(host));
    return seen.get(host)!;
  };
}

/** The row a host belongs to: its own, else the one of the most specific site it lies on. */
function groupOn(groups: Group[], host: string): Group | undefined {
  const has = groups.find((g) => g.hosts.has(host)) ?? groups.find((g) => g.images.has(host));
  if (has) return has;
  const on = groups.flatMap((g) => [...g.hosts].filter((h) => within(host, h) || h === `www.${host}`).map((h) => ({ g, h })));
  return on.sort((a, b) => b.h.length - a.h.length)[0]?.g;
}

/** The tasks of the research that stand on an archive's images: to be done, waiting, put aside — in the queue's order. */
function tasksByHost(tree: Tree, today: string, ranked?: ViewInput["ranked"]): { task: Task; on: (hosts: string[]) => boolean }[] {
  const all = tree.list<Task>("task").filter((t) => !t.retracted);
  const withImages = setsWithImages(tree);
  const out: { task: Task; on: (hosts: string[]) => boolean }[] = [];
  const open: Task[] = [];
  for (const t of all) {
    const state = effectiveState(t, today);
    if (state === "done" || state === "dropped") continue;
    if (state === "waiting" || state === "parked") {
      if (t.awaits || t.awaitsPermission) out.push({ task: t, on: (hosts) => hosts.some((h) => !!waitsOnHost(tree, t, h)) });
    } else if (ASKS_ARCHIVE.has(t.level) && lacksImages(tree, t, withImages)) open.push(t);
  }
  const order = open.length > 1 ? new Map((ranked ?? runOrder(tree)).map((r, i) => [r.task.id, i])) : new Map<string, number>();
  const sorted = [...open].sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9) || idOrder(a.id, b.id));
  const first = sorted.flatMap((t) => {
    const { sets, guessed } = taskRecordsets(tree, t);
    const its = guessed ? [] : sets.flatMap((b) => setHosts(tree, b).map(bare));
    return its.length ? [{ task: t, on: (hosts: string[]) => its.some((h) => hosts.some((x) => within(h, x))) }] : [];
  });
  return [...first, ...out];
}

/** Every archive of the list, the connectors and the research, as the app shows it. */
export function archivesView(o: ViewInput): ArchivesView {
  const { tree } = o;
  // (a plain copy: the process's own environment is slow to read, and each host's level reads it several times)
  const env: Env = { ...o.env };
  const at = o.now ?? Date.now();
  const iso = new Date(at).toISOString();
  const connectors = listConnectors(o.shared, env);
  const net = o.shared ? path.join(o.shared, "net") : undefined;
  const mode = archivesMode(env);
  const store = loadArchives(env);
  const sites = treeSites(tree);
  const trust = settingsTrust(env);
  const known = knownTerms(env);
  const agent = detectAgent(env) ?? new Settings(env, {}).agent(tree.config).value;
  const agentName = AGENTS.find((a) => a.id === agent)?.name ?? agent;
  const seen = browserState(env, agent, tree.root).state;
  const browser: ViewItem["browser"] = seen === "ready" ? "ok" : seen === "no-extension" ? "not-connected" : "agent-cannot";
  const { used, named } = hostsOfTree(tree);
  const tasks = tasksByHost(tree, iso.slice(0, 10), o.ranked);
  let until: number | undefined;
  const groups = groupsOf(env, tree, connectors, named);
  const kept = new Map(floorNotes(env, { tree, ...(o.shared ? { shared: o.shared } : {}), all: true, store, sites, connectors, hosts: groups.flatMap((g) => [...g.hosts]) }).map((n) => [n.host, n]));
  // an image server of several archives is no one's to decide for
  const servers = new Map<string, number>();
  for (const g of groups) for (const h of new Set([...g.hosts, ...g.images])) servers.set(h, (servers.get(h) ?? 0) + 1);
  const rows = groups.map((g): ViewRow => {
    const hosts = [...g.hosts, ...g.images];
    const { main, s } = rowState(g, { env, mode, input: { tree, sites, store, ...(net ? { net } : {}) } });
    const archiveAllows = s.route === "none" ? [] : s.route === "signed" ? (["manual"] as ViewWay[]) : commonWays(main);
    const closed = !!s.level.refused || !!s.level.paused;
    const allowed = closed ? archiveAllows.filter((w) => w === "manual") : archiveAllows.filter((w) => w !== "browser" || browser !== "agent-cannot");
    const defaultRoute = main.map((h) => h.defaultRoute).reduce((a, b) => (milder(a, b) ? a : b));
    const k = strictestEntry(known.filter((x) => within(s.host, x.host))) ?? g.entries[0];
    const reason = reasonOf(k, s.level);
    const rec: ArchiveRecord = store.archives[s.host] ?? {};
    const its = tasks.filter((t) => t.on(hosts));
    const why = keptOf(hosts.flatMap((h) => kept.get(h) ?? []), s, reason);
    const unfinished = g.connectors.length && g.connectors.every(unwritten) ? g.connectors[0] : undefined;
    const state = stateFields(s, rec, iso);
    const ends = s.level.refused?.until;
    const timed = ends !== undefined && ends > at && ends < REFUSED_FOREVER;
    if (timed) until = Math.min(until ?? Infinity, ends);
    const maySign =
      !!o.person && trust.verified && !store.broken && (s.route === "signed" ? !coversWork(s.level.signed) : s.route === "manual" && s.by === "strom" && s.own) && archiveAllows.length === 1 && reason.kind !== "unknown" && !!reason.quote && !!reason.refuses &&
      browser !== "agent-cannot" && !timed && !s.level.refused?.unreadable && signable(g.entries);
    const item: ViewItem = {
      key: g.key,
      name: cut(archiveName(g.entries.find((e) => e.host === s.host), known) ?? g.name, NAME_MAX) || g.key,
      hosts: hosts.slice(0, HOSTS_MAX),
      route: s.route,
      by: s.by,
      ...(s.by === "person" ? { decided: { at: day(rec.at) ?? iso, where: rec.by === "app" ? ("app" as const) : ("terminal" as const) } } : {}),
      allowed,
      archiveAllows,
      defaultRoute,
      browser,
      ...(agentName ? { agent: agentName } : {}),
      reason,
      used: its.length > 0 || [...used].some((h) => hosts.some((x) => within(h, x))),
      waiting: { n: its.length, ...(its[0] ? { first: { id: its[0].task.id, title: cut(its[0].task.what, TITLE_MAX) } } : {}) },
      ...(maySign ? { signable: true as const } : {}),
      ...state,
      ...(why ? { kept: why } : {}),
      ...(unfinished ? { unfinished: { connector: unfinished.name, title: cut(unfinished.manifest.title, NAME_MAX) || unfinished.name } } : {}),
    };
    const follows = s.by === "strom" && !closed && !s.account && s.route !== "signed" && archiveAllows.some((w) => w === "slow" || w === "browser");
    return { item, hosts: hosts.filter((h) => g.hosts.has(h) || servers.get(h) === 1), connectors: g.connectors, follows };
  });
  // (too many to show: those the research uses first)
  const shown = rows.length > ITEMS_MAX ? [...rows].sort((a, b) => Number(b.item.used) - Number(a.item.used)).slice(0, ITEMS_MAX) : rows;
  const commonAffected = shown.filter((r) => r.follows).length;
  return { rev: revOf(mode, shown), common: mode, commonAffected, rows: shown, ...(until ? { until } : {}) };
}

/** What holds a row stricter than its terms: a level strom keeps or a book of an archive by hand (a question first, then the strictest), else such a book where there is nothing to decide. */
function keptOf(notes: FloorNote[], s: HostState, reason: ViewReason): ViewKept | undefined {
  const n = [...notes].sort((a, b) => Number(b.ask) - Number(a.ask) || rank(b.floor) - rank(a.floor))[0];
  if (n) {
    return {
      host: n.host,
      level: n.floor,
      normally: n.list,
      ...(n.unknown ? { unknown: true as const } : {}),
      ...(n.by ? { by: n.by } : {}),
      ...(day(n.at) ? { at: n.at! } : {}),
      ...(n.connector ? { connector: n.connector } : {}),
      holds: n.holds,
      ...(n.ask ? { back: true as const } : {}),
    };
  }
  const level = s.level.level;
  if (reason.kind !== "unknown" || !s.level.recordset || (level !== "manual" && level !== "forbidden")) return undefined;
  return { host: s.host, level, normally: "restricted", unknown: true, holds: holdsOf(s.level, undefined) };
}

/** What stopped, ended or holds a signature, or the archive's refusal: at most one of them, the refusal of now first. */
function stateFields(s: HostState, rec: ArchiveRecord, iso: string): Pick<ViewItem, "signed" | "paused" | "lapsed" | "refused"> {
  const { signed, paused, lapsed, refused }: { signed?: Signed; paused?: Paused; lapsed?: Lapsed; refused?: ArchiveLevel["refused"] } = s.level;
  if (s.route === "signed" && signed) return { signed: { at: signed.at, quoteAtSign: signed.quote, sourceAtSign: signed.source, ...(signed.checked ? { checkedAtSign: signed.checked } : {}), covers: coversOf(signed) } };
  if (s.route !== "manual") return {};
  if (paused) return { paused: { at: day(paused.at) ?? iso, answer: cut(String(paused.answer ?? "refused"), 80) || "refused", ...(day(paused.signedAt) ? { signedAt: paused.signedAt!, covers: coversOf(paused) } : {}) } };
  if (refused) return { refused: { at: day(refused.at) ?? iso, answer: answerOf(rec.refused?.status), ...(refused.until !== undefined && refused.until < REFUSED_FOREVER ? { until: new Date(refused.until).toISOString() } : {}) } };
  if (lapsed) return { lapsed: { at: day(lapsed.at) ?? iso, ...(day(lapsed.signedAt) ? { signedAt: lapsed.signedAt!, covers: coversOf(lapsed) } : {}), ...(typeof lapsed.quote === "string" ? { quoteAtSign: lapsed.quote } : {}), ...(typeof lapsed.source === "string" ? { sourceAtSign: lapsed.source } : {}) } };
  return {};
}

function revOf(mode: ArchiveWaySetting, rows: ViewRow[]): string {
  // a time strom fills in for a damaged one is no change
  const of = rows.map(({ item: { signable: _s, ...rest }, follows, hosts }) => ({ ...rest, all: hosts, follows, ...(rest.lapsed ? { lapsed: { ...rest.lapsed, at: "" } } : {}), ...(rest.refused ? { refused: { ...rest.refused, at: "" } } : {}), ...(rest.paused ? { paused: { ...rest.paused, at: "" } } : {}) }));
  return crypto.createHash("sha256").update(JSON.stringify([mode, of])).digest("hex").slice(0, 16);
}

/** `status.archives`: how many, how many of them the research uses, the common choice — nothing of a signature. */
export function archivesSum(v: ArchivesView): { total: number; used: number; common: ArchiveWaySetting; commonAffected: number; rev: string } {
  return { total: v.rows.length, used: v.rows.filter((r) => r.item.used).length, common: v.common, commonAffected: v.commonAffected, rev: v.rev };
}

/**
 * What GET archives answers, made together with /status (spec 206 K1.1): the text says nothing of a signature, the
 * archives that may be signed for stand beside it — said to the person's own browser alone (archivesSaid).
 */
export function archivesMade(v: ArchivesView): ArchivesMade {
  const { items, ...rest } = archivesAnswer(v);
  const text = JSON.stringify({ ...rest, items: items.map(({ signable: _s, ...i }) => i) });
  return { text, signable: items.filter((i) => i.signable).map((i) => i.key), ...(v.until ? { until: v.until } : {}) };
}

/** The answer for the one who asks: which archives may be signed for only to the person (person). */
export function archivesSaid(made: ArchivesMade, person: boolean): string {
  if (!person || !made.signable.length) return made.text;
  const keys = new Set(made.signable);
  const said = JSON.parse(made.text) as ReturnType<typeof archivesAnswer>;
  return JSON.stringify({ ...said, items: said.items.map((i) => (keys.has(i.key) ? { ...i, signable: true } : i)) });
}

/** `GET archives`. */
export function archivesAnswer(v: ArchivesView): { rev: string; common: ArchiveWaySetting; commonAffected: number; items: ViewItem[] } {
  return { rev: v.rev, common: v.common, commonAffected: v.commonAffected, items: v.rows.map((r) => r.item) };
}
