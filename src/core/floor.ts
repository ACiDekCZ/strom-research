// An archive's floor stricter than strom's list: the strictest level strom ever saw for a host is kept (core/terms.ts
// archiveLevel) and only the person makes it milder — where strom's own list of archives' terms says the archive allows
// more (a connector, or a research's record of the archive, read it stricter once), that floor is said: by strom doctor,
// strom run, strom allow archive, and as a question in What waits (the person keeps it, or takes what the archive's
// terms say). Computed each time from what is kept — nothing new is written, an older strom reads the file as before.
// Never milder than the archive's terms: the answer is strom's list's level, the person's word alone (exit 4 for an
// agent), and only where nothing else here still holds the stricter level (else lowering the floor would change nothing,
// and strom run and the Chrome hook would disagree).
//
// An archive the list does not know, or says nothing sure of ("unknown"), is said too (B096): its terms unknown strom
// goes there as to a restricted one, so a floor "by hand" or closed is stricter than that — said, and the person's
// question, unless it says no automated access at all (an archive that forbids it stays so) or a downloader that is no
// more here read it from the terms: its reading cannot be looked at again. Where only a book of an archive by hand holds
// such a site, it is the person's question too, kept by strom or not: their "as any archive whose terms are not known"
// comes before the book's (core/terms.ts takenAsUnknown) — for that host alone, the book and its archive as they are.
// Where that book's address is certainly only a catalogue's entry (core/catalogs.ts, B100), the site has no images to
// ask about: the question offers to have the book's address at its archive found instead, and while a task looks for it
// nothing is asked.

import path from "node:path";
import type { Tree } from "./tree.ts";
import type { RecordSet, Repository, Source } from "./model.ts";
import type { Env } from "./paths.ts";
import { archiveLevel, loadArchives, rank, termsKnown, treeSites, type ArchiveLevel, type ArchivesStore, type Level, type TreeSites } from "./terms.ts";
import { shippedTerms, strictestEntry, within, bare } from "./knownterms.ts";
import { listConnectors, type Connector } from "./connector.ts";
import { settingsTrust } from "./trust.ts";
import { levelWords } from "./archiveasks.ts";
import { webDomain } from "./metrics.ts";
import { addressTasks, heldBooks, type HeldBooks } from "./catalogs.ts";
import { ui } from "../cli/ui.ts";
import { humanDay } from "../cli/human.ts";

/** What else holds an archive at its floor's level now: a connector's reading, the research's record of the archive, the host itself, another settings folder. */
export type FloorHold =
  | { by: "connector"; name: string }
  /** The research's record of an archive: its name, and the record set of its whose address is on the host's site when that holds it (not the archive's own address; K051). */
  | { by: "tree"; repository?: string; name?: string; recordset?: string; site?: string }
  | { by: "host" }
  | { by: "other" };

export interface FloorNote {
  host: string;
  /** The archive as strom's list names it, else as the research's record or a downloader does. */
  title: string;
  /** What strom keeps (its floor), whose it is and since when — none (`by`): nothing is kept, a book of an archive by hand holds the site (`holds`). */
  floor: Level;
  by?: "strom" | "agent" | "person";
  at?: string;
  /** The connector whose reading raised it (none: the research's record of the archive, or the terms then). */
  connector?: string;
  /** What strom's list says of the archive: its level, only through a person's browser, the day it was checked. Its terms not known (`unknown`): restricted, as strom goes to any such archive. */
  list: Level;
  browserOnly: boolean;
  checked?: string;
  unknown?: true;
  /** The downloader that raised it is no more here: what it read cannot be looked at again. */
  gone?: true;
  /** What still holds the floor's level besides the floor itself (empty: the floor alone). */
  holds: FloorHold[];
  /** A question for the person in What waits: strom's floor, settings verified as the person's, the floor alone holds it — or a book of an archive by hand on a site whose terms are not known. */
  ask: boolean;
  /** The books of archives by hand that hold the site, whose addresses at their archives may be looked for (core/catalogs.ts): certainly only a catalogue's entries (`catalog`), the task that looks for them (then nothing is asked). */
  books?: HeldBooks;
}

/** strom's own list of the host (never a test's or a person's extra file: only the list shipped is the archive's word here). */
function listed(host: string) {
  return strictestEntry(shippedTerms().filter((k) => within(host, k.host)));
}

