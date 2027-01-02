// strom read — browse images with readers: batches of at most ten images, each
// read by an agent with a clean context that writes its report to
// notes/readings/ as it goes. The researcher gets back what they found, compact
// (strom readings shows it again). Readers never write to the research.

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { counted, lines, runs, runsArg } from "../cli/format.ts";
import { UsageError } from "../core/errors.ts";
import { kindOfPicture, readableFile } from "../core/readable.ts";
import { DEFAULT_READ_PARALLEL, READ_PARALLEL_MAX } from "../core/config.ts";
import type { Media, RecordSet, Task } from "../core/model.ts";
import { normId, requireRecord } from "../core/records.ts";
import { bookRoute } from "../core/samebook.ts";
import { pageOf } from "../core/calibration.ts";
import { coveringPart, findImage, framedApart, IMAGE_RANGE_MAX, imageOfRef, imageRange, onlyParts, regionText, sharperCover, wholeSizeOf } from "../core/media.ts";
import { cropOf, freshViews, halves, makeView, mediaOrient, parseCrop, readInHalves, shownMediaSize, tiles, type ViewMeta } from "../core/views.ts";
import { IMAGE_MAX, IMAGE_MAX_LARGE } from "../agents/images.ts";
import { viewSizesFor } from "../core/viewsizes.ts";
import { currentSession } from "../core/session.ts";
import { alsoHead, BATCH, BATCH_MAX, batches, NEXT_BLOCK, parseReport, questionLine, READER_MINUTES_HELP, readerPrompt, readerSettings, readerStall, viewCount, withoutNextBlock, type AlsoAsked, type Finding, type ReaderImage } from "../core/reader.ts";
import { exifOrientation, shownSize } from "../image/index.ts";
import { fileToShown, shownToFile, turnsAcross } from "../image/image.ts";
import { RUNNERS } from "../runners/index.ts";
import { withoutAgentMarks } from "../core/which.ts";
import { permissionPath } from "../agents/files.ts";
import { verifyFast } from "../core/integrity.ts";
import { shellArg, truncate } from "../cli/format.ts";
import { earlierLines, earlierReadings, loadReadings, summary, unclearBefore } from "./readings.ts";
import { addReaders } from "../core/session.ts";
import { refuseReadersWhenFinishing } from "../core/clock.ts";
import { recordReader, tokensOf, usageOpt } from "../core/metrics.ts";
import { readerLimit } from "../core/readstats.ts";
import { guardIndexFirst, INDEX_FIRST_DEFAULT } from "../core/indexfirst.ts";
import { bookViewSizes, readingOf, treeTuning, tuningOn } from "../core/tune.ts";
import { claimStem, draftOf, leaveReaderRoom, noReaderFor, readerAgent, readerAuthSaid, readerDesk, readerSessionName, readerRoomDir, readDraft, readerSlotFor, readersLang, refuseReadersInArchive, refuseReadersInSandbox, refuseReadersLoggedOut, refuseReadersWithoutCli, mirrorDraft, writeFresh } from "./readers.ts";
import { ui } from "../cli/ui.ts";
import { claudeLoginCommand } from "../core/claudedir.ts";
import { noReaderHere, refusedBySandbox } from "../core/sandbox.ts";
import { activeFetches, isRunWorker, lateImages } from "../core/fetching.ts";
import { clockUp } from "../core/net.ts";
import { EXIT, StromError } from "../core/errors.ts";
import { finishOf } from "../core/clock.ts";
import { limitResets } from "../core/planlimit.ts";
import { VERSION, type Tree } from "../core/tree.ts";
import { isAgent } from "../core/which.ts";
import { comparedLines, comparedNow } from "../core/readcompare.ts";
import { readingsSeen } from "../core/secondowed.ts";
import { alsoOutcomes, readAlso, recordAlso, togetherOffer, togetherSearches, togetherTasks, type AlsoOutcome } from "../core/together.ts";
import { heldSaid, readerSaid, secondHeld, secondReader, type ReaderChoice, type SecondHeld } from "../core/secondreader.ts";
import { writeInto } from "../core/inside.ts";

/**
 * Of an image registered only in parts, the part a crop of the whole image (fractions or pixels of it) is on, and the
 * crop in that part's fractions — none covers it: said, nothing fetched.
 */
function partCovering(parts: Media[], crop: string): { part: Media; crop: string } {
  const size = wholeSizeOf(parts.find((p) => wholeSizeOf(p)) ?? parts[0]!);
  const m = parts[0]!;
  const r = size ? parseCrop(crop, size.width, size.height) : undefined;
  const found = r && size ? coveringPart(parts, { x: r.x / size.width, y: r.y / size.height, w: r.w / size.width, h: r.h / size.height }) : undefined;
  if (!found)
    throw new UsageError(`image ${m.image} of ${m.recordset} is registered only in parts, and none of them covers --crop ${crop}: ${parts.map((p) => `${p.id} (part ${regionText(p.part!)})`).join(", ")}`, {
      hint: `a crop within one of those parts (fractions of the whole image), or name the part: ${parts.map((p) => p.id).join(" or ")}`,
    });
  return { part: found.part, crop: regionText(found.crop) };
}

/**
 * The copy a reader reads a crop of a whole image from (as strom media view shows it): the part fetched sharper that
 * holds the place, or nearly all of it (cut to it, the rest said); a sharper part that shows only some of it said. The
 * crop is of the picture as it is shown (upright by its EXIF); in the part, kept in `partCrops`.
 */
function sharperForReader(ctx: Context, all: Media[], m: Media, crop: string, partCrops: Map<string, string>, froms: Map<string, ReadFrom>): Media {
  const shared = ctx.settings.shared()?.value;
  if (m.part || !m.width || !m.height || m.recordset === undefined || m.image === undefined) return m;
  const o = mediaOrient(shared, m);
  const [W, H] = turnsAcross(o) ? [m.height, m.width] : [m.width, m.height];
  const px = parseCrop(crop, W, H);
  const cover = sharperCover(all, m, shownToFile({ x: px.x / W, y: px.y / H, w: px.w / W, h: px.h / H }, o));
  const say = (l: string) => (ctx.json ? ctx.io.stderr : ctx.io.stdout)(l + "\n");
  const ref = `${m.recordset}:${m.image}`;
  if (cover.near)
    say(`${ref}: ${cover.near.part.id}, a part of the image fetched sharper (${cover.near.gain.toFixed(1)}× the detail), shows ${regionText(fileToShown(cover.near.shows, o))} of the crop, not all of it — read from the whole image; that place sharper: strom read ${ref} --crop ${regionText(fileToShown(cover.near.shows, o))} …`);
  const s = cover.use;
  if (!s) return m;
  partCrops.set(s.part.id, regionText(fileToShown(s.crop, mediaOrient(shared, s.part))));
  froms.set(s.part.id, { whole: m, gain: s.gain });
  const rest = (s.out ?? []).map((x) => `strom media view ${ref} --crop ${regionText(fileToShown(x, o))}`);
  say(
    `${ref}: read from ${s.part.id}, ${s.part.part ? "a part of the image fetched sharper" : "a sharper copy of the image"} (${s.gain.toFixed(1)}× the detail)` +
      (s.cut ? `, cut to it: ${regionText(fileToShown(s.cut, o))} of the crop${rest.length ? ` — the rest (the whole image, less sharp): ${rest.join(" · ")}` : ""}` : ""),
  );
  return s.part;
}

/** The pages of a registered image that is a document of more than one (a TIFF of several pages, a PDF); none of another. */
function otherPages(tree: Tree, shared: string | undefined, m: Media): number | undefined {
  const file = shared && m.file ? path.join(shared, m.file) : undefined;
  if (!file || !["tiff", "pdf"].includes(kindOfPicture(file))) return undefined;
  const { pages } = readableFile(tree.root, file, { env: tree.env });
  return pages > 1 ? pages : undefined;
}

/** Who reads of strom read: the agent, its runner, model, effort and the views it takes. */
interface ReadBy {
  agent: string;
  runner: (typeof RUNNERS)[string];
  model: string | undefined;
  effort: string | undefined;
  sizes: ReturnType<typeof viewSizesFor>;
}

/**
 * The second reader this reading goes to: a blind one, the second reader on — whatever the command names (--model,
 * STROM_AGENT: an agent's word, never the person's choice of the second reader); the person's own in their terminal
 * (--agent, --model typed there) is theirs for that reading.
 */
function secondFor(ctx: Context, tree: Tree, opts: Record<string, unknown>): ReaderChoice | undefined {
  if (!opts.blind) return undefined;
  const s = secondReader(ctx.settings, tree.root);
  if (s.mode === "off" || !s.reader) return undefined;
  const typed = typeof opts.model === "string" || ctx.settings.agent(tree.config).source === "flag";
  return typed && ctx.interactive && !isAgent(ctx.env) ? undefined : s.reader;
}

/** What takes no question of another task (spec 212 K2.9): the option, else nothing. */
function alone(opts: Record<string, unknown>): string | undefined {
  return ["blind", "crop", "until-found", "again"].find((o) => opts[o] !== undefined && opts[o] !== false);
}

/** --also where it cannot be: read.together off, no book with --images, a reading of one question alone. */
function refuseAlso(ctx: Context, tree: Tree, opts: Record<string, unknown>, ofBook: boolean): void {
  const hint = "the same command without --also";
  if (!ctx.settings.readTogether(tree.config)) throw new UsageError("--also: more questions in one reading are off in this research (read.together, the person's choice)", { hint, code: "read.together.off" });
  const only = alone(opts);
  if (only) throw new UsageError(`--also does not go with --${only}: that reading has one question`, { hint });
  if (opts.alone) throw new UsageError("--also or --alone, not both");
  if (!ofBook) throw new UsageError("--also goes with a book and its images: strom read B0001 --images 40-69 …", { hint });
}

