// What the bridge (core/live.ts) makes that takes long: the tree's file for the Strom app with its images (GET
// /tree.ged) and one source's excerpts (GET /excerpt/<S>). Making a new excerpt decodes a whole scan (half a second and
// more each), the file of a big research carries tens of MB: made on a thread of its own (liveged-worker.ts), so the
// bridge answers /status and everything else meanwhile — never the app told the research does not answer while it
// works. What a thread made comes back whole; one that fails is an error of that request alone.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import type { Env } from "./paths.ts";
import { Tree, VERSION } from "./tree.ts";
import { Settings } from "./config.ts";
import { exportGedcom } from "../gedcom/export.ts";
import { dataUrl, excerptLevel, excerptMarks, excerptSettings, INPUT_MARK, LEVELS, planExcerpts, sourceExcerpts, turned, type ExcerptOmitted } from "./excerpt.ts";
import { scanPages } from "./imagepages.ts";
import { appDecidesClaims, appDecidesHere, appKnowsArchive, appKnowsFamsOrder, appReadsAppRecords, appReadsHouses, appReadsHouseMore, appKnowsNoCouple, appShowsHandover, appShowsHypothesisDecider, appShowsHypothesisLinks, appShowsOmittedImages, appShowsReadings, appDecidesConflicts, appOpensLinks, appReadsTitles, appShowsCoupleEvents, appShowsEdges, appShowsFactStatus, appShowsSourceReads, appShowsStoryDrafts, appTurnsExcerpts, appReadsSurnameGroups, appReadsLineNames, appReadsLines, appReadsPlaceRecords, appShowsOrigin, appShowsVerify, appConfirmsTranscripts, appReadsSourcesAgain, appShowsResearchTable, appDecidesHypotheses, appReadsSourceFields, appReadsMainCitation, appReadsNameStatus, stromAppUrl } from "./stromapp.ts";
import { tableMarks } from "./tablemarks.ts";
import { handedValues } from "./handedfrom.ts";
import { surnamesForExport } from "./surnames.ts";
import { lineMarks, lineNames } from "./lineages.ts";
import { LINK_SCHEME, linkScheme } from "./links.ts";
import { refusal } from "./receive.ts";
import { actsAsArchive } from "./state.ts";
import { verifyMarks } from "./verify.ts";
import { readsAgain } from "./sourceread.ts";
import type { WidgetTree } from "./widget.ts";
import type { Input, Media, Source } from "./model.ts";
import { putImage, sweepImages } from "./liveimages.ts";
import { servedCopy, treeMedia } from "./treemedia.ts";
import type { AppMediaFile } from "../gedcom/export.ts";
import { idOrder } from "./idorder.ts";
import { ready } from "./inside.ts";

/** How a file for the app carries its images: in it (data URLs, as always) or by reference (spec 071, ?images=ref). */
export type GedImages = "data" | "ref";

/** A source whose excerpts the file leaves out though the research has them (/excerpts?missing=1). */
export interface LeftOut {
  source: Source;
  omitted: ExcerptOmitted;
}

/** The tree's file for one head, version of the app and links offered — and what it left out. */
export interface GedMade {
  head: string;
  version: string;
  links: string;
  bytes: Buffer;
  left: { head: string; level: string; sources: LeftOut[] };
  /** A file with its images by reference: the hashes of the images it names (each kept: core/liveimages.ts). */
  images?: string[];
  /** What making it took (a file made now, not one kept): the bridge's log (K071). */
  made?: { ms: number; records: number; images: number; later: number; imagesMs?: number; unreadable?: string[] };
}

/** What the file is made for: the tree, its head now, the app's version, the links this computer takes (said to an app that opens them). */
export interface GedAsk {
  root: string;
  env: Env;
  head: string;
  version: string | undefined;
  links: string[];
  /** New images made for at most so long (the rest the next time the tree changes). */
  budgetMs: number;
  /** The images by reference (each kept by its hash) or in the file (none: in it). */
  images?: GedImages;
  /** The files of the app's tree with it (?media=app, spec 108). */
  media?: boolean;
}

/** One source's excerpts asked for (/excerpt/<S>[?clip=…&level=…]). */
export interface ExcerptAsk {
  root: string;
  env: Env;
  version: string | undefined;
  id: string;
  clip: string | undefined;
  level: string | null;
  budgetMs: number;
  /** A source with more excerpts than this is answered without the pictures: the app asks for each (?clip=). */
  atOnce: number;
}

/** An answer of the bridge: its status and its JSON. */
export interface Answer {
  code: number;
  body: unknown;
}

/**
 * What a version of the app reads of the tree's file: the gates of core/stromapp.ts (each the first version of the app
 * that reads a part). The file is made by these, never by the version itself — two versions that read the same get the
 * same file, its ETag and its copy kept on disk (K071: a new version of the app no longer makes a large tree again).
 */