/** Who holds a level, from a computed level's sources: the connector itself, the tree's record, the host. */
export function holdsOf(a: ArchiveLevel, c: Connector | undefined): FloorHold[] {
  const out: FloorHold[] = [];
  for (const f of a.from) {
    if (c && (f === "connector" || f === "new connector" || f === "kept" || f === "pages")) out.push({ by: "connector", name: c.name });
    else if (f === "tree") out.push({ by: "tree", ...(a.repository ? { repository: a.repository } : {}), ...(a.repositoryName ? { name: a.repositoryName } : {}), ...(a.recordset ? { recordset: a.recordset.id, site: a.recordset.host } : {}) });
    else if (f === "robots" || f === "refused") out.push({ by: "host" });
  }
  return out;
}

/** Read once already by the one who asks (core/archivesview.ts). */
export interface FloorRead {
  store?: ArchivesStore;
  sites?: TreeSites;
  connectors?: Connector[];
  /** Hosts asked about besides those of the books and their downloaders (a link's, the archives' rows). */
  hosts?: string[];
}

/** The hosts a book of an archive by hand may hold (whose terms are not known): the books' own, the downloaders' on their sites, those asked about. */
function heldByBooks(env: Env, tree: Tree, sites: TreeSites, connectors: () => Connector[], asked: string[] = []): string[] {
  const manual = new Set(sites.repos.filter((r) => r.automation === "manual").map((r) => r.id));
  if (!manual.size) return [];
  const books = new Set<string>();
  for (const b of tree.list<RecordSet>("recordset")) if (!b.retracted && b.repository && manual.has(b.repository) && b.url && URL.canParse(b.url)) books.add(bare(new URL(b.url).hostname));
  const own = [...books].filter((h) => h && !termsKnown(env, h));
  if (!own.length) return [];
  const on = new Set(own.map(webDomain));
  // (a downloader's host the book's own is under is decided with it: strom allow archive takes both)
  const theirs = connectors().flatMap((c) => c.manifest.hosts.map(bare)).filter((h) => !own.some((b) => within(b, h)));
  return [...new Set([...own, ...[...theirs, ...asked.map(bare)].filter((h) => on.has(webDomain(h)) && !termsKnown(env, h))])];
}

/**
 * Every host whose floor is stricter than strom's list says — or, its terms not known, than strom goes to such an
 * archive (restricted): what strom keeps, whose, since when, what the list says and what still holds it — `tree` the
 * research looked at (its records of the archives count). `all`: every one (the listing of strom allow archive, the
 * archives in the Strom app); else only strom's own (doctor, run, the question) — of an archive whose terms are not
 * known only one the person can do something about: the question, or another archive's book on its site that holds it
 * (which is a question itself, unless something else holds the site too).
 * What a downloader or the research's own record of the archive says of its terms is somebody's reading of them, no
 * mistake to warn of.
 */