/**
 * The questions of other tasks this reading of a book is asked too (spec 212): those given, else — other tasks waiting
 * for the same book and years, a session at work and no --alone — the tasks named and nothing read (togetherOffer).
 * With no session (a person's own reading) they are only said. Nothing at all where read.together is off.
 */
function alsoFor(ctx: Context, tree: Tree, opts: Record<string, unknown>, o: { book: RecordSet; images: number[] }): AlsoAsked[] {
  if (!ctx.settings.readTogether(tree.config) || alone(opts) || opts.alone) return [];
  const session = currentSession(tree, ctx.env);
  const offered = togetherTasks(tree, { ...o, task: session?.task });
  if (Array.isArray(opts.also)) return readAlso(opts.also as string[], offered);
  if (!offered.length) return [];
  const offer = togetherOffer(offered, `strom read ${o.book.id} --images ${runsArg(o.images)} --question "…"`);
  if (session) throw offer;
  (ctx.json ? ctx.io.stderr : ctx.io.stdout)(`other tasks waiting for ${o.book.id} and these years: ${offered.slice(0, 4).map((t) => t.id).join(" ")} — their questions go into one reading with --also "<T…>: <question>"\n`);
  return [];
}

/** The most answers shown of one other question: the rest is in strom readings. */
const ALSO_SHOWN = 4;

/** What the other questions came to, for the session that read them along. */
function alsoLines(others: AlsoOutcome[]): string[] {
  if (!others.length) return [];
  const out = ["the questions of other tasks — each has its own search, none of the tasks is done by it:"];
  for (const o of others) {
    const said = [o.found.length ? `found on ${runs(o.found)}` : "", o.unclear.length ? `unclear on ${runs(o.unclear)}` : "", o.nothing.length ? `nothing on ${runs(o.nothing)}` : ""].filter(Boolean).join(" · ");
    out.push(`  ${o.letter} ${o.task}${o.search ? ` ${o.search}` : ""}: ${said || "no answer"}${o.unread.length ? ` · NOT answered on ${runs(o.unread)}: not read for ${o.task}` : ""}`);
    const told = o.answers.filter((a) => a.result !== "nothing" && a.entries?.length);
    for (const a of told.slice(0, ALSO_SHOWN)) out.push(`    ${a.image} ${a.result}: ${truncate(a.entries!.join(" / "), 240)}`);
    if (told.length > ALSO_SHOWN) out.push(`    … ${counted(told.length - ALSO_SHOWN, "more image")}`);
  }
  return out;
}

/** These images read for the task at work already, along with another task's question: said before they are read again. */
function readForThis(tree: Tree, ctx: Context, images: Media[]): string[] {
  const task = currentSession(tree, ctx.env)?.task;
  const book = images[0]?.recordset;
  if (!task || !book) return [];
  return togetherSearches(tree, task, { book, images: images.map((m) => m.image ?? 0) }).map(
    (s) => `read for ${task} already, with another task's question: ${s.id} [${s.result}] images ${s.scope.pages} "${truncate(s.question, 100)}" → strom readings ${s.together!.reading} — not again for the same question`,
  );
}

/** Claude Code said outright not signed in (asked now, as before every reader). */
function loggedOutNow(ctx: Context, agent: string): boolean {
  try {
    refuseReadersLoggedOut(ctx, agent, "strom read");
    return false;
  } catch {
    return true;
  }
}

/** The line Instead of a report's head: the second reader that did not read and why — "codex · gpt-6-astra · medium · limit · <until>". */
const insteadHead = (r: ReaderChoice, h: SecondHeld): string => [r.agent, r.model || "default", ...(r.effort ? [r.effort] : []), h.why, ...(h.resets ? [h.resets] : [])].join(" · ");

/** The whole image a crop was read of from a sharper copy of it, and that copy's detail (the record of the reading). */
interface ReadFrom {
  whole: Media;
  gain: number;
}

/** A crop as fractions of the picture as shown (W×H), four places: what a reading's head keeps of it. */
function cropFractions(crop: string, W: number, H: number): string {
  const r = parseCrop(crop, W, H);
  return [r.x / W, r.y / H, r.w / W, r.h / H].map((v) => Number(v.toFixed(4))).join(",");
}

/**
 * What a reading's head says of what each reader read (core/fixchecks.ts reads it back, strom fixes): the strom that
 * read, the agent and model, and the images — with a crop, each image whole as the crop was asked of it, and the
 * sharper copy it was read from (its id, the crop in it, its detail). Small, nothing of the image itself.
 */
export function readHead(o: { agent: string; model: string | undefined; effort?: string | undefined; instead?: string | undefined; images: { id: string; ref?: string; crop?: string; from?: { id: string; crop: string; gain: number } }[] }): string {
  const lines = [`Strom: ${VERSION}`, `Agent: ${o.agent}`, `Model: ${o.model ?? "default"}`];
  // the effort strom asked for, and the second reader that could not read in whose place this one read (optional lines:
  // a reading before strom kept them has none)
  if (o.effort) lines.push(`Effort: ${o.effort}`);
  if (o.instead) lines.push(`Instead: ${o.instead}`);
  if (o.images.some((i) => i.crop))
    for (const i of o.images)
      lines.push(`Image: ${i.id}${i.ref ? ` (${i.ref})` : ""}${i.crop ? ` · crop ${i.crop}` : ""}${i.from ? ` · from ${i.from.id} crop ${i.from.crop} (${i.from.gain.toFixed(1)}×)` : ""}`);
  else lines.push(`Images: ${o.images.map((i) => i.id).join(", ")}`);
  return lines.join("\n") + "\n";
}

/**
 * --images of strom read: a range ("40-69", "40–69", "40..69") or a list of numbers and ranges as strom says them back
 * ("5-19,21-39,41-43", "71, 77–88, 91–94") — the same parser as strom media view and strom readings (imageRange), at
 * most IMAGE_RANGE_MAX images in all: hundreds in one reading are a mistake, never a request.
 */
export function readImages(v: string): number[] {
  return imageRange(v, "--images", { reading: true });
}

/** One piece of a list the shell split at its spaces ("--images 5–19, 21–39, 41–43" gives "5–19," "21–39," "41–43"). */
const LIST_PIECE = /^\d+(?:\s*(?:[-–]|\.\.\.?)\s*\d+)?,?$/u;

/**
 * strom read B… --images with a list copied with its spaces: the shell gave its pieces after the first as arguments of
 * their own — taken back into the list (only when the first piece ends with a comma and each other one is a number or
 * a range); else as typed.
 */
export function joinedImages(args: string[], images: unknown): { args: string[]; images: unknown } {
  if (typeof images !== "string" || args.length < 2 || !/^[Bb]\d+$/u.test(args[0]!) || !/,\s*$/u.test(images)) return { args, images };
  const rest = args.slice(1);
  if (!rest.every((a) => LIST_PIECE.test(a.trim()))) return { args, images };
  return { args: [args[0]!], images: [images, ...rest].join(" ") };
}