export function gedGates(settings: Settings, version: string | undefined) {
  return {
    opens: appOpensLinks(settings, version),
    edges: appShowsEdges(settings, version),
    storyDrafts: appShowsStoryDrafts(settings, version),
    coupleResi: appShowsCoupleEvents(settings, version),
    sourceReads: appShowsSourceReads(settings, version),
    confirms: appConfirmsTranscripts(settings, version),
    factStatus: appShowsFactStatus(settings, version),
    archive: appKnowsArchive(settings, version),
    turnsExcerpts: appTurnsExcerpts(settings, version),
    noCouple: appKnowsNoCouple(settings, version),
    marriageOrder: appKnowsFamsOrder(settings, version, true),
    houses: appReadsHouses(settings, version, true),
    houseMore: appReadsHouseMore(settings, version),
    appRecords: appReadsAppRecords(settings, version),
    titles: appReadsTitles(settings, version),
    hypothesisLinks: appShowsHypothesisLinks(settings, version),
    hypothesisDecider: appShowsHypothesisDecider(settings, version),
    hypothesisPick: appDecidesHypotheses(settings, version),
    conflictSides: appDecidesConflicts(settings, version),
    decideHere: appDecidesHere(settings, version),
    decideClaims: appDecidesClaims(settings, version),
    readings: appShowsReadings(settings, version),
    readsAgain: appReadsSourcesAgain(settings, version),
    omitted: appShowsOmittedImages(settings, version),
    surnameGroups: appReadsSurnameGroups(settings, version),
    lines: appReadsLines(settings, version),
    lineNames: appReadsLineNames(settings, version),
    placeRecords: appReadsPlaceRecords(settings, version),
    origins: appShowsOrigin(settings, version),
    handed: appShowsHandover(settings, version),
    verify: appShowsVerify(settings, version),
    table: appShowsResearchTable(settings, version),
    sourceFields: appReadsSourceFields(settings, version),
    nameStatus: appReadsNameStatus(settings, version),
    mainCitations: appReadsMainCitation(settings, version),
  };
}

/** The gates of a version of the app as one short key (the names of those open, in their order). */
export function gedGatesKey(settings: Settings, version: string | undefined): string {
  return Object.entries(gedGates(settings, version))
    .filter(([, open]) => open)
    .map(([name]) => name)
    .join(" ");
}

/**
 * How long the last tree for the app took on this thread after its new images (the file written out of the research):
 * left out of the next one's time for new images, so the whole of it keeps to that time — the time of the images
 * alone, the rest after it, made 26–58 s of a budget of 20 s on a long research (K071). None yet: a quarter of the time.
 */
let lastTailMs: number | undefined;

/** The time for new images of the next tree for the app: what the last one took after them left out, half of it at least. */
function imagesBudget(budgetMs: number): number {
  return budgetMs > 0 ? Math.max(budgetMs / 2, budgetMs - (lastTailMs ?? budgetMs / 4)) : budgetMs;
}

