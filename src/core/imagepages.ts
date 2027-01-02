// The page of the image an entry is on, in place of the book's address (1221): a source of a scan linked the book at the
// archive (its record set's address, "…/detail/3611") — the Strom app opened the book's first image, never the entry.
// What strom knows without asking anybody: the pages of the book's images registered with their address (Media.url,
// strom media save --at), and the image the entry is on (its clip's or cited image, else its --image). The page of
// image n is: (own) the page an image of that number has; (between) else one address with a mark that fits every known
// page of the book (core/imageat.ts markOf), n between the lowest and highest known; (shape) else, outside them, the
// shape strom's list of archives gives the portal's file names (imageFileTimes: MZA's …-00400.jp2 is image 40), every
// known page of the book that shape exactly. Anything else is not told: no image number, no page of the book known, the
// known pages not one address, a book whose known pages do not follow the archive's shape (a number shifted: image 193
// on …-01940.jp2). Nothing is fetched: an archive's list of a book's images comes only through a person's browser —
// noted on the book once from its page in the agent's browser (strom recordset pages, core/imagelist.ts): (list) the
// page of image n is then the one the list gives, after the image's own and before any other way. (address) An archive
// whose viewer's page of an image follows from its book's address alone (strom's list of archives: imageAt, "/d/{id}/{n}"
// — the image's number in the address, as the archive itself gives the image's lasting link): that page, after the
// list and before any other way, when every known page of the book is that address too (else the ways above).
// An address that is one file's page of its own (filePages: a Wikimedia file) is no book: its source links its image.
// A source of no address of its own links its book too where its page in the archive (its WWW: its images' pages) is
// its book's address or none, and its book is at an archive: the image's page is then its address (1221). The image's
// number: its images', its own (--image), else the one image its locator names ("sn. 250 vlevo"; "s. 128" a page).
// What the export and the bridge link (scanPages): an image registered with its book's address gets the page of its
// image when strom knows it for certain; a source with none at all, the page of the image its entry is on.

import type { ImagePages, Media, RecordSet, Source, Task } from "./model.ts";
import type { Tree } from "./tree.ts";
import { parseImageList } from "./media.ts";
import { hasMark, keptPage, markOf, pageOf } from "./imageat.ts";
import { excerptPage, goesOn, publicPage, sameAddress, sourcePage } from "./scanlink.ts";
import { recognizeLocation } from "./sourcefields.ts";

export { sameAddress };
import { imageAtOf, imageFileTimesOf, isDownloadPath, isFilePage } from "./knownterms.ts";

/** One image of a book whose page strom knows: its number as the portal counts it, its page. */
export interface KnownPage {
  n: number;
  url: string;
}

/** How the image's page is known: its own, the book's list of images, between known pages, the archive's shape beyond them. */
export type PageWay = "own" | "list" | "address" | "between" | "shape";

/** Why the image's page is not told: no image number, no page of the book known, the known pages not one address, outside them. */
export type NoPageWhy = "number" | "pages" | "differ" | "outside";

export type PageOf = { url: string; way: PageWay } | { why: NoPageWhy };

/**
 * The pages of each book's images registered with an address (an image retracted or of no number left out). An address
 * that is no image's page is left out too: the book's own (strom media add --url: where the images come from), one
 * that images of more than one number share, and the download of an image's file (strom's list of archives:
 * downloadPaths — ARON's /api/aron/referencedfiles/…, what its connector gave before it gave the viewer's page).
 */
export function knownPages(tree: Tree): Map<string, KnownPage[]> {
  const out = new Map<string, KnownPage[]>();
  const books = new Map<string, string | undefined>();
  const bookUrl = (id: string) => {
    if (!books.has(id)) books.set(id, publicPage(tree.get<RecordSet>(id)?.url));
    return books.get(id);
  };
  for (const m of tree.list<Media>("media")) {
    if (m.retracted || m.mergedInto || !m.recordset || m.image === undefined || !Number.isInteger(m.image) || m.image < 1) continue;
    const url = publicPage(m.url);
    if (!url || downloadAddress(url)) continue;
    const book = bookUrl(m.recordset);
    if (book && sameAddress(book, url)) continue;
    const list = out.get(m.recordset) ?? [];
    if (!list.some((p) => p.n === m.image && p.url === url)) list.push({ n: m.image, url });
    out.set(m.recordset, list);
  }
  for (const [id, list] of out) {
    const numbers = new Map<string, Set<number>>();
    for (const p of list) numbers.set(p.url, (numbers.get(p.url) ?? new Set()).add(p.n));
    const pages = list.filter((p) => numbers.get(p.url)!.size === 1).sort((a, b) => a.n - b.n || a.url.localeCompare(b.url));
    if (pages.length) out.set(id, pages);
    else out.delete(id);
  }
  return out;
}

