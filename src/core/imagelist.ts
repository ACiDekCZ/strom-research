// A book's list of images, noted once from its own page in the agent's browser (strom recordset pages, 1221): sources of
// a scan linked their book at the archive, and strom knew no page of an image of the book to tell the image's page by
// (core/imagepages.ts) — an archive that lists a book's images only in a browser, past its check that a person is there
// (MZA: its book's page sets its viewer up with every image's file name, CreateSeadragon([…], [names], […])). The agent
// opens the book's page once (navigate, at a person's pace, as it reads the archive anyway), runs strom's script in the
// tab — it reads the longest list of image file names the page's own scripts carry and gives it back folded into runs
// with a mark where the number goes — and runs the line it answers. strom keeps the runs on the book
// (RecordSet.imagePages); the address of each image is the book's address and the archive's own shape of an image's
// page (strom's list of archives: imagePage, "?image={name}") — never an address the agent gives. Nothing is fetched by
// strom; an archive whose shape strom's list does not know, a book without its address: no list, said why.
// What the agent gives is held: a name of letters, digits and ._~- with one mark; the runs one after another from 1
// without a gap, at most LIST_MAX_IMAGES images in LIST_MAX_RUNS runs; the pages of its images registered with their
// page the same, else nothing written (a count of images strom knows otherwise: said, the list kept — it is the viewer's
// own numbering, the one the images' numbers are read in).
// The person starts it for the books that need it (strom recordset pages --tasks): instructions of their own
// (core/instruction.ts) of at most BOOKS_PER_TASK books each, the agent's work only adding; then strom fixes run
// image-pages sets the sources right (free).

