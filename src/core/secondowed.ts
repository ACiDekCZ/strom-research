// The second reading owed (spec 193, strom agents second): an image a fact was written from, that the second reader is
// to read as well. always: every such image; smart: only where the reading leaves doubt — a mark of doubt or an
// illegible place at a word of the fact, a name the reader was less than SURE_PERCENT sure of, a claim against the
// tree, parents given to somebody the tree had before. Tasks of verification go by the mode, or always.
//
// How it hears of facts: Tree.onPut tells it of the people and families written; what they newly cite is kept after the
// commit in .strom/second.json — ids alone, and only while a second reader is on. Whether a reading is owed is worked
// out each time from the records and the reports as they are then: read since, a transcript mended, a conflict opened —
// it holds at once. An agent can write that file, so nothing of it is run or shown but ids checked against the records:
// who reads is the person's setting alone (core/secondreader.ts), the command is strom's own and names no name of the
// fact, for the second reader is to read what is written, not what is expected.

import path from "node:path";
import type { Settings } from "./config.ts";
import { readJsonIfExists, writeFileAtomic } from "./json.ts";
import { fileToShown } from "../image/image.ts";
import { isArchive } from "./mode.ts";
import type { AnyRecord, Citation, Conflict, Event, Family, Media, Person, Region, Source, Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { parentsOf } from "./people.ts";
import { blockKey, covered, imageKey, loadReadings, readingsByImage, type Block, type ImageReading, type Reading } from "./readings.ts";
import { userReading } from "./readers.ts";
import { doubtAt, illegibleAt, leastSure, SURE_PERCENT, wordKey, wordsOf } from "./readwords.ts";
import { firstReader, secondHeld, secondReader, type ReaderChoice, type SecondHeld, type SecondReader } from "./secondreader.ts";
import { currentSession } from "./session.ts";
import { now, Tree } from "./tree.ts";
import { mediaOrient } from "./views.ts";

export type OwedWhy = "always" | "doubt" | "unsure" | "conflict" | "parents";

/** A fact written from a source: what is kept of it (ids alone). */
interface Written {
  source: string;
  /** The person or family the fact is of. */
  owner: string;
  /** None: its name, or the couple. */
  event?: string;
  /** Parents given to somebody the tree had before. */
  parents?: true;
  /** Written in a task of verification. */
  verify?: true;
  session?: string;
  at: string;
}

/** An image owed a second reading. */
export interface Owed {
  source: string;
  media: string;
  /** The entry's place on it, as it is shown; none: the source has no excerpt there. */
  crop?: Region;
  why: OwedWhy[];
  sessions: string[];
  /** The command that reads it. */
  command: string;
}

const FORMAT = 1;
/** At most so many facts kept: the latest. */
const KEPT_MAX = 2000;
/** A reading of a part counts for an entry when it covers this much of it. */
const COVERS = 0.5;
/** A source of more images than this, none of them marked as its entry: which one the fact is on is not known. */
const IMAGES_MAX = 4;

const fileOf = (root: string) => path.join(root, ".strom", "second.json");

const ID = { source: /^S\d{1,9}$/u, owner: /^[PF]\d{1,9}$/u, event: /^E\d{1,9}$/u, session: /^N\d{1,9}$/u };

function load(root: string): Written[] {
  let kept: { v?: unknown; facts?: unknown } | undefined;
  try {
    kept = readJsonIfExists(fileOf(root));
  } catch {
    return [];
  }
  if (kept?.v !== FORMAT || !Array.isArray(kept.facts)) return [];
  const is = (re: RegExp, v: unknown): v is string => typeof v === "string" && re.test(v);
  return (kept.facts as Partial<Record<keyof Written, unknown>>[]).flatMap((f) => {
    if (!f || typeof f !== "object" || !is(ID.source, f.source) || !is(ID.owner, f.owner) || typeof f.at !== "string") return [];
    return [
      {
        source: f.source,
        owner: f.owner,
        ...(is(ID.event, f.event) ? { event: f.event } : {}),
        ...(f.parents === true ? { parents: true as const } : {}),
        ...(f.verify === true ? { verify: true as const } : {}),
        ...(is(ID.session, f.session) ? { session: f.session } : {}),
        at: f.at,
      },
    ];
  });
}

// ---------------------------------------------------------------------------------------------------------------
// what is written

type Heard = Omit<Written, "session" | "at" | "verify">;
const heard = new WeakMap<Tree, { facts: Heard[]; born: Set<string> }>();
const heardOf = (tree: Tree) => heard.get(tree) ?? (heard.set(tree, { facts: [], born: new Set() }), heard.get(tree)!);

const cited = (cites: readonly Citation[] | undefined) => (cites ?? []).map((c) => c.source);
const said = (e: Event) => [e.date, e.place, e.house, e.value, e.age, e.cause].join("\n");

/** The sources a fact newly stands on: cited now, or all of them when what it says changed, or verified on them now. */
function newlyOn(was: Event | undefined, e: Event): string[] {
  if (e.retracted) return [];
  const had = new Set(was && said(was) === said(e) ? cited(was.citations) : []);
  const verified = e.verified && e.verified.at !== was?.verified?.at ? e.verified.cites : [];
  return [...new Set([...cited(e.citations).filter((s) => !had.has(s)), ...verified])];
}

const birthOf = (p: Person | undefined) => (p?.events ?? []).filter((e) => !e.retracted && ["BIRT", "CHR", "BAPM"].includes(e.kind));

function seen(tree: Tree, prev: AnyRecord | undefined, next: AnyRecord): void {
  const h = heardOf(tree);
  const add = (source: string, f: Omit<Heard, "source">) => h.facts.push({ source, ...f });
  if (next.type === "person") {
    const p = next as Person;
    const was = prev as Person | undefined;
    if (!was) h.born.add(p.id);
    if (p.retracted || p.mergedInto) return;
    for (const e of p.events) for (const s of newlyOn(was?.events.find((x) => x.id === e.id), e)) add(s, { owner: p.id, event: e.id });
    const had = new Map((was?.names ?? []).map((n) => [`${n.given}/${n.surname}`, new Set(cited(n.citations))]));
    for (const n of p.names) for (const s of cited(n.citations)) if (!had.get(`${n.given}/${n.surname}`)?.has(s)) add(s, { owner: p.id });
    return;
  }
  const f = next as Family;
  const was = prev as Family | undefined;
  if (f.retracted) return;
  for (const e of f.events) for (const s of newlyOn(was?.events.find((x) => x.id === e.id), e)) add(s, { owner: f.id, event: e.id });
  const had = new Set(cited(was?.citations));
  for (const s of cited(f.citations)) if (!had.has(s)) add(s, { owner: f.id });
  // parents given to somebody: a child new in the family, or a partner new above its children
  const grown = f.partners.some((p) => !was?.partners.includes(p));
  for (const c of f.children) {
    if (!grown && was?.children.some((x) => x.person === c.person)) continue;
    if (h.born.has(c.person)) continue;
    const on = new Set([...cited(f.citations), ...birthOf(tree.get<Person>(c.person)).flatMap((e) => cited(e.citations))]);
    for (const s of on) add(s, { owner: c.person, parents: true });
  }
}

Tree.onPut.push({ types: new Set(["person", "family"]), seen });

/** What this command wrote from sources, kept after its commit — only with a second reader on. The facts that are new there. */
function keepWritten(tree: Tree, set: SecondReader, env: Env): Written[] {
  const h = heard.get(tree);
  heard.delete(tree);
  if (!h?.facts.length || set.mode === "off") return [];
  const session = currentSession(tree, env);
  const task = session?.task ? tree.get<Task>(session.task) : undefined;
  const at = now();
  const fresh = h.facts.flatMap((f): Written[] => {
    if (!tree.get<Source>(f.source)?.media?.length && !tree.get<Source>(f.source)?.clips?.length) return [];
    // somebody added in this same session is nobody the tree had before
    if (f.parents && session && (tree.get<Person>(f.owner)?.created ?? "") >= session.started) return [];
    return [{ ...f, ...(task?.level === "verify" ? { verify: true as const } : {}), ...(session ? { session: session.id } : {}), at }];
  });
  if (!fresh.length) return [];
  const key = (w: Written) => [w.source, w.owner, w.event ?? "", w.parents ?? "", w.session ?? ""].join(" ");
  const all = new Map(load(tree.root).map((w) => [key(w), w]));
  for (const w of fresh) all.set(key(w), w);
  writeFileAtomic(fileOf(tree.root), JSON.stringify({ v: FORMAT, facts: [...all.values()].slice(-KEPT_MAX) }));
  return fresh;
}

// ---------------------------------------------------------------------------------------------------------------
// what is owed

/** The words a fact stands on: the names of its people (of a birth the parents' too), its place, the numbers of its date. */
export function factWords(tree: Tree, f: Pick<Written, "owner" | "event" | "parents">): Set<string> {
  const out = new Set<string>();
  const add = (t: string | undefined) => {
    for (const w of wordsOf(t ?? "")) out.add(w.key);
  };
  const named = (p: Person | undefined) => {
    for (const n of p?.names ?? []) add(`${n.given} ${n.surname}`);
  };
  const r = tree.get<Person | Family>(f.owner);
  if (!r) return out;
  const e = f.event ? r.events.find((x) => x.id === f.event) : undefined;
  if (r.type === "person") {
    named(r);
    if (f.parents || (e && birthOf(r).includes(e))) for (const p of parentsOf(tree, r.id)) named(p);
  } else for (const id of r.partners) named(tree.get<Person>(id));
  add(e?.place);
  for (const n of (e?.date ?? "").match(/\p{N}+/gu) ?? []) out.add(wordKey(n));
  return out;
}

/** The readings of a research as this looks at them, loaded once for several questions. */
export interface ReadingsSeen {
  by: Map<string, ImageReading[]>;
  blocks: Map<string, Block[]>;
}
export function readingsSeen(tree: Tree, readings: Reading[] = loadReadings(tree)): ReadingsSeen {
  const blocks = new Map<string, Block[]>();
  for (const b of readings.flatMap((r) => r.blocks)) {
    const key = blockKey(b);
    if (key !== undefined) blocks.set(key, [...(blocks.get(key) ?? []), b]);
  }
  return { by: readingsByImage(tree, readings), blocks };
}

/** An image of a source, the entry's place on it (as shown), and the readings of that place with what they say. */
export interface EntryImage {
  media: Media;
  crop?: Region;
  readings: ImageReading[];
  blocks: Block[];
}

const union = (a: Region, b: Region): Region => {
  const [x, y] = [Math.min(a.x, b.x), Math.min(a.y, b.y)];
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};

/** The images a source's entry is on: those of its excerpts, else its own. */
export function entryImages(tree: Tree, shared: string | undefined, s: Source, seenBy: ReadingsSeen): EntryImage[] {
  const at = new Map<string, Region | undefined>();
  for (const c of s.clips ?? []) at.set(c.media, at.has(c.media) ? union(at.get(c.media)!, c.region) : c.region);
  if (!at.size) for (const id of s.media ?? []) at.set(id, undefined);
  if (at.size > IMAGES_MAX && !s.clips?.length) return [];
  return [...at].flatMap(([id, region]): EntryImage[] => {
    const media = tree.get<Media>(id);
    if (media?.type !== "media" || media.retracted) return [];
    const crop = region && !(region.x <= 0 && region.y <= 0 && region.w >= 1 && region.h >= 1) ? fileToShown(region, mediaOrient(shared, media)) : undefined;
    const key = imageKey(media);
    const readings = (seenBy.by.get(key) ?? []).filter((r) => !r.crop || !crop || covered(crop, r.crop) >= COVERS);
    const ids = new Set(readings.map((r) => r.id));
    return [{ media, ...(crop ? { crop } : {}), readings, blocks: (seenBy.blocks.get(key) ?? []).filter((b) => ids.has(b.report)) }];
  });
}

/** Whether a reading is the second reader's: of the first reader's own agent, only by its other model or read blind. */
export function isSecondReading(r: ImageReading, second: ReaderChoice, first: ReaderChoice): boolean {
  if (r.agent !== second.agent || r.instead) return false;
  return second.agent !== first.agent || (second.model === first.model ? r.kind === "blind" : r.model === second.model);
}

/** Nothing more to read there: two agents read it, or the second reader did, or no reader found an entry on it. */
function settled(i: EntryImage, second: ReaderChoice, first: ReaderChoice): boolean {
  if (new Set(i.readings.flatMap((r) => (r.agent ? [r.agent] : []))).size > 1) return true;
  if (i.readings.some((r) => isSecondReading(r, second, first))) return true;
  // its service refused the model as it read: the same again until the person chooses another
  if (i.readings.filter((r) => r.kind === "blind").at(-1)?.instead === "model") return true;
  return i.blocks.length > 0 && i.blocks.every((b) => b.result === "nothing");
}

/** Why the second reader is to read the images a fact was written from (the mode smart); none: the reading is clear. */
function reasons(tree: Tree, s: Source, f: Written, images: EntryImage[], conflicts: Conflict[]): OwedWhy[] {
  const words = factWords(tree, f);
  const blocks = images.flatMap((i) => i.blocks).filter((b) => b.result !== "nothing");
  const sure = leastSure(blocks, words);
  return [
    ...(doubtAt(s.transcript, words) || blocks.some((b) => illegibleAt(b, words) || (b.entries ?? []).some((l) => doubtAt(l, words))) ? (["doubt"] as const) : []),
    ...(sure !== undefined && sure < SURE_PERCENT ? (["unsure"] as const) : []),
    ...(conflicts.some((c) => c.claims.some((x) => x.source === s.id) || (f.event !== undefined && c.subject.includes(f.event))) ? (["conflict"] as const) : []),
    ...(f.parents ? (["parents"] as const) : []),
  ];
}

const fractions = (r: Region) => [r.x, r.y, r.w, r.h].map((v) => Number(Math.min(1, Math.max(0, v)).toFixed(4))).join(",");

/** The blind reading of an entry, as strom asks for it: no question, no name — the entry whole, as written. */
export const secondCommand = (media: string, crop: Region | undefined): string => `strom read ${media} --blind --crop ${crop ? fractions(crop) : "<x,y,w,h of the entry>"}`;

export interface OwedState {
  set: SecondReader;
  /** Why the second reader cannot read now. */
  held?: SecondHeld;
  owed: Owed[];
  /** The sources whose reading left no doubt (smart). */
  clear: string[];
}

export interface OwedAsk {
  settings: Settings;
  env: Env;
  shared?: string | undefined;
  /** Of this session's facts alone. */
  session?: string;
  /** A task of verification: its facts' originals too, though nothing was written of them yet. */
  task?: Task | undefined;
  seen?: ReadingsSeen;
  /** These entries alone, every one whatever the mode: what the person had read again (core/readagain.ts). */
  again?: ReadonlyMap<string, Written[]>;
}

/** The origin of a task that reads again what only one reader read (core/readagain.ts): its entries are its sources. */
export const READ_AGAIN = "readings:again";

/** The facts that stand on each source now. */
export function sourcesWithFacts(tree: Tree): Map<string, Written[]> {
  const out = new Map<string, Written[]>();
  const add = (of: Omit<Written, "source" | "at">, ids: readonly string[]) => {
    for (const source of new Set(ids)) out.set(source, [...(out.get(source) ?? []), { source, at: "", ...of }]);
  };
  for (const r of [...tree.list<Person>("person"), ...tree.list<Family>("family")]) {
    if (r.retracted) continue;
    for (const e of r.events) if (!e.retracted && !e.confirmed) add({ owner: r.id, event: e.id }, cited(e.citations));
    add({ owner: r.id }, r.type === "person" ? r.names.flatMap((n) => cited(n.citations)) : cited(r.citations));
  }
  return out;
}

/** The facts of a verification, as written in it. */
function toVerify(tree: Tree, task: Task | undefined): Written[] {
  if (task?.level !== "verify") return [];
  const facts = new Set(task.where);
  const out: Written[] = [];
  if (![...facts].some((id) => ID.event.test(id))) return out;
  for (const r of [...tree.list<Person>("person"), ...tree.list<Family>("family")])
    if (!r.retracted) for (const e of r.events) if (facts.has(e.id) && !e.retracted && !e.confirmed) for (const s of new Set(cited(e.citations))) out.push({ source: s, owner: r.id, event: e.id, verify: true, at: "" });
  return out;
}

/** The images owed a second reading (none with it off, in an archive). */
export function owedReadings(tree: Tree, o: OwedAsk): OwedState {
  const set = secondReader(o.settings, tree.root);
  const none: OwedState = { set, owed: [], clear: [] };
  if (set.mode === "off" || !set.reader || isArchive(tree)) return none;
  const task = o.task?.origin === READ_AGAIN ? new Set(o.task.where) : undefined;
  const again = o.again ?? (task ? new Map([...sourcesWithFacts(tree)].filter(([id]) => task.has(id))) : undefined);
  const facts = (o.again ? [...o.again.values()].flat() : [...load(tree.root), ...toVerify(tree, o.task), ...(again ? [...again.values()].flat() : [])]).filter((w) => o.session === undefined || w.session === o.session);
  if (!facts.length) return none;
  const first = firstReader(tree, o.settings);
  // only the readings of the images these facts stand on: a long research has thousands of reports
  const seenBy = o.seen ?? readingsSeen(tree, loadReadings(tree, imagesOf(tree, new Set(facts.map((f) => f.source)))));
  const conflicts = tree.list<Conflict>("conflict").filter((c) => !c.retracted && c.state === "open");
  const bySource = new Map<string, Written[]>();
  for (const f of facts) bySource.set(f.source, [...(bySource.get(f.source) ?? []), f]);
  const out: OwedState = { ...none, owed: [], clear: [] };
  for (const [id, of] of bySource) {
    const s = tree.get<Source>(id);
    // a document its own two readers read (strom document read), a transcript the person confirmed: nothing owed
    if (s?.type !== "source" || s.retracted || s.reading || s.readings?.length || userReading(s)) continue;
    // only a fact that still stands on it
    const live = of.filter((f) => standsOn(tree, f));
    const images = entryImages(tree, o.shared, s, seenBy);
    if (!live.length || !images.length) continue;
    const always = set.mode === "always" || again?.has(id) || (set.verify === "always" && live.some((f) => f.verify));
    const why = always ? (["always"] as OwedWhy[]) : [...new Set(live.flatMap((f) => reasons(tree, s, f, images, conflicts)))];
    if (!why.length) {
      out.clear.push(id);
      continue;
    }
    const sessions = [...new Set(live.flatMap((f) => (f.session ? [f.session] : [])))];
    for (const i of images)
      if (!settled(i, set.reader, first)) out.owed.push({ source: id, media: i.media.id, ...(i.crop ? { crop: i.crop } : {}), why, sessions, command: secondCommand(i.media.id, i.crop) });
  }
  // two entries on one image, neither with an excerpt: read once
  const each = new Map<string, Owed>();
  for (const x of out.owed) each.set(x.command.includes("<") ? `${x.source} ${x.media}` : x.command, x);
  out.owed = [...each.values()];
  const held = out.owed.length ? secondHeld(tree.root, o.env, set.reader) : undefined;
  return { ...out, ...(held ? { held } : {}) };
}

/** The images (imageKey) the entries of these sources are on. */
function imagesOf(tree: Tree, sources: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  for (const id of sources) {
    const s = tree.get<Source>(id);
    if (s?.type !== "source") continue;
    for (const m of [...(s.clips ?? []).map((c) => c.media), ...(s.media ?? [])]) {
      const media = tree.get<Media>(m);
      if (media?.type === "media") out.add(imageKey(media));
    }
  }
  return out;
}

function standsOn(tree: Tree, f: Written): boolean {
  const r = tree.get<Person | Family>(f.owner);
  if (!r || r.retracted) return false;
  if (f.event) return r.events.some((e) => e.id === f.event && !e.retracted && (cited(e.citations).includes(f.source) || !!e.verified?.cites.includes(f.source)));
  if (r.type === "person") return f.parents ? parentsOf(tree, r.id).length > 0 : r.names.some((n) => cited(n.citations).includes(f.source));
  return cited(r.citations).includes(f.source);
}

const WHY: Record<OwedWhy, string> = {
  always: "every image a fact comes from",
  doubt: "a doubtful or illegible place in what the fact stands on",
  unsure: `a name read with less than ${SURE_PERCENT} % certainty`,
  conflict: "it is against what the tree says",
  parents: "it gives parents to somebody the tree had before",
};
export const owedWhySaid = (why: readonly OwedWhy[]): string => why.map((w) => WHY[w]).join("; ");

/** One line of an image owed a second reading, for the agent. */
export const owedLine = (o: Owed): string => `${o.source}: ${o.command} — ${owedWhySaid(o.why)}`;

const HELD: Record<SecondHeld["why"], string> = {
  limit: "its limit is used up",
  auth: "it is signed out",
  missing: "it is not on this computer",
  cli: "only its desktop app is here",
  sandbox: "no reader starts in this sandbox",
  model: "its service refused the model",
};
/** Why the second reader cannot read now, for the agent. */
export const heldLine = (h: SecondHeld): string => `${HELD[h.why]}${h.resets ? ` until ${h.resets}` : ""}`;

/**
 * After the commit of an agent's command: what it wrote from images kept, and what the second reader is to read of it
 * said — with the command, or that it cannot now (then nothing is asked: it is said again once it can). None: nothing
 * to say. The person's own writes, the app's sends, an archive: never.
 */
export function owedAfterWrite(tree: Tree, o: Pick<OwedAsk, "settings" | "env" | "shared">): string[] {
  const set = secondReader(o.settings, tree.root);
  const fresh = isArchive(tree) || tree.personWrites || o.env.STROM_FOR_APP === "1" ? [] : keepWritten(tree, set, o.env);
  if (!fresh.length) return [];
  const sources = new Set(fresh.map((f) => f.source));
  const state = owedReadings(tree, o);
  const mine = state.owed.filter((x) => sources.has(x.source));
  if (!mine.length) return [];
  if (state.held) return [`second reading of ${[...new Set(mine.map((x) => x.source))].join(", ")}: not now, the second reader cannot read (${heldLine(state.held)}) — nothing to do, go on`];
  return ["second reading owed — before the fact is relied on, let the second reader read the entry blind and compare:", ...mine.slice(0, 3).map((x) => `  ${owedLine(x)}`), ...(mine.length > 3 ? [`  … ${mine.length - 3} more: strom brief`] : [])];
}
