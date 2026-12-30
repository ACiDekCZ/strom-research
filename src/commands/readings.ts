// strom readings — what earlier readers (strom read) reported, compact: the finds and the unclear entries
// whole, from the blocks with nothing found only what the reader could not read (a possible match hides
// there), and the gaps and parts of the book they saw. One image's block word for word with --image.
// The reports in notes/readings stay as they are; nothing is written.

import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import { counted, lines, narrowLine, runs, shellArg, truncate, withinBudget } from "../cli/format.ts";
import { UsageError } from "../core/errors.ts";
import type { Media, RecordSet, Search, Session } from "../core/model.ts";
import { requireRecord } from "../core/records.ts";
import { imageRange } from "../core/media.ts";
import { blockKey, loadReadings, onlyRead, readingsByImage, whoRead, type Block, type ImageReading, type OnlyRead, type Reading, type WhoRead } from "../core/readings.ts";
import { AGENTS, detectAgent } from "../core/which.ts";
import { actsAsArchive, refuseInArchive } from "../core/state.ts";
import { readAgain } from "../core/readagain.ts";
import { readerSaid, secondReader } from "../core/secondreader.ts";
import { ui } from "../cli/ui.ts";
import { listReadings, READ_ID } from "../core/document.ts";
import { showReading } from "./document.ts";
import { type AlsoAsked, type Finding } from "../core/reader.ts";
import { foldText } from "../core/text.ts";
import type { Tree } from "../core/tree.ts";
import { REDUCED_BELOW, viewRegion } from "../core/views.ts";

export { loadReadings, type Block, type Reading } from "../core/readings.ts";

/** "5-113,130-228" → [[5,113],[130,228]] (en dashes too). */
export function parseRanges(v: string): [number, number][] | undefined {
  const out: [number, number][] = [];
  for (const part of v.split(/[,;\s]+/).filter(Boolean)) {
    const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(part);
    if (!m) return undefined;
    out.push([Number(m[1]), Number(m[2] ?? m[1])]);
  }
  return out.length ? out : undefined;
}

const within = (n: number | undefined, ranges: [number, number][]) => n !== undefined && ranges.some(([a, b]) => n >= a && n <= b);
const label = (b: Block) => `${b.num ?? b.image}`;
const joined = (v: string[] | undefined, max = 500) => truncate((v ?? []).join(" · "), max);

/**
 * What of a block with nothing found speaks of the words asked for: the pieces of its lines that name them. Words of
 * the question itself are looked for only in what the reader could not read and the remarks — readers repeat the
 * question in a "nothing" block ("no entry of <surname>"); other words (a godparent, a house) in its entries too.
 */
function nothingSays(b: Block, phrases: string[], question: string | undefined): string[] {
  const asked = foldText(question ?? "");
  const out: string[] = [];
  const fields: [string, string[] | undefined][] = [["entries", b.entries], ["illegible", b.illegible], ["certainty", b.certainty], ["gaps", b.gaps], ["section", b.section]];
  for (const [key, values] of fields)
    for (const v of values ?? []) {
      const pieces = v.split(/;\s+|\s+·\s+/u).filter((x) => phrases.some((p) => foldText(x).includes(p) && (key !== "entries" || !asked.includes(p))));
      if (pieces.length) out.push(`${key}: ${pieces.join(" · ")}`);
    }
  // what another task's question found in it (its "nothing" says no more than the main one's)
  for (const a of alsoSaid(b)) if (phrases.some((p) => foldText(a).includes(p))) out.push(a);
  return out;
}

/** What a block answers to the questions of other tasks (spec 212), each find under its letter: "also B found: …". */
const alsoSaid = (b: Block): string[] =>
  (b.also ?? []).filter((a) => a.result !== "nothing").map((a) => `also ${a.letter} ${a.result}${a.entries?.length ? `: ${joined(a.entries)}` : ""}`);

export interface Shown {
  block: Block;
  /** Of a block with nothing found: what it says that is shown. */
  said?: string[];
}

/** What of a reading is shown: found and unclear blocks whole, what was illegible where nothing was found (with --match: what mentions it). */
export function select(blocks: Block[], o: { match?: string[] | undefined; question?: string | undefined } = {}): Shown[] {
  const phrases = (o.match ?? []).map(foldText).filter(Boolean);
  const out: Shown[] = [];
  for (const b of blocks) {
    if (b.result !== "nothing") {
      if (!phrases.length || phrases.some((p) => foldText(b.text).includes(p))) out.push({ block: b });
    } else if (phrases.length) {
      const said = nothingSays(b, phrases, o.question);
      if (said.length) out.push({ block: b, said });
    } else {
      const said = [...(b.illegible?.length ? [`illegible: ${b.illegible.join(" · ")}`] : []), ...alsoSaid(b)];
      if (said.length) out.push({ block: b, said });
    }
  }
  return out;
}

