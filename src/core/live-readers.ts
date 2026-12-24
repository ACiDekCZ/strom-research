// Who read the images of a source, for the Strom app (GET <token>/readers, spec 193 V4, feature readings.who): each
// image of the source with its readings, the oldest first — read only, what the reports and strom's own record of its
// readers say (core/readings.ts), nothing guessed. An archive, a research waiting for its agent: that it was read and
// when, never by whom.

import fs from "node:fs";
import path from "node:path";
import { modelTitle } from "../agents/models.ts";
import { metricsDir } from "./metrics.ts";
import type { Media, Source } from "./model.ts";
import { phrase } from "./phrases.ts";
import { documentReadings, imageKey, loadReadings, oldestFirst, readingsByImage, type ImageReading, type SkippedWhy } from "./readings.ts";
import { parseReport } from "./reader.ts";
import { AGENTS } from "./which.ts";
import type { Tree } from "./tree.ts";

/** A source of more images: only those it cites (its entry's own parts), and `more`. */
export const READERS_IMAGES = 200;

export interface AppReading {
  id: string;
  at: string;
  kind: "first" | "blind";
  /** None: an unknown reader. */
  agent?: string;
  name?: string;
  /** "": the agent's own model. */
  model?: string;
  /** The model its agent itself said it ran on, as a person reads it. */
  modelName?: string;
  effort?: string;
}

export interface AppImageReadings {
  media: string;
  label: string;
  readings: AppReading[];
  /** The second reader that was to read it and did not (its last blind reading): why. None: nothing to say. */
  second?: { state: "skipped"; why: SkippedWhy };
}

export interface AppReaders {
  source?: string;
  images: AppImageReadings[];
  more?: true;
}

const stampOf = (file: string): string => {
  try {
    const st = fs.statSync(file);
    return `${st.mtimeMs}:${st.size}`;
  } catch {
    return "-";
  }
};

/** The readings of a research by image, kept until its commit, its reports or its record of the readers change. */
let kept: { key: string; by: Map<string, ImageReading[]> } | undefined;
function byImageOf(tree: Tree, head: string): Map<string, ImageReading[]> {
  const key = [tree.root, head, stampOf(path.join(tree.root, "notes", "readings")), stampOf(path.join(metricsDir(tree.root), "readers.jsonl"))].join("\n");
  if (kept?.key !== key) kept = { key, by: readingsByImage(tree) };
  return kept.by;
}

function readingFor(r: ImageReading, archive: boolean): AppReading {
  const base = { id: r.id, at: r.at, kind: r.kind };
  if (archive || r.agent === undefined) return base;
  return {
    ...base,
    agent: r.agent,
    name: AGENTS.find((a) => a.id === r.agent)?.name ?? r.agent,
    ...(r.model !== undefined ? { model: r.model } : {}),
    ...(r.ran ? { modelName: modelTitle(r.agent, r.ran) } : {}),
    ...(r.effort ? { effort: r.effort } : {}),
  };
}

function imageFor(m: Media, readings: ImageReading[], lang: string, archive: boolean): AppImageReadings {
  const skipped = readings.filter((r) => r.kind === "blind").at(-1)?.instead;
  return {
    media: m.id,
    label: m.image !== undefined ? `${phrase(lang, "source.image")} ${m.image}` : m.from ? path.basename(m.from.replaceAll("\\", "/")) : m.id,
    readings: readings.map((r) => readingFor(r, archive)),
    ...(skipped && !archive ? { second: { state: "skipped" as const, why: skipped } } : {}),
  };
}

/** What GET /readers answers: ?source=S… or ?media=M…, one of them. */
export function readersFor(tree: Tree, head: string, q: URLSearchParams, archive: boolean): { code: 200; body: AppReaders } | { code: 400 | 404; why: string; reason: "readers.query" | "readers.none" } {
  const [source, media] = [q.get("source"), q.get("media")];
  const id = source ?? media ?? "";
  if ((source === null) === (media === null) || [...q.keys()].length !== 1 || !(source !== null ? /^S\d{1,9}$/u : /^M\d{1,9}$/u).test(id)) return { code: 400, reason: "readers.query", why: "?source=S… or ?media=M…, one of them" };
  const by = () => byImageOf(tree, head);
  if (media !== null) {
    const m = tree.get<Media>(id);
    if (m?.type !== "media" || m.retracted) return { code: 404, reason: "readers.none", why: `${id}: no such image` };
    return { code: 200, body: { images: [imageFor(m, by().get(imageKey(m)) ?? [], tree.lang, archive)] } };
  }
  const s = tree.get<Source>(id);
  if (s?.type !== "source" || s.retracted) return { code: 404, reason: "readers.none", why: `${id}: no such source` };
  const cited = [...new Set((s.clips ?? []).map((c) => c.media))];
  const all = [...new Set([...(s.media ?? []), ...cited])];
  const more = all.length > READERS_IMAGES;
  const shown = (more && cited.length ? cited : all).slice(0, READERS_IMAGES);
  const images = shown.flatMap((x) => {
    const m = tree.get<Media>(x);
    if (m?.type !== "media" || m.retracted) return [];
    const readings = [...(by().get(imageKey(m)) ?? []), ...documentReadings(tree.root, s, m)].sort(oldestFirst);
    return [imageFor(m, readings, tree.lang, archive)];
  });
  return { code: 200, body: { source: s.id, images, ...(more ? { more: true as const } : {}) } };
}

/** The reports in notes/readings, by name (what is new since the last look: ReportsSeen). */
function reportNames(root: string): string[] {
  try {
    return fs.readdirSync(path.join(root, "notes", "readings")).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
}

/** The reports a bridge told of already: what strom read wrote since, as the event read says it. */
export class ReportsSeen {
  private seen: Set<string> | undefined;
  private readonly root: string;
  constructor(root: string) {
    this.root = root;
  }

  /** The images read since the last look, with the sources they are of; none (or the first look): undefined. */
  fresh(open: () => Tree): { media: string[]; sources: string[] } | undefined {
    const names = reportNames(this.root);
    const had = this.seen;
    this.seen = new Set(names);
    const fresh = had ? names.filter((n) => !had.has(n)) : [];
    if (!fresh.length) return undefined;
    const tree = open();
    const reports = new Set(fresh.filter((n) => holdsBlocks(path.join(this.root, "notes", "readings", n))).map((n) => n.slice(0, -3)));
    if (!reports.size) return undefined;
    const keys = new Set<string>();
    for (const [key, list] of readingsByImage(tree, loadReadings(tree))) if (list.some((r) => reports.has(r.id))) keys.add(key);
    const media = new Set(tree.list<Media>("media").filter((m) => keys.has(imageKey(m))).map((m) => m.id));
    if (!media.size) return undefined;
    const sources = tree.list<Source>("source").filter((s) => [...(s.media ?? []), ...(s.clips ?? []).map((c) => c.media)].some((m) => media.has(m)));
    return { media: [...media], sources: sources.map((s) => s.id) };
  }
}

function holdsBlocks(file: string): boolean {
  try {
    return parseReport(fs.readFileSync(file, "utf8")).length > 0;
  } catch {
    return false;
  }
}
