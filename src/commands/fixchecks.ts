// Checks of strom's fixes (strom fixes): a fix of strom's holds from then on — what was done before it stays as it was.
// A check finds in the research's own data, free (no agent, no network), what a fix left behind there, says what it
// is and what setting it right would do, and keeps the person's decision with the research (strom.json "fixes", for
// every computer it goes to). Setting it right that costs (a reading again) only a person starts, in their terminal.
// A check is one entry of FIX_CHECKS: its id, the version that fixed it, what it finds and what sets it right.
// Not only a fix: another model or agent reading now (new-model) offers what earlier readings left open to be read
// again with it — once for each agent and model.

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Conflict, Family, Media, Person, Region, Source, Task, TreeConfig } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import { VERSION } from "../core/tree.ts";
import { sharperCover } from "../core/media.ts";
import { shownToFile } from "../image/image.ts";
import { mediaOrient } from "../core/views.ts";
import { keepOrients } from "../core/orients.ts";
import { fileStamp, researchStamp } from "../core/stamp.ts";
import { readJsonIfExists, writeFileAtomic } from "../core/json.ts";
import { stromLauncher } from "../core/self.ts";
import type { Env } from "../core/paths.ts";
import { median, readJournal } from "../core/readstats.ts";
import { metricsDir } from "../core/metrics.ts";
import { headCommit, runGit } from "../core/git.ts";
import { READER_MS_MAX, readExpectDefault } from "../core/live-read.ts";
import { foldText } from "../core/text.ts";
import { loadReadings, type Block, type Reading } from "./readings.ts";
import { covered, cropRegion, headImages } from "../core/readings.ts";
import { isArchive } from "../core/mode.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import type { Context } from "../cli/context.ts";
import { readerAgentOf } from "./readers.ts";
import type { Settings } from "../core/config.ts";
import { calibrationLabel } from "../core/viewsizes.ts";
import { BATCH, type Finding } from "../core/reader.ts";
import { calibrationKey, fits, keyOf, loadAliases, resolveKey, splitKey, UNKNOWN_KEY, type Aliases } from "../core/modelkey.ts";
import { sameLineNewer } from "../agents/models.ts";
import { kinship } from "../core/kin.ts";
import { listReadings, loadState, resultPath, type ReadResult } from "../core/document.ts";
import { nameRewritesDone, participantNames, type NameRewrite } from "../core/participants.ts";
import { appShapeFixes, appShapesDone, type ShapeFix } from "../core/appshapefix.ts";
import { streetPlaceFixes, streetPlacesDone, type StreetFix, type StreetLeft, type StreetTown } from "../core/streetfix.ts";
import { EDIT_DECISIONS_SINCE, editDecisionFixes, editDecisionsDone, type EditDecisionFix, type EditDecisionLeft } from "../core/editdecisionfix.ts";
import { wokenWaitFixes, wokenWaitsDone, type WokenWaitFix, type WokenWaitLeft } from "../core/wokenwaitfix.ts";
import { READERS_SINCE, readerFixes, readersDone, type ReaderFix, type ReaderKept } from "../core/readerfix.ts";
import { PROVEN_SINCE, provenDone, provenFixes, type ProvenFix, type ProvenLeft } from "../core/provenfix.ts";
import { ORIGINS_SINCE, originFixes, originsDone, type OriginMark } from "../core/originfix.ts";
import { VERIFY_SINCE, verifyDone, verifyFixes, verifyQueued, type VerifyItem } from "../core/verify.ts";
import { NAME_STATUS_SINCE, nameStatusDone, nameStatusFixes, type NameStatusFix } from "../core/namestatusfix.ts";
import { CONTACT_RESIDENCES_SINCE, contactResidenceFixes, contactResidencesDone, type ContactFix, type ContactLeft } from "../core/contactfix.ts";
import { APP_EDITS_SINCE, appEditFixes, appEditRecords, appEditsDone, type AppEditFix } from "../core/appeditfix.ts";
import { HOUSE_PEOPLE_SINCE, housePeopleDone, housePeopleFixes, type HousePeopleFix } from "../core/housepeople.ts";
import { HOUSE_NUMBERS_SINCE, houseNumberFixes, houseNumbersDone, type HouseNumberFix, type HouseNumberLeft } from "../core/housenumberfix.ts";
import { BOOK_COUNTS_SINCE, bookCountFixes, bookCountsDone, type BookCountFix } from "../core/bookcountfix.ts";
import { FACT_NUMBERS_SINCE, factNumberFixes, type FactNumberFix, type FactNumberLeft } from "../core/factnumberfix.ts";
import { IMAGE_PAGES_SINCE, imagePageFixes, imagePagesDone, type ImagePageFix, type ImagePageLeft } from "../core/imagepagefix.ts";
import { AGAIN_WAITS_SINCE, againWaitFixes, againWaitsDone, type AgainWaitFix } from "../core/againwaitfix.ts";
import { CHILD_OCCUPATIONS_SINCE, childOccupationFixes, childOccupationsDone, type ChildOccupationFix, type ChildOccupationLeft } from "../core/childoccupationfix.ts";
import { idOrder } from "../core/idorder.ts";
import { ofFolder } from "../core/remembered.ts";

/** One earlier reading of one place, to be read again. */
export interface FixItem {
  /** What it is known by: the earlier reading, the image, the place. */
  key: string;
  /** The earlier reading (its stem: strom readings <stem>). */
  reading: string;
  /** The whole image read (M…), and its book and number (B…:n). */
  media: string;
  ref?: string;
  /** The place read: fractions of the image as shown, as strom read --crop takes it (none: the whole image, a document). */
  crop?: string;
  question: string;
  context?: string;
  blind: boolean;
  /** The sharper copy a reading reads from now (M…), and its detail against the whole image (blind-reduced). */
  from?: string;
  gain?: number;
  /** The place taken from where the source's entry is on the image, not from strom's record of the reading. */
  estimated: boolean;
  /** The agent and model it was read with (new-model): its key, "unknown" where nothing says. */
  before?: string;
  /** Why it is worth reading again (new-model), the most useful first. */
  reasons?: Reason[];
  /** A source on it is of the direct line: an ancestor of the people the research is for (new-model). */
  direct?: boolean;
  /** Dates or witnesses at stake: a fact citing a source on it has a date or witnesses, a person's name or a date is uncertain. */
  facts?: boolean;
  /** Readers it takes (a document read by two: 2); else one. */
  readers?: number;
  /** A reading of a document (D…): read again as a new reading of the same pages and parts, beside it. */
  document?: { files: string[]; regions: string[]; readers: number; note?: string; persons?: string[] };
  /** Sources of the place (their entry on the image overlaps it). */
  sources: string[];
  /** Places the earlier reading of this image marked uncertain ([?]) or could not read. */
  unclear: number;
  /** When the earlier reading was. */
  at?: string;
}

export interface FixFindings {
  /** Most promising first. */
  items: FixItem[];
  /** Of them, the place known from strom's record of the reading, and taken from the source's entry (an estimate). */
  exact: number;
  estimated: number;
  /** Earlier readings that may be of it, with nothing to tell their place by. */
  unjudged: number;
  /** Earlier readings the items are of. */
  readings: number;
  /** A check that rewrites (participant-names, app-shapes, street-places, edit-decisions, woken-waits): what it would set
   * right, and how many it found it cannot. */
  rewrites?: AppEditFix[] | NameRewrite[] | ShapeFix[] | StreetFix[] | EditDecisionFix[] | WokenWaitFix[] | ReaderFix[] | ProvenFix[] | OriginMark[] | VerifyItem[] | NameStatusFix[] | ContactFix[] | HouseNumberFix[] | BookCountFix[] | AgainWaitFix[] | ChildOccupationFix[] | ImagePageFix[] | HousePeopleFix[] | FactNumberFix[];
  unsplit?: number;
  /** What it found and leaves as it is, each with why (street-places: a fact whose house says another thing; edit-decisions:
   * the user's value taken, decided again on a new source; woken-waits: taken up since). */
  left?: StreetLeft[] | EditDecisionLeft[] | WokenWaitLeft[] | ReaderKept[] | ProvenLeft[] | ContactLeft[] | HouseNumberLeft[] | ChildOccupationLeft[] | ImagePageLeft[] | FactNumberLeft[];
  /**
   * Municipalities with numbers alone after the name ("Lhota 16"), set right only once a person says for the whole
   * municipality that they are houses (street-places): counted in what waits.
   */
  towns?: StreetTown[];
  /** The agent and model reading now and those the earlier readings were read with, how many each (new-model); `newer`: the
   * model now is a newer version of the same line as each of them (agents/models.ts) — never guessed across lines. */
  models?: { now: string; before: { key: string; readings: number }[]; newer: boolean };
  /**
   * What a check applied by itself once found and set right, not undone (verify-originals: the facts it queued, in how
   * many tasks, of how many people): said by strom fixes show once nothing waits. Never counted in what waits.
   */
  done?: { count: number; records: number; people: number; at?: string; items: VerifyItem[] | OriginMark[] | AppEditFix[]; unit?: "marks" | "conflicts" };
}

/** What a check looks with: the shared folder (the images' orientation), the agent and model a reader reads with now. */
export interface FixEnv {
  shared: string | undefined;
  reader?: { agent: string; model: string | undefined };
  /** The research's readings, read once for all the checks of one look (fixStates). */
  readings?: () => Reading[];
}

/** The agent and model of strom read's readers here now, and the shared folder. */
export function fixEnv(ctx: Context, tree: Tree): FixEnv {
  return fixEnvOf(ctx.settings, ctx.env, tree);
}

/** The same without a command's context (the bridge): its settings and environment. */
export function fixEnvOf(settings: Settings, env: Env, tree: Tree): FixEnv {
  const agent = readerAgentOf(settings, env, tree);
  return { shared: settings.shared()?.value, reader: { agent, model: settings.models(agent, tree.config).vision } };
}

export interface FixCheck {
  id: string;
  /** The strom version that fixed it. */
  since: string;
  /** Setting it right costs: readers read again. */
  paid: boolean;
  /**
   * How it is set right: read again, as the earlier reading asked (blind-reduced: from the sharper copy); or rewritten
   * by rules, free, at once, also in an archive, and undone the same way (participant-names, app-shapes: strom fixes undo).
   */
  remedy: "read-again" | "rewrite";
  /** What it counts: places on images, readings (each read again whole: all its images, a document), participants,
   * what a sync wrote (app-shapes: conflicts, facts, dates), facts (street-places), conflicts (edit-decisions) or tasks
   * (woken-waits). */
  unit: "place" | "reading" | "participant" | "finding" | "fact" | "conflict" | "task" | "source" | "name" | "book";
  /**
   * What it sets right is of an agent's work (edit-decisions, woken-waits): never offered where nobody researches (an
   * archive, a research waiting for its agent — nothing of an agent said there), though it rewrites by rules.
   */
  agentWork?: true;
  /** The phrases of the task where a reading again differs (core/phrases.ts): fix.reread, fix.model (read-again only). */
  phrases?: "fix.reread" | "fix.model";
  detect(tree: Tree, env: FixEnv): FixFindings;
  /** Where its decision is kept in strom.json "fixes" (new-model: once for each agent and model): else its id. */
  decisionKey?(tree: Tree, env: FixEnv): string;
  /** A check that rewrites: how many of what it set right are still as it left them (strom fixes undo puts them back). */
  applied?(tree: Tree): number;
}

/** A decision about a check, kept in strom.json: the person's no (left as it is), or set right. */
export interface FixDecision {
  decision: "declined" | "fixed";
  at: string;
  /** The strom it was decided with. */
  version: string;
  /** Declined by putting back what it had set right (strom fixes undo), not left as it was from the start. */
  undone?: true;
}

export type FixStateName = "pending" | "declined" | "fixed" | "nothing";

export interface FixState {
  check: FixCheck;
  /** Where its decision is kept (strom.json "fixes"). */
  key: string;
  found: FixFindings;
  decision?: FixDecision;
  state: FixStateName;
}

// ── the first check: a blind reading of a crop read from the whole image, reduced ───────────────────────────────

