// The person's signed consent to one archive (spec 206): an archive that keeps its images for a person's hand itself
// (its terms, its robots.txt, its own reply) may have one, with the words it refuses with read beside it. It is kept in
// the person's settings (archives.json) at every host of the archive:
//
//   signed   { at, quote, source, checked?, terms, covers?, tree?, robots?, req? } — holds, as long as the terms are those signed
//   paused   { at, answer, signedAt? } — the archive refused at work: over at once, only a new signature starts again
//   lapsed   { at, signedAt, quote, source } — what the archive says is no more what was signed
//
// What it opens is what the person read when signing (`covers`, spec 211): what a person would do there in a browser for
// the task at work — search and filter, open a page or a sheet, save the image just open — through the agent's browser
// alone, one step at a time at a person's pace (core/terms.ts allows, core/webgate.ts). Never strom's own way there, a
// connector, a web fetch. One of before (no `covers`, or one strom cannot read): the images of the task's book alone.
// The level and the way of the archive stay as they are: an older strom beside this one, which knows nothing of a
// signature, keeps the archive by hand.
//
// NOTHING HERE WRITES A SIGNATURE. One place does: the person's own yes to the question in the research's window
// (core/archivesign.ts writeSigned) — no command, no setting, no path of the bridge. A record that is not whole, one of settings not verified as the person's, one at some hosts of the archive only is as none.
// What makes it stricter (a pause, a lapse) counts from every place.
//
// `terms` is a print of what the level stands on in strom's list: the main quote, where it is from, its address and
// what robots.txt said, of every host of the archive. The day it was checked is no part of it: read again and found the
// same, it goes on. A robots.txt met at work that is stricter than what was signed (an AI tool named that neither the
// list nor the signature knew, the whole site closed) lapses it too; one that says less, or a state wiped, never does.

import crypto from "node:crypto";
import { refusalQuote, within, type KnownTerms } from "./knownterms.ts";
import { readHostState, robotsAll, type RobotsState } from "./net.ts";
import type { ArchiveRecord } from "./terms.ts";

/** What the live robots.txt of the archive's hosts said when it was signed: names beyond these are new. */
export interface SignedRobots {
  ai?: string[];
  all?: boolean;
}

/** What a signature lets the agent's browser do: search and filter, open pages and sheets, save the image just open. */
export const SIGN_COVERS = ["search", "pages", "images"] as const;
export type SignCovers = (typeof SIGN_COVERS)[number];

export interface Signed {
  at: string;
  /** What the person was told it covers — none: signed before spec 211, the images alone (coversOf). */
  covers?: SignCovers[];
  /** The words it was signed against, where they are from ("robots.txt", the address of the page; a letter: empty) and the day they were checked. */
  quote: string;
  source: string;
  checked?: string;
  /** The print of what the level stands on (termsPrint). */
  terms: string;
  /** The research it was signed in. */
  tree?: string;
  robots?: SignedRobots;
  /** The request it answered (core/archivesign.ts): a process that ended between the two writes left it signed. */
  req?: string;
}

export interface Paused {
  at: string;
  /** What the archive answered, short ("403 Forbidden") — never what the page says. */
  answer: string;
  signedAt?: string;
  /** What the one stopped covered. */
  covers?: SignCovers[];
}

export interface Lapsed {
  /** When strom found it out. */
  at: string;
  signedAt?: string;
  quote?: string;
  source?: string;
  covers?: SignCovers[];
}

/** The longest answer kept of a refusal. */
export const ANSWER_MAX = 80;
/** A signature of a clock a little ahead still counts; one of later is no signature. */
const CLOCK_AHEAD_MS = 5 * 60_000;

const said = (v: unknown): v is string => typeof v === "string" && !!v.trim();
const day = (v: unknown): v is string => said(v) && Number.isFinite(Date.parse(v));

/** A signature as the settings keep it, whole and possible — anything else is none. */
export function signedOf(r: ArchiveRecord | undefined, now = Date.now()): Signed | undefined {
  const v = r?.signed as Partial<Signed> | undefined;
  if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
  if (!day(v.at) || Date.parse(v.at) > now + CLOCK_AHEAD_MS || !said(v.quote) || typeof v.source !== "string") return undefined;
  if (typeof v.terms !== "string" || !/^sha256:[0-9a-f]{64}$/u.test(v.terms)) return undefined;
  return v as Signed;
}

