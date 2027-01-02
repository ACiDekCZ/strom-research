// Views of images: the only way an agent looks at a scan. A view is a file in
// .strom/views/ (the one folder of images an agent may read) made from a
// registered image: a crop, a half of a double page, scaled to what a reader
// can take in, contrast stretched on the part being read. Making views through
// strom also tells strom which images were looked at.
//
// Why: an image an agent opens stays in its context and is paid for on every
// later turn; a whole double page at full resolution is the most expensive
// thing there is, and readers shrink big images anyway — small script then
// becomes illegible. So: browse at a reduced size, read at full resolution
// only the column or entry that matters.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { UsageError } from "./errors.ts";
import { now, type Tree } from "./tree.ts";
import { crop, fileToShown, grid, resize, rotate, shownBoxToFile, shownToFile, stretch, toGrey, turnsAcross, upright, type RawImage } from "../image/image.ts";
import { decodeImage, encodeImage, exifOrientation, exifOrientationOf, formatOf, ImageFormatError, imageSize } from "../image/index.ts";
import { kindOfPicture, readableFile, readableSize } from "./readable.ts";
import { ofFolder } from "./remembered.ts";
import { knownOrient, rememberOrient } from "./orients.ts";
import { findImage, mediaMime } from "./media.ts";
import type { Input, Media, Region } from "./model.ts";
import { IMAGE_MAX, VIEW_MIN } from "../agents/images.ts";
import { isWorkerId } from "./workers.ts";
import { appendInto, writeInto } from "./inside.ts";

/**
 * Longest side of a view by default: what every vision model takes in without shrinking it again. A view made for
 * an agent goes by what its model takes (agents/images.ts imageMax: 2000 for the newer ones).
 */
export const VIEW_MAX = IMAGE_MAX;

export interface ViewSpec {
  /** "x,y,w,h": fractions of the image (all ≤ 1) or pixels. */
  crop?: string | undefined;
  half?: "left" | "right" | "top" | "bottom" | undefined;
  /** Explicit scale of the result (2 = twice as big as the original pixels). */
  scale?: number | undefined;
  /** Longest side of the result when no --scale is given. */
  max?: number | undefined;
  /** A crop or a half smaller than this is enlarged to it, at most 3× and never above max (default 800; agents/images.ts imageMin). */
  min?: number | undefined;
  /**
   * What the enlargement of a crop to min may reach where max is a calibrated reading size: what the model takes in
   * whole (viewsizes.ts max). A calibration measures whole images and halves (or pages) as far as they may be reduced,
   * never a small crop of an entry enlarged; a half, a page and a part of --split stay within max.
   */
  liftMax?: number | undefined;
  contrast?: boolean | undefined;
  grey?: boolean | undefined;
  grid?: boolean | undefined;
  rotate?: 90 | 180 | 270 | undefined;
  png?: boolean | undefined;
  /** The page of a document of several (a PDF), from 1. */
  page?: number | undefined;
}

export interface View {
  file: string;
  width: number;
  height: number;
  /** Result pixels per original pixel. */
  scale: number;
  original: { width: number; height: number };
  /** The part of the original shown, in original pixels. */
  region: { x: number; y: number; w: number; h: number };
  cached: boolean;
  /**
   * Its scale at the default enlargement (VIEW_MIN), when a larger min (a GPT reader) enlarged it more: whether the
   * scan holds little detail there is judged by it (viewSize), as for every other reader.
   */
  lifted?: number;
  /**
   * The EXIF orientation the picture was turned by (2–8): `original` and `region` are of the picture as it is shown,
   * upright; a place kept of it (a clip) is kept as the picture lies in its file (image.ts shownToFile).
   */
  orient?: number;
  /** Of a document of several pages (a PDF, a TIFF): the page shown, of how many. */
  pages?: { page: number; of: number };
}

export function parseCrop(spec: string, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const nums = spec.split(/[,\s]+/).filter(Boolean).map(Number);
  if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n) || n < 0))
    throw new UsageError(`invalid --crop "${spec}"`, { hint: 'give x,y,width,height as fractions ("0.1,0.35,0.4,0.2") or pixels ("400,1200,1500,600")' });
  const relative = nums.every((n) => n <= 1);
  const [x, y, cw, ch] = relative ? [nums[0]! * w, nums[1]! * h, nums[2]! * w, nums[3]! * h] : nums;
  if (cw! <= 0 || ch! <= 0) throw new UsageError("--crop needs a width and a height");
  return { x: Math.max(0, x!), y: Math.max(0, y!), w: Math.min(cw!, w - x!), h: Math.min(ch!, h - y!) };
}