/** The first number of an image as a source gives it ("34", "57-58", "57–58"); none else. */
function firstNumber(image: string | undefined): number | undefined {
  const m = /^\s*(\d{1,6})\s*(?:[-–—]\s*\d{1,6}\s*)?$/u.exec(image ?? "");
  const n = m ? Number(m[1]) : NaN;
  return Number.isInteger(n) && n >= 1 ? n : undefined;
}

/**
 * The image an entry is on: the image its entry is cut from (its first clip), else the first it cites — of its own book
 * when it names one — with a number; else its own --image; else the one image its locator names ("sn. 250 vlevo",
 * "s. 18, sn. 86" — never a page: "s. 128"). With its page, when it is one of the book's known pages.
 */
export function imageOfSource(tree: Tree, s: Source, pages?: readonly KnownPage[]): { n: number; url?: string } | undefined {
  const ids = [...new Set([...(s.clips ?? []).map((c) => c.media), ...(s.media ?? [])])];
  for (const id of ids) {
    const m = tree.get<Media>(id);
    if (!m || m.type !== "media" || m.image === undefined || !Number.isInteger(m.image) || m.image < 1) continue;
    if (s.recordset && m.recordset && m.recordset !== s.recordset) continue;
    // its own page only when it is one of the book's images' pages (not the book's address, not one shared)
    const url = publicPage(m.url);
    const own = url && pages?.some((p) => p.n === m.image && p.url === url) ? url : undefined;
    return { n: m.image, ...(own ? { url: own } : {}) };
  }
  const n = firstNumber(s.image) ?? firstNumber(recognizeLocation(s.locator).image);
  return n === undefined ? undefined : { n };
}

/**
 * Whether the source links its book, not an image: its address is its record set's, or one the pages of the book's
 * images go on from (the same site and path, the image in the query) — never a page of an image itself.
 */
export function linksBook(s: Source, book: RecordSet | undefined, pages: readonly KnownPage[]): boolean {
  const url = publicPage(s.url);
  if (!url) return false;
  if (filePage(url) || filePage(book?.url)) return false;
  if (pages.some((p) => sameAddress(p.url, url))) return false;
  if (book?.url && sameAddress(book.url, url)) return true;
  // the download of its image's file is no page: the source links its book's image, its page in the viewer before it
  if (downloadAddress(url)) return true;
  const own = new URL(url);
  if (pages.some((p) => goesOn(new URL(p.url), own))) return true;
  return listLinksBook(own, book);
}

/**
 * Whether an address links the book by its list of images (strom recordset pages): the list's pages go on from it (the
 * book's viewer, "…/dao/<id>"), or — a list from the book's connector, every image's page as the archive's viewer opens
 * it — it goes on from the book's address and is none of them: the viewer opens no image by it, the book's first instead
 * (ARON: a file's id not one of its pages, verified 21 December 2026).
 */
function listLinksBook(own: URL, book: RecordSet | undefined): boolean {
  const list = book?.imagePages;
  if (!list) return false;
  const firsts = list.runs.map((r) => pageFromList(list, r.from)).filter((p): p is string => !!p && URL.canParse(p));
  if (firsts.some((p) => goesOn(new URL(p), own))) return true;
  const home = publicPage(book.url);
  if (!list.connector || !home || !goesOn(own, new URL(home))) return false;
  return !listedPages(list).has(addressKey(own));
}

/** An address as sameAddress compares it: its site, its path without a trailing slash, its query and fragment. */
function addressKey(u: URL): string {
  return `${u.origin}${u.pathname.replace(/\/+$/u, "")}${u.search}${u.hash}`;
}

/** Every page of a book's list (as addressKey): made once for a list, read for each source of the book. */
const listed = new WeakMap<ImagePages, Set<string>>();
function listedPages(list: ImagePages): Set<string> {
  let out = listed.get(list);
  if (out) return out;
  out = new Set<string>();
  for (const r of list.runs)
    for (let n = r.from; n <= r.to; n++) {
      const p = pageFromList(list, n);
      if (p && URL.canParse(p)) out.add(addressKey(new URL(p)));
    }
  listed.set(list, out);
  return out;
}

