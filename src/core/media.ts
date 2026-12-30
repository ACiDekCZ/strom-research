// Files that come into a research: stored unchanged, found again by their
// SHA-256. Small material from the family goes into the tree (and git) —
// it cannot be downloaded again; large files go to the shared media store.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { Settings } from "./config.ts";
import { UsageError } from "./errors.ts";
import { retryingHeld } from "./json.ts";
import type { Input, Media, Region, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { foldText, safeFolderName } from "./text.ts";
import { runsArg } from "../cli/format.ts";
import { pictureKind } from "../image/index.ts";
import { entriesOf } from "./scannames.ts";
import { ofFolder } from "./remembered.ts";
import { copyInto } from "./inside.ts";

export const MAX_IN_TREE = 20 * 1024 * 1024;

export function fileSha256(file: string): string {
  const h = crypto.createHash("sha256");
  // opened again for a while on Windows when another program (an antivirus) holds it for a moment
  const fd = retryingHeld(file, process.platform, () => fs.openSync(file, "r"));
  try {
    const buf = Buffer.allocUnsafe(1 << 20);
    let n: number;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) h.update(buf.subarray(0, n));
  } finally {
    fs.closeSync(fd);
  }
  return h.digest("hex");
}

/** Shared store path for a hash: media/ab/cd/abcd….ext */
export function sharedMediaPath(sharedDir: string, sha: string, ext: string): string {
  return path.join(sharedDir, "media", sha.slice(0, 2), sha.slice(2, 4), `${sha}${ext.toLowerCase()}`);
}

/** Copy into the shared store (no-op when the same content is already there): under its own extension, or the one given. */
export function storeShared(sharedDir: string, file: string, sha: string, ext: string = path.extname(file)): string {
  const dest = sharedMediaPath(sharedDir, sha, ext);
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    // a clone where Node can make one (Linux on Btrfs or XFS: no space taken until one of them changes), else a copy —
    // on macOS Node copies (it cannot clone), so an archive of scans takes its size again
    copyInto(file, dest, fs.constants.COPYFILE_FICLONE);
  }
  return dest;
}

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".heic": "image/heic",
  ".bmp": "image/bmp",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".rtf": "application/rtf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".odt": "application/vnd.oasis.opendocument.text",
  ".ged": "text/x-gedcom",
  ".json": "application/json",
  ".html": "text/html",
  ".csv": "text/csv",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
};

/** The files strom takes as images of a book (strom media add, the inbox of images saved by hand). */
export const IMAGE_FILE_EXT: ReadonlySet<string> = new Set([".jpg", ".jpeg", ".png", ".tif", ".tiff", ".gif", ".webp", ".heic", ".jp2", ".bmp"]);

/**
 * The endings a file keeps when it goes with a task handed over (core/taskpack.ts), and the only ones a package of
 * somebody else may bring: images, documents, recordings, data. A page of the web or a program goes without its ending,
 * so nothing that came from outside opens as one.
 */
export const HANDED_EXT: ReadonlySet<string> = new Set([...IMAGE_FILE_EXT, ...Object.keys(MIME).filter((e) => e !== ".html")]);

export function mimeOf(file: string): string {
  return MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
}

/** The images an entry is read and marked on: a JPEG or PNG as it is, the others from the JPEG made of them (readable.ts). */
export const SCAN_MIME = /^image\/(jpeg|png|webp|tiff|gif|bmp)$/u;

/** The type of bytes strom does not tell ("application/octet-stream"). */
const OCTET = "application/octet-stream";

/** A type that says what a file is: neither empty nor OCTET. */
const told = (mime: string | undefined): boolean => {
  const t = (mime ?? "").trim().toLowerCase();
  return !!t && t !== OCTET;
};

/** The types strom tells by a file's first bytes (image/index.ts pictureKind), with the extension each is kept under. */
const TYPE_OF_FORMAT: Record<string, { mime: string; ext: string }> = {
  jpeg: { mime: "image/jpeg", ext: ".jpg" },
  png: { mime: "image/png", ext: ".png" },
  tiff: { mime: "image/tiff", ext: ".tif" },
  gif: { mime: "image/gif", ext: ".gif" },
  webp: { mime: "image/webp", ext: ".webp" },
  heic: { mime: "image/heic", ext: ".heic" },
  bmp: { mime: "image/bmp", ext: ".bmp" },
  pdf: { mime: "application/pdf", ext: ".pdf" },
};
const EXT_OF_TYPE: Record<string, string> = Object.fromEntries(Object.values(TYPE_OF_FORMAT).map((x) => [x.mime, x.ext]));

/**
 * The type a file that came from somebody else is known by: what its record says only when its bytes or its ending say
 * so too — a type decides how the file is shown, a page of the web never is one of them.
 */
export function mimeOfForeign(head: Uint8Array, ext: string, said: string): string {
  const content = TYPE_OF_FORMAT[pictureKind(head)]?.mime;
  const named = MIME[ext];
  return said === content || (said === named && HANDED_EXT.has(ext)) ? said : (content ?? (HANDED_EXT.has(ext) ? named : undefined) ?? OCTET);
}