/** The lines of what a reading says: found and unclear blocks whole, what was illegible where nothing was found, the gaps. */
export function summary(blocks: Block[], o: { match?: string[] | undefined; question?: string | undefined; maxLines?: number | undefined } = {}): { lines: string[]; more: number; gaps: string[]; shown: Shown[] } {
  const out: string[] = [];
  let more = 0;
  const shown = select(blocks, o);
  for (const { block: b, said } of shown) {
    const ls = said
      ? [`  ${label(b)} [nothing] ${truncate(said.join(" · "), 500)}`]
      : [
          `  ${label(b)} [${b.result}]${b.media && b.num !== undefined ? ` ${b.media}` : ""}${b.pages ? ` · p. ${b.pages}` : ""}`,
          ...(b.entries ?? []).map((e) => `    ${e}`),
          ...(b.certainty?.length ? [`    certainty: ${joined(b.certainty)}`] : []),
          ...(b.illegible?.length ? [`    illegible: ${joined(b.illegible)}`] : []),
          ...alsoSaid(b).map((a) => `    ${a}`),
        ];
    if (o.maxLines !== undefined && out.length + ls.length > o.maxLines) more++;
    else out.push(...ls);
  }
  // words looked for: the blocks that mention them alone — the book's gaps and parts belong to its overview
  const overview = !(o.match ?? []).some((m) => m.trim());
  const gaps = blocks.flatMap((b) => (b.gaps ?? []).map((g) => `${label(b)}: ${g}`));
  const parts = blocks.flatMap((b) => (b.section ?? []).map((s) => `${label(b)}: ${s}`));
  if (gaps.length && overview) out.push(`gaps in the book (by image): ${gaps.join(" · ")}`);
  if (parts.length && overview) out.push(`parts of the book (by image): ${parts.join(" · ")}`);
  return { lines: out, more, gaps: blocks.flatMap((b) => b.gaps ?? []), shown };
}

/** One reading's head: what it asked and what it found. */
function readingHead(r: Reading, blocks: Block[]): string[] {
  const nums = (res: Finding["result"]) => blocks.filter((b) => b.result === res && b.num !== undefined).map((b) => b.num!);
  const books = [...new Set(blocks.map((b) => b.recordset).filter(Boolean))].join(" ");
  const nothing = blocks.filter((b) => b.result === "nothing").length;
  return [
    `${r.stem} · ${counted(r.reports.length, "report")}${books ? ` · ${books}` : ""} · images ${runs(blocks.map((b) => b.num ?? 0))} · found ${nums("found").length ? runs(nums("found")) : "none"}${nums("unclear").length ? ` · unclear ${runs(nums("unclear"))}` : ""} · nothing ${nothing}`,
    r.question ? `question: ${truncate(r.question, 300)}` : undefined,
    r.context ? `context: ${truncate(r.context, 300)}` : undefined,
    ...(r.also ?? []).map((a) => {
      const on = (res: Finding["result"]) => blocks.filter((b) => b.num !== undefined && b.also?.some((x) => x.letter === a.letter && x.result === res)).map((b) => b.num!);
      const unread = blocks.filter((b) => b.num !== undefined && !b.also?.some((x) => x.letter === a.letter)).map((b) => b.num!);
      return `also ${a.letter} (${a.task}): ${truncate(a.question, 200)} · found ${on("found").length ? runs(on("found")) : "none"}${on("unclear").length ? ` · unclear ${runs(on("unclear"))}` : ""}${unread.length ? ` · not answered on ${runs(unread)}` : ""}`;
    }),
  ].filter((l): l is string => Boolean(l));
}

/** A reader as an agent reads it: "claude · opus · high" (the agent's own model: "default"; nobody said: an unknown reader). */
function whoSaid(w: WhoRead): string {
  if (!w.agent) return "an unknown reader";
  return [w.agent, w.model === undefined ? undefined : w.model || "default", w.effort].filter(Boolean).join(" · ");
}

/** Who read these reports of a reading, each reader once: "read by claude · opus · high (blind)", why the second one did not. */
function whoLine(r: Reading, reports: string[]): string {
  const all = reports.map((name) => whoRead(r.heads.get(name) ?? ""));
  const why = [...new Set(all.map((w) => w.instead).filter(Boolean))];
  return `read by ${[...new Set(all.map(whoSaid))].join(", ")}${r.blind ? " (blind)" : ""}${why.length ? ` — the second reader did not: ${why.join(", ")}` : ""}`;
}

/** Of a reading in --json: which reading it is and who read each report (none: not said). */
function whoData(r: Reading, reports: string[]): { kind: "first" | "blind"; who: ({ report: string } & WhoRead)[] } {
  return { kind: r.blind ? "blind" : "first", who: reports.map((report) => ({ report, ...whoRead(r.heads.get(report) ?? "") })) };
}

/** Earlier readings and searches by readers of these images — for a word before they are read again. */
export function earlierReadings(tree: Tree, images: Media[]): { readings: { stem: string; question?: string | undefined; images: number[]; also?: AlsoAsked[] }[]; searches: { id: string; question: string; pages: string; result: string }[] } {
  const ids = new Set(images.map((m) => m.id));
  const keys = new Set(images.filter((m) => m.recordset && m.image !== undefined).map((m) => `${m.recordset}:${m.image}`));
  const readings = loadReadings(tree)
    .map((r) => ({ stem: r.stem, question: r.question, ...(r.also ? { also: r.also } : {}), images: [...new Set(r.blocks.filter((b) => (b.media && ids.has(b.media)) || keys.has(`${b.recordset}:${b.num}`)).map((b) => b.num ?? 0))] }))
    .filter((r) => r.images.length);
  const searches = tree
    .list<Search>("search")
    .filter((s) => s.by === "reader" && s.scope.pages)
    .filter((s) => {
      const ranges = parseRanges(s.scope.pages!);
      return ranges && images.some((m) => m.recordset && s.recordsets.includes(m.recordset) && within(m.image, ranges));
    })
    .map((s) => ({ id: s.id, question: s.question, pages: s.scope.pages!, result: s.result }));
  return { readings, searches };
}

/** An image a reader of strom read reported unclear that nobody has looked at closer since. */
export interface OpenUnclear {
  recordset: string;
  image: number;
  media?: string | undefined;
  /** The reading's report (its name), and when it was written (ms). */
  report: string;
  at: number;
  /** What the reader wrote of it: the entry where it stands, else what was illegible. */
  said: string;
  /** The page of a double page the reader said it stands on, when what it wrote says one for sure. */
  side?: Side | undefined;
  /** A closer view since that was not close enough: reduced (its scale in %), or of the other page. */
  short?: { reduced: number } | { shown: Side } | undefined;
  /** The view that looks there closely enough: "strom media view B0001:65 --half right --split 1x2". */
  look: string;
}

