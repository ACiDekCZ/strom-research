// What an archive's terms let strom do, decided in one place. Every way strom reaches an archive — a connector's
// catalogue and images, the browser's plan, a probe, the agent's browser tools — asks archiveLevel() and keeps to the
// strictest of what is known:
//
//   · the connector's own reading of the terms (policy.automation; a bot check, browser.pages, at least restricted)
//     — a connector the person has not confirmed counts its "allowed" as unknown, and a connector that says now it
//     may do more than it said before keeps what it said before (the latch `seen`) until the person accepts it;
//   · the archives of the family tree, matched by the site's registrable domain (an archive recorded as manual or
//     forbidden; one recorded unknown says nothing);
//   · the terms shipped with strom (assets/archives.json, core/knownterms.ts), a host and its subdomains — a confirmed
//     level: a connector's "allowed" there needs no person's word, a connector taken over there no confirmation;
//   · the strictest level strom ever saw for the host (`floor`), which only the person lowers;
//   · the host's robots.txt as strom read it (core/net.ts): one that keeps automated tools off the whole site makes the
//     archive restricted with the person's browser as its only way (`browserOnly`: no direct request at all, the
//     permission "through the browser" or by hand) — a path it keeps them off is refused request by request; where
//     strom's list says the terms expressly allow automated use (`automatedUse`), robots.txt alone yields, unless it
//     names AI agents or strom (core/net.ts robotsYields) — the terms are what the person reads then;
//   · a refusal of strom's client by the host (core/net.ts): forbidden until the person lifts it.
//
// Levels, from the most to the least strom does by itself:
//   allowed     catalogue and images, at the service's pace
//   restricted  catalogue by itself; images only with the person's permission for the archive: slowly (a person's
//               pace, HUMAN_PACE, unless the person set their own) or through their browser — else by hand
//   manual      catalogue by itself; images by hand only
//   forbidden   no automated request at all
//   unknown     (the terms not found, or the connector not confirmed) as restricted
//
// Where the person decided nothing for a restricted (or unknown) archive, strom takes its default way without a
// question (`auto`, autoWay): slowly through strom, else through the agent's browser, else by hand — the first one the
// archive and the connector let. By hand at once where the terms want the archive's own consent first or its robots.txt
// names AI tools. Never written as the person's permission nor said as one: computed each time, so an older strom beside
// this one asks as before. The person's setting archive.way (auto, ask, manual) says how: ask — a question for each
// archive, as before; manual — nothing by default. Their decision for an archive always goes first.
//
// The person's permissions, the latch and the floor are kept in the user's settings folder (archives.json, beside
// consents.json — a file of its own: an older strom rewrites consents.json with what it knows and would lose them),
// keyed by the connector's own hosts, never wider. An agent may make an archive stricter; making it milder, giving
// a permission and accepting a connector's milder reading are the person's (cli requireHuman, a window).

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import net from "node:net";
import { spawnSync } from "node:child_process";
import { configDir, type Env } from "./paths.ts";
import { readJsonIfExists, writeJson } from "./json.ts";
import { acquireLock } from "./lock.ts";
import { archiveName, archiveOfPage, bare, browserDisallow, loopbackGuard, openByTerms, pageHosts, readPack, shippedTerms, strictestEntry, within, type KnownTerms, type WholeBook } from "./knownterms.ts";
import { webDomain } from "./metrics.ts";
import { BROWSER_JITTER, BROWSER_PACE, HUMAN_PACE, MIN_INTERVAL_MS, readHostState, REFUSED_FOREVER, robotsAll, robotsNamesAi, robotsVerdict, type NetVerdict, type Pace, type RefusedKind, type RobotsState, type ServicePace } from "./net.ts";
import { ARCHIVE_WAYS, loadUserConfig, Settings, type ArchiveWaySetting } from "./config.ts";
import { installation, type Installation } from "./self.ts";
import { settingsTrust } from "./trust.ts";
import { coversOf, shortAnswer, signedOf, signState, type Lapsed, type Paused, type Signed, type SignState } from "./signed.ts";
import type { ConnectorManifest } from "./connector.ts";
import type { RecordSet, Repository } from "./model.ts";
import type { Tree } from "./tree.ts";
import { browserState, type BrowserState } from "./browserhelp.ts";
import { detectAgent } from "./which.ts";

/** The levels, from the most strom does by itself to the least. */
export const LEVELS = ["allowed", "restricted", "manual", "forbidden"] as const;
export type Level = (typeof LEVELS)[number];
/** A level as read somewhere: unknown is restricted wherever strom decides. */
export type Claim = Level | "unknown";
export const CLAIMS: readonly Claim[] = ["allowed", "restricted", "manual", "forbidden", "unknown"];
/** The person's permission for an archive's images: slowly through strom, through their browser, or by hand. */
export const WAYS = ["slow", "browser", "manual"] as const;
export type Way = (typeof WAYS)[number];
/** The way a fetch takes its images: straight through strom, or through the user's browser. */
export type Route = "direct" | "browser";

const RANK: Record<Claim, number> = { allowed: 0, unknown: 1, restricted: 1, manual: 2, forbidden: 3 };

export function rank(l: Claim): number {
  return RANK[l];
}

/** The strictest of levels (undefined ones left out); restricted before unknown at the same rank (it is known). */
export function strictest(...ls: (Claim | undefined)[]): Claim {
  let out: Claim = "allowed";
  for (const l of ls) if (l && (RANK[l] > RANK[out] || (RANK[l] === RANK[out] && l === "restricted"))) out = l;
  return out;
}

/** A level as a floor keeps it: unknown is restricted. */
function asLevel(l: Claim): Level {
  return l === "unknown" ? "restricted" : l;
}

export { bare } from "./knownterms.ts";
export type { KnownTerms } from "./knownterms.ts";

