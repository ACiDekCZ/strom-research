// A book of an archive whose address in the research is only an entry of a catalogue on another site (B100): the
// catalogue has no images of it, so the person is not asked to open that site — the book's address at its archive is
// looked for instead, by the agent in a task (strom recordset catalog <site>). Nothing is allowed by that and nothing
// of how strom goes to the site changes: until the address is another one, the site stays as its book holds it.
//
// No site is named here: whether an address is a catalogue's is read from the research itself. It was said of the book
// (strom recordset add|edit --catalog, true of the address it was said of alone), the book is not online at all, or
// images of a book the site lists came from its archive's own site. Whatever points at images there — an image taken
// from a page of it, a book's list of images, a downloader of it, a book open only after signing in — makes it no
// catalogue, and what is not certain stays the person's question as it was.

import type { Tree } from "./tree.ts";
import type { Media, RecordSet, Repository, Task } from "./model.ts";
import type { Connector } from "./connector.ts";
import { UsageError } from "./errors.ts";
import { bare } from "./knownterms.ts";
import { mediaRecords } from "./mediaindex.ts";
import { webDomain } from "./metrics.ts";
import { phrase } from "./phrases.ts";
import { create } from "./records.ts";
import { archiveOfSite } from "./waitkind.ts";

/** The origin of a task that looks for the addresses of the books of a site: this and the site's domain. */
export const BOOK_ADDRESS_ORIGIN = "book-address:";
/** So many books in one task: one session's work. */
export const ADDRESS_BOOKS = 20;

const LIVE: readonly Task["state"][] = ["open", "doing", "parked", "waiting"];
/** Not online: what the address opens cannot be the book's images. */
const OFFLINE: readonly RecordSet["access"][] = ["onsite", "request", "lost"];

const hostOf = (url: string | undefined): string | undefined => (url && URL.canParse(url) ? bare(new URL(url).hostname.toLowerCase()) : undefined);
const domainOf = (url: string | undefined): string | undefined => {
  const h = hostOf(url);
  return h ? webDomain(h) : undefined;
};

/** The books of archives by hand a site is held by, and what is known of their addresses. */
export interface HeldBooks {
  /** Those whose address was not looked for yet, in the order of their ids. */
  books: string[];
  /** Every one of them has only a catalogue's address there; else it is not certain. */
  catalog: boolean;
  /** The task that looks for them now. */
  task?: string;
}

/** Whether the archive of a book has a site of its own, another than this one (a site of the same institution is its own). */
export function ownSiteElsewhere(repo: Pick<Repository, "url"> | undefined, host: string): boolean {
  const own = hostOf(repo?.url);
  if (!own || webDomain(own) === webDomain(host)) return false;
  const inst = archiveOfSite(own)?.key;
  return !inst || inst !== archiveOfSite(host)?.key;
}

/** The address was said to be a catalogue's entry (and is still the one it was said of). */
export function saidCatalog(b: Pick<RecordSet, "catalog" | "url">): boolean {
  return !!b.catalog && b.catalog === b.url;
}

/** The books on a site (its domain) of these archives, whose own site is another one. */
function booksThere(tree: Tree, host: string, repos: ReadonlySet<string>): RecordSet[] {
  const domain = webDomain(host);
  return tree
    .list<RecordSet>("recordset")
    .filter((b) => !b.retracted && !b.mergedInto && !!b.repository && repos.has(b.repository) && domainOf(b.url) === domain);
}

/** What the images of the research say of a site: some came from it, or those of its books from their archives' own sites. */
function imagesSay(tree: Tree, host: string): { there: ReadonlySet<string | undefined>; atArchive: boolean } {
  const domain = webDomain(host);
  const there = new Set<string | undefined>();
  let atArchive = false;
  for (const m of mediaRecords(tree) as Media[]) {
    if (m.retracted || !m.url) continue;
    const b = m.recordset ? tree.get<RecordSet>(m.recordset) : undefined;
    const at = domainOf(m.url);
    if (at === domain) {
      // an image saved by hand has its book's address when no other was given: it says nothing of where the image was
      if (m.fetched || m.url !== b?.url) there.add(m.recordset);
    } else if (at && b?.repository && domainOf(b.url) === domain) {
      const own = tree.get<Repository>(b.repository)?.url;
      if (ownSiteElsewhere({ url: own }, host) && !ownSiteElsewhere({ url: own }, hostOf(m.url)!)) atArchive = true;
    }
  }
  return { there, atArchive };
}

/**
 * The books of archives by hand (`manual`, their ids) that hold a site, and whether their addresses there are certainly
 * only a catalogue's entries. Undefined: no such book, or each was already looked for in a task that ended — then the
 * site's question is the person's as of any other.
 */
