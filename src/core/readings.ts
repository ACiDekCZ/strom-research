// The readings of the scans (strom read): the reports in notes/readings as they are kept, and who read each image —
// the agent, its model and effort as strom wrote them in the head of the report (spec 193). Read only.
//
// Nothing of who read is guessed: a report without its line Agent: (before strom kept it, or a reader that wrote its
// report whole) is of an unknown reader; what the head does not say is left out, never taken from the settings of now.

import fs from "node:fs";
import path from "node:path";
import { AGENTS } from "./which.ts";
import { idOrder } from "./idorder.ts";
import { loadState, READ_ID } from "./document.ts";
import { metricsDir } from "./metrics.ts";
import type { Media, Region, Source } from "./model.ts";
import { alsoOfHead, parseReport, type AlsoAsked, type Finding } from "./reader.ts";
import { readJournal } from "./readstats.ts";
import { reportMarks } from "./reportmarks.ts";
import type { Tree } from "./tree.ts";

export interface Block extends Finding {
  /** The report it is in (its file name without .md). */
  report: string;
  /** The image number in its record set. */
  num?: number | undefined;
  recordset?: string | undefined;
}

export interface Reading {
  /** The name every report of one strom read shares: notes/readings/<stem>-<n>.md */
  stem: string;
  question?: string | undefined;
  context?: string | undefined;
  /** A blind reading (strom read --blind: "Blind: yes" in its head) — a check of what the researcher read. */
  blind?: boolean;
  /** The questions of other tasks it was asked beside its own (spec 212: "Also A: T0012 · …" in its head). */
  also?: AlsoAsked[];
  /** The earlier reading it reads again (strom fixes run: "Again: <stem>" in its head) — never offered by a fix itself. */
  again?: string;
  /** The head of each report, by its name: what strom wrote of the reading (Strom:, Agent:, Model:, Image: lines). */
  heads: Map<string, string>;
  reports: string[];
  blocks: Block[];
  mtime: number;
}

/** A line of a report's head: "Question: …". */
function headLine(head: string, key: string): string | undefined {
  return new RegExp(`^${key}:\\s*(.+)$`, "m").exec(head)?.[1]?.trim() || undefined;
}

/** Reports of the readers of strom clips and transcripts (readers.ts: <day>-clips-…, <day>-transcripts-…). */
const OTHER_READERS = /^\d{4}-\d{2}-\d{2}-(?:clips|transcripts)(?:-run\d+)?-/u;

/** The name every report of one strom read shares. */
const stemOf = (name: string): string => /^(.*)-\d+$/.exec(name)?.[1] ?? name;

/**
 * The reports strom read wrote ("# Reading …"), by reading — the newest first. Those of strom clips and transcripts are
 * not readings. `of`: only the readings (each whole) that say something of one of these images (imageKey) — told by the
 * marks of the reports (core/reportmarks.ts), so that a few images of a long research do not cost all its reports read.
 */