/**
 * Until 1.19.0-beta.2 (17db636) strom read --crop read a crop of a whole image from the whole image although a part
 * of it fetched sharper held the place: the readers (blind ones above all, the check of what the researcher read) saw
 * it reduced. When a reading began after this, strom read it from the sharper part.
 */
export const BLIND_REDUCED_FIXED_AT = "2026-10-21T13:42:49Z";
/** A view made for a reader this long before its reader began belongs to its reading. */
const VIEW_BEFORE_MS = 30 * 60_000;
const VIEW_AFTER_MS = 2 * 60_000;
/** strom makes a reader's views before it begins it: of a reader whose own start is known, only those (ms rounding). */
const VIEW_EXACT_MS = 100;
/** Views of one reading are made within moments of each other. */
const VIEW_CLUSTER_MS = 10_000;
/** A later reading from a sharper copy that covers this much of a place has read it again. */
const COVERED = 0.8;
/** A reading of so many images at most is one of single entries (an estimate of its crop is taken only for it). */
const FEW_IMAGES = 3;

interface ViewRec {
  t: number;
  key: string;
  region: Region;
  W: number;
  H: number;
  orient?: number;
}

const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

const cropText = (r: Region) => [r.x, r.y, r.w, r.h].map((v) => Number(v.toFixed(4))).join(",");

/** The uncertain and illegible places of a reader's block. */
export function unclearOf(b: Pick<Finding, "entries" | "illegible" | "text">): number {
  return (b.text.match(/\[\?\]/gu)?.length ?? 0) + (b.illegible?.length ?? 0);
}

/**
 * When each report under notes/readings came into the research (git), by its file name — asked once, only when needed.
 * Kept with the commit it was told at (.strom/cache/readings-added.json) and only the commits since asked for: the whole
 * history of a long research takes git ten seconds and more, after every commit again. A history written anew (that commit
 * no more in it) is asked for whole.
 */
export function addedTimes(tree: Pick<Tree, "root" | "dryRun">): Map<string, number> {
  const { root } = tree;
  const file = path.join(root, ".strom", "cache", "readings-added.json");
  const now = headCommit(root);
  let kept: { v: number; head: string; times: Record<string, number> } | undefined;
  try {
    const k = readJsonIfExists<NonNullable<typeof kept>>(file);
    if (k?.v === 1 && /^[0-9a-f]{40,64}$/u.test(k.head) && k.times && typeof k.times === "object" && Object.values(k.times).every(Number.isFinite)) kept = k;
  } catch {
    // unreadable: the whole history asked for
  }
  if (kept && kept.head === now) return new Map(Object.entries(kept.times));
  if (kept && (!now || runGit(root, ["merge-base", "--is-ancestor", kept.head, now]).status !== 0)) kept = undefined;
  const r = runGit(root, ["log", "--diff-filter=A", "--format=@%cI", "--name-only", ...(kept ? [`${kept.head}..${now}`] : now ? [now] : []), "--", "notes/readings"]);
  if (r.status !== 0) return new Map();
  const out = new Map<string, number>();
  let t = NaN;
  for (const line of r.stdout.split("\n")) {
    if (line.startsWith("@")) t = Date.parse(line.slice(1));
    // (newest first: a report added twice is as old as its first time)
    else if (line.trim() && Number.isFinite(t)) out.set(path.basename(line.trim(), ".md"), t);
  }
  for (const [name, at] of Object.entries(kept?.times ?? {})) out.set(name, at);
  if (now && !tree.dryRun) {
    try {
      writeFileAtomic(file, JSON.stringify({ v: 1, head: now, times: Object.fromEntries(out) }));
    } catch {
      // a read-only folder: the file is only a help
    }
  }
  return out;
}

/**
 * The question a place is read again with where its earlier reading kept none (a report of an older tool brought in, a
 * report a reader wrote whole in its own words): the whole of what is there, as a document is read — strom read asks
 * a question always, an empty one is refused.
 */
export const AGAIN_QUESTION = "Transcribe every entry here completely, as written: names, dates, houses, relations, witnesses; mark what is uncertain with [?]";

/** The question an earlier reading is read again with: its own, else the whole of what is there (AGAIN_QUESTION). */
const againQuestion = (r: Pick<Reading, "question">): string => r.question?.trim() || AGAIN_QUESTION;

/**
 * The readings a fix itself made — each a reading again of an earlier one, held against it (a task where they differ):
 * said in its head or its result ("Again:", since 1.38.0), else, of an older strom, the newer reading a fix's task holds
 * against an earlier one. Never offered by a fix again: the task compares them, and a fix reading it once more would feed
 * the next one.
 */
export function fixReadings(tree: Tree, readings: Reading[]): Set<string> {
  const out = new Set<string>(readings.filter((r) => r.again).map((r) => r.stem));
  // when each was read: its day (in its name — a file's time is the clone's on another computer), then its file's time
  const when = new Map<string, [string, number]>(readings.map((r) => [r.stem, [r.stem.slice(0, 10), r.mtime]]));
  for (const d of listReadings(tree.root)) {
    const r = loadDocResult(tree.root, d.id);
    if (r?.again) out.add(d.id);
    when.set(d.id, [`${d.id.slice(1, 5)}-${d.id.slice(5, 7)}-${d.id.slice(7, 9)}`, Number(d.id.slice(9, 15))]);
  }
  const later = (x: string, y: string) => when.get(y)![0].localeCompare(when.get(x)![0]) || when.get(y)![1] - when.get(x)![1];
  const word = /[\p{L}\p{N}-]+/gu;
  for (const t of tree.list<Task>("task")) {
    if (!(t as Task & { origin?: string }).origin?.startsWith("fix:")) continue;
    // the readings it names (the earlier one and the new one): the newer is the fix's
    const named = [...new Set(`${t.what ?? ""} ${t.doneWhen ?? ""}`.match(word) ?? [])].filter((w) => when.has(w));
    if (named.length < 2) continue;
    out.add(named.sort(later)[0]!);
  }
  return out;
}

function blindReducedDetect(tree: Tree, env: FixEnv): FixFindings {
  const use = useOf(tree);
  const shared = env.shared;
  const media = tree.list<Media>("media");
  const byId = new Map(media.map((m) => [m.id, m]));
  const sources = tree.list<Source>("source").filter((s) => !s.retracted);
  const readings = env.readings?.() ?? loadReadings(tree);
  // when each reading began (its readers, this computer)
  const began = new Map<string, number>();
  const capOf = new Map<string, number>();
  // when the reader of each image of a reading began, and every reader's start of an image (any reading)
  const beganImage = new Map<string, number>();
  const startsOf = new Map<string, number[]>();
  for (const r of readJournal(path.join(metricsDir(tree.root), "readers.jsonl"))) {
    if (r.kind !== "read" || typeof r.reader !== "string" || typeof r.at !== "string") continue;
    const stem = r.reader.replace(/^read-/u, "").replace(/-\d+$/u, "");
    const t = Date.parse(r.at) - (num(r.wallMs) ?? num(r.ms) ?? 0);
    if (Number.isFinite(t) && t < (began.get(stem) ?? Infinity)) began.set(stem, t);
    if (num(r.cap)) capOf.set(stem, num(r.cap)!);
    if (!Number.isFinite(t)) continue;
    // the images it read (an older strom's record: those its reading is named after)
    for (const id of Array.isArray(r.imageIds) ? r.imageIds : (stem.match(/M\d+/gu) ?? [])) {
      if (typeof id !== "string") continue;
      const k = `${stem}|${id}`;
      if (t < (beganImage.get(k) ?? Infinity)) beganImage.set(k, t);
      startsOf.set(id, [...(startsOf.get(id) ?? []), t]);
    }
  }
  // the views made for readers (this computer): a crop, the image it is of, when
  const views = new Map<string, ViewRec[]>();
  const viewsFile = path.join(tree.root, ".strom", "views", "views.jsonl");
  if (fs.existsSync(viewsFile))
    for (const v of readJournal(viewsFile)) {
      if (v.reader !== 1 || (v.kind !== "crop" && v.kind !== "split") || typeof v.key !== "string") continue;
      const reg = v.region as Region | undefined;
      const W = num(v.W);
      const H = num(v.H);
      const t = typeof v.at === "string" ? Date.parse(v.at) : NaN;
      if (!reg || !W || !H || !Number.isFinite(t)) continue;
      const list = views.get(v.key) ?? [];
      list.push({ t, key: v.key, region: reg, W, H, ...(num(v.orient) ? { orient: num(v.orient)! } : {}) });
      views.set(v.key, list);
    }
  let added: Map<string, number> | undefined;
  const timeOf = (r: Reading): number | undefined => {
    const b = began.get(r.stem);
    if (b !== undefined) return b;
    added ??= addedTimes(tree);
    const times = r.reports.map((n) => added!.get(n)).filter((t): t is number => t !== undefined);
    return times.length ? Math.min(...times) : undefined;
  };
  /**
   * The views of one reading of an image: those made last before its reader began, within moments of each other —
   * never those of another reader of the same image (made before it began). Its reader's own start unknown here and
   * views of more than one moment near: which it read is not sure (an estimate).
   */
  const viewsOf = (stem: string, key: string, t: number): { views: ViewRec[]; estimated: boolean } => {
    const own = beganImage.get(`${stem}|${key}`);
    const at = own ?? t;
    const others = (startsOf.get(key) ?? []).filter((s) => s !== own);
    const after = Math.min(at + (own !== undefined ? VIEW_EXACT_MS : VIEW_AFTER_MS), ...others.filter((s) => s > at));
    const before = Math.max(at - VIEW_BEFORE_MS, ...others.filter((s) => s < at));
    const near = (views.get(key) ?? []).filter((v) => v.t > before && v.t <= after);
    if (!near.length) return { views: [], estimated: false };
    const last = Math.max(...near.map((v) => v.t));
    const cluster = near.filter((v) => v.t >= last - VIEW_CLUSTER_MS);
    return { views: cluster, estimated: own === undefined && cluster.length < near.length };
  };
  // places read again from a sharper copy since (a later reading): by whole image, fractions as the file lies
  const readSharper = new Map<string, { t: number; r: Region }[]>();
  const sharperRead = (whole: string, t: number, r: Region) => readSharper.set(whole, [...(readSharper.get(whole) ?? []), { t, r }]);
  const raw: (FixItem & { t: number; fileRegion: Region })[] = [];
  let unjudged = 0;
  for (const r of readings) {
    const t = timeOf(r) ?? Date.parse(`${r.stem.slice(0, 10)}T23:59:59Z`);
    if (!Number.isFinite(t)) continue;
    const heads = [...r.heads.values()];
    // a reading strom recorded (Strom: in its head): read from the sharper copy where there was one
    if (heads.some((h) => /^Strom: /mu.test(h))) {
      for (const i of heads.flatMap(headImages)) {
        const reg = cropRegion(i.crop);
        const whole = byId.get(i.id);
        if (i.from && reg && whole) sharperRead(i.id, t, shownToFile(reg, mediaOrient(shared, whole)));
      }
      continue;
    }
    // the images it read: its blocks' and its name's
    const ids = new Set<string>([...r.blocks.map((b) => b.media).filter((m): m is string => !!m), ...(r.stem.match(/M\d+/gu) ?? [])]);
    const few = ids.size <= FEW_IMAGES && !/^\d{4}-\d{2}-\d{2}-[Bb]\d+-\d+-\d+/u.test(r.stem);
    for (const id of ids) {
      const m = byId.get(id);
      if (!m || m.retracted) continue;
      const { views: own, estimated: unsure } = viewsOf(r.stem, id, t);
      if (m.part) {
        // a part read: the place in the whole image read sharper (when its views say where)
        if (m.recordset !== undefined && m.image !== undefined) {
          const whole = media.find((x) => !x.part && !x.retracted && x.recordset === m.recordset && x.image === m.image);
          const p = m.part;
          for (const v of own) {
            const f = shownToFile({ x: v.region.x / v.W, y: v.region.y / v.H, w: v.region.w / v.W, h: v.region.h / v.H }, v.orient);
            if (whole) sharperRead(whole.id, t, { x: p.x + f.x * p.w, y: p.y + f.y * p.h, w: f.w * p.w, h: f.h * p.h });
          }
        }
        continue;
      }
      let places: { file: Region; estimated: boolean }[] = [];
      if (own.length) {
        // the crop read: all its views (a big crop is read in overlapping tiles)
        const x0 = Math.min(...own.map((v) => v.region.x));
        const y0 = Math.min(...own.map((v) => v.region.y));
        const x1 = Math.max(...own.map((v) => v.region.x + v.region.w));
        const y1 = Math.max(...own.map((v) => v.region.y + v.region.h));
        const v = own[0]!;
        places = [{ file: shownToFile({ x: x0 / v.W, y: y0 / v.H, w: (x1 - x0) / v.W, h: (y1 - y0) / v.H }, v.orient), estimated: unsure }];
      } else if ((views.size === 0 || !views.has(id)) && r.blind && few && t < Date.parse(BLIND_REDUCED_FIXED_AT)) {
        // no record of its views here (another computer): the places of the sources' entries on the image, an estimate
        places = sources.flatMap((s) => (s.clips ?? []).filter((c) => c.media === id).map((c) => ({ file: c.region, estimated: true })));
        if (!places.length) unjudged++;
      }
      for (const place of places) {
        const then = media.filter((x) => !x.created || Date.parse(x.created) <= t);
        const use = sharperCover(then, m, place.file).use;
        if (!use) continue;
        const block = r.blocks.filter((b) => b.media === id);
        const orient = mediaOrient(shared, m);
        // shown as strom read --crop takes it
        const shown = shownToFile(place.file, orient === 6 ? 8 : orient === 8 ? 6 : orient);
        const crop = cropText(shown);
        raw.push({
          key: `${r.stem}|${id}|${crop}`,
          reading: r.stem,
          media: id,
          ...(m.recordset !== undefined && m.image !== undefined ? { ref: `${m.recordset}:${m.image}` } : {}),
          crop,
          question: againQuestion(r),
          ...(r.context ? { context: r.context } : {}),
          blind: !!r.blind,
          from: use.part.id,
          gain: Math.round(use.gain * 10) / 10,
          estimated: place.estimated,
          sources: sourcesOf(sources, byId, m, place.file),
          unclear: block.reduce((n, b) => n + unclearOf(b), 0),
          at: new Date(t).toISOString(),
          t,
          fileRegion: place.file,
        });
      }
    }
  }
  // read again from a sharper copy since: set right already
  const readSince = (i: (typeof raw)[number]) => (readSharper.get(i.media) ?? []).some((s) => s.t > i.t && covered(i.fileRegion, s.r) >= COVERED);
  // an estimate knows the entries on the image, not which one the reading asked of: one of its places read again
  // sets the reading of that image right — never its next entry offered after it, as though the reading were new
  const estimatedDone = new Set(raw.filter((i) => i.estimated && readSince(i)).map((i) => `${i.reading}|${i.media}`));
  const seen = new Set<string>();
  const items = raw
    .filter((i) => !readSince(i) && !(i.estimated && estimatedDone.has(`${i.reading}|${i.media}`)))
    .filter((i) => !seen.has(i.key) && seen.add(i.key))
    .map((i) => withUse(i, use))
    .sort(byUse)
    // an estimate knows the entries on the image, not which one the reading asked of: one place for each reading of an image
    .filter((i) => !i.estimated || (!seen.has(`${i.reading}|${i.media}`) && seen.add(`${i.reading}|${i.media}`)))
    .map(({ t: _t, fileRegion: _f, ...i }) => i);
  return {
    items,
    exact: items.filter((i) => !i.estimated).length,
    estimated: items.filter((i) => i.estimated).length,
    unjudged,
    readings: new Set(items.map((i) => i.reading)).size,
  };
}