export function heldBooks(tree: Tree, host: string, manual: ReadonlySet<string>, connectors: readonly Connector[]): HeldBooks | undefined {
  const held = booksThere(tree, host, manual);
  if (!held.length) return undefined;
  const tasks = addressTasks(tree, host);
  const live = tasks.find((t) => LIVE.includes(t.state));
  const tried = new Set(tasks.filter((t) => !LIVE.includes(t.state)).flatMap((t) => t.where));
  const left = held.filter((b) => !tried.has(b.id));
  if (live) return { books: held.map((b) => b.id), catalog: true, task: live.id };
  if (!left.length) return undefined;
  const domain = webDomain(host);
  const say = imagesSay(tree, host);
  const imagesThere =
    say.there.size > 0 ||
    connectors.some((c) => c.manifest.hosts.some((h) => webDomain(bare(h)) === domain)) ||
    tree.list<RecordSet>("recordset").some((b) => !b.retracted && ((b.access === "online-login" && domainOf(b.url) === domain) || [b.imagePages?.page, ...(b.imagePages?.runs ?? []).map((r) => r.at)].some((u) => domainOf(u) === domain)));
  const sure = (b: RecordSet) => !say.there.has(b.id) && !b.imagePages && (saidCatalog(b) || (!imagesThere && (OFFLINE.includes(b.access) || say.atArchive)));
  return { books: left.map((b) => b.id), catalog: held.every(sure) };
}

/** The tasks that look or looked for the addresses of a site's books. */
export function addressTasks(tree: Tree, host: string): Task[] {
  const origin = BOOK_ADDRESS_ORIGIN + webDomain(host);
  return tree.list<Task>("task").filter((t) => !t.retracted && t.origin === origin);
}

/**
 * A task for the agent: the books of the research whose address is on this site though their archive has another one
 * — each one's address at its archive found and written. Only adds a task; nothing is allowed by it. One at a time for
 * a site: the one that is already there is given back.
 */
export function askAddresses(tree: Tree, host: string): { task: Task; books: string[]; more: number; there: boolean } {
  const live = addressTasks(tree, host).find((t) => LIVE.includes(t.state));
  if (live) return { task: live, books: live.where, more: 0, there: true };
  const repos = new Set(tree.list<Repository>("repository").filter((r) => !r.retracted && !r.mergedInto && ownSiteElsewhere(r, host)).map((r) => r.id));
  const manual = (b: RecordSet) => (tree.get<Repository>(b.repository!)?.automation === "manual" ? 0 : 1);
  const tried = new Set(addressTasks(tree, host).flatMap((t) => t.where));
  const all = booksThere(tree, host, repos).sort((a, b) => Number(tried.has(a.id)) - Number(tried.has(b.id)) || manual(a) - manual(b));
  if (!all.length)
    throw new UsageError(`no book of the research has its address on ${host} while its archive has another site`, { code: "catalog.no-books", params: { host }, hint: "strom recordset list · the archive's own site: strom repo edit R… --url …" });
  const books = all.slice(0, ADDRESS_BOOKS).map((b) => b.id);
  const lang = tree.lang;
  const task = create<Task>(
    tree,
    "task",
    {
      level: "locate",
      priority: 4,
      what: phrase(lang, "bookaddress.what", { host }),
      where: books,
      why: phrase(lang, "bookaddress.why", { host }),
      doneWhen: phrase(lang, "bookaddress.done", { host }),
      subject: [],
      state: "open",
      origin: BOOK_ADDRESS_ORIGIN + webDomain(host),
    },
    (id) => `+${id} task: the addresses of ${books.length} book${books.length === 1 ? "" : "s"} at their archives (now on ${host})`,
  );
  return { task, books, more: all.length - books.length, there: false };
}

/** How such a task is done, for the agent (its brief). */
export function addressSteps(tree: Tree, t: Pick<Task, "id" | "origin" | "where">): string {
  const site = t.origin.slice(BOOK_ADDRESS_ORIGIN.length);
  // where an image of each book came from, when that is not the site: the best hint there is
  const from = new Map<string, string>();
  for (const m of mediaRecords(tree)) if (!m.retracted && m.url && m.recordset && t.where.includes(m.recordset) && !from.has(m.recordset) && domainOf(m.url) !== site) from.set(m.recordset, m.url);
  return [
    "## How the addresses are found",
    `The books below have only their entry on ${site}; their images are with their archive. For each book:`,
    "1. What the research knows first: the addresses of the archive's other books (strom recordset list --repo R… · strom recordset show B…) — one archive often builds them alike.",
    ...[...from].map(([b, url]) => `   ${b}: an image of it came from ${url}`),
    "2. Then a search, and the archive's site only as far as strom lets this session go there (its line below) — never past it, and never guessed: an address stands only once it was seen to be this book, by its call number and years.",
    '3. Found: strom recordset edit B… --url "<the book\'s page at the archive>".',
    `4. Only the person may open the archive's site: strom task wait ${t.id} --on "…" asking for the addresses of the books named, with the page to look on.`,
    `5. ${site} itself shows the images of a book: leave its address and say so in the close. No page of the book anywhere: say what was tried.`,
    "Nothing else is researched here, and nothing is allowed or decided about any site: that is the person's.",
  ].join("\n");
}