/** The part of a W×H image a view shows (--half, then --crop within it), in its pixels. */
export function viewRegion(spec: Pick<ViewSpec, "half" | "crop">, W: number, H: number): { x: number; y: number; w: number; h: number } {
  let region = { x: 0, y: 0, w: W, h: H };
  if (spec.half === "left") region = { x: 0, y: 0, w: Math.ceil(W / 2), h: H };
  else if (spec.half === "right") region = { x: Math.floor(W / 2), y: 0, w: W - Math.floor(W / 2), h: H };
  else if (spec.half === "top") region = { x: 0, y: 0, w: W, h: Math.ceil(H / 2) };
  else if (spec.half === "bottom") region = { x: 0, y: Math.floor(H / 2), w: W, h: H - Math.floor(H / 2) };
  if (spec.crop) {
    const c = parseCrop(spec.crop, region.w, region.h);
    region = { x: region.x + c.x, y: region.y + c.y, w: c.w, h: c.h };
  }
  return region;
}

/**
 * A region too big for one look at full resolution, as overlapping tiles of at
 * most `max` px (in original pixels, "x,y,w,h" for --crop). One tile when it fits.
 */
export function tiles(region: { x: number; y: number; w: number; h: number }, max = VIEW_MAX, overlap = 0.1): { crop: string; label: string }[] {
  const step = Math.floor(max * (1 - overlap));
  const cols = Math.max(1, Math.ceil((region.w - max) / step) + 1);
  const rows = Math.max(1, Math.ceil((region.h - max) / step) + 1);
  const out: { crop: string; label: string }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = cols === 1 ? region.x : Math.round(region.x + ((region.w - Math.min(max, region.w)) * c) / (cols - 1));
      const y = rows === 1 ? region.y : Math.round(region.y + ((region.h - Math.min(max, region.h)) * r) / (rows - 1));
      const w = Math.round(Math.min(max, region.w));
      const h = Math.round(Math.min(max, region.h));
      const where = [rows > 1 ? ["top", "middle", "bottom"][r === 0 ? 0 : r === rows - 1 ? 2 : 1] : "", cols > 1 ? ["left", "centre", "right"][c === 0 ? 0 : c === cols - 1 ? 2 : 1] : ""].filter(Boolean).join(" ");
      out.push({ crop: `${Math.round(x)},${Math.round(y)},${w},${h}`, label: `part ${r * cols + c + 1} of ${rows * cols}${where ? ` (${where})` : ""}` });
    }
  return out;
}

/**
 * Each half of a double page reaches this far past the middle (a share of the width): what stands at the gutter
 * is whole in one of the halves, also when the scan is not centred on it.
 */
export const SPREAD_OVERLAP = 0.04;
/**
 * A reader gets an image in halves only when they show it at least this much sharper than one view of it (a spread
 * of two pages side by side; a near-square one gains less than the second view costs).
 */
export const SPREAD_GAIN = 1.25;

/** The left and right half of a W×H image in its pixels, overlapping at the middle by SPREAD_OVERLAP on each side. */
export function halves(W: number, H: number, overlap = SPREAD_OVERLAP): { left: Box; right: Box } {
  const w = Math.min(W, Math.round(W * (0.5 + overlap)));
  return { left: { x: 0, y: 0, w, h: H }, right: { x: W - w, y: 0, w, h: H } };
}

/**
 * Whether an image is read sharper as its two halves than whole: a double page wider than tall, which one view
 * of at most `max` px would shrink (a single page is taller than wide and stays whole; so does a scan small enough
 * to be seen whole at its own resolution, and a near-square spread, whose halves would be no sharper).
 */
export function readInHalves(W: number, H: number, max = VIEW_MAX): boolean {
  const whole = Math.min(1, max / Math.max(W, H));
  const half = Math.min(1, max / Math.max(halves(W, H).left.w, H));
  return half / whole >= SPREAD_GAIN;
}

/** "x,y,w,h" in pixels for --crop. */
export function cropOf(b: Box): string {
  return `${b.x},${b.y},${b.w},${b.h}`;
}

type Box = { x: number; y: number; w: number; h: number };

/**
 * What the record of a view says besides what it shows (core/metrics.ts): what kind of view it is, the size it was
 * made for and where that size came from, that it was made for a reader. Never part of the view itself (its file).
 */