/** What a signature covers, in one order — the images always; one that says nothing strom can read, those alone. */
export function coversOf(s: { covers?: unknown } | undefined): SignCovers[] {
  const said = s && Array.isArray(s.covers) ? s.covers : [];
  return SIGN_COVERS.filter((c) => c === "images" || said.includes(c));
}

/** Whether a signature covers all a person would do there in a browser — not the images alone. */
export const coversWork = (s: { covers?: unknown } | undefined): boolean => !!s && coversOf(s).length === SIGN_COVERS.length;

/** A pause or a lapse: there at all is enough (what restricts counts though it is damaged). */
const marked = <T extends { at: string }>(v: unknown): T | undefined =>
  v === undefined || v === null || v === false ? undefined : typeof v === "object" && !Array.isArray(v) ? ({ at: "", ...(v as object) } as T) : ({ at: "" } as T);
export const pausedOf = (r: ArchiveRecord | undefined): Paused | undefined => marked<Paused>(r?.paused);
export const lapsedOf = (r: ArchiveRecord | undefined): Lapsed | undefined => marked<Lapsed>(r?.lapsed);

/**
 * The entries of strom's list that are one archive with a host: those of the same `archive`, else the most specific
 * entry of the host alone. None: the list does not know the host (nothing to sign there).
 */
export function archiveEntries(known: readonly KnownTerms[], host: string): KnownTerms[] {
  const own = known.filter((k) => within(host, k.host));
  if (!own.length) return [];
  const deep = Math.max(...own.map((k) => k.host.split(".").length));
  const at = own.filter((k) => k.host.split(".").length === deep);
  const keys = new Set(at.map((k) => k.archive).filter(said));
  return keys.size ? known.filter((k) => (k.archive !== undefined && keys.has(k.archive)) || at.includes(k)) : at;
}

/** Whether an archive may have a signature at all: every host of it refuses in words the list quotes, none forbidden. */
export function signable(entries: readonly KnownTerms[]): boolean {
  return entries.length > 0 && entries.every((k) => k.level !== "forbidden" && !!refusalQuote(k));
}

/** The print of what the archive's level stands on (its own sentence beside the main quote too) — never the day it was checked. */
export function termsPrint(entries: readonly KnownTerms[]): string {
  const of = entries
    .map((k) => {
      const q = refusalQuote(k);
      return { host: k.host, quote: q?.quote ?? null, from: q?.kind ?? null, url: q?.url ?? null, robots: k.robots ?? null, ...(k.quote && k.quote !== q?.quote ? { beside: k.quote } : {}) };
    })
    .map((x) => JSON.stringify(x))
    .sort();
  return `sha256:${crypto.createHash("sha256").update(JSON.stringify(of)).digest("hex")}`;
}

/** What the live robots.txt of the archive's hosts says of AI tools and of every tool, as strom last read it. */
function liveRobots(entries: readonly KnownTerms[], nets: readonly string[], just?: RobotsState): { ai: string[]; all: boolean } {
  const ai = new Set<string>();
  let all = false;
  const take = (r: RobotsState | undefined) => {
    for (const n of r?.ai ?? []) if (said(n)) ai.add(n.toLowerCase());
    if (robotsAll(r)) all = true;
  };
  take(just);
  for (const dir of nets)
    for (const h of new Set(entries.map((k) => k.host))) {
      try {
        take(readHostState(dir, h).state.robots);
      } catch {
        // a state strom cannot read says nothing new
      }
    }
  return { ai: [...ai].sort(), all };
}

/** What a signature given now would stand on: the words, their print, the robots.txt read — undefined where there is nothing to sign. */
export function signBasis(known: readonly KnownTerms[], host: string, nets: readonly string[] = []): { hosts: string[]; basis: Omit<Signed, "at" | "tree" | "req" | "covers"> } | undefined {
  const entries = archiveEntries(known, host);
  if (!signable(entries)) return undefined;
  const q = refusalQuote(entries.find((k) => within(host, k.host)) ?? entries[0]!)!;
  const live = liveRobots(entries, nets);
  return {
    hosts: [...new Set(entries.map((k) => k.host))],
    basis: {
      quote: q.quote,
      source: q.kind === "robots" ? "robots.txt" : q.kind === "terms" ? (q.url ?? "") : "",
      ...(q.checked ? { checked: q.checked } : {}),
      terms: termsPrint(entries),
      ...(live.ai.length || live.all ? { robots: { ...(live.ai.length ? { ai: live.ai } : {}), ...(live.all ? { all: true } : {}) } } : {}),
    },
  };
}