/** Whether an address is the download of an image's file, no page a person opens (strom's list of archives: downloadPaths). */
export function downloadAddress(address: string | undefined): boolean {
  const url = publicPage(address);
  if (!url) return false;
  const u = new URL(url);
  return isDownloadPath(u.hostname, u.pathname);
}

/**
 * An address with the archive's shape where image n stands: the one number in the address that is n times the list's
 * step (with its zeros), none when no number or more than one is.
 */
function shapeOf(page: KnownPage, times: number): string | undefined {
  const parts = page.url.split(/(\d+)/u);
  const at = parts.map((p, i) => (i % 2 === 1 && Number(p) === page.n * times ? i : -1)).filter((i) => i >= 0);
  if (at.length !== 1) return undefined;
  const v = parts[at[0]!]!;
  const width = v.length > 1 && v.startsWith("0") ? v.length : 0;
  const mark = `{n*${times}${width ? `:${width}` : ""}}`;
  return [...parts.slice(0, at[0]), mark, ...parts.slice(at[0]! + 1)].join("");
}

/** The step strom's list of archives gives the file names of the portal of these pages (imageFileTimes), when it says. */
function stepOf(pages: readonly KnownPage[]): number | undefined {
  const host = URL.canParse(pages[0]?.url ?? "") ? new URL(pages[0]!.url).hostname : undefined;
  return host ? imageFileTimesOf(host) : undefined;
}

/** Whether an address is the page of one file of its own, no book (strom's list of archives: filePages). */
export function filePage(address: string | undefined): boolean {
  const url = publicPage(address);
  if (!url) return false;
  const u = new URL(url);
  return isFilePage(u.hostname, u.pathname);
}

/** Where the book's id stands in an archive's address of an image (imageAt {id}): letters, digits, ._~- and %XX of one part. */
const AT_ID = "((?:[\\p{L}\\p{M}\\p{N}._~-]|%[0-9A-Fa-f]{2}){1,200})";
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/gu, "\\$&");

/**
 * The page of image n after the book's address alone, as strom's list of archives gives the archive's shape of it
 * (imageAt): the book's address that shape with or without its image's part, the page that address with n in it; none
 * else (an archive strom's list gives no such shape, a book's address of another shape, n no image's number).
 */
export function imageAtPage(bookUrl: string | undefined, n: number): string | undefined {
  const page = publicPage(bookUrl);
  if (!page || !Number.isInteger(n) || n < 1 || n > 999_999) return undefined;
  const u = new URL(page);
  const at = imageAtOf(u.hostname);
  if (!at) return undefined;
  const cut = Math.max(...["/", "?", "#", "&"].map((c) => at.lastIndexOf(c, at.length - 4)));
  const head = at.slice(0, Math.max(cut, 0));
  const tail = at.slice(Math.max(cut, 0), -3);
  const parts = head.split("{id}");
  if (cut < 0 || parts.length !== 2 || tail.includes("{")) return undefined;
  const shape = new RegExp(`^${escape(parts[0]!)}${AT_ID}${escape(parts[1]!)}(?:${escape(tail)}\\d{1,6})?$`, "u");
  const m = shape.exec(`${u.pathname.replace(/\/+$/u, "")}${u.search}${u.hash}`);
  if (!m) return undefined;
  return `${u.origin}${parts[0]}${m[1]}${parts[1]}${tail}${n}`;
}

/** The page of image n of the book's list of images (strom recordset pages), when it lists it. */
export function pageFromList(list: ImagePages | undefined, n: number): string | undefined {
  const run = list?.runs.find((r) => r.from <= n && n <= r.to);
  if (!run) return undefined;
  return hasMark(run.at) ? pageOf(run.at, n) : run.from === n ? run.at : undefined;
}

/**
 * The page of image n of a book whose images' pages these are (book: its count of images and its list of them, when
 * known): told only when it is certain — its own page, the book's list, one address between known pages, the
 * archive's shape every known page follows.
 */