export function floorNotes(env: Env, o: { tree?: Tree; shared?: string; all?: boolean } & FloorRead = {}): FloorNote[] {
  const store = o.store ?? loadArchives(env);
  const trust = settingsTrust(env);
  const other = trust.restrictionsFrom ? loadArchives({ STROM_CONFIG_DIR: trust.restrictionsFrom }).archives : {};
  const net = o.shared ? path.join(o.shared, "net") : undefined;
  let connectors = o.connectors;
  const sites = o.sites ?? (o.tree ? treeSites(o.tree) : undefined);
  const out: FloorNote[] = [];
  /** The levels of a host: the archive's without a downloader and each downloader's, from the settings as they are or as they would be. */
  const levelsOf = (host: string, from: ArchivesStore = store): { a: ArchiveLevel; c?: Connector }[] => {
    connectors ??= listConnectors(o.shared, env);
    const input = { ...(o.tree ? { tree: o.tree } : {}), ...(net ? { net } : {}), ...(sites ? { sites } : {}), store: from, readOnly: true };
    return [{ a: archiveLevel(env, { url: `https://${host}/`, ...input }) }, ...connectors.filter((x) => x.manifest.hosts.map(bare).includes(host)).map((c) => ({ a: archiveLevel(env, { ...input, connector: c, url: host }), c }))];
  };
  const holdsAt = (levels: { a: ArchiveLevel; c?: Connector }[], floor: Level, holds: FloorHold[] = []): FloorHold[] => {
    for (const { a, c } of levels) if (rank(a.level) >= rank(floor)) for (const h of holdsOf(a, c)) if (!holds.some((x) => JSON.stringify(x) === JSON.stringify(h))) holds.push(h);
    return holds;
  };
  /** Only a book of an archive by hand holds the host "by hand": the person's word would open it (tried on the settings as they would be). */
  const bookAlone = (host: string, holds: FloorHold[]): boolean =>
    holds.length > 0 &&
    holds.every((h) => h.by === "tree" && !!h.recordset) &&
    levelsOf(host, { ...store, archives: { ...store.archives, [host]: { ...store.archives[host], floor: "restricted", floorBy: "person" } } }).every(({ a }) => rank(a.level) <= rank("restricted"));
  /** The books whose addresses may be looked for instead of the site opened: none of a site only the person's own word is about. */
  const booksOf = (host: string): HeldBooks | undefined => (o.tree && sites ? heldBooks(o.tree, host, new Set(sites.repos.filter((x) => x.automation === "manual").map((x) => x.id)), (connectors ??= listConnectors(o.shared, env))) : undefined);
  for (const [host, r] of Object.entries(store.archives).sort(([a], [b]) => a.localeCompare(b))) {
    if (!r?.floor || (!o.all && r.floorBy !== "strom")) continue;
    const k = listed(host);
    const unknown = !k || k.level === "unknown";
    // (a list of the person's or a test's that states its terms: known, though not strom's to speak of)
    if (unknown && termsKnown(env, host)) continue;
    const list: Level = !k || k.level === "unknown" ? "restricted" : k.level;
    if (rank(r.floor) <= rank(list)) continue;
    const holds: FloorHold[] = [];
    // another settings folder keeps it too (the person's default folder): lowering it here would not lower it there
    const theirs = other[host]?.floor;
    if (theirs && rank(theirs) >= rank(r.floor)) holds.push({ by: "other" });
    let levels: { a: ArchiveLevel; c?: Connector }[];
    let ask = false;
    try {
      levels = levelsOf(host);
      holdsAt(levels, r.floor, holds);
      ask = r.floorBy === "strom" && trust.verified && !store.broken && (!holds.length || (unknown && r.floor === "manual" && bookAlone(host, holds)));
    } catch {
      continue;
    }
    const books = ask && unknown && holds.length ? booksOf(host) : undefined;
    // its books have their addresses at their archives now: nothing of the research is on the site any more
    if (books?.task || (ask && unknown && !holds.length && o.tree && !treeNames(o.tree, host) && addressTasks(o.tree, host).some((t) => t.state === "done"))) ask = false;
    const banned = unknown && r.floor === "forbidden";
    const gone = unknown && !!r.floorConnector && !connectors!.some((c) => c.name === r.floorConnector);
    if (unknown && !o.all && (gone || banned || !ask) && !holds.some((h) => h.by === "tree" && h.recordset)) continue;
    out.push({
      host,
      title: k?.name ?? levels.map((x) => x.a.title).find((t) => t && t !== host) ?? host,
      floor: r.floor,
      by: r.floorBy ?? "strom",
      ...(r.floorAt ? { at: r.floorAt } : {}),
      ...(r.floorConnector ? { connector: r.floorConnector } : {}),
      list,
      browserOnly: !!k?.browserOnly,
      ...(k?.checked ? { checked: k.checked } : {}),
      ...(unknown ? { unknown: true as const } : {}),
      ...(gone ? { gone: true as const } : {}),
      holds,
      ask: ask && !gone && !banned,
      ...(books && !gone && !banned ? { books } : {}),
    });
  }
  // nothing kept, a book of an archive by hand alone holds the site: the same question (nobody's level said there by
  // the person: theirs is their answer already)
  if (o.tree && sites && trust.verified && !store.broken) {
    for (const host of heldByBooks(env, o.tree, sites, () => (connectors ??= listConnectors(o.shared, env)), o.hosts)) {
      const r = store.archives[host];
      if (r?.floor && (r.floorBy === "person" || rank(r.floor) > rank("restricted"))) continue;
      try {
        const levels = levelsOf(host);
        const holds = holdsAt(levels, "manual");
        if (levels.some(({ a }) => a.level === "forbidden") || !bookAlone(host, holds)) continue;
        const title = listed(host)?.name ?? levels.map((x) => x.a.title).find((t) => t && t !== host) ?? host;
        const books = booksOf(host);
        out.push({ host, title, floor: "manual", list: "restricted", browserOnly: false, unknown: true, holds, ask: !books?.task, ...(books ? { books } : {}) });
      } catch {
        continue;
      }
    }
    out.sort((a, b) => a.host.localeCompare(b.host));
  }
  return out;
}

/** The question of one host, if it waits (What waits, a link of the Strom app). */
export function floorQuestion(env: Env, host: string, o: { tree?: Tree; shared?: string } = {}): FloorNote | undefined {
  return floorNotes(env, { ...o, hosts: [host] }).find((n) => n.ask && n.host === host);
}