export interface ViewMeta {
  kind?: "whole" | "half" | "crop" | "split" | "grid";
  /** The longest side it was made for. */
  cap?: number;
  /** Where that size came from: the default of the agent and model, a calibration, an option of the command, a change strom made by itself for the book (tuned:T…). */
  capFrom?: "default" | "calibrated" | "option" | `tuned:${string}`;
  /** Made for a reader strom starts (strom read, clips, transcripts, a calibration). */
  reader?: boolean;
}

/** The kind of a view by its spec, unless its maker says it. */
function kindOf(spec: ViewSpec, region: { x: number; y: number; w: number; h: number }, W: number, H: number): NonNullable<ViewMeta["kind"]> {
  if (spec.grid) return "grid";
  if (spec.half && !spec.crop) return "half";
  if (spec.crop || spec.half) return "crop";
  return region.w >= W && region.h >= H ? "whole" : "crop";
}

/** The book and image a view is of (its media record, a part's too): for what was read of what was fetched. */
function imageOfKey(tree: Tree, key: string): { rs?: string; img?: number; part?: 1 } {
  if (!/^M\d+$/.test(key)) return {};
  try {
    const m = tree.get<Media>(key);
    if (!m) return {};
    return { ...(m.recordset ? { rs: m.recordset } : {}), ...(m.image !== undefined ? { img: m.image } : {}), ...(m.part ? { part: 1 as const } : {}) };
  } catch {
    return {};
  }
}

/** Used now: strom tidy keeps what was used lately. False: the file is not there (never made, or tidied away). */
function touch(file: string): boolean {
  const at = new Date();
  try {
    fs.utimesSync(file, at, at);
    return true;
  } catch {
    // read only: there all the same
    return fs.existsSync(file);
  }
}

/** The views this process made, how each is made again (freshViews): what was asked, never the picture. */
const made = ofFolder(new Map<string, () => void>());

/**
 * Views about to be opened by a reader that may have waited hours for its turn (a long strom read, the readers' slots):
 * their time renewed, one strom tidy took away meanwhile made again. One that cannot be made again (its image gone too)
 * is left: its reader says it could not open it.
 */
export function freshViews(files: string[]): void {
  for (const f of files)
    if (!touch(f))
      try {
        made.get(f)?.();
      } catch {
        // said by the reader
      }
}

/** Make (or reuse) a view of an image file. `key` names it (M0012, I0003). */
export function makeView(tree: Tree, source: string, key: string, spec: ViewSpec, meta: ViewMeta = {}): View {
  const { view, record } = drawView(tree, source, key, spec, meta);
  try {
    appendInto(path.join(path.dirname(view.file), "views.jsonl"), JSON.stringify(record) + "\n");
  } catch {
    // the record is no reason to fail the view
  }
  made.set(view.file, () => void drawView(tree, source, key, spec, meta));
  // tidied away in the very moment it was found: made now
  if (!fs.existsSync(view.file)) drawView(tree, source, key, spec, meta);
  return view;
}