/** The tree for the app at a head, for a version of the app (made where it is called: on a thread of its own in the bridge). */
export function buildGed(ask: GedAsk): GedMade {
  const started = performance.now();
  const since = Date.now();
  const { root, env, head: h, version } = ask;
  const tree = Tree.open(root, env);
  const settings = new Settings(env, {});
  // the images from the cache; new ones made for a while at most (the rest the next time the tree changes)
  const set = excerptSettings(tree);
  const images = set ? planExcerpts(tree, set.shared, { quality: set.quality, for: set.for, maxBytes: set.mb * 1024 * 1024, budgetMs: imagesBudget(ask.budgetMs), since, steady: true }) : undefined;
  const afterImages = performance.now();
  // what this version of the app reads (the gates of core/stromapp.ts): the file is made by them, not by the version
  const g = gedGates(settings, version);
  const opens = g.opens;
  // …and where the tree ends, for an app that shows it
  const edges = g.edges;
  const storyDrafts = g.storyDrafts;
  const coupleResi = g.coupleResi;
  const sourceReads = g.sourceReads;
  const confirms = sourceReads && g.confirms;
  const factStatus = g.factStatus;
  const archive = g.archive;
  const turnsExcerpts = g.turnsExcerpts;
  const noCouple = g.noCouple;
  // the order of a person's marriages by hand (spec 152): to an app of unknown version too, an older one skips the line
  const marriageOrder = g.marriageOrder;
  // what the person said of the houses (spec 170): to an app that reads its _HOUSE, of unknown version too; the lines
  // of spec 170 only to one that reads them
  const houses = g.houses ? { more: g.houseMore } : undefined;
  // …and what only the app keeps of its tree (spec 168): its lists and views, the portraits' crops with its files
  const appRecords = g.appRecords ? {} : undefined;
  const titles = g.titles;
  const hypothesisLinks = g.hypothesisLinks;
  const hypothesisDecider = g.hypothesisDecider;
  // what a pick of a hypothesis in the app needs (spec 074): the agent's proposal never where no agent works
  const hypothesisPick = g.hypothesisPick ? { agent: !actsAsArchive(tree) } : undefined;
  const conflictSides = g.conflictSides;
  // …and a child's parents, a person removed on one side, for an app that decides them itself (spec 174 U3)
  const decideHere = conflictSides && g.decideHere;
  // …and why, who and when each conflict was decided, for an app that decides a conflict between sources (spec 177)
  const decideClaims = g.decideClaims ? { agent: !actsAsArchive(tree) } : undefined;
  const readings = g.readings;
  // …and which sources can be read again from their original here, for an app that offers it (never in an archive)
  const shared = settings.shared()?.value;
  const original = g.readsAgain && !actsAsArchive(tree) ? (s: Source) => readsAgain(tree, shared, s) : undefined;
  // …and why a source has no image though the research has one, for an app that says so and asks for it
  const omitted = !!images && g.omitted;
  // …and the groups of surname forms and the suggestions rejected, for an app that reads them (strom sync takes them back)
  const surnameGroups = g.surnameGroups ? surnamesForExport(tree) : undefined;
  // …and the bounds of a lineage the person set, for an app that keeps them (strom sync takes them back)
  const lines = g.lines ? lineMarks(tree) : undefined;
  // …and the names of lineages given by hand (spec 207)
  const lineNamed = g.lineNames ? lineNames(tree) : undefined;
  // …and the research's place records with each fact's place pointing to its record, for an app that reads them
  const placeRecords = g.placeRecords;
  // …and where each value came from (an import, the user, the research), for an app that shows it (spec 066)
  const origins = g.origins;
  // whom a value came from: here alone, never in a file written out
  const handed = g.handed ? handedValues(tree) : undefined;
  // …and the verification of facts against their originals, for an app that shows it (spec 065)
  const verify = g.verify ? verifyMarks(tree) : undefined;
  // …and the research in its table: each person's places among the lines, what waits outside, who it added
  const table = g.table ? tableMarks(tree) : undefined;
  // …and each source's location field by field (folio, image, the rest), for an app that reads them
  const sourceFields = g.sourceFields;
  // …and the user's main citation of a fact with the events each source records, for an app that reads them (spec 095)
  const nameStatus = g.nameStatus;
  const mainCitations = g.mainCitations;
  const left = {
    head: h,
    level: set?.quality ?? LEVELS[1]!.name,
    sources: images ? tree.list<Source>("source").flatMap((s) => (s.retracted ? [] : [{ source: s, omitted: images.omitted(s) }])).filter((x): x is LeftOut => !!x.omitted) : [],
  };
  const offered = opens ? ask.links : [];
  // the images by reference: each kept by its content's hash as the file names it (the same bytes the file would carry)
  const named = new Set<string>();
  const imageRef = ask.images === "ref" ? (jpeg: Uint8Array) => {
    const sha = putImage(root, jpeg);
    named.add(sha);
    return sha;
  } : undefined;
  const appMedia = ask.media ? { places: treeMedia(tree.list<Input>("input"), (id) => tree.get(id)), fileOf: appMediaOf(root, shared, ask.images === "ref") } : undefined;
  const text = exportGedcom(tree, { for: "strom", ...(imageRef ? { imageRef } : {}), ...(appMedia ? { appMedia } : {}), ...(h ? { head: h } : {}), ...(surnameGroups ? { surnameGroups } : {}), ...(lines ? { lines } : {}), ...(lineNamed ? { lineNames: lineNamed } : {}), ...(placeRecords ? { placeRecords } : {}), ...(origins ? { origins } : {}), ...(handed ? { handed } : {}), ...(verify ? { verify } : {}), ...(table ? { table } : {}), ...(sourceFields ? { sourceFields } : {}), ...(mainCitations ? { mainCitations } : {}), ...(nameStatus ? { nameStatus } : {}), ...(images ? { excerpts: images.of } : {}), ...(opens ? { clips: true, research: true } : {}), ...(edges ? { edges } : {}), ...(storyDrafts ? { storyDrafts } : {}), ...(coupleResi ? { coupleResi } : {}), ...(sourceReads ? { sourceReads } : {}), ...(confirms ? { confirms } : {}), ...(factStatus ? { factStatus } : {}), ...(archive ? { archive } : {}), ...(turnsExcerpts ? { turnsExcerpts } : {}), ...(noCouple ? { noCouple } : {}), ...(marriageOrder ? { marriageOrder } : {}), ...(houses ? { houses } : {}), ...(appRecords ? { appRecords } : {}), ...(titles ? { titles } : {}), ...(hypothesisLinks ? { hypothesisLinks } : {}), ...(hypothesisDecider ? { hypothesisDecider } : {}), ...(hypothesisPick ? { hypothesisPick } : {}), ...(conflictSides ? { conflictSides } : {}), ...(decideHere ? { decideHere } : {}), ...(decideClaims ? { decideClaims } : {}), ...(readings ? { readings } : {}), ...(original ? { original } : {}), ...(omitted ? { omitted: images.omitted } : {}), ...(offered.length ? { links: offered, ...(linkScheme(env) !== LINK_SCHEME ? { linkScheme: linkScheme(env) } : {}) } : {}) }).text;
  // its bytes in a buffer of their own: handed to the bridge's thread without a copy
  const bytes = Buffer.from(new ArrayBuffer(Buffer.byteLength(text)));
  bytes.write(text);
  // what it took: its records (each line of level 0 but the head and the end) and images, those left for later
  let records = 0;
  for (let i = text.indexOf("\n0 @"); i >= 0; i = text.indexOf("\n0 @", i + 4)) records++;
  // what came after the new images, for the next one's time
  const ended = performance.now();
  if (images) lastTailMs = ended - afterImages;
  const made = { ms: Math.round(ended - started), records, images: images?.report.excerpts ?? 0, later: images?.report.later.length ?? 0, ...(images?.report.unreadable.length ? { unreadable: images.report.unreadable.map((x) => `${x.source} ${x.media} (${x.why})`) } : {}), ...(images ? { imagesMs: Math.round(afterImages - started) } : {}) };
  return { head: h, version: version ?? "", links: offered.join(" "), bytes, left, ...(imageRef ? { images: [...named].sort(idOrder) } : {}), made };
}