import { UsageError } from "./errors.ts";
import type { ImagePages, ImageRun, RecordSet, Source, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { markError, markOf, pageOf } from "./imageat.ts";
import { imagePageOf } from "./knownterms.ts";
import { goesOn, publicPage } from "./scanlink.ts";
import { bookLinks, knownPages, pageFromList, sameAddress, type NoPageWhy } from "./imagepages.ts";
import { personSources } from "./imagepagefix.ts";
import { isInstruction } from "./instruction.ts";
import { idOrder } from "./idorder.ts";

/** The most images of one book's list. */
export const LIST_MAX_IMAGES = 20_000;
/** The most runs of one book's list (names that follow no order: none kept). */
export const LIST_MAX_RUNS = 500;
/** Books in one instruction: one page of each in a session, well within a site's pages of a session (web.perHost). */
export const BOOKS_PER_TASK = 10;

/** A mark where the number goes, as core/imageat.ts reads it. */
const MARK = /\{n(?:\*\d{1,6})?(?:[+-]\d{1,9})?(?::\d{1,2})?\}/gu;
/** A file name of an image, its mark aside: letters, digits and ._~- only. */
const NAME = /^[\p{L}\p{M}\p{N}._~-]{1,300}$/u;

/** The book's address without its query: its site and path (a slash at the end left out). */
export function bookBase(url: string | undefined): string | undefined {
  const page = publicPage(url);
  if (!page) return undefined;
  const u = new URL(page);
  return `${u.origin}${u.pathname.replace(/\/+$/u, "")}`;
}

/** Why a book has no list strom can keep: no address, an archive whose shape of an image's page strom's list does not know. */
export type NoListWhy = "address" | "archive";

/** The book's address and its archive's shape of an image's page, or why none. */
export function listPageOf(book: Pick<RecordSet, "url">): { base: string; shape: string; host: string } | { why: NoListWhy; host?: string } {
  const base = bookBase(book.url);
  if (!base) return { why: "address" };
  const u = new URL(base);
  const host = u.hostname;
  const shape = imagePageOf(host, u.pathname);
  return shape ? { base, shape, host } : { why: "archive", host };
}

/** One run as the agent gives it (--names "1-312 …-{n*10:5}.jp2"): its images and the name with its mark. */
export interface NamedRun {
  from: number;
  to: number;
  name: string;
}

/** --names: "<from>[-<to>] <name>", each a run; refused whole when one is not one. */
export function parseNames(values: string[]): NamedRun[] {
  if (!values.length) throw new UsageError("--names: the runs the script in the book's tab answered", { hint: "strom recordset pages B… (the script and the way)" });
  const runs = values.map((raw) => {
    const m = /^\s*(\d{1,6})(?:\s*-\s*(\d{1,6}))?\s+(\S+)\s*$/u.exec(raw.normalize("NFC"));
    if (!m) throw new UsageError(`--names "${raw.slice(0, 80)}": a run is "<from>-<to> <name with {n…}>" or "<n> <name>", as the script answered`, { hint: "strom recordset pages B… (the script again)" });
    const from = Number(m[1]);
    const to = m[2] === undefined ? from : Number(m[2]);
    const name = m[3]!;
    const wrong = markError(name);
    if (wrong) throw new UsageError(`--names: ${wrong}`);
    const marks = name.match(MARK)?.length ?? 0;
    if (!NAME.test(name.replace(MARK, "0")) || marks > 1) throw new UsageError(`--names "${raw.slice(0, 80)}": no file name of an image (letters, digits and ._~- with one mark where the number goes)`);
    if (from < 1 || to < from) throw new UsageError(`--names "${raw.slice(0, 80)}": images ${from}-${to} are no run`);
    if (to > from && !marks) throw new UsageError(`--names "${raw.slice(0, 80)}": a run of images ${from}-${to} needs its mark where the number goes ({n…})`);
    for (const n of [from, to]) if (marks && pageOf(name, n) === undefined) throw new UsageError(`--names "${raw.slice(0, 80)}": image ${n} gives a number below 0`);
    return { from, to, name };
  });
  runs.sort((a, b) => a.from - b.from);
  if (runs.length > LIST_MAX_RUNS) throw new UsageError(`--names: ${runs.length} runs — at most ${LIST_MAX_RUNS}: the names follow no order strom keeps`);
  let next = 1;
  for (const r of runs) {
    if (r.from !== next) throw new UsageError(r.from < next ? `--names: image ${r.from} given twice` : `--names: images ${next}-${r.from - 1} missing — the runs go from 1 without a gap, as the script answered them`);
    next = r.to + 1;
  }
  if (next - 1 > LIST_MAX_IMAGES) throw new UsageError(`--names: ${next - 1} images — at most ${LIST_MAX_IMAGES}`);
  return runs;
}

/** The address of a run: the book's, the archive's shape of an image's page, the name (its mark kept as it is). */
function runAddress(base: string, shape: string, name: string): string {
  const parts = name.split(/(\{[^}]*\})/u).map((p) => (p.startsWith("{") ? p : encodeURIComponent(p)));
  return `${base}${shape.replace("{name}", parts.join(""))}`;
}

/**
 * The book's list from the runs the agent gave: refused (nothing written) when the book has no list strom can keep
 * or a page of its images registered with their page differs.
 */
export function bookList(tree: Tree, book: RecordSet, runs: NamedRun[], actor: string, at: string): ImagePages {
  const where = listPageOf(book);
  if ("why" in where)
    throw new UsageError(
      where.why === "address"
        ? `${book.id} has no address of its page at the archive: no list of its images`
        : `strom does not know how ${where.host} names the page of one image: no list of ${book.id}'s images kept`,
      { hint: where.why === "address" ? `strom recordset show ${book.id}` : "strom recordset pages (the books whose list strom can keep)" },
    );
  // the count strom knows of the book (an agent's, from wherever it read it) may differ from the viewer's list: the
  // list is the viewer's own numbering, the one an image's number is read in — kept, the difference said (noteList)
  const images = runs.at(-1)!.to;
  const list: ImagePages = { runs: runs.map((r): ImageRun => ({ from: r.from, to: r.to, at: runAddress(where.base, where.shape, r.name) })), images, page: book.url!, at, by: actor };
  const known = knownPages(tree).get(book.id) ?? [];
  const differ = known.filter((p) => {
    const page = pageFromList(list, p.n);
    return !page || !sameAddress(page, p.url);
  });
  if (differ.length)
    throw new UsageError(
      `${book.id}: the list gives other pages than its images registered with their page (${differ
        .slice(0, 3)
        .map((p) => `image ${p.n}: ${p.url}`)
        .join("; ")}${differ.length > 3 ? ` and ${differ.length - 3} more` : ""}) — the images' numbers and the viewer's may not be the same; nothing written`,
      { hint: `strom media list ${book.id}` },
    );
  return list;
}