/** The sources whose entry on the image overlaps the place (of the whole image or a part of it); else those of the image. */
function sourcesOf(sources: Source[], byId: Map<string, Media>, whole: Media, place: Region | (() => Region)): string[] {
  // the place only where a source has an entry on this image (of a reading's crop: its turn read from the image's file)
  let r: Region | undefined;
  const at = () => (r ??= typeof place === "function" ? place() : place);
  const inWhole = (c: { media: string; region: Region }): Region | undefined => {
    if (c.media === whole.id) return c.region;
    const m = byId.get(c.media);
    if (!m?.part || m.recordset !== whole.recordset || m.image !== whole.image) return undefined;
    return { x: m.part.x + c.region.x * m.part.w, y: m.part.y + c.region.y * m.part.h, w: c.region.w * m.part.w, h: c.region.h * m.part.h };
  };
  const over = sources.filter((s) => (s.clips ?? []).some((c) => {
    const on = inWhole(c);
    return !!on && (covered(on, at()) > 0 || covered(at(), on) > 0);
  }));
  return (over.length ? over : sources.filter((s) => (s.media ?? []).includes(whole.id))).map((s) => s.id).sort(idOrder);
}


export const BLIND_REDUCED: FixCheck = {
  id: "blind-reduced",
  since: "1.19.0",
  paid: true,
  remedy: "read-again",
  unit: "reading",
  phrases: "fix.reread",
  detect: blindReducedDetect,
};

// ── another model or agent reads now: what earlier readings left open, read again with it ────────────────────────

/** What makes an earlier reading worth reading again with the model now. */
export type Reason = "unclear" | "differ" | "conflict" | "unconfirmed";

/** The agent and model strom read's readers read with now, as one key: the model an alias runs on (models.json). */
export function readerKeyNow(tree: Tree, env: FixEnv): string | undefined {
  if (!env.reader) return undefined;
  return resolveKey(calibrationKey(env.reader.agent, env.reader.model), loadAliases(tree.root));
}

/** Of a report's head (strom writes it since 1.19.0): the agent and model it was read with, as one key. */
export function headKey(head: string, aliases: Aliases, at?: string): string | undefined {
  const agent = /^Agent: (\S+)\s*$/mu.exec(head)?.[1];
  if (!agent) return undefined;
  const model = /^Model: (.+)$/mu.exec(head)?.[1]?.trim();
  return keyOf(calibrationKey(agent, model === "default" ? undefined : model), undefined, aliases, at);
}

const DOC_ID = /D\d{14}-[0-9a-f]{4}/u;

/** Of the readers here (readers.jsonl, this computer): the key each report and each document was read with, its crop. */
function readerRecords(root: string, aliases: Aliases): { reports: Map<string, { key: string; crop?: string; at?: number }>; documents: Map<string, Map<number, string>> } {
  const reports = new Map<string, { key: string; crop?: string; at?: number }>();
  // of each document: the key each of its readers (1 the first, 2 the blind one) read with
  const documents = new Map<string, Map<number, string>>();
  for (const r of readJournal(path.join(metricsDir(root), "readers.jsonl"))) {
    if (typeof r.reader !== "string" || typeof r.agent !== "string") continue;
    const at = typeof r.at === "string" ? r.at : undefined;
    const key = keyOf(calibrationKey(r.agent, typeof r.model === "string" ? r.model : undefined), typeof r.reported === "string" ? r.reported : undefined, aliases, at);
    if (r.kind === "read") {
      const t = at ? Date.parse(at) - (num(r.wallMs) ?? num(r.ms) ?? 0) : NaN;
      reports.set(r.reader.replace(/^read-/u, ""), { key, ...(typeof r.crop === "string" ? { crop: r.crop } : {}), ...(Number.isFinite(t) ? { at: t } : {}) });
    } else if (r.kind === "document") {
      const m = DOC_ID.exec(r.reader);
      if (!m) continue;
      const n = Number(/^-(\d+)/u.exec(r.reader.slice(m.index + m[0].length))?.[1] ?? 1);
      const of = documents.get(m[0]) ?? new Map<number, string>();
      // the model the reader said beats the one asked: the newest record of that reader
      if (!of.has(n) || typeof r.reported === "string") of.set(n, key);
      documents.set(m[0], of);
    }
  }
  return { reports, documents };
}

/** Who the facts citing each source are of, and whether a fact citing it has a date or witnesses. */
function citedBy(tree: Tree): Map<string, { people: Set<string>; facts: boolean }> {
  const out = new Map<string, { people: Set<string>; facts: boolean }>();
  const add = (source: string, people: string[], facts: boolean) => {
    const c = out.get(source) ?? { people: new Set<string>(), facts: false };
    for (const p of people) c.people.add(p);
    c.facts ||= facts;
    out.set(source, c);
  };
  const events = (list: { citations: { source: string }[]; date?: string; participants?: unknown[]; retracted?: unknown }[], people: string[]) => {
    for (const e of list) if (!e.retracted) for (const c of e.citations ?? []) add(c.source, people, !!e.date || !!e.participants?.length);
  };
  for (const p of tree.list<Person>("person")) {
    if (p.retracted) continue;
    events(p.events ?? [], [p.id]);
    for (const n of p.names ?? []) for (const c of n.citations ?? []) add(c.source, [p.id], false);
  }
  for (const f of tree.list<Family>("family")) {
    if (f.retracted) continue;
    events(f.events ?? [], f.partners);
    for (const c of f.citations ?? []) add(c.source, f.partners, false);
    for (const ch of f.children) for (const c of (ch as { citations?: { source: string }[] }).citations ?? []) add(c.source, [ch.person, ...f.partners], false);
  }
  return out;
}

/** The text of a document's entries, and its uncertain places: [?], what strom found illegible, pages not read to an end. */
function docText(r: ReadResult): { text: string; unclear: number; facts: boolean } {
  const text = r.entries.map((e) => e.transcript).join("\n");
  const unclear =
    (text.match(/\[\?\]/gu)?.length ?? 0) +
    r.checks.filter((c) => c.why === "illegible").length +
    (r.incomplete?.length ?? 0) +
    (r.doc?.legible === "partly" ? 1 : 0) +
    (r.state === "unreadable" && r.doc?.why !== "not-text" && r.doc?.why !== "small" ? 1 : 0);
  const facts = r.entries.some((e) => [...e.persons, ...e.events].some((x) => (x.uncertain ?? []).some((u) => u === "date" || u === "given" || u === "surname")));
  return { text, unclear, facts };
}

/** A reading of a document as kept with the research (notes/readings/D….json). */
export function loadDocResult(root: string, id: string): ReadResult | undefined {
  try {
    const r = JSON.parse(fs.readFileSync(resultPath(root, id), "utf8")) as ReadResult;
    return r && r.id === id && Array.isArray(r.entries) ? r : undefined;
  } catch {
    return undefined;
  }
}

/** How useful reading it again is (both checks): its stage — 1 disputed, 2 the direct line, 3 the rest. */
export type Stage = 1 | 2 | 3;

/**
 * The stage of a place (both checks): 1 where its reading is disputed — blind readers who differed, an open conflict,
 * a reading never confirmed at the source; 2 where a source on it is of the direct line; 3 the rest (places left open
 * among them). Dates and witnesses only order the places within a stage: on a real research nearly every source has
 * them, so they tell nothing apart.
 */
export function useStage(i: FixItem): Stage {
  return i.reasons?.some((r) => r === "differ" || r === "conflict" || r === "unconfirmed") ? 1 : i.direct ? 2 : 3;
}

/**
 * Most useful first (both checks): by its stage, then readers who differed, an open conflict, a reading not confirmed,
 * the direct line, places left open, dates and witnesses; then the number of places open, a source on it, known
 * exactly, the gain in detail.
 */
export function byUse(a: FixItem, b: FixItem): number {
  const has = (i: FixItem, r: Reason) => Number(!!i.reasons?.includes(r));
  return (
    useStage(a) - useStage(b) ||
    has(b, "differ") - has(a, "differ") ||
    has(b, "conflict") - has(a, "conflict") ||
    has(b, "unconfirmed") - has(a, "unconfirmed") ||
    Number(!!b.direct) - Number(!!a.direct) ||
    Number(b.unclear > 0) - Number(a.unclear > 0) ||
    Number(!!b.facts) - Number(!!a.facts) ||
    b.unclear - a.unclear ||
    Number(b.sources.length > 0) - Number(a.sources.length > 0) ||
    Number(a.estimated) - Number(b.estimated) ||
    (b.gain ?? 0) - (a.gain ?? 0) ||
    a.key.localeCompare(b.key)
  );
}