/**
 * What the app is given of a record of its tree (spec 108): its working copy (or file) by its hash — the bridge gives
 * the bytes (POST /images, GET /image/<sha>) — or in the file as a data URL; none: its name alone (originalOnly).
 */
export function appMediaOf(root: string, shared: string | undefined, byRef: boolean): (rec: Input) => AppMediaFile | undefined {
  return (rec) => {
    const copy = servedCopy(root, shared, rec);
    if (!copy) return undefined;
    if (byRef) return { ref: copy.sha, mime: copy.mime, bytes: copy.bytes, ...(copy.width ? { width: copy.width, height: copy.height! } : {}) };
    try {
      return { data: `data:${copy.mime};base64,${fs.readFileSync(copy.file).toString("base64")}`, mime: copy.mime };
    } catch {
      return undefined;
    }
  };
}

/**
 * What a tree's file for the app is made by beyond the research's head: the app's version, the links offered, this
 * strom, and what of this computer changes it (the images' settings and folder, the link scheme, the copy of the app,
 * a research acting as an archive). Two asks of one variant at one head get the same file.
 */
export function gedVariant(root: string, env: Env, version: string | undefined, links: string, images: GedImages = "data", media = false): string {
  const tree = Tree.open(root, env);
  const settings = new Settings(env, {});
  // the images by reference: a variant of its own (its own ETag); the file with them in it as before (its ETag kept)
  return JSON.stringify({ strom: VERSION, app: gedGatesKey(settings, version), links, excerpts: settings.excerpts(tree.config), shared: settings.shared()?.value ?? "", scheme: linkScheme(env), copy: stromAppUrl(settings), archive: actsAsArchive(tree), ...(images === "ref" ? { images } : {}), ...(media ? { media: "app" } : {}) });
}

/**
 * Where the bridge keeps the last file it made of each variant (.strom/cache/live-ged): it outlives the bridge (a
 * restart, a newer strom's bridge taking over), and a research that did not change is never made again for it — a
 * large one takes long (found 2026-11-09: a minute of a research of 30,000 images, at each opening of the app).
 */
export function gedStoreDir(root: string): string {
  return path.join(root, ".strom", "cache", "live-ged");
}

/**
 * The variants kept on disk (each about the size of its file): the newest, the rest go — three, so that an app loading
 * the images by reference keeps its file and the whole one it falls back to beside the file of another window.
 */
const STORED_VARIANTS = 3;

/** What is kept beside a stored file: its variant, head, size, and the excerpts it left out (by their sources' IDs). */
interface GedStamp {
  variant: string;
  head: string;
  version: string;
  links: string;
  bytes: number;
  left: { head: string; level: string; sources: { id: string; omitted: ExcerptOmitted }[] };
  /** A file with its images by reference: the hashes of those it names (kept while the file is). */
  images?: string[];
}

const storedName = (variant: string) => crypto.createHash("sha256").update(variant).digest("hex").slice(0, 16);