/** One image's page as the book's connector said it (its `located` line: the page a person opens). */
export interface LocatedPage {
  n: number;
  url?: string;
}

/**
 * The runs of pages of images 1, 2, 3 … (pages[0] is image 1's): an address with a mark where the number goes for each
 * run of pages that differ only in a number that goes with the image's (core/imageat.ts markOf), else a run of one.
 */
export function foldPages(pages: readonly string[]): ImageRun[] {
  const runs: ImageRun[] = [];
  let i = 0;
  while (i < pages.length) {
    const mark = i + 1 < pages.length ? markOf([{ n: i + 1, url: pages[i]! }, { n: i + 2, url: pages[i + 1]! }]) : undefined;
    let j = i + 1;
    if (mark) while (j < pages.length && pageOf(mark, j + 1) === pages[j]) j++;
    runs.push(mark && j > i + 1 ? { from: i + 1, to: j, at: mark } : { from: i + 1, to: i + 1, at: pages[i]! });
    i = mark && j > i + 1 ? j : i + 1;
  }
  return runs;
}

/**
 * The book's list from where its connector said every image is (strom recordset pages through the connector, 1221):
 * each image 1 to `images` its own page, on the site of the book's address and going on from it (its path — "/apu/<id>"
 * the book, "/apu/<id>/dao/…/file/…" an image of it), an address a person may open of at most 2000 characters; no two
 * images one page. Anything else: refused, nothing written — as a page of its images registered with their page that
 * differs.
 */
export function connectorList(tree: Tree, book: RecordSet, located: readonly LocatedPage[], images: number, connector: string, actor: string, at: string): ImagePages {
  const base = bookBase(book.url);
  if (!base) throw new UsageError(`${book.id} has no address of its page at the archive: no list of its images`, { hint: `strom recordset show ${book.id}` });
  if (!Number.isInteger(images) || images < 1 || images > LIST_MAX_IMAGES) throw new UsageError(`${book.id}: ${images} images — a list of 1 to ${LIST_MAX_IMAGES} images only`);
  const home = new URL(base);
  const byImage = new Map<number, string>();
  const wrong: string[] = [];
  for (const l of located) {
    if (!Number.isInteger(l.n) || l.n < 1 || l.n > images) continue;
    const page = publicPage(l.url);
    const u = page && page.length <= 2000 && !/[{}\s]/u.test(page) ? new URL(page) : undefined;
    if (!u || u.origin !== home.origin || !goesOn(u, home)) {
      wrong.push(`image ${l.n}: ${l.url ? l.url.slice(0, 120) : "no page"}`);
      continue;
    }
    const had = byImage.get(l.n);
    if (had !== undefined && had !== u.href) wrong.push(`image ${l.n}: two pages`);
    byImage.set(l.n, u.href);
  }
  const missing: number[] = [];
  for (let n = 1; n <= images; n++) if (!byImage.has(n)) missing.push(n);
  if (wrong.length || missing.length)
    throw new UsageError(
      `${book.id}: the connector ${connector} gives no page of each image on the book's own path (${home.href}) — ${[...wrong.slice(0, 3), ...(missing.length ? [`images without one: ${missing.length}`] : [])].join("; ")}${wrong.length > 3 ? ` and ${wrong.length - 3} more` : ""}; nothing written`,
      { hint: `strom connector test ${connector} --locate <book> --images 1-2` },
    );
  const pages = Array.from({ length: images }, (_, i) => byImage.get(i + 1)!);
  const twice = pages.find((p, i) => pages.indexOf(p) !== i);
  if (twice) throw new UsageError(`${book.id}: the connector ${connector} gives two images one page (${twice.slice(0, 120)}) — no page of each image; nothing written`);
  const list: ImagePages = { runs: foldPages(pages), images, page: book.url!, at, by: actor, connector };
  const known = knownPages(tree).get(book.id) ?? [];
  const differ = known.filter((p) => {
    const page = pageFromList(list, p.n);
    return !page || !sameAddress(page, p.url);
  });
  if (differ.length)
    throw new UsageError(
      `${book.id}: the connector gives other pages than its images registered with their page (${differ
        .slice(0, 3)
        .map((p) => `image ${p.n}: ${p.url}`)
        .join("; ")}${differ.length > 3 ? ` and ${differ.length - 3} more` : ""}) — the images' numbers and the connector's may not be the same; nothing written`,
      { hint: `strom media list ${book.id}` },
    );
  return list;
}

