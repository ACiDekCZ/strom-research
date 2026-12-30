// Excerpts: the entry itself cut out of its scan, for the Strom app — the row of
// a register next to the words read in it. Made from a source's clips (where a
// reader found the entry), from the sharpest image of that place there is — or,
// for a document the user gave as a scan (an input image), the whole of it. The
// Strom file carries them by default (the setting excerpts.for; none: without);
// made once and kept in .strom/excerpts, so the file after a session is quick.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { threadId } from "node:worker_threads";
import type { Clip, ExcerptQuality, ExcerptScope, Family, Input, Media, Person, Region, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { clipText, inputPath, mediaById, sharperPart } from "./media.ts";
import { kinship } from "./kin.ts";
import { mediaRecords } from "./mediaindex.ts";
import { converts, cuttableFile, kindOfPicture, NOT_NOW } from "./readable.ts";
import { StromError } from "./errors.ts";
import { Settings } from "./config.ts";
import { scanPages } from "./imagepages.ts";
import { crop, resize, toGrey, upright, type RawImage } from "../image/image.ts";
import { decodeImage, encodeImage, exifOrientation, exifOrientationOf, formatOf, imageSize } from "../image/index.ts";
import { idOrder } from "./idorder.ts";
import { writeJson } from "./json.ts";
import { writeInto } from "./inside.ts";

/** How an excerpt is made: its longest side, its pixels at most, JPEG quality, grey or in colour. */
export interface ExcerptLevel {
  name: string;
  long: number;
  /** Megapixels at most: a row of a register stays sharp, a whole page is made smaller. */
  mp: number;
  q: number;
  grey: boolean;
}

/** From the sharpest down: the quality asked for is where it starts; over the limit, it goes further down. */
export const LEVELS: ExcerptLevel[] = [
  { name: "sharp", long: 1600, mp: 1.2, q: 85, grey: false },
  { name: "normal", long: 1200, mp: 0.6, q: 80, grey: false },
  { name: "small", long: 1000, mp: 0.3, q: 70, grey: true },
  { name: "smaller", long: 900, mp: 0.2, q: 60, grey: true },
];

/** A margin round the clip, of its longer side: the edge of the entry stays in. */
const MARGIN = 0.03;

export interface Excerpt {
  /** The image the entry is on (M…, or the input I… of a document the user gave) and where the excerpt was cut from (a sharper part of it, or the image). */
  media: string;
  from: string;
  jpeg: Uint8Array;
  width: number;
  height: number;
  /** The page in the online archive. */
  url?: string | undefined;
  /** Which of the source's excerpts it is (_STROM_CLIP): the Strom app asks for it again by it (a link, core/links.ts). */
  clip?: string;
  /** The EXIF orientation of the picture it is cut from (2–8): cut as the picture lies in its file, turned for showing. */
  orient?: number;
}

/** A clip's mark: from where it is (its image and region) — a clip made again is another excerpt; "input": a document the user gave. */
export function clipMark(c: Clip): string {
  return `c${crypto.createHash("sha256").update(clipText(c)).digest("hex").slice(0, 10)}`;
}

export const INPUT_MARK = "input";

/** A clip with the margin an excerpt keeps round it. */
export function withMargin(r: Region): Region {
  const pad = MARGIN * Math.max(r.w, r.h);
  const f = (n: number) => Math.min(1, Math.max(0, n));
  const x = f(r.x - pad);
  const y = f(r.y - pad);
  return { x, y, w: f(r.x + r.w + pad) - x, h: f(r.y + r.h + pad) - y };
}

/** Made smaller to the level's longest side and pixels, grey if it says so, as JPEG. */
function finish(img: RawImage, level: ExcerptLevel): { jpeg: Uint8Array; width: number; height: number } {
  if (level.grey) img = toGrey(img);
  const k = Math.min(1, level.long / Math.max(img.width, img.height), Math.sqrt((level.mp * 1e6) / (img.width * img.height)));
  if (k < 1) img = resize(img, Math.max(1, Math.round(img.width * k)), Math.max(1, Math.round(img.height * k)));
  return { jpeg: encodeImage(img, "jpeg", level.q), width: img.width, height: img.height };
}

/** An excerpt turned as its picture is shown (for an app that does not turn it itself): no orientation left to say. */
export function turned(e: Excerpt): Excerpt {
  if (!e.orient || e.orient === 1) return e;
  const img = upright(decodeImage(e.jpeg), e.orient);
  const { orient: _, ...rest } = e;
  return { ...rest, jpeg: encodeImage(img, "jpeg", 90), width: img.width, height: img.height };
}

/** Not made yet, and there was no time for it now (an export with a time budget): the next export makes it. */
export const LATER = Symbol("later");

/** Why a picture that is here gives no excerpt: nothing on this computer converts its kind, it is damaged, or its conversion takes too long. */
export type UnreadableWhy = "kind" | "damaged" | "slow";

/** A picture on this computer no excerpt can be cut out of (K086): its excerpt alone is left out, never the whole file. */
export class Unreadable {
  readonly media: string;
  readonly why: UnreadableWhy;
  constructor(media: string, why: UnreadableWhy) {
    this.media = media;
    this.why = why;
  }
}

/** Nothing on this computer reads or converts it: another computer, or a converter installed here, may. */
const NO_WAY = new Set(["read.type", "read.heic", "read.pdf-render"]);

const unreadable = (media: string, e: unknown): Unreadable => new Unreadable(media, e instanceof StromError && NO_WAY.has(e.code ?? "") ? "kind" : "damaged");

/** What making an excerpt gives: it, no time for it now, a picture no excerpt can be cut out of, or no picture here (undefined). */
type Rendered = Excerpt | typeof LATER | Unreadable | undefined;

/** Where a clip's excerpt is cut from at a level: the sharpest image of that place, its region there, its file and the excerpt's place in the cache. */
function clipPlace(tree: Tree, shared: string, clip: Clip, all: Media[], level: ExcerptLevel): { m: Media; src: Media; region: Region; file: string; cache: string } | undefined {
  const m = mediaById(all, clip.media);
  if (!m) return undefined;
  const wanted = withMargin(clip.region);
  // the sharpest image of that place: a part of it fetched sharper, or a bigger copy
  const sharper = sharperPart(all, m, wanted);
  const src = sharper?.part ?? m;
  const region = sharper?.crop ?? wanted;
  const key = crypto.createHash("sha256").update(JSON.stringify({ sha: src.sha, region, level })).digest("hex").slice(0, 16);
  return { m, src, region, file: path.join(shared, src.file), cache: path.join(tree.root, ".strom", "excerpts", `${src.id}-${key}.jpg`) };
}

/**
 * An excerpt kept in the cache whole or not at all: written beside it, then put in its place — the bridge makes them on
 * a thread of its own while another asks for the same one (core/liveged.ts), never a half-written one read.
 */
function keep(cache: string, jpeg: Uint8Array): void {
  fs.mkdirSync(path.dirname(cache), { recursive: true });
  // a JPEG too by its name: one left by a strom that ended under it goes as old excerpts go (strom tidy)
  const part = `${cache}.${process.pid}-${threadId}.part.jpg`;
  writeInto(part, jpeg);
  try {
    fs.renameSync(part, cache);
  } catch {
    // the same one put there meanwhile, held open by its reader (Windows): that one stays
    fs.rmSync(part, { force: true });
  }
}

/** An excerpt used renews its time once a day at most: strom tidy keeps the ones used lately (LIMITS.excerpts), and a file of thousands of them is no thousands of writes. */
const USED_EVERY_MS = 24 * 3600_000;

/** The excerpt kept there, used now (its time renewed): undefined when it is not made, or not whole. */
function kept(cache: string): { jpeg: Uint8Array; width: number; height: number } | undefined {
  let jpeg: Uint8Array;
  try {
    const st = fs.statSync(cache, { throwIfNoEntry: false });
    if (!st) return undefined;
    const now = new Date();
    if (now.getTime() - st.mtimeMs > USED_EVERY_MS)
      try {
        fs.utimesSync(cache, now, now);
      } catch {
        // read only: read all the same
      }
    jpeg = fs.readFileSync(cache);
  } catch {
    // tidied away this moment: made again
    return undefined;
  }
  const size = imageSize(jpeg);
  return size ? { jpeg, ...size } : undefined;
}

/**
 * One clip cut out of its scan at a level (cached in .strom/excerpts); undefined when its image is not on this computer.
 * An image that is no JPEG or PNG (by its content) is cut out of the JPEG made of it, turned upright as it is shown —
 * the clip was marked so. `msLeft`: the time there is for it (none left: only the one made already).
 */
export function renderClip(
  tree: Tree,
  shared: string,
  clip: Clip,
  all: Media[] = tree.list<Media>("media"),
  level: ExcerptLevel = LEVELS[1]!,
  msLeft?: number,
): Rendered {
  const at = clipPlace(tree, shared, clip, all, level);
  if (!at || !fs.existsSync(at.file)) return undefined;
  const { m, src, region, file, cache } = at;
  const url = m.url ?? src.url;
  const o = exifOrientation(file);
  const orient = o && o !== 1 ? { orient: o } : {};
  const have = kept(cache);
  if (have) return { media: m.id, from: src.id, ...have, url, clip: clipMark(clip), ...orient };
  if (msLeft !== undefined && msLeft <= 0) return LATER;
  let out: ReturnType<typeof finish>;
  try {
    const cut = cutOut(tree, file, region, msLeft);
    if (cut === LATER) return LATER;
    out = finish(cut, level);
  } catch (e) {
    return unreadable(src.id, e);
  }
  keep(cache, out.jpeg);
  return { media: m.id, from: src.id, ...out, url, clip: clipMark(clip), ...orient };
}

/** A region (fractions) cut out of a picture; one converted first, where it is no JPEG or PNG. Throws when it cannot be read. */
function cutOut(tree: Tree, file: string, region: Region, ms?: number): RawImage | typeof LATER {
  const from = cuttableFile(tree.root, file, { env: tree.env, ms });
  if (from === NOT_NOW) return LATER;
  const bytes = fs.readFileSync(from.file);
  // a JPEG: only its part under the clip decoded (the same pixels, a fraction of the time: K071); else the whole cropped
  const size = from.asIs && formatOf(bytes) === "jpeg" ? imageSize(bytes) : undefined;
  const img = size ? undefined : from.asIs ? decodeImage(bytes) : upright(decodeImage(bytes), exifOrientationOf(bytes));
  const { width, height } = size ?? img!;
  const x = Math.round(region.x * width);
  const y = Math.round(region.y * height);
  const part = { x, y, w: Math.max(1, Math.min(Math.round(region.w * width), width - x)), h: Math.max(1, Math.min(Math.round(region.h * height), height - y)) };
  return img ? crop(img, part.x, part.y, part.w, part.h) : decodeImage(bytes, { region: part });
}

/** A picture strom cuts or converts, by its content; a PDF is a document of pages, none of them its picture. */
const PICTURES = new Set(["jpeg", "png", "heic", "webp", "tiff", "gif", "bmp"]);

/**
 * A document the user gave (an input) that is a picture on this computer — by its content; one that is nothing strom
 * knows, by what it was given as (a damaged photo is a photo). Nothing is converted to say it.
 */
function inputHere(tree: Tree, id: string | undefined): { input: Input; file: string } | undefined {
  const input = id ? tree.get<Input>(id) : undefined;
  const file = input ? inputPath(tree, input) : undefined;
  if (!input || !file || !fs.existsSync(file)) return undefined;
  const kind = kindOfPicture(file);
  const picture = kind === "unknown" ? /^image\/(jpeg|png|hei[cf]|webp|tiff|gif|bmp)$/.test(input.mime ?? "") || /\.(jpe?g|png|hei[cf]|webp|tiff?|gif|bmp)$/i.test(file) : PICTURES.has(kind);
  return picture ? { input, file } : undefined;
}

/** Where the excerpt of a document the user gave is kept at a level. */
function inputCache(tree: Tree, found: { input: Input; file: string }, level: ExcerptLevel): string {
  const key = crypto.createHash("sha256").update(JSON.stringify({ sha: found.input.sha ?? found.file, level })).digest("hex").slice(0, 16);
  return path.join(tree.root, ".strom", "excerpts", `${found.input.id}-${key}.jpg`);
}

/** A document the user gave as a scan (the source's input): the whole image is its excerpt (cached in .strom/excerpts). */
export function renderInput(tree: Tree, id: string, level: ExcerptLevel = LEVELS[1]!, msLeft?: number): Rendered {
  const found = inputHere(tree, id);
  if (!found) return undefined;
  const none = msLeft !== undefined && msLeft <= 0;
  try {
    // (the orientation is that of the JPEG made of it: a HEIC photo stays as it lies)
    const from = cuttableFile(tree.root, found.file, { env: tree.env, ms: msLeft, make: !none });
    if (from === NOT_NOW) return LATER;
    const cache = inputCache(tree, found, level);
    const o = exifOrientation(from.file);
    const orient = o && o !== 1 ? { orient: o } : {};
    const have = kept(cache);
    if (have) return { media: found.input.id, from: found.input.id, ...have, clip: INPUT_MARK, ...orient };
    if (none) return LATER;
    const out = finish(decodeImage(fs.readFileSync(from.file)), level);
    keep(cache, out.jpeg);
    return { media: found.input.id, from: found.input.id, ...out, clip: INPUT_MARK, ...orient };
  } catch (e) {
    return unreadable(found.input.id, e);
  }
}

/** The same excerpt at a lower level, made from the excerpt itself (quick: no scan is opened again). */
function lower(tree: Tree, e: Excerpt, level: ExcerptLevel, cachedOnly = false): Excerpt | typeof LATER {
  // kept by the excerpt it is made of: over the limit every export lowers them all again, minutes in a big research (K071)
  const key = crypto.createHash("sha256").update(e.jpeg).update(JSON.stringify(level)).digest("hex").slice(0, 16);
  const cache = path.join(tree.root, ".strom", "excerpts", `${e.from}-lower-${key}.jpg`);
  const have = kept(cache);
  if (have) return { ...e, ...have };
  if (cachedOnly) return LATER;
  const out = finish(decodeImage(e.jpeg), level);
  keep(cache, out.jpeg);
  return { ...e, ...out };
}

/** A picture an export left out as it cannot be read: which one (M…, or the input I…), of which source, and why. */
export interface UnreadableImage {
  source: string;
  title: string;
  media: string;
  why: UnreadableWhy;
}

/** What an export with images took in, and what it left out. */
export interface ExcerptReport {
  sources: number;
  excerpts: number;
  bytes: number;
  /** The quality asked for, and the one used (lower when all would not fit under the limit). */
  asked: string;
  level: string;
  /** Left out to keep under the limit, the farthest from the research first. */
  dropped: string[];
  /** Entries of people outside excerpts.for, and entries nobody in the export cites (in the file only with excerpts.for all). */
  outOfScope: number;
  uncited: number;
  /** With excerpts.for all, entries nobody cites left out: they did not fit under the limit beside the cited ones (which are never made smaller for them). */
  uncitedLeft: string[];
  /** Clips whose image is not on this computer. */
  missing: string[];
  /** Excerpts left out as their picture, though here, cannot be read: which one, of which source, and why. */
  unreadable: UnreadableImage[];
  /** Sources on images with no clip: nobody said where the entry is. */
  unclipped: string[];
  /** Sources whose excerpts there was no time to make now (an export with a time budget): the next one makes them. */
  later: string[];
}

/** Why a source with an excerpt has none in the export: outside excerpts.for, over the limit, no time now, or its image not on this computer. */
export type ExcerptLeft = "scope" | "limit" | "later" | "missing";

/**
 * A source whose excerpts the export leaves out, though the research has them (1 _STROM_IMG_OMITTED for the Strom app):
 * why, and the marks of the excerpts not in it (2 _STROM_CLIP) — all of them, or, a source that has some, those whose
 * image is not on this computer or cannot be read ("missing", the one reason a source is ever left out in part).
 */
export interface ExcerptOmitted {
  why: ExcerptLeft;
  clips: string[];
}

/** The marks of a source's excerpts: one for each clip, "input" for a document the user gave as a scan. */
export function excerptMarks(s: Source): string[] {
  return s.clips?.length ? s.clips.map(clipMark) : s.input ? [INPUT_MARK] : [];
}

/** Whether the image a clip is cut from is on this computer (nothing opened, nothing made). */
function clipHere(tree: Tree, shared: string, clip: Clip, all: Media[]): boolean {
  const at = clipPlace(tree, shared, clip, all, LEVELS[1]!);
  return !!at && fs.existsSync(at.file);
}

/**
 * How near the research each cited source is: the nearest of the people who cite it — 0 an ancestor, 1 their
 * family, 2 linked further, 3 linked to nobody of the research (a tree with no research yet: all 0). A source
 * nobody cites is not in it. `persons`: only these people count (an export of one research).
 */
export function sourceNearness(tree: Tree, persons?: Set<string>): Map<string, number> {
  const kin = kinship(tree);
  const far = (id: string) => (kin.size ? (kin.get(id) ?? 3) : 0);
  const near = new Map<string, number>();
  const cite = (source: string, person: string) => {
    if (persons && !persons.has(person)) return;
    near.set(source, Math.min(near.get(source) ?? 3, far(person)));
  };
  for (const p of tree.list<Person>("person")) {
    if (p.retracted) continue;
    for (const e of p.events) for (const c of e.citations) cite(c.source, p.id);
    for (const n of p.names) for (const c of n.citations ?? []) cite(c.source, p.id);
  }
  for (const f of tree.list<Family>("family")) {
    if (f.retracted) continue;
    for (const c of [...f.events.flatMap((e) => e.citations), ...(f.citations ?? [])]) for (const p of f.partners) cite(c.source, p);
  }
  return near;
}

/** How far from the research each scope reaches (3: linked to nobody of it, 4: cited by nobody — only with "all"). */
export const SCOPE_MAX: Record<ExcerptScope, number> = { none: -1, line: 0, family: 1, connected: 2, all: 4 };

/** The images the Strom file carries by the settings: undefined with excerpts.for none, or with no shared folder of images. */
export function excerptSettings(tree: Tree, settings: Settings = new Settings(tree.env, {})): { shared: string; quality: ExcerptQuality; for: ExcerptScope; mb: number } | undefined {
  const shared = settings.shared()?.value;
  const set = settings.excerpts(tree.config);
  if (!shared || set.for === "none") return undefined;
  return { shared, ...set };
}

/** The quality the file of these settings was made at last, when lower than asked for (.strom/excerpts-level.json). */
interface LevelKept {
  quality: string;
  for: string;
  maxBytes: number;
  level: string;
}

const levelFile = (tree: Tree) => path.join(tree.root, ".strom", "excerpts-level.json");

/** Which of LEVELS it was, for the same settings: other ones begin anew. */
function levelKept(tree: Tree, set: Omit<LevelKept, "level">): number | undefined {
  try {
    const k = JSON.parse(fs.readFileSync(levelFile(tree), "utf8")) as Partial<LevelKept>;
    const at = LEVELS.findIndex((l) => l.name === k.level);
    return at >= 0 && k.quality === set.quality && k.for === set.for && k.maxBytes === set.maxBytes ? at : undefined;
  } catch {
    return undefined;
  }
}

function keepLevel(tree: Tree, k: LevelKept): void {
  try {
    if (k.level !== k.quality) writeJson(levelFile(tree), k);
    else fs.rmSync(levelFile(tree), { force: true });
  } catch {
    // nowhere to write it: worked out from the limit alone
  }
}

/** What the last file of the settings left out as unreadable (.strom/excerpts-unreadable.json): strom doctor says it. */
const unreadableFile = (tree: Tree) => path.join(tree.root, ".strom", "excerpts-unreadable.json");

function keepUnreadable(tree: Tree, list: UnreadableImage[]): void {
  try {
    if (list.length) writeJson(unreadableFile(tree), list.map(({ source, media, why }) => ({ source, media, why })));
    else fs.rmSync(unreadableFile(tree), { force: true });
  } catch {
    // nowhere to write it: said by the export itself
  }
}

/**
 * The pictures of the sources' excerpts, here on this computer, no excerpt can be cut out of (strom doctor): what the last
 * export left out, still so, and those of a kind nothing here converts. Read only, no picture converted for it.
 */
export function unreadableImages(tree: Tree, shared: string | undefined): UnreadableImage[] {
  let last: { source: string; media: string; why: UnreadableWhy }[] = [];
  try {
    const kept = JSON.parse(fs.readFileSync(unreadableFile(tree), "utf8")) as typeof last;
    if (Array.isArray(kept)) last = kept.filter((x) => typeof x?.source === "string" && typeof x.media === "string" && (x.why === "kind" || x.why === "damaged" || x.why === "slow"));
  } catch {
    // no export left any out
  }
  const before = new Map(last.map((x) => [`${x.source} ${x.media}`, x.why]));
  const all = tree.list<Media>("media");
  const seen = new Map<string, UnreadableWhy | undefined>();
  const look = (source: string, media: string, file: string): UnreadableWhy | undefined => {
    if (!seen.has(media)) seen.set(media, whyUnreadable(tree, file, before.get(`${source} ${media}`)));
    return seen.get(media);
  };
  const out: UnreadableImage[] = [];
  for (const s of tree.list<Source>("source")) {
    if (s.retracted) continue;
    const files = new Map<string, string>();
    if (s.clips?.length) {
      for (const c of shared ? s.clips : []) {
        const at = clipPlace(tree, shared!, c, all, LEVELS[1]!);
        if (at && fs.existsSync(at.file)) files.set(at.src.id, at.file);
      }
    } else {
      const given = inputHere(tree, s.input);
      if (given) files.set(given.input.id, given.file);
    }
    for (const [media, file] of files) {
      const why = look(s.id, media, file);
      if (why) out.push({ source: s.id, title: s.title, media, why });
    }
  }
  return out;
}

/** Why no excerpt can be cut out of a picture, as far as it is told without converting it; `before`: why the last export could not. */
function whyUnreadable(tree: Tree, file: string, before: UnreadableWhy | undefined): UnreadableWhy | undefined {
  const kind = kindOfPicture(file);
  if (kind === "unknown") return "damaged";
  const asIs = kind === "jpeg" || kind === "png";
  if (asIs && !before) return undefined;
  if (!asIs && !converts(kind, tree.env)) return cuttableHere(tree, file) ? undefined : "kind";
  if (!before) return undefined;
  const from = cuttableHere(tree, file);
  // not converted since: as the last export found it (nothing here converted it then, something does now: the next one makes it)
  if (!from) return before === "kind" ? undefined : before;
  try {
    decodeImage(fs.readFileSync(from));
    return undefined;
  } catch {
    return "damaged";
  }
}

/** The file an excerpt can be cut out of as it is here now: the picture itself, or the JPEG made of it already. */
function cuttableHere(tree: Tree, file: string): string | undefined {
  try {
    const from = cuttableFile(tree.root, file, { env: tree.env, make: false });
    return from === NOT_NOW ? undefined : from.file;
  } catch {
    return undefined;
  }
}

/** A lower quality once reached is raised again only when the images of the higher one take less than this part of the limit. */
const RAISE_UNDER = 0.8;

/**
 * The excerpts of an export: the entries cited by the people the setting excerpts.for names, nearest to the
 * research first, at the quality asked for — made smaller as far as needed to fit under the limit, and only then
 * the farthest left out. The entries nobody cites (no person of the research to measure them by) only with "all":
 * after the cited ones, at the quality those got, each where it still fits — never one of the cited made smaller or
 * left out for them. Everything it decided is in the report, for the user to hear, and why each source has no
 * excerpt in `left`.
 */
export function planExcerpts(
  tree: Tree,
  shared: string,
  opts: {
    quality: ExcerptQuality;
    for: ExcerptScope;
    maxBytes: number;
    persons?: Set<string> | undefined;
    /** Make new excerpts for at most this long (the made ones come from the cache): the rest the next export makes. */
    budgetMs?: number | undefined;
    /**
     * When the budget began (Date.now()), when not now: the tree for the app counts it from its own beginning — what it
     * read before the excerpts (the records, the images' records) is of the same wait (K071: 38–58 s on a long research
     * with a budget of 20 s for the excerpts alone).
     */
    since?: number | undefined;
    /**
     * The file made again and again by the settings (the bridge's, the one after a session), not one asked for once: the
     * quality it reached under the limit is kept — moving round the limit, each entry more or less would make every
     * image of it another one, for the app to load and its backups to hold again.
     */
    steady?: boolean | undefined;
  },
): { of: (s: Source) => Excerpt[]; left: (s: Source) => ExcerptLeft | undefined; omitted: (s: Source) => ExcerptOmitted | undefined; report: ExcerptReport } {
  const all = mediaRecords(tree);
  const near = sourceNearness(tree, opts.persons);
  const report: ExcerptReport = { sources: 0, excerpts: 0, bytes: 0, asked: opts.quality, level: opts.quality, dropped: [], outOfScope: 0, uncited: 0, uncitedLeft: [], missing: [], unreadable: [], unclipped: [], later: [] };
  const why = new Map<string, ExcerptLeft>();
  // the excerpts of a source in the export whose image is not on this computer, or cannot be read
  const gone = new Map<string, string[]>();
  const sources = tree.list<Source>("source").filter((s) => !s.retracted);
  // a document the user gave as a scan is its own excerpt
  const given = (s: Source) => !s.clips?.length && !!inputHere(tree, s.input);
  for (const s of sources) if (!s.clips?.length && s.media?.length && !given(s) && near.has(s.id)) report.unclipped.push(s.id);
  const clipped = sources.filter((s) => s.clips?.length || given(s));
  const rank = (s: Source) => near.get(s.id)!;
  const byId = (a: Source, b: Source) => idOrder(a.id, b.id);
  // the entries nobody cites only with "all": the file stays small, the Strom app asks the research for them later
  const uncited = opts.for === "all" ? clipped.filter((s) => !near.has(s.id)).sort(byId) : [];
  const cited = clipped.filter((s) => near.has(s.id));
  report.uncited = clipped.length - cited.length;
  for (const s of cited) if (rank(s) > SCOPE_MAX[opts.for]) why.set(s.id, "scope");
  report.outOfScope = why.size;
  if (opts.for !== "all") for (const s of clipped) if (!near.has(s.id)) why.set(s.id, "scope");
  const wanted = cited.filter((s) => rank(s) <= SCOPE_MAX[opts.for]).sort((a, b) => rank(a) - rank(b) || byId(a, b));

  // at the quality asked for, from the scans
  let at = Math.max(0, LEVELS.findIndex((l) => l.name === opts.quality));
  const started = opts.since ?? Date.now();
  const msLeft = () => (opts.budgetMs === undefined ? undefined : opts.budgetMs - (Date.now() - started));
  const late = () => (msLeft() ?? 0) < 0;
  const render = (s: Source) => {
    const out: Excerpt[] = [];
    let later = false;
    const lost: string[] = [];
    const take = (e: Rendered, what: string, mark: string) => {
      if (e === LATER) later = true;
      else if (e instanceof Unreadable) {
        report.unreadable.push({ source: s.id, title: s.title, media: e.media, why: e.why });
        lost.push(mark);
      }
      else if (e) out.push(e);
      else {
        report.missing.push(`${s.id} ${what}`);
        lost.push(mark);
      }
    };
    if (!s.clips?.length) take(renderInput(tree, s.input!, LEVELS[at], msLeft()), s.input!, INPUT_MARK);
    for (const c of s.clips ?? []) take(renderClip(tree, shared, c, all, LEVELS[at], msLeft()), c.media, clipMark(c));
    if (lost.length) gone.set(s.id, lost);
    // a source goes in whole or not yet: never half its excerpts
    if (later) {
      report.later.push(s.id);
      why.set(s.id, "later");
      return { source: s.id, excerpts: [] as Excerpt[] };
    }
    if (!out.length) why.set(s.id, "missing");
    return { source: s.id, excerpts: out };
  };
  let made = wanted.map(render);
  // base64 takes a third more
  const bytes = (x: (typeof made)[number]) => x.excerpts.reduce((m, e) => m + Math.ceil(e.jpeg.length / 3) * 4, 0);
  const size = (list: typeof made) => list.reduce((n, x) => n + bytes(x), 0);
  // over the limit: smaller, as far as it takes; made smaller the last time: so again, unless a higher quality fits
  // with room to spare (and all of it is measured: some left for later say nothing of the size)
  const set = { quality: opts.quality, for: opts.for, maxBytes: opts.maxBytes };
  const last = opts.steady ? (levelKept(tree, set) ?? at) : at;
  while (at < LEVELS.length - 1 && (size(made) > opts.maxBytes || (at < last && (report.later.length > 0 || size(made) > RAISE_UNDER * opts.maxBytes)))) {
    at++;
    const level = LEVELS[at]!;
    made = made.map((x) => {
      const smaller = x.excerpts.map((e) => lower(tree, e, level, late()));
      if (!smaller.includes(LATER)) return { source: x.source, excerpts: smaller as Excerpt[] };
      // no time left to make it smaller (the bridge's first file after the limit was passed): as one not made yet
      report.later.push(x.source);
      why.set(x.source, "later");
      return { source: x.source, excerpts: [] as Excerpt[] };
    });
  }
  report.level = LEVELS[at]!.name;
  if (opts.steady && at !== last) keepLevel(tree, { ...set, level: report.level });
  // still over it: the farthest from the research go
  while (made.length && size(made) > opts.maxBytes) {
    const gone = made.pop()!;
    report.dropped.push(gone.source);
    why.set(gone.source, "limit");
  }
  // the entries nobody cites: at the quality the cited ones got, each where there is still room
  let room = opts.maxBytes - size(made);
  for (const s of uncited) {
    // no room left at all: not made just to be left out
    const x = room > 0 ? render(s) : undefined;
    if (x && !x.excerpts.length) continue;
    const n = x ? bytes(x) : 0;
    if (!x || n > room) {
      report.uncitedLeft.push(s.id);
      why.set(s.id, "limit");
      continue;
    }
    room -= n;
    made.push(x);
  }
  const bySource = new Map(made.map((x) => [x.source, x.excerpts]));
  for (const x of made)
    if (x.excerpts.length) {
      report.sources++;
      report.excerpts += x.excerpts.length;
    }
  report.bytes = size(made);
  if (opts.steady) keepUnreadable(tree, report.unreadable);
  const omitted = (s: Source): ExcerptOmitted | undefined => {
    const reason = why.get(s.id);
    if (!reason) {
      // in the export, but not whole: the excerpts whose image is not here
      const lost = gone.get(s.id);
      return lost?.length && bySource.get(s.id)?.length ? { why: "missing", clips: lost } : undefined;
    }
    const clips = excerptMarks(s);
    // left out by the setting or the limit, none of its images here: nothing the app could ask for
    const here = reason === "missing" ? false : s.clips?.length ? s.clips.some((c) => clipHere(tree, shared, c, all)) : !!inputHere(tree, s.input);
    return { why: here ? reason : "missing", clips };
  };
  return { of: (s: Source) => bySource.get(s.id) ?? [], left: (s: Source) => why.get(s.id), omitted, report };
}

/** A level by its name (excerpts.quality, ?level=): undefined when there is none of that name. */
export function excerptLevel(name: string | null | undefined): ExcerptLevel | undefined {
  return LEVELS.find((l) => l.name === name);
}

/** A source's excerpts made for the app, and what became of the others. */
export interface SourceExcerpts {
  excerpts: { excerpt: Excerpt; region?: Region }[];
  missing: string[];
  unreadable: { clip: string; media: string; why: UnreadableWhy }[];
  later: string[];
}

/**
 * One source's excerpts, for the Strom app asking for those its file left out (the bridge's /excerpt/<S>): each at the
 * level asked for, never made smaller for a limit (that is the file's); `clip`: that one alone. New ones are made for
 * `budgetMs` at most — one always, so each ask gets further — the rest `later` (made by the next ask: the made ones
 * come from the cache). `missing`: the marks whose image is not on this computer, or cannot be read (`unreadable`:
 * which picture, and why).
 */
export function sourceExcerpts(
  tree: Tree,
  shared: string,
  s: Source,
  opts: { level: ExcerptLevel; clip?: string | undefined; budgetMs?: number | undefined },
): SourceExcerpts {
  const all = tree.list<Media>("media");
  const started = Date.now();
  // how many were tried anew: the first has the whole budget, the next ones what is left of it
  let tried = 0;
  const msLeft = () => (opts.budgetMs === undefined ? undefined : tried ? opts.budgetMs - (Date.now() - started) : Math.max(1, opts.budgetMs));
  const out: SourceExcerpts = { excerpts: [], missing: [], unreadable: [], later: [] };
  const take = (render: (ms: number | undefined) => Rendered, cached: boolean, mark: string, media: string, region?: Region) => {
    const first = !tried;
    const e = render(msLeft());
    // no time enough though it had all of it: asked again it would be the same, over and over
    const got = e === LATER && first ? new Unreadable(media, "slow") : e;
    if (got === LATER) out.later.push(mark);
    else if (got instanceof Unreadable) {
      out.missing.push(mark);
      out.unreadable.push({ clip: mark, media: got.media, why: got.why });
    } else if (got) out.excerpts.push({ excerpt: got, ...(region ? { region } : {}) });
    else out.missing.push(mark);
    if (got && !cached) tried++;
  };
  if (!s.clips?.length) {
    if (!s.input || (opts.clip && opts.clip !== INPUT_MARK)) return out;
    const found = inputHere(tree, s.input);
    const cached = !!found && fs.existsSync(inputCache(tree, found, opts.level));
    take((ms) => renderInput(tree, s.input!, opts.level, ms), cached, INPUT_MARK, s.input);
    return out;
  }
  for (const c of s.clips) {
    const mark = clipMark(c);
    if (opts.clip && opts.clip !== mark) continue;
    const cache = clipPlace(tree, shared, c, all, opts.level)?.cache;
    const cached = !!cache && fs.existsSync(cache); // before it is made
    take((ms) => renderClip(tree, shared, c, all, opts.level, ms), cached, mark, c.media, c.region);
  }
  return out;
}

/** Bytes of a JPEG excerpt per pixel at each level, about (a page of a register): for a size said before it is made. */
const PER_PIXEL: Record<string, number> = { sharp: 0.3, normal: 0.22, small: 0.12, smaller: 0.1 };

/**
 * How large a source's excerpts are at a level as the bridge sends them (base64, a third more), without making any:
 * those made already by their file, the rest estimated from the size of their image (`estimated`); `ready`: all made.
 * Only those whose image is here count.
 */
export function excerptSizes(tree: Tree, shared: string, s: Source, level: ExcerptLevel, all: Media[] = tree.list<Media>("media")): { clips: string[]; bytes: number; ready: boolean; estimated: boolean } {
  const b64 = (n: number) => Math.ceil(n / 3) * 4;
  const guess = (w?: number, h?: number) => {
    const px = w && h ? w * h : level.mp * 1e6;
    const k = w && h ? Math.min(1, level.long / Math.max(w, h), Math.sqrt((level.mp * 1e6) / px)) : 1;
    return b64(Math.round(px * k * k * (PER_PIXEL[level.name] ?? 0.22)));
  };
  const out = { clips: [] as string[], bytes: 0, ready: true, estimated: false };
  const count = (cache: string, mark: string, estimate: () => number) => {
    out.clips.push(mark);
    if (fs.existsSync(cache)) out.bytes += b64(fs.statSync(cache).size);
    else {
      out.bytes += estimate();
      out.ready = false;
      out.estimated = true;
    }
  };
  if (!s.clips?.length) {
    // nothing converted to say it: a HEIC photo not converted yet is estimated
    const found = inputHere(tree, s.input);
    if (found) count(inputCache(tree, found, level), INPUT_MARK, () => guess());
    return out;
  }
  for (const c of s.clips) {
    const at = clipPlace(tree, shared, c, all, level);
    if (!at || !fs.existsSync(at.file)) continue;
    const { src, region } = at;
    count(at.cache, clipMark(c), () => guess(src.width ? src.width * region.w : undefined, src.height ? src.height * region.h : undefined));
  }
  return out;
}

/** An excerpt as the Strom app takes it: a data URL. */
export function dataUrl(e: Excerpt): string {
  return `data:image/jpeg;base64,${Buffer.from(e.jpeg).toString("base64")}`;
}

/** The margin round an excerpt opened in full: the lines round the entry stay in view. */
const FULL_MARGIN = 0.1;

/** An excerpt in full, for the user's own viewer: a file here, the page in the online archive, or why not. */
export type FullExcerpt = { file: string } | { url: string } | { missing: "clip" | "scan" };

/**
 * One excerpt of a source (by its mark) as sharp as the research has it — the region with more round it, from the
 * sharpest image of that place, not made smaller (a strom-research://excerpt link from the Strom app, which keeps
 * them small). A document the user gave: the file itself. Made once, in .strom/excerpts.
 */
export function fullExcerpt(tree: Tree, shared: string, s: Source, mark: string): FullExcerpt {
  if (mark === INPUT_MARK) {
    const found = !s.clips?.length ? inputHere(tree, s.input) : undefined;
    if (!found) return { missing: "clip" };
    try {
      const from = cuttableFile(tree.root, found.file, { env: tree.env });
      return from === NOT_NOW ? { missing: "scan" } : { file: from.file };
    } catch {
      return { missing: "scan" };
    }
  }
  const clip = s.clips?.find((c) => clipMark(c) === mark);
  if (!clip) return { missing: "clip" };
  const all = tree.list<Media>("media");
  const m = all.find((x) => x.id === clip.media);
  if (!m) return { missing: "clip" };
  const pad = FULL_MARGIN * Math.max(clip.region.w, clip.region.h);
  const f = (n: number) => Math.min(1, Math.max(0, n));
  const x = f(clip.region.x - pad);
  const y = f(clip.region.y - pad);
  const wanted = { x, y, w: f(clip.region.x + clip.region.w + pad) - x, h: f(clip.region.y + clip.region.h + pad) - y };
  const sharper = sharperPart(all, m, wanted);
  const src = sharper?.part ?? m;
  const region = sharper?.crop ?? wanted;
  const file = path.join(shared, src.file);
  if (!fs.existsSync(file)) {
    const url = scanPages(tree).excerpt(m.url ?? src.url, m.id, s);
    return url ? { url } : { missing: "scan" };
  }
  const key = crypto.createHash("sha256").update(JSON.stringify({ sha: src.sha, region, full: 1 })).digest("hex").slice(0, 16);
  const cache = path.join(tree.root, ".strom", "excerpts", `full-${s.id}-${src.id}-${key}.jpg`);
  if (kept(cache)) return { file: cache };
  try {
    const cut = cutOut(tree, file, region);
    if (cut === LATER) return { missing: "scan" };
    keep(cache, encodeImage(cut, "jpeg", 92));
  } catch {
    // a picture that cannot be read here: the page in the online archive, when it has one
    const url = scanPages(tree).excerpt(m.url ?? src.url, m.id, s);
    return url ? { url } : { missing: "scan" };
  }
  return { file: cache };
}