/** A file written whole or not at all (beside it, then put in its place). */
async function writeWhole(file: string, data: string | Uint8Array): Promise<void> {
  const part = `${file}.${process.pid}.part`;
  ready(part);
  await fs.promises.writeFile(part, data);
  await fs.promises.rename(part, file);
}

/** A file kept on disk by its stamp: whose strom made it (none: not whole), when, whether it names its images. */
interface Stored {
  name: string;
  strom: string | undefined;
  at: number;
  images: boolean;
}

/** The files kept on disk, each by its stamp (`but`: one left out). */
async function storedStamps(dir: string, but?: string): Promise<Stored[]> {
  const out: Stored[] = [];
  let files: string[];
  try {
    files = await fs.promises.readdir(dir);
  } catch {
    return out;
  }
  for (const f of files) {
    const name = /^([0-9a-f]{16})\.json$/.exec(f)?.[1];
    if (!name || name === but) continue;
    try {
      const file = path.join(dir, f);
      const was = JSON.parse(await fs.promises.readFile(file, "utf8")) as GedStamp;
      out.push({ name, strom: (JSON.parse(was.variant) as { strom?: string }).strom, at: (await fs.promises.stat(file)).mtimeMs, images: !!was.images });
    } catch {
      out.push({ name, strom: undefined, at: -1, images: false });
    }
  }
  return out;
}

/**
 * The files of another strom to be removed, and whether this strom has a file with its images by reference of its own
 * (`now`: the one just made is). Until it has, the newest such file of another strom stays with the images it names: an
 * app that has that file loads its images from here still — a research that did not change gives it no reason to ask
 * for a new file, and the images removed at an update were never to be had again (found 2026-12-31: 2397 photos of a
 * phone). At most one set of images more is kept so.
 */
function ofOthers(stored: readonly Stored[], now = false): { gone: string[]; own: boolean } {
  const own = now || stored.some((x) => x.strom === VERSION && x.images);
  const others = stored.filter((x) => x.strom !== VERSION);
  const held = own ? undefined : others.filter((x) => x.images).sort((a, b) => b.at - a.at)[0];
  return { gone: others.filter((x) => x !== held).map((x) => x.name), own };
}

const dropStored = async (dir: string, name: string): Promise<void> => {
  for (const ext of ["json", "ged"]) await fs.promises.rm(path.join(dir, `${name}.${ext}`), { force: true });
};

/**
 * The file made kept on disk for its variant (written whole: the file first, then its stamp); the other variants beyond
 * the newest STORED_VARIANTS, and those of another strom (ofOthers), go.
 */
export async function storeGed(root: string, variant: string, made: GedMade): Promise<void> {
  const dir = gedStoreDir(root);
  await fs.promises.mkdir(dir, { recursive: true });
  const name = storedName(variant);
  const stamp: GedStamp = {
    variant,
    head: made.head,
    version: made.version,
    links: made.links,
    bytes: made.bytes.length,
    left: { head: made.left.head, level: made.left.level, sources: made.left.sources.map((x) => ({ id: x.source.id, omitted: x.omitted })) },
    ...(made.images ? { images: made.images } : {}),
  };
  await writeWhole(path.join(dir, `${name}.ged`), made.bytes);
  await writeWhole(path.join(dir, `${name}.json`), JSON.stringify(stamp));
  // the variants kept: this one and the newest others of this strom
  const stored = await storedStamps(dir, name);
  const { gone, own } = ofOthers(stored, !!made.images);
  const older = stored.filter((x) => x.strom === VERSION).sort((a, b) => b.at - a.at).slice(STORED_VARIANTS - 1);
  for (const x of [...gone, ...older.map((x) => x.name)]) await dropStored(dir, x);
  // a part left by a bridge that ended under it
  for (const f of await fs.promises.readdir(dir)) if (f.endsWith(".part")) {
    const at = (await fs.promises.stat(path.join(dir, f)).catch(() => undefined))?.mtimeMs;
    if (at !== undefined && Date.now() - at > 3600_000) await fs.promises.rm(path.join(dir, f), { force: true });
  }
  // the images no kept file names any more (and not named within the hour) go
  if (own) await sweepImages(root, await keptImages(root));
}

/** The hashes of the images the files kept on disk name (those with the images by reference). */
export async function keptImages(root: string): Promise<Set<string>> {
  const dir = gedStoreDir(root);
  const keep = new Set<string>();
  let files: string[];
  try {
    files = await fs.promises.readdir(dir);
  } catch {
    return keep;
  }
  for (const f of files) {
    if (!/^[0-9a-f]{16}\.json$/.test(f)) continue;
    try {
      for (const sha of (JSON.parse(await fs.promises.readFile(path.join(dir, f), "utf8")) as GedStamp).images ?? []) keep.add(sha);
    } catch {
      // not whole: its images go once nothing else names them
    }
  }
  return keep;
}