/** A book whose sources link it with no image's page known, and whether strom can keep its list. */
export interface WantedBook {
  id: string;
  title: string;
  url?: string;
  /** Its sources linking the book (not the person's own). */
  sources: string[];
  /** No list strom can keep: why. */
  why?: NoListWhy;
  host?: string;
  /** An instruction of the person waiting to note it (T…). */
  task?: string;
}

const WANTS: ReadonlySet<NoPageWhy> = new Set(["pages", "outside", "differ"]);

/** The books whose list of images would tell their sources' image pages: sources linking the book, no page known. */
export function wantedBooks(tree: Tree): WantedBook[] {
  const person = personSources(tree);
  const byBook = new Map<string, string[]>();
  for (const l of bookLinks(tree)) {
    if (!("why" in l.page) || !WANTS.has(l.page.why) || person.has(l.source)) continue;
    const s = tree.get<Source>(l.source);
    if (!s?.recordset) continue;
    byBook.set(s.recordset, [...(byBook.get(s.recordset) ?? []), l.source]);
  }
  const tasks = listTasks(tree);
  const out: WantedBook[] = [];
  for (const [id, sources] of byBook) {
    const b = tree.get<RecordSet>(id);
    if (!b || b.type !== "recordset" || b.imagePages) continue;
    const where = listPageOf(b);
    out.push({ id, title: b.title, ...(b.url ? { url: b.url } : {}), sources, ...("why" in where ? { why: where.why, ...(where.host ? { host: where.host } : {}) } : { host: where.host }), ...(tasks.get(id) ? { task: tasks.get(id) } : {}) });
  }
  return out.sort((a, b) => idOrder(a.id, b.id));
}

/** The words that name a book in an instruction to note its list (the command the agent runs). */
export const listCall = (book: string) => `strom recordset pages ${book}`;

/** Each book an instruction of the person still open asks to note (its task). */
export function listTasks(tree: Tree): Map<string, string> {
  const out = new Map<string, string>();
  for (const t of tree.list<Task>("task")) {
    if (!isInstruction(t) || t.retracted || t.state === "done" || t.state === "dropped") continue;
    for (const m of t.instruction!.text.matchAll(/strom recordset pages (B\d+)/gu)) if (!out.has(m[1]!)) out.set(m[1]!, t.id);
  }
  return out;
}

/**
 * What noting the lists of so many books takes (an estimate, said as one): a session of the agent for each instruction
 * (its brief read, the work) and for each book one page loaded at a person's pace, a script run, two short commands —
 * measured on a run of a real agent (21 December 2026: two books of 131 and 266 images in one session, 56 s, $0.45),
 * with some margin for a longer session (each book adds to what the agent carries).
 */
export const LIST_SESSION_MIN = 1;
export const LIST_BOOK_MIN = 0.5;
export const LIST_SESSION_USD = 0.3;
export const LIST_BOOK_USD = 0.1;