/**
 * The places of each earlier reading together, the most useful reading first (its most useful place, byUse): what is
 * read again is always a whole reading, all its images and places — never a part of one.
 */
export function byReading(items: FixItem[]): FixItem[][] {
  const out = new Map<string, FixItem[]>();
  for (const i of [...items].sort(byUse)) out.set(i.reading, [...(out.get(i.reading) ?? []), i]);
  return [...out.values()];
}

/** The stage of a whole reading: of its most useful place. */
export const readingStage = (g: FixItem[]): Stage => Math.min(...g.map(useStage)) as Stage;

/**
 * The readings up to each stage (byReading puts them in that order): the disputed alone, the disputed with the direct
 * line, all. Offered alone, the narrowest that holds any first.
 */
export function stagesOf(groups: FixItem[][]): { disputed: number; direct: number; all: number } {
  return {
    disputed: groups.filter((g) => readingStage(g) === 1).length,
    direct: groups.filter((g) => readingStage(g) <= 2).length,
    all: groups.length,
  };
}

/** The readings of the narrowest stage that holds any: where a trial is taken from. */
export function defaultStage(groups: FixItem[][]): number {
  const s = stagesOf(groups);
  return s.disputed || s.direct || s.all;
}

/** What the research says of its sources: who cites them (the direct line), dates and witnesses on them, open conflicts. */
interface Use {
  conflicted: Set<string>;
  direct(sources: string[]): boolean;
  facts(sources: string[]): boolean;
}

function useOf(tree: Tree): Use {
  const conflicted = new Set(tree.list<Conflict>("conflict").filter((c) => c.state === "open" && !c.retracted).flatMap((c) => c.claims.map((x) => x.source).filter((s): s is string => !!s)));
  const cites = citedBy(tree);
  let kin: Map<string, number> | undefined;
  return {
    conflicted,
    direct: (src) => {
      kin ??= kinship(tree);
      return src.some((s) => [...(cites.get(s)?.people ?? [])].some((p) => kin!.get(p) === 0));
    },
    facts: (src) => src.some((s) => cites.get(s)?.facts),
  };
}

/** A place of blind-reduced with what makes it useful: places open, a conflict at its sources, the direct line, dates. */
function withUse<I extends FixItem>(i: I, use: Use): I {
  const reasons: Reason[] = [...(i.unclear ? ["unclear" as const] : []), ...(i.sources.some((s) => use.conflicted.has(s)) ? ["conflict" as const] : [])];
  return { ...i, ...(reasons.length ? { reasons } : {}), ...(use.direct(i.sources) ? { direct: true as const } : {}), ...(use.facts(i.sources) ? { facts: true as const } : {}) };
}

function newModelDetect(tree: Tree, env: FixEnv): FixFindings {
  const none: FixFindings = { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0 };
  const now = readerKeyNow(tree, env);
  if (!now) return none;
  const aliases = loadAliases(tree.root);
  // an alias nobody saw run here yet ("opus", the agent's own): a reading by a model of it may be the model now
  const asked = splitKey(now);
  const unseen = !aliases[now] && now === calibrationKey(env.reader!.agent, env.reader!.model);
  const isNow = (key: string) => {
    if (key === now) return true;
    const k = splitKey(key);
    return unseen && k.agent === asked.agent && !!k.model && fits(asked.agent, asked.model, k.model);
  };
  const media = tree.list<Media>("media").filter((m) => !m.retracted);
  const byId = new Map(media.map((m) => [m.id, m]));
  // the whole images by their book and number, the first of each
  const whole = new Map<string, Media>();
  for (const m of media) if (!m.part && m.image !== undefined && !whole.has(`${m.recordset}|${m.image}`)) whole.set(`${m.recordset}|${m.image}`, m);
  const sources = tree.list<Source>("source").filter((s) => !s.retracted);
  const confirmed = new Set(sources.map((s) => s.reading).filter((r): r is string => !!r));
  const { conflicted, direct, facts } = useOf(tree);
  // another known model read here before: else nothing says the model changed
  const known = new Set<string>();
  let kin: Map<string, number> | undefined;
  const recs = readerRecords(tree.root, aliases);
  const raw: FixItem[] = [];
  /** Readings again with the model now, after an earlier one: by image (and crop) or the document's pages. */
  const readNow = new Map<string, number[]>();
  const noteNow = (k: string, t: number) => readNow.set(k, [...(readNow.get(k) ?? []), t]);

  // strom read: each image of each reading
  const readings = env.readings?.() ?? loadReadings(tree);
  // a fix's own readings again: held against the earlier ones by its task, never offered again
  const byFix = fixReadings(tree, readings);
  const imagesOf = new Map<string, { r: Reading; t: number; blocks: Block[]; key: string }[]>();
  for (const r of readings) {
    // when it was read: its reader's record, else its file (by its day at the latest)
    const said = Math.min(...r.reports.map((n) => recs.reports.get(n)?.at ?? Infinity));
    const t = Number.isFinite(said) ? said : Math.min(r.mtime || Infinity, Date.parse(`${r.stem.slice(0, 10)}T23:59:59Z`));
    const at = Number.isFinite(t) ? new Date(t).toISOString() : undefined;
    const byImage = new Map<string, Block[]>();
    for (const b of r.blocks) {
      const m = (b.media ? byId.get(b.media) : undefined) ?? (b.num !== undefined ? whole.get(`${b.recordset}|${b.num}`) : undefined);
      if (m) byImage.set(m.id, [...(byImage.get(m.id) ?? []), b]);
    }
    for (const [id, blocks] of byImage) {
      const report = blocks[0]!.report;
      const key = headKey(r.heads.get(report) ?? "", aliases, at) ?? recs.reports.get(report)?.key ?? UNKNOWN_KEY;
      imagesOf.set(id, [...(imagesOf.get(id) ?? []), { r, t, blocks, key }]);
    }
  }
  for (const [id, list] of imagesOf) {
    const m = byId.get(id)!;
    for (const { r, t, blocks, key } of list) {
      const report = blocks[0]!.report;
      const crop = headImages(r.heads.get(report) ?? "").find((i) => i.id === id)?.crop ?? recs.reports.get(report)?.crop;
      if (isNow(key)) {
        noteNow(`${id}|${crop ?? ""}`, t);
        noteNow(`${id}|`, t);
        continue;
      }
      if (byFix.has(r.stem)) continue;
      if (key !== UNKNOWN_KEY) known.add(key);
      const unclear = blocks.reduce((n, b) => n + Math.max(unclearOf(b), b.result === "unclear" ? 1 : 0), 0);
      // a blind reading that reads otherwise than the researcher's reading of the image before it
      const theirs = r.blind ? list.filter((x) => !x.r.blind && x.t <= t && x.r !== r).sort((a, b) => b.t - a.t)[0] : undefined;
      const differ = !!theirs && compareReadings(theirs.blocks, blocks, tree.lang).result === "differ";
      const reg = cropRegion(crop);
      const src = reg && !m.part ? sourcesOf(sources, byId, m, () => shownToFile(reg, mediaOrient(env.shared, m))) : sources.filter((s) => (s.media ?? []).includes(id) || (s.clips ?? []).some((c) => c.media === id)).map((s) => s.id).sort();
      const reasons: Reason[] = [...(unclear ? ["unclear" as const] : []), ...(differ ? ["differ" as const] : []), ...(src.some((s) => conflicted.has(s)) ? ["conflict" as const] : [])];
      // a reading of no known model: only where it left places open (nothing says the model changed since)
      if (!reasons.length || (key === UNKNOWN_KEY && !unclear)) continue;
      raw.push({
        key: `${r.stem}|${id}|${crop ?? ""}`,
        reading: r.stem,
        media: id,
        ...(m.recordset !== undefined && m.image !== undefined ? { ref: `${m.recordset}:${m.image}` } : {}),
        ...(crop ? { crop } : {}),
        question: againQuestion(r),
        ...(r.context ? { context: r.context } : {}),
        blind: !!r.blind,
        estimated: false,
        sources: src,
        unclear,
        ...(Number.isFinite(t) ? { at: new Date(t).toISOString() } : {}),
        before: key,
        reasons,
        ...(direct(src) ? { direct: true } : {}),
        ...(facts(src) ? { facts: true } : {}),
      });
    }
  }

  // strom document read: each reading of a document (its result kept with the research)
  const docs = listReadings(tree.root)
    .filter((d) => d.state === "done" || d.state === "unreadable")
    .flatMap((d) => {
      const r = loadDocResult(tree.root, d.id);
      return r ? [{ d, r }] : [];
    });
  const pagesKey = (r: ReadResult) => r.pages.map((p) => `${p.file}:${p.page}:${p.region?.join(",") ?? ""}`).join(";");
  for (const { d, r } of docs) {
    const state = loadState(tree.root, d.id);
    const agent = r.agent ?? state?.agent;
    const model = r.model ?? state?.model;
    // a reading of several readers is the first one's: a blind reader only checks it, never "an earlier model"
    const blindN = new Set((state?.reports ?? []).filter((x) => x.blind).map((x) => x.n));
    const readers = [...(recs.documents.get(d.id) ?? [])].sort((a, b) => a[0] - b[0]);
    const lead = readers.find(([n]) => !blindN.has(n))?.[1];
    const key = lead ?? (agent ? keyOf(calibrationKey(agent, model), undefined, aliases, r.at) : UNKNOWN_KEY);
    const t = Date.parse(r.at);
    // any reader of it read with the model now: read now already
    if (isNow(key) || readers.some(([, k]) => isNow(k))) {
      noteNow(`doc|${pagesKey(r)}`, t);
      continue;
    }
    if (byFix.has(d.id)) continue;
    if (key !== UNKNOWN_KEY) known.add(key);
    const { unclear, facts: atStake } = docText(r);
    const src = sources.filter((s) => s.reading === d.id).map((s) => s.id).sort(idOrder);
    const reasons: Reason[] = [
      ...(unclear ? ["unclear" as const] : []),
      ...(r.readers?.agree === "differ" ? ["differ" as const] : []),
      ...(src.some((s) => conflicted.has(s)) ? ["conflict" as const] : []),
      ...(r.state === "done" && !confirmed.has(d.id) ? ["unconfirmed" as const] : []),
    ];
    if (!reasons.length || (key === UNKNOWN_KEY && !unclear)) continue;
    kin ??= kinship(tree);
    const people = [...(r.persons ?? []), ...r.entries.flatMap((e) => e.persons.map((p) => p.match?.[0]?.person).filter((p): p is string => !!p))];
    const files = [...new Set(r.pages.map((p) => p.file))];
    raw.push({
      key: `${d.id}|${pagesKey(r)}`,
      reading: d.id,
      media: files[0] ?? "",
      question: "",
      blind: false,
      estimated: false,
      sources: src,
      unclear,
      at: r.at,
      before: key,
      reasons,
      ...(direct(src) || people.some((p) => kin!.get(p) === 0) ? { direct: true } : {}),
      ...(atStake || facts(src) ? { facts: true } : {}),
      readers: Math.max(1, r.readers?.asked ?? 1),
      document: {
        files,
        regions: r.pages.filter((p) => p.region).map((p) => `${p.n}:${p.region!.join(",")}`),
        readers: Math.max(1, r.readers?.asked ?? 1),
        ...(r.note ? { note: r.note } : {}),
        ...(r.persons?.length ? { persons: r.persons } : {}),
      },
    });
  }
  if (!known.size) return none;
  // read again with the model now since: set right already
  const items = raw
    .filter((i) => {
      const t = Date.parse(i.at ?? "");
      const k = i.document ? `doc|${i.key.slice(i.key.indexOf("|") + 1)}` : `${i.media}|${i.crop ?? ""}`;
      return !(readNow.get(k) ?? []).some((x) => x > t);
    })
    .sort(byUse);
  // the readings found, by the model each was read with (one of no recorded model said last)
  const found = new Map<string, Set<string>>();
  for (const i of items) if (i.before) found.set(i.before, (found.get(i.before) ?? new Set()).add(i.reading));
  const said = [...found].map(([key, r]) => ({ key, readings: r.size })).sort((a, b) => Number(a.key === UNKNOWN_KEY) - Number(b.key === UNKNOWN_KEY) || b.readings - a.readings);
  // newer only of the same line, said of every model found (none of them unknown)
  const newer = said.length > 0 && said.every(({ key: k }) => {
    const a = splitKey(k);
    const b = splitKey(now);
    return a.agent === b.agent && !!a.model && !!b.model && sameLineNewer(a.model, b.model);
  });
  return {
    items,
    exact: items.length,
    estimated: 0,
    unjudged: 0,
    readings: new Set(items.map((i) => i.reading)).size,
    models: { now, before: said, newer },
  };
}