/**
 * How big the tree's file for the app was when last made (the newest variant this strom keeps on disk), and at which
 * head — a device says it before it downloads the tree (spec 094 K3.13); none: never made here yet.
 */
export async function gedSizeKnown(root: string): Promise<{ bytes: number; head: string } | undefined> {
  const dir = gedStoreDir(root);
  let files: string[];
  try {
    files = await fs.promises.readdir(dir);
  } catch {
    return undefined;
  }
  let best: { at: number; bytes: number; head: string } | undefined;
  for (const f of files) {
    if (!/^[0-9a-f]{16}\.json$/.test(f)) continue;
    try {
      const file = path.join(dir, f);
      const stamp = JSON.parse(await fs.promises.readFile(file, "utf8")) as GedStamp;
      if ((JSON.parse(stamp.variant) as { strom?: string }).strom !== VERSION || typeof stamp.bytes !== "number") continue;
      const at = (await fs.promises.stat(file)).mtimeMs;
      if (!best || at > best.at) best = { at, bytes: stamp.bytes, head: stamp.head };
    } catch {
      // not whole: another one says it
    }
  }
  return best ? { bytes: best.bytes, head: best.head } : undefined;
}

/**
 * The files kept on disk by another strom (its bridge gone, never given again): removed, and the images none names —
 * but the last one with its images by reference, and the images, only once this strom has such a file (ofOthers).
 */
export async function tidyStoredGeds(root: string): Promise<void> {
  const dir = gedStoreDir(root);
  const { gone, own } = ofOthers(await storedStamps(dir));
  for (const x of gone) await dropStored(dir, x);
  if (own) await sweepImages(root, await keptImages(root));
}

/**
 * The file kept on disk for a variant: of that head (`head`), or the last one made whatever its head (none: nothing
 * kept, kept by another strom, or not whole). Its excerpts left out told by the research as it is now.
 */
export async function storedGed(root: string, env: Env, variant: string, head?: string): Promise<GedMade | undefined> {
  const dir = gedStoreDir(root);
  const name = storedName(variant);
  try {
    const stamp = JSON.parse(await fs.promises.readFile(path.join(dir, `${name}.json`), "utf8")) as GedStamp;
    if (stamp.variant !== variant || (head !== undefined && stamp.head !== head)) return undefined;
    const bytes = await fs.promises.readFile(path.join(dir, `${name}.ged`));
    if (bytes.length !== stamp.bytes) return undefined;
    const tree = Tree.open(root, env);
    const sources = stamp.left.sources.flatMap((x) => {
      const source = tree.get<Source>(x.id);
      return source ? [{ source, omitted: x.omitted }] : [];
    });
    return { head: stamp.head, version: stamp.version, links: stamp.links, bytes, left: { head: stamp.left.head, level: stamp.left.level, sources }, ...(stamp.images ? { images: stamp.images } : {}) };
  } catch {
    return undefined;
  }
}

/**
 * One source's excerpts for the app: as its file would carry them (turned for an app that does not turn them), at the
 * research's quality or the one asked for, never made smaller for a limit. Made for `budgetMs` at most: the rest later
 * (202, asked again — the made ones come from the cache).
 */
export function excerptAnswer(ask: ExcerptAsk): Answer {
  const { root, env, version, id, clip } = ask;
  if (!/^S\d{1,9}$/.test(id)) return { code: 400, body: refusal("GET /excerpt/S… (a source of the research)", "source.id", { source: id.slice(0, 32) }) };
  if (clip !== undefined && clip !== INPUT_MARK && !/^c[0-9a-f]{10}$/.test(clip)) return { code: 400, body: refusal("?clip=<the excerpt's mark, _STROM_CLIP>", "excerpt.mark", { clip: clip.slice(0, 32) }) };
  const tree = Tree.open(root, env);
  const s = tree.get<Source>(id);
  if (!s || s.type !== "source") return { code: 404, body: refusal(`the research has no source ${id}`, "source.unknown", { source: id }) };
  if (s.retracted || s.mergedInto) {
    // merged into another: where it went (that one as it is now)
    let to = s.mergedInto ? tree.get<Source>(s.mergedInto) : undefined;
    for (let hops = 0; to?.mergedInto && hops < 10; hops++) to = tree.get<Source>(to.mergedInto) ?? to;
    return { code: 410, body: { ...refusal(`the source ${id} was taken back`, "source.retracted", { source: id }), ...(to && !to.retracted ? { movedTo: to.id } : {}) } };
  }
  const marks = excerptMarks(s);
  if (clip && !marks.includes(clip)) return { code: 404, body: refusal(`the source ${id} has no excerpt ${clip}`, "excerpt.unknown", { source: id, clip }) };
  const settings = new Settings(env, {});
  // a level this strom does not know (a newer app's) is no refusal: the research's quality, said in the answer
  const level = excerptLevel(ask.level) ?? excerptLevel(settings.excerpts(tree.config).quality) ?? LEVELS[1]!;
  const shared = settings.shared()?.value;
  const got = shared || !s.clips?.length ? sourceExcerpts(tree, shared ?? "", s, { level, clip, budgetMs: ask.budgetMs }) : { excerpts: [], missing: clip ? [clip] : marks, unreadable: [], later: [] };
  if (got.later.length) return { code: 202, body: { later: true, source: id, made: got.excerpts.length, left: got.later.length } };
  const turns = appTurnsExcerpts(settings, version);
  const each = !clip && got.excerpts.length > ask.atOnce;
  const scans = scanPages(tree);
  const excerpts = got.excerpts.map(({ excerpt, region }) => {
    const e = turns ? excerpt : turned(excerpt);
    const original = tree.get<Media | Input>(e.media);
    const page = scans.excerpt(e.url, e.media, s);
    return {
      clip: e.clip,
      ...(original?.sha ? { sha: original.sha } : {}),
      ...(region ? { region } : {}),
      ...(e.orient ? { orient: e.orient } : {}),
      width: e.width,
      height: e.height,
      mime: "image/jpeg",
      bytes: e.jpeg.length,
      ...(page ? { url: page } : {}),
      ...(each ? {} : { dataUrl: dataUrl(e) }),
    };
  });
  return { code: 200, body: { source: id, level: level.name, excerpts, missing: got.missing, ...(got.unreadable.length ? { unreadable: got.unreadable } : {}), ...(each ? { each: true } : {}) } };
}