/** What holds a floor, for the agent and in strom's own outputs (English): "connector example-archive", "the research's archive R0001". */
export function holdText(h: FloorHold): string {
  if (h.by === "tree") {
    const id = h.repository ? ` ${h.repository}` : "";
    const name = h.name ? ` (${h.name})` : "";
    return h.recordset
      ? `the research's archive${id}${name} through its record set ${h.recordset} on ${h.site ?? "the site"} (strom recordset show ${h.recordset} · strom repo show${id})`
      : `the research's archive${id}${name} (strom repo show${id})`;
  }
  return h.by === "connector" ? `connector ${h.name}` : h.by === "host" ? "the host's own refusal or robots.txt" : "the person's default settings folder";
}

/** Whose reading raised a floor, for the agent and strom's outputs (English). */
export function floorSource(n: Pick<FloorNote, "by" | "connector">): string {
  return !n.by ? "nothing kept" : n.by === "person" ? "the person" : n.by === "agent" ? "an agent" : n.connector ? `connector ${n.connector}'s reading` : "a research's record of the archive (strom repo) or the terms then";
}

/** The question of a floor as an item in What waits, and the answer that takes the floor off, in the person's words. */
export function floorItem(lang: string, n: FloorNote): string {
  if (n.books?.catalog) return ui(lang, "ui.archive.floor.catalog.item", { title: n.title, host: n.host, n: n.books.books.length });
  return ui(lang, n.unknown ? "ui.archive.floor.unknown.item" : "ui.archive.floor.item", { title: n.title, host: n.host, level: levelWords(lang, n.floor, false, ["floor"]), list: listWords(lang, n) });
}

/** What strom's list says of a floor's archive, for the agent and strom's own outputs (English). */
export function floorTerms(n: FloorNote): string {
  return n.unknown ? "its terms are not known to strom — any such archive it takes as restricted" : `strom's list of its terms (checked ${n.checked ?? "?"}): ${n.list}${n.browserOnly ? ", only through a person's browser" : ""}`;
}

/** strom's list's level of the archive in the person's words (only through a person's browser said so). */
export function listWords(lang: string, n: Pick<FloorNote, "list" | "browserOnly" | "unknown">): string {
  return n.browserOnly && n.list === "restricted" ? ui(lang, "ui.archive.level.browserOnly") : levelWords(lang, n.unknown ? "unknown" : n.list);
}

function floorSourceWords(lang: string, n: FloorNote): string {
  return n.by === "person" ? ui(lang, "ui.archive.floor.by.person") : n.by === "agent" ? ui(lang, "ui.archive.floor.by.agent") : n.connector ? ui(lang, "ui.archive.floor.by.connector", { name: n.connector }) : ui(lang, "ui.archive.floor.by.record");
}

/** What holds a floor, in the person's words. */
function holdWords(lang: string, n: FloorNote): string {
  return n.holds
    .map((h) =>
      h.by === "connector" ? ui(lang, "ui.archive.floor.hold.connector", { name: h.name }) : h.by === "tree"
          ? h.recordset
            ? ui(lang, "ui.archive.floor.hold.treeSet", { id: h.repository ?? "R…", name: h.name ?? h.repository ?? "R…", set: h.recordset, site: h.site ?? n.host })
            : ui(lang, "ui.archive.floor.hold.tree", { id: h.repository ?? "R…" }) : h.by === "host" ? ui(lang, "ui.archive.floor.hold.host") : ui(lang, "ui.archive.floor.hold.other"),
    )
    .join(", ");
}

/** A question about a site a book of an archive by hand holds: which book (where the floor's own line does not say it), and what the answer is for. None for any other. */
export function floorBook(lang: string, n: FloorNote): string | undefined {
  if (!n.ask || !n.holds.length) return undefined;
  return [...(n.by ? [ui(lang, "ui.archive.floor.unknown.book.holds", { what: holdWords(lang, n) })] : []), ui(lang, "ui.archive.floor.unknown.book.only", { host: n.host })].join(" ");
}

/** The first books of a site's in a line: "B0001, B0002, … (31)". */
function bookIds(b: HeldBooks): string {
  return b.books.length > 5 ? `${b.books.slice(0, 5).join(", ")}, … (${b.books.length})` : b.books.join(", ");
}