/** The agents and models the readings of these items were read with, where anything says (strom fixes run offers another). */
export function readBefore(tree: Tree, items: FixItem[]): Set<string> {
  const out = new Set<string>();
  const recs = readerRecords(tree.root, loadAliases(tree.root));
  const stems = new Set(items.map((i) => i.reading));
  for (const i of items) if (i.before && i.before !== UNKNOWN_KEY) out.add(i.before);
  for (const [report, r] of recs.reports) if (r.key !== UNKNOWN_KEY && stems.has(/^(.*)-\d+$/u.exec(report)?.[1] ?? report)) out.add(r.key);
  return out;
}

export const NEW_MODEL: FixCheck = {
  id: "new-model",
  since: "1.19.0",
  paid: true,
  remedy: "read-again",
  unit: "reading",
  phrases: "fix.model",
  detect: newModelDetect,
  // once for each agent and model: another one reading later is asked again
  decisionKey: (tree, env) => `new-model:${readerKeyNow(tree, env) ?? UNKNOWN_KEY}`,
};

// ── the names of participants that hold what the record says beside them ─────────────────────────────────────────

/**
 * Until 1.22.0 strom took a participant's name as it was given (--with "godparent:Jan Novák, farmer of No. 12"): the
 * name held the status, the place, the house. Since then the closing parentheses are the note and a name that holds more
 * is refused. The names written before are set apart by rules (core/participants.ts), free, as the person decides.
 */
export const PARTICIPANT_NAMES: FixCheck = {
  id: "participant-names",
  since: "1.22.0",
  paid: false,
  remedy: "rewrite",
  unit: "participant",
  detect: (tree) => {
    const f = participantNames(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.rewrites, unsplit: f.unsplit };
  },
  applied: (tree) => nameRewritesDone(tree).length,
};

// ── what an older strom took for the user's edit in a send of the Strom app ──────────────────────────────────────

/**
 * Until 1.22.0 strom sync took a period the Strom app sent back as a range (FROM x TO y as BET x AND y) and an age
 * without its units of nothing for the user's edit: a conflict, a fact added beside the research's same one. Since then
 * they are the research's own (core/appshapes.ts); what was written before is set right by rules (core/appshapefix.ts).
 */
export const APP_SHAPES: FixCheck = {
  id: "app-shapes",
  since: "1.22.0",
  paid: false,
  remedy: "rewrite",
  unit: "finding",
  detect: (tree) => ({ items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: appShapeFixes(tree) }),
  applied: (tree) => appShapesDone(tree).length,
};

// ── a street or a house number in the place of a fact ────────────────────────────────────────────────────────────

/**
 * Until 1.22.0 strom took a fact's place as it was given (--place "Lhota, Dlouhá 12"): the place held the street and the
 * house number, so one municipality was several places (its place record, the history of the place). Since then a place
 * so is refused (core/streets.ts); the facts written before are set right by rules (core/streetfix.ts): the municipality
 * the place, the street and the number the house; a fact whose house says another thing is left and said why.
 */
export const STREET_PLACES: FixCheck = {
  id: "street-places",
  since: "1.22.0",
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  detect: (tree) => {
    const f = streetPlaceFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left, ...(f.towns.length ? { towns: f.towns } : {}) };
  },
  applied: (tree) => streetPlacesDone(tree).length,
};

// ── what an agent decided or woke that was the user's or somebody's ─────────────────────────────────────────────────

/**
 * Until 1.26.0 an agent could decide a disagreement between the research and the user's own edit in the Strom app
 * (strom conflict resolve). Since then it is the user's alone, unless the user left it to the agent (strom conflict
 * leave); those an agent decided before are opened again for the user by rules (core/editdecisionfix.ts), what it
 * decided kept in a note — no fact touched.
 */
export const EDIT_DECISIONS: FixCheck = {
  id: "edit-decisions",
  since: EDIT_DECISIONS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "conflict",
  agentWork: true,
  detect: (tree) => {
    const f = editDecisionFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => editDecisionsDone(tree).length,
};

/**
 * Until 1.26.0 images of a book registered put back in the queue a task that waited for the person's check of a site,
 * or for a letter, the family or a site on another book. Since then they wake only a task that waits for that book; those
 * woken before are set waiting again by rules (core/wokenwaitfix.ts), as they waited.
 */
export const WOKEN_WAITS: FixCheck = {
  id: "woken-waits",
  since: "1.26.0",
  paid: false,
  remedy: "rewrite",
  unit: "task",
  agentWork: true,
  detect: (tree) => {
    const f = wokenWaitFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => wokenWaitsDone(tree).length,
};

/**
 * Until 1.29.0 every write of "user" counted as the user's reading of a source: an import, the conversion of an old
 * research, a batch, a script. Since then only a real reading of the user's counts (core/readers.ts); the sources only a
 * run of many writes wrote lose "read by the user" by rules (core/readerfix.ts), one a person wrote by hand keeps it.
 * Applied by itself once, at the first start of this strom after its backup.
 */
export const READERS: FixCheck = {
  id: "readers",
  since: READERS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "source",
  // who read a source decides what the research reads again: an archive says nothing of it (set right by itself there too)
  agentWork: true,
  detect: (tree) => {
    const f = readerFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.kept.length, left: f.kept };
  },
  applied: (tree) => readersDone(tree).length,
};

/**
 * Until 1.29.0 a fact could be proven on any record with primary information: a copy, an index, the Strom app's word
 * for a source. Since then proven needs the original record (core/evidence.ts); the facts proven without it that no
 * person made proven become probable by rules (core/provenfix.ts), a person's wait for their review. Applied by itself
 * once, at the first start of this strom after its backup.
 */
export const PROVEN_ORIGINALS: FixCheck = {
  id: "proven-originals",
  since: PROVEN_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  detect: (tree) => {
    const f = provenFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => provenDone(tree).length,
};

/**
 * Until 1.30.0 nothing said where a value came from: an imported family tree of another program, the user, the research
 * (core/origin.ts). Since then an agent changes a family tree's value only on a record and the user's never (it
 * proposes); the values of an older research are marked once by rules (core/originfix.ts) — only marks, no value
 * changed. Applied by itself once, at the first start of this strom after its backup.
 */
export const ORIGINS: FixCheck = {
  id: "origins",
  since: ORIGINS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  // what an agent may change: an archive says nothing of it (marked by itself there too)
  agentWork: true,
  detect: (tree) => {
    const f = originFixes(tree);
    // marked by itself (at the start of this strom, or once more for the family tree's values): how many, and examples
    const marks = f.fixes.length ? [] : originsDone(tree).filter((m) => m.kind !== "source" && m.kind !== "ids");
    const owners = new Set(marks.map((m) => (m.kind === "fact" ? m.owner : m.kind === "name" || m.kind === "sex" ? m.person : "")));
    const people = new Set(marks.flatMap((m) => (m.kind === "name" || m.kind === "sex" ? [m.person] : m.kind === "fact" && m.owner.startsWith("P") ? [m.owner] : [])));
    const done = marks.length ? { count: marks.length, records: owners.size, people: people.size, items: marks, unit: "marks" as const } : undefined;
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: 0, left: [], ...(done ? { done } : {}) };
  },
  applied: (tree) => originsDone(tree).length,
};

/**
 * Until 1.30.0 a fact that cites its original record (primary information) but stays probable or possible waited for
 * nobody to look at the original. Since then such facts of a birth, a baptism, a marriage, a death or a burial are
 * verified against it (core/verify.ts): one task per person (a marriage per family) after the lines' work — only people
 * linked to the tree, off side branches, not living. Only tasks: no fact changes. Applied by itself once, at the first
 * start of this strom after its backup; later facts like them are queued as they come.
 */
export const VERIFY_ORIGINALS: FixCheck = {
  id: "verify-originals",
  since: VERIFY_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  // tasks of the agent's work: an archive says nothing of it (it gets only the marker there)
  agentWork: true,
  detect: (tree) => {
    const rewrites = verifyFixes(tree);
    // once it ran here: what it queued then, its examples (nothing waits any more)
    const q = rewrites.length ? undefined : verifyQueued(tree);
    const done = q ? { count: q.facts, records: q.tasks.length, people: q.people, ...(q.at ? { at: q.at } : {}), items: q.items } : undefined;
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites, unsplit: 0, left: [], ...(done ? { done } : {}) };
  },
  applied: (tree) => verifyDone(tree),
};

/**
 * Until 1.36.0 a name had no status: a record that names the person was cited by the name and said nothing of how sure
 * it is (spec 066 P5). Since then a name cited by a record of the research's is probable (proven on its original read);
 * the names of an older research become probable by rules (core/namestatusfix.ts) — never proven, never the user's own
 * name (confirmed, or theirs), never on an import's citation alone. Applied by itself once, at the first start of this
 * strom after its backup.
 */
export const NAME_STATUS: FixCheck = {
  id: "name-status",
  since: NAME_STATUS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "name",
  // as origins: how sure a name is an agent may change, an archive says nothing of it (set right by itself there too)
  agentWork: true,
  detect: (tree) => {
    const f = nameStatusFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: 0, left: [] };
  },
  applied: (tree) => nameStatusDone(tree).length,
};

/**
 * Until 1.37.0 an e-mail of a family tree taken in could become a residence (spec 134 U11): an empty one of another
 * program's "1 RESI / 2 EMAIL", one with the house "Email" (its label of the address), one the Strom app noted
 * "E-mail: …". Since then it is the person's contact; those written before are set right by rules
 * (core/contactfix.ts), on a person's word alone: the e-mails to the contact, the residence withdrawn — one with a record
 * cited, people at it or a note of its own left and said why.
 */
export const CONTACT_RESIDENCES: FixCheck = {
  id: "contact-residences",
  since: CONTACT_RESIDENCES_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  detect: (tree) => {
    const f = contactResidenceFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => contactResidencesDone(tree).length,
};

/**
 * Until 1.38.0 one house of a municipality could be two: "16" beside "čp. 16", a house number left in a fact's note
 * ("Adresa: čp. 13"), a marker before a street ("čp. Dlouhá 12"). Since then a house is a record of its own, keyed by
 * its number as the Strom app reads it (spec 030 K1.5); the houses of the facts are set right by rules
 * (core/housenumberfix.ts), on a person's word alone — a note naming more numbers than one left and said why.
 */
export const HOUSE_NUMBERS: FixCheck = {
  id: "house-numbers",
  since: HOUSE_NUMBERS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  detect: (tree) => {
    const f = houseNumberFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => houseNumbersDone(tree).length,
};

/**
 * Until 1.38.0 a book downloaded whole had no count of its images written (1126): what is missing of it never known, it
 * stayed offered to download by hand for ever. Since then its count is written from the archive's catalogue (a
 * connector's report) or after a whole book is on disk; the books found so (core/bookcountfix.ts: their tasks need
 * them, no count, their images 1…N on disk) have it written on a person's word alone — one who knows another count from
 * the archive's page writes that one (strom recordset edit B… --images <n>). The person's book data: in an archive too.
 */
export const BOOK_COUNTS: FixCheck = {
  id: "book-counts",
  since: BOOK_COUNTS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "book",
  detect: (tree) => {
    const fixes = bookCountFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: fixes, unsplit: 0, left: [] };
  },
  applied: (tree) => bookCountsDone(tree).length,
};

/**
 * Until 1.38.0 a task saving images once more (strom media save --again) waited for the first of them alone and counted
 * the copy registered before as saved (1126): it looked done while the rest had not come. Since then its wait holds every
 * image and those saved once more until their new copy comes (awaits.again); the tasks waiting so before are set right by
 * rules (core/againwaitfix.ts) from their own text — an agent's work: never in an archive.
 */
export const AGAIN_WAITS: FixCheck = {
  id: "again-waits",
  since: AGAIN_WAITS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "task",
  agentWork: true,
  detect: (tree) => {
    const fixes = againWaitFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: fixes, unsplit: 0, left: [] };
  },
  applied: (tree) => againWaitsDone(tree).length,
};