export function listEstimate(books: number): { books: number; sessions: number; pages: number; minutes: number; usd: string } {
  const sessions = Math.ceil(books / BOOKS_PER_TASK);
  const usd = sessions * LIST_SESSION_USD + books * LIST_BOOK_USD;
  return { books, sessions, pages: books, minutes: Math.round(sessions * LIST_SESSION_MIN + books * LIST_BOOK_MIN), usd: usd.toFixed(2) };
}

/** The books in groups of an instruction each. */
export function bookGroups<T>(books: T[], size = BOOKS_PER_TASK): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < books.length; i += size) out.push(books.slice(i, i + size));
  return out;
}

/**
 * The script the agent runs in the tab of the book's page (as it is): the longest list of image file names the page's
 * own scripts carry, folded into runs — one name with a mark where the number goes ({n*10:5}) for each run of names
 * whose number follows the image's — answered as the line to run; else a line beginning "strom:" (nothing to record).
 */
export function pagesScript(book: string): string {
  return SCRIPT.replace("__BOOK__", book);
}

const SCRIPT = String.raw`(() => {
  const book = "__BOOK__";
  const EXT = /\.(jp2|jpe?g|tiff?|png|webp)$/i;
  const NAME = /^[\p{L}\p{M}\p{N}._~-]{1,300}$/u;
  const LIST = /\[\s*"(?:[^"\\]|\\.)*"(?:\s*,\s*"(?:[^"\\]|\\.)*")*\s*\]/g;
  let names = [];
  for (const s of Array.from(document.scripts || [])) {
    if (s.src) continue;
    const text = s.textContent || "";
    LIST.lastIndex = 0;
    let m;
    while ((m = LIST.exec(text))) {
      let a;
      try { a = JSON.parse(m[0]); } catch (e) { continue; }
      if (a.length > names.length && a.every((x) => typeof x === "string" && EXT.test(x) && NAME.test(x))) names = a;
    }
  }
  if (!names.length) return "strom: no list of the book's images on this page (not the book's own page, or the archive's check that a person is there still open) - nothing to record for " + book + "; go on with the next book";
  const runs = [];
  let i = 0;
  while (i < names.length) {
    const a = names[i].split(/(\d+)/);
    let at = -1, step = 0;
    if (i + 1 < names.length) {
      const b = names[i + 1].split(/(\d+)/);
      if (b.length === a.length && a.every((x, k) => k % 2 === 1 || x === b[k])) {
        const diff = [];
        for (let k = 1; k < a.length; k += 2) if (a[k] !== b[k]) diff.push(k);
        if (diff.length === 1) { at = diff[0]; step = Number(b[at]) - Number(a[at]); }
      }
    }
    if (at < 0 || step < 1) { runs.push([i + 1, i + 1, names[i]]); i++; continue; }
    const width = a[at].length, zeros = width > 1 && a[at][0] === "0";
    const plus = Number(a[at]) - step * (i + 1);
    const nameOf = (n) => { const c = a.slice(); let v = String(step * n + plus); if (zeros) v = v.padStart(width, "0"); c[at] = v; return c.join(""); };
    let j = i + 1;
    while (j < names.length && names[j] === nameOf(j + 1)) j++;
    const mark = "{n" + (step !== 1 ? "*" + step : "") + (plus > 0 ? "+" + plus : plus < 0 ? "-" + (-plus) : "") + (zeros ? ":" + width : "") + "}";
    runs.push([i + 1, j, a.slice(0, at).join("") + mark + a.slice(at + 1).join("")]);
    i = j;
  }
  if (runs.length > 500) return "strom: the " + names.length + " image names of this page follow no order strom keeps (" + runs.length + " runs) - nothing to record for " + book + "; go on with the next book";
  return "strom recordset pages " + book + " " + runs.map((r) => '--names "' + r[0] + (r[1] > r[0] ? "-" + r[1] : "") + " " + r[2] + '"').join(" ");
})()`;