export function loadReadings(tree: Tree, of?: ReadonlySet<string>): Reading[] {
  const dir = path.join(tree.root, "notes", "readings");
  if (!fs.existsSync(dir) || of?.size === 0) return [];
  const media = new Map(tree.list<Media>("media").map((m) => [m.id, m]));
  const byStem = new Map<string, Reading>();
  const wanted = of && stemsOf(tree, media, of);
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md") && (!wanted || wanted.has(stemOf(f.slice(0, -3))))).sort()) {
    const full = path.join(dir, file);
    let text: string;
    try {
      text = fs.readFileSync(full, "utf8");
    } catch {
      continue;
    }
    const name = file.slice(0, -3);
    // a reader may write its report whole, its head in the research language ("# Čtení …", found live): a report of
    // image blocks under the name strom read gave it is a reading all the same — those of strom clips and transcripts
    // are not
    if (!text.startsWith("# Reading") && (OTHER_READERS.test(name) || !parseReport(text).length)) continue;
    const stem = stemOf(name);
    const head = text.split(/^##\s/m)[0] ?? "";
    const book = /^# Reading ([Bb]\d+)-/.exec(head)?.[1]?.toUpperCase();
    const r = byStem.get(stem) ?? { stem, question: headLine(head, "Question"), context: headLine(head, "Context"), ...(/^yes$/i.test(headLine(head, "Blind") ?? "") ? { blind: true } : {}), ...(headLine(head, "Again") ? { again: headLine(head, "Again")! } : {}), heads: new Map<string, string>(), reports: [], blocks: [], mtime: 0 };
    if (!r.also) {
      const also = alsoOfHead(head);
      if (also.length) r.also = also;
    }
    r.reports.push(name);
    r.heads.set(name, head);
    r.mtime = Math.max(r.mtime, fs.statSync(full).mtimeMs);
    for (const f of parseReport(text)) {
      const m = f.media ? media.get(f.media) : undefined;
      r.blocks.push({ ...f, report: name, num: f.number ?? m?.image, recordset: m?.recordset ?? book });
    }
    byStem.set(stem, r);
  }
  const all = [...byStem.values()];
  for (const r of all) {
    r.reports.sort((a, b) => Number(/-(\d+)$/.exec(a)?.[1] ?? 0) - Number(/-(\d+)$/.exec(b)?.[1] ?? 0));
    r.blocks.sort((a, b) => (a.num ?? 0) - (b.num ?? 0));
  }
  // newest first: the day in the name, then when it was written
  return all.sort((a, b) => b.stem.slice(0, 10).localeCompare(a.stem.slice(0, 10)) || b.mtime - a.mtime || b.stem.localeCompare(a.stem));
}

/** The readings (their stems) with a block of one of these images. */
function stemsOf(tree: Tree, media: Map<string, Media>, of: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  for (const [file, said] of reportMarks(tree.root, !tree.dryRun)) {
    const book = said.headBook === undefined ? said.book : (said.headBook ?? undefined);
    for (const f of said.marks) {
      const m = f.media ? media.get(f.media) : undefined;
      const key = keyOf(m?.recordset ?? book, f.number ?? m?.image, f.media);
      if (key === undefined || !of.has(key)) continue;
      out.add(stemOf(file.slice(0, -3)));
      break;
    }
  }
  return out;
}

/** The head lines of a report strom wrote of each image read (readHead in read.ts). */
export function headImages(head: string): { id: string; ref?: string; crop?: string; from?: string }[] {
  const out: { id: string; ref?: string; crop?: string; from?: string }[] = [];
  for (const m of head.matchAll(/^Image: (M\d+)(?: \(([Bb]\d+:\d+)\))?(?: · crop ([\d.,]+))?(?: · from (M\d+))?/gmu))
    out.push({ id: m[1]!, ...(m[2] ? { ref: m[2] } : {}), ...(m[3] ? { crop: m[3] } : {}), ...(m[4] ? { from: m[4] } : {}) });
  return out;
}

/** Of a region (fractions), the share another covers. */
export function covered(r: Region, by: Region): number {
  const w = Math.min(r.x + r.w, by.x + by.w) - Math.max(r.x, by.x);
  const h = Math.min(r.y + r.h, by.y + by.h) - Math.max(r.y, by.y);
  return w > 0 && h > 0 && r.w > 0 && r.h > 0 ? (w * h) / (r.w * r.h) : 0;
}

/** "0.05,0.4,0.45,0.18" → a region (fractions); anything else undefined. */
export function cropRegion(v: string | undefined): Region | undefined {
  const n = (v ?? "").split(",").map((x) => Number(x.trim()));
  if (n.length !== 4 || n.some((x) => !Number.isFinite(x) || x < 0 || x > 1) || !(n[2]! > 0 && n[3]! > 0)) return undefined;
  return { x: n[0]!, y: n[1]!, w: n[2]!, h: n[3]! };
}