/**
 * Until 1.43.0 an agent reading a form could write the column of occupations of a child — "v domácnosti" (at home) of a
 * six-year-old on a home certificate — as a fact OCCU, shown in the Strom app's card in the place of the occupation the
 * person had later (D15a). Since then strom event add refuses it; those written before (core/childoccupationfix.ts: the
 * value says no occupation, the person certainly under 15 at its date, the birth known) are withdrawn on a person's
 * word alone, the reason naming the record whose transcript keeps the words — the person's own value and an imported
 * family tree's left and said why. An agent's work: never in an archive.
 */
export const CHILD_OCCUPATIONS: FixCheck = {
  id: "child-occupations",
  since: CHILD_OCCUPATIONS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "fact",
  agentWork: true,
  detect: (tree) => {
    const f = childOccupationFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => childOccupationsDone(tree).length,
};

/**
 * Until 1.45.0 a source of a scan could link its book at the archive, not the image its entry is on (1221): the Strom
 * app opened the book's first image. Since then strom source add|edit says the image's page where it knows it; those
 * written before (core/imagepagefix.ts: the image's page certain from the book's registered images, nothing fetched) get
 * it on a person's word alone — the person's own sources and any page strom cannot tell left and said why. The
 * person's sources: in an archive too.
 */
export const IMAGE_PAGES: FixCheck = {
  id: "image-pages",
  since: IMAGE_PAGES_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "source",
  detect: (tree) => {
    const f = imagePageFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: f.left.length, left: f.left };
  },
  applied: (tree) => imagePagesDone(tree).length,
};

/**
 * Until 1.45.0 a holder or a resident of a house written with no person of the tree was compared by the surname alone
 * (spec 145 T36, 1221): one who is in the tree already became possible family of another person there. Since then who is
 * a person of the tree for certain is linked after the house's research; those written before (core/housepeople.ts) are
 * linked by rules on a person's word alone, and those strom linked by the municipality alone candidates again, whatever
 * the user decided on kept. The research of houses is an agent's
 * work: never in an archive.
 */
export const HOUSE_PEOPLE: FixCheck = {
  id: "house-people",
  since: HOUSE_PEOPLE_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "finding",
  agentWork: true,
  detect: (tree) => {
    const fixes = housePeopleFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: fixes, unsplit: 0, left: [] };
  },
  applied: (tree) => housePeopleDone(tree).length,
};

/**
 * Until 1.46.0 a fact could get the number of one there already (K079: the counter behind the data after a process
 * killed between its writes, or set back by another's rollback): what changed or cited the one by it could reach the
 * other. Since then a number is never given twice and one of two facts is refused, not taken for the first; the numbers
 * given twice before (core/factnumberfix.ts) are told apart on a person's word alone: the fact that had it first keeps
 * it, the others get a new one, what refers to them with them — what could be of either asked of the person. The
 * person's data: in an archive too. No undo: it would give two facts one number again.
 */
export const FACT_NUMBERS: FixCheck = {
  id: "fact-numbers",
  since: FACT_NUMBERS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "finding",
  detect: (tree) => {
    const f = factNumberFixes(tree);
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: 0, left: f.left };
  },
};

/** Every check strom knows, the oldest fix first. */
/**
 * Until 1.47.0 a value the person changed in the Strom app where a record gave the old one, and a child's parents, always
 * waited as a question (B091). Since then what they saw and changed holds at once; the questions from before that would
 * not be asked now, for certain, are closed for them by rules (core/appeditfix.ts). Applied by itself once, at the first
 * start of this strom, the research backed up first.
 */
export const APP_EDITS: FixCheck = {
  id: "app-edits",
  since: APP_EDITS_SINCE,
  paid: false,
  remedy: "rewrite",
  unit: "conflict",
  detect: (tree) => {
    const f = appEditFixes(tree);
    // closed by itself: how many, and which
    const closed = f.fixes.length ? [] : appEditsDone(tree);
    const done = closed.length ? { count: closed.length, records: appEditRecords(tree), people: new Set(closed.flatMap((x) => x.subject.filter((s) => s.startsWith("P")))).size, items: closed, unit: "conflicts" as const } : undefined;
    return { items: [], exact: 0, estimated: 0, unjudged: 0, readings: 0, rewrites: f.fixes, unsplit: 0, left: f.left, ...(done ? { done } : {}) };
  },
  applied: (tree) => appEditsDone(tree).length,
};

export const FIX_CHECKS: readonly FixCheck[] = [BLIND_REDUCED, NEW_MODEL, PARTICIPANT_NAMES, APP_SHAPES, STREET_PLACES, EDIT_DECISIONS, WOKEN_WAITS, READERS, PROVEN_ORIGINALS, ORIGINS, VERIFY_ORIGINALS, NAME_STATUS, CONTACT_RESIDENCES, HOUSE_NUMBERS, BOOK_COUNTS, AGAIN_WAITS, CHILD_OCCUPATIONS, IMAGE_PAGES, HOUSE_PEOPLE, FACT_NUMBERS, APP_EDITS];


/**
 * A check offered where nobody researches (an archive, a research waiting for its agent): one that rewrites by rules and
 * says nothing of an agent's work.
 */
export const quietCheck = (c: Pick<FixCheck, "remedy" | "agentWork">): boolean => c.remedy === "rewrite" && !c.agentWork;

/** The checks of this research: in an archive only those that rewrite by rules (nobody reads there), none of an agent's work. */
export function checksHere(tree: Tree): readonly FixCheck[] {
  return isArchive(tree) ? FIX_CHECKS.filter(quietCheck) : FIX_CHECKS;
}

/** How many a check found to set right: what it would rewrite, or the places to read again. */
export function foundCount(f: FixFindings): number {
  return f.rewrites ? f.rewrites.length + townCount(f) : f.items.length;
}

/** The facts of the municipalities waiting for a person's answer whether their bare numbers are houses (street-places). */
export function townCount(f: FixFindings): number {
  return (f.towns ?? []).reduce((n, t) => n + t.fixes.length, 0);
}

export function fixCheck(id: string): FixCheck | undefined {
  return FIX_CHECKS.find((c) => c.id === id);
}

// ── decisions ───────────────────────────────────────────────────────────────────────────────────────────────────

export function decisionOf(config: TreeConfig, key: string): FixDecision | undefined {
  const d = config.fixes?.[key];
  return d && (d.decision === "declined" || d.decision === "fixed") ? d : undefined;
}

/** Where a check's decision is kept (strom.json "fixes"): its id, or of new-model its id with the agent and model now. */
export function decisionKeyOf(tree: Tree, check: FixCheck, env: FixEnv): string {
  return check.decisionKey?.(tree, env) ?? check.id;
}

/** The person's decision kept with the research (strom.json, logged and sealed); undefined takes it back. */
export function decide(tree: Tree, id: string, decision: FixDecision["decision"] | undefined): void {
  tree.updateConfig(decisionChange(id, decision), { op: "fix.decide", summary: decision ? `fix ${id}: ${decision}` : `fix ${id}: asked again` });
}

/** The change of strom.json a decision makes (in an operation of its own, or in the one of the fix it goes with). */
export function decisionChange(id: string, decision: FixDecision["decision"] | undefined, o: { undone?: boolean } = {}): (c: TreeConfig) => void {
  return (c) => {
    const all = { ...(c.fixes ?? {}) };
    if (decision) all[id] = { decision, at: new Date().toISOString(), version: VERSION, ...(o.undone && decision === "declined" ? { undone: true as const } : {}) };
    else delete all[id];
    if (Object.keys(all).length) c.fixes = all;
    else delete c.fixes;
  };
}

/**
 * Each check with what it found here and the decision about it. Set right holds for what was read again: what a check
 * still finds after (never read again — a few first, or a place strom took wrongly then) waits again, it alone.
 */
/** (`keep` false: what waits not kept — a research nothing may be written to, its backup not made.) */
export function fixStates(tree: Tree, env: FixEnv, o: { keep?: boolean; checks?: readonly FixCheck[] } = {}): FixState[] {
  const before = fixesStamp(tree, env);
  // the readings read once for all the checks of this look (every report of the research)
  let readings: Reading[] | undefined;
  const here: FixEnv = { ...env, readings: () => (readings ??= loadReadings(tree)) };
  const states = (o.checks ?? checksHere(tree)).map((check) => {
    const found = check.detect(tree, here);
    const key = decisionKeyOf(tree, check, env);
    const decision = decisionOf(tree.config, key);
    const state: FixStateName = decision?.decision === "declined" ? "declined" : foundCount(found) ? "pending" : decision ? "fixed" : "nothing";
    return { check, key, found, ...(decision ? { decision } : {}), state };
  });
  // the images' orientation read on the way, and what waits: kept for the next look (nothing changed meanwhile)
  keepOrients();
  if (o.keep !== false && !o.checks && fixesStamp(tree, env) === before) keepPending(tree, before, states);
  return states;
}

// ── what it would take ──────────────────────────────────────────────────────────────────────────────────────────

export type CostLevel = "cheap" | "medium" | "expensive";

export interface FixEstimate {
  level: CostLevel;
  /** The readers it starts (strom read's calls of a reader: a reading of more images than a batch takes more). */
  calls: number;
  /** About how long, readers at once as read.parallel says. */
  minutes: number;
  /** What it is told by: the earlier readers of this agent and model here, or the number of readings alone. */
  basis: "earlier" | "count";
  /** Earlier readers it is told by. */
  earlier: number;
}

/** Of the readers of one image (a crop) of this agent and model here: their cost and how long they took. */
function earlierReaders(root: string, agent: string, model: string | undefined): { usd: number[]; secs: number[] } {
  const usd: number[] = [];
  const secs: number[] = [];
  for (const r of readJournal(path.join(metricsDir(root), "readers.jsonl"))) {
    if (r.kind !== "read" || r.agent !== agent || (model && r.model !== model && r.reported !== model) || r.outcome !== "ok" || num(r.images) !== 1) continue;
    if (num(r.usd) !== undefined && !r.usdPartial) usd.push(num(r.usd)!);
    const ms = num(r.wallMs) ?? num(r.ms);
    if (ms && ms > 0 && ms <= READER_MS_MAX) secs.push(ms / 1000);
  }
  return { usd, secs };
}

/** Cheap, medium, expensive: what the readers cost together as the earlier readers did, else by their number. */
export const COST_USD = { medium: 1, expensive: 5 } as const;
export const COST_COUNT = { medium: 6, expensive: 21 } as const;
/** Earlier readers enough to tell a cost by. */
const EARLIER_MIN = 3;

/**
 * What `calls` readers again would take. The time: rounds of `parallel` readers at once, each as long as the earlier
 * readers here took (else as the agent's readers are expected to); after a trial `perReading`, the real time it took for
 * each of its readers, readers at once and all (never its longest reader). Minutes rounded up.
 */
export function estimateFix(root: string, o: { agent: string; model: string | undefined; calls: number; parallel: number; perReading?: number }): FixEstimate {
  const e = earlierReaders(root, o.agent, o.model);
  const n = o.calls;
  const mUsd = e.usd.length >= EARLIER_MIN ? median(e.usd) : undefined;
  const one = (e.secs.length >= EARLIER_MIN ? median(e.secs) : undefined) ?? readExpectDefault(o.agent);
  const secs = o.perReading !== undefined ? n * o.perReading : Math.ceil(n / Math.max(1, o.parallel)) * one;
  const minutes = Math.max(1, Math.ceil(secs / 60));
  if (mUsd !== undefined) {
    const total = mUsd * n;
    return { level: total >= COST_USD.expensive ? "expensive" : total >= COST_USD.medium ? "medium" : "cheap", calls: n, minutes, basis: "earlier", earlier: e.usd.length };
  }
  return { level: n >= COST_COUNT.expensive ? "expensive" : n >= COST_COUNT.medium ? "medium" : "cheap", calls: n, minutes, basis: "count", earlier: 0 };
}