/** A host given as an address, a host name or a wildcard: its bare name. */
export function hostOf(s: string): string {
  const t = s.trim().toLowerCase();
  if (/^https?:\/\//.test(t))
    try {
      return new URL(t).hostname;
    } catch {
      // as it is
    }
  return bare(t.replace(/\/.*$/, ""));
}

// ── the terms shipped with strom ─────────────────────────────────────────────

/** For tests in this process: the addresses a host name resolves to (else the system's resolver, once per name). */
export const termsHooks: { lookup?: (host: string) => string[] } = loopbackGuard;

const resolved = new Map<string, string[]>();

/** The addresses strom connects to for a host: an address as it is, a name as the system resolves it now. */
function addressesOf(host: string): string[] {
  const h = host.replace(/^\[|\]$/g, "");
  if (net.isIP(h)) return [h];
  if (termsHooks.lookup) return termsHooks.lookup(h);
  const kept = resolved.get(h);
  if (kept) return kept;
  let out: string[] = [];
  try {
    const r = spawnSync(process.execPath, ["-e", "require('node:dns').lookup(process.argv[1], { all: true }, (e, a) => process.stdout.write(JSON.stringify(e ? [] : a.map((x) => x.address))))", h], { encoding: "utf8", timeout: 10_000 });
    const v = JSON.parse(r.stdout || "[]") as unknown;
    out = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    out = [];
  }
  resolved.set(h, out);
  return out;
}

/** This computer itself: 127.0.0.0/8, ::1 (an IPv4 one mapped into IPv6 too). */
function loopback(a: string): boolean {
  const v4 = a.replace(/^::ffff:/i, "");
  return (net.isIPv4(v4) && v4.startsWith("127.")) || a === "::1";
}

/**
 * The known terms: strom's own (assets/archives.json), and for a test those of STROM_ARCHIVES_FILE — taken only with
 * settings of its own (STROM_CONFIG_DIR) and only besides strom's own: a level there can make an archive stricter,
 * never take strom's away. An "allowed" of that file (it confirms a connector, as strom's list does) only for this
 * computer itself — the addresses strom connects to all loopback (127.0.0.1, ::1, localhost: a name resolved, never
 * taken by its name) — and only in an isolated environment (STROM_ISOLATED, or strom run from its sources): a public
 * host given as allowed there is left out.
 */
export function knownTerms(env: Env): KnownTerms[] {
  const own = shippedTerms();
  if (!env.STROM_ARCHIVES_FILE || !env.STROM_CONFIG_DIR) return own;
  const isolated = env.STROM_ISOLATED === "1" || installation().kind === "source";
  const extra = readPack(path.resolve(env.STROM_ARCHIVES_FILE)).filter((k) => k.level !== "allowed" || (isolated && addressesOf(k.host).length > 0 && addressesOf(k.host).every(loopback)));
  // asked only while they still lead here: resolved again before each request (core/net.ts)
  for (const k of extra) if (k.level === "allowed") loopbackGuard.hosts.add(k.host.replace(/^\[|\]$/g, ""));
  return [...own, ...extra.map((k) => ({ ...k, extra: true }))];
}

/** The ways an archive lets a book be downloaded by hand, the most lenient first (KnownTerms.wholeBook). */
const WHOLE_BOOK: readonly WholeBook[] = ["offered", "allowed", "selected", "never"];

/**
 * What a person may download by hand of a book on a host, as the known terms say (spec 105): the most specific entry
 * that says it (at the same host the strictest), with the entry's host. A test's own list (STROM_ARCHIVES_FILE) says it
 * only of hosts strom's own list says nothing of — never laxer than strom's. Nothing known: undefined (a range only).
 */
export function wholeBookFor(env: Env, host: string): (NonNullable<KnownTerms["wholeBook"]> & { host: string }) | undefined {
  const hits = knownTerms(env).filter((k) => !!k.wholeBook && WHOLE_BOOK.includes(k.wholeBook.how) && typeof k.wholeBook.says === "string" && within(host, k.host));
  const own = hits.filter((k) => !k.extra);
  const best = (own.length ? own : hits).reduce<KnownTerms | undefined>(
    (a, b) =>
      !a ||
      b.host.split(".").length > a.host.split(".").length ||
      (b.host.split(".").length === a.host.split(".").length && WHOLE_BOOK.indexOf(b.wholeBook!.how) > WHOLE_BOOK.indexOf(a.wholeBook!.how))
        ? b
        : a,
    undefined,
  );
  return best ? { ...best.wholeBook!, host: best.host } : undefined;
}

/** What strom's known terms say of a host: the strictest entry for it or a site above it. */
export function termsFor(env: Env, host: string): KnownTerms | undefined {
  return strictestEntry(knownTerms(env).filter((k) => within(host, k.host)));
}

/**
 * A host's known terms expressly allow automated use (core/knownterms.ts openByTerms; strom's list, a test's own as
 * well): a Disallow of its robots.txt alone yields there, carefully (core/net.ts robotsYields).
 */
export function termsOpen(env: Env, host: string): boolean {
  return openByTerms(termsFor(env, host));
}

/** Every host of a connector is in strom's known terms: its level is a confirmed one (no takeover to confirm). */
export function coveredByTerms(env: Env, hosts: string[]): boolean {
  return hosts.length > 0 && hosts.every((h) => !!termsFor(env, bare(h)));
}

// ── what the person decided, kept in their settings folder ───────────────────

/** What strom keeps of a connector's reading, as it was when the person saw it (or strom took it over). */
export interface Seen {
  level: Claim;
  /** A hash of its terms and their summary then: a reading that changed is a new one. */
  termsHash?: string;
  /** The address of the terms then (the one page a forbidden archive is asked for besides robots.txt). */
  terms?: string;
  /** The service's pace it gave then: a faster one later counts only once the person accepts it. */
  pace?: { minIntervalMs?: number; perHour?: number };
  at: string;
  /** takeover: there when this strom first ran (it runs as before); person: accepted by the person; strom: made stricter. */
  by: "takeover" | "person" | "strom";
  /** The person kept this reading when the connector said it may do more: that milder reading is not asked again. */
  declined?: { to: Claim; termsHash: string; at: string };
}

export interface ArchiveRecord {
  /** The person's permission for the images. */
  way?: Way;
  at?: string;
  /** Where the person gave it: in their terminal, in a window of the system, in strom's menu, in the Strom app. */
  by?: "terminal" | "window" | "menu" | "app";
  connector?: string;
  terms?: string;
  /** The strictest level strom ever saw for the host: an agent makes it stricter, only the person milder. */
  floor?: Level;
  floorBy?: "strom" | "agent" | "person";
  floorAt?: string;
  /** The connector whose own reading made strom keep the floor (floorBy strom); none when the archive's terms or the tree did. */
  floorConnector?: string;
  /** Per connector of the host: its reading as strom keeps it (the latch). */
  seen?: Record<string, Seen>;
  /** Per connector: the service's pace when the person gave the permission (a connector not confirmed yet). */
  seenPace?: Record<string, { minIntervalMs?: number; perHour?: number }>;
  /** What the person's first decision changed (the record new, its connector and terms, the paces it kept, its question): put back by "ask again". */
  prior?: { none?: boolean; connector?: string; terms?: string; seenPace?: string[]; /** Kept by an older strom: no longer brought back. */ pending?: PendingQuestion };
  /**
   * The host refused strom's client (core/net.ts RefusedKind client): left alone until the person lifts it (strom allow
   * host --unblock) — kept here too, where an agent cannot write: a shared folder's net/ wiped lifts nothing.
   */
  refused?: { host: string; at: string; status?: number; connector?: string };
  /** The host's robots.txt keeps automated tools off the whole site (its line): browser only — kept here as refused is. */
  robots?: { host: string; at: string; line: string };
  /**
   * Strom's own way straight to the archive met something nobody decided about (spec 205 K2.1): its robots.txt keeps
   * the path of the images off (`line`, `path`), or the site showed its check whether a person is there. The default
   * way goes on through the browser from then on. Never a permission; gone with the person's "slowly", their "ask
   * again", and a robots.txt read later that lets the path in.
   */
  shut?: Shut;
  /** The person left a refusal as it is (strom allow archive --done): nothing asked about it again (`refusal`: which one). */
  left?: { at: string; refusal: string };
  /**
   * The person's word on the whole book the archive's terms offer or allow (spec 105 K6.2, core/wholebook.ts): false —
   * not there for them (a new account the archive has not approved yet): its books image by image; true — there again.
   * None: as the terms say. Keyed by the host of strom's list that says it (KnownTerms.wholeBook).
   */
  wholeBook?: { have: boolean; at: string; by: "terminal" | "app" };
  /**
   * The person's signed consent to an archive that keeps its images for a person's hand itself, what stopped it, and
   * what ended it (core/signed.ts): at most one of them, the same at every host of the archive. `signed` is
   * written by the person's answer in the research's own window alone (core/archivesign.ts); a pause and a lapse go
   * only with a new signature, or taken back by the person.
   */
  signed?: Signed;
  paused?: Paused;
  lapsed?: Lapsed;
}

/** What strom's own way straight to an archive met (ArchiveRecord.shut). */
export interface Shut {
  why: "robots" | "check";
  /** The host that said it (an image server of the archive too). */
  host: string;
  at: string;
  /** robots: its line, and the path asked for. check: whose check it is ("Cloudflare"). */
  line?: string;
  path?: string;
  name?: string;
}

/**
 * Why an archive's default way does not go on without the person (spec 205 K2.2, K2.3): browser — only a browser goes
 * there and the research's agent has none strom keeps here (connected: the question is gone by itself); login, check —
 * the archive asks for a login, or whether a person is there, in the browser; downloads — the browser holds back the
 * site's files; refused — the archive refused strom (401/403): by hand, or left as it is, never another way.
 */
export const TROUBLES = ["browser", "login", "check", "downloads", "refused"] as const;
export interface Trouble {
  kind: (typeof TROUBLES)[number];
  /** The host it happened at. */
  host: string;
  /** refused, login, check: until when strom leaves the host alone (a refusal of strom's client: until the person lifts it). */
  until?: number;
  status?: number;
  /** browser: the research whose agent has no browser. */
  root?: string;
  /** downloads: how many times the agent's browser was tried, and since when (core/saveagain.ts). */
  tries?: number;
  since?: string;
}

/** A question for the person that waits (the menu's What waits for you shows them; core/terms.ts only keeps them). */
export interface PendingQuestion {
  /**
   * permission: the images of a restricted archive need the person's decision; takeover: the connectors there when
   * this strom first ran are to be confirmed once (they run as before meanwhile); milder: a connector says now that
   * an archive allows more than it said before.
   */
  kind: "permission" | "takeover" | "milder";
  key: string;
  at: string;
  host?: string;
  connector?: string;
  /** The archive as a person names it. */
  title?: string;
  level?: Claim;
  /** permission: the way asked for (that of the connector's route). */
  way?: "slow" | "browser";
  /** permission: the ways the person may choose. */
  choices?: Way[];
  /** permission: the archive lets automated tools in only through a person's browser — never "slowly". */
  browserOnly?: boolean;
  /**
   * permission: not what the archive's terms want decided first, but its default way that met trouble — what happened;
   * `choices` are then through the browser (once the person did their part) and by hand, after a refusal by hand alone.
   */
  trouble?: Trouble;
  /** permission: when a window of the system asked it last (no other window for it within a day). */
  window?: string;
  terms?: string;
  quote?: string;
  /** The quote is strom's known terms of the archive, the site's robots.txt as strom's list quotes it, the archive's reply strom's list quotes, or the connector's own reading (its termsSummary, D5). */
  quoteBy?: "strom" | "connector" | "robots" | "reply";
  /** The day of the archive's reply quoted (quoteBy reply). */
  replied?: string;
  /** permission: the research and the task that needed it last. */
  tree?: string;
  task?: string;
  /** permission: every research's task that needed it (`at` is when it was first asked, `last` the latest try). */
  tasks?: { tree: string; task: string }[];
  /** permission: how many times a command needed it. */
  tries?: number;
  /**
   * permission: the hosts of one archive its question is for (read so, never written: each host keeps its own question
   * in the file, as every strom before wrote it) — `host` is the one asked first. Only where there are several.
   */
  archiveHosts?: string[];
  last?: string;
  /** takeover: the connectors taken over (those strom's known terms do not know). */
  connectors?: string[];
  /** takeover: each one's hosts (a list grown later covers more of them). */
  hosts?: Record<string, string[]>;
  /** milder: what was kept, and what the connector says now. */
  from?: Claim;
  to?: Claim;
}

export interface ArchivesStore {
  archives: Record<string, ArchiveRecord>;
  pending: PendingQuestion[];
  /** When this strom first looked at the connectors here, and which it took over as they were. */
  takeover?: { at: string; connectors: string[]; fresh?: boolean };
  /** The file is there but cannot be read (never written: a store written whole leaves it out). */
  broken?: boolean;
}

export function archivesFile(env: Env): string {
  return path.join(configDir(env), "archives.json");
}

export function loadArchives(env: Env): ArchivesStore {
  let v: Partial<ArchivesStore> | undefined;
  let broken = false;
  try {
    v = readJsonIfExists<Partial<ArchivesStore>>(archivesFile(env));
    if (v !== undefined && (!v || typeof v !== "object" || Array.isArray(v))) broken = true;
  } catch {
    v = undefined; // a file cut short: what it held is asked again — never more allowed than before
    broken = true;
  }
  const archives = v?.archives && typeof v.archives === "object" && !Array.isArray(v.archives) ? v.archives : {};
  // a consent to a range of images through the browser an older strom kept (spec 132, gone since: batches of spec 155
  // save the images): never read or shown, gone at the next write
  for (const r of Object.values(archives)) if (r && typeof r === "object") delete (r as { range?: unknown }).range;
  const pending = Array.isArray(v?.pending) ? v.pending.filter((p) => p && typeof p.key === "string") : [];
  return { archives, pending, ...(v?.takeover && typeof v.takeover === "object" ? { takeover: v.takeover } : {}), ...(broken ? { broken: true } : {}) };
}

/**
 * Work on the store under its lock, read afresh: `save` writes it whole. Several strom processes run side by side, none
 * wipes out what another saved meanwhile; what stands on it beside it (core/archivesign.ts) is written under the same
 * lock. Undefined when it cannot be written here (an agent's sandbox: the settings folder is not its to write).
 */
export function withArchives<T>(env: Env, work: (s: ArchivesStore, save: () => void) => T): { did: T } | undefined {
  const file = archivesFile(env);
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const release = acquireLock(`${file}.lock`, { owner: "strom archives", waitMs: 10_000, staleMs: 60_000 });
    try {
      const s = loadArchives(env);
      return {
        did: work(s, () => {
          delete s.broken;
          writeJson(file, s);
        }),
      };
    } finally {
      release();
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code ?? "";
    if (["EACCES", "EPERM", "EROFS"].includes(code)) return undefined;
    throw err;
  }
}

/** Change the store (withArchives). False when it cannot be written here — what was decided holds for this command only. */
export function updateArchives(env: Env, change: (s: ArchivesStore) => void): boolean {
  return !!withArchives(env, (s, save) => {
    change(s);
    save();
  });
}

/**
 * The questions that wait for the person. The connectors taken over: only those whose hosts strom's known terms do not
 * know (a list grown since covers more) — none left, no question.
 */
export function pendingQuestions(env: Env): PendingQuestion[] {
  const store = loadArchives(env);
  // a question of an archive's images left from a strom that asked, or from the setting "ask": the default way needs none
  // (the file keeps it: a strom beside this one reads it as before)
  const asks = !store.pending.some((q) => q.kind === "permission") || archivesMode(env) === "ask";
  return oneArchive(
    store.pending.flatMap((q) => {
      if (q.kind === "permission" && q.trouble) return troubleStands(env, store, q) ? [q] : [];
      // (nor one by hand for a reason of its own in strom's list: nothing to choose there, whatever the setting)
      if (q.kind === "permission" && (!asks || (q.host && handByList(env, q.host))) && q.host && !store.archives[q.host]?.way) return [];
      if (q.kind !== "takeover" || !q.hosts) return [q];
      const left = (q.connectors ?? []).filter((n) => !q.hosts?.[n] || !coveredByTerms(env, q.hosts[n]!));
      return left.length ? [{ ...q, connectors: left }] : [];
    }),
  );
}

/**
 * Does the trouble of a question still stand: nobody decided for the archive since, the refusal holds and was not left
 * as it is, the browser is still not there. Reckoned each time: what is over asks nothing (its tasks come back).
 */
export function troubleStands(env: Env, store: ArchivesStore, q: PendingQuestion): boolean {
  const x = q.trouble;
  if (!x || !q.host) return false;
  const rec = store.archives[q.host] ?? {};
  // (an archive by hand whose images the person's consent lets the browser save: theirs to log in, to let its files through)
  if (rec.signed && x.kind !== "refused" && x.kind !== "browser") return !!signStateOf(env, store, q.host, [])?.signed;
  if (rec.paused && x.kind === "refused") return false;
  if (rec.way === "manual") return false;
  // ("slowly" is their word to go straight there again: the browser's trouble is over)
  if (x.kind !== "refused" && rec.way === "slow") return false;
  if (x.kind === "refused") {
    if (rec.left?.refusal === refusalOf(x)) return false;
    return x.until === undefined || x.until >= REFUSED_FOREVER ? rec.refused?.host === x.host : x.until > Date.now();
  }
  if (archivesMode(env) === "manual" && !rec.way) return false;
  // by hand for a reason of its own since (strom's list said more): no browser to connect nor to log in with there
  if (!rec.way && handByList(env, q.host)) return false;
  return x.kind !== "browser" || browserOfAsked(env, x) !== "ready";
}

/** The browser of the agent that works in the research a question about a missing browser comes from, as it is now. */
export function browserOfAsked(env: Env, x: Pick<Trouble, "root">): BrowserState {
  let config: Tree["config"] | undefined;
  try {
    config = x.root ? readJsonIfExists<Tree["config"]>(path.join(x.root, "strom.json")) : undefined;
  } catch {
    // the research cannot be read now: the person's own setting of the agent
  }
  return browserState(env, detectAgent(env) ?? new Settings(env, {}).agent(config).value, x.root).state;
}

/** Which refusal a question is about: the host, and until when strom leaves it alone. */
function refusalOf(x: Trouble): string {
  return `${x.host} ${x.until === undefined || x.until >= REFUSED_FOREVER ? "client" : x.until}`;
}

/** The hosts a question is for: those of its archive, else its own. */
export function questionHosts(q: Pick<PendingQuestion, "host" | "archiveHosts">): string[] {
  return q.archiveHosts?.length ? q.archiveHosts : q.host ? [q.host] : [];
}

/**
 * The questions about the images of one archive — its hosts (the site's pages, its image servers) asked one by one,
 * the same connector, site and terms — read as one: since the first time asked, the tasks of them all (each once), the
 * ways every host may go. Each host keeps its own question in the file (an older strom reads them as before).
 */
function oneArchive(qs: PendingQuestion[]): PendingQuestion[] {
  const groups = new Map<string, PendingQuestion[]>();
  const out: (PendingQuestion | PendingQuestion[])[] = [];
  for (const q of qs) {
    if (q.kind !== "permission" || !q.host) {
      out.push(q);
      continue;
    }
    const key = JSON.stringify([q.connector ?? "", webDomain(q.host), q.terms ?? ""]);
    const g = groups.get(key);
    if (g) g.push(q);
    else {
      const fresh = [q];
      groups.set(key, fresh);
      out.push(fresh);
    }
  }
  return out.map((x) => (Array.isArray(x) ? (x.length === 1 ? x[0]! : merged(x)) : x));
}

function merged(qs: PendingQuestion[]): PendingQuestion {
  const all = [...qs].sort((a, b) => a.at.localeCompare(b.at));
  const first = all[0]!;
  const latest = (f: (q: PendingQuestion) => string | undefined) => all.map(f).filter((x): x is string => !!x).sort().at(-1);
  const tasks: { tree: string; task: string }[] = [];
  for (const q of all) for (const t of q.tasks ?? (q.tree && q.task ? [{ tree: q.tree, task: q.task }] : [])) if (!tasks.some((x) => x.tree === t.tree && x.task === t.task)) tasks.push(t);
  const lastAsked = [...all].sort((a, b) => (a.last ?? a.at).localeCompare(b.last ?? b.at)).at(-1)!;
  const browserOnly = all.some((q) => q.browserOnly);
  const choices = all.every((q) => q.choices) ? first.choices!.filter((w) => all.every((q) => q.choices!.includes(w)) && !(browserOnly && w === "slow")) : undefined;
  const title = all.find((q) => q.title)?.title;
  const trouble = (all.find((q) => q.trouble?.kind === "refused") ?? all.find((q) => q.trouble))?.trouble;
  const level = all.some((q) => q.level) ? strictest(...all.map((q) => q.level)) : undefined;
  const way = browserOnly ? "browser" : first.way;
  const window = latest((q) => q.window);
  const last = latest((q) => q.last);
  return {
    ...first,
    archiveHosts: [...new Set(all.map((q) => q.host!))],
    ...(title ? { title } : {}),
    ...(level ? { level } : {}),
    ...(way ? { way } : {}),
    ...(choices ? { choices: choices.includes("manual") ? choices : [...choices, "manual"] } : {}),
    ...(browserOnly ? { browserOnly } : {}),
    ...(trouble ? { trouble } : {}),
    ...(window ? { window } : {}),
    ...(lastAsked.tree ? { tree: lastAsked.tree } : {}),
    ...(lastAsked.task ? { task: lastAsked.task } : {}),
    ...(tasks.length ? { tasks } : {}),
    // one command asks all the archive's hosts at once: the most any host was needed
    tries: Math.max(...all.map((q) => q.tries ?? 1)),
    ...(last && last > first.at ? { last } : {}),
  };
}

export function dropPending(s: ArchivesStore, key: string): void {
  s.pending = s.pending.filter((p) => p.key !== key);
}

function putPending(s: ArchivesStore, q: PendingQuestion): void {
  const old = s.pending.find((p) => p.key === q.key);
  dropPending(s, q.key);
  // a window shown stays said: none again for it within a day of it
  const next = old?.window && !q.window ? { ...q, window: old.window } : q;
  if (q.kind === "permission" && old) {
    // asked again: since when it waits stays the first time, the tasks gather (every research's), the tries count
    const tasks = [...(old.tasks ?? (old.tree && old.task ? [{ tree: old.tree, task: old.task }] : []))];
    for (const t of q.tasks ?? []) if (!tasks.some((x) => x.tree === t.tree && x.task === t.task)) tasks.push(t);
    Object.assign(next, { at: old.at, last: q.at, tries: (old.tries ?? 1) + 1, ...(tasks.length ? { tasks } : {}) });
  }
  s.pending.push(next);
}

// ── connectors as strom reads them ───────────────────────────────────────────

export interface ConnectorLike {
  name: string;
  manifest: Pick<ConnectorManifest, "hosts" | "policy" | "browser" | "title"> & Partial<Pick<ConnectorManifest, "can" | "routes">>;
}

/** A connector's own reading: policy.automation, at least restricted behind a bot check (browser.pages). */
export function claimOf(c: ConnectorLike): Claim {
  const a = c.manifest.policy.automation as Claim;
  return c.manifest.browser?.pages ? strictest(CLAIMS.includes(a) ? a : "unknown", "restricted") : CLAIMS.includes(a) ? a : "unknown";
}

export function termsHash(c: ConnectorLike): string {
  return crypto.createHash("sha256").update(`${c.manifest.policy.terms ?? ""}\n${c.manifest.policy.termsSummary ?? ""}`).digest("hex").slice(0, 16);
}

function seenOf(c: ConnectorLike, by: Seen["by"]): Seen {
  const p = c.manifest.policy.pace;
  const pace = p && (p.minIntervalMs !== undefined || p.perHour !== undefined) ? { ...(p.minIntervalMs !== undefined ? { minIntervalMs: p.minIntervalMs } : {}), ...(p.perHour !== undefined ? { perHour: p.perHour } : {}) } : undefined;
  return { level: claimOf(c), termsHash: termsHash(c), ...(c.manifest.policy.terms ? { terms: c.manifest.policy.terms } : {}), ...(pace ? { pace } : {}), at: new Date().toISOString(), by };
}

/**
 * The connectors there when this strom first looks (R2, the review's way): taken over with their reading as it is —
 * they run as before — and one question for the person to confirm them all. A new strom on this computer (no strom
 * ran here before) takes over nothing: every connector it meets is new, its "allowed" waits for the person's word at
 * its first image. Done once; whatever is changed later is the latch's.
 */
export function takeOverConnectors(env: Env, connectors: ConnectorLike[], fresh: boolean): void {
  if (loadArchives(env).takeover) return;
  updateArchives(env, (s) => takeOverInto(env, s, connectors, fresh));
}

function takeOverInto(env: Env, s: ArchivesStore, connectors: ConnectorLike[], fresh: boolean): void {
  if (s.takeover) return;
  const at = new Date().toISOString();
  if (fresh) {
    s.takeover = { at, connectors: [], fresh: true };
    return;
  }
  for (const c of connectors)
    for (const h of c.manifest.hosts.map(bare)) {
      const rec = (s.archives[h] ??= {});
      (rec.seen ??= {})[c.name] ??= seenOf(c, "takeover");
    }
  const names = connectors.map((c) => c.name).sort();
  s.takeover = { at, connectors: names };
  // the person confirms only what strom's known terms do not know: a connector of hosts the list has needs no word
  const asked = connectors.filter((c) => !coveredByTerms(env, c.manifest.hosts));
  if (asked.length)
    putPending(s, {
      kind: "takeover",
      key: "takeover",
      at,
      connectors: asked.map((c) => c.name).sort(),
      hosts: Object.fromEntries(asked.map((c) => [c.name, [...new Set(c.manifest.hosts.map(bare))]])),
    });
}

// ── the level ────────────────────────────────────────────────────────────────

/** What decides an archive's level, for the person and the agent to read. */
export type LevelSource = "connector" | "new connector" | "kept" | "pages" | "terms" | "tree" | "floor" | "robots" | "check" | "refused";

/**
 * Why the default way is what it is: default — the first the archive and the connector let; setting — archive.way
 * manual; consent — its terms want the archive's own consent first; ai — it names AI tools it does not let in;
 * account — the person's own paid account, its terms not known; no-browser — only a browser goes there and the agent
 * has none strom keeps; closed — every way is closed to tools.
 */
export type AutoWhy = "default" | "setting" | "consent" | "ai" | "account" | "no-browser" | "closed";
export interface AutoWay {
  way: Way;
  why: AutoWhy;
}

/** Why strom's default way for an archive is by hand, in words for the agent. */
export function autoReason(why: AutoWhy): string {
  return why === "setting"
    ? "the setting archive.way: by hand only"
    : why === "consent"
      ? "its terms want the archive's own consent first"
      : why === "ai"
        ? "it keeps AI tools off by name"
        : why === "account"
          ? "it is the person's own paid account, and its terms for tools are not known"
        : why === "no-browser"
          ? "only a browser goes there, and strom keeps none for this agent here"
          : "it keeps automated tools off, a browser too";
}

/**
 * Why an archive is by a person's hand only for a reason of its own — its terms, or strom's default way there
 * (ArchiveLevel.handOnly): no way through a browser is offered nor hinted (spec 205 N2). None: another way is open,
 * or the hand is the person's own choice, or only a browser is missing here.
 */
export function ownHandSaid(a: Pick<ArchiveLevel, "level" | "handOnly">): string | undefined {
  return a.level === "manual" ? "its terms keep it for a person's hand" : a.handOnly ? autoReason(a.handOnly) : undefined;
}

/**
 * Why no milder way than by hand may be given to an archive (ArchiveLevel.closedBy): strom allow archive --way
 * slow|browser is refused there, as at a level by hand only. A decision the person made before stays and works on.
 */
export function closedToWay(a: Pick<ArchiveLevel, "closedBy" | "permission">, way: Way): string | undefined {
  return a.closedBy && way !== "manual" && way !== a.permission ? autoReason(a.closedBy) : undefined;
}

/** The way an archive's images go: the person's decision, else strom's default. */
export function wayOf(a: Pick<ArchiveLevel, "permission" | "auto">): Way | undefined {
  return a.permission ?? a.auto?.way;
}

export interface ArchiveLevel {
  /** The host the level is kept for: the connector's own host (bare), else the address's. */
  host: string;
  level: Claim;
  /** Each source that gives the level (several may). */
  from: LevelSource[];
  /** The person's permission for the images, if any. */
  permission?: Way;
  /** The way strom takes its images where the person decided nothing (never their permission, never written). */
  auto?: AutoWay;
  /**
   * By hand for a reason of the archive's own (its terms name AI, its written consent, an account, closed to tools),
   * nothing milder decided by the person: no way through a browser is offered nor hinted there, to anybody. Not a
   * browser missing here, nor the person's "by hand" where the archive allows more.
   */
  handOnly?: AutoWhy;
  /**
   * The archive itself keeps its images for a person's hand — its written consent wanted, AI tools kept off by name,
   * every tool kept off —, whatever the person decided before: no milder way is given any more (closedToWay). Never
   * for the person's own account (account): there they still choose the browser.
   */
  closedBy?: "consent" | "ai" | "closed";
  /**
   * The level rests on terms nobody has read yet: a connector that found none (or one the person has not confirmed),
   * and the floor strom kept of that same reading — restricted as a floor, still not terms that restrict.
   */
  termsUnknown?: true;
  /** The archive as a person names it: strom's known terms, the tree's archive, the connector's title. */
  title?: string;
  /** Where its terms are, and the sentence quoted (strom's known terms first, else the connector's reading). */
  terms?: string;
  quote?: string;
  /** The quote is the connector's own reading (its termsSummary), not strom's known terms (D5); robots: the site's robots.txt, not its terms; reply: the archive's written reply (on the day `replied`), not its terms. */
  quoteBy?: "strom" | "connector" | "robots" | "reply";
  replied?: string;
  /** A connector that says now the archive allows more than before: kept as before until the person accepts it. */
  milder?: { connector: string; from: Claim; to: Claim };
  /** The tree's archive that gave a stricter level. */
  repository?: string;
  /** Its name as the research records it. */
  repositoryName?: string;
  /** The archive holds the host through a record set of its on this site (not its own address): the set and the host of its address. */
  recordset?: { id: string; host: string };
  /** What strom's known terms say the level covers ("catalogue only"), for the agent. */
  scope?: string;
  /**
   * Automated tools only through a person's browser: no direct request at all (catalogue, test, probe, images); the
   * permission is "through the browser" or by hand, never "slowly". By its robots.txt (the line), strom's known terms, or the check
   * whether a person is there that it showed strom (the person's "slowly" tries again).
   */
  browserOnly?: { by: "robots" | "terms" | "check"; line?: string };
  /**
   * What strom's own way straight there met, where it holds (nobody decided "slowly"): the images go no more that way
   * by default. robots: a path of it (its catalogue still goes); check: the whole site (browserOnly too).
   */
  shut?: Shut;
  /** What the host's robots.txt says, as strom last read it (the paths it keeps automated tools off). */
  robots?: { at: number; status: number; disallow: string[] };
  /** The host refused strom's client: forbidden until the person lifts it (strom allow host <host> --unblock). */
  refused?: { host: string; kind: RefusedKind; until?: number; unreadable?: boolean; at?: string };
  /** An agent's command with settings not verified as the person's (core/trust.ts): why — no permission taken from them. */
  unverified?: string;
  /**
   * The archive's signature as it stands for every host of it (core/signed.ts): signed — it holds; paused — the archive
   * refused since; lapsed — what the archive says is no more what was signed. The level and the way stay by hand; what
   * a signature opens is given to allows() on its own. None of them: the archive never had one, and nothing is said.
   */
  signed?: Signed;
  paused?: Paused;
  lapsed?: Lapsed;
}

export interface LevelInput {
  connector?: ConnectorLike;
  /** The host or an address on it. */
  url: string;
  /** Connectors of the plugins folder, for the first look of this strom (takeover): they run as before. */
  all?: () => ConnectorLike[];
  /** Repositories and record sets of the family tree the work is for. */
  tree?: Pick<Tree, "list">;
  /** Don't write what strom saw (floor, takeover): a dry run, a reading command. */
  readOnly?: boolean;
  /** <shared>/net — the limiter's state of the hosts: their robots.txt and refusals. */
  net?: string;
  /**
   * The level as it would be without these — the archive's refusal of strom's client, the person's decision about its
   * way (core/archivesview.ts: what the archive allows, strom's own way there). Only said, never gone by: read only.
   */
  without?: { refused?: boolean; way?: boolean };
  /** Read once for the levels of many hosts at one moment (core/archivesview.ts); the settings only with readOnly. */
  sites?: TreeSites;
  store?: ArchivesStore;
}

function urlHost(u: string | undefined): string | undefined {
  if (!u) return undefined;
  // (every book's address for each host asked about, at every /status: an address is read once)
  if (hostsRead.has(u)) return hostsRead.get(u);
  let host: string | undefined;
  try {
    host = new URL(u).hostname.toLowerCase();
  } catch {
    // no address
  }
  if (hostsRead.size >= HOSTS_READ_MAX) hostsRead.clear();
  hostsRead.set(u, host);
  return host;
}
/** The hosts of the addresses read lately (urlHost), at most HOSTS_READ_MAX: then forgotten all at once. */
const hostsRead = new Map<string, string | undefined>();
const HOSTS_READ_MAX = 10_000;

/** The entries of strom's own list that state the terms of a host (a level other than unknown). */
function listStating(host: string): KnownTerms[] {
  return shippedTerms().filter((k) => within(host, k.host) && k.level !== "unknown");
}

/**
 * The archive of a research's record is the one whose terms the list gives for a portal of its: every entry of the
 * list stating the portal's terms has them (its terms or its terms page) on the site of the archive's own address —
 * the archive's portal under another domain (ebadatelna.soapraha.cz, its terms on soapraha.gov.cz). K051 N1.
 */
function listedAsOwn(stating: KnownTerms[], own: string | undefined): boolean {
  if (!own || !stating.length) return false;
  const site = webDomain(own);
  return stating.every((k) => [k.terms, k.termsPage].some((u) => {
    const h = urlHost(u);
    return !!h && webDomain(h) === site;
  }));
}

/**
 * The tree's archive for a host's site (its registrable domain), only to be stricter: by the archive's own address, or
 * by the address of a record set of its — the latter only where strom's own list does not state the host's terms (a
 * portal of the list follows its terms and the other sources, never the level of an archive whose book it shows; K051),
 * or where the list gives the portal the terms of that very archive (its own portal under another domain; K051 N1).
 * At the same level its own address before a record set's. `taken`: the person took the site as any whose terms are not
 * known (takenAsUnknown) — an archive by hand no more holds it through a book of its there.
 */
function treeLevel(tree: LevelInput["tree"], host: string, sites: TreeSites | undefined = tree && treeSites(tree), taken = false): { level: Level; repo: Repository; recordset?: { id: string; host: string } } | undefined {
  if (!sites?.repos.length) return undefined;
  const site = webDomain(host);
  const { repos } = sites;
  const stating = listStating(host);
  let best: { level: Level; repo: Repository; recordset?: { id: string; host: string } } | undefined;
  for (const r of repos) {
    const own = urlHost(r.url);
    let hit: { level: Level; repo: Repository; recordset?: { id: string; host: string } } | undefined;
    if (own && webDomain(own) === site) hit = { level: r.automation as Level, repo: r };
    else if (!stating.length || listedAsOwn(stating, own)) {
      const recordset = taken && !stating.length && r.automation === "manual" ? undefined : sites.first(site, r.id);
      if (recordset) hit = { level: r.automation as Level, repo: r, recordset };
    }
    if (!hit) continue;
    if (!best || rank(hit.level) > rank(best.level) || (rank(hit.level) === rank(best.level) && best.recordset && !hit.recordset)) best = hit;
  }
  return best;
}

/**
 * The person's word on a site whose terms are not known: as any such archive ("restricted", their own level of that
 * host, in settings verified as theirs). It comes before "by hand" the site has only through a book of an archive by
 * hand on it — before nothing else: the terms of the site or of its downloader, the archive's own site, an archive that
 * lets no automated access in and every other host hold as they did (B096).
 */
function takenAsUnknown(env: Env, host: string, rec: ArchiveRecord | undefined, verified: boolean): boolean {
  return verified && rec?.floorBy === "person" && rec.floor === "restricted" && !termsKnown(env, host);
}

/** Whether strom's list, or one of the person's or a test's own, states the terms of a host. */
export function termsKnown(env: Env, host: string): boolean {
  return listStating(host).length > 0 || (termsFor(env, host)?.level ?? "unknown") !== "unknown";
}

/**
 * Whether the person took the site of a book as any whose terms are not known, so that its archive's "by hand" is not
 * the book's (the brief): the host of its address, or the downloaders' of it. Never the archive's own site.
 */
export function bookSiteTaken(env: Env, repo: Pick<Repository, "automation" | "url"> | undefined, url: string | undefined, connectors: ConnectorLike[]): boolean {
  const host = urlHost(url);
  if (!host || repo?.automation !== "manual") return false;
  const own = urlHost(repo.url);
  if (own && webDomain(own) === webDomain(host)) return false;
  const { archives } = loadArchives(env);
  const { verified } = settingsTrust(env);
  return [host, ...connectors.map((c) => keyHost(c, url!))].some((h) => takenAsUnknown(env, h, archives[h], verified));
}

/** The archives of a tree that say a level, and the first record set of each at a site (its registrable domain). */
export interface TreeSites {
  repos: Repository[];
  first: (site: string, repository: string) => { id: string; host: string } | undefined;
}

/** Read once for the levels of many hosts of one tree (LevelInput.sites): its record sets are gone through once, when asked. */
export function treeSites(tree: Pick<Tree, "list">): TreeSites {
  let at: Map<string, { id: string; host: string }> | undefined;
  const key = (site: string, repository: string) => `${repository} ${site}`;
  return {
    repos: tree.list<Repository>("repository").filter((r) => !r.retracted && r.automation !== "unknown"),
    first(site, repository) {
      if (!at) {
        at = new Map();
        for (const b of tree.list<RecordSet>("recordset")) {
          const h = b.retracted || !b.repository ? undefined : urlHost(b.url);
          const k = h && key(webDomain(h), b.repository!);
          if (k && !at.has(k)) at.set(k, { id: b.id, host: h! });
        }
      }
      return at.get(key(site, repository));
    },
  };
}

/** The host a connector keeps its level and permission for: the one of its hosts the address is on. */
export function keyHost(c: ConnectorLike | undefined, url: string): string {
  // a page of an archive on a host it shares with another service: that archive's (KnownTerms.pagesAt)
  const its = archiveOfPage(url);
  if (its) return its;
  const h = hostOf(url);
  if (!c) return h;
  const own = c.manifest.hosts.map(bare).filter((x) => within(h, x)).sort((a, b) => b.length - a.length)[0];
  return own ?? h;
}

/** The addresses the archive of a host had before (KnownTerms.movedFrom). */
export function formerHosts(env: Env, host: string): string[] {
  return [...new Set(knownTerms(env).filter((k) => k.host === host).flatMap((k) => (Array.isArray(k.movedFrom) ? k.movedFrom.map(bare) : [])))];
}

/**
 * What restricts an archive from outside the record of its host: the person's default settings folder (`beside`) and
 * what was decided at an address the archive moved from (`former`) — its floor, "by hand", a refusal of strom's client.
 * Nothing that gives is taken from there. A level or a way the person decided at the new address since comes first.
 */
function decidedBefore(rec: ArchiveRecord, beside: ArchiveRecord, former: ArchiveRecord[], verified: boolean): ArchiveRecord {
  const out = { ...beside };
  const since = (now: string | undefined, then: string | undefined) => verified && (now ?? "") >= (then ?? "");
  for (const f of former) {
    if (f.floor && !(rec.floor && rec.floorBy === "person" && since(rec.floorAt, f.floorAt))) out.floor = out.floor ? asLevel(strictest(out.floor, f.floor)) : f.floor;
    if (f.way === "manual" && !(rec.way && since(rec.at, f.at))) out.way = "manual";
    if (f.refused && !out.refused) out.refused = f.refused;
  }
  return out;
}

/**
 * The level of an archive's host for a connector (or for an address with none): the strictest of the connector's
 * reading (latched), its bot check, the tree's archive, strom's known terms and the floor — with the person's
 * permission and what the person reads of its terms. Writes what it saw — the first look (takeover), a floor made
 * stricter — unless readOnly; a store it cannot write changes nothing of the answer.
 */
export function archiveLevel(env: Env, given: LevelInput): ArchiveLevel {
  // (a connector of the shared host is of its other service, never of the archive's pages there)
  const input = given.connector && archiveOfPage(given.url) ? { ...given, connector: undefined } : given;
  let store = (input.readOnly && input.store) || loadArchives(env);
  if (!store.takeover && !input.readOnly && !input.without && input.all) {
    const all = input.all();
    // written for the next one; the first look holds for this command whatever happens to the file
    updateArchives(env, (s) => takeOverInto(env, s, all, false));
    takeOverInto(env, store, all, false);
    store = loadArchives(env).takeover ? loadArchives(env) : store;
  }
  const host = keyHost(input.connector, input.url);
  const { without } = input;
  const past = <T extends ArchiveRecord>(r: T): T => {
    if (!without?.way) return r;
    const { way: _w, ...rest } = r;
    return rest as T;
  };
  const rec = past(store.archives[host] ?? {});
  // whose settings these are (core/trust.ts): from a folder not verified as the person's nothing that gives — no
  // permission, no acceptance, no milder level —, from every place what restricts, the person's default folder too
  const trust = settingsTrust(env);
  const theirs = trust.restrictionsFrom ? loadArchives({ STROM_CONFIG_DIR: trust.restrictionsFrom }).archives : {};
  const moved = [...new Set([...formerHosts(env, host), ...pageHosts(host)])];
  const other: ArchiveRecord = decidedBefore(rec, past(theirs[host] ?? {}), moved.flatMap((h) => [store.archives[h], theirs[h]]).filter((r): r is ArchiveRecord => !!r).map(past), trust.verified);
  const c = input.connector;
  const from: { level: Claim; by: LevelSource }[] = [];
  let milder: ArchiveLevel["milder"];
  // strom's known terms of the host: a confirmed level — a connector's allowed there needs no person's word
  const known = termsFor(env, host);
  if (c) {
    const claim = claimOf(c);
    const seen = trust.verified ? rec.seen?.[c.name] : undefined;
    // a reading strom kept stricter, where it cannot be taken as the person's word: a restriction still
    for (const kept of [trust.verified ? undefined : rec.seen?.[c.name], other.seen?.[c.name]]) if (kept && rank(kept.level) > rank(claim)) from.push({ level: kept.level, by: "kept" });
    // a connector that found no terms says nothing where strom knows them
    if (claim === "unknown" && known && !seen) {
      // (its bot check below still counts)
    } else if (!seen) from.push({ level: claim === "allowed" && !known ? "unknown" : claim, by: claim === "allowed" && !known ? "new connector" : "connector" });
    else if (rank(claim) >= rank(seen.level)) from.push({ level: claim === "unknown" && known ? known.level : claim, by: "connector" });
    else {
      from.push({ level: seen.level, by: "kept" });
      milder = { connector: c.name, from: seen.level, to: claim };
    }
    if (c.manifest.browser?.pages) from.push({ level: "restricted", by: "pages" });
  }
  if (known) from.push({ level: known.level, by: "terms" });
  // (the research's record of the archive may still have its old address)
  const taken = takenAsUnknown(env, host, rec, trust.verified);
  const t = [host, ...moved].map((h) => treeLevel(input.tree, h, input.sites, taken)).reduce((a, b) => (b && (!a || rank(b.level) > rank(a.level)) ? b : a));
  if (t) from.push({ level: t.level, by: "tree" });
  const live = strictest(...from.map((f) => f.level));
  const floor = rec.floor || other.floor ? asLevel(strictest(rec.floor, other.floor)) : undefined;
  if (floor) from.push({ level: floor, by: "floor" });
  // what the host itself said (core/net.ts): its robots.txt, a refusal of strom's client — kept beside the person's
  // settings too (an agent wiping net/ lifts nothing); each its own, never the floor (the site may say otherwise later,
  // the person lifts a refusal). The shared folder the settings name says it too, when this command uses another.
  const nets = [input.net, trust.sharedNamed ? path.join(trust.sharedNamed, "net") : undefined].filter((d): d is string => !!d);
  const net = nets.length ? mergeNet(nets.map((d) => netOf(d, [...new Set([host, hostOf(input.url), ...pageHosts(host)])]))) : undefined;
  let browserOnly: ArchiveLevel["browserOnly"];
  // terms that expressly allow automated use: robots.txt alone yields — only as strom read it last, naming no AI agent
  const robotsYield = openByTerms(known) && net?.robotsNamesAi === false;
  const robotsLine = robotsYield ? undefined : (net?.robotsAll ?? rec.robots?.line ?? other.robots?.line);
  if (robotsLine) browserOnly = { by: "robots", line: robotsLine };
  else if (known?.browserOnly) browserOnly = known.quoteFrom === "robots" ? { by: "robots", ...(known.quote ? { line: known.quote } : {}) } : { by: "terms" };
  // what strom's own way met there (never where the person decided "slowly": they chose to try)
  const shut = rec.way === "slow" ? undefined : rec.shut;
  if (!browserOnly && shut?.why === "check") browserOnly = { by: "check", ...(shut.name ? { line: shut.name } : {}) };
  if (browserOnly) from.push({ level: "restricted", by: browserOnly.by });
  let refused: ArchiveLevel["refused"];
  const keptRefusal = rec.refused ?? other.refused;
  // since when (kept beside the person's settings), for the person to read
  const since = keptRefusal?.at ? { at: keptRefusal.at } : {};
  if (without?.refused) refused = undefined;
  else if (net?.client) refused = { host: net.client.host, kind: "client", until: net.client.until, ...(keptRefusal?.host === net.client.host ? since : {}) };
  else if (keptRefusal) refused = { host: keptRefusal.host, kind: "client", ...since };
  // D8: neither the person's settings nor the host's state can be read — a refusal there may be lost: denied
  else if (store.broken && net?.unreadable) refused = { host, kind: "client", unreadable: true };
  if (refused) from.push({ level: "forbidden", by: "refused" });
  const level = strictest(live, floor, browserOnly ? "restricted" : undefined, refused ? "forbidden" : undefined);
  const sign = signStateOf(env, store, host, nets);
  // the person's permission: from settings verified as theirs; their "by hand" from every place (stricter is anybody's)
  // (a signature that stopped or ended: no milder word from before it holds either — by hand, until a new one)
  const permission: Way | undefined = rec.way === "manual" || other.way === "manual" ? "manual" : trust.verified && !sign?.paused && !sign?.lapsed ? rec.way : undefined;
  const auto = permission || refused || rank(level) !== rank("restricted") ? undefined : autoWay(env, input, { host, browserOnly: !!browserOnly, shut: !!shut || shutBeside(store, c, host), namesAi: !!net?.robotsAi });
  const own = refused || rank(level) !== rank("restricted") ? undefined : ownHand(env, input, { host, browserOnly: !!browserOnly, shut: !!shut || shutBeside(store, c, host), namesAi: !!net?.robotsAi });
  const handOnly = permission && permission !== "manual" ? undefined : own;
  const closedBy = own === "consent" || own === "ai" || own === "closed" ? own : undefined;
  const by = [...new Set(from.filter((f) => rank(f.level) === rank(level) && (rank(level) > 0 || f.level === "allowed")).map((f) => f.by))];
  // the floor kept of this connector's own reading (not one it read restricted once), of no other place
  const floorOfIt = !!c && rec.floorBy === "strom" && rec.floorConnector === c.name && rec.seen?.[c.name]?.level !== "restricted" && !other.floor;
  const termsUnknown = rank(level) === rank("unknown") && from.filter((f) => rank(f.level) === rank(level)).every((f) => f.level === "unknown" || (f.by === "floor" && floorOfIt));
  if (!input.readOnly && !without) {
    if (sign?.over || (sign?.signed && refused)) settleSigned(env, host, nets);
    // what strom saw is kept: the floor made stricter, a stricter reading of the connector, a milder one asked about
    // (another archive's level that comes only through a book of its on a site the list says nothing of holds while the
    // research has it so, and is never kept: the book may be under the wrong archive, and the site would stay shut; B096)
    const lasting = t?.recordset && !listStating(host).length ? strictest(...from.filter((f) => f.by !== "floor" && f.by !== "tree" && f.by !== "robots" && f.by !== "check" && f.by !== "refused").map((f) => f.level)) : live;
    const stricter = rank(lasting) > rank(rec.floor ?? "allowed") && rank(lasting) > 0;
    const seen = c ? rec.seen?.[c.name] : undefined;
    const seenStricter = c && seen && rank(claimOf(c)) > rank(seen.level);
    if (stricter || seenStricter || milder) {
      updateArchives(env, (s) => {
        const r = (s.archives[host] ??= {});
        if (stricter && rank(lasting) > rank(r.floor ?? "allowed")) {
          // whose reading it was: the connector's own (its claim, its latch, its bot check), else the terms or the tree
          const its = from.filter((f) => f.by === "connector" || f.by === "new connector" || f.by === "kept" || f.by === "pages");
          const byIt = c && its.length && rank(strictest(...its.map((f) => f.level))) >= rank(lasting);
          Object.assign(r, { floor: asLevel(lasting), floorBy: "strom", floorAt: new Date().toISOString() });
          if (byIt) r.floorConnector = c.name;
          else delete r.floorConnector;
        }
        if (c && seenStricter && r.seen?.[c.name]) r.seen[c.name] = { ...seenOf(c, "strom"), ...(r.seen[c.name]!.pace ? { pace: r.seen[c.name]!.pace } : {}) };
        const declined = c ? r.seen?.[c.name]?.declined : undefined;
        const kept = c && milder && declined?.to === milder.to && declined.termsHash === termsHash(c);
        if (c && milder && !kept && !s.pending.some((p) => p.key === `milder:${c.name}:${host}` && p.to === milder.to))
          putPending(s, { kind: "milder", key: `milder:${c.name}:${host}`, at: new Date().toISOString(), host, connector: c.name, title: c.manifest.title, from: milder.from, to: milder.to, ...(c.manifest.policy.terms ? { terms: c.manifest.policy.terms } : {}) });
      });
    }
  }
  const summary = c?.manifest.policy.termsSummary?.trim();
  const robotsSaid = known?.quoteFrom === "robots" || (!known?.quote && browserOnly?.by === "robots");
  return {
    host,
    level,
    from: by,
    ...(termsUnknown ? { termsUnknown: true as const } : {}),
    ...(permission ? { permission } : {}),
    ...(auto ? { auto } : {}),
    ...(handOnly ? { handOnly } : {}),
    ...(closedBy ? { closedBy } : {}),
    ...(!trust.verified ? { unverified: trust.why ?? "the settings are not verified as the person's" } : {}),
    // through a record set the archive is not the site's: never named by it (K051)
    title: archiveName(known, knownTerms(env)) ?? (t && !t.recordset ? t.repo.name : undefined) ?? c?.manifest.title ?? host,
    // robots.txt said so (strom's list quotes it, or strom read it): said as robots.txt, never as the terms (with its address)
    ...(known?.terms ? { terms: known.terms } : robotsSaid ? { terms: `https://${rec.robots?.host ?? other.robots?.host ?? host}/robots.txt` } : c?.manifest.policy.terms ? { terms: c.manifest.policy.terms } : t?.repo.terms ? { terms: t.repo.terms } : {}),
    ...(known?.quote ? { quote: known.quote, quoteBy: known.quoteFrom === "robots" || known.quoteFrom === "reply" ? known.quoteFrom : ("strom" as const), ...(known.quoteFrom === "reply" && known.replied ? { replied: known.replied } : {}) } : robotsSaid ? { ...(browserOnly?.line ? { quote: browserOnly.line } : {}), quoteBy: "robots" as const } : summary ? { quote: summary, quoteBy: "connector" as const } : {}),
    ...(known?.scope ? { scope: known.scope } : {}),
    ...(milder ? { milder } : {}),
    ...(t ? { repository: t.repo.id, ...(t.repo.name ? { repositoryName: t.repo.name } : {}), ...(t.recordset ? { recordset: t.recordset } : {}) } : {}),
    ...(browserOnly ? { browserOnly } : {}),
    ...(shut ? { shut } : {}),
    ...(net?.robots ? { robots: net.robots } : {}),
    ...(refused ? { refused } : {}),
    ...(sign?.paused ? { paused: sign.paused } : sign?.lapsed ? { lapsed: sign.lapsed } : sign?.signed && !refused && level !== "forbidden" ? { signed: sign.signed } : {}),
  };
}

/** How the signature of a host's archive stands (core/signed.ts), of settings read already. */
function signStateOf(env: Env, store: ArchivesStore, host: string, nets: readonly string[], robots?: RobotsState): SignState | undefined {
  const trust = settingsTrust(env);
  const beside = trust.restrictionsFrom ? loadArchives({ STROM_CONFIG_DIR: trust.restrictionsFrom }).archives : undefined;
  return signState({ known: () => knownTerms(env), host, archives: store.archives, ...(beside ? { beside } : {}), verified: trust.verified, nets, ...(robots ? { robots } : {}) });
}

/** The limiter's states a command reads: the folder it works with, and the one the person's settings name. */
export function netsOf(env: Env, net: string | undefined): string[] {
  const named = settingsTrust(env).sharedNamed;
  return [...new Set([net, named ? path.join(named, "net") : undefined].filter((d): d is string => !!d))];
}

/**
 * A signature that is no more what the archive says, or whose archive refused strom's client, kept as such at every host
 * of it (paused, lapsed): only a new signature starts again — never the day a refusal is lifted, nor the list as it was.
 */
export function settleSigned(env: Env, host: string, net: string | undefined | readonly string[], robots?: RobotsState): void {
  const nets = typeof net === "string" || net === undefined ? netsOf(env, net) : net;
  const s = signStateOf(env, loadArchives(env), host, nets, robots);
  if (s?.over) {
    const over = s.over;
    writeSignState(env, s.hosts, (r) => (r.lapsed = { at: new Date().toISOString(), signedAt: over.at, quote: over.quote, source: over.source, covers: coversOf(over) }));
  } else if (s?.signed && nets.some((d) => !!netOf(d, s.hosts).client)) pauseSigned(env, host, "refused");
}

/**
 * The archive refused at work (403, 401 that is no login, "access denied"): its signature stops at once, at every host
 * of it. `answer` short, what it answered — never what the page says. True: it has stopped (now, or before).
 */
export function pauseSigned(env: Env, host: string, answer: string): boolean {
  const s = signStateOf(env, loadArchives(env), host, []);
  if (!s) return false;
  if (s.paused) return true;
  const was = s.hosts.map((h) => signedOf(loadArchives(env).archives[h])).find(Boolean);
  if (!was || s.lapsed) return false;
  return writeSignState(env, s.hosts, (r) => (r.paused = { at: new Date().toISOString(), answer: shortAnswer(answer), signedAt: was.at, covers: coversOf(was) }));
}

/** One of the archive's states written at each of its hosts, its signature gone. */
function writeSignState(env: Env, hosts: readonly string[], put: (r: ArchiveRecord) => void): boolean {
  const wrote = updateArchives(env, (s) => {
    for (const h of hosts) {
      const r = (s.archives[h] ??= {});
      delete r.signed;
      put(r);
    }
  });
  if (wrote) ended = true;
  return wrote;
}

let ended = false;
/** Whether a signature ended here since it was last asked: what stood on it is settled once no lock is held (core/signedwait.ts). */
export function signEnded(): boolean {
  const was = ended;
  ended = false;
  return was;
}

/** What strom's own way straight to a connector's archive met, on any of its hosts — none where the person decided "slowly". */
export function shutOf(env: Env, c: ConnectorLike): Shut | undefined {
  const all = loadArchives(env).archives;
  for (const h of c.manifest.hosts) if (all[bare(h)]?.shut && all[bare(h)]!.way !== "slow") return all[bare(h)]!.shut;
  return undefined;
}

/** Another host of the connector (its image server) that let strom's own way in no more: the archive's images go one way. */
function shutBeside(store: ArchivesStore, c: ConnectorLike | undefined, host: string): boolean {
  return !!c && c.manifest.hosts.some((h) => bare(h) !== host && !!store.archives[bare(h)]?.shut && store.archives[bare(h)]!.way !== "slow");
}

/**
 * Strom's own way straight to an archive met its robots.txt or its check whether a person is there: kept, so that the
 * default way goes through the browser from now on. False: not kept (settings strom cannot write, or not the person's).
 */
export function noteShut(env: Env, host: string, shut: Omit<Shut, "at">): boolean {
  return updateArchives(env, (s) => {
    (s.archives[host] ??= {}).shut = { ...shut, at: new Date().toISOString() };
  });
}

/** What several states of the limiter say together: the first refusal, the first robots.txt, unreadable if one is. */
function mergeNet(all: ReturnType<typeof netOf>[]): ReturnType<typeof netOf> {
  const out: ReturnType<typeof netOf> = { unreadable: all.some((n) => n.unreadable) };
  for (const n of all) {
    if (!out.client && n.client) out.client = n.client;
    if (!out.robotsAll && n.robotsAll) out.robotsAll = n.robotsAll;
    if (!out.robots && n.robots) {
      out.robots = n.robots;
      out.robotsNamesAi = n.robotsNamesAi;
      out.robotsAi = n.robotsAi;
    }
  }
  return out;
}

/** What the limiter's state says of hosts (the first that says it): a refusal of the client, robots.txt, one unreadable. */
function netOf(dir: string, hosts: string[]): { client?: { host: string; until: number }; robotsAll?: string; robots?: ArchiveLevel["robots"]; robotsNamesAi?: boolean; robotsAi?: boolean; unreadable: boolean } {
  const out: ReturnType<typeof netOf> = { unreadable: false };
  for (const h of [...new Set(hosts.filter(Boolean))]) {
    let read: ReturnType<typeof readHostState>;
    try {
      read = readHostState(dir, h);
    } catch {
      out.unreadable = true;
      continue;
    }
    const s = read.state;
    if (read.broken && !s.recent.length && s.last === undefined && Object.keys(s).length <= 1) out.unreadable = true;
    if (!out.client && s.refusedKind === "client" && s.blockedUntil && s.blockedUntil > Date.now()) out.client = { host: h, until: s.blockedUntil };
    if (s.robots && !out.robots) {
      out.robots = { at: s.robots.at, status: s.robots.status, disallow: [...new Set(s.robots.groups.flatMap((g) => g.disallow))] };
      out.robotsAll = robotsAll(s.robots);
      out.robotsNamesAi = !!robotsNamesAi(s.robots);
      // an AI tool named for sure (one read before strom looked for them: not known)
      out.robotsAi = !!s.robots.ai?.length;
    }
  }
  return out;
}

/**
 * How strom goes to an archive the person decided nothing for (archive.way): the strictest of these settings and the
 * person's own folder's. Settings not verified as the person's give no default way: asked, as before.
 */
export function archivesMode(env: Env): ArchiveWaySetting {
  const trust = settingsTrust(env);
  const said = [loadUserConfig(env).archiveWay, trust.restrictionsFrom ? loadUserConfig({ STROM_CONFIG_DIR: trust.restrictionsFrom }).archiveWay : undefined, trust.verified ? undefined : "ask"];
  return ARCHIVE_WAYS[Math.max(0, ...said.map((w) => ARCHIVE_WAYS.indexOf(w as ArchiveWaySetting)))]!;
}

/** What an archive's way is decided on beside its level: its host, and what its robots.txt and strom's own way there met. */
interface WayFacts {
  host: string;
  browserOnly: boolean;
  shut: boolean;
  namesAi: boolean;
}

/** The routes of a connector to an archive's images: whether it takes any, and whether straight there. */
function routesOf(env: Env, input: LevelInput, o: WayFacts): { takes: boolean; direct: boolean; browser: boolean } {
  const c = input.connector;
  const m = c?.manifest;
  const takes = !!m && (m.can === undefined || m.can.some((x) => x === "fetch" || x === "part" || x === "locate"));
  const routes: readonly string[] = m?.routes?.length ? m.routes : ["direct"];
  // the route the person switched the connector to holds; nothing straight where only a browser goes
  const switched = c ? loadUserConfig(env).connectorRoutes?.[c.name]?.via : undefined;
  const browser = routes.includes("browser");
  return { takes, browser, direct: takes && !o.browserOnly && !o.shut && !m!.browser?.pages && routes.includes("direct") && !(switched === "browser" && browser) };
}

/** Strom's list of archives' terms keeps this one for a person's hand unless they decide otherwise: why. */
function handByList(env: Env, host: string): AutoWhy | undefined {
  return knownTerms(env).find((k) => k.byDefault?.way === "manual" && within(host, k.host))?.byDefault?.why;
}

/** Why an archive's images are by hand for a reason of its own (strom's list, its robots.txt, closed to tools), if so. */
function ownHand(env: Env, input: LevelInput, o: WayFacts): AutoWhy | undefined {
  const byList = handByList(env, o.host);
  if (byList) return byList;
  if (o.namesAi) return "ai";
  const r = routesOf(env, input, o);
  if ((!o.browserOnly && !r.takes) || r.direct) return undefined;
  if (!o.browserOnly && !o.shut && !r.browser) return "closed";
  return browserDisallow(`https://${o.host}/`).includes("/") ? "closed" : undefined;
}

/**
 * The default way of a restricted archive's images where the person decided nothing — undefined: strom asks (the
 * setting; never for one by hand for a reason of its own), or nothing here takes images there (no connector, an archive any browser may read).
 */
function autoWay(env: Env, input: LevelInput, o: WayFacts): AutoWay | undefined {
  const mode = archivesMode(env);
  if (mode === "manual") return { way: "manual", why: "setting" };
  // by hand for a reason of the archive's own: nothing to ask the person either
  const own = ownHand(env, input, o);
  if (own) return { way: "manual", why: own };
  if (mode === "ask") return undefined;
  const r = routesOf(env, input, o);
  if (!o.browserOnly && !r.takes) return undefined;
  if (r.direct) return { way: "slow", why: "default" };
  const tree = input.tree as Partial<Tree> | undefined;
  const agent = detectAgent(env) ?? new Settings(env, {}).agent(tree?.config).value;
  return browserState(env, agent, tree?.root).state === "ready" ? { way: "browser", why: "default" } : { way: "manual", why: "no-browser" };
}

/**
 * What the limiter read or decided of a host, kept in the person's settings too (S5: an agent may write the shared
 * folder, not these): a refusal of strom's client, and a robots.txt that keeps automated tools off the whole site —
 * gone again when the site's robots.txt says otherwise (read with an answer: 2xx, 404, 410; unknown changes nothing).
 */
export function keepNetVerdict(env: Env, c: ConnectorLike | undefined, v: NetVerdict): void {
  const key = keyHost(c, v.host);
  const rec = loadArchives(env).archives[key];
  const at = new Date().toISOString();
  // a refusal of the archive (no login, no load of its server) stops its signature, a stricter robots.txt ends it
  if (v.refused && v.refused.kind !== "login" && (v.refused.status === 401 || v.refused.status === 403)) pauseSigned(env, v.host, String(v.refused.status));
  if (v.refused?.kind === "client") {
    if (rec?.refused?.host === v.host) return;
    updateArchives(env, (s) => {
      (s.archives[key] ??= {}).refused = { host: v.host, at, status: v.refused!.status, ...(c ? { connector: c.name } : {}) };
    });
    return;
  }
  if (!v.robots) return;
  settleSigned(env, v.host, undefined, v.robots);
  // the path strom was kept off is let in now: straight there again
  if (rec?.shut?.why === "robots" && rec.shut.host === v.host && rec.shut.path && ((v.robots.status >= 200 && v.robots.status < 300) || v.robots.status === 404 || v.robots.status === 410) && robotsVerdict(v.robots, rec.shut.path).allowed)
    updateArchives(env, (s) => {
      delete s.archives[key]?.shut;
    });
  const known = (v.robots.status >= 200 && v.robots.status < 300) || v.robots.status === 404 || v.robots.status === 410;
  const all = robotsAll(v.robots);
  if (all && rec?.robots?.line === all && rec.robots.host === v.host) return;
  if (!all && (!known || rec?.robots?.host !== v.host)) return;
  updateArchives(env, (s) => {
    const r = (s.archives[key] ??= {});
    if (all) r.robots = { host: v.host, at, line: all };
    else delete r.robots;
  });
}

/** A refusal of strom's client lifted by the person (strom allow host --unblock): gone from the settings too. */
export function liftRefusal(env: Env, host: string): boolean {
  const h = host.toLowerCase();
  // lifted for the catalogue and the ways the person allowed: a signature goes on with a new one only
  pauseSigned(env, h, "refused");
  if (!Object.entries(loadArchives(env).archives).some(([k, r]) => r.refused && (r.refused.host === h || k === h))) return true;
  return updateArchives(env, (s) => {
    for (const [k, r] of Object.entries(s.archives)) if (r.refused && (r.refused.host === h || k === h)) delete r.refused;
  });
}

/**
 * The hosts that refused strom's client and are left alone until the person lifts it: in the limiter's state, and kept
 * in the person's settings. For strom status and doctor.
 */
export function refusedHosts(env: Env, net: string | undefined): string[] {
  const out = new Set<string>();
  for (const r of Object.values(loadArchives(env).archives)) if (r.refused?.host) out.add(r.refused.host);
  if (net && fs.existsSync(net))
    for (const f of fs.readdirSync(net).filter((x) => x.endsWith(".json") && !x.startsWith("site~"))) {
      try {
        const s = readHostState(net, f.slice(0, -5)).state;
        if (s.refusedKind === "client" && s.blockedUntil && s.blockedUntil >= REFUSED_FOREVER) out.add(f.slice(0, -5));
      } catch {
        // a state strom cannot read says nothing here
      }
    }
  return [...out].sort();
}

/** The level of each host of a connector. */
export function connectorLevels(env: Env, c: ConnectorLike, input: Omit<LevelInput, "connector" | "url"> = {}): ArchiveLevel[] {
  return [...new Set(c.manifest.hosts.map(bare))].map((h) => archiveLevel(env, { ...input, connector: c, url: h }));
}

/** What an activity may do on an archive: by itself, at a person's pace (with the permission), or not — and why. */
export type Allowed = { ok: true; human: boolean } | { ok: false; why: "forbidden" | "manual" | "permission" | "browser"; needs?: "slow" | "browser" };

/**
 * One archive, one activity:
 *   catalogue  find and list (every request of a connector behind a bot check goes through the user's browser:
 *              `pages`, which needs the permission "through the browser" on a restricted archive)
 *   images     fetch, part, locate — by the route the connector takes
 * On a restricted archive by the person's permission, else by strom's default way (`auto`) — both at a person's pace.
 * `signed`: the archive's signature that holds (ArchiveLevel.signed), given only by a gate that keeps what it opens to the
 * task at work (core/webgate.ts) — through the browser, the images and, where it covers them, the pages; nothing else;
 * without it the archive is by hand.
 */
export function allows(a: Pick<ArchiveLevel, "level" | "permission" | "browserOnly" | "auto">, activity: "catalogue" | "images" | "pages", route: Route = "direct", signed?: Signed): Allowed {
  if (a.level === "forbidden") return { ok: false, why: "forbidden" };
  if (signed && route === "browser" && (activity === "images" || (activity === "pages" && coversOf(signed).includes("pages")))) return { ok: true, human: true };
  // by hand only (its terms, or the person's word) where only a person's browser goes: nothing automated at all — the
  // catalogue neither, the agent's browser neither; never a permission asked that could not help
  if (a.browserOnly && (a.level === "manual" || a.permission === "manual")) return { ok: false, why: "manual" };
  // only a person's browser goes there: nothing straight through strom, the catalogue neither
  if (a.browserOnly && (activity === "catalogue" || (activity === "images" && route !== "browser"))) return { ok: false, why: "browser", needs: "browser" };
  if (activity === "catalogue") return { ok: true, human: false };
  if (a.level === "manual") return { ok: false, why: "manual" };
  // the person's "by hand only" holds wherever it was said — an archive that allows more too (stricter is anybody's)
  if (a.permission === "manual") return { ok: false, why: "manual" };
  if (a.level === "allowed") return { ok: true, human: false };
  const needs = activity === "pages" || route === "browser" ? "browser" : "slow";
  // the person's decision, else strom's default way; by hand by default: as their "by hand"
  const way = wayOf(a);
  if (way === "manual") return { ok: false, why: "manual" };
  return way === needs ? { ok: true, human: activity !== "pages" } : { ok: false, why: "permission", needs };
}

/** May a connector's images come through the user's browser here, as the archive's level and the person's word go? */
export function browserPermitted(env: Env, c: ConnectorLike & { dir?: string }, net?: string): boolean {
  // what the hosts said (a refusal of strom's client, robots.txt) counts too: the limiter's state beside the plugins
  const dir = net ?? (typeof c.dir === "string" ? path.join(path.dirname(path.dirname(path.dirname(c.dir))), "net") : undefined);
  return connectorLevels(env, c, { readOnly: true, ...(dir ? { net: dir } : {}) }).every((a) => allows(a, c.manifest.browser?.pages ? "pages" : "images", "browser").ok);
}

/** Keep the person's question for an archive: the menu shows it (one per host, shared by every tree). */
export function askLater(env: Env, a: ArchiveLevel, q: { connector?: string; way: "slow" | "browser"; choices: Way[]; window?: boolean; tree?: string; task?: string; trouble?: Trouble }): void {
  const choices = a.browserOnly || q.trouble ? q.choices.filter((w) => w !== "slow") : q.choices;
  updateArchives(env, (s) =>
    putPending(s, {
      kind: "permission",
      key: `permission:${a.host}`,
      at: new Date().toISOString(),
      host: a.host,
      ...(q.connector ? { connector: q.connector } : {}),
      ...(a.title ? { title: a.title } : {}),
      level: a.level,
      way: a.browserOnly ? "browser" : q.way,
      choices,
      ...(a.browserOnly ? { browserOnly: true } : {}),
      ...(q.trouble ? { trouble: q.trouble } : {}),
      ...(q.window ? { window: new Date().toISOString() } : {}),
      ...(a.terms ? { terms: a.terms } : {}),
      ...(a.quote ? { quote: a.quote } : {}),
      ...(a.quoteBy ? { quoteBy: a.quoteBy } : {}),
      ...(a.replied ? { replied: a.replied } : {}),
      ...(q.tree ? { tree: q.tree } : {}),
      ...(q.task ? { task: q.task } : {}),
      ...(q.tree && q.task ? { tasks: [{ tree: q.tree, task: q.task }] } : {}),
      tries: 1,
    }),
  );
}

/** Questions of hosts that need none now (their images may come): gone — a trouble that stands is not over by that. */
export function settlePending(env: Env, hosts: string[]): string[] {
  const store = loadArchives(env);
  const keys = new Set(hosts.map((h) => `permission:${h}`).filter((k) => !store.pending.some((p) => p.key === k && p.trouble && troubleStands(env, store, p))));
  const gone = loadArchives(env).pending.filter((p) => keys.has(p.key)).map((p) => p.host!).filter(Boolean);
  if (!gone.length) return [];
  updateArchives(env, (s) => {
    s.pending = s.pending.filter((p) => !keys.has(p.key));
  });
  return gone;
}

/**
 * The person did their part of a trouble (logged in, let the browser save the site's files), or leaves a refusal as it
 * is: its question gone, a refusal never asked about again until another comes. The questions that went.
 */
export function troubleDone(env: Env, hosts: string[]): PendingQuestion[] {
  const gone = loadArchives(env).pending.filter((p) => p.kind === "permission" && p.trouble && hosts.includes(p.host!));
  if (!gone.length) return [];
  const kept = updateArchives(env, (s) => {
    for (const q of gone) {
      if (q.trouble!.kind === "refused") (s.archives[q.host!] ??= {}).left = { at: new Date().toISOString(), refusal: refusalOf(q.trouble!) };
      dropPending(s, q.key);
    }
  });
  return kept ? gone : [];
}

/** A trouble of one kind over at a host by itself (the file it waited for came, the refusal was lifted): its question gone. */
export function troubleOver(env: Env, host: string, kinds: readonly Trouble["kind"][]): PendingQuestion[] {
  const over = (p: PendingQuestion) => p.kind === "permission" && !!p.trouble && kinds.includes(p.trouble.kind) && (p.trouble.host === host || p.host === host);
  const gone = loadArchives(env).pending.filter(over);
  if (!gone.length) return [];
  return updateArchives(env, (s) => {
    s.pending = s.pending.filter((p) => !over(p));
  })
    ? gone
    : [];
}

/** A window not answered ("later", Esc, no answer in time) is shown again for the same archive at the earliest after this. */
export const WINDOW_AGAIN_MS = 24 * 3600_000;

/** Was a window shown for the question of this host within a day (none again until then — the menu has it meanwhile)? */
export function windowShown(env: Env, host: string, now: number = Date.now()): boolean {
  const at = loadArchives(env).pending.find((p) => p.key === `permission:${host}`)?.window;
  if (!at) return false;
  const t = Date.parse(at);
  return !Number.isFinite(t) || (now - t < WINDOW_AGAIN_MS && t <= now + 60_000);
}

/** The person's permission for hosts: kept, its question gone — and what it changed, for "ask again" to put back. */
export function grantWay(env: Env, hosts: string[], way: Way, o: { by: NonNullable<ArchiveRecord["by"]>; connector?: ConnectorLike; /** "Through the browser" with none connected yet: this question stays until one is. */ keep?: PendingQuestion; /** What was kept of the hosts when it was decided (keptOf): another by now, nothing is written (KeptChanged). */ seen?: string }): boolean {
  return updateArchives(env, (s) => {
    if (o.seen !== undefined && keptOf(s, hosts) !== o.seen) throw new KeptChanged();
    for (const h of hosts) {
      const fresh = !s.archives[h];
      const r = (s.archives[h] ??= {});
      // the first decision keeps what was there before it (a later one, another way, keeps that)
      if (!r.way && !r.prior) {
        r.prior = { ...(fresh ? { none: true } : {}), ...(r.connector !== undefined ? { connector: r.connector } : {}), ...(r.terms !== undefined ? { terms: r.terms } : {}) };
      }
      Object.assign(r, { way, at: new Date().toISOString(), by: o.by, ...(o.connector ? { connector: o.connector.name } : {}), ...(o.connector?.manifest.policy.terms ? { terms: o.connector.manifest.policy.terms } : {}) });
      // the pace the person agreed to goes with it: the connector's own, as it is now (a faster one later: asked)
      const p = o.connector?.manifest.policy.pace;
      if (o.connector && p && !r.seen?.[o.connector.name]?.pace && !r.seenPace?.[o.connector.name]) {
        (r.seenPace ??= {})[o.connector.name] = { ...(p.minIntervalMs !== undefined ? { minIntervalMs: p.minIntervalMs } : {}), ...(p.perHour !== undefined ? { perHour: p.perHour } : {}) };
        if (r.prior) r.prior.seenPace = [...new Set([...(r.prior.seenPace ?? []), o.connector.name])];
      }
      // "slowly" is their word to try straight there again; any decision ends a refusal left as it was
      if (way === "slow") delete r.shut;
      delete r.left;
      // "by hand" takes the signature back, too (what stopped or ended one stays: only a new one starts again)
      if (way === "manual") delete r.signed;
      if (o.keep?.key !== `permission:${h}`) dropPending(s, `permission:${h}`);
    }
  });
}

/**
 * The person's permission taken back ("ask again"): the archive as it was before the decision — what the decision
 * wrote gone — asked again only at the next real need: no question of it waits meanwhile (one that waited before the
 * decision, or since, goes too — the person is bothered as little as possible).
 */
export function revokeWay(env: Env, hosts: string[]): boolean {
  return updateArchives(env, (s) => {
    for (const h of hosts) {
      dropPending(s, `permission:${h}`);
      const r = s.archives[h];
      if (!r) continue;
      delete r.shut;
      delete r.left;
      delete r.signed;
      takeWay(s, h, r);
    }
  });
}

/** What is kept of some hosts, to be told apart from what is kept later. */
export function keptOf(s: Pick<ArchivesStore, "archives" | "broken">, hosts: string[]): string {
  return JSON.stringify([!!s.broken, hosts.map((h) => s.archives[h] ?? null)]);
}

/** What is kept of an archive changed between the decision and its writing: decided again by what it is now. */
export class KeptChanged extends Error {}

/**
 * The person's way for an archive taken away in the Strom app ("as strom goes there by itself"): the way alone, and the
 * connector, the terms and the pace that decision wrote. A refusal left as it was, the slow way shut, a level, the
 * archive's refusal and a signature stay — --revoke in the terminal forgets more. Its question goes, but for `keep`.
 */
export function unsetWay(env: Env, hosts: string[], o: { keep?: PendingQuestion; seen?: string } = {}): boolean {
  return updateArchives(env, (s) => {
    if (o.seen !== undefined && keptOf(s, hosts) !== o.seen) throw new KeptChanged();
    for (const h of hosts) {
      if (o.keep?.key !== `permission:${h}`) dropPending(s, `permission:${h}`);
      const r = s.archives[h];
      if (r?.way) takeWay(s, h, r);
    }
  });
}

/** The way off a host's record, with what the first decision found there put back. */
function takeWay(s: ArchivesStore, h: string, r: ArchiveRecord): void {
  const prior = r.prior;
  delete r.way;
  delete r.at;
  delete r.by;
  delete r.prior;
  if (!prior) return;
  for (const k of ["connector", "terms"] as const) {
    if (prior[k] !== undefined) r[k] = prior[k];
    else delete r[k];
  }
  for (const n of prior.seenPace ?? []) delete r.seenPace?.[n];
  if (r.seenPace && !Object.keys(r.seenPace).length) delete r.seenPace;
  if (prior.none && !Object.keys(r).length) delete s.archives[h];
}

/**
 * A connector taken away (strom connector discard, remove): what only it brought into the person's archives goes —
 * strom's latch of its reading and the level strom kept from it, its question nobody waits on, a milder reading of it.
 * Never a person's decision (a way, a level an agent or the person set), a refusal, robots.txt, another connector's
 * reading, nor a host `keep` says stays (another connector reaches it, strom's known terms name it, tasks wait on its
 * question). A level strom kept goes only when this very connector brought it — its reading made it, after the
 * connector was made (`since`) —, never one strom saw before (another connector of the host, gone since): only the
 * person makes a level milder. When the connector was made is not known: the level stays. The hosts whose entry went.
 */
export function forgetConnector(env: Env, name: string, hosts: string[], keep: (host: string) => boolean, since?: string): string[] {
  const gone: string[] = [];
  updateArchives(env, (s) => {
    s.pending = s.pending.filter((p) => !(p.kind === "milder" && p.connector === name));
    for (const h of hosts) {
      if (keep(h)) continue;
      const r = s.archives[h];
      const q = s.pending.find((p) => p.key === `permission:${h}`);
      if (q && q.connector !== undefined && q.connector !== name) continue;
      if (r) {
        const others = (o?: Record<string, unknown>) => Object.keys(o ?? {}).some((k) => k !== name);
        const theirs = r.way || r.refused || r.robots || r.prior || r.signed || r.paused || r.lapsed || (r.floor && r.floorBy !== "strom") || others(r.seen) || others(r.seenPace) || (r.connector !== undefined && r.connector !== name);
        if (theirs) continue;
        // a level strom kept from before this connector, or from another one's reading: it stays (its question goes)
        const before = r.floor && (!since || !r.floorAt || r.floorAt < since || (r.floorConnector !== undefined && r.floorConnector !== name));
        if (!before) {
          delete s.archives[h];
          gone.push(h);
        }
      }
      if (q) dropPending(s, q.key);
    }
  });
  return gone;
}

/** A level set for hosts: stricter by anyone (an agent too), milder by the person alone (the caller asks them). An agent saying the person's level again leaves it theirs. */
export function setFloor(env: Env, hosts: string[], level: Level, by: "agent" | "person"): boolean {
  return updateArchives(env, (s) => {
    for (const h of hosts) {
      const now = s.archives[h];
      if (by === "agent" && now?.floorBy === "person" && now.floor === level) continue;
      const r = Object.assign((s.archives[h] ??= {}), { floor: level, floorBy: by, floorAt: new Date().toISOString() });
      delete r.floorConnector;
    }
  });
}

/**
 * The person accepts connectors' readings as they are now (their level and pace): the latch takes them, the floor
 * goes back to what the other sources give, their questions go.
 */
export function acceptConnectors(env: Env, connectors: ConnectorLike[]): boolean {
  return updateArchives(env, (s) => {
    for (const c of connectors) {
      for (const h of c.manifest.hosts.map(bare)) {
        const r = (s.archives[h] ??= {});
        (r.seen ??= {})[c.name] = seenOf(c, "person");
        if (r.seenPace) delete r.seenPace[c.name];
        delete r.floor;
        delete r.floorBy;
        delete r.floorAt;
        delete r.floorConnector;
        dropPending(s, `milder:${c.name}:${h}`);
      }
      const t = s.pending.find((p) => p.kind === "takeover");
      if (t?.connectors) {
        t.connectors = t.connectors.filter((n) => n !== c.name);
        if (!t.connectors.length) dropPending(s, "takeover");
      }
    }
  });
}

/**
 * The person keeps what strom kept of connectors' readings when they say now that an archive allows more: the latch
 * stays, their questions go, and that milder reading is not asked about again (a reading changed once more is).
 */
export function keepReadings(env: Env, connectors: ConnectorLike[]): boolean {
  return updateArchives(env, (s) => {
    for (const c of connectors)
      for (const h of c.manifest.hosts.map(bare)) {
        const seen = s.archives[h]?.seen?.[c.name];
        if (seen && rank(claimOf(c)) < rank(seen.level)) seen.declined = { to: claimOf(c), termsHash: termsHash(c), at: new Date().toISOString() };
        dropPending(s, `milder:${c.name}:${h}`);
      }
  });
}

/** The connectors taken over that wait for the person's word (the one question of the takeover). */
export function takenOverWaiting(env: Env): string[] {
  return pendingQuestions(env).find((p) => p.kind === "takeover")?.connectors ?? [];
}

// ── the pace of a person ─────────────────────────────────────────────────────

/** archive.pace as the person set it ("10 120": seconds between two images, requests to the archive an hour — its catalogue counted too), or nothing. */
export function parseArchivePace(v: string): Pace | undefined {
  const m = /^\s*(\d+(?:\.\d+)?)\s+(\d+)\s*$/u.exec(v);
  if (!m) return undefined;
  const ms = Math.round(Number(m[1]) * 1000);
  const n = Number(m[2]);
  return ms >= MIN_INTERVAL_MS && Number.isInteger(n) && n > 0 ? { minIntervalMs: ms, perHour: n } : undefined;
}

/**
 * The pace of a person for the images of a restricted archive with the permission "slowly": the person's own default
 * (archive.pace), else HUMAN_PACE. STROM_TEST_HUMAN_PACE_MS (only from the sources: the tests) a shorter pause.
 */
export function humanPace(env: Env, inst: Installation = installation()): Pace {
  const test = Number(env.STROM_TEST_HUMAN_PACE_MS);
  if (inst.kind === "source" && env.STROM_TEST_HUMAN_PACE_MS && Number.isFinite(test) && test >= 0) return { minIntervalMs: test, perHour: HUMAN_PACE.perHour };
  const set = loadUserConfig(env).archivePace;
  const own = set && set !== "auto" ? parseArchivePace(set) : undefined;
  if (!own) return HUMAN_PACE;
  // settings not verified as the person's (core/trust.ts): their pace only where it is slower
  if (!settingsTrust(env, { inst }).verified) return { minIntervalMs: Math.max(own.minIntervalMs, HUMAN_PACE.minIntervalMs), perHour: Math.min(own.perHour, HUMAN_PACE.perHour) };
  return own;
}

/**
 * A person's pace for the images the agent's browser saves (an archive only a person's browser goes to, the person's
 * permission "through the browser"): the person's own default for this computer (browser.pace), else BROWSER_PACE —
 * with its random part on top of each pause (BROWSER_JITTER) and its pause after a run (Pace.burst). The archive's own pace and hourly cap (its connector's,
 * strom's list) stay the slowest and the smallest: the limiter takes the slower (core/net.ts hostPace). Settings not
 * verified as the person's: theirs only where it is slower. STROM_TEST_HUMAN_PACE_MS as for humanPace (the tests).
 */
export function browserPace(env: Env, inst: Installation = installation()): Pace {
  const jitter = (p: Pace): Pace => ({ ...p, jitterMs: Math.round(p.minIntervalMs * BROWSER_JITTER) });
  const test = Number(env.STROM_TEST_HUMAN_PACE_MS);
  if (inst.kind === "source" && env.STROM_TEST_HUMAN_PACE_MS && Number.isFinite(test) && test >= 0) return { minIntervalMs: test, perHour: BROWSER_PACE.perHour };
  const set = loadUserConfig(env).browserPace;
  const own = set && set !== "auto" ? parseBrowserPace(set) : undefined;
  if (!own) return jitter(BROWSER_PACE);
  if (!settingsTrust(env, { inst }).verified)
    return jitter({
      minIntervalMs: Math.max(own.minIntervalMs, BROWSER_PACE.minIntervalMs),
      perHour: Math.min(own.perHour, BROWSER_PACE.perHour),
      burst: Math.min(own.burst || Infinity, BROWSER_PACE.burst!),
      burstPauseMs: Math.max(own.burstPauseMs ?? 0, BROWSER_PACE.burstPauseMs!),
    });
  return jitter(own);
}

/**
 * browser.pace as the person writes it: "<seconds> <per hour>" (in a row and the pause BROWSER_PACE's), or
 * "<seconds> <per hour> <in a row> <pause seconds>" — in a row 0: no such limit.
 */
export function parseBrowserPace(v: string): Pace | undefined {
  const m = /^\s*(\d+(?:\.\d+)?)\s+(\d+)(?:\s+(\d+)\s+(\d+(?:\.\d+)?))?\s*$/u.exec(v);
  if (!m) return undefined;
  const base = parseArchivePace(`${m[1]} ${m[2]}`);
  if (!base) return undefined;
  if (m[3] === undefined) return { ...base, burst: BROWSER_PACE.burst!, burstPauseMs: BROWSER_PACE.burstPauseMs! };
  const burst = Number(m[3]);
  const pause = Math.round(Number(m[4]) * 1000);
  if (!burst) return base;
  return pause >= 1000 ? { ...base, burst, burstPauseMs: pause } : undefined;
}

/**
 * The service's pace a connector gives, as strom keeps to it on a host at a person's pace: never faster than it gave
 * when the person decided (seen) — slower at once.
 */
export function latchedPace(env: Env, c: ConnectorLike, host: string): ServicePace {
  const p = c.manifest.policy.pace ?? {};
  const rec = loadArchives(env).archives[host];
  const seen = rec?.seen?.[c.name]?.pace ?? rec?.seenPace?.[c.name];
  if (!seen) return p;
  const out: ServicePace = { ...p };
  if (seen.minIntervalMs !== undefined && (p.minIntervalMs === undefined || p.minIntervalMs < seen.minIntervalMs)) out.minIntervalMs = seen.minIntervalMs;
  if (seen.perHour !== undefined && seen.perHour > 0 && (p.perHour === undefined || !(p.perHour > 0) || p.perHour > seen.perHour)) out.perHour = seen.perHour;
  return out;
}