/** The view made (or found, its time renewed) and what its record says. */
function drawView(tree: Tree, source: string, key: string, spec: ViewSpec, meta: ViewMeta): { view: View; record: Record<string, unknown> } {
  if (!fs.existsSync(source)) {
    // a research handed over without its images: the archive gives the same scan again
    const m = /^M\d+$/.test(key) ? tree.get<Media>(key) : undefined;
    const again =
      m?.fetched && m.recordset && m.image !== undefined
        ? `strom fetch ${m.fetched.connector} ${m.fetched.book} --recordset ${m.recordset} --images ${m.image}${m.part ? ` --crop ${[m.part.x, m.part.y, m.part.w, m.part.h].join(",")}` : ""}`
        : undefined;
    throw new UsageError(`the image file is missing: ${source}`, {
      hint: again ? `fetch it again from the archive (checked: the same scan): ${again} — or the shared folder moved: strom config where` : "the shared folder may have moved: strom config where",
    });
  }
  // a photo in HEIC, a page of a PDF, a WebP, TIFF, GIF or BMP: the JPEG made of it for reading (the original stays as it is)
  const original = new Uint8Array(fs.readFileSync(source));
  const kind = formatOf(original);
  // anything but a JPEG or PNG (or no picture at all) and every page past the first: readableFile
  // converts it, or says in the person's language why it cannot be read (read.type, read.page …)
  const readable = (kind !== "jpeg" && kind !== "png") || (spec.page && spec.page !== 1) ? readableFile(tree.root, source, { env: tree.env, name: nameOfKey(tree, key, source), ...(spec.page ? { page: spec.page } : {}) }) : undefined;
  const bytes = readable && readable.file !== source ? new Uint8Array(fs.readFileSync(readable.file)) : original;
  const size = imageSize(bytes);
  if (!size) {
    // a JPEG or PNG cut short: decodeImage says what to do
    try {
      decodeImage(bytes);
    } catch (err) {
      if (err instanceof ImageFormatError) throw new UsageError(err.message);
      throw err;
    }
  }
  // a photo shown as its camera says it stands (EXIF): a reader never gets it on its side; everything of the view —
  // its size, --half, --crop, the region it shows — is of the picture as shown
  const o = formatOf(bytes) === "jpeg" ? exifOrientationOf(bytes) : undefined;
  const orient = o && o !== 1 ? o : undefined;
  const W = turnsAcross(orient) ? size!.height : size!.width;
  const H = turnsAcross(orient) ? size!.width : size!.height;
  let region = viewRegion(spec, W, H);
  region = { x: Math.round(region.x), y: Math.round(region.y), w: Math.max(1, Math.round(region.w)), h: Math.max(1, Math.round(region.h)) };
  const long = Math.max(region.w, region.h);
  const viewKind = meta.kind ?? kindOf(spec, region, W, H);
  // a crop of an entry (never a half, a page or a part of --split: what a calibration measures) enlarged up to liftMax
  const ceiling = viewKind === "crop" ? Math.max(spec.max ?? VIEW_MAX, spec.liftMax ?? 0) : (spec.max ?? VIEW_MAX);
  const enlarge = (to: number) => Math.min(3, Math.max(1, Math.min(to, ceiling) / long));
  const scale =
    spec.scale !== undefined
      ? spec.scale
      : long > (spec.max ?? VIEW_MAX)
        ? (spec.max ?? VIEW_MAX) / long
        : spec.crop || spec.half
          ? enlarge(spec.min ?? VIEW_MIN)
          : 1;
  const lifted = spec.scale === undefined && long <= (spec.max ?? VIEW_MAX) && (spec.crop || spec.half) && scale > enlarge(VIEW_MIN) ? enlarge(VIEW_MIN) : undefined;
  if (!(scale > 0) || scale > 8) throw new UsageError("--scale must be between 0 and 8");
  const outW = Math.max(1, Math.round(region.w * scale));
  const outH = Math.max(1, Math.round(region.h * scale));
  if (Math.max(outW, outH) > 6000) throw new UsageError(`the view would be ${outW}×${outH} px`, { hint: "crop a smaller part, or a smaller --scale" });

  const sha = crypto
    .createHash("sha256")
    .update(bytes)
    .update(JSON.stringify({ region, scale, spec: { ...spec, crop: undefined, half: undefined, scale: undefined, max: undefined, min: undefined, liftMax: undefined, page: undefined }, ...(orient ? { upright: orient } : {}) }))
    .digest("hex");
  const ext = spec.png ? "png" : "jpg";
  const dir = path.join(tree.root, ".strom", "views");
  const file = path.join(dir, `${key}-${sha.slice(0, 10)}.${ext}`);
  const cached = touch(file);
  let dims = { width: outW, height: outH };
  if (!cached) {
    let img: RawImage = decodeImage(bytes);
    if (orient) {
      // cut where the place lies in the file, then turned as shown
      const f = shownBoxToFile(region, orient, W, H);
      img = upright(crop(img, f.x, f.y, f.w, f.h), orient);
    } else img = crop(img, region.x, region.y, region.w, region.h);
    if (spec.grey) img = toGrey(img);
    if (outW !== img.width || outH !== img.height) img = resize(img, outW, outH);
    if (spec.contrast) img = stretch(img);
    if (spec.rotate) img = rotate(img, spec.rotate);
    if (spec.grid) img = grid(img);
    dims = { width: img.width, height: img.height };
    fs.mkdirSync(dir, { recursive: true });
    writeInto(file, encodeImage(img, spec.png ? "png" : "jpeg"));
  } else if (spec.rotate === 90 || spec.rotate === 270) dims = { width: outH, height: outW };
  // Which images were looked at, and by whom (session costs, "who read this"); how big, what kind, for whom (the
  // reading of scans measured: core/metrics.ts)
  const cap = spec.scale === undefined ? (spec.max ?? VIEW_MAX) : undefined;
  const worker = tree.env.STROM_WORKER;
  const record = {
    at: now(),
    key,
    by: tree.actor,
    view: path.basename(file),
    region,
    scale,
    // its scale at the default enlargement, where a GPT reader's enlarged it more: the scan judged by it (readstats M6, M9)
    ...(lifted !== undefined ? { lifted } : {}),
    w: dims.width,
    h: dims.height,
    W,
    H,
    kind: viewKind,
    ...imageOfKey(tree, key),
    ...(cap !== undefined ? { cap } : {}),
    ...(meta.capFrom ? { capFrom: meta.capFrom } : {}),
    cached,
    ...(meta.reader || tree.env.STROM_READER === "1" ? { reader: 1 } : {}),
    ...(isWorkerId(worker) ? { worker } : {}),
    ...(orient ? { orient } : {}),
    ...(spec.page && spec.page !== 1 ? { page: spec.page } : {}),
  };
  return { view: { file, ...dims, scale, original: { width: W, height: H }, region, cached, ...(lifted !== undefined ? { lifted } : {}), ...(orient ? { orient } : {}), ...(readable && readable.pages > 1 ? { pages: { page: spec.page ?? 1, of: readable.pages } } : {}) }, record };
}