// ── the reading again against the earlier one ───────────────────────────────────────────────────────────────────

export type Compared = "same" | "refined" | "differ" | "failed";

/** Two readings held against each other: the result, and the facts read that are not in the other one (as written). */
export interface Comparison {
  result: Compared;
  /** What the earlier reading read that the new one does not. */
  before: string[];
  /** What the new reading read that the earlier one does not. */
  now: string[];
}

/**
 * What a reading read: its facts (names, numbers) by their folded key, as first written; all its words; how unclear.
 * `maybe`: of a reader's own words (prose), each capital that may only begin a sentence or be a noun, with the words beside
 * it (a name all the same where the word stands elsewhere as one: then in `facts` too).
 */
interface Read {
  facts: Map<string, string>;
  words: Set<string>;
  unclear: number;
  found: boolean;
  maybe: Maybe[];
}

/** A capital of prose that may be a name: the word, its key, and the keys of the words before and after it ("" at an end). */
interface Maybe {
  word: string;
  key: string;
  prev: string;
  next: string;
}

/**
 * Languages whose prose writes every noun with a capital ("Der Ausschnitt zeigt …"): there a lone capital is no name for
 * sure, and the little words that begin a sentence there (an article, a pronoun) never one.
 */
const NOUNS_CAPITALIZED: Record<string, Set<string>> = {
  de: new Set("der die das dem den des ein eine einen einem einer eines im am vom zum zur beim ins es er sie wir ich man dies diese dieser dieses hier da dort auch und aber oder nur noch so wie was wo nach unter von mit bei auf in an".split(" ")),
};

// a reader's quotation marks: what it quotes of the record is its transcript, the rest its comment
const QUOTED = /[„“”"«»「」『』]([^„“”"«»「」『』]*)[„“”"«»「」『』]/gu;

/** A word as compared: folded, the long s and the ezh of old hands as the letters they are. */
const wordKey = (w: string) => foldText(w).replace(/ſ/gu, "s").replace(/ʒ/gu, "z");

/**
 * The facts of a transcript: the names (a word that begins with a capital, or any word of a script without capitals)
 * and the numbers; a word broken over a line ("Wac- / lawa", "In= / mann", "Wac|lawa") whole, the marks of doubt and an editor's
 * notes in brackets left out (a letter supplied in brackets, "Mi[cha]la", kept). Of a reader's own words (prose: nothing
 * quoted), a capital that only begins a sentence ("The crop shows …", "Výřez ukazuje …") is a name only where the same
 * word stands elsewhere as one; in a language that writes its nouns with a capital (`lang`), so is a lone capital — two or
 * more together ("Jan Novak") and a month after a day ("5. Mai") stay names. Such a word is kept as maybe one.
 */
function readOf(text: string, unclear: number, found: boolean, prose = false, lang = ""): Read {
  const clean = text
    .replace(/\[\?\]|\(\?\)/gu, "")
    .replace(/\[[^\]]*\s[^\]]*\]/gu, " ")
    .replace(/[[\]]/gu, "")
    .replace(/([\p{L}\p{M}])(?:[-=¬]\s*[/|]?\s*|\|)(?=[\p{L}\p{M}])/gu, "$1");
  const facts = new Map<string, string>();
  const words = new Set<string>();
  const tokens = [...clean.matchAll(/[\p{L}\p{M}\p{N}]+/gu)];
  const little = prose ? NOUNS_CAPITALIZED[lang.toLowerCase().split(/[-_]/u)[0]!] : undefined;
  const capital = (i: number) => /^\p{Lu}/u.test(tokens[i]?.[0] ?? "") && !/\p{N}/u.test(tokens[i]![0]) && !little?.has(wordKey(tokens[i]![0]));
  // the word before a token within its sentence (a sentence's end or a line's in between: none)
  const joined = (a: number, b: number) => a >= 0 && b < tokens.length && !/[.!?…:;\n]/u.test(clean.slice(tokens[a]!.index + tokens[a]![0].length, tokens[b]!.index).replace(/^\./u, (d) => (/\p{N}$/u.test(tokens[a]![0]) ? "" : d)));
  const maybeAt: { word: string; key: string; at: number }[] = [];
  tokens.forEach((m, i) => {
    const w = m[0];
    const k = wordKey(w);
    words.add(k);
    const digits = /\p{N}/u.test(w);
    const cased = /[\p{Lu}\p{Ll}]/u.test(w);
    if (!digits && cased && prose && /^\p{Lu}/u.test(w)) {
      if (little?.has(k)) return;
      const lone = little ? !(joined(i - 1, i) && capital(i - 1)) && !(joined(i, i + 1) && capital(i + 1)) && !(joined(i - 1, i) && /^\p{N}+$/u.test(tokens[i - 1]![0])) : opensSentence(clean, m.index, w.length);
      if (lone) {
        maybeAt.push({ word: w, key: k, at: i });
        return;
      }
    }
    if (digits || (w.length > 1 && (!cased || /^\p{Lu}/u.test(w)))) if (!facts.has(k)) facts.set(k, w);
  });
  const near = (i: number) => (i >= 0 && i < tokens.length ? wordKey(tokens[i]![0]) : "");
  const maybe = maybeAt.filter((x) => x.word.length > 1).map((x) => ({ word: x.word, key: x.key, prev: joined(x.at - 1, x.at) ? near(x.at - 1) : "", next: joined(x.at, x.at + 1) ? near(x.at + 1) : "" }));
  return { facts, words, unclear, found, maybe };
}

/**
 * A word that begins a sentence of prose: at a line's start or after a sentence's end (never after a number's dot, "5. Mai"),
 * the next word of its sentence in small letters ("Jan Novak", "Jan, son of" stay names).
 */
function opensSentence(text: string, at: number, length: number): boolean {
  let i = at - 1;
  while (i >= 0 && /\s/u.test(text[i]!) && text[i] !== "\n") i--;
  const start = i < 0 || text[i] === "\n" || (/[.!?…]/u.test(text[i]!) && i > 0 && !/\p{N}/u.test(text[i - 1]!));
  return start && /^\s+\p{Ll}/u.test(text.slice(at + length));
}

/**
 * What a reader read of its blocks: the parts of its entries it quotes from the record (when it quotes any), else its
 * entries — never a line of possible readings with their chances or of letters with theirs (a "%" in it), nor how it
 * describes the hand or how sure it is (hand, certainty); what it could not read only counts as unclear.
 */
function readOfBlocks(blocks: Finding[], lang?: string): Read {
  const lines = blocks.flatMap((b) => b.entries ?? []).filter((l) => !/%/u.test(l));
  const quoted = lines.flatMap((l) => [...l.matchAll(QUOTED)].map((m) => m[1]!));
  const unclear = blocks.reduce((n, x) => n + unclearOf(x), 0);
  const found = blocks.some((b) => b.result === "found");
  return quoted.length ? readOf(quoted.join(" "), unclear, found) : readOf(lines.join("\n"), unclear, found, true, lang);
}

/** What a reading of a document read: the people's names and ages, the events' dates and places (the reader's own fields). */
function readOfDocument(r: ReadResult): Read {
  const { unclear } = docText(r);
  const parts = r.entries.flatMap((e) => [...e.persons.flatMap((p) => [p.given, p.surname, p.age]), ...e.events.flatMap((v) => [v.date?.gedcom ?? v.date?.text, v.place?.text])]);
  // every word of its fields counts: a document's reader says what each one is
  const read = readOf(parts.filter(Boolean).join(" "), unclear, r.entries.length > 0);
  for (const w of read.words) if (!read.facts.has(w)) read.facts.set(w, w);
  return { ...read, maybe: [] };
}

/**
 * The new reading of a place against the earlier one, by what each read — the names and numbers of its transcript:
 * the same (shoda); all the earlier one read with more beside it, fewer places unclear, or found where it was unclear
 * (upřesněno); something the earlier one read that the new one does not — another name, date, number or place (rozchod).
 * Of a reader's own words, a capital that may only begin a sentence or be a noun in another place of the same sentence
 * ("Marie byla …" against "Anna byla …"): not sure, so refined, never the same. Nothing read: failed. `lang`: the language
 * the readers wrote their own words in (the research language).
 */
export function compareReadings(before: Finding[], now: Finding[], lang?: string): Comparison {
  return now.length ? compareRead(readOfBlocks(before, lang), readOfBlocks(now, lang)) : { result: "failed", before: [], now: [] };
}

/** A reading of a document again against the earlier one, as compareReadings (its people and events). */
export function compareDocuments(before: ReadResult, now: ReadResult | undefined): Comparison {
  if (!now || !now.entries.length) return { result: "failed", before: [], now: [] };
  return compareRead(readOfDocument(before), readOfDocument(now));
}

function compareRead(a: Read, b: Read): Comparison {
  const before = [...a.facts].filter(([k]) => !b.words.has(k)).map(([, w]) => w);
  const now = [...b.facts].filter(([k]) => !a.words.has(k)).map(([, w]) => w);
  if (before.length) return { result: "differ", before, now };
  // a maybe-name of one where the other has another between the same words
  const swapped = (x: Read, y: Read) => x.maybe.filter((m) => !x.facts.has(m.key) && !y.words.has(m.key) && y.maybe.some((o) => o.key !== m.key && o.prev === m.prev && o.next === m.next)).map((m) => m.word);
  const maybeNow = swapped(b, a);
  const surer = b.unclear < a.unclear || (b.found && !a.found);
  return { result: now.length || maybeNow.length || surer ? "refined" : "same", before, now: [...now, ...maybeNow] };
}

// ── what waits ──────────────────────────────────────────────────────────────────────────────────────────────────

/** A check that waits for the person's decision, in short: how many readings and places it found. */
export interface PendingFix {
  check: FixCheck;
  key: string;
  readings: number;
  items: number;
}

/** The number a check that waits is said with: its readings, or its places (its participants, its findings). */
export function pendingCount(p: PendingFix): number {
  return p.check.unit === "reading" ? p.readings : p.items;
}

const PENDING_FORMAT = 1;

interface PendingStored {
  v: number;
  stamp: string;
  pending: { id: string; key: string; readings: number; items: number }[];
}

function pendingFile(root: string): string {
  return path.join(root, ".strom", "cache", "fixes.json");
}

/**
 * What the checks are found by, told by the files alone (nothing of them read, no git started): the research's last
 * commit, strom.json, its readings' folder, this computer's records of its readers and views and of its documents
 * read, the saves of the agent's browser, the shared folder, the agent and model reading now, this strom. The same stamp: what waits is what was found then.
 */
export function fixesStamp(tree: Tree, env: FixEnv): string {
  const stat = fileStamp;
  const parts = [
    VERSION,
    FIX_CHECKS.map((c) => c.id).join(","),
    JSON.stringify(env),
    researchStamp(tree.root),
    stat(path.join(metricsDir(tree.root), "readers.jsonl")),
    stat(path.join(tree.root, ".strom", "views", "views.jsonl")),
    stat(path.join(tree.root, ".strom", "reads")),
    stat(path.join(tree.root, "notes", "readings")),
    // the saves once more of the agent's browser (again-waits)
    stat(path.join(tree.root, ".strom", "browser-saves.json")),
    JSON.stringify(tree.config.fixes ?? {}),
  ];
  return crypto.createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 32);
}

function keepPending(tree: Tree, stamp: string, states: FixState[]): void {
  if (tree.dryRun) return;
  const stored: PendingStored = {
    v: PENDING_FORMAT,
    stamp,
    pending: states.filter((s) => s.state === "pending").map((s) => ({ id: s.check.id, key: s.key, readings: s.found.readings, items: foundCount(s.found) })),
  };
  try {
    writeFileAtomic(pendingFile(tree.root), JSON.stringify(stored));
  } catch {
    // a folder that cannot be written: found again next time
  }
}