/** The type of a file by its first bytes (JPEG, PNG, TIFF, GIF, WebP, BMP, HEIC, PDF); undefined when not told or not read. */
export function mimeOfContent(file: string): string | undefined {
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const head = Buffer.alloc(32);
    const n = fs.readSync(fd, head, 0, head.length, 0);
    return TYPE_OF_FORMAT[pictureKind(head.subarray(0, n))]?.mime;
  } catch {
    return undefined;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/**
 * The type a file is registered under (1124): by its name; a name that says none (a file of the inbox set aside,
 * "33.jpg.other-than-M0003") by its content, else by the name it was saved under (`from`, "33.jpg"); else OCTET.
 */
export function mimeOfFile(file: string, from?: string): string {
  const named = mimeOf(file);
  if (told(named)) return named;
  const content = mimeOfContent(file);
  if (content) return content;
  const was = from ? mimeOf(from) : OCTET;
  return told(was) ? was : OCTET;
}

/** The extension the shared store keeps a file under: its own when its name says its type, else its type's (mimeOfFile). */
export function storeExtOf(file: string, mime: string): string {
  return told(mimeOf(file)) ? path.extname(file) : (EXT_OF_TYPE[mime] ?? path.extname(file));
}

/** The type of a copy's bytes as read from its file, by its hash (only a type told: a file not here yet is read again). */
const contentTypes = ofFolder(new Map<string, string>());

/**
 * The type of a registered copy (1124): as its record says; a record that says none (OCTET — a file set aside,
 * registered under its name of then, "33.jpg.other-than-M0003", before strom read its type) by its file's content when
 * the shared store is given, else by the name it was saved under (`from`, "33.jpg"). Derived each time it is asked:
 * nothing written, the records as they are.
 */
export function mediaMime(m: Pick<Media, "mime" | "from" | "file" | "sha">, shared?: string): string {
  if (told(m.mime)) return m.mime;
  if (shared && m.file) {
    const key = m.sha || path.join(shared, m.file);
    let got = contentTypes.get(key);
    if (!got) {
      got = mimeOfContent(path.join(shared, m.file));
      if (got) contentTypes.set(key, got);
    }
    if (got) return got;
  }
  const was = m.from ? mimeOf(m.from) : OCTET;
  return told(was) ? was : (m.mime ?? OCTET);
}

/**
 * Every file under the given paths (folders recursively), hidden files skipped. What is inside a folder but cannot be
 * read (a broken link or alias, a folder the system keeps to itself) is left out; the paths given must be there.
 */
export function collectFiles(paths: string[]): string[] {
  const out: string[] = [];
  const walk = (p: string, given: boolean) => {
    const base = path.basename(p);
    if (!given && (base.startsWith(".") || base === "Thumbs.db" || base === "desktop.ini")) return;
    let st: fs.Stats;
    let names: string[] = [];
    try {
      st = fs.statSync(p);
      if (st.isDirectory()) names = fs.readdirSync(p).sort();
    } catch (err) {
      if (given) throw err;
      return;
    }
    if (st.isDirectory()) for (const e of names) walk(path.join(p, e), false);
    else if (st.isFile()) out.push(p);
  };
  for (const p of paths) walk(p, true);
  return out;
}

/**
 * What a file manager adds to the name of a copy of a file (B0408: "33 2.jpg" was taken for image 2), at the end of the
 * name: macOS Finder's " 2", " copy", " copy 2" (" kopie", " Kopie", " kopia" in its languages), Windows Explorer's
 * " - Copy", " - Copy (2)", " – kopie" and a browser's " (1)". A word of a copy at the end; a number in parentheses
 * only when a number is left before it; a bare " 2" … " 9" (Finder's first copies) only after a name that is a number
 * alone, or a number and a zoomed-in part's letter ("33a 2.jpg").
 */
const COPY_WORD = /(?:\s*[-–—]\s*|\s+)(?:copy|kopie|kopia|kopija|copia|copie|копия|копія)(?:\s+\p{Nd}+|\s*\(\p{Nd}+\))?$/iu;
const COPY_PAREN = /\s*\(\p{Nd}+\)$/u;
const COPY_BARE = /^(\p{Nd}+\p{L}?)\s+[2-9]$/u;

/** A file's name without its extension and without what a file manager adds to a copy (COPY_WORD): NFC. */
export function copyless(file: string): string {
  let stem = path.basename(file, path.extname(file)).normalize("NFC").trim();
  const word = stem.replace(COPY_WORD, "");
  if (word !== stem && /\p{Nd}/u.test(word)) return word.trim();
  const paren = stem.replace(COPY_PAREN, "");
  if (paren !== stem && /\p{Nd}/u.test(paren)) stem = paren.trim();
  const bare = COPY_BARE.exec(stem);
  return bare ? bare[1]! : stem;
}

const digitGroups = (file: string): string[] => copyless(file).match(/\d+/g) ?? [];

/**
 * Whether a file is named by a number alone (a copy's suffix aside; a zoomed-in part's letter: "33.jpg", "33 2.jpg",
 * "9a.jpg"): a person named it by the image it is — never overruled by an order (B0408). A portal's own name
 * ("kniha-00090.jpg") or a screenshot's date and time is no such name.
 */
export function namedByNumber(file: string): boolean {
  return /^\p{Nd}+\p{L}?$/u.test(copyless(file));
}

/**
 * The image number in one file name: the last zero-padded group of digits
 * ("s0057.jpg" → 57, "…_00141_sign-4411.jpg" → 141), else the last group.
 */
export function numberInName(file: string): number | undefined {
  const groups = digitGroups(file);
  const g = groups.filter((d) => d.length > 1 && d.startsWith("0")).at(-1) ?? groups.at(-1);
  return g === undefined ? undefined : Number(g);
}

/** The folder of the shared inbox where the user saves images of a record set by hand: "B0003 <its title>". */
export function inboxFolderFor(b: { id: string; title: string }): string {
  const name = [...safeFolderName(`${b.id} ${b.title}`)];
  return name.length <= 80 ? name.join("") : name.slice(0, 80).join("").replace(/[. ]+$/, "");
}

/** A number or a range of numbers: 35, 35-38, 35–38, 35..38. */
const RANGE = /^(\d+)(?:\s*(?:[-–]|\.\.\.?)\s*(\d+))?$/u;

/** The most images one range of an option names (a range of more is a mistake, never a request). */
export const IMAGE_RANGE_MAX = 200;

/**
 * An option's image numbers as typed — a number, a range (35-38, 35–38, 35..38, spaces around the dash) or a list of
 * them (35,37-38, as strom says them back: "35, 37–38"): a range from the higher number or of more than
 * IMAGE_RANGE_MAX images is said, never guessed. `reading`: IMAGE_RANGE_MAX holds for the whole list (strom read: one
 * reading), said with the list split in two.
 */
export function imageRange(v: string, opt = "--image", o: { reading?: boolean } = {}): number[] {
  const out = new Set<number>();
  const parts = String(v).split(",").map((x) => x.trim());
  // an empty piece (a trailing comma, "5,,7") is no number: left out; nothing at all is said
  if (!parts.some(Boolean)) throw new UsageError(`invalid ${opt} "${v}"`, { hint: `an image number, a range or a list: ${opt} 35, ${opt} 35-38, ${opt} 35-38,41` });
  const tooMany = (n: number, first: string, rest: string) =>
    new UsageError(`${opt} ${String(v).trim()}: ${n} images — at most ${IMAGE_RANGE_MAX} in one reading`, { hint: `${opt} ${first}, then ${opt} ${rest} — recording what the first gave before the next` });
  for (const p of parts.filter(Boolean)) {
    const m = RANGE.exec(p);
    if (!m) throw new UsageError(`invalid ${opt} "${v}"`, { hint: `an image number, a range or a list: ${opt} 35, ${opt} 35-38, ${opt} 35-38,41` });
    const a = Number(m[1]);
    const z = Number(m[2] ?? m[1]);
    if (z < a) throw new UsageError(`${opt} ${p}: a range from the lower number`, { hint: `${opt} ${z}-${a}` });
    if (z - a + 1 > IMAGE_RANGE_MAX) {
      if (o.reading) throw tooMany(z - a + 1, `${a}-${a + IMAGE_RANGE_MAX - 1}`, z === a + IMAGE_RANGE_MAX ? `${z}` : `${a + IMAGE_RANGE_MAX}-${z}`);
      throw new UsageError(`${opt} ${p}: ${z - a + 1} images — at most ${IMAGE_RANGE_MAX} in a range`, { hint: "a narrower range" });
    }
    for (let n = a; n <= z; n++) out.add(n);
  }
  const nums = [...out].sort((x, y) => x - y);
  if (o.reading && nums.length > IMAGE_RANGE_MAX) throw tooMany(nums.length, runsArg(nums.slice(0, IMAGE_RANGE_MAX)), runsArg(nums.slice(IMAGE_RANGE_MAX)));
  return nums;
}

/** A list of image numbers as people write it: "9", "9-12", "9–12, 15" → [9, 10, 11, 12, 15]; undefined if it is not one. */
export function parseImageList(s: string, max = 2000): number[] | undefined {
  const parts = s.split(",").map((p) => p.trim());
  const out = new Set<number>();
  for (const p of parts) {
    const m = RANGE.exec(p);
    if (!m) return undefined;
    const a = Number(m[1]);
    const z = Number(m[2] ?? m[1]);
    if (a < 1 || z < a || z - a >= max) return undefined;
    for (let n = a; n <= z && out.size <= max; n++) out.add(n);
  }
  return out.size && out.size <= max ? [...out].sort((x, y) => x - y) : undefined;
}

/**
 * The image numbers of a list as they were given (ranges put out, nothing sorted, a number given twice kept twice): what
 * a list of --at, one each, goes with in its order (1130: --image 62-66,1-5 with ten pages). Undefined as parseImageList.
 */
export function imagesAsGiven(s: string, max = 2000): number[] | undefined {
  const out: number[] = [];
  for (const p of s.split(",").map((x) => x.trim())) {
    const m = RANGE.exec(p);
    if (!m) return undefined;
    const a = Number(m[1]);
    const z = Number(m[2] ?? m[1]);
    if (a < 1 || z < a || z - a >= max) return undefined;
    for (let n = a; n <= z && out.length <= max; n++) out.push(n);
  }
  return out.length && out.length <= max ? out : undefined;
}

/**
 * Image numbers of the files of one download: the group of digits that changes
 * from file to file (an archive's file names also carry a call number or a
 * fonds code that stays the same).
 */
export function imageNumbers(files: string[]): (number | undefined)[] {
  // a name that is a range of the entries on it ("001-004.jpg", spec 141): never one image's number
  if (files.some((f) => entriesOf(f))) {
    const own = files.filter((f) => !entriesOf(f));
    const read = imageNumbers(own);
    return files.map((f) => (entriesOf(f) ? undefined : read[own.indexOf(f)]));
  }
  const groups = files.map(digitGroups);
  const n = groups[0]?.length ?? 0;
  if (files.length > 1 && n > 0 && groups.every((g) => g.length === n)) {
    const varying = [...Array(n).keys()].filter((i) => new Set(groups.map((g) => Number(g[i]))).size > 1);
    const i = varying.at(-1);
    if (i !== undefined) return groups.map((g) => Number(g[i]));
  }
  return files.map(numberInName);
}

/** The shared inbox by folder ("" = files lying in the inbox itself): one download, one record set. */
/** A file of the inbox strom set aside, not taken (commands/media.ts takeFiles): a question, never a download. */
export const SET_ASIDE = /\.(?:same-as|other-than)-M\p{N}+$/u;

export function inboxFolders(inbox: string): { folder: string; files: string[] }[] {
  if (!fs.existsSync(inbox)) return [];
  const by = new Map<string, string[]>();
  for (const f of collectFiles([inbox])) {
    if (SET_ASIDE.test(f.normalize("NFC"))) continue;
    const rel = path.relative(inbox, f).split(path.sep);
    const folder = rel.length > 1 ? rel[0]! : "";
    by.set(folder, [...(by.get(folder) ?? []), f]);
  }
  return [...by].map(([folder, files]) => ({ folder, files }));
}

/**
 * The names a screen saved as a picture comes under, as the systems give them in their languages (folded: foldText) —
 * "Snímek obrazovky 2026-…", "Screenshot …", "Bildschirmfoto …", "Zrzut ekranu …".
 */
const SCREENSHOT_NAME = /screen ?shot|snimek obrazovky|snimka obrazovky|bildschirmfoto|zrzut ekranu|capture d.ecran|schermata|captura de pantalla|captura de tela|skarmavbild|schermafbeelding|kepernyokep|снимок экрана|знімок екрана/u;

/** A copy saved by hand as a screenshot, as its original file name says (never one a connector fetched). */
export function screenshotNamed(m: Media): boolean {
  return !m.fetched && !!m.from && SCREENSHOT_NAME.test(foldText(m.from));
}

/**
 * strom's own name of a file the agent's browser saved for a waiting task (strom media save:
 * strom-3f2a9c1b-T0007-0040.jpg, given before the research's mark strom-T0007-0040.jpg, a second save of it "… (1).jpg"),
 * kept as the copy's original name (takeWaiting) — a connector's file is named so too (strom-<connector>-<book>-0009).
 */
const STROM_SAVE_NAME = /^strom-[\p{L}\p{M}\p{N}._-]*-\p{N}{4,}(?:-part)?(?: \(\p{N}+\))?\.[\p{L}\p{N}]{2,5}$/u;

/**
 * A copy saved properly, as its record says: fetched by a connector, or saved by the agent's browser for a waiting task
 * (its original name strom's own, STROM_SAVE_NAME). Never taken for a screenshot, whatever its type or proportions.
 */
export function savedProperly(m: Media): boolean {
  return !!m.fetched || (!!m.from && STROM_SAVE_NAME.test(m.from.normalize("NFC")));
}

/** Its type, lower case: as the record keeps it, a type not told by the name it was saved under (mediaMime). */
function mimeOfCopy(m: Media): string {
  return mediaMime(m).trim().toLowerCase();
}

/** Its long side over its short one (the turn of a file left aside); undefined without its size. */
function sideRatio(m: Media): number | undefined {
  return m.width && m.height ? Math.max(m.width, m.height) / Math.min(m.width, m.height) : undefined;
}

/** Two copies whose sides keep proportions further apart than this show two frames, not one picture. */
const FRAME_APART = 1.15;

/** Their proportions further apart than FRAME_APART; unknown without the size of either. */
function ratioApart(a: Media, b: Media): boolean {
  const ra = sideRatio(a);
  const rb = sideRatio(b);
  return !!ra && !!rb && Math.max(ra, rb) / Math.min(ra, rb) > FRAME_APART;
}

/**
 * `a` is taken for a screenshot beside `b` (proportions aside), as their records say: never a copy saved properly
 * (savedProperly); a screenshot by its name (screenshotNamed) beside a copy that is none; or, its name saying nothing
 * (a screen saved by hand under the image's number: "33.png"), a PNG beside a JPEG — a screen is saved as PNG, a scan
 * comes as JPEG. Two PNGs, two JPEGs, a type not known: not told.
 */
function screenBeside(a: Media, b: Media): boolean {
  if (savedProperly(a) || screenshotNamed(b)) return false;
  if (screenshotNamed(a)) return true;
  return mimeOfCopy(a) === "image/png" && mimeOfCopy(b) === "image/jpeg";
}

/**
 * Two copies of one image that show other frames (1124): one of them taken for a screenshot beside the other
 * (screenBeside: by its name, or a PNG beside a JPEG, never a copy saved properly), and their proportions far apart
 * (FRAME_APART) — the screen around the scan, or a cut of it, against the scan itself. A place on the one (a clip's
 * region) is not that place on the other. Anything in doubt (no size, no type, both screenshots or neither, the
 * proportions alike): not apart.
 */
export function framedApart(a: Media, b: Media): boolean {
  return (screenBeside(a, b) || screenBeside(b, a)) && ratioApart(a, b);
}

/** A copy that is a screenshot of another frame than a copy of the same image beside it (framedApart). */
export function screenOfOther(m: Media, copies: readonly Media[]): boolean {
  return copies.some((x) => x.id !== m.id && screenBeside(m, x) && ratioApart(m, x));
}

/**
 * Copies of one whole image, the image first: the sharpest — but a screenshot of another frame than a copy beside it
 * (screenOfOther) goes after every such copy, whatever its pixels (1124: a screen of 3552×1040 around a scan saved
 * properly at 2000×1620 is no sharper scan). Copies of one kind (two saved, two screenshots), as ever by their pixels.
 * Derived each time from what the records say: nothing written, a research written before reads so too.
 */
export function rankCopies(copies: readonly Media[]): Media[] {
  const pixels = (m: Media) => (m.width ?? 0) * (m.height ?? 0);
  const back = new Set(copies.filter((m) => screenOfOther(m, copies)).map((m) => m.id));
  return [...copies].sort((a, b) => Number(back.has(a.id)) - Number(back.has(b.id)) || pixels(b) - pixels(a));
}

/**
 * Image n of a record set: the whole image, before any part of it fetched sharper —
 * of several copies of the whole image (a reduced download, then the full one), the sharpest (rankCopies).
 */
export function findImage(all: Media[], recordset: string, image: number): Media | undefined {
  const of = all.filter((m) => !m.retracted && m.recordset === recordset && m.image === image);
  return rankCopies(of.filter((m) => !m.part))[0] ?? of[0];
}

/**
 * Image n as a reference names it ("B0001:57"): the whole image. When only parts of it are
 * registered (its two halves), "B0001:57" says nothing of which: the parts are named, none is picked.
 */
export function imageOfRef(all: Media[], recordset: string, image: number): Media | undefined {
  const m = findImage(all, recordset, image);
  if (!m?.part) return m;
  const parts = all.filter((x) => x.recordset === recordset && x.image === image && x.part);
  if (parts.length < 2) return m;
  throw new UsageError(`image ${image} of ${recordset} is registered only in parts: ${parts.map((p) => `${p.id} (part ${regionText(p.part!)})`).join(", ")}`, {
    // to look at it: the parts whole, or a half or a crop of the whole image (shown from the part that covers it)
    hint: `name the part the record is on: ${parts.map((p) => p.id).join(" or ")} — to look at them: strom media view ${parts.map((p) => p.id).join(" ")}; ${partsLook(parts.map((p) => p.part!), `strom media view ${recordset}:${image}`)}`,
  });
}

/** Near enough to a half's edge (a half saved with a strip past the gutter). */
const HALF_SLACK = 0.1;

/**
 * How to look at a half or a crop of a whole image registered only in parts, as its parts are cut: left and right
 * halves — --half left|right; top and bottom — --half top|bottom; anything else — a crop.
 */
function partsLook(parts: Region[], view: string): string {
  const near = (a: number, b: number) => Math.abs(a - b) <= HALF_SLACK;
  const halfAcross = (r: Region) => near(r.y, 0) && near(r.h, 1) && near(r.w, 0.5) && (near(r.x, 0) || near(r.x + r.w, 1));
  const halfDown = (r: Region) => near(r.x, 0) && near(r.w, 1) && near(r.h, 0.5) && (near(r.y, 0) || near(r.y + r.h, 1));
  if (parts.every(halfAcross)) return `a half of the whole image: ${view} --half left|right`;
  if (parts.every(halfDown)) return `a half of the whole image: ${view} --half top|bottom`;
  return `a crop of the whole image: ${view} --crop x,y,w,h (fractions of it; --grid to find it)`;
}

/** Image n of a record set registered only in parts (no whole image of it): those parts; else none. */
export function onlyParts(all: Media[], recordset: string, image: number): Media[] {
  const of = all.filter((m) => !m.retracted && m.recordset === recordset && m.image === image);
  return of.length && of.every((m) => m.part) ? of : [];
}

/** How big the whole image is, as a part of it says (its pixels over the share of the image it shows). */
export function wholeSizeOf(part: Media): { width: number; height: number } | undefined {
  if (!part.part || !part.width || !part.height) return undefined;
  return { width: Math.round(part.width / part.part.w), height: Math.round(part.height / part.part.h) };
}

/** A part covers a region when it shows this share of it at least (a half with its strip past the gutter). */
const COVERS = 0.9;

/**
 * Of the parts an image is registered in (no whole image of it), the one that shows a region of the whole image
 * (fractions of it) — of those that show nearly all of it (COVERS), the one that shows the most, then the sharpest —
 * and where the region is in that part (cut to it). None covers it: undefined (nothing is fetched for it).
 */
export function coveringPart(parts: Media[], r: Region): { part: Media; crop: Region } | undefined {
  let best: { part: Media; crop: Region; share: number; detail: number } | undefined;
  for (const m of parts) {
    const p = m.part;
    if (!p || m.retracted || !(r.w > 0 && r.h > 0)) continue;
    const x0 = Math.max(r.x, p.x);
    const y0 = Math.max(r.y, p.y);
    const x1 = Math.min(r.x + r.w, p.x + p.w);
    const y1 = Math.min(r.y + r.h, p.y + p.h);
    if (x1 <= x0 || y1 <= y0) continue;
    // to a thousandth: a region exactly the part's is all of it
    const share = Math.min(1, Math.round((((x1 - x0) * (y1 - y0)) / (r.w * r.h)) * 1000) / 1000);
    if (share < COVERS) continue;
    const detail = (m.width ?? 0) / p.w;
    if (best && (share < best.share || (share === best.share && detail <= best.detail))) continue;
    const crop = { x: (x0 - p.x) / p.w, y: (y0 - p.y) / p.h, w: (x1 - x0) / p.w, h: (y1 - y0) / p.h };
    best = { part: m, share, detail, crop };
  }
  return best && { part: best.part, crop: best.crop };
}

/** The other copies of the same whole image, the image first (rankCopies: sharpest first, a screenshot of another frame after). */
export function otherCopies(all: Media[], m: Media): Media[] {
  if (m.part || m.recordset === undefined || m.image === undefined) return [];
  const others = all.filter((x) => x.id !== m.id && !x.retracted && !x.part && x.recordset === m.recordset && x.image === m.image);
  return rankCopies(m.retracted ? others : [m, ...others]).filter((x) => x.id !== m.id);
}

/** The same part of an image (to a thousandth of it). */
export function sameRegion(a: Region, b: Region): boolean {
  return Math.abs(a.x - b.x) < 0.001 && Math.abs(a.y - b.y) < 0.001 && Math.abs(a.w - b.w) < 0.001 && Math.abs(a.h - b.h) < 0.001;
}

/** No region, or one that covers the whole image. */
export function isWhole(r: Region | undefined): boolean {
  return !r || (r.x <= 0.001 && r.y <= 0.001 && r.x + r.w >= 0.999 && r.y + r.h >= 0.999);
}

/** At most this many clips on a source: an entry, and its continuation over a page break (or two). */
export const MAX_CLIPS = 3;

/** "M0012@0.05,0.4,0.45,0.18" — a clip as --clip takes it; "M0012" when it is the whole image. */
export function clipText(c: { media: string; region: Region }): string {
  return isWhole(c.region) ? c.media : `${c.media}@${regionText(c.region)}`;
}

/** "0.5,0,0.5,0.5" — a region as --crop takes it. */
export function regionText(r: Region): string {
  return [r.x, r.y, r.w, r.h].map((n) => String(Math.round(n * 1000) / 1000)).join(",");
}

/**
 * A copy of a place of an image is sharper from this much more detail on (pixels of the scan per pixel of the copy, as
 * px across the whole image): below it a part, a view or a request for one gives nothing a reader sees.
 */
export const SHARPER = 1.2;

/** A region inside another, to a little of the image (a part cut to the pixel). */
const INSIDE = 0.002;

function inside(r: Region, p: Region): boolean {
  return r.x >= p.x - INSIDE && r.y >= p.y - INSIDE && r.x + r.w <= p.x + p.w + INSIDE && r.y + r.h <= p.y + p.h + INSIDE;
}

/** Where a region of the whole image (fractions of it) is in a part that holds it (fractions of the part). */
function cropIn(p: Region, r: Region): Region {
  const f = (n: number) => Math.min(1, Math.max(0, n));
  const x = f((r.x - p.x) / p.w);
  const y = f((r.y - p.y) / p.h);
  return { x, y, w: Math.min(1 - x, r.w / p.w), h: Math.min(1 - y, r.h / p.h) };
}

/** The images of a list by their ID, and by the scan they show (recordset and image), in the list's order. */
interface MediaIndex {
  length: number;
  byId: Map<string, Media>;
  byImage: Map<string, Media[]>;
}
const indexes = new WeakMap<Media[], MediaIndex>();
const imageKey = (m: Media) => JSON.stringify([m.recordset ?? null, m.image ?? null]);

/** The index of a list of images, made once for it (a list that grew since: made again). */
function mediaIndex(all: Media[]): MediaIndex {
  const had = indexes.get(all);
  if (had && had.length === all.length) return had;
  const made: MediaIndex = { length: all.length, byId: new Map(), byImage: new Map() };
  for (const m of all) {
    if (!made.byId.has(m.id)) made.byId.set(m.id, m);
    const k = imageKey(m);
    (made.byImage.get(k) ?? made.byImage.set(k, []).get(k)!).push(m);
  }
  indexes.set(all, made);
  return made;
}

/**
 * An image of a list by its ID: the first of that ID, as `all.find` finds it — a research of tens of thousands of images
 * asks it for each excerpt of each export (looked up once, not through the whole list each time).
 */
export function mediaById(all: Media[], id: string): Media | undefined {
  return mediaIndex(all).byId.get(id);
}

/** The images of a list that show the same scan as `whole` (its recordset and image), in the list's order. */
function sameImage(all: Media[], whole: Media): Media[] {
  return mediaIndex(all).byImage.get(imageKey(whole)) ?? [];
}

/**
 * A registered part of a whole image that shows a region of it (fractions of the
 * whole) with more detail than the whole image has: the sharpest one, and where
 * the region is in it. Worth it from SHARPER on. Another copy of the
 * whole image with more pixels counts as a part that covers all of it.
 */
export function sharperPart(all: Media[], whole: Media, r: Region): { part: Media; crop: Region; gain: number } | undefined {
  if (!whole.width || whole.part || whole.recordset === undefined || whole.image === undefined) return undefined;
  let best: { part: Media; crop: Region; gain: number } | undefined;
  for (const m of sameImage(all, whole)) {
    const p = m.part ?? (m.id !== whole.id ? { x: 0, y: 0, w: 1, h: 1 } : undefined);
    if (!p || !m.width || m.retracted || m.recordset !== whole.recordset || m.image !== whole.image) continue;
    // another copy of another frame (a screenshot of the screen around the scan, 1124): the place is elsewhere on it
    if (!m.part && framedApart(m, whole)) continue;
    if (!inside(r, p)) continue;
    const gain = m.width / p.w / whole.width;
    if (gain < SHARPER || (best && gain <= best.gain)) continue;
    best = { part: m, gain, crop: cropIn(p, r) };
  }
  return best;
}

/** A sharper part of an image (sharperCover): used for a view of a place, or said beside it. */
export interface SharperCover {
  part: Media;
  /** Its detail over the whole image's. */
  gain: number;
  /** Where the place it shows is in the part (fractions of it). */
  crop: Region;
  /** It shows nearly all of the place, not all: what of the place it shows, and the strips it leaves out (fractions of the whole image). */
  cut?: Region;
  out?: Region[];
}

/** Of a part that shows a place in part: the share of the place it shows, of the part in the place, and where they meet. */
function overlap(r: Region, p: Region): { of: number; ofPart: number; meet: Region } | undefined {
  const x0 = Math.max(r.x, p.x);
  const y0 = Math.max(r.y, p.y);
  const x1 = Math.min(r.x + r.w, p.x + p.w);
  const y1 = Math.min(r.y + r.h, p.y + p.h);
  if (x1 <= x0 || y1 <= y0 || !(r.w > 0 && r.h > 0 && p.w > 0 && p.h > 0)) return undefined;
  const a = (x1 - x0) * (y1 - y0);
  // to a thousandth, as coveringPart counts it
  return { of: Math.min(1, Math.round((a / (r.w * r.h)) * 1000) / 1000), ofPart: Math.min(1, Math.round((a / (p.w * p.h)) * 1000) / 1000), meet: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
}

/** The strips of a region outside another that lies in it (above, below, left, right), thinner than a pixel left out. */
function stripsOutside(r: Region, m: Region): Region[] {
  const out: Region[] = [];
  const thin = 0.0005;
  if (m.y - r.y > thin) out.push({ x: r.x, y: r.y, w: r.w, h: m.y - r.y });
  if (r.y + r.h - (m.y + m.h) > thin) out.push({ x: r.x, y: m.y + m.h, w: r.w, h: r.y + r.h - (m.y + m.h) });
  if (m.x - r.x > thin) out.push({ x: r.x, y: m.y, w: m.x - r.x, h: m.h });
  if (r.x + r.w - (m.x + m.w) > thin) out.push({ x: m.x + m.w, y: m.y, w: r.x + r.w - (m.x + m.w), h: m.h });
  return out;
}

/**
 * A sharper part for a view of a place of a whole image (fractions of it, as the file lies), as an agent reads by it:
 * the sharpest that holds all of the place (sharperPart); else, of the sharper parts that show nearly all of it
 * (COVERS, as coveringPart takes a part of an image registered only in parts — a crop drawn a little past the entry
 * fetched sharper), the one that shows the most, then the sharpest, the place cut to it (`use.cut`, `use.out`). A
 * sharper part that shows less of the place, but much of it or lies mostly in it, is not used: `near` says it — the
 * part, its detail and what of the place it shows. Nothing sharper: {}. `holds`: what of the place must be read (a
 * source's excerpts in it, the place their margin): a sharper part that holds all of them counts as one that shows
 * nearly all of the place — what it leaves out is only the margin.
 */
export function sharperCover(all: Media[], whole: Media, r: Region, holds?: Region[]): { use?: SharperCover; near?: { part: Media; gain: number; shows: Region } } {
  const full = sharperPart(all, whole, r);
  if (full) return { use: full };
  if (!whole.width || whole.part || whole.recordset === undefined || whole.image === undefined) return {};
  let best: { part: Media; gain: number; of: number; meet: Region } | undefined;
  let near: { part: Media; gain: number; of: number; meet: Region } | undefined;
  for (const m of sameImage(all, whole)) {
    const p = m.part;
    if (!p || !m.width || m.retracted || m.recordset !== whole.recordset || m.image !== whole.image) continue;
    const o = overlap(r, p);
    if (!o) continue;
    const gain = m.width / p.w / whole.width;
    if (gain < SHARPER) continue;
    if (o.of >= COVERS || (holds?.length && holds.every((h) => inside(h, p)))) {
      if (!best || o.of > best.of || (o.of === best.of && gain > best.gain)) best = { part: m, gain, of: o.of, meet: o.meet };
    } else if ((o.of >= 0.25 || o.ofPart >= 0.5) && (!near || o.of > near.of || (o.of === near.of && gain > near.gain))) near = { part: m, gain, of: o.of, meet: o.meet };
  }
  if (best) {
    const p = best.part.part!;
    const crop = { x: (best.meet.x - p.x) / p.w, y: (best.meet.y - p.y) / p.h, w: best.meet.w / p.w, h: best.meet.h / p.h };
    return { use: { part: best.part, gain: best.gain, crop, cut: best.meet, out: stripsOutside(r, best.meet) } };
  }
  return near ? { near: { part: near.part, gain: near.gain, shows: near.meet } } : {};
}

/** What strom holds already of a part of an image a connector would fetch (partHere). */
export interface PartHere {
  /** The image or part that holds the place, the sharpest. */
  held: Media;
  /** How the place is held: the same part, a part it lies in, the whole image. */
  how: "same" | "inside" | "whole";
  /** Where the place is in it (fractions of it). */
  crop: Region;
  /** Its detail: px across the whole image. */
  detail: number;
  /** The most a new part of the place could give from the portal (px across the whole image), as its parts here show. */
  most?: number;
  /** The portal's sharpest of the book, when its parts show it (a smaller part came no sharper than a larger one). */
  native?: boolean;
}

/**
 * A part of image n a connector would fetch that strom holds already, so that no request is made: the same part
 * registered; or a part it lies in, or the whole image, with at least as much detail as a new part could bring — a new
 * part brings SHARPER × more or it is not asked for. What a new part could bring is learned from the parts this
 * connector fetched of the book (its scans taken to be of one size, as the portal cuts its parts the same way): a
 * portal gives a part at most as many pixels as its limit (on its longer side, or its area), else the scan's own — so
 * a part as big as one fetched, or bigger, comes no sharper than it; a smaller one at most as much sharper as it is
 * smaller; and a part that came no sharper than one clearly bigger shows the scan's own detail (what no part passes).
 * Its whole images are not counted: a portal may give them smaller than its parts. Nothing learned yet: undefined
 * unless the part is the same (it may come sharper; the first part of a book is fetched). Only media whose file is
 * here (`here`) hold anything: one gone is fetched again.
 */
export function partHere(all: Media[], connector: string, recordset: string, image: number, r: Region, here: (m: Media) => boolean = () => true): PartHere | undefined {
  const live = all.filter((m) => !m.retracted && m.recordset === recordset);
  // what holds the place: the same part registered (never asked for again), else the sharpest part it lies in or
  // whole copy of the image
  let best: PartHere | undefined;
  for (const m of live) {
    if (m.image !== image || !here(m)) continue;
    const p = m.part ?? { x: 0, y: 0, w: 1, h: 1 };
    if (!(p.w > 0 && p.h > 0) || !inside(r, p)) continue;
    const detail = (m.width ?? 0) / p.w;
    if (m.part && sameRegion(m.part, r)) return { held: m, how: "same", crop: { x: 0, y: 0, w: 1, h: 1 }, detail };
    if (!detail || (best && detail <= best.detail)) continue;
    best = { held: m, how: m.part ? "inside" : "whole", crop: m.part ? cropIn(p, r) : r, detail };
  }
  if (!best) return undefined;
  // the most a new part could bring, from the parts this connector fetched of the book
  const parts = live.filter((m) => m.part && m.width && m.part.w > 0 && m.part.h > 0 && m.fetched?.connector === connector);
  const detailOf = (m: Media) => m.width! / m.part!.w;
  let most = Infinity;
  for (const s of parts) most = Math.min(most, detailOf(s) * Math.max(1, s.part!.w / r.w, s.part!.h / r.h));
  // the scan's own detail: a part that came no sharper than one clearly bigger (on both sides) was not held back by
  // the portal's limit — the most any part of the book gives
  let native: number | undefined;
  for (const big of parts)
    for (const small of parts)
      if (Math.min(big.part!.w / small.part!.w, big.part!.h / small.part!.h) >= SHARPER && detailOf(small) < SHARPER * detailOf(big)) native = Math.max(native ?? 0, detailOf(small));
  const isNative = native !== undefined && native <= most;
  if (isNative) most = native!;
  if (!Number.isFinite(most) || most >= SHARPER * best.detail) return undefined;
  return { ...best, most: Math.round(most), ...(isNative ? { native: true } : {}) };
}

/** Where an input's file is on disk (in the tree, or in the shared media store). */
export function inputPath(tree: Tree, input: Input): string | undefined {
  if (!input.file) return undefined;
  if (input.file.startsWith("inputs/")) return path.join(tree.root, input.file);
  if (input.file.startsWith("media:")) {
    const shared = new Settings(tree.env, {}).shared()?.value;
    return shared ? path.join(shared, input.file.slice(6)) : undefined;
  }
  return undefined;
}

/** An input whose file is kept in the shared media store: an agent never reads it as a file (its rules deny it). */
export function inMediaStore(input: Input): boolean {
  return !!input.file?.startsWith("media:");
}

/**
 * How an agent looks at an input's file through strom's views (an image; a PDF from its first page) — the way to a
 * file of the shared media store, which its rules keep it from reading. None for a file no view is made of.
 */
export function inputView(input: Input): string | undefined {
  const ext = path.extname(input.file ?? "").toLowerCase();
  const mime = input.mime ?? mimeOf(input.file ?? "");
  if (mime === "application/pdf" || ext === ".pdf") return `strom media view ${input.id}:1 --grid`;
  if (mime.startsWith("image/") || IMAGE_FILE_EXT.has(ext)) return `strom media view ${input.id} --grid`;
  return undefined;
}

/**
 * An entry read from a scan with no transcript: the note that asks for its words, as they stand in the record (its
 * own language and spelling) — the Strom app shows them next to the entry's image.
 */
export function transcriptNote(tree: Tree, s: Source): string | undefined {
  if (s.retracted || s.cited || s.transcript?.trim()) return undefined;
  const onScan = s.clips?.length || s.media?.some((id) => {
    const m = tree.get<Media>(id);
    return !!m && SCAN_MIME.test(mediaMime(m));
  });
  if (!onScan) return undefined;
  return `note: write the words of the entry as they stand (its own language and spelling, unread letters [?]): strom source edit ${s.id} --transcript @<file> — the Strom app shows them next to its image`;
}

/**
 * A source on a scan with no clip: the note that asks for one. The reader has the entry in front of them — it is
 * the moment to say where it is (the Strom app shows the entry cut out of the scan next to its words).
 */
export function clipNote(tree: Tree, s: Source): string | undefined {
  if (s.retracted || s.cited || s.clips?.length || !s.media?.length) return undefined;
  const image = s.media.find((id) => {
    const m = tree.get<Media>(id);
    return !!m && SCAN_MIME.test(mediaMime(m));
  });
  if (!image) return undefined;
  return `note: say where the entry is on ${image}: strom source edit ${s.id} --clip ${image}@x,y,w,h (the view you read it in prints it: strom media view ${image} --crop …) — the Strom app shows it cut out next to its words`;
}