/** strom's fixes of a research for the app (GET /fixes): who asks, and what they are told. */
export type FixesAsk = { root: string; env: Env };
/** The fixes found, as JSON, and the stamp of what they were found by (`fixesStamp`, the archive or not). */
export type FixesMade = { key: string; text: string };

/** What a thread is asked to do (liveged-worker.ts). */
export type Job = { job: "ged"; ask: GedAsk } | { job: "excerpt"; ask: ExcerptAsk } | { job: "fixes"; ask: FixesAsk } | { job: "widget"; ask: WidgetAsk };
/** What it says back: what it made, or why it could not. */
export type Done = { ok: true; made: GedMade | { code: number; text: string } | FixesMade | WidgetTree | null } | { ok: false; message: string; stack?: string };
/** The overview of a research for the desktop's widget (core/widget.ts widgetTree), as its bridge runs. */
export type WidgetAsk = { root: string; env: Env; now: number };

/** Where the thread's code is: next to this file, the same kind (the sources run as .ts, the package as .js). */
const WORKER = new URL(`./liveged-worker${path.extname(fileURLToPath(import.meta.url))}`, import.meta.url);

/** The threads at work now (ended with the bridge). */
const running = new Set<Worker>();

/**
 * The bridge's threads that stay (K063: a new thread for each job loaded strom's code anew each time — a CPU's second
 * or two, every minute with the widget): one for the tree for the app, one for the rest (the widget, the fixes, the
 * excerpts) — the tree after a commit came while the widget's overview of the same commit was made, on a thread of its
 * own that read the whole research anew (K071: what a thread that stays read before is read again only where it
 * changed, core/json.ts keepReads). One job at a time on each. While it works, the widget's overview and the fixes wait
 * for it (1225: on a thread of their own they read the whole research from nothing, a dozen such threads in ten minutes
 * while agents wrote, the widget a hundred seconds); the excerpts the person looks at (one source read) and another
 * tree come on a thread of their own, as does a job for other settings (env). It fails or ends: the jobs on it fail,
 * the next one starts another.
 */
type Staying = { w: Worker; env: string; busy: boolean; next: number; waiting: Map<number, { resolve: (d: Done & { ok: true }) => void; reject: (e: Error) => void }> };
type Lane = "ged" | "other";
const stays = new Map<Lane, Staying>();

const laneOf = (job: Job): Lane => (job.job === "ged" ? "ged" : "other");

/** Every thread at work ended (the bridge ends: nothing it made is wanted any more). */
export function endWork(): void {
  for (const w of running) void w.terminate();
  running.clear();
  stays.clear();
}

/** How many threads were started for jobs (the bridge's log, tests). */
export let threadsStarted = 0;

function envOf(job: Job): Record<string, string> {
  return Object.fromEntries(Object.entries(job.ask.env).filter((e): e is [string, string] => typeof e[1] === "string"));
}

/** Whether a job waits for the thread that stays while it works (what nobody looks at yet, and what reads it all). */
const waitsFor = (job: Job): boolean => job.job === "widget" || job.job === "fixes";