/** One floor in the person's words: what strom keeps since when and why, what strom's list says. */
export function floorLine(lang: string, n: FloorNote): string {
  if (!n.by) return ui(lang, "ui.archive.floor.unknown.book", { title: n.title, host: n.host, level: levelWords(lang, n.floor, false, ["floor"]), what: holdWords(lang, n) });
  if (n.unknown) return ui(lang, "ui.archive.floor.unknown", { title: n.title, host: n.host, level: levelWords(lang, n.floor, false, ["floor"]), date: n.at ? humanDay(n.at, lang) : "–", source: floorSourceWords(lang, n) });
  return ui(lang, "ui.archive.floor", { title: n.title, host: n.host, level: levelWords(lang, n.floor, false, ["floor"]), date: n.at ? humanDay(n.at, lang) : "–", source: floorSourceWords(lang, n), checked: n.checked ? humanDay(n.checked, lang) : "–", list: listWords(lang, n) });
}

/** Under the item's own line (which names the archive, the level and its terms): only since when, why, when checked (1219). */
export function floorSince(lang: string, n: FloorNote): string {
  if (n.books?.catalog) return ui(lang, "ui.archive.floor.catalog.on", { books: bookIds(n.books) });
  if (!n.by) return ui(lang, "ui.archive.floor.unknown.book.on", { what: holdWords(lang, n) });
  if (n.unknown) return ui(lang, "ui.archive.floor.unknown.on", { date: n.at ? humanDay(n.at, lang) : "–", source: floorSourceWords(lang, n) });
  return ui(lang, "ui.archive.floor.on", { date: n.at ? humanDay(n.at, lang) : "–", source: floorSourceWords(lang, n), checked: n.checked ? humanDay(n.checked, lang) : "–" });
}

/** What to do about it, in the person's words: what still holds it (to be changed there first), else who decides and how. */
export function floorWhat(lang: string, n: FloorNote): string {
  if (n.books?.task) return ui(lang, "ui.archive.floor.catalog.task", { task: n.books.task });
  if (n.books?.catalog) return ui(lang, "ui.archive.floor.catalog.decide", { host: n.host, code: n.list });
  const book = floorBook(lang, n);
  if (book) return `${ui(lang, "ui.archive.floor.unknown.decide", { host: n.host, code: n.list })} ${book}`;
  if (!n.holds.length) return n.gone ? ui(lang, "ui.archive.floor.unknown.gone", { name: n.connector ?? "–" }) : ui(lang, n.unknown ? "ui.archive.floor.unknown.decide" : "ui.archive.floor.decide", { host: n.host, code: n.list });
  return ui(lang, n.unknown ? "ui.archive.floor.unknown.holds" : "ui.archive.floor.holds", { what: holdWords(lang, n) });
}

/**
 * A level written stricter than strom's list says of the archive (a downloader's policy.automation, a research's record
 * of the archive): said to the agent (English) — stricter stays allowed, but strom keeps it (and remembers it: only the
 * person makes it milder again), and by hand shuts the agent's browser there. Nothing for an archive the list does not
 * know, nor for a level the list's own or milder.
 */
export function stricterThanList(hosts: string[], level: string, what: "connector" | "repo"): string | undefined {
  if (!["allowed", "restricted", "manual", "forbidden", "unknown"].includes(level)) return undefined;
  for (const h of hosts) {
    const k = listed(bare(h));
    if (!k || k.level === "unknown" || rank(level as Level) <= rank(k.level)) continue;
    const name = k.name ?? k.host;
    const as = what === "connector" ? `"automation": "${k.level}"` : `--automation ${k.level === "restricted" ? "unknown (strom's list gives it: restricted)" : k.level}`;
    return (
      `⚠ ${what === "connector" ? "policy.automation" : "automation"} "${level}" is stricter than strom's list of the archive's terms: ${name} ${k.level}${k.browserOnly ? ", only through a person's browser" : ""}${k.checked ? ` (checked ${k.checked}${k.terms ? `, ${k.terms}` : ""})` : ""}. ` +
      `strom keeps the stricter one and remembers it (only the person makes it milder again)${rank(level as Level) >= rank("manual") ? " — by hand only: no agent's browser there, the person saves every image" : ""}. ` +
      `Keep it only with a quote from the archive's terms that says so (DISCOVERY.md, step 1); else ${as}.`
    );
  }
  return undefined;
}

/** Whether the research's records (record sets, archives, sources with an address) name the host or a host of its site. */
export function treeNames(tree: Tree, host: string): boolean {
  for (const r of [...tree.list<RecordSet>("recordset"), ...tree.list<Repository>("repository"), ...tree.list<Source>("source")]) {
    if (!r.url || r.retracted || !URL.canParse(r.url)) continue;
    const h = bare(new URL(r.url).hostname.toLowerCase());
    if (within(h, host) || within(host, h)) return true;
  }
  return false;
}