/** An image as an error names it to who asked: its ID with the name it came under, never the shared store's hash. */
function nameOfKey(tree: Tree, key: string, source: string): string {
  const rec = /^[MI]\d+$/.test(key) ? tree.get<Media | Input>(key) : undefined;
  if (!rec) return path.basename(source);
  const named = rec.type === "input" ? rec.name : rec.from ? path.basename(rec.from) : undefined;
  return named ? `${key} (${named})` : key;
}

/**
 * The size of a registered image as its views show it (upright): the one its record says, else — a HEIC photo, a PDF's
 * first page, a WebP, TIFF, GIF or BMP, whose record says none — that of the JPEG made of it for reading. Undefined when
 * neither tells (a file not here, one that cannot be converted: its view says why).
 */
export function shownMediaSize(tree: Tree, shared: string | undefined, m: Media): { width: number; height: number } | undefined {
  if (m.width && m.height) return turnsAcross(mediaOrient(shared, m)) ? { width: m.height, height: m.width } : { width: m.width, height: m.height };
  if (!shared || !m.file) return undefined;
  return readableSize(tree.root, path.join(shared, m.file), { env: tree.env });
}

/** The size of a HEIC, PDF, WebP, TIFF, GIF or BMP (a page of it) as its views show it: that of the JPEG made of it. Undefined of any other file. */
export function convertedSize(tree: Tree, file: string, page?: number): { width: number; height: number } | undefined {
  return ["heic", "pdf", "webp", "tiff", "gif", "bmp"].includes(kindOfPicture(file)) ? readableSize(tree.root, file, { env: tree.env, ...(page ? { page } : {}) }) : undefined;
}

/** What a view shows: "1000×1568 px · part 0,0 1200×2000 px of 2400×2000 · 78 %". */
export function viewLine(v: View): string {
  const part = v.region.w === v.original.width && v.region.h === v.original.height ? "whole image" : `part ${v.region.x},${v.region.y} ${v.region.w}×${v.region.h} px`;
  return `${v.width}×${v.height} px · ${part} of ${v.original.width}×${v.original.height} · ${Math.round(v.scale * 100)} %`;
}

/** Below this scale a view is reduced: smaller than the part of the scan it shows, small script no longer legible. */
export const REDUCED_BELOW = 0.75;

/** A view smaller than the part of the scan it shows (crop to read it), or bigger (no more detail than the scan has). */
export function viewSize(v: View): "reduced" | "enlarged" | undefined {
  return v.scale < REDUCED_BELOW ? "reduced" : (v.lifted ?? v.scale) > 1.25 ? "enlarged" : undefined;
}

export const REDUCED_HINT = "crop the part you need to read it at full size (--crop x,y,w,h, --half left|right, --grid to find it)";
/** Said of a whole image shown reduced: what it is for. */
export const OVERVIEW_HINT = "a whole view is for finding the entry; unclear, or the entry not where expected: --half both before calling it not found";
export const ENLARGED_HINT = "What you cannot read for sure is marked [?] in the transcript and stays out of the fields";
export const SHARPER_SCAN =
  'a sharper scan: where your own browser goes to the archive, its viewer zoomed in on the entry (strom media save T… --image <n> --recordset B… --at <its page> --crop x,y,w,h — a download stops short of the archive\'s resolution, the viewer gives the entry at it); else ask the user (strom task wait … --images B…:<n> --on "…": zoomed in on the entry, or the full-resolution scan)';