/** A robots.txt met at work that is stricter than what was signed. */
function stricterThanSigned(entries: readonly KnownTerms[], s: Signed, nets: readonly string[], just?: RobotsState): boolean {
  const live = liveRobots(entries, nets, just);
  if (!live.ai.length && !live.all) return false;
  const words = entries.flatMap((k) => [refusalQuote(k)?.quote ?? "", k.robots ?? "", ...(k.refuses?.ai ?? [])]).join("\n").toLowerCase();
  const known = new Set((Array.isArray(s.robots?.ai) ? s.robots.ai : []).filter(said).map((n) => n.toLowerCase()));
  if (live.ai.some((n) => !known.has(n) && !words.includes(n))) return true;
  return live.all && s.robots?.all !== true && !entries.some((k) => k.refuses?.all || k.disallow?.includes("/")) && !/disallow:\s*\/\*?\s*(?:$|[^\p{L}\p{N}/_.*-])/mu.test(words);
}

export interface SignState {
  /** The hosts of the archive: what is written goes to each. */
  hosts: string[];
  signed?: Signed;
  paused?: Paused;
  lapsed?: Lapsed;
  /** Signed terms that are no more what the archive says: to be written as lapsed. */
  over?: Signed;
}

/**
 * How an archive's signature stands: the strictest of its hosts, one answer whichever of them is asked. Undefined: no
 * record of one anywhere (then nothing is said of it, anywhere).
 */
export function signState(o: {
  known: () => readonly KnownTerms[];
  host: string;
  archives: Record<string, ArchiveRecord>;
  /** The person's own folder beside settings not theirs: what restricts there counts. */
  beside?: Record<string, ArchiveRecord>;
  verified: boolean;
  nets: readonly string[];
  /** A robots.txt of the archive read just now. */
  robots?: RobotsState;
  now?: number;
}): SignState | undefined {
  const has = (all: Record<string, ArchiveRecord> | undefined) => Object.values(all ?? {}).some((r) => r && typeof r === "object" && (r.signed || r.paused || r.lapsed));
  if (!has(o.archives) && !has(o.beside)) return undefined;
  const entries = archiveEntries(o.known(), o.host);
  const hosts = [...new Set(entries.length ? entries.map((k) => k.host) : [o.host])];
  const all = [...new Set([...hosts, o.host])];
  const recs = all.flatMap((h) => [o.archives[h], o.beside?.[h]]).filter((r): r is ArchiveRecord => !!r);
  if (!recs.some((r) => r.signed || r.paused || r.lapsed)) return undefined;
  const paused = recs.map(pausedOf).find(Boolean);
  if (paused) return { hosts, paused };
  const lapsed = recs.map(lapsedOf).find(Boolean);
  if (lapsed) return { hosts, lapsed };
  if (!o.verified || !entries.length) return { hosts };
  const each = hosts.map((h) => signedOf(o.archives[h], o.now));
  const first = each[0];
  if (!first || each.some((s) => !s)) return { hosts };
  const print = termsPrint(entries);
  if (each.some((s) => s!.terms !== print) || stricterThanSigned(entries, first, o.nets, o.robots)) return { hosts, lapsed: { at: "", signedAt: first.at, quote: first.quote, source: first.source, covers: coversOf(first) }, over: first };
  if (!signable(entries)) return { hosts };
  // a word said after it that keeps the archive by hand (stricter is anybody's): it stands, it opens nothing
  const later = (at: string | undefined) => !at || !Number.isFinite(Date.parse(at)) || Date.parse(at) > Date.parse(first.at);
  if (recs.some((r) => (r.way === "manual" && later(r.at)) || ((r.floor === "manual" || r.floor === "forbidden") && r.floorBy !== "strom" && later(r.floorAt)))) return { hosts };
  // the hosts of one archive are signed together: were they not alike, what all of them cover
  const covers = SIGN_COVERS.filter((c) => each.every((s) => coversOf(s).includes(c)));
  return { hosts, signed: covers.length === coversOf(first).length ? first : { ...first, covers } };
}

/** An answer as it is kept: one line, short, no control characters. */
export function shortAnswer(v: string): string {
  const one = v.normalize("NFC").replace(/[\p{C}\s]+/gu, " ").trim();
  return [...one].slice(0, ANSWER_MAX).join("") || "refused";
}
