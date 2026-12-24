// Two readings of one entry compared (spec 193 K1.5): what the first reader read — or the transcript, where the agent
// read the entry itself — against what another agent or model read blind, at the words the entry's facts stand on. The
// same: nothing more to do. Another reading: both said, for the agent to choose the better one, and a conflict with both
// where the fact depends on it. Strom decides neither: which reading is right is seen on the image.

import type { Conflict, Family, Media, Person, Region, Source } from "./model.ts";
import { covered, imageKey, type Block, type ImageReading } from "./readings.ts";
import { compareWords, type WordsCompared } from "./readwords.ts";
import { entryImages, factWords, type EntryImage, type ReadingsSeen } from "./secondowed.ts";
import type { Tree } from "./tree.ts";

export interface EntryCompared extends WordsCompared {
  source: string;
  media: string;
  state: "agrees" | "differs";
  /** The reports: the first none where the transcript stood for it. */
  first?: string;
  second: string;
  /** The open and decided conflicts that hold both readings of the source. */
  conflicts: string[];
}

/** The last blind reading of an entry, and what another agent or model read of it before or after; none: not read twice. */
function pairOf(i: EntryImage): { second: ImageReading; first?: ImageReading } | undefined {
  const second = i.readings.filter((r) => r.kind === "blind" && r.agent && !r.instead).at(-1);
  if (!second) return undefined;
  const others = i.readings.filter((r) => r.agent && (r.agent !== second.agent || (r.model !== undefined && second.model !== undefined && r.model !== second.model)));
  const said = (r: ImageReading) => i.blocks.some((b) => b.report === r.id && b.entries?.length && b.result !== "nothing");
  const first = others.filter(said).at(-1);
  // read by nobody else: the transcript the agent wrote itself — but never of the same reader's first reading alone
  return first ? { second, first } : i.readings.every((r) => r === second) ? { second } : undefined;
}

/** The dates a reading gives with their year: "14. März 1849", "14/3 1849", "14 MAR 1849". */
const DATE = /(?<!\p{N})(\p{N}{1,2})(?:\.|st|nd|rd|th)?[\s./-]*(\p{N}{1,2}|[\p{L}\p{M}]+)\.?[\s./-]*(\p{N}{4})(?!\p{N})/gu;
const datesOf = (t: string) => [...t.normalize("NFC").matchAll(DATE)].map((m) => ({ said: m[0], day: Number(m[1]), month: /^\p{N}+$/u.test(m[2]!) ? Number(m[2]) : undefined, year: Number(m[3]) }));

/** A date of the fact the first reading has and the second reads otherwise: its day, its month or its year alone. */
export function datesDiffer(first: string, second: string, words: ReadonlySet<string>): { first: string; second: string }[] {
  const [a, b] = [datesOf(first), datesOf(second)];
  const agree = (x: (typeof a)[number], y: (typeof a)[number]) => x.day === y.day && x.year === y.year && (x.month === undefined || y.month === undefined || x.month === y.month);
  for (const x of a) {
    if (!words.has(String(x.year)) || !words.has(String(x.day)) || b.some((y) => agree(x, y))) continue;
    // the same date but for one of its numbers
    const other = b.find((y) => !a.some((z) => agree(z, y)) && [x.day === y.day, x.year === y.year, x.month === undefined || y.month === undefined || x.month === y.month].filter(Boolean).length === 2);
    if (other) return [{ first: x.said, second: other.said }];
  }
  return [];
}

/** Every fact that cites a source: the words they stand on. */
function wordsOfSource(tree: Tree, id: string): Set<string> {
  const out = new Set<string>();
  const cites = (c: readonly { source: string }[] | undefined) => (c ?? []).some((x) => x.source === id);
  const add = (f: Parameters<typeof factWords>[1]) => {
    for (const w of factWords(tree, f)) out.add(w);
  };
  for (const r of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
    if (r.retracted) continue;
    for (const e of r.events) if (!e.retracted && cites(e.citations)) add({ owner: r.id, event: e.id });
    if (r.type === "person" ? r.names.some((n) => cites(n.citations)) : cites(r.citations)) add({ owner: r.id });
  }
  return out;
}

const textOf = (blocks: Block[], report: string): string => blocks.filter((b) => b.report === report && b.result !== "nothing").flatMap((b) => b.entries ?? []).join("\n");

/** A source's entry on one of its images, as its two readings have it; undefined: not read twice, or nothing to compare. */
export function compareEntry(tree: Tree, s: Source, i: EntryImage): EntryCompared | undefined {
  const pair = pairOf(i);
  if (!pair) return undefined;
  const first = pair.first ? textOf(i.blocks, pair.first.id) : (s.transcript ?? "");
  const second = textOf(i.blocks, pair.second.id);
  if (!first || !second) return undefined;
  const words = wordsOfSource(tree, s.id);
  const got = compareWords(first, second, words);
  const differ = [...got.differ, ...datesDiffer(first, second, words)];
  if (!differ.length && !got.same.length) return undefined;
  const conflicts = tree.list<Conflict>("conflict").filter((c) => !c.retracted && c.claims.filter((x) => x.source === s.id).length > 1).map((c) => c.id);
  return { source: s.id, media: i.media.id, state: differ.length ? "differs" : "agrees", same: got.same, differ, ...(pair.first ? { first: pair.first.id } : {}), second: pair.second.id, conflicts };
}

/** The entries read a second time by a reading just made: the sources whose entry is on those images, in the part that was read. */
export function comparedNow(tree: Tree, shared: string | undefined, read: { media: Media; crop?: Region | undefined }[], seen: ReadingsSeen, reports: ReadonlySet<string>): EntryCompared[] {
  const keys = new Map(read.map((r) => [imageKey(r.media), r.crop]));
  const out: EntryCompared[] = [];
  for (const s of tree.list<Source>("source")) {
    if (s.retracted || (!s.media?.length && !s.clips?.length)) continue;
    for (const i of entryImages(tree, shared, s, seen)) {
      const key = imageKey(i.media);
      if (!keys.has(key)) continue;
      const crop = keys.get(key);
      if (crop && i.crop && covered(i.crop, crop) < 0.5) continue;
      const c = compareEntry(tree, s, i);
      if (c && reports.has(c.second)) out.push(c);
    }
  }
  return out;
}

/** What the agent does with it, in its words (English). */
export function comparedLines(c: EntryCompared, look: string): string[] {
  const reports = [c.first, c.second].filter(Boolean).join(" and ");
  if (c.state === "agrees") return [`compared with ${c.first ? "the first reading" : "the transcript"} of ${c.source}: the same (${c.same.slice(0, 6).join(", ")}) — nothing more to do`];
  const x = c.differ[0]!;
  return [
    `compared with ${c.first ? "the first reading" : "the transcript"} of ${c.source}: ${c.differ.slice(0, 5).map((d) => `"${d.first}" ↔ "${d.second}"`).join(", ")} read otherwise`,
    `  look at the entry yourself (${look}): the better reading goes into the transcript and the fact, with both reports named in a note (${reports || "strom readings"});`,
    ...(c.conflicts.length
      ? [`  both readings are in ${c.conflicts.join(", ")} already`]
      : [`  another name, date or place not plain on the image → both kept: strom conflict add "…" --about P… --fact … --claim "${c.source}: ${plain(x.first)}" --claim "${c.source}: ${plain(x.second)}"`]),
  ];
}

/** A word of a reader's in a command strom prints: letters, digits and the marks of a date alone (a reader's text is data). */
const plain = (t: string): string => t.replace(/[^\p{L}\p{M}\p{N} ./-]+/gu, "").slice(0, 60);