/** Who read a report, as its head says it. None of a field: not said. */
export interface WhoRead {
  /** None: an unknown reader. */
  agent?: string;
  /** "": the agent's own model. */
  model?: string;
  effort?: string;
  /** Why this one read in the second reader's place (the line Instead:). */
  instead?: SkippedWhy;
}

export const SKIPPED_WHY = ["limit", "auth", "missing", "cli", "sandbox", "model"] as const;
export type SkippedWhy = (typeof SKIPPED_WHY)[number];

const WORD = /^[^\s"'`<>]{1,120}$/u;

/** The reader a report's head names: only an agent strom knows, a model and an effort of one word (a reader may write the file). */
export function whoRead(head: string): WhoRead {
  const agent = headLine(head, "Agent");
  if (!agent || !AGENTS.some((a) => a.id === agent)) return {};
  const model = headLine(head, "Model");
  const effort = headLine(head, "Effort");
  const why = headLine(head, "Instead")?.split(" · ").find((x): x is SkippedWhy => (SKIPPED_WHY as readonly string[]).includes(x));
  return {
    agent,
    ...(model === "default" ? { model: "" } : model && WORD.test(model) ? { model } : {}),
    ...(effort && /^\p{L}{1,20}$/u.test(effort) ? { effort } : {}),
    ...(why ? { instead: why } : {}),
  };
}

/** A reading of one image: the report it is in, when, which reading, who. */
export interface ImageReading extends WhoRead {
  /** The report's name (its file in notes/readings without .md). */
  id: string;
  /** An ISO time; only the day (YYYY-MM-DD) where the time is not known any more. */
  at: string;
  kind: "first" | "blind";
  /** The model its agent itself said it ran on (kept on the computer that read). */
  ran?: string;
  /** Only this part of the image was read (as it is shown, by fractions). */
  crop?: Region;
}

/** An image by the book and its number (its parts and copies the same one), else by its record. */
const keyOf = (recordset: string | undefined, image: number | undefined, media: string | undefined): string | undefined =>
  recordset && image !== undefined ? `${recordset}:${image}` : media;
export const imageKey = (m: Pick<Media, "id" | "recordset" | "image">): string => keyOf(m.recordset, m.image, m.id)!;
export const blockKey = (b: Block): string | undefined => keyOf(b.recordset, b.num, b.media);

/** What this computer kept of its readers, by the report's name: when each read, the model its agent said it ran on. */
function readersKept(root: string): Map<string, { at?: string; ran?: string }> {
  const out = new Map<string, { at?: string; ran?: string }>();
  for (const r of readJournal(path.join(metricsDir(root), "readers.jsonl"))) {
    if (typeof r.report !== "string") continue;
    const at = typeof r.at === "string" && Number.isFinite(Date.parse(r.at)) ? new Date(r.at).toISOString() : undefined;
    out.set(path.posix.basename(r.report.replaceAll("\\", "/"), ".md"), { ...(at ? { at } : {}), ...(typeof r.reported === "string" && WORD.test(r.reported) ? { ran: r.reported } : {}) });
  }
  return out;
}

/** When a report was written: as kept here, else its file's time — but only of the day in its name (a copied file has the copy's). */
function writtenAt(root: string, report: string, kept: string | undefined): string {
  if (kept) return kept;
  const day = /^\d{4}-\d{2}-\d{2}/u.exec(report)?.[0];
  let at: string | undefined;
  try {
    at = fs.statSync(path.join(root, "notes", "readings", `${report}.md`)).mtime.toISOString();
  } catch {
    // gone meanwhile
  }
  // (the name's day is the computer's own, the time here is UTC: a day apart at most)
  if (at && (!day || Math.abs(Date.parse(at) - Date.parse(`${day}T12:00:00Z`)) <= 36 * 3600_000)) return at;
  return day ?? new Date(0).toISOString().slice(0, 10);
}

/** Every image read (imageKey) with its readings, the oldest first; a crop's reading is its image's. */
export function readingsByImage(tree: Tree, readings: Reading[] = loadReadings(tree)): Map<string, ImageReading[]> {
  const kept = readersKept(tree.root);
  const out = new Map<string, ImageReading[]>();
  for (const r of readings) {
    const made = new Map<string, ImageReading>();
    for (const b of r.blocks) {
      const key = blockKey(b);
      if (key === undefined) continue;
      let one = made.get(b.report);
      if (!one) {
        const k = kept.get(b.report);
        // a report of one image read in part: which part of it
        const heads = headImages(r.heads.get(b.report) ?? "");
        const crop = heads.length === 1 ? cropRegion(heads[0]!.crop) : undefined;
        one = { id: b.report, at: writtenAt(tree.root, b.report, k?.at), kind: r.blind ? "blind" : "first", ...whoRead(r.heads.get(b.report) ?? ""), ...(k?.ran ? { ran: k.ran } : {}), ...(crop ? { crop } : {}) };
        made.set(b.report, one);
      }
      const list = out.get(key) ?? [];
      if (!list.includes(one)) list.push(one);
      out.set(key, list);
    }
  }
  for (const list of out.values()) list.sort(oldestFirst);
  return out;
}

export const oldestFirst = (a: ImageReading, b: ImageReading): number => Date.parse(a.at) - Date.parse(b.at) || idOrder(a.id, b.id);

/**
 * The readings of an image in a source's documents (strom document read, the app's Read a document): of each its readers
 * that read it to an end, as their state here says it — none of a reading whose state is no more on this computer.
 */
export function documentReadings(root: string, s: Pick<Source, "reading" | "readings">, m: Pick<Media, "id" | "sha">): ImageReading[] {
  const out: ImageReading[] = [];
  for (const id of new Set([s.reading, ...(s.readings ?? [])])) {
    if (!id || !READ_ID.test(id)) continue;
    const state = loadState(root, id);
    const pages = new Set((state?.pages ?? []).filter((p) => p.file === m.id || p.sha === m.sha).map((p) => p.n));
    if (!state || !pages.size) continue;
    for (const r of state.reports ?? []) {
      if (r.outcome !== "ok") continue;
      // a long document read in parts: the reader of this page (the parts of a version before are not kept)
      const part = r.version === state.version ? state.groups?.[r.group] : undefined;
      if (part && !part.some((n) => pages.has(n))) continue;
      const known = r.agent !== undefined && AGENTS.some((a) => a.id === r.agent);
      // its state keeps no model or effort where the agent's own was asked: not said, never guessed
      out.push({ id: `${id}-${r.n}`, at: r.ended ?? state.since, kind: r.blind ? "blind" : "first", ...(known ? { agent: r.agent!, ...(r.model ? { model: r.model } : {}), ...(r.effort ? { effort: r.effort } : {}) } : {}) });
    }
  }
  return out;
}

/** Which images: read by one agent or one model and no other ("any": whichever), or read once. */
export interface OnlyRead {
  agent?: string;
  model?: string;
  once?: boolean;
}

/**
 * Whether an image's readings are as asked. An unknown reader is nobody's: two readings with one of them unknown are
 * never "only" of an agent or a model; "unknown" asks for the images no reader of which is known, "default" for those
 * read by the agents' own models.
 */
export function onlyRead(list: readonly ImageReading[], o: OnlyRead): boolean {
  if (!list.length || (o.once && list.length !== 1)) return false;
  const only = (asked: string | undefined, of: (r: ImageReading) => string | undefined): boolean => {
    if (asked === undefined) return true;
    const who = list.map(of);
    if (asked === "unknown") return who.every((w) => w === undefined);
    if (asked === "any") return list.length === 1 || (who[0] !== undefined && who.every((w) => w === who[0]));
    return who.every((w) => w === asked);
  };
  // the same model of two agents is one model; the agent's own ("default") is each agent's own
  return only(o.agent, (r) => r.agent) && only(o.model, (r) => (r.model !== "" ? r.model : o.model === "any" ? `default ${r.agent}` : "default"));
}