type Side = "left" | "right";
type Box = { x: number; y: number; w: number; h: number };

/** The kinds of view that look at a place closer than a whole image: a page of a spread, a crop, a part of a grid. */
const CLOSER = new Set(["half", "crop", "split"]);

/** A closer view of an image: when, of which copy (M…) and where on it, and whether a reader of strom made it. */
interface CloserView {
  at: number;
  key?: string | undefined;
  region?: Box | undefined;
  reader: boolean;
  /** Result pixels per original pixel, the longest side it was made for, the whole image's size (a record may lack them). */
  scale?: number | undefined;
  cap?: number | undefined;
  W?: number | undefined;
  H?: number | undefined;
}

/** Of the views journal, the closer views of each image (book:image) — a half, a crop, a part. */
function closerViews(root: string): Map<string, CloserView[]> {
  const out = new Map<string, CloserView[]>();
  let text = "";
  try {
    text = fs.readFileSync(path.join(root, ".strom", "views", "views.jsonl"), "utf8");
  } catch {
    return out;
  }
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      const v = JSON.parse(line) as { at?: string; key?: string; rs?: string; img?: number; kind?: string; region?: CloserView["region"]; reader?: number; scale?: unknown; cap?: unknown; W?: unknown; H?: unknown };
      if (!v.rs || v.img === undefined || !v.kind || !CLOSER.has(v.kind) || !v.at) continue;
      const k = `${v.rs}:${v.img}`;
      const num = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : undefined);
      out.set(k, [...(out.get(k) ?? []), { at: Date.parse(v.at), key: v.key, region: v.region, reader: v.reader === 1, scale: num(v.scale), cap: num(v.cap), W: num(v.W), H: num(v.H) }]);
    } catch {
      // a line cut short: left out
    }
  }
  return out;
}