export function pageOfImage(n: number, pages: readonly KnownPage[], book?: Pick<RecordSet, "images" | "imagePages"> & { url?: string }): PageOf {
  const own = [...new Set(pages.filter((p) => p.n === n).map((p) => p.url))];
  if (own.length === 1) return { url: own[0]!, way: "own" };
  if (own.length > 1) return { why: "differ" };
  const listed = pageFromList(book?.imagePages, n);
  if (listed) return { url: listed, way: "list" };
  const fixed = imageAtPage(book?.url, n);
  const within = book?.images === undefined || book.images < 1 || n <= book.images;
  if (fixed && within && pages.every((p) => sameAddress(imageAtPage(book?.url, p.n) ?? "", p.url))) return { url: fixed, way: "address" };
  if (!pages.length) return { why: "pages" };
  const numbers = [...new Set(pages.map((p) => p.n))];
  // two images of one number on two pages, or two numbers on one page: no one address
  if (numbers.length !== pages.length || new Set(pages.map((p) => p.url)).size !== pages.length) return { why: "differ" };
  const mark = pages.length > 1 ? markOf([...pages]) : undefined;
  if (pages.length > 1 && !mark) return { why: "differ" };
  const low = numbers[0]!;
  const high = numbers.at(-1)!;
  if (mark && n > low && n < high) {
    const url = pageOf(mark, n);
    return url ? { url, way: "between" } : { why: "differ" };
  }
  // beyond the known pages: only the archive's own shape, every known page of the book exactly it
  const times = stepOf(pages);
  const shape = times ? shapeOf(pages[0]!, times) : undefined;
  if (!shape || !hasMark(shape) || !pages.every((p) => pageOf(shape, p.n) === p.url)) return { why: "outside" };
  if (n < 1 || (book?.images !== undefined && book.images > 0 && n > book.images)) return { why: "outside" };
  const url = pageOf(shape, n);
  return url ? { url, way: "shape" } : { why: "outside" };
}

/** A source of its book's address: its image's page, when strom can tell it, else why not. */
export interface BookLink {
  source: string;
  title: string;
  /** The source's own address, the book's; none: a source of no address of its own (its page the book's or none). */
  from?: string;
  image?: number;
  page: PageOf;
}

/**
 * What a source of no address of its own links in the archive (its WWW, as its images' pages give it), when that is
 * its book at an archive: its book's address, or nothing (an image of no address) — undefined: it links no book (no
 * book at an archive, one file's page, an image's page of its own).
 */
function bookWithout(tree: Tree, s: Source, book: RecordSet | undefined): { now?: string } | undefined {
  const at = publicPage(book?.url);
  if (!at || filePage(at)) return undefined;
  const now = sourcePage(s, (id) => tree.get<Media>(id), at);
  // its image's file (a download, no page): as an image of no page of its own — the page in the viewer goes before it
  if (now && downloadAddress(now)) return {};
  if (now && !sameAddress(now, at)) return undefined;
  return now ? { now } : {};
}

/** A source's link to its book with its image's page (undefined: it links no book). */
function linkOf(tree: Tree, s: Source, known: readonly KnownPage[]): BookLink | undefined {
  const book = s.recordset ? tree.get<RecordSet>(s.recordset) : undefined;
  const own = publicPage(s.url);
  const without = own ? undefined : bookWithout(tree, s, book);
  if (own ? !linksBook(s, book, known) : !without) return undefined;
  const now = own ?? without?.now;
  const image = imageOfSource(tree, s, known);
  const page: PageOf = !image ? { why: "number" } : image.url && !(now && sameAddress(image.url, now)) ? { url: image.url, way: "own" } : pageOfImage(image.n, known, book);
  // the page of its image is its own address already (an archive's book address that is its first image's page)
  if ("url" in page && now && sameAddress(page.url, now)) return undefined;
  return { source: s.id, title: s.title, ...(own ? { from: s.url } : {}), ...(image ? { image: image.n } : {}), page };
}

/** The sources linking their book instead of the image the entry is on (retracted and merged ones left out). */
export function bookLinks(tree: Tree, o: { skip?: (s: Source) => boolean } = {}): BookLink[] {
  const pages = knownPages(tree);
  const out: BookLink[] = [];
  for (const s of tree.list<Source>("source")) {
    if (s.retracted || s.mergedInto || o.skip?.(s)) continue;
    const link = linkOf(tree, s, (s.recordset ? pages.get(s.recordset) : undefined) ?? []);
    if (link) out.push(link);
  }
  return out.sort((a, b) => a.source.localeCompare(b.source, undefined, { numeric: true }));
}