/** The job's thread that stays, started when there is none (none: it is busy, or made for other settings). */
function stayingFor(job: Job): Staying | undefined {
  const env = envOf(job);
  const sig = JSON.stringify(env);
  const lane = laneOf(job);
  const had = stays.get(lane);
  if (had) return had.env === sig && (!had.busy || waitsFor(job)) ? had : undefined;
  const w = new Worker(WORKER, { workerData: { stays: true }, env });
  threadsStarted++;
  running.add(w);
  const s: Staying = { w, env: sig, busy: false, next: 1, waiting: new Map() };
  const fail = (e: Error) => {
    for (const p of s.waiting.values()) p.reject(e);
    s.waiting.clear();
    if (stays.get(lane) === s) stays.delete(lane);
  };
  w.on("message", (m: { id: number; done: Done }) => {
    const p = s.waiting.get(m.id);
    s.waiting.delete(m.id);
    s.busy = s.waiting.size > 0;
    // idle: nothing holds the process for it (a job asked holds it till its answer, as a thread of its own did)
    if (!s.busy) w.unref();
    if (!p) return;
    if (m.done.ok) p.resolve(m.done);
    else p.reject(Object.assign(new Error(m.done.message), m.done.stack ? { stack: m.done.stack } : {}));
  });
  w.once("error", (e) => fail(e));
  w.once("exit", (code) => {
    running.delete(w);
    fail(new Error(`the thread making it ended (${code}) without a word`));
  });
  // nothing to wait for while it has no job (after its listeners: one added later holds the process again)
  w.unref();
  stays.set(lane, s);
  return s;
}

/** One job on a thread: the one that stays when it is free or worth waiting for, else one of its own: what it made, or an error. */
function onThread(job: Job): Promise<Done & { ok: true }> {
  const s = stayingFor(job);
  if (s) {
    return new Promise((resolve, reject) => {
      const id = s.next++;
      s.waiting.set(id, { resolve, reject });
      s.busy = true;
      s.w.ref();
      s.w.postMessage({ id, job });
    });
  }
  return new Promise((resolve, reject) => {
    let said = false;
    const w = new Worker(WORKER, { workerData: job, env: envOf(job) });
    threadsStarted++;
    running.add(w);
    // nothing to wait for once the bridge ends
    w.unref();
    w.once("message", (done: Done) => {
      said = true;
      if (done.ok) resolve(done);
      else reject(Object.assign(new Error(done.message), done.stack ? { stack: done.stack } : {}));
    });
    w.once("error", (e) => {
      said = true;
      reject(e);
    });
    w.once("exit", (code) => {
      running.delete(w);
      if (!said) reject(new Error(`the thread making it ended (${code}) without a word`));
    });
  });
}

/** The tree's file made on a thread of its own. */
export async function gedOnThread(ask: GedAsk): Promise<GedMade> {
  const done = await onThread({ job: "ged", ask });
  const made = done.made as GedMade;
  // a buffer came over as its bytes (Uint8Array)
  return { ...made, bytes: Buffer.from(made.bytes.buffer, made.bytes.byteOffset, made.bytes.byteLength) };
}

/**
 * strom's fixes of a research found on a thread of its own (they read every person, source and reading: seconds on a
 * large research, after each of its commits, as the app asks for them at each new head — found 2026-11-04).
 */
export async function fixesOnThread(ask: FixesAsk): Promise<FixesMade> {
  return (await onThread({ job: "fixes", ask })).made as FixesMade;
}

/** strom's fixes of a research for the app, found here: the stamp they are found by, and what they say. */
export async function fixesHere(ask: FixesAsk): Promise<FixesMade> {
  const m = await import("../commands/fixchecks.ts");
  const tree = Tree.open(ask.root, ask.env);
  const settings = new Settings(ask.env, {});
  const archive = actsAsArchive(tree);
  const key = `${m.fixesStamp(tree, m.fixEnvOf(settings, ask.env, tree))}|${archive}`;
  return { key, text: JSON.stringify(m.fixesForApp(tree, settings, ask.env, { archive })) };
}

/** The widget's overview of a research worked out on a thread of its own (undefined: an archive, nothing to show). */
export async function widgetOnThread(ask: WidgetAsk): Promise<WidgetTree | undefined> {
  return ((await onThread({ job: "widget", ask })).made as WidgetTree | null) ?? undefined;
}

/** The widget's overview of a research, worked out here (the thread's part). */
export async function widgetHere(ask: WidgetAsk): Promise<WidgetTree | null> {
  const { widgetTree } = await import("./widget.ts");
  return widgetTree(ask.root, ask.env, { running: true, now: ask.now }) ?? null;
}

/** One source's excerpts made on a thread of its own: the status and the JSON text. */
export async function excerptOnThread(ask: ExcerptAsk): Promise<{ code: number; text: string }> {
  const done = await onThread({ job: "excerpt", ask });
  return done.made as { code: number; text: string };
}