const overlaps = (a: NonNullable<CloserView["region"]>, b: NonNullable<CloserView["region"]>) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Whether the researcher looked closer at the place a blind reading came back unclear on before it was read: a view of
 * their own (not a reader's) of that image since `since`, before the report — where the readers' views of the same copy
 * say which part they read, one of them overlapping it. The blind reading was then a check of the researcher's look,
 * and its "unclear" no place nobody looked at.
 */
function lookedBefore(views: CloserView[], since: number, report: number): boolean {
  const own = views.filter((v) => !v.reader && v.at >= since && v.at <= report);
  return own.some((o) => {
    const read = views.filter((v) => v.reader && v.at >= o.at && v.at <= report && v.key === o.key && v.region);
    return !o.region || !read.length || read.some((r) => overlaps(o.region!, r.region!));
  });
}

const NOT_LETTER = "[^\\p{L}\\p{M}\\p{N}]";
/**
 * A page of a double page as readers write it (folded: no accents, lower case), in the languages strom speaks and its
 * neighbours': "right page", "left-hand side", "pravá strana", "levém okraji", "rechte Seite", "rechts", "lewa strona".
 * Only a side word next to a word of a page, half or margin (German "links"/"rechts" alone): "right" alone, "vpravo",
 * a column are no page for sure.
 */
const SIDE_WORDS: Record<Side, RegExp> = {
  left: new RegExp(`(?:^|${NOT_LETTER})(?:left(?:[- ]hand)? (?:page|side|half|margin)|lev\\p{L}{0,3} (?:stran|polovin|okraj)|lew\\p{L}{0,3} (?:stron|polow|margines)|link\\p{L}{0,2} (?:seite|halfte|rand)|links(?:$|${NOT_LETTER}))`, "u"),
  right: new RegExp(`(?:^|${NOT_LETTER})(?:right(?:[- ]hand)? (?:page|side|half|margin)|prav\\p{L}{0,3} (?:stran|polovin|okraj)|praw\\p{L}{0,3} (?:stron|polow|margines)|recht\\p{L}{0,2} (?:seite|halfte|rand)|rechts(?:$|${NOT_LETTER}))`, "u"),
};

/** The page an unclear block says its entries stand on — one side for sure, else none (both, or no word of a page). */
export function sideOf(b: Pick<Finding, "entries" | "illegible">): Side | undefined {
  const text = foldText([...(b.entries ?? []), ...(b.illegible ?? [])].join(" · "));
  const said = (["left", "right"] as const).filter((s) => SIDE_WORDS[s].test(text));
  return said.length === 1 ? said[0] : undefined;
}

/** A view reduced below the part of the scan it shows (a record without its scale: as it always counted, not reduced). */
const reduced = (v: CloserView) => v.scale !== undefined && v.scale < REDUCED_BELOW;

/** How much of a page of the image a view's part shows: at least half of the part on that page, or half of the page. */
function covers(v: CloserView, side: Side | undefined): boolean {
  if (!side || !v.region || !v.W) return true;
  const [a, b] = side === "left" ? [0, v.W / 2] : [v.W / 2, v.W];
  const o = Math.max(0, Math.min(v.region.x + v.region.w, b) - Math.max(v.region.x, a));
  return o >= v.region.w / 2 || o >= (b - a) / 2;
}

/** The page a view's part mostly shows. */
const shownSide = (v: CloserView): Side => (v.region && v.W && v.region.x + v.region.w / 2 >= v.W / 2 ? "right" : "left");

/**
 * The view that looks at an unclear place closely enough: the page the reader named (else the part a reduced view
 * showed, else both pages), split into parts small enough to come at full size where a reduced view says how big a
 * view of this agent gets.
 */
function lookCommand(ref: string, side: Side | undefined, short: CloserView | undefined): string {
  const W = short?.W;
  const H = short?.H;
  const full = (r: Box | undefined) => !!r && !!W && !!H && Math.abs(r.x) <= 1 && Math.abs(r.y) <= 1 && Math.abs(r.w - W) <= 1 && Math.abs(r.h - H) <= 1;
  let part = side ? `--half ${side}` : "--half both";
  let region: Box | undefined = side && W && H ? viewRegion({ half: side }, W, H) : undefined;
  if (!side && short && reduced(short) && short.region && W && H && !full(short.region)) {
    region = short.region;
    const r = short.region;
    const half = (["left", "right"] as const).find((h) => {
      const x = viewRegion({ half: h }, W, H);
      return Math.abs(x.x - r.x) <= 1 && Math.abs(x.w - r.w) <= 1 && r.y <= 1 && Math.abs(r.h - H) <= 1;
    });
    const f = (n: number) => n.toFixed(2);
    part = half ? `--half ${half}` : `--crop ${f(r.x / W)},${f(r.y / H)},${f(r.w / W)},${f(r.h / H)}`;
  }
  // a part of at most the size a view of this agent gets is shown at full size
  const cap = short && reduced(short) ? (short.cap ?? (short.region ? short.scale! * Math.max(short.region.w, short.region.h) : undefined)) : undefined;
  if (region && cap) {
    const count = (len: number) => {
      for (let n = 1; n < 6; n++) if ((n === 1 ? len : len * (1 / n + SPLIT_OVERLAP)) <= cap) return n;
      return 6;
    };
    const [c, r] = [count(region.w), count(region.h)];
    if (c * r > 1) part += ` --split ${c}x${r}`;
  }
  return `strom media view ${ref} ${part}`;
}

/** What --split adds to each part (commands/media.ts). */
const SPLIT_OVERLAP = 0.06;

/**
 * The images of a searched range (its record sets, its pages where it names them) that a reader of strom read reported
 * unclear since `since` (ms) and that are still open: nobody looked at them closer after the report (a half, a crop or
 * a part of the image — at full size, not reduced; on the page the reader said the entry stands on, where it says one)
 * and no later reading of them came to found or nothing. A negative search over them is not recorded until they are.
 * A view recorded without its scale or part (an older strom) counts as it always did.
 */
export function openUnclear(tree: Tree, recordsets: string[], pages: string | undefined, since: number): OpenUnclear[] {
  if (!recordsets.length) return [];
  const ranges = pages ? parseRanges(pages) : undefined;
  const books = new Set(recordsets);
  const dir = path.join(tree.root, "notes", "readings");
  const written = new Map<string, number>();
  const at = (report: string) => {
    if (!written.has(report))
      try {
        written.set(report, fs.statSync(path.join(dir, `${report}.md`)).mtimeMs);
      } catch {
        written.set(report, 0);
      }
    return written.get(report)!;
  };
  // every block of the range, the latest of each image last
  const readings = loadReadings(tree);
  const blind = new Set(readings.filter((r) => r.blind).flatMap((r) => r.reports));
  const blocks = readings
    .flatMap((r) => r.blocks)
    .filter((b) => b.recordset && books.has(b.recordset) && b.num !== undefined && (!ranges || within(b.num, ranges)))
    .sort((a, b) => at(a.report) - at(b.report));
  const latest = new Map<string, Block>();
  for (const b of blocks) latest.set(`${b.recordset}:${b.num}`, b);
  const closer = closerViews(tree.root);
  const out: OpenUnclear[] = [];
  for (const [key, b] of latest) {
    if (b.result !== "unclear" || at(b.report) < since) continue;
    const views = closer.get(key) ?? [];
    const after = views.filter((v) => v.at > at(b.report));
    const side = sideOf(b);
    if (after.some((v) => !reduced(v) && covers(v, side))) continue;
    // a blind check of a place the researcher had looked at closer before it: no place nobody looked at
    if (blind.has(b.report) && lookedBefore(views, since, at(b.report))) continue;
    // the look that was not enough: of the page, reduced — else of the other page
    const there = after.filter((v) => covers(v, side));
    const last = (there.length ? there : after).at(-1);
    const short = !last ? undefined : there.length ? { reduced: Math.round(last.scale! * 100) } : { shown: shownSide(last) };
    out.push({
      recordset: b.recordset!,
      image: b.num!,
      media: b.media,
      report: b.report,
      at: at(b.report),
      said: truncate((b.entries ?? b.illegible ?? []).join(" · ") || b.text.split("\n").slice(1).join(" "), 160),
      ...(side ? { side } : {}),
      ...(short ? { short } : {}),
      look: lookCommand(`${b.recordset}:${b.num}`, side, last),
    });
  }
  return out.sort((a, b) => a.recordset.localeCompare(b.recordset) || a.image - b.image);
}

/**
 * Refuses a negative search over an image a reader reported unclear and nobody looked at closer since: what to view, and
 * how to record the range as it stands instead. Readings from the first session of the search's task (else the session
 * at work, else the last day).
 */
export function refuseNegativeOverUnclear(tree: Tree, s: { recordsets: string[]; pages?: string | undefined; task?: string | undefined }, session?: { started: string } | undefined): void {
  const sessions = s.task ? tree.list<Session>("session").filter((x) => x.task === s.task) : [];
  const starts = [...sessions.map((x) => Date.parse(x.started)), ...(session ? [Date.parse(session.started)] : [])].filter((n) => Number.isFinite(n));
  const since = starts.length ? Math.min(...starts) : Date.now() - 24 * 3600_000;
  const open = openUnclear(tree, s.recordsets, s.pages, since);
  if (!open.length) return;
  const first = open[0]!;
  const short = first.short;
  const why = !short
    ? "nobody looked closer since — a negative search of the range waits for that look"
    : "reduced" in short
      ? `the view of image ${first.image} since was reduced (${short.reduced} %) — a negative search of the range waits for a look at full size`
      : `the view of image ${first.image} since showed the ${short.shown} page; the unclear entry is on the ${first.side} page — a negative search of the range waits for a look there`;
  throw new UsageError(
    `a reader found ${open.length === 1 ? `image ${first.image} of ${first.recordset}` : `images ${runs(open.map((o) => o.image))} of ${first.recordset}`} unclear (strom readings ${first.recordset} --image ${first.image}: "${first.said}") and ${why}`,
    {
      hint: lines(
        `${short && "reduced" in short ? "open the unclear place at full size" : "look at that place closer"}: ${first.look} (or --grid, then --crop x,y,w,h on the entry); then record the search`,
        `or record the range as it stands: --result inconclusive --note "image ${first.image} unclear: <what>" (or --result partial, the pages read clearly in --pages)`,
      ),
    },
  );
}

/** Of these images, those an earlier reader reported unclear (strom read gives them to the next reader sharper). */
export function unclearBefore(tree: Tree, images: Media[]): Set<string> {
  const byKey = new Map(images.filter((m) => m.recordset && m.image !== undefined).map((m) => [`${m.recordset}:${m.image}`, m.id]));
  const ids = new Set(images.map((m) => m.id));
  const out = new Set<string>();
  for (const r of loadReadings(tree))
    for (const b of r.blocks) {
      if (b.result !== "unclear") continue;
      const id = b.media && ids.has(b.media) ? b.media : byKey.get(`${b.recordset}:${b.num}`);
      if (id) out.add(id);
    }
  return out;
}

/** The lines strom read says before it sends readers to images read before (a different question is fine). */
export function earlierLines(e: ReturnType<typeof earlierReadings>): string[] {
  return [
    ...e.readings.slice(0, 3).map((r) => `already read: images ${runs(r.images)} on ${r.stem.slice(0, 10)}${r.question ? ` ("${truncate(r.question, 60)}")` : ""}${r.also?.length ? ` + questions of ${r.also.map((a) => a.task).join(" ")}` : ""} — see it: strom readings ${r.stem}`),
    ...(e.readings.length > 3 ? [`  … and ${e.readings.length - 3} more: strom readings --list`] : []),
    ...e.searches.slice(0, 3).map((s) => `already recorded: ${s.id} [${s.result}] "${truncate(s.question, 60)}" pages ${s.pages} by reader`),
    ...(e.readings.length || e.searches.length ? ["(reading them again is right for another question or a blind check — not for the same one)"] : []),
  ];
}

/** The reports of a reading these blocks are of (all of them where none is). */
const reportsOf = (r: Reading, blocks: Block[]): string[] => {
  const of = new Set(blocks.map((b) => b.report));
  const names = r.reports.filter((name) => of.has(name));
  return names.length ? names : r.reports;
};

/** --once, --only-agent and --only-model as asked, checked; none of them: undefined. */
function onlyAsked(opts: Record<string, unknown>, archive: boolean): OnlyRead | undefined {
  const text = (k: string) => (typeof opts[k] === "string" ? (opts[k] as string).trim() : undefined);
  const agent = text("only-agent")?.toLowerCase();
  const model = text("only-model");
  if (archive && (agent !== undefined || model !== undefined)) throw new UsageError("an archive does not say who read its images", { hint: "strom readings --once" });
  if (agent !== undefined && agent !== "any" && agent !== "unknown" && !AGENTS.some((a) => a.id === agent)) throw new UsageError(`unknown agent "${text("only-agent")}"`, { hint: [...AGENTS.map((a) => a.id), "any", "unknown"].join(", ") });
  if (model === "") throw new UsageError('invalid --only-model ""', { hint: "a model as the reading says it, default (the agent's own), any or unknown" });
  if (!opts.once && agent === undefined && model === undefined) return undefined;
  return { ...(opts.once ? { once: true } : {}), ...(agent !== undefined ? { agent } : {}), ...(model !== undefined ? { model } : {}) };
}

const onlyFlags = (o: OnlyRead | undefined): string[] => [...(o?.once ? ["--once"] : []), ...(o?.agent ? [`--only-agent ${o.agent}`] : []), ...(o?.model ? [`--only-model ${shellArg(o.model)}`] : [])];

/** "once", "only by claude", "only by one agent, once" — how the images asked for were read. */
function onlySaid(o: OnlyRead): string {
  const by = (what: string, v: string | undefined) => (v === undefined ? undefined : v === "any" ? `only by one ${what}` : v === "unknown" ? `by an unknown ${what}` : what === "model" && v === "default" ? "only by the agent's own model" : `only by ${v}`);
  return [o.once ? "once" : undefined, by("agent", o.agent), by("model", o.model)].filter(Boolean).join(", ");
}

/** The images of these blocks, each once, with who read them (an archive: how many times alone). */
function onlyImages(blocks: Block[], byImage: Map<string, ImageReading[]>, archive: boolean): { recordset?: string | undefined; image?: number | undefined; media?: string | undefined; readings: ({ id: string; at: string; kind: string } & WhoRead)[] }[] {
  const seen = new Map<string, Block>();
  for (const b of blocks) {
    const key = blockKey(b);
    if (key !== undefined && !seen.has(key)) seen.set(key, b);
  }
  return [...seen]
    .map(([key, b]) => ({ recordset: b.recordset, image: b.num, media: b.media, readings: byImage.get(key)!.map(({ ran: _ran, ...r }) => (archive ? { id: r.id, at: r.at, kind: r.kind } : r)) }))
    .sort((a, b) => (a.recordset ?? "").localeCompare(b.recordset ?? "") || (a.image ?? 0) - (b.image ?? 0) || (a.media ?? "").localeCompare(b.media ?? ""));
}

/** "B0001 3–7, 12 · M0040": images by their books. */
function imageRuns(images: { recordset?: string | undefined; image?: number | undefined; media?: string | undefined }[]): string {
  const books = new Map<string, number[]>();
  const alone: string[] = [];
  for (const i of images)
    if (i.recordset && i.image !== undefined) books.set(i.recordset, [...(books.get(i.recordset) ?? []), i.image]);
    else if (i.media) alone.push(i.media);
  return [...[...books].map(([b, n]) => `${b} ${runs(n)}`), ...(alone.length ? [alone.join(" ")] : [])].join(" · ");
}

/** The readings strom readings --match shows at most unless --limit says otherwise (the newest first). */
const MATCH_READINGS = 20;

register({
  path: ["readings"],
  summary: "What earlier readers reported (strom read), compact: finds, unclear entries, what was illegible, gaps in the book",
  group: "sources",
  tree: true, quotes: true,
  description:
    "The readers' reports in notes/readings, without reading them whole: each found and unclear block, from the\n" +
    "blocks with nothing found only what the reader could not read (a possible match is often there), the gaps in\n" +
    "the page numbering and the parts of the book they saw. One image's block word for word: --image N.\n" +
    "Default: the newest reading; with --images, --image or --match all of them — with --match only the readings\n" +
    "that mention it (the newest 20; --limit for more), the others counted. Nothing is written.\n" +
    "Who read is said by each reading (agent, model, effort; a report without it: an unknown reader). --once, --only-agent\n" +
    "and --only-model: only the images read once, or by one agent or model and no other (any: whichever; unknown: no\n" +
    "reader of it is known) — what a second reader has not seen; to have those read by it: strom readings again.",
  args: [{ name: "which", description: "a record set (B…), a reading: its report's name or the start of it (a day), or a reading of a document (D…)", readAs: ["recordset"] }],
  options: [
    { name: "images", type: "string", value: "<from-to>", description: "only these image numbers, e.g. 40-69 or 5-113,130-228" },
    { name: "image", type: "string", value: "<n>", description: "that image's whole block, word for word (a few: 35-38)" },
    { name: "match", type: "string", multiple: true, value: "<words>", description: "only blocks that mention it — any spelling of accents (repeatable: variants)" },
    { name: "once", type: "boolean", description: "only images read once" },
    { name: "only-agent", type: "string", value: "<agent>", description: `only images no other agent read: ${AGENTS.map((a) => a.id).join(", ")}, any or unknown` },
    { name: "only-model", type: "string", value: "<model>", description: "only images no other model read: a model as the reading says it, default (the agent's own), any or unknown" },
    { name: "list", type: "boolean", description: "the readings there are, one line each" },
    { name: "limit", type: "string", value: "<n>", description: `at most this many readings (with --match: ${MATCH_READINGS} unless said)` },
    { name: "full", type: "boolean", description: "the whole text, however long (else cut at ~20 kB, said how to narrow it; --json always whole)" },
  ],
  examples: ["strom readings", "strom readings B0001 --images 40-69 --match Novák --match Nowak", "strom readings B0001 --image 57", "strom readings D20260101120000-ab12", "strom readings --list", "strom readings B0001 --only-agent claude --list"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const which = args[0]?.trim();
    // a reading of a document (strom document read): its result, as strom document show says it
    if (which && READ_ID.test(which)) return showReading(ctx, which);
    let all = loadReadings(tree);
    // the readings of documents, one line each, after those of the books (--list)
    const documents = () => listReadings(tree.root).map((r) => ({ line: `${r.id} · document · ${r.state} · ${r.files.join(", ")} · ${counted(r.pages, "page")} — strom readings ${r.id}`, data: { id: r.id, state: r.state, files: r.files, pages: r.pages } }));
    if (all.length === 0) {
      const docs = opts.list ? documents() : [];
      if (docs.length) return { text: lines(...docs.map((d) => d.line)), data: { readings: [], documents: docs.map((d) => d.data) } };
      return { text: "no readings yet (strom read writes them into notes/readings)", data: { readings: [] } };
    }
    let book: string | undefined;
    if (which && /^[Bb]\d+$/.test(which)) book = requireRecord<RecordSet>(tree, which, "recordset").id;
    else if (which) {
      const name = path.basename(which).replace(/\.md$/i, "");
      const report = all.find((r) => r.reports.includes(name));
      if (report) all = [{ ...report, reports: [name], blocks: report.blocks.filter((b) => b.report === name) }];
      else {
        all = all.filter((r) => r.stem === name || r.stem.startsWith(name));
        if (all.length === 0) {
          const near = loadReadings(tree).slice(0, 3).map((r) => `strom readings ${r.stem}`);
          throw new UsageError(`no reading "${which}"`, { hint: near.length ? `the newest: ${near.join(" · ")} — all: strom readings --list` : "strom readings --list" });
        }
      }
    }
    const ranges = typeof opts.images === "string" ? parseRanges(opts.images) : undefined;
    if (typeof opts.images === "string" && !ranges) throw new UsageError(`invalid --images "${opts.images}"`, { hint: "e.g. 40-69 or 5-113,130-228" });
    // one image, or a few (35-38, 35..38): each one's block word for word
    const image = opts.image === undefined ? undefined : new Set(imageRange(String(opts.image)));
    const match = (Array.isArray(opts.match) ? opts.match : typeof opts.match === "string" ? [opts.match] : []).map(String).filter((m) => m.trim());
    const limit = opts.limit === undefined ? undefined : Number(opts.limit);
    if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) throw new UsageError(`invalid --limit "${String(opts.limit)}": a whole number, 1 or more`, { hint: "e.g. --limit 40" });
    // who read the images (spec 193): an archive says nothing of an agent
    const archive = actsAsArchive(tree);
    const only = onlyAsked(opts, archive);
    // a text within the budget unless --full (a longer one is kept in a file the agent may not read: N0991, N1009, N1014);
    // its last line says what was left out, how to narrow it and how to get it all
    const command = ["strom readings", ...(which ? [shellArg(which)] : []), ...(typeof opts.images === "string" ? [`--images ${shellArg(opts.images)}`] : []), ...(opts.image !== undefined ? [`--image ${shellArg(String(opts.image))}`] : []), ...onlyFlags(only), ...match.map((m) => `--match ${shellArg(m)}`), ...(opts.list ? ["--list"] : []), ...(limit !== undefined ? [`--limit ${limit}`] : [])].join(" ");
    const cut = (rows: string[]): string[] => {
      if (opts.full) return rows;
      const { kept, left } = withinBudget(rows);
      if (!left) return rows;
      const filters = [!which && "<B…>", typeof opts.images !== "string" && opts.image === undefined && "--images <from-to>", opts.image === undefined && "--image <n>", "--match <words>"];
      return [...kept, narrowLine(`+${counted(left, "more line")}`, command, filters, "--full")!];
    };
    // counted over every reading of the image, whatever else is asked
    const byImage = only ? readingsByImage(tree) : undefined;
    const wanted = byImage ? new Set([...byImage].filter(([, list]) => onlyRead(list, only!)).map(([key]) => key)) : undefined;
    const pick = (r: Reading) => r.blocks.filter((b) => (!wanted || wanted.has(blockKey(b) ?? "")) && (!book || b.recordset === book) && (!ranges || within(b.num, ranges)) && (image === undefined || (b.num !== undefined && image.has(b.num))));
    const picked = all.map((r) => ({ r, blocks: pick(r) })).filter((x) => x.blocks.length);
    // words looked for: only the readings that mention them (the rest counted), the newest first, at most the limit
    const readings = match.length ? picked.filter(({ r, blocks }) => select(blocks, { match, question: r.question }).length) : picked;
    const silent = picked.length - readings.length;
    // nothing asked: the newest reading only
    const every = which || ranges || image !== undefined || match.length || only || opts.list ? readings : readings.slice(0, 1);
    const cap = limit ?? (match.length ? MATCH_READINGS : Infinity);
    const shown = every.slice(0, cap);
    const beyond = every.length - shown.length;
    if (shown.length === 0 && match.length && picked.length)
      return { text: `no reading mentions ${match.map((m) => `"${m}"`).join(" or ")} (${counted(picked.length, "reading")} looked through) · strom grep for the notes too`, data: { readings: [], without: picked.length } };
    if (shown.length === 0 && only) return { text: `no image read ${onlySaid(only)}${book ? ` in ${book}` : ""}`, data: { readings: [], images: [] } };
    if (shown.length === 0) return { text: `no reader reported ${image !== undefined ? `image ${runs([...image])}` : "these images"}${book ? ` of ${book}` : ""} · strom readings --list`, data: { readings: [] } };

    // the images themselves, with --once or --only-…: by book, each once
    const images = only ? onlyImages(every.flatMap(({ blocks }) => blocks), byImage!, archive) : undefined;
    const imagesLine = images ? [`${counted(images.length, "image")} read ${onlySaid(only!)}: ${imageRuns(images)}`] : [];
    if (opts.list) {
      const docs = which || ranges || image !== undefined || match.length || only ? [] : documents();
      const text = lines(...cut([...shown.flatMap(({ r, blocks }) => readingHead(r, blocks)[0]!.concat(r.question ? ` · "${truncate(r.question, 60)}"` : "", archive ? "" : ` · ${whoLine(r, reportsOf(r, blocks))}`)), ...imagesLine, ...docs.map((d) => d.line)]));
      return { text, data: { readings: shown.map(({ r, blocks }) => ({ stem: r.stem, question: r.question, reports: r.reports, images: blocks.map((b) => b.num), ...(archive ? {} : whoData(r, reportsOf(r, blocks))) })), ...(images ? { images } : {}), ...(docs.length ? { documents: docs.map((d) => d.data) } : {}) } };
    }
    if (image !== undefined) {
      const text = lines(...cut(shown.flatMap(({ r, blocks }) => blocks.flatMap((b) => [`${b.report}${b.recordset ? ` · ${b.recordset}` : ""}${archive ? "" : ` · ${whoLine(r, [b.report])}`}${r.question ? ` · question: ${truncate(r.question, 120)}` : ""}`, ...`## ${b.text}`.split("\n"), ""])).slice(0, -1)));
      return { text: text.trimEnd(), data: { blocks: shown.flatMap(({ r, blocks }) => blocks.map((b) => ({ reading: r.stem, report: b.report, recordset: b.recordset, image: b.num, media: b.media, result: b.result, ...(archive ? {} : { kind: r.blind ? "blind" : "first", who: whoRead(r.heads.get(b.report) ?? "") }), text: `## ${b.text}` }))), ...(images ? { images } : {}) } };
    }
    const parts: string[] = [];
    const data = shown.map(({ r, blocks }) => {
      const s = summary(blocks, { match, question: r.question });
      parts.push(...readingHead(r, blocks), ...(archive ? [] : [whoLine(r, reportsOf(r, blocks))]), ...(s.lines.length ? s.lines : [match.length ? "  (no block mentions it)" : "  (no finds, nothing illegible reported)"]), "");
      const block = ({ block: b, said }: Shown) => ({ image: b.num, media: b.media, report: b.report, result: b.result, pages: b.pages, ...(said ? { said } : { entries: b.entries, certainty: b.certainty, illegible: b.illegible }), ...(b.also ? { also: b.also } : {}) });
      return {
        stem: r.stem,
        question: r.question,
        context: r.context,
        ...(r.also ? { also: r.also } : {}),
        reports: r.reports,
        ...(archive ? {} : whoData(r, reportsOf(r, blocks))),
        images: blocks.map((b) => b.num),
        found: s.shown.filter((x) => x.block.result === "found").map(block),
        unclear: s.shown.filter((x) => x.block.result === "unclear").map(block),
        nothing: s.shown.filter((x) => x.block.result === "nothing").map(block),
        gaps: blocks.flatMap((b) => (b.gaps ?? []).map((text) => ({ image: b.num, text }))),
        sections: blocks.flatMap((b) => (b.section ?? []).map((text) => ({ image: b.num, text }))),
      };
    });
    const at = book ?? (which ? shellArg(which) : shown[0]!.blocks[0]?.recordset ?? shellArg(shown[0]!.r.stem));
    parts.splice(0, parts.length, ...cut(parts.join("\n").split("\n")));
    if (beyond > 0) parts.push(`… ${counted(beyond, "more reading")}${match.length ? " mention it" : ""}: --limit ${every.length}`);
    if (silent > 0) parts.push(`${counted(silent, "other reading")} ${silent === 1 ? "does" : "do"} not mention it`);
    parts.push(...imagesLine);
    parts.push(`one image's whole block: strom readings ${at} --image <n>`);
    return { text: lines(...parts), data: { readings: data, ...(images ? { images } : {}), ...(beyond > 0 ? { more: beyond } : {}), ...(match.length ? { without: silent } : {}) } };
  },
});