/**
 * What a source written now links (strom source add|edit): its book's address, with the page of the image its entry is
 * on when strom can tell it — for a note to the agent; never refused.
 */
export function bookLinkOf(tree: Tree, s: Source): BookLink | undefined {
  return linkOf(tree, s, s.recordset ? (knownPages(tree).get(s.recordset) ?? []) : []);
}

/**
 * The page in the archive of the image a source of no address of its own is on, for its --url when it is written
 * (strom source add|edit, 1221): told only when strom knows it for certain and the source links its book now.
 */
export function imagePageFor(tree: Tree, s: Source): { url: string; image: number } | undefined {
  if (publicPage(s.url)) return undefined;
  const l = bookLinkOf(tree, s);
  return l && "url" in l.page && l.image !== undefined ? { url: l.page.url, image: l.image } : undefined;
}

/**
 * What the export and the bridge link of a scan (1221): an image registered with its book's address, or with none,
 * gets the page of its image when strom knows it for certain (the book's list, the archive's address of an image, …);
 * a source the page of its first image with one — never its book's address before its own — and where that is still
 * its book's or none, the page of the image its entry is on when strom knows it. One per export (the known pages once).
 */
export function scanPages(tree: Tree): {
  image: (m: Media | undefined) => string | undefined;
  source: (s: Source) => string | undefined;
  excerpt: (url: string | undefined, media: string, s: Source) => string | undefined;
} {
  let known: Map<string, KnownPage[]> | undefined;
  const pagesOf = (book: string) => (known ??= knownPages(tree)).get(book) ?? [];
  const books = new Map<string, RecordSet | undefined>();
  const bookOf = (id: string | undefined): RecordSet | undefined => {
    if (!id) return undefined;
    if (!books.has(id)) {
      const b = tree.get<RecordSet>(id);
      books.set(id, b?.type === "recordset" ? b : undefined);
    }
    return books.get(id);
  };
  // each image's page worked out once: the excerpts, the sources and their files all ask it (the tree for the app)
  const pages = new Map<Media, string | undefined>();
  const image = (m: Media | undefined): string | undefined => {
    if (!m) return undefined;
    if (!pages.has(m)) pages.set(m, pageNow(m));
    return pages.get(m);
  };
  const pageNow = (m: Media): string | undefined => {
    const url = publicPage(m.url);
    const b = bookOf(m.recordset);
    const at = publicPage(b?.url);
    if (url && !(at && sameAddress(url, at)) && !downloadAddress(url)) return m.url;
    if (!b || !at || filePage(at) || m.image === undefined || !Number.isInteger(m.image) || m.image < 1) return m.url;
    const p = pageOfImage(m.image, pagesOf(b.id), b);
    return "url" in p ? p.url : m.url;
  };
  const media = (id: string): Media | undefined => {
    const m = tree.get<Media>(id);
    if (!m || m.type !== "media") return m;
    const url = image(m);
    return url === m.url ? m : { ...m, url };
  };
  const source = (s: Source): string | undefined => {
    const at = publicPage(bookOf(s.recordset)?.url);
    const page = sourcePage(s, media, at);
    if (page && !(at && sameAddress(page, at)) && !downloadAddress(page)) return page;
    const l = s.recordset ? linkOf(tree, s, pagesOf(s.recordset)) : undefined;
    return l && "url" in l.page ? l.page.url : page;
  };
  const excerpt = (url: string | undefined, id: string, s: Source) => excerptPage(image(tree.get<Media>(id)) ?? url, s, publicPage(bookOf(s.recordset)?.url));
  return { image, source, excerpt };
}

/**
 * Where a person saves image n of those a task's browser did not save (Task.postponed): its page as kept with them, else
 * as the book's known pages tell it, else the book's own address; none known: undefined.
 */
export function pageToSave(tree: Tree, p: Pick<NonNullable<Task["postponed"]>, "recordset" | "images" | "at">, n: number): string | undefined {
  const kept = keptPage(p.at, parseImageList(p.images) ?? [], n);
  if (kept && /^https?:/iu.test(kept)) return kept;
  const b = tree.get<RecordSet>(p.recordset);
  if (!b) return undefined;
  const page = pageOfImage(n, knownPages(tree).get(b.id) ?? [], b);
  return "url" in page ? page.url : b.url;
}