/** Items run `size` at a time, in order; once `stop()` says so no more begin (those at work finish): the results of those begun. */
export async function pool<T, R>(items: T[], size: number, fn: (item: T, i: number) => Promise<R>, stop?: () => boolean): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length && !stop?.()) {
      const i = next++;
      results[i] = await fn(items[i]!, i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return stop ? results.slice(0, next) : results;
}

/**
 * pool() over items that come while it works: each worker takes the next one as soon as there is one (next() waits for
 * it, one caller at a time); undefined ends it. The results in the order the items came.
 */
export async function streamPool<T, R>(size: number, next: () => Promise<T | undefined>, fn: (item: T, i: number) => Promise<R>, stop?: () => boolean): Promise<R[]> {
  const results: R[] = [];
  let count = 0;
  let turn: Promise<T | undefined> = Promise.resolve(undefined);
  const take = () => (turn = turn.then(() => (stop?.() ? undefined : next())));
  const worker = async () => {
    for (;;) {
      const item = await take();
      if (item === undefined) return;
      const i = count++;
      results[i] = await fn(item, i);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
  return results;
}

/** How often strom read looks whether a fetch of its book at work registered more images. */
const FETCH_LOOK_MS = 1000;
/** How often strom read --until-found looks into the reports of the readers at work for a find. */
const FIND_LOOK_MS = 1000;

/** Images that come only after the archive's limit, said for the agent: when, and what meanwhile — never a wait. */
function lateSaid(book: string, late: { images: number[]; until: number }, run: boolean): string {
  return `images ${runs(late.images)} of ${book} come only after ${clockUp(late.until)}: the fetch at work waits for the archive's limit until then (strom fetch --status) — meanwhile other work: what needs nothing more from the archive, or the next task${run ? ` — strom session close --continue --summary "…" --next "…" --reason "…": the run comes back to the task once the fetch ended` : ""}; read them once they are here: strom read ${book} --images ${runsArg(late.images)} …; no sleeping, no waiting for them`;
}

/** Nothing to read now: the images come only after the archive's limit — exit 7 at once (as strom fetch says "later"). */
function lateError(book: string, late: { images: number[]; until: number }, run = false): StromError {
  const said = lateSaid(book, late, run);
  const cut = said.indexOf(" — meanwhile");
  return new StromError(`nothing to read now: ${said.slice(0, cut)}`, {
    exitCode: EXIT.later,
    hint: said.slice(cut + 3),
    code: "read.later",
    details: { retryAt: new Date(Math.ceil(late.until / 60_000) * 60_000).toISOString(), images: late.images, recordset: book },
  });
}

/** The question of a blind reading given none: the entry whole, as written (strom read --blind). */
export const BLIND_QUESTION = "Transcribe this entry completely, as written: names, dates, houses, relations, witnesses; mark what is uncertain with [?]";

register({
  path: ["read"],
  summary: "Browse images with readers: batches of ≤10, each a clean context writing its report — you get the finds, compact",
  group: "sources",
  tree: true,
  description:
    "The way to browse scans for every agent — also one with subagents of its own (use those for other work): about\n" +
    "a third of what your own subagents cost on the same images, every reading kept (strom readings), the places a\n" +
    "reader found unclear held against a negative, views as big as the readers' model takes them. Readers see only\n" +
    "their views and write only their report (notes/readings/); they never change the research. Record the result yourself:\n" +
    "a found entry after looking at it with your own eyes, and the search — also a negative one — with --by reader.\n" +
    "You get the found and unclear entries, what was illegible where nothing was found, and the gaps in the book;\n" +
    "the same later with strom readings (one image's whole block: strom readings B… --image N).\n" +
    `Views are as big as the readers' model takes them in whole (${IMAGE_MAX_LARGE} px for the newer models, else ${IMAGE_MAX}),\n` +
    "or as the person calibrated them for this agent and model (strom media calibrate).\n" +
    "A blind reading, a reading in a verify task and an image a reader found unclear before get a double page as its\n" +
    "two halves, overlapping at the gutter — each page sharper (two views: a reader takes fewer images). Otherwise a\n" +
    "spread is read whole. --half both for halves anyway, --whole for one view.\n" +
    "A HEIC, WebP, TIFF, GIF, BMP or PDF is read from a JPEG made of it, as it is shown (told by its content, not its name;\n" +
    "the file stays as it is). One that cannot be read here (damaged, cut short, nothing to convert it) is left out and said\n" +
    "with why; none that can: no reader starts. Of a TIFF or PDF of several pages only the first: strom document read.\n" +
    "A book strom fetch is fetching now can be read at once: readers begin on the images registered (a batch of\n" +
    "10 at a time) and the rest is waited for; images the fetch ended before are said exactly, never read. Images\n" +
    "that come only after the archive's limit (the fetch waits for it more than 15 min) are never waited for: read\n" +
    "what is here, the rest said with the time they come after — nothing here yet: exit 7 at once, other work.\n" +
    "--until-found, for ONE particular entry (a baptism, a marriage): once a reader reports a find no more readers begin\n" +
    "(those at work finish); the images read are said exactly and only they are searched (--result partial), never\n" +
    "the whole range. Not for every entry of a place or a surname, nor where a namesake may come after the find.\n" +
    "With a second reader on (strom agents second), --blind goes to it; at the end strom compares its reading with the\n" +
    "first one at what the facts stand on: the same, or both readings and what to do with them.\n" +
    "More questions in one reading (read.together, off unless the person turned it on): where other tasks wait for the\n" +
    "same book and years, strom names them (at most 4) before anything is read — the same command with --also\n" +
    "\"<T…>: <question>\" for those that fit, or --alone. Each of those tasks gets its own search over the images its\n" +
    "question was answered on (one left unanswered is not read for it), none is closed by it; a find is checked in its\n" +
    "own session. It makes sure no question is read for twice, not a cheap reading: with four more questions the reading\n" +
    "costs about a sixth more and takes longer, and it saves little or nothing over reading apart (tried with Claude,\n" +
    "Opus 5.6, effort medium). Not with --blind, --crop, --until-found.\n" +
    "It waits for its readers (often ten minutes or more): run it in the foreground and let it finish.\n" +
    "The readers are the agent's CLI (claude, codex, …): where only its desktop app is here, it refuses before anything\n" +
    "is read or estimated (code agent.cli-missing) — Claude: read with this tree's subagent strom-scan-reader instead.\n" +
    "Inside Codex's sandbox (below the level full) no reader starts: in a session strom started (strom run, strom chat)\n" +
    "the strom outside the sandbox starts them for you, as usual; elsewhere (Codex's desktop app) it refuses at once and\n" +
    "names the command whole for the person to run in a terminal (code reader.sandboxed).",
  args: [{ name: "images", description: "a record set (with --images), or images: M… or B…:<image>", variadic: true, required: true }],
  options: [
    { name: "images", type: "string", value: "<list>", description: `image numbers of the record set, e.g. 40-69 or 5-19,21-39 (at most ${IMAGE_RANGE_MAX} in all)` },
    { name: "question", type: "string", value: "<text>", description: "what to look for, what counts as a find and what to write down (page numbers only, one surname's entries, one entry whole) — the whole question: readers know nothing else" },
    { name: "context", type: "string", value: "<text>", description: "what is known that helps recognise the family (names, house, years)" },
    { name: "also", type: "string", multiple: true, value: "<T…: question>", description: "the question of another task waiting for this book and these years, read in the same go (repeatable, at most 4; only with read.together turned on by the person — strom read names those tasks): its answers go to a search of that task; not with --blind, --crop, --until-found" },
    { name: "alone", type: "boolean", description: "read for this question alone, though other tasks wait for the same book and years (read.together)" },
    { name: "blind", type: "boolean", description: "blind reading: transcribe exactly, no expectations (for verification) — without --question: the entry transcribed whole, what is uncertain marked" },
    { name: "again", type: "string", value: "<reading>", hidden: true, description: "the earlier reading this one reads again (strom fixes run): said in its head, never offered by a fix again" },
    { name: "half", type: "string", value: "<side>", description: "left or right: only that page of each spread; both: each spread as its two halves" },
    { name: "whole", type: "boolean", description: "each image in one view, also a double page (cheaper; small script may be illegible)" },
    { name: "crop", type: "string", value: "<x,y,w,h>", description: "only this part of each image, at full resolution (an entry to verify: find it with strom media view --grid)" },
    { name: "contrast", type: "boolean", description: "more contrast (faded ink)" },
    { name: "max", type: "string", value: "<px>", description: `size of the views (default: what the readers' model takes, ${IMAGE_MAX} or ${IMAGE_MAX_LARGE}); smaller = cheaper browsing` },
    { name: "batch", type: "string", value: "<n>", description: `views per reader — a double page in halves is two (default ${BATCH}, fewer where strom tuned the reading of this agent and model: strom config get reading.batch; at most ${BATCH_MAX})` },
    { name: "parallel", type: "string", value: "<n>", description: `readers at the same time, 1 to ${READ_PARALLEL_MAX} (default ${DEFAULT_READ_PARALLEL}, or the setting read.parallel: strom config set read.parallel <n>) — counted for the computer: readers of other readings here take their share, a reader waits for a free one` },
    { name: "model", type: "string", value: "<model>", description: "model of the readers (default: model.vision — never weaker for handwriting)" },
    { name: "minutes", type: "string", value: "<n>", description: READER_MINUTES_HELP, mistaken: ["timeout", "time", "time-limit", "max-minutes"] },
    { name: "until-found", type: "boolean", description: "no more readers once one reports a find (those at work finish) — only for ONE particular entry, never for every entry of a place or a surname, nor where a namesake may follow; only the images read are searched (--result partial)" },
    { name: "no-index", type: "boolean", description: `browse the images although an index of the book's parish and years is known (read already, or of no use here) — from ${INDEX_FIRST_DEFAULT} images on (the person's answer: strom media calibrate --questions) strom names the index first, and a session of strom run needs this to go on` },
  ],
  examples: [
    'strom read B0001 --images 40-69 --question "Every baptism of the surname Novák (Nowak, Nowack) in 1820-1824: the child, date, house, both parents and their parents"',
    'strom read B0001 --images 40-69 --until-found --question "The baptism of Jan Novák, born about 1822 in house 12, son of Josef: the entry whole"',
    'strom read B0001 --images 40-69 --question "Every baptism of the surname Novák in 1820-1824" --also "T0012: The marriage or death of Marie Dvořáková, house 7, 1820-1824: the entry whole"',
    'strom read B0001:2 --blind --crop 0.05,0.40,0.45,0.18 --question "Transcribe this entry completely; mark what is uncertain with [?]"',
  ],
  run: async (ctx: Context, { args: typed, opts }) => {
    const tree = ctx.tree();
    refuseReadersInArchive(ctx, tree, "strom read");
    // the readers' agent CLI not here (its desktop app alone): said before anything is prepared or estimated
    refuseReadersWithoutCli(ctx, tree, "strom read");
    // a list copied with its spaces, split by the shell: one list again
    const { args, images: imagesOpt } = joinedImages(typed, opts.images);
    // a blind reading asks for the entry whole: its question may be left out (a person running the reading an agent's
    // sandbox refused: 1211)
    const question = (typeof opts.question === "string" && questionLine(opts.question).trim()) || (opts.blind ? BLIND_QUESTION : "");
    const contextSaid = typeof opts.context === "string" ? questionLine(opts.context) : undefined;
    if (!question) throw new UsageError("--question is required", { hint: "the whole question: what to look for, what counts as a find, which years and names (--blind alone: the entry transcribed whole)" });
    const all = tree.list<Media>("media");
    let also: AlsoAsked[] = []; // (questions of other tasks: spec 212)
    if (opts.also !== undefined) refuseAlso(ctx, tree, opts, typeof imagesOpt === "string" && args.length === 1);
    let images: Media[];
    let label: string;
    // an image registered only in parts, named as an image of its book: the crop asked, in the part that covers it
    const partCrops = new Map<string, string>();
    // a crop read from a sharper copy: the whole image it is of (the record of the reading)
    const froms = new Map<string, ReadFrom>();
    // the images of the book a fetch at work is still to register (core/fetching.ts): read as they come
    let fetching: { book: RecordSet; asked: number[]; coming: number[] } | undefined;
    // images only a fetch waiting for its archive longer than BACKGROUND_OFFER_MS brings: never waited for (1207 — a
    // session stood in strom read for images coming after an archive's hourly cap), said with the time they come after
    let afterLimit: { images: number[]; until: number } | undefined;
    if (args.length === 1 && /^[Bb]\d+$/.test(args[0]!)) {
      const b = requireRecord<RecordSet>(tree, args[0]!, "recordset");
      if (typeof imagesOpt !== "string") throw new UsageError("which images?", { hint: `--images 40-69 (strom media list --recordset ${b.id})` });
      // a range or a list with gaps (5-19,21-39): exactly the images it names, never those between its runs
      const asked = readImages(imagesOpt);
      const wanted = new Set(asked);
      const lo = asked[0]!;
      const hi = asked[asked.length - 1]!;
      const askedSaid = runs(asked);
      // each image once, as the sharpest copy of it
      const nums = [...new Set(all.filter((m) => m.recordset === b.id && !m.part && m.image !== undefined && wanted.has(m.image)).map((m) => m.image!))];
      images = nums.sort((x, y) => x - y).map((n) => findImage(all, b.id, n)!);
      const coming = [...new Set(activeFetches(tree.root, b.id).flatMap((f) => f.images))].filter((n) => wanted.has(n) && !nums.includes(n)).sort((x, y) => x - y);
      afterLimit = lateImages(activeFetches(tree.root, b.id), coming);
      const soon = afterLimit ? coming.filter((n) => !afterLimit!.images.includes(n)) : coming;
      // nothing here to read and nothing else coming soon: said at once, exit 7 — other work meanwhile, never a wait
      if (afterLimit && !nums.length && !soon.length) throw lateError(b.id, afterLimit, isRunWorker(ctx.env.STROM_WORKER));
      if (soon.length) fetching = { book: b, asked, coming: soon };
      // Images only in parts (a half, a detail): readers read whole images. A book with a connector gets them through
      // it (the connector of its images fetched before), never by hand (N0285: "media add" in a run nobody watches).
      const inParts: number[] = [];
      for (const n of asked) if (!nums.includes(n) && onlyParts(all, b.id, n).length) inParts.push(n);
      const route = bookRoute(tree, b.id);
      const whole = (which: string) => (route ? `strom fetch ${route.connector} ${route.book} --images ${which} --recordset ${b.id}` : `strom media add <folder> --recordset ${b.id}`);
      const partsSaid = inParts.length ? `registered only in parts (images ${runs(inParts)}): readers need whole images` : undefined;
      if (images.length === 0 && !fetching) throw new UsageError(partsSaid ? `no whole ${asked.length === 1 ? `image ${lo}` : `images ${askedSaid}`} of ${b.id}: ${partsSaid}` : `no registered images ${askedSaid} of ${b.id}`, { hint: whole(runsArg(asked)) });
      if (partsSaid) (ctx.json ? ctx.io.stderr : ctx.io.stdout)(`${b.id}: ${partsSaid}, these are not read → ${whole(runsArg(inParts))}\n`);
      label = `${b.id}-${lo}-${hi}`;
      // a book browsed where an index of its parish is known and not searched for this: the index first (D3)
      guardIndexFirst(tree, {
        settings: ctx.settings,
        env: ctx.env,
        book: b,
        n: images.length + (fetching?.coming.length ?? 0),
        question,
        noIndex: Boolean(opts["no-index"]),
        command: `strom read ${b.id} --images ${runsArg(asked)} …`,
        say: (l) => (ctx.json ? ctx.io.stderr : ctx.io.stdout)(l + "\n"),
      });
      // the questions of other tasks waiting for the same book and years (spec 212, read.together): named before
      // anything is read, asked in the same reading
      also = alsoFor(ctx, tree, opts, { book: b, images: asked });
    } else {
      images = args.map((a) => {
        const at = /^([Bb]\d+):(\d+)$/.exec(a.trim());
        if (!at) {
          // a copy of an image: the sharpest copy of it is read — not for a copy of another frame (a screenshot of the
          // screen around the scan, 1124): a place asked on it is elsewhere on the image
          const m = requireRecord<Media>(tree, normId(a), "media");
          const image = !m.part && m.recordset !== undefined && m.image !== undefined ? findImage(all, m.recordset, m.image) : undefined;
          return image && !framedApart(m, image) ? image : m;
        }
        const b = requireRecord<RecordSet>(tree, at[1]!, "recordset");
        // registered only in parts: a crop of the whole image is read from the part that covers it
        const parts = onlyParts(all, b.id, Number(at[2]));
        if (parts.length && typeof opts.crop === "string") {
          const picked = partCovering(parts, opts.crop);
          partCrops.set(picked.part.id, picked.crop);
          return picked.part;
        }
        const m = imageOfRef(all, b.id, Number(at[2]));
        if (!m && activeFetches(tree.root, b.id).some((f) => f.images.includes(Number(at[2]))))
          throw new UsageError(`image ${at[2]} of ${b.id} is being fetched now (strom fetch at work), not registered yet`, { hint: `strom read ${b.id} --images ${at[2]}-${at[2]} … waits for it` });
        if (!m) throw new UsageError(`image ${at[2]} of ${b.id} is not registered`, { hint: `strom media list --recordset ${b.id}` });
        return m;
      });
      label = images.map((m) => m.id).join("-").slice(0, 40);
    }
    // a crop of a whole image a part fetched sharper holds (or nearly all of, cut to it): read from that part; one that
    // shows only some of it said (as strom media view does)
    if (typeof opts.crop === "string") images = images.map((m) => sharperForReader(ctx, all, m, opts.crop as string, partCrops, froms));
    // inside a sandbox that lets no agent start (Codex's): said at once, nothing prepared
    refuseReadersInSandbox(ctx, "strom read");
    // as at the start of the session at work: what strom tuned for the readers' agent and model holds for all of it
    const since = currentSession(tree, ctx.env)?.started;
    // who reads: the first reader — the research's agent, exactly as its settings say — and of a blind reading the second
    // one the person chose (core/secondreader.ts), when it can read now; else the first one, and why is said
    const readBy = (id: string, model: string | undefined, effort: string | undefined): ReadBy => {
      const runner = RUNNERS[id];
      if (!runner) throw noReaderFor(id, "strom read");
      return { agent: id, runner, model, effort, sizes: viewSizesFor(ctx.settings, id, tree.config, model, tree.root) };
    };
    const firstBy = (): ReadBy => {
      const id = readerAgent(ctx, tree);
      if (!RUNNERS[id]) throw noReaderFor(id, "strom read");
      // Claude Code in the terminal said outright not logged in: no reader started, said with how to log in (K040)
      refuseReadersLoggedOut(ctx, id, "strom read");
      return readBy(id, typeof opts.model === "string" ? opts.model : ctx.settings.models(id, tree.config).vision, ctx.settings.effort(id, tree.config)?.value);
    };
    const secondSet = secondFor(ctx, tree, opts);
    let second: ReadBy | undefined;
    // the second reader that did not read, and why: each report of the first one in its place says it
    let instead: SecondHeld | undefined;
    if (secondSet) {
      instead = secondHeld(tree.root, ctx.env, secondSet) ?? (loggedOutNow(ctx, secondSet.agent) ? { why: "auth" } : undefined);
      if (!instead) second = readBy(secondSet.agent, secondSet.model || undefined, secondSet.effort || undefined);
    }
    let by: ReadBy = second ?? firstBy();
    const agentId = by.agent;
    const model = by.model;
    const sizes = by.sizes;
    const tuned = treeTuning(tree, ctx.settings);
    // a reader's batch: smaller where the readers of this agent and model lost their context (core/tune.ts, A2)
    const size = opts.batch === undefined ? readingOf(ctx.settings.config, sizes.key, { since, on: tuningOn(ctx.settings), root: tree.root }).readerBatch : Number(opts.batch);
    if (!Number.isInteger(size) || size < 1) throw new UsageError("--batch must be a positive number");
    // readers at the same time: --parallel, else read.parallel (the tree's, else the user's), else DEFAULT_READ_PARALLEL
    const parallel = opts.parallel === undefined ? ctx.settings.readParallel(tree.config) : Number(opts.parallel);
    if (!Number.isInteger(parallel) || parallel < 1 || parallel > READ_PARALLEL_MAX) throw new UsageError(`--parallel is a whole number from 1 to ${READ_PARALLEL_MAX}`, { hint: `readers at the same time (default ${DEFAULT_READ_PARALLEL}; strom config set read.parallel <n> keeps another)` });
    // a reader's time limit: by hand, else by what it is given and what the readers before it needed (readerLimit)
    const minutesSaid = opts.minutes === undefined ? undefined : Number(opts.minutes);
    if (minutesSaid !== undefined && !(minutesSaid > 0)) throw new UsageError(`invalid --minutes "${String(opts.minutes)}"`, { hint: "the minutes one reader may take, e.g. 10" });
    const sides = opts.half as "left" | "right" | "both" | undefined;
    if (sides && !["left", "right", "both"].includes(sides)) throw new UsageError("--half is left, right or both");
    if (sides && opts.whole) throw new UsageError("--half or --whole, not both");
    const half = sides === "both" ? undefined : sides;
    // as big as the readers' model takes an image in whole (bigger: the agent shrinks it itself) — or as a person
    // calibrated it for this agent and model (strom media calibrate)
    const cap = sizes.read;
    const maxAll = opts.max === undefined ? undefined : Number(opts.max);
    if (maxAll !== undefined && !(maxAll >= 100)) throw new UsageError(`invalid --max "${String(opts.max)}"`, { hint: `the long side of a view in px, e.g. ${cap}` });
    // A double page in halves where reading closely matters: a blind reading, a verify task, an image found unclear before.
    const task = currentSession(tree, ctx.env)?.task;
    const why = opts.blind ? "blind reading" : task && tree.get<Task>(task)?.level === "verify" ? "verification" : undefined;
    const unclearAgo = why || sides || opts.whole || typeof opts.crop === "string" ? new Set<string>() : unclearBefore(tree, images);
    // a book read worse than the others (core/tune.ts, A1): its views as big as the model takes them, a spread in halves
    const bookSizes = (m: Media) => bookViewSizes(by.sizes, tuned, m.recordset, since);
    const sharp = (m: Media) => sides === "both" || (!opts.whole && (Boolean(why) || unclearAgo.has(m.id) || !!bookSizes(m).halves));

    // Views at browsing size; the readers may open exactly these. Each recorded as a reader's, its size kept for the
    // record of the reader (core/metrics.ts).
    // The size of an image's views and where it came from: --max, else its book's where strom tuned it, else the
    // calibration's or the default — the same for its views and for the record of its reader.
    const capOf = (m: Media): { cap: number; capFrom: NonNullable<ViewMeta["capFrom"]> } => {
      if (maxAll !== undefined) return { cap: maxAll, capFrom: "option" };
      const book = bookSizes(m);
      return { cap: book.read, capFrom: book.tuned ? `tuned:${book.tuned}` : by.sizes.calibrated ? "calibrated" : "default" };
    };
    const byMedia = new Map(images.map((m) => [m.id, m]));
    const pixels = new Map<string, number>();
    const view =(file: string, m: Media, spec: Parameters<typeof makeView>[3], kind?: "whole" | "half" | "crop" | "split") => {
      // a small crop enlarged as the model takes it, above a calibrated reading size (never above --max asked)
      const v = makeView(tree, file, m.id, { min: by.sizes.min, ...(opts.max === undefined ? { liftMax: by.sizes.max } : {}), ...spec }, { reader: true, capFrom: capOf(m).capFrom, ...(kind ? { kind } : {}) });
      pixels.set(v.file, v.width * v.height);
      return v;
    };
    // who the views of an image were made for: made again for the first reader where the second one could not read
    const madeFor = new Map<string, ReadBy>();
    const prepare = (m: Media): ReaderImage => {
      madeFor.set(m.id, by);
      return prepareFor(m);
    };
    // of a picture whose record says no size (a HEIC, PDF, WebP, TIFF, GIF or BMP): that of the JPEG made of it for reading
    const shownSizes = new Map<string, { width: number; height: number } | undefined>();
    const sizeFor = (m: Media) => {
      if (!shownSizes.has(m.id)) shownSizes.set(m.id, shownMediaSize(tree, ctx.settings.shared()?.value, m));
      return shownSizes.get(m.id);
    };
    const prepareFor = (m: Media): ReaderImage => {
      // this image's book: bigger where strom tuned it
      const max = capOf(m).cap;
      const b = m.recordset ? tree.get<RecordSet>(m.recordset) : undefined;
      const file = path.join(ctx.settings.shared()!.value, m.file);
      const page = m.page ?? (b && m.image !== undefined ? pageOf(b, m.image) : undefined);
      const contrast = Boolean(opts.contrast);
      // the image as a reader sees it: upright (a photo turned by its EXIF has its sides swapped)
      const across = fs.existsSync(file) && turnsAcross(exifOrientation(file));
      const W = m.width && m.height ? (across ? m.height : m.width) : sizeFor(m)?.width;
      const H = m.width && m.height ? (across ? m.width : m.height) : sizeFor(m)?.height;
      if (typeof opts.crop === "string" && W && H) {
        // a crop is read at full resolution — in overlapping parts when it is bigger than one look
        const all = tiles(parseCrop(partCrops.get(m.id) ?? opts.crop, W, H), max);
        const parts = all.map((t) => ({ label: t.label, view: view(file, m, { crop: t.crop, max, contrast }, all.length > 1 ? "split" : "crop").file }));
        return { id: m.id, image: m.image, page, view: parts[0]!.view, ...(parts.length > 1 ? { parts } : {}) };
      }
      if (typeof opts.crop === "string") {
        // its size not known, so its file cannot be read here: the view says why — never the whole image read instead
        view(file, m, { max, contrast });
        throw new StromError(`${m.id}: its size cannot be told, so --crop cannot be cut out of it — the original stays as it is`, { code: "read.convert", params: { file: m.id }, hint: `the whole image: strom read ${m.id} without --crop` });
      }
      const size = !opts.whole && fs.existsSync(file) ? (W && H ? { width: W, height: H } : shownSize(new Uint8Array(fs.readFileSync(file)))) : undefined;
      if (size && half) {
        // one page of a spread, with the strip past the gutter (a scan is seldom centred on it)
        const v = view(file, m, { crop: cropOf(halves(size.width, size.height)[half]), max, contrast }, "half");
        return { id: m.id, image: m.image, page, view: v.file };
      }
      if (size && sharp(m) && (sides === "both" || readInHalves(size.width, size.height, max) || (!!bookSizes(m).halves && size.width > size.height))) {
        // a double page read closely: each half sharper than the whole in one view
        const { left, right } = halves(size.width, size.height);
        const parts = [
          { label: "left half", view: view(file, m, { crop: cropOf(left), max, contrast }, "half").file },
          { label: "right half", view: view(file, m, { crop: cropOf(right), max, contrast }, "half").file },
        ];
        return { id: m.id, image: m.image, page, view: parts[0]!.view, parts, halves: true };
      }
      const v = view(file, m, { half, max, contrast });
      return { id: m.id, image: m.image, page, view: v.file };
    };
    // an image that cannot be made readable here (damaged, nothing converts it): named with why, never given to a
    // reader; the others are read. None to read: its reason is the answer, and no reader starts.
    const unreadable = new Map<string, { m: Media; error: StromError }>();
    const prepareOr = (m: Media): ReaderImage[] => {
      try {
        const got = prepare(m);
        const pages = otherPages(tree, ctx.settings.shared()?.value, m);
        if (pages) more.push(`${m.id} is a document of ${pages} pages: only its first is read here — all of them: strom document read ${m.id}`);
        return [got];
      } catch (e) {
        if (!(e instanceof StromError) || !e.code?.startsWith("read.")) throw e;
        unreadable.set(m.id, { m, error: e });
        return [];
      }
    };
    const more: string[] = [];
    const prepared: ReaderImage[] = images.flatMap(prepareOr);
    // what the task does then: it waits for whole files, it does not come round to the same images again
    const waitsFor = () => {
      const task = currentSession(tree, ctx.env)?.task;
      return task ? `strom task wait ${task} --on "<which image, what is wrong with its file — impersonal, in the research language>"` : undefined;
    };
    const noneReadable = (): StromError => {
      const all = [...unreadable.values()];
      const e = all[0]!.error;
      const alike = all.every((x) => x.error.code === e.code && x.error.textCode === e.textCode);
      const names = all.slice(0, 3).map((x) => x.error.params?.file ?? x.m.id).join(", ") + (all.length > 3 ? ` +${all.length - 3}` : "");
      const wait = waitsFor();
      return new StromError(all.length === 1 ? e.message : `none of these ${all.length} images can be read here: ${all.slice(0, 3).map((x) => x.error.message).join("; ")}${all.length > 3 ? `; and ${all.length - 3} more` : ""}`, {
        exitCode: e.exitCode,
        code: e.code!,
        params: { ...e.params, file: alike ? names : (e.params?.file ?? names) },
        ...(e.textCode ? { textCode: e.textCode } : {}),
        ...(e.hintCode ? { hintCode: e.hintCode } : {}),
        hint: [e.hint, wait ? `reading again ends the same until then: ${wait}` : undefined].filter(Boolean).join("\n"),
      });
    };
    if (!prepared.length && !fetching && unreadable.size) throw noneReadable();
    // what each reader read, for the head of its report: the image whole as the crop was asked of it, the sharper copy
    // it was read from
    const readOf = (g: ReaderImage) => {
      const m = byMedia.get(g.id)!;
      const ref = m.recordset !== undefined && m.image !== undefined ? `${m.recordset}:${m.image}` : undefined;
      if (typeof opts.crop !== "string") return { id: m.id, ...(ref ? { ref } : {}) };
      const f = froms.get(m.id);
      const whole = f?.whole ?? m;
      const size = whole.part ? wholeSizeOf(whole) : whole.width && whole.height ? { width: whole.width, height: whole.height } : undefined;
      const across = turnsAcross(mediaOrient(ctx.settings.shared()?.value, whole));
      const shown = size ? undefined : sizeFor(whole);
      const [W, H] = size ? (across ? [size.height, size.width] : [size.width, size.height]) : shown ? [shown.width, shown.height] : [0, 0];
      const crop = W && H ? cropFractions(opts.crop, W, H) : opts.crop;
      return { id: whole.id, ...(ref ? { ref } : {}), crop, ...(f ? { from: { id: m.id, crop: partCrops.get(m.id) ?? "", gain: f.gain } } : {}) };
    };
    const progress = (s: string) => (ctx.json ? ctx.io.stderr : ctx.io.stdout)(s + "\n");
    const saidLang = readersLang(ctx, tree);
    const whoSaid = (w: ReadBy) => readerSaid({ agent: w.agent, model: w.model ?? "", effort: w.effort ?? "" }, ctx.env);
    // in the lines as it goes and in the answer: who read second, or that the first one read in its place and why
    const secondLine = (): string | undefined =>
      !secondSet ? undefined : instead ? ui(saidLang, "ui.read.second.not", { reader: readerSaid(secondSet, ctx.env), why: heldSaid(saidLang, instead), first: whoSaid(by) }) : ui(saidLang, "ui.read.second", { reader: readerSaid(secondSet, ctx.env) });
    if (secondSet) progress(secondLine()!);
    // The same images read before: said, never refused (another question, a blind check).
    const earlier = earlierReadings(tree, images);
    for (const l of earlierLines(earlier)) progress(l);
    if (typeof imagesOpt === "string") for (const l of readForThis(tree, ctx, images)) progress(l);
    const groups = fetching ? [] : batches(prepared, size, viewCount);
    // A fetch of the book at work: a reader begins as soon as a batch of its images is registered, the rest waits for
    // them; what the fetch did not register before it ended is said exactly (never read, never a negative).
    let taken = 0;
    const nextGroup = async (): Promise<ReaderImage[] | undefined> => {
      const f = fetching!;
      const isPrepared = (n: number) => prepared.some((p) => p.image === n) || [...unreadable.values()].some((x) => x.m.image === n);
      let seen = -1;
      let ended = false;
      for (;;) {
        const live = activeFetches(tree.root, f.book.id);
        // a fetch that began to wait for its archive longer than BACKGROUND_OFFER_MS meanwhile: its images not waited
        // for (said with the time they come after), the others as they come
        const lateNow = lateImages(live, f.coming.filter((n) => !isPrepared(n)));
        if (lateNow) afterLimit = { images: [...new Set([...(afterLimit?.images ?? []), ...lateNow.images])].sort((x, y) => x - y), until: Math.min(afterLimit?.until ?? Infinity, lateNow.until) };
        const isLate = (n: number) => !!afterLimit?.images.includes(n);
        const stillComing = new Set(live.flatMap((x) => x.images).filter((n) => !isLate(n)));
        const left = f.coming.filter((n) => stillComing.has(n) && !isPrepared(n));
        const registered = live.reduce((n, x) => n + x.registered, 0);
        // what the fetch registered since (once more after it ended): read afresh, prepared as the others
        if (registered !== seen || (!left.length && !ended)) {
          seen = registered;
          if (!left.length) ended = true;
          tree.reread();
          const now = tree.list<Media>("media");
          for (const n of f.coming) {
            if (isPrepared(n)) continue;
            const m = findImage(now, f.book.id, n);
            if (!m || m.part) continue;
            images.push(m);
            byMedia.set(m.id, m);
            prepared.push(...prepareOr(m));
          }
        }
        // the session asked to finish, or a reader found it (--until-found): no new reader, what is not read is said
        if ((ctx.env.STROM_SESSION && finishOf(tree.root, ctx.env.STROM_SESSION)) || stopped()) return undefined;
        const rest = prepared.slice(taken);
        const stillLeft = f.coming.filter((n) => stillComing.has(n) && !isPrepared(n));
        // while more come a reader gets a whole batch; once nothing more comes, what is left is split evenly
        const full = batches(rest, size, viewCount, { even: !stillLeft.length });
        // a reader gets a whole batch while more come; what is left once nothing more comes
        if (rest.length && (!stillLeft.length || full.length > 1 || full[0]!.reduce((n, g) => n + viewCount(g), 0) >= Math.min(BATCH_MAX, size))) {
          const g = full[0]!;
          taken += g.length;
          groups.push(g);
          return g;
        }
        if (!stillLeft.length) return undefined;
        await new Promise((r) => setTimeout(r, FETCH_LOOK_MS));
      }
    };
    if (fetching) progress(`… images ${runs(fetching.coming)} of ${fetching.book.id} are being fetched now (strom fetch at work): read as they are registered`);
    const day = new Date().toISOString().slice(0, 10);
    const reportsDir = path.join(tree.root, "notes", "readings");
    fs.mkdirSync(reportsDir, { recursive: true });

    refuseReadersWhenFinishing(tree.root, ctx.env);
    // Another reading of the same images on the same day keeps the earlier reports — also one started at the same
    // moment in another process: each its own stem, so its own readers, usage, logs, reports and records (claimStem)
    const stem = claimStem(tree.root, "read", `${day}-${label}`, (s) => fs.existsSync(path.join(reportsDir, `${s}-1.md`)));
    // a reader refused by a sandbox that does not say so (core/sandbox.ts): no more are started
    let refused = false;
    // --until-found: the first reader that reports a find (in its report as it goes, or when it ends) — no more begin
    const untilFound = Boolean(opts["until-found"]);
    let foundBy: number | undefined;
    const atWork = new Map<number, string>();
    const sawFind = (k: number, text: string) => {
      if (foundBy === undefined && parseReport(text).some((f) => f.result === "found")) {
        foundBy = k;
        progress(`★ reader ${k + 1} reported a find (--until-found): no more readers begin, those at work finish`);
      }
    };
    const look = untilFound
      ? setInterval(() => {
          for (const [k, report] of atWork) {
            try {
              sawFind(k, fs.readFileSync(report, "utf8"));
            } catch {
              // (a report being written: looked at again in a moment)
            }
          }
        }, FIND_LOOK_MS)
      : undefined;
    const stopped = () => foundBy !== undefined;
    // each reader in a slot of this computer's readers (readerSlotFor): none free in time — not started, said as failed
    const readGroup = async (group: ReaderImage[], k: number) => {
      const slot = refused ? { release: () => {} } : await readerSlotFor(ctx, tree, `reader ${k + 1}`, parallel, progress, stopped);
      if ("busy" in slot) return { group, report: path.join(reportsDir, `${stem}-${k + 1}.md`), outcome: "error" as const, cost: undefined, findings: [] as Finding[], minutes: 0, stalled: false, busy: slot.busy };
      try {
        const r = await readGroupIn(group, k, by);
        // the second reader stopped with nothing read — its limit, signed out, its model refused: the first one reads
        // these images, and all that come after (a reader that read something, or took too long, stands as it is)
        const why = "cannot" in r && second && r.by === second && !r.findings.length ? r.cannot : undefined;
        if (!why) return r;
        if (by === second) {
          let first: ReadBy;
          try {
            first = firstBy();
          } catch {
            // the first one cannot read either (signed out): the second one's end stands, said as any reader's
            return r;
          }
          instead = why;
          by = first;
          progress(secondLine()!);
        }
        const again = await readGroupIn(group, k, by);
        return { ...again, cost: again.cost === undefined && r.cost === undefined ? undefined : (again.cost ?? 0) + (r.cost ?? 0) };
      } finally {
        slot.release();
      }
    };
    const readGroupIn = async (group: ReaderImage[], k: number, who: ReadBy) => {
      const { agent: agentId, runner, model, effort, sizes } = who;
      for (const g of group)
        if (madeFor.get(g.id) !== who) {
          delete g.parts;
          delete g.halves;
          Object.assign(g, prepare(byMedia.get(g.id)!));
        }
      const report = path.join(reportsDir, `${stem}-${k + 1}.md`);
      const views = group.reduce((n, g) => n + viewCount(g), 0);
      // its time limit: by hand, else by its views and what the readers of this agent and model before it needed
      // (readerLimit: also those of this reading that ended before it began)
      const limit = minutesSaid !== undefined ? { minutes: minutesSaid, from: "option" as const } : readerLimit(tree.root, sizes.key, views, also.length);
      const minutes = limit.minutes;
      if (refused) return { group, report, outcome: "error" as const, cost: undefined, findings: [] as Finding[], minutes, by: who };
      // Its own files beside the one folder all readers work in (outside the tree and every root an agent writes: readerDesk).
      const own = readerRoomDir(ctx.env, ctx.settings.shared()?.value, tree.root, `${stem}-${k + 1}`);
      // the reader writes its draft there, never into the research an agent's sandbox writes: copied in as it ends (1212)
      const draft = draftOf(own, report);
      const settingsFile = path.join(own, "reader-settings.json");
      const seen = group.flatMap((g) => [g.view, ...(g.parts ?? []).map((p) => p.view)]);
      freshViews(seen);
      writeInto(settingsFile, JSON.stringify(readerSettings(seen, draft, permissionPath), null, 2));
      // a reading again of an earlier one (strom fixes run): its stem, one line
      const again = typeof opts.again === "string" ? opts.again.replace(/[\p{Cc}\s]+/gu, " ").trim() : "";
      const context = contextSaid?.trim() ? `Context: ${contextSaid.trim()}\n` : "";
      // a blind reading says so in its head: its "unclear" over a place the researcher looked at before is a check
      const head = `# Reading ${label} · batch ${k + 1}${fetching ? "" : ` of ${groups.length}`}\nQuestion: ${question}\n${alsoHead(also)}${context}${opts.blind ? "Blind: yes\n" : ""}${again ? `Again: ${again}\n` : ""}${readHead({ agent: agentId, model, effort, instead: secondSet && instead && who !== second ? insteadHead(secondSet, instead) : undefined, images: group.map(readOf) })}\n${NEXT_BLOCK}\n`;
      writeFresh(tree.root, report, head);
      writeInto(draft, head);
      const mirror = mirrorDraft(tree.root, draft, report);
      if (untilFound) atWork.set(k, draft);
      const prompt = readerPrompt({ question, images: group, report: draft, lang: tree.lang, context: contextSaid, blind: Boolean(opts.blind), ...(also.length ? { also } : {}) });
      progress(`▶ reader ${k + 1}${fetching ? "" : `/${groups.length}`}: ${counted(group.length, "image")} (${runs(group.map((g) => g.image ?? 0))})${views > group.length ? ` · ${views} views` : ""} · at most ${minutes} min${limit.from === "learned" ? " (earlier readers of this agent and model needed more)" : ""}`);
      const startedAt = Date.now();
      const { STROM_SESSION: _s, ...env } = ctx.env;
      const r = await runner.run({
        cwd: readerDesk(ctx.env),
        prompt,
        kickoff: prompt,
        name: readerSessionName(tree, ctx.env, `${label}${groups.length > 1 || fetching ? ` · ${k + 1}` : ""}`),
        // (not the marks of the agent that ran strom read: the reader is an agent of its own)
        env: { ...withoutAgentMarks(env), STROM_NONINTERACTIVE: "1", STROM_READER: "1" },
        settingsFile,
        reader: true,
        readerFiles: { views: seen, report: draft, room: own },
        // without the user's own add-ons (skills, plugins, MCP servers) unless they said otherwise
        ...(ctx.settings.agentAddons(tree.config) ? {} : { clean: true }),
        timeoutMs: minutes * 60_000,
        // silent after a retry of its service: resumed once, then halted — never waited for to its limit
        stalled: readerStall(ctx.env),
        logFile: path.join(tree.root, ".strom", "runs", `read-${stem}-${k + 1}.log`),
        ...(model ? { model } : {}),
        // the reasoning effort the person chose for the agent (model.effort): readers read with it too
        ...(effort ? { effort } : {}),
        ...usageOpt(tree, `read-${stem}-${k + 1}`, { agent: agentId, key: sizes.asked ?? sizes.key, ...(model ? { model } : {}), ...(effort ? { effort } : {}), reader: "read" }),
      }).finally(() => mirror.stop());
      const ranMs = Date.now() - startedAt;
      const resets = limitResets(r);
      atWork.delete(k);
      // its draft, then its own folder (settings, room, draft) cleared as it ends
      let text = readDraft(draft, head);
      leaveReaderRoom(own);
      // A reader that wrote its report whole, without strom's head (in the research language, found live): the head
      // back on top — strom readings finds a reading by it.
      if (!text.startsWith("# Reading")) text = `${head}${text}`;
      // the model the agent says it read with (an alias asked, or the agent's own: the model it named)
      if (r.metrics.model) text = text.replace(/^Model: .*$/m, `Model: ${r.metrics.model}`);
      // the line each block was added at: not part of the report once its reader ended
      text = withoutNextBlock(text);
      // A reader that answered but did not write: keep its answer as the report.
      if (r.outcome === "error" && !/^##\s/m.test(text) && refusedBySandbox(r.text)) {
        refused = true;
        fs.rmSync(report, { force: true });
        return { group, report, outcome: r.outcome, cost: r.metrics.costUsd, findings: [] as Finding[], minutes, by: who };
      }
      if (!/^##\s/m.test(text) && r.text.trim()) text += r.text.trim() + "\n";
      writeFresh(tree.root, report, text);
      const findings = parseReport(text);
      if (untilFound && foundBy === undefined && findings.some((f) => f.result === "found")) sawFind(k, text);
      // the reader as it went, for the measure of the reading of scans (core/metrics.ts)
      const groupViews = group.flatMap((g) => (g.parts?.length ? g.parts.map((p) => p.view) : [g.view]));
      // the size its views were made for and where it came from, as the views' own record says (images of books of
      // different sizes in one reader: the largest, "mixed")
      const caps = [...new Map(group.map((g) => capOf(byMedia.get(g.id)!)).map((c) => [`${c.cap} ${c.capFrom}`, c])).values()];
      recordReader(tree, ctx.env, {
        reader: `read-${stem}-${k + 1}`,
        kind: "read",
        agent: agentId,
        key: sizes.asked ?? sizes.key,
        model,
        effort,
        reported: r.metrics.model,
        // a blind reading; the second reader's own; the first one's in its place (why)
        ...(opts.blind ? { blind: true } : {}),
        // questions of other tasks it was asked too: it took longer for them
        ...(also.length ? { also: also.length } : {}),
        ...(who === second ? { second: true } : secondSet && instead ? { instead: { ...secondSet, ...instead } } : {}),
        images: group.length,
        imageIds: group.map((g) => g.id),
        ...(typeof opts.crop === "string" ? { crop: opts.crop } : {}),
        views: groupViews.length,
        px: groupViews.reduce((n, v) => n + (pixels.get(v) ?? 0), 0),
        cap: Math.max(...caps.map((c) => c.cap)),
        capFrom: caps.length === 1 ? caps[0]!.capFrom : "mixed",
        outcome: r.outcome,
        // when its agent said its limit resets (the second reader is not tried before: core/secondreader.ts)
        ...(resets ? { resets } : {}),
        // its service refused the model (the second reader is not tried with it for a while)
        ...(r.modelRejected ? { modelRejected: true } : {}),
        // its service went silent after a retry (outcome "error": halted, as an older strom reads it too), and how often
        ...(r.stalled ? { stalled: true } : {}),
        ...(r.stalls ? { stalls: r.stalls } : {}),
        found: findings.filter((f) => f.result === "found").length,
        nothing: findings.filter((f) => f.result === "nothing").length,
        unclear: findings.filter((f) => f.result === "unclear").length,
        illegible: findings.filter((f) => f.illegible?.length).length,
        missing: group.filter((g) => !findings.some((f) => f.image === g.id || f.media === g.id || (g.image !== undefined && (f.number === g.image || Number(f.image) === g.image)))).length,
        usd: r.metrics.costUsd,
        ...(r.metrics.costPartial ? { usdPartial: true } : {}),
        tokens: tokensOf(r.metrics),
        turns: r.metrics.turns,
        ms: r.metrics.durationMs,
        // how long strom waited for it, its limit and where that came from (the next reader's limit learns from them)
        wallMs: ranMs,
        minutes,
        minutesFrom: limit.from,
        report: tree.relative(report),
      });
      // in the research's language for a person, in English for an agent (readersLang)
      const said = readersLang(ctx, tree);
      progress(
        ui(said, "ui.read.done", {
          k: k + 1,
          outcome: r.stalled ? ui(said, "ui.read.stalled") : r.outcome === "timeout" ? ui(said, "ui.read.timeout", { minutes }) : r.outcome === "auth" ? `auth — ${readerAuthSaid(ctx, tree, agentId)}` : r.outcome,
          cost: r.metrics.costUsd !== undefined ? ` · $${r.metrics.costUsd.toFixed(2)}` : "",
          n: findings.filter((f) => f.result === "found").length,
        }),
      );
      const cannot: SecondHeld | undefined =
        r.outcome === "limit" ? { why: "limit", ...(resets ? { resets } : {}) } : r.outcome === "auth" ? { why: "auth" } : r.modelRejected ? { why: "model" } : undefined;
      return { group, report, outcome: r.outcome, cost: r.metrics.costUsd, findings, minutes, stalled: Boolean(r.stalled), by: who, ...(cannot ? { cannot } : {}) };
    };
    const stop = untilFound ? stopped : undefined;
    const results = await (fetching ? streamPool(parallel, nextGroup, readGroup, stop) : pool(groups, parallel, readGroup, stop)).finally(() => clearInterval(look));
    // stopped at a find: the images of the readers that never began — not read, never a negative of them
    const skipped = foundBy !== undefined && !fetching ? groups.slice(results.length).flatMap((g) => g.map((p) => p.image ?? 0)) : [];
    if (skipped.length) prepared.splice(0, prepared.length, ...results.flatMap((r) => r.group));
    // of the images a fetch was to bring, those no reader read: the fetch ended before them, or the session finishes
    const readNow = new Set((fetching ? prepared.slice(0, taken) : prepared).map((p) => p.image));
    // the images that come only after the archive's limit (lateImages): not read, said with the time — never waited for
    const lateLeft = (afterLimit?.images ?? []).filter((n) => !readNow.has(n));
    // what cannot be read here is said apart, with its reason: reading it again would end the same
    const cannot = [...unreadable.values()];
    const cannotNums = new Set(cannot.map((x) => x.m.image));
    const cannotSaid = cannot.map((x) => `NOT read: ${x.m.image === undefined ? "" : `image ${x.m.image} — `}${x.error.message}${x.error.hint ? ` (${x.error.hint})` : ""}; no negative of it, and reading it again ends the same until then`);
    const notRead = fetching ? [...new Set([...fetching.coming, ...prepared.map((p) => p.image ?? 0), ...lateLeft])].filter((n) => !readNow.has(n) && !cannotNums.has(n)).sort((x, y) => x - y) : [...skipped, ...lateLeft].sort((x, y) => x - y);
    const notPrepared = fetching ? notRead.filter((n) => !prepared.some((p) => p.image === n)) : [];
    // registered after the last reader began (no reader takes them once one found it): here, only not read — never
    // said as not fetched, never fetched again
    let registeredSince: number[] = [];
    if (fetching && notPrepared.length) {
      tree.reread();
      const now = tree.list<Media>("media");
      registeredSince = notPrepared.filter((n) => findImage(now, fetching!.book.id, n) !== undefined);
    }
    const unregistered = notPrepared.filter((n) => !registeredSince.includes(n));
    if (fetching) prepared.splice(taken);
    // stopped at a find with images left: only those read are searched (partial), never a negative of the rest
    const atFind = foundBy !== undefined && notRead.length > 0;
    const book = fetching?.book.id ?? images[0]?.recordset;
    // what to run for the images not read: the fetch again for those it did not bring, the reading for the others
    const route = fetching ? tree.list<Media>("media").find((m) => m.recordset === fetching!.book.id && !m.retracted && m.fetched)?.fetched : undefined;
    const stillFetched = fetching && unregistered.length ? new Set(activeFetches(tree.root, fetching.book.id).flatMap((f) => f.images)) : new Set<number>();
    const whyNot = (): string => {
      const comingStill = unregistered.filter((n) => stillFetched.has(n) && !lateLeft.includes(n));
      const ended = unregistered.filter((n) => !stillFetched.has(n) && !lateLeft.includes(n));
      const said = [
        atFind ? `a reader found it, no more began (--until-found)` : undefined,
        registeredSince.length ? `${runs(registeredSince)} registered, not read` : undefined,
        comingStill.length ? `${runs(comingStill)} still being fetched (strom fetch --status)` : undefined,
        lateLeft.length ? `${runs(lateLeft)} come only after ${clockUp(afterLimit!.until)} (the fetch waits for the archive's limit until then: strom fetch --status — other work meanwhile, no waiting for them)` : undefined,
        ended.length ? `the fetch ended before ${ended.length === notRead.length ? "they came" : `${runs(ended)} came`}${route ? ` (strom fetch ${route.connector} ${route.book} --images ${runsArg(ended)} --recordset ${fetching!.book.id})` : ""}` : undefined,
      ].filter(Boolean);
      return said.length ? said.join("; ") : "the session finishes";
    };
    const notReadSaid = notRead.length
      ? `NOT read: images ${runs(notRead)} — ${whyNot()}; read them ${atFind ? "if the find proves not to be the one" : "later"}: strom read ${book ?? "B…"} --images ${runsArg(notRead)} …; no negative of them`
      : undefined;
    // nothing read, and what is not read comes only after the archive's limit: exit 7, as at once
    if (fetching && !prepared.length && afterLimit && notRead.every((n) => lateLeft.includes(n))) throw lateError(fetching.book.id, { images: lateLeft, until: afterLimit.until }, isRunWorker(ctx.env.STROM_WORKER));
    if (fetching && !prepared.length && cannot.length && !notRead.length) throw noneReadable();
    if (fetching && !prepared.length) throw new UsageError(`no images ${runs(fetching.asked)} of ${fetching.book.id} read: ${notReadSaid ?? "none came"}`, { hint: route ? `strom fetch ${route.connector} ${route.book} --images ${runsArg(fetching.asked)} --recordset ${fetching.book.id}` : `strom media list --recordset ${fetching.book.id}` });

    // refused by the sandbox: the reports never begun go, the agent hears what it does instead
    if (refused) {
      for (const r of results) if (!r.findings.length && fs.existsSync(r.report) && !/^##\s/m.test(fs.readFileSync(r.report, "utf8"))) fs.rmSync(r.report, { force: true });
      throw noReaderHere({ agent: by.agent, name: "the sandbox this agent works in" }, "strom read");
    }

    // what the other questions came to, over the images read (a letter left out: not read for its task)
    const numOf = new Map(prepared.map((p) => [p.id, p.image ?? 0]));
    let others = also.length ? alsoOutcomes(also, prepared.map((p) => p.image ?? 0), results.flatMap((r) => r.findings).map((f) => ({ ...f, num: numOf.get(f.image) ?? f.number ?? Number(f.image) }))) : [];

    // The reports are working notes of the research: committed with it — and what the readers cost, with the session
    // that started them (apart from the agent's own)
    if (verifyFast(tree).findings.every((f) => f.level !== "error") && !tree.dryRun)
      tree.withTreeLock(() => {
        const spent = results.reduce((s, r) => s + (r.cost ?? 0), 0);
        const session = addReaders(tree, ctx.env, ctx.refs, { usd: spent, runs: results.length, partial: results.some((r) => r.cost === undefined) });
        // each other task its own search, as if it had read alone
        if (others.length && book) others = recordAlso(tree, { book, reading: stem, asker: currentSession(tree, ctx.env)?.task, gaps: [...new Set(results.flatMap((r) => r.findings).flatMap((f) => f.gaps ?? []))] }, others);
        tree.commit(`Reading ${label}: ${counted(prepared.length, "image")} by readers`, [tree.relative(reportsDir), ...(session || others.some((o) => o.search) ? ["data"] : [])]);
      });

    const byId = new Map(prepared.map((p) => [p.id, p]));
    const numberOf = (f: Finding) => byId.get(f.image)?.image ?? Number(f.image);
    const findings = results.flatMap((r) => r.findings);
    const found = findings.filter((f) => f.result === "found");
    const unclear = findings.filter((f) => f.result === "unclear");
    const seen = new Set(findings.map((f) => byId.has(f.image) ? f.image : prepared.find((p) => p.image === Number(f.image))?.id));
    const missing = prepared.filter((p) => !seen.has(p.id));
    const failed = results.filter((r) => r.outcome !== "ok");
    const late = failed.filter((r) => r.outcome === "timeout");
    const cost = results.reduce((s, r) => s + (r.cost ?? 0), 0);
    const b = images[0]?.recordset;
    const bySecond = second ? results.filter((r) => "by" in r && r.by === second && r.outcome === "ok").flatMap((r) => r.group) : [];
    const spreads = prepared.filter((p) => p.halves).length;
    // what the readers wrote, compact: the finds and the unclear entries whole, what was illegible where nothing was found, the gaps
    const mine = loadReadings(tree).find((r) => r.stem === stem);
    // read by the second reader: held against the first reading of the same entries (what the facts stand on)
    const compared = bySecond.length && mine ? comparedNow(tree, ctx.settings.shared()?.value, bySecond.flatMap((g) => (byMedia.has(g.id) ? [{ media: byMedia.get(g.id)! }] : [])), readingsSeen(tree), new Set(mine.reports)) : [];
    const told = summary((mine?.blocks ?? []).map(({ also: _also, ...b }) => b), { maxLines: 60, question });
    const text = lines(
      `read ${counted(prepared.length, "image")}${spreads ? ` (${counted(spreads, "double page")} as ${spreads === 1 ? "its" : "their"} halves${why ? `: ${why}` : sides ? "" : ": unclear before"})` : ""} in ${counted(results.length, "batch", "batches")}${by.model ? ` · ${by.model}` : ""}${cost ? ` · $${cost.toFixed(2)}` : ""}`,
      // the second one read some before it stopped: which
      instead && bySecond.length ? `${ui(saidLang, "ui.read.second", { reader: readerSaid(secondSet!, ctx.env) })} (${runs(bySecond.map((g) => g.image ?? 0))})` : undefined,
      secondLine(),
      `found on: ${found.length ? runs(found.map(numberOf)) : "none"}`,
      unclear.length
        ? `unclear on: ${runs(unclear.map(numberOf))} — look at that place closer yourself (strom media view ${b ?? "B…"}:${numberOf(unclear[0]!)} --half both, --crop) or read again (a double page then comes in halves): no negative of the range before`
        : undefined,
      notReadSaid,
      ...cannotSaid,
      cannot.length && waitsFor() ? `if the task needs ${cannot.length === 1 ? "that image" : "those images"}: ${waitsFor()}` : undefined,
      ...more,
      missing.length ? `NOT reported: ${runs(missing.map((m) => m.image ?? 0))} — read these again` : undefined,
      failed.length ? ui(readersLang(ctx, tree), "ui.read.failed", { list: failed.map((r) => `${runs(r.group.map((g) => g.image ?? 0))} (${"busy" in r && r.busy ? r.busy : r.stalled ? ui(readersLang(ctx, tree), "ui.read.stalled") : r.outcome === "timeout" ? ui(readersLang(ctx, tree), "ui.read.failed.timeout", { minutes: r.minutes }) : r.outcome})`).join(", ") }) : undefined,
      // not logged in: what to do, never only "auth" (K040)
      failed.some((r) => r.outcome === "auth") ? readerAuthSaid(ctx, tree, by.agent) : undefined,
      late.length
        ? `a reader stopped at its time limit gave no answer for ${late.length === 1 && late[0]!.group.length === 1 ? "its image" : "its images"}: look at ${late.flatMap((r) => r.group).length === 1 ? "it" : "them"} yourself — ${late
            .flatMap((r) => r.group)
            .slice(0, 3)
            .map((g) => `strom media view ${g.id}${typeof opts.crop === "string" ? ` --crop ${partCrops.get(g.id) ?? opts.crop}` : ""}`)
            .join(" · ")}${late.flatMap((r) => r.group).length > 3 ? " …" : ""} (or read again, with more time: --minutes <n>)`
        : undefined,
      ...compared.flatMap((c) => comparedLines(c, `strom media view ${c.media}${typeof opts.crop === "string" ? ` --crop ${partCrops.get(c.media) ?? opts.crop}` : ""}`)),
      ...told.lines,
      ...alsoLines(others),
      told.more ? `  … ${counted(told.more, "more block", "more blocks")}: strom readings ${stem}` : undefined,
      `reports: ${results.length > 3 ? `${ctx.display(path.join(reportsDir, stem))}-1…${results.length}.md` : results.map((r) => ctx.display(r.report)).join(" · ")} — no need to open them: strom readings ${stem} (this again), strom readings ${b ?? stem} --image <n> (one image whole)`,
      "",
      "next: look at each find yourself (strom media view <M…> --crop …) before it becomes a source;",
      `record the search: strom search add "${truncate(question, 50)}"${b ? ` --recordset ${b}` : ""} --pages ${runsArg(prepared.map((p) => p.image ?? 0))} --method page-by-page --by reader --result ${atFind ? "partial" : found.length ? "found" : unclear.length ? "inconclusive" : "negative"}${told.gaps.length || atFind ? ` --note ${shellArg([...(atFind ? [`stopped at the find (--until-found): images ${runs(notRead)} not read`] : []), ...told.gaps].join("; "))}` : ""}`,
      atFind ? "(stopped at the find: partial, only the images read — add --found S… once the find is a source; never a negative of the range)" : undefined,
      told.gaps.length ? "(the readers saw pages missing from the book: the note says so — what is not in the book was not searched)" : undefined,
    );
    return {
      text,
      data: {
        images: prepared.length,
        // a second reader chosen: who read this blind reading (instead: the first one, and why the second did not)
        ...(secondSet ? { reader: { agent: by.agent, model: by.model ?? "", effort: by.effort ?? "" }, second: { ran: bySecond.length > 0, ...secondSet, ...instead, ...(instead && bySecond.length ? { images: bySecond.map((g) => g.id) } : {}) } } : {}),
        ...(compared.length ? { compared } : {}),
        halves: spreads || undefined,
        found: found.map((f) => ({ image: numberOf(f), media: byId.has(f.image) ? f.image : undefined })),
        unclear: unclear.map(numberOf),
        missing: missing.map((m) => m.id),
        notRead: notRead.length ? notRead : undefined,
        unreadable: cannot.length ? cannot.map((x) => ({ media: x.m.id, image: x.m.image, code: x.error.code, why: x.error.message })) : undefined,
        notFetched: unregistered.length ? unregistered : undefined,
        // --until-found: the reader that found it stopped the reading (its batch), the images left unread
        stoppedAtFind: atFind ? { batch: foundBy! + 1, notRead } : undefined,
        failed: failed.map((r) => ({ images: r.group.map((g) => g.id), outcome: r.outcome, ...(r.outcome === "timeout" ? { minutes: r.minutes } : {}), ...(r.stalled ? { stalled: true } : {}) })),
        // a reader not logged in: the command that logs its agent in (K040)
        login: failed.some((r) => r.outcome === "auth") ? (by.agent === "claude" ? claudeLoginCommand(ctx.env) : by.runner.command) : undefined,
        reports: results.map((r) => r.report),
        reading: stem,
        blocks: (mine?.blocks ?? []).filter((x) => x.result !== "nothing" || x.illegible?.length || x.gaps?.length || x.section?.length).map((x) => ({ image: x.num, media: x.media, result: x.result, pages: x.pages, entries: x.entries, certainty: x.certainty, illegible: x.illegible, gaps: x.gaps, section: x.section })),
        earlier: earlier.readings.length || earlier.searches.length ? earlier : undefined,
        ...(others.length ? { also: others.map(({ answers: _a, ...o }) => o) } : {}),
        costUsd: cost || undefined,
      },
      exitCode: failed.length ? 1 : 0,
    };
  },
});