register({
  path: ["readings", "again"],
  summary: "Have the entries only one reader read read again by the second reader: tasks for the queue",
  group: "sources",
  tree: true,
  writes: true,
  person: "Having the readings read again by the second reader is the user's own (each entry costs a reading): tell the user what --dry-run says, they start it themselves",
  agentMay: { when: "--dry-run: how many entries it would queue, nothing written", check: (_ctx, { opts }) => !!opts["dry-run"] },
  description:
    "The entries facts rest on, on images only one agent read (or as --once, --only-agent and --only-model say, as in\n" +
    "strom readings), become tasks of up to 8 entries, by book: each entry read blind by the second reader — its own\n" +
    "agent or model, chosen with strom agents second —, the same noted on the fact, a real difference a conflict with\n" +
    "both readings. Left out: images two agents read, images nobody found anything on, entries without a fact, entries\n" +
    "whose reading the user confirmed, and every entry that was in such a task before. Only where the second reader is on.",
  args: [{ name: "book", description: "only this record set (B…)", readAs: ["recordset"] }],
  options: [
    { name: "images", type: "string", value: "<from-to>", description: "only these image numbers, e.g. 40-69 or 5-113,130-228" },
    { name: "once", type: "boolean", description: "only images read once" },
    { name: "only-agent", type: "string", value: "<agent>", description: `only images no other agent read: ${AGENTS.map((a) => a.id).join(", ")}, any (the default) or unknown` },
    { name: "only-model", type: "string", value: "<model>", description: "only images no other model read: a model as the reading says it, default (the agent's own), any or unknown" },
    { name: "limit", type: "string", value: "<n>", description: "at most this many entries now, the rest left for later" },
  ],
  examples: ["strom readings again --dry-run", "strom readings again B0001 --images 40-69 --dry-run", "strom readings again --only-agent claude --limit 20 --dry-run"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    refuseInArchive(tree, "strom readings again", detectAgent(ctx.env) ?? ctx.settings.agent(tree.config).value);
    const set = secondReader(ctx.settings, tree.root);
    if (set.mode === "off" || !set.reader) throw new UsageError("the second reader is off: nobody to read them again", { code: "readings.again.off", hint: "the user turns it on: strom agents second smart --with <agent>" });
    const book = args[0] === undefined ? undefined : requireRecord<RecordSet>(tree, args[0], "recordset").id;
    const ranges = typeof opts.images === "string" ? parseRanges(opts.images) : undefined;
    if (typeof opts.images === "string" && !ranges) throw new UsageError(`invalid --images "${opts.images}"`, { hint: "e.g. 40-69 or 5-113,130-228" });
    const limit = opts.limit === undefined ? undefined : Number(opts.limit);
    if (limit !== undefined && !(Number.isInteger(limit) && limit > 0)) throw new UsageError(`invalid --limit "${String(opts.limit)}": a whole number, 1 or more`, { hint: "e.g. --limit 20" });
    const only = onlyAsked(opts, false) ?? { agent: "any" };
    const dry = tree.dryRun;
    const r = readAgain(tree, { settings: ctx.settings, env: ctx.env, shared: ctx.settings.shared()?.value, only, book, images: ranges && ((n) => within(n, ranges)), limit, dry });
    const lang = tree.lang;
    return {
      text: lines(
        r.sources.length
          ? ui(lang, dry ? "ui.readings.again.would" : "ui.readings.again.queued", { entries: r.sources.length, images: r.images, tasks: r.tasks.length, reader: readerSaid(set.reader, ctx.env) })
          : ui(lang, "ui.readings.again.none"),
        r.already ? ui(lang, "ui.readings.again.already", { n: r.already }) : undefined,
        r.left ? ui(lang, "ui.readings.again.left", { n: r.left }) : undefined,
      ),
      data: { dryRun: dry, only, reader: set.reader, ...r },
    };
  },
});