/** One line telling the reader what it sees and how to see more. */
export function describeView(v: View, display: (p: string) => string, fetchPart?: string, overview?: boolean): string {
  const size = viewSize(v);
  const hint =
    size === "reduced"
      ? ` — reduced: ${REDUCED_HINT}${overview ? `; ${OVERVIEW_HINT}` : ""}`
      : size === "enlarged"
        ? `\nenlarged from ${v.region.w}×${v.region.h} px of the scan: it has no more detail than that. ${ENLARGED_HINT}; ${
            fetchPart ? `this part sharper ${fetchPart}` : SHARPER_SCAN
          }`
        : "";
  return `${display(v.file)}\n${viewLine(v)}${hint}`;
}

/** The EXIF orientation a registered image is shown turned by (2–8), when its file is here; none for 1 or no file. */
export function mediaOrient(shared: string | undefined, m: Media | undefined): number | undefined {
  // by its content (exifOrientation reads a JPEG's alone): a JPEG saved under another picture's name is turned too
  if (!shared || !m || !/^image\//.test(mediaMime(m, shared))) return undefined;
  // remembered by its content: its file opened once (core/orients.ts)
  const known = m.sha ? knownOrient(shared, m.sha) : undefined;
  if (known !== undefined) return known !== 1 ? known : undefined;
  const file = path.join(shared, m.file);
  const o = exifOrientation(file);
  // none said: remembered only of a file that is here (one brought later is read then)
  if (m.sha && (o !== undefined || fs.existsSync(file))) rememberOrient(shared, m.sha, o ?? 1);
  return o && o !== 1 ? o : undefined;
}

/**
 * A part kept of an image (fractions of the whole image as it lies in its file), as the whole image's view shows it —
 * upright by its EXIF —: as --crop and --half take it, so that what is said of a part is what the agent gives. The
 * turn is the whole image's (the part's own file is a cut of it); no whole image here: as it is kept.
 */
export function partShown(shared: string | undefined, all: Media[], m: { recordset?: string | undefined; image?: number | undefined; part?: Region | undefined }): Region | undefined {
  if (!m.part) return undefined;
  const whole = m.recordset && m.image !== undefined ? findImage(all.filter((x) => !x.part), m.recordset, m.image) : undefined;
  return fileToShown(m.part, mediaOrient(shared, whole));
}

/**
 * A part of an image as the agent names it (--half, --crop: fractions, or pixels of the registered image), of the
 * picture as its views show it — upright, turned by its EXIF (`orient`) —, as fractions of the picture as it lies in
 * its file: where clips and parts are kept.
 */
export function partRegion(opts: Record<string, unknown>, whole?: Media, orient?: number): Region {
  const half = opts.half === undefined ? undefined : String(opts.half);
  if (half !== undefined && !["left", "right", "top", "bottom"].includes(half)) throw new UsageError(`invalid --half "${half}"`, { hint: "left, right, top or bottom" });
  const crop = opts.crop === undefined ? undefined : String(opts.crop);
  const pixels = !!crop && crop.split(/[,\s]+/).filter(Boolean).map(Number).some((n) => n > 1);
  if (pixels && !(whole?.width && whole.height))
    throw new UsageError("--crop in pixels needs the image registered (its size); give fractions of it", { hint: "--crop 0.5,0.2,0.5,0.3 — x, y, width, height as parts of the whole image" });
  // fractions are measured on a large image, so that halves come out exact
  // the registered size is the file's: a picture shown turned a quarter has its sides swapped
  const [W, H] = pixels ? (turnsAcross(orient) ? [whole!.height!, whole!.width!] : [whole!.width!, whole!.height!]) : [1_000_000, 1_000_000];
  const px = viewRegion({ half: half as "left" | undefined, crop }, W, H);
  const f = (n: number) => Math.round(n * 10_000) / 10_000;
  const r = { x: f(px.x / W), y: f(px.y / H), w: f(px.w / W), h: f(px.h / H) };
  if (r.w * r.h > 0.95) throw new UsageError("that is the whole image", { hint: "without --crop and --half it is the image itself" });
  return orient ? shownToFile(r, orient) : r;
}