/** What waits as it was kept, while nothing it is found by changed since; else undefined. */
function keptPending(tree: Tree, env: FixEnv): PendingFix[] | undefined {
  try {
    const s = readJsonIfExists<PendingStored>(pendingFile(tree.root));
    if (!s || s.v !== PENDING_FORMAT || s.stamp !== fixesStamp(tree, env) || !Array.isArray(s.pending)) return undefined;
    return s.pending.flatMap((p) => {
      const check = fixCheck(p.id);
      return check ? [{ check, key: p.key, readings: p.readings, items: p.items }] : [];
    });
  } catch {
    return undefined;
  }
}

/**
 * The checks that wait for the person's decision (none in an archive): as kept, while nothing they are found by changed
 * (fixesStamp), else found now — `kept` only: undefined then, nothing looked through (the menu: found in the
 * background, refreshFixesSoon).
 */
export function pendingFixes(tree: Tree, env: FixEnv, o: { kept?: boolean; keep?: boolean } = {}): PendingFix[] | undefined {
  const here = new Set(checksHere(tree));
  const kept = keptPending(tree, env)?.filter((p) => here.has(p.check));
  if (kept || o.kept) return kept;
  try {
    return fixStates(tree, env, o)
      .filter((s) => s.state === "pending")
      .map((s) => ({ check: s.check, key: s.key, readings: s.found.readings, items: foundCount(s.found) }));
  } catch {
    // a check that cannot look (a record it does not know): nothing said, nothing in the way
    return [];
  }
}

/** The trees whose checks this process started looking through in the background: once each. */
const refreshing = ofFolder(new Set<string>());

/**
 * The checks looked through by a strom of its own (`strom fixes`, which keeps what waits), so that nothing waits for
 * them: the menu shows what was kept, and this when it is found. STROM_FIXES_REFRESH=now: here and now (the tests).
 */
export function refreshFixesSoon(tree: Tree, env: FixEnv, procEnv: Env): PendingFix[] | undefined {
  if (procEnv.STROM_FIXES_REFRESH === "now") return pendingFixes(tree, env);
  if (refreshing.has(tree.root) || tree.dryRun) return undefined;
  refreshing.add(tree.root);
  try {
    const { command, args } = stromLauncher();
    const child = spawn(command, [...args, "fixes", "--json"], {
      cwd: tree.root,
      env: { ...(procEnv as NodeJS.ProcessEnv), STROM_TREE: tree.root, STROM_SPAWNED: "1", STROM_TIMING: "" },
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    });
    child.on("error", () => undefined);
    child.unref();
  } catch {
    // looked through at the next start, or in strom doctor
  }
  return undefined;
}

/** One line of strom doctor: what waits, else nothing (none in an archive). */
export function fixesDoctorLine(tree: Tree, env: FixEnv, lang: string, keep = true): { status: "ok" | "warn"; text: string; fix?: string } {
  const pending = pendingFixes(tree, env, { keep }) ?? [];
  if (!pending.length) return { status: "ok", text: ui(lang, "ui.doc.fixes.ok") };
  const s = pending[0]!;
  return {
    status: "warn",
    text: ui(lang, s.check.unit === "place" ? "ui.doc.fixes.pending" : (`ui.doc.fixes.pending.${s.check.unit}s` as UIKey), { name: ui(lang, `ui.fixes.${s.check.id}.name` as UIKey), count: pendingCount(s) }),
    fix: `strom fixes show ${s.check.id}`,
  };
}


// ── the places read together, and what a check's texts say beside its counts ─────────────────────────────────────

/**
 * The places read together as their earlier reading read them: the images of one reading with the same question, part
 * and blindness are one strom read again (its batches as strom read makes them); a document alone.
 */
export function readsOf(items: FixItem[]): FixItem[][] {
  const out = new Map<string, FixItem[]>();
  for (const i of items) {
    const key = i.document ? `doc|${i.key}` : [i.reading, i.question, i.crop ?? "", i.blind ? "blind" : "", i.context ?? ""].join("|");
    out.set(key, [...(out.get(key) ?? []), i]);
  }
  return [...out.values()];
}

/** The readers the places take: a document read by two takes two; a reading of more images than a batch, more. */
export const readersOf = (items: FixItem[]) => readsOf(items).reduce((n, g) => n + (g[0]!.document ? (g[0]!.readers ?? 1) : Math.ceil(g.length / BATCH)), 0);

type Say = (key: UIKey, values?: Record<string, string | number>) => string;

/** "Claude Code · claude-opus-5-5" — "model unknown" where nothing says. */
export const fixModelText = (t: Say, key: string) => (key === UNKNOWN_KEY ? t("ui.fixes.model.unknown") : calibrationLabel(key, t("ui.settings.model.own")));

/** What a check's texts say beside its counts: the version that fixed it; of new-model the models before and now. */
export function fixTextValues(t: Say, s: FixState): Record<string, string | number> {
  const m = s.found.models;
  if (!m) return { since: s.check.since };
  return {
    since: s.check.since,
    now: fixModelText(t, m.now),
    before: m.before.map((b) => `${fixModelText(t, b.key)} (${t("ui.fixes.readings", { n: b.readings })})`).join(", "),
    newer: m.newer ? t("ui.fixes.new-model.newer") : "",
  };
}

// ── for the Strom app (the bridge's GET /fixes) ─────────────────────────────────────────────────────────────────

/** The languages a fix's title and summary are given to the app in. */
export const APP_FIX_LANGS = ["cs", "en", "de", "pl"] as const;

/** One check as the app shows it: what it is, what it found here, its state, whether strom fixes undo takes it back. */
/** At most this many IDs of each kind in an app's fix (`count` says how many it found). */
export const APP_FIX_TARGETS = 200;

export interface AppFixTargets {
  persons?: string[];
  families?: string[];
  places?: string[];
  sources?: string[];
  media?: string[];
}

/** The records a check's findings are of, by their kind: the owners of what it rewrites, the sources and images it reads again. */
export function fixTargets(f: FixFindings): AppFixTargets | undefined {
  const ids = new Set<string>();
  type Of = { owner?: string; record?: string; subject?: string[]; facts?: unknown };
  // the facts of one number (fact-numbers): each one's owner
  const owners = (r: Of) => (Array.isArray(r.facts) ? r.facts : []).map((x) => (x as { owner?: string } | null)?.owner);
  for (const r of [...(f.rewrites ?? []), ...(f.left ?? [])] as Of[]) for (const id of [r.owner, r.record, ...(r.subject ?? []), ...owners(r)]) if (id) ids.add(id);
  for (const t of f.towns ?? []) for (const r of t.fixes) for (const id of [r.owner, r.record]) if (id) ids.add(id);
  for (const i of f.items) {
    for (const s of i.sources) ids.add(s);
    if (i.media) ids.add(i.media);
    for (const p of i.document?.persons ?? []) ids.add(p);
  }
  const kinds: [keyof AppFixTargets, string][] = [["persons", "P"], ["families", "F"], ["places", "L"], ["sources", "S"], ["media", "M"]];
  const out: AppFixTargets = {};
  for (const [kind, prefix] of kinds) {
    const of = [...ids].filter((id) => new RegExp(`^${prefix}\\d+$`, "u").test(id)).sort(idOrder);
    if (of.length) out[kind] = of.slice(0, APP_FIX_TARGETS);
  }
  return Object.keys(out).length ? out : undefined;
}

export interface AppFix {
  id: string;
  title: Record<(typeof APP_FIX_LANGS)[number], string>;
  summary: Record<(typeof APP_FIX_LANGS)[number], string>;
  /** What `count` counts: readings (each read again whole), places, participants, findings of a sync, facts. */
  unit: FixCheck["unit"];
  /** How many it found to set right (of readings again: the readings). */
  count: number;
  /** Found and left as it is by its rules, each with why (strom fixes show): participant-names, street-places. */
  left?: number;
  state: FixStateName;
  /** strom fixes undo can put back what it set right (a check that rewrites, something of it still as it left it). */
  undoable: boolean;
  /** Of them, how many (with undoable). */
  applied?: number;
  /** When it was decided: set right or left as it is. */
  at?: string;
  /** Declined by putting back what it had set right (strom fixes undo): put back at `at`. */
  undone?: true;
  /** The records what it found is of — persons, families, places, sources, images (each at most APP_FIX_TARGETS, sorted). */
  targets?: AppFixTargets;
  /** What setting it right takes: free (rules, no agent), else the level of the readings again — only when found. */
  cost?: "free" | CostLevel;
  since: string;
  paid: boolean;
  /**
   * street-places: the municipalities whose numbers alone after the name wait for the person's answer (houses, or parts
   * of it) — only those strom would ask about now (answered ones never): the name as the research writes it most, its
   * key (folded, what the answer is kept by), how many facts and the places as written (each once, at most
   * APP_FIX_TOWN_PLACES). At most APP_FIX_TOWNS, the most facts first.
   */
  towns?: AppFixTown[];
}

export interface AppFixTown {
  town: string;
  key: string;
  count: number;
  places: string[];
}

/** How many municipalities /fixes names, and how many places of each. */
export const APP_FIX_TOWNS = 200;
export const APP_FIX_TOWN_PLACES = 20;

/** The municipalities waiting for the person's answer, as the app is told them (the most facts first). */
export function appFixTowns(f: FixFindings): AppFixTown[] | undefined {
  if (!f.towns?.length) return undefined;
  return [...f.towns]
    .sort((a, b) => b.fixes.length - a.fixes.length || a.key.localeCompare(b.key))
    .slice(0, APP_FIX_TOWNS)
    .map((t) => ({ town: t.town, key: t.key, count: t.fixes.length, places: t.places.slice(0, APP_FIX_TOWN_PLACES) }));
}

/**
 * strom's fixes of this research for the app: each check, what it found, its state and what it would take — free, as
 * strom fixes says it (no agent, no network, nothing written: what waits is not kept, the readings' cost only estimated
 * from the earlier readers here). Where nobody researches (`archive`: an archive, a research waiting for its agent) only
 * the checks that rewrite by rules — nothing of an agent said. A check that cannot look here is left out.
 */
export function fixesForApp(tree: Tree, settings: Settings, env: Env, o: { archive: boolean }): { rev: string; fixes: AppFix[] } {
  const fenv = fixEnvOf(settings, env, tree);
  const rev = fixesStamp(tree, fenv);
  const checks = o.archive ? FIX_CHECKS.filter(quietCheck) : FIX_CHECKS;
  const fixes = checks.flatMap((check): AppFix[] => {
    let s: FixState;
    try {
      s = fixStates(tree, fenv, { checks: [check], keep: false })[0]!;
    } catch {
      return [];
    }
    const said = (key: UIKey, values?: (t: Say) => Record<string, string | number>) =>
      Object.fromEntries(APP_FIX_LANGS.map((lang) => {
        const t: Say = (k, v = {}) => ui(lang, k, v);
        return [lang, t(key, values?.(t))];
      })) as AppFix["title"];
    const summary = !s.found.models && check.id === "new-model" ? said(`ui.fixes.${check.id}.idle` as UIKey) : said(`ui.fixes.${check.id}.what` as UIKey, (t) => fixTextValues(t, s));
    const count = check.unit === "reading" ? s.found.readings : foundCount(s.found);
    const applied = check.applied?.(tree) ?? 0;
    const found = foundCount(s.found);
    const targets = fixTargets(s.found);
    const towns = appFixTowns(s.found);
    const cost =
      check.remedy === "rewrite"
        ? "free"
        : found
          ? estimateFix(tree.root, { agent: fenv.reader!.agent, model: fenv.reader!.model, calls: readersOf(s.found.items), parallel: settings.readParallel(tree.config) }).level
          : undefined;
    return [
      {
        id: check.id,
        title: said(`ui.fixes.${check.id}.name` as UIKey),
        summary,
        unit: check.unit,
        count,
        ...(s.found.unsplit ? { left: s.found.unsplit } : {}),
        state: s.state,
        undoable: applied > 0,
        ...(applied ? { applied } : {}),
        ...(s.decision ? { at: s.decision.at } : {}),
        ...(s.decision?.undone ? { undone: true as const } : {}),
        ...(targets ? { targets } : {}),
        ...(cost ? { cost } : {}),
        since: check.since,
        paid: check.paid,
        ...(towns ? { towns } : {}),
      },
    ];
  });
  return { rev, fixes };
}
