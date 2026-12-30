// One document read at once (strom document read): a photo, a scan or a PDF the person hands over — a register entry,
// a letter, a deed, a gravestone, the back of a photo. A reader with a clean context writes what stands on it word for
// word, its translation into the language asked, what its old words, abbreviations and occupations mean, and the people,
// events and relations it names; a second reader, when asked, reads it blind (the transcript, the people and events
// alone) and the two are compared. Nothing is filled in: strom checks that each name a reader gives stands in its
// transcript and comes of its words, marks what the transcript marks uncertain, drops what it marks illegible (K1.2). strom, never a reader,
// says which people of the research's tree a person may be, and which of its places a place is.
//
// A reading is no record of the research: its id is D…, its state lives in .strom/reads/<id>.json (this computer), its
// reports in notes/readings/<id>-<n>.md and its result in notes/readings/<id>.json (in git: it goes with the research).
// Nothing of it enters the tree by itself — what the person confirms comes back as an edit of theirs (strom sync).

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { foldText } from "./text.ts";
import { gptReader } from "../agents/images.ts";
import { MONTHS, dateYears, normalizeDate } from "./gdate.ts";
import { langName } from "./lang.ts";
import { birthEvent, sameFamilyName, surnameForms } from "./people.ts";
import { sameFamily } from "./surnames.ts";
import { variantKind, type VariantKind } from "./variantkind.ts";
import type { Person, Place, Source } from "./model.ts";
import type { Tree } from "./tree.ts";
import { writeInto } from "./inside.ts";

/** D + the time it began (UTC, to the second) + 4 hex: D20261019153012-a1b2. */
export const READ_ID = /^D\d{14}-[0-9a-f]{4}$/;

export function newReadId(now = new Date()): string {
  const t = now.toISOString().replace(/[-:T]/g, "").slice(0, 14);
  return `D${t}-${crypto.randomBytes(2).toString("hex")}`;
}

export const DOC_KINDS = [
  "register.baptism",
  "register.birth",
  "register.marriage",
  "register.death",
  "register.burial",
  "register.other",
  "letter",
  "deed",
  "gravestone",
  "photo.back",
  "certificate",
  "list",
  "other",
] as const;
export const SCRIPTS = ["kurrent", "fraktur", "latin", "cyrillic", "print", "other"] as const;
/** Why a document cannot be read (whole or in part): no text on it, or a photo of text that cannot be read. */
export const WHY = ["not-text", "blur", "glare", "angle", "cut", "dark", "small", "other"] as const;
export const ROLES = ["child", "father", "mother", "godparent", "witness", "midwife", "priest", "groom", "bride", "deceased", "informant", "writer", "addressee", "mentioned", "other"] as const;
export const TERM_KINDS = ["term", "abbr", "occupation", "place", "symbol"] as const;
export const READ_STATES = ["queued", "reading", "checking", "done", "unreadable", "failed", "cancelled"] as const;
export type ReadStateName = (typeof READ_STATES)[number];
/** A reading over: its result stays as it is. */
export const FINAL_STATES: readonly ReadStateName[] = ["done", "unreadable", "failed", "cancelled"];

/** Pages of one reading at most (a longer PDF: the pages asked). */
export const DOC_PAGES = 10;
/** A page whose shorter side is below this is too small to read: said at once, no reader started. */
export const SMALL_PX = 800;
/** Views one reader opens at most (a dense page is its whole view and its two halves: three). */
export const DOC_VIEWS = 9;

/** The line each block of a report is added at (taken out when its reader ends). */
export const DOC_NEXT = "<!-- next block -->";

export type Region = [number, number, number, number];

// ── the reader's task ───────────────────────────────────────────────────────────────────────────────────────────────

export interface DocPageView {
  /** The page of the document (1 = the first), across all its files. */
  n: number;
  /** The view of the whole page (or of the part asked: --region). */
  view: string;
  /** A dense page: its halves too, each sharper. */
  parts?: { label: string; view: string }[];
  /** Only a part of the page is read (fractions of the page). */
  region?: Region;
  /** What of the page the view shows where it is not all of the region: a sharper part cut the place to it (fractions of the page). */
  shows?: Region;
}

/**
 * What the research knows of a source read again from its original, told its readers (spec 059 K6.2): its kind,
 * language, date and where it stands — never its transcript, never a name of it.
 */
export interface SourceAbout {
  kind?: string;
  language?: string;
  date?: string;
  locator?: string;
  /**
   * Its views are cut out around its entry (its excerpts): the entry in the middle, its neighbours at the margins — told
   * a GPT reader alone (see spelling).
   */
  cut?: boolean;
  /**
   * The reader told to keep the original spelling letter by letter: a GPT reader alone. Claude read the source's entry
   * worse with this line and the one of the entry in the middle (a long s, the marks of abbreviations where the
   * transcript has neither; 2026-11-07, Opus on one excerpt four times each: as before 28.75 words, all the block 26.5,
   * what is known of the record alone 28) — the format's "its own spelling, abbreviations as written" says enough, and
   * the source's entry is the one most within the excerpt where no reader marks it.
   */
  spelling?: boolean;
}

/** What a reader of this agent and model is told of a source read again: all of it a GPT reader, else no middle nor spelling. */
export function aboutFor(a: SourceAbout, agent: string | undefined, model: string | undefined): SourceAbout {
  if (gptReader(agent, model)) return { ...a, spelling: true };
  const { cut: _cut, spelling: _spelling, ...rest } = a;
  return rest;
}

/** A source read again: what is known of it; a GPT reader also the entry in the middle, its spelling kept (a block of docPrompt). */
function aboutSource(a: SourceAbout): string {
  const facts = [a.kind ? `kind: ${a.kind}` : "", a.language ? `language: ${a.language}` : "", a.date ? `date: ${a.date}` : "", a.locator ? `where it stands: ${a.locator.replace(/\s*\n\s*/gu, " ")}` : ""].filter(Boolean);
  return `
THIS RECORD
It is one record the research has a transcript of, read again from its original. What the research knows of it
(no transcript, no names — a description only, never a hint to what is written):
${facts.length ? facts.map((f) => `- ${f}`).join("\n") : "- nothing more"}
${
    a.cut
      ? `The view is cut out around this one entry: the entry to transcribe is the one in the middle of the view. Lines cut
at the top or bottom edge and words at its margins belong to the neighbouring entries — leave them out. When you
write a neighbouring entry all the same, add the line "this: yes" to the block of the entry in the middle.
`
      : ""
  }${a.spelling ? "Keep the original spelling letter by letter (ż, qv, ʒ, a long s, a doubled letter as written): never modernise it.\n" : ""}`;
}

export function docPrompt(o: { pages: DocPageView[]; report: string; lang: string; note?: string | undefined; blind?: boolean; source?: SourceAbout | undefined }): string {
  const into = langName(o.lang);
  const blind = !!o.blind;
  return `You are a READER of one document for a family history research: a record from a register, a letter, a deed,
a gravestone, the back of a photo — anything written. You are not the researcher: you decide nothing and you write
nowhere except your report file. Do not run any commands.
${blind ? "\nThis is a BLIND reading: another reader reads the same document; write what YOU read, exactly.\n" : ""}${o.source ? aboutSource(o.source) : ""}${o.note ? `\nWhat the person said the document is (a description only — never a hint to what is written on it):\n${o.note.replace(/\s*\n\s*/g, " ")}\n` : ""}
THE PAGES (open each file with your image reader, in this order)
${o.pages
  .map((p) => {
    const head = `- page ${p.n}${p.region ? ` (only a part of it: read what this view shows)` : ""}`;
    return p.parts?.length
      ? `${head}: ${p.view}\n    the whole page, to find the entries; read them on its sharper parts:\n${p.parts.map((x) => `    ${x.label}: ${x.view}`).join("\n")}`
      : `${head}: ${p.view}`;
  })
  .join("\n")}

FIRST LOOK
Open the first page. When there is no handwritten or printed text on it at all (a photo of a person, of a house,
a landscape), write only the document block with "legible: no" and "why: not-text", then the done line, and stop.
When there is text but this photo of it cannot be read, say why: blur, glare, angle, cut (the text runs off the
picture), dark, small, other — "legible: no" when nothing can be read (then no entries: nothing of a page that
cannot be read is kept), "partly" when some of it can.

THE REPORT
Write your report to ${o.report} AS YOU GO — after every block, not at the end. Its first lines are strom's, the
last of them this line:
${DOC_NEXT}
Add each block with one edit of the file: replace that line with your block followed by the same line, so that it
stays the last one. Never write the whole file again. The keys of the blocks ("Document", "Entry", "kind",
"transcript", …) stay in English — strom reads them.

First the document block:

## Document
kind: ${DOC_KINDS.join(" | ")}
language: the language(s) of the document, BCP 47 codes, comma separated (e.g. la, de)
script: ${SCRIPTS.join(" | ")}
date: when the document was written, when it says so or it is plain (as text; leave the line out otherwise)
legible: yes | partly | no
why: only when partly or no — ${WHY.join(" | ")}

Then one block for every entry. A page of a register holds several entries: each is a block of its own, in the order
they stand. A letter, a deed, a gravestone, the back of a photo is one entry.

## Entry e1 · page 1
region: x,y,w,h — where the entry stands on its page: fractions (0–1) of the page's whole view, from its top left
transcript: the entry word for word as written — its own language and spelling, abbreviations as written, "|" where
  a line ends; "[?]" right after a word you are not sure of, "[...]" for what you cannot read. Never complete a word,
  a name or a date from what you expect: "[...]" beats a guess.
${o.source?.cut ? "this: yes — only on the entry in the middle of the view, when you write a neighbouring entry too\n" : ""}${
  blind
    ? ""
    : `translation: the transcript in ${into}, as close as it goes; keep "[?]" and "[...]" where they are
term: <a word or abbreviation as written> = <what it means, in ${into}> (term | abbr | occupation | place | symbol)
  — one line each, for the old words, formulas, abbreviations, occupations, and on a gravestone its symbols
`
}person: <ref> | <role> | ${blind ? "" : `<the role in ${into}> | `}written=<the name exactly as it stands in the transcript> | given=<the given
  name in today's form> | surname=<the surname in today's form> | sex=M|F|U | age=<as written> | occupation=<…> |
  residence=<…> | region=x,y,w,h — one line each person named; ref p1, p2, … in this entry; role: ${ROLES.join(", ")};
  given and surname only turn the written name into today's form ("Joannes" → "Jan"): never a name the transcript
  does not have — no surname the entry does not write by the person (a child's is not taken from its father's);
  on a form (a certificate) whose fields hold a name apart, written= the words of its fields as written there;
  a name in letter-spaced type ("N o v á k") is one word: surname=Novák; a woman written with her birth name
  ("Marie Nováková roz. Dvořáková", geb., née, z domu): surname= the birth name;
  a name you could not read stays out; leave out what the entry does not say; region: where the person's name
  stands — its line, or its field on a form — as the entry's region, of the page's whole view (tight, not the entry)
event: <BIRT | BAPM | MARR | DEAT | BURI | RESI | EVEN> | date=<as on the record, in numbers: 3.4.1846, or a year> |
  place=<the place as written> | persons=<ref>:<principal|father|mother|godparent|witness|groom|bride|deceased|other>,… |
  region=x,y,w,h — where its date (and place) stand, as a person's region
relation: parent <ref of the parent> <ref of the child>  — or —  spouse <ref> <ref>
${
  blind
    ? ""
    : `
After the last entry:

## Context
context: in ${into}, a few sentences that explain the document for its kind: of a register entry its form and what its
  columns and formulas say; of a gravestone its inscription and symbols; of a letter who writes to whom, when, and
  what of the family it tells. Only what the document and general knowledge of such documents say — no guesses of
  the family.
`
}
When all pages are done, finish with one line: "done: <n> entries".`;
}

// ── the report, as strom reads it ──────────────────────────────────────────────────────────────────────────────────

export interface DocBlock {
  kind?: string;
  language?: string[];
  script?: string;
  date?: string;
  legible?: "yes" | "partly" | "no";
  why?: string;
}

export interface RawPerson {
  ref: string;
  role: string;
  roleText?: string;
  /** Where its name stands on the page (of the view read, as the entry's region). */
  region?: Region;
  fields: Record<string, string>;
}

export interface RawEvent {
  type: string;
  /** Where its date and place stand on the page (of the view read, as the entry's region). */
  region?: Region;
  fields: Record<string, string>;
}

export interface RawEntry {
  /** As the reader named it (e1); strom numbers the entries of a reading again. */
  id: string;
  page: number;
  region?: Region;
  transcript: string;
  translation?: string;
  terms: { term: string; meaning: string; kind: string }[];
  persons: RawPerson[];
  events: RawEvent[];
  relations: string[][];
  /** The reader marked it the entry in the middle of the view (a source read again: the source's own entry). */
  this?: boolean;
}

export interface DocReport {
  doc: DocBlock;
  entries: RawEntry[];
  context?: string;
  /** The reader wrote its done line. */
  done: boolean;
}

const KEY = /^\s*(?:[-*]\s+)?\**(\p{L}+)\**\s*:\**\s*(.*)$/u;
const MULTI = new Set(["transcript", "translation", "context"]);
const ENTRY_KEYS = new Set(["region", "transcript", "translation", "term", "person", "event", "relation", "this"]);
const DOC_KEYS = new Set(["kind", "language", "script", "date", "legible", "why", "context"]);

/** A report without the line its reader added each block at. */
export function withoutDocNext(text: string): string {
  return text
    .split("\n")
    .filter((l) => l.trim() !== DOC_NEXT)
    .join("\n");
}

export function parseRegion(v: string | undefined): Region | undefined {
  if (!v) return undefined;
  const n = v
    .split(/[,;\s]+/u)
    .filter(Boolean)
    .map(Number);
  if (n.length !== 4 || n.some((x) => !Number.isFinite(x))) return undefined;
  // percentages written for fractions
  const f = n.some((x) => x > 1) && n.every((x) => x <= 100) ? n.map((x) => x / 100) : n;
  let [x, y, w, h] = f.map((z) => Math.min(1, Math.max(0, z))) as Region;
  w = Math.min(w, 1 - x);
  h = Math.min(h, 1 - y);
  return w > 0 && h > 0 ? [round(x), round(y), round(w), round(h)] : undefined;
}

const round = (x: number) => Math.round(x * 1000) / 1000;

function pairs(parts: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of parts) {
    const m = /^([\p{L}]+)\s*=\s*(.*)$/u.exec(p.trim());
    if (m && m[2]!.trim()) out[m[1]!.toLowerCase()] = m[2]!.trim();
  }
  return out;
}

/** The blocks of a document reader's report: the document, each entry, the context. */
export function parseDocReport(text: string): DocReport {
  const out: DocReport = { doc: {}, entries: [], done: /^\s*done:/imu.test(text) };
  const contexts: string[] = [];
  for (const b of withoutDocNext(text).split(/^##\s+/mu).slice(1)) {
    const [head = "", ...body] = b.split("\n");
    const isEntry = /^entry\b/iu.test(head.trim());
    const isDoc = /^document\b/iu.test(head.trim());
    const isContext = /^context\b/iu.test(head.trim());
    if (!isEntry && !isDoc && !isContext) continue;
    const fields = new Map<string, string[]>();
    let at: string | undefined;
    for (const line of body) {
      if (/^\s*done:/iu.test(line)) {
        at = undefined;
        continue;
      }
      const m = KEY.exec(line);
      const key = m?.[1]?.toLowerCase();
      const known = key && (isEntry ? ENTRY_KEYS : DOC_KEYS).has(key);
      if (m && key && known) {
        at = key;
        const list = fields.get(key) ?? [];
        // a repeated key of one value (transcript) goes on; of many (person) is one more
        if (MULTI.has(key) && list.length) list[list.length - 1] += `\n${m[2]!.trim()}`;
        else list.push(m[2]!.trim());
        fields.set(key, list);
      } else if (at && MULTI.has(at) && line.trim()) {
        const list = fields.get(at)!;
        list[list.length - 1] = list[list.length - 1] ? `${list[list.length - 1]}\n${line.trim()}` : line.trim();
      } else if (!line.trim()) at = MULTI.has(at ?? "") ? at : undefined;
    }
    const one = (k: string) => fields.get(k)?.[0]?.trim() || undefined;
    if (isDoc) {
      const kind = one("kind")?.toLowerCase();
      if (kind) out.doc.kind = (DOC_KINDS as readonly string[]).includes(kind) ? kind : kindOf(kind);
      const lang = one("language");
      if (lang)
        out.doc.language = lang
          .split(/[,;/\s]+/u)
          .map((x) => x.trim().toLowerCase())
          .filter((x) => /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/u.test(x));
      const script = one("script")?.toLowerCase();
      if (script) out.doc.script = (SCRIPTS as readonly string[]).includes(script) ? script : "other";
      const date = one("date");
      if (date) out.doc.date = date;
      const legible = one("legible")?.toLowerCase();
      if (legible === "yes" || legible === "partly" || legible === "no") out.doc.legible = legible;
      const why = one("why")?.toLowerCase().replace(/\s+/g, "-");
      if (why) out.doc.why = (WHY as readonly string[]).includes(why) ? why : "other";
      const c = one("context");
      if (c) contexts.push(c);
      continue;
    }
    if (isContext) {
      const c = one("context") ?? body.join("\n").trim();
      if (c) contexts.push(c);
      continue;
    }
    const id = /\b(e\d+)\b/iu.exec(head)?.[1]?.toLowerCase() ?? `e${out.entries.length + 1}`;
    const page = Number(/page\s+(\d+)/iu.exec(head)?.[1] ?? 1);
    const transcript = one("transcript") ?? "";
    const entry: RawEntry = { id, page, transcript, terms: [], persons: [], events: [], relations: [] };
    const region = parseRegion(one("region"));
    if (region) entry.region = region;
    if (/^(?:yes|y|true|1)(?![\p{L}\p{N}])/iu.test(one("this") ?? "")) entry.this = true;
    const tr = one("translation");
    if (tr) entry.translation = tr;
    for (const t of fields.get("term") ?? []) {
      const m = /^(.+?)\s*[=–—]\s*(.+?)\s*(?:\((\p{L}+)\))?\s*$/u.exec(t);
      if (m) entry.terms.push({ term: m[1]!.trim(), meaning: m[2]!.trim(), kind: (TERM_KINDS as readonly string[]).includes(m[3]?.toLowerCase() ?? "") ? m[3]!.toLowerCase() : "term" });
    }
    for (const p of fields.get("person") ?? []) {
      const parts = p.split(/\s*\|\s*/u);
      const ref = /^p\d+$/iu.test(parts[0]!.trim()) ? parts.shift()!.trim().toLowerCase() : `p${entry.persons.length + 1}`;
      const role = parts[0] && !parts[0].includes("=") ? parts.shift()!.trim().toLowerCase() : "other";
      const roleText = parts[0] && !parts[0].includes("=") ? parts.shift()!.trim() : undefined;
      const fields = pairs(parts);
      const region = parseRegion(fields.region);
      delete fields.region;
      entry.persons.push({ ref, role, ...(roleText ? { roleText } : {}), ...(region ? { region } : {}), fields });
    }
    for (const e of fields.get("event") ?? []) {
      const parts = e.split(/\s*\|\s*/u);
      const type = parts[0] && !parts[0].includes("=") ? parts.shift()!.trim() : "EVEN";
      const fields = pairs(parts);
      const region = parseRegion(fields.region);
      delete fields.region;
      entry.events.push({ type, ...(region ? { region } : {}), fields });
    }
    for (const r of fields.get("relation") ?? []) {
      const w = r.split(/[\s,]+/u).filter(Boolean);
      if (w.length >= 3) entry.relations.push(w.slice(0, 3).map((x) => x.toLowerCase()));
    }
    out.entries.push(entry);
  }
  if (contexts.length) out.context = contexts.join("\n\n");
  return out;
}

/** A kind a reader wrote in its own words: the nearest of the list. */
function kindOf(said: string): string {
  const f = foldText(said);
  // a certificate first: a birth certificate is no register of births ("rodný list", "Geburtsurkunde", "odpis aktu")
  if (/certif|urkunde|zaswiadcz|odpis|extrait|auszug|vypis|(?:rodn|oddac|umrtn)\p{L}*\s+list/u.test(f)) return "certificate";
  if (/bapt|krest|tauf|chrzest|christen/u.test(f)) return "register.baptism";
  if (/birth|narozen|geburt|urodzen/u.test(f)) return "register.birth";
  if (/marri|odd|trau|heirat|slub/u.test(f)) return "register.marriage";
  if (/burial|pohreb|begrab|pogrzeb/u.test(f)) return "register.burial";
  if (/death|umrt|tod|sterb|zgon/u.test(f)) return "register.death";
  if (/regist|matri/u.test(f)) return "register.other";
  if (/letter|dopis|brief|list\b/u.test(f)) return "letter";
  if (/grave|nahrob|grab/u.test(f)) return "gravestone";
  if (/photo|fotk|foto/u.test(f)) return "photo.back";
  return "other";
}

// ── nothing filled in (K1.2) ──────────────────────────────────────────────────────────────────────────────────────

/** A word of a transcript: as written, its key (folded, without marks and punctuation), and its marks. */
export interface Word {
  text: string;
  key: string;
  unsure: boolean;
  illegible: boolean;
  /** Written with no space after the word before ("roz.Nováková": "Nováková"). */
  glued?: boolean;
}

/** One letter alone, as a typewriter spaces out a name (V í š e k); the last of them may have a stop or a "[?]". */
const SPACED = /^\p{L}\p{M}*$/u;
const SPACED_LAST = /^\p{L}\p{M}*(?:\[\?\]|[^\p{L}\p{M}\p{N}\[\]])*$/u;

const keyOf = (t: string) => foldText(t.replace(/\[\?\]/gu, "")).replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

/** The keys of the words of names (a reader's given name and surname, the other reader's text) that join spaced letters. */
export function nameKeys(...names: (string | undefined)[]): string[] {
  return names.flatMap((n) => (n ? words(n).map((w) => w.key) : [])).filter((k) => k.length >= 2 && k !== "[...]");
}

/**
 * The words of a text as they are compared: a word after a stop with no space ("roz.Nováková", "n.Labem") a word of
 * its own, glued to the one before; letters standing alone (a name in letter-spaced type, "N o v á k") one word, as
 * written — a run of them that spells one of `names` (the reader's given name or surname), the rest of a run that has
 * one, and else three or more beginning with a capital; a gap of two spaces or more (a typewriter's between the words of
 * a spaced name) or a line ends a run. Letters of running text ("šel a v k domu") stay words of their own.
 */
export function words(s: string, names: readonly string[] = []): Word[] {
  const src = s
    .replace(/\s*\[\?\]/gu, "[?]")
    .replace(/\[\s*(?:\.{2,}|…)\s*\]/gu, " [...] ")
    .replace(/\|/gu, "  ");
  const parts: { t: string; glued: boolean; wide: boolean }[] = [];
  for (const m of src.matchAll(/(\s*)(\S+)/gu)) {
    const wide = m[1]!.length > 1 || /[\n\r]/u.test(m[1]!);
    if (m[2] === "[...]") parts.push({ t: m[2], glued: false, wide });
    else m[2]!.split(/(?<=\p{L}\p{M}*\.)(?=\p{L})/u).forEach((t, i) => parts.push({ t, glued: i > 0, wide: i === 0 && wide }));
  }
  const known = new Set(names);
  const out: Word[] = [];
  const letters = (a: number, b: number) => {
    const text = parts.slice(a, b).map((x) => x.t).join(" ");
    out.push({ text, key: keyOf(text), unsure: text.includes("[?]"), illegible: false });
  };
  for (let i = 0; i < parts.length; i++) {
    // a run of letters alone: no gap of two spaces within, the last may have a stop, the word after not glued to it
    let j = i;
    while (j < parts.length && !parts[j]!.glued && (j === i || !parts[j]!.wide) && SPACED.test(parts[j]!.t)) j++;
    if (j < parts.length && j > i && !parts[j]!.glued && !parts[j]!.wide && SPACED_LAST.test(parts[j]!.t) && !SPACED.test(parts[j]!.t)) j++;
    if (j - i >= 2 && (j === parts.length || !parts[j]!.glued)) {
      // the names it spells, the longest first, and what stands between them
      const named: [number, number][] = [];
      for (let a = i; a < j - 1; ) {
        let b = j;
        while (b - a >= 2 && !known.has(keyOf(parts.slice(a, b).map((x) => x.t).join("")))) b--;
        if (b - a >= 2) {
          named.push([a, b]);
          a = b;
        } else a++;
      }
      if (named.length) {
        let a = i;
        for (const [x, y] of [...named, [j, j] as [number, number]]) {
          if (x - a >= 2) letters(a, x);
          else for (let k = a; k < x; k++) letters(k, k + 1);
          if (y > x) letters(x, y);
          a = y;
        }
        i = j - 1;
        continue;
      }
      if (j - i >= 3 && /^\p{Lu}/u.test(parts[i]!.t)) {
        letters(i, j);
        i = j - 1;
        continue;
      }
    }
    const { t, glued } = parts[i]!;
    if (t === "[...]") {
      out.push({ text: t, key: "[...]", unsure: false, illegible: true });
      continue;
    }
    const key = keyOf(t);
    if (key) out.push({ text: t, key, unsure: t.includes("[?]"), illegible: false, ...(glued ? { glued } : {}) });
  }
  return out;
}

/** Words that stand in a row as they were written: one space between, none before a word glued to the one before. */
function asWritten(span: Word[]): string {
  return span.map((x, i) => (i && !x.glued ? ` ${x.text}` : x.text)).join("");
}

/**
 * The words of a birth name's mark, folded: in full — rozená, geborene, née, nata, urodzona, урождённая, z domu — or
 * shortened with its stop — roz., geb., urodz., ur., урожд. —: the name after one is the person's birth surname.
 */
const BIRTH_WORDS = new Set(["rozena", "rozeny", "geborene", "geborener", "nee", "nata", "urodzona", "урожденная", "урожденный", "szuletett"]);
const BIRTH_SHORT = new Set(["roz", "geb", "urodz", "ur", "урожд", "szul"]);

/** A birth name's mark at `i`; a short one only with its stop, "ur." only before the reader's surname (Ur is a name too). */
function birthMarkAt(span: Word[], i: number, surnameAt: number): boolean {
  const x = span[i]!;
  if (x.key === "domu") return span[i - 1]?.key === "z";
  if (BIRTH_WORDS.has(x.key)) return true;
  if (!BIRTH_SHORT.has(x.key) || !/\.$/u.test(x.text.replace(/\[\?\]/gu, ""))) return false;
  return x.key !== "ur" || i + 1 === surnameAt;
}

/** Where the words of `part` stand in `whole`, in a row (its first place), else -1. */
function find(whole: Word[], part: Word[]): number {
  if (!part.length) return -1;
  outer: for (let i = 0; i + part.length <= whole.length; i++) {
    for (let j = 0; j < part.length; j++) if (whole[i + j]!.key !== part[j]!.key) continue outer;
    return i;
  }
  return -1;
}

/**
 * Where the words of `part` stand in `whole` apart — a form's fields, the surname in one and the given names in
 * another —: each at a place of its own, after the word before where it can be; undefined when one is not there
 * (a word not read, "[...]", is never found apart).
 */
function findApart(whole: Word[], part: Word[]): Word[] | undefined {
  if (!part.length || part.some((w) => w.illegible)) return undefined;
  const used = new Set<number>();
  const out: Word[] = [];
  let from = 0;
  for (const w of part) {
    let i = whole.findIndex((x, k) => k >= from && !used.has(k) && x.key === w.key);
    if (i < 0) i = whole.findIndex((x, k) => !used.has(k) && x.key === w.key);
    if (i < 0) return undefined;
    used.add(i);
    out.push(whole[i]!);
    from = i + 1;
  }
  return out;
}

export type Uncertain = "given" | "surname" | "date" | "place" | "age" | "occupation" | "residence";

export interface DocPerson {
  ref: string;
  role: (typeof ROLES)[number];
  roleText?: string;
  written: string;
  given?: string;
  surname?: string;
  /** The given name in today's form as the reader turned it, where its letters are none of the written words: a lead. */
  today?: string;
  sex?: "M" | "F" | "U";
  age?: string;
  occupation?: string;
  residence?: string;
  uncertain?: Uncertain[];
  match?: { person: string; why: string[]; score: number }[];
  /** Where its name stands on the page upright (fractions of it, from its top left): the app's picture of the person. */
  region?: Region;
  /** For the Strom app alone (resultForApp): the role the blind reader gave this person, where it is another. */
  blindRole?: (typeof ROLES)[number];
}

export interface DocEvent {
  type: string;
  label?: string;
  date?: { text: string; gedcom?: string };
  place?: { text: string; known?: string };
  persons: { ref: string; role: string }[];
  uncertain?: Uncertain[];
  /** Where its date and place stand on the page upright. */
  region?: Region;
}

export interface DocEntry {
  id: string;
  page: number;
  region?: Region;
  transcript: string;
  translation?: string;
  glossary?: { term: string; meaning: string; kind: string }[];
  persons: DocPerson[];
  events: DocEvent[];
  relations: ({ type: "parent"; parent: string; child: string } | { type: "spouse"; a: string; b: string })[];
  /** Two readers: where the blind one read otherwise (kind: for the Strom app alone, resultForApp — never kept). */
  variants?: { field: string; at: string; other: string; kind?: VariantKind }[];
  agree?: "same" | "differ";
}

/** What strom left out of a reader's entry or marked, and why — said with the result, never hidden. */
export interface Check {
  entry: string;
  ref?: string;
  what: string;
  why: "not-in-transcript" | "illegible" | "no-name" | "no-person" | "not-of-its-letters";
}

/** A name's word in letters alone (folded): Latin and old spellings as today's (ph f, th t, w v, y i, j i, ae e). */
function spelled(key: string): string {
  return key
    .replace(/ph/gu, "f")
    .replace(/th/gu, "t")
    .replace(/c(?=[aou]|k|$)/gu, "k")
    .replace(/w/gu, "v")
    .replace(/[yj]/gu, "i")
    .replace(/[ao]e/gu, "e")
    .replace(/(\p{L})\1+/gu, "$1");
}

/** A word without a Latin case's ending (Josephi, Joannes, Mariae, Wenceslaus): a stem of three letters or more. */
function latinStem(s: string): string {
  const m = /^(.{3,}?)(?:ius|ii|us|um|is|es|em|ae|e|i|o|a)$/u.exec(s);
  return m ? m[1]! : s;
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length]!;
}

/**
 * A word of today's form that is the written word in its letters (both folded keys): the same, or the same spelled
 * as today's and without a Latin case's ending, or one with an ending of at most two letters more, or — a given name
 * (`near`) — one letter apart (two in a long word): "Josephi" Josef, "Joannes" Jan, "Mariae" Marie, "Jacobus" Jakub.
 * "Karel" is not "Josephi", nor "Václav" "Wenceslaus": a name of other letters is no reading of the written one.
 */
export function sameNameWord(today: string, written: string, near = true): boolean {
  if (!today || !written) return false;
  if (today === written) return true;
  const [a, b] = [spelled(today), spelled(written)];
  if (a === b) return true;
  const [x, y] = [latinStem(a), latinStem(b)];
  if (x === y) return true;
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  if (short.length >= 3 && long.startsWith(short) && long.length - short.length <= 2) return true;
  return near && short.length >= 3 && distance(x, y) <= (short.length >= 6 ? 2 : 1);
}

/** A surname that is the written word: a form of one family name (Novák, Nováková, Nowak) or the same in its letters. */
function sameSurnameWord(surname: string, key: string, family: (a: string, b: string) => boolean = sameFamilyName): boolean {
  return family(surname, key) || sameNameWord(letters(surname), key, false);
}

function letters(s: string): string {
  return foldText(s).replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
}

/** The same word in its letters, old spellings as today's — no ending taken off (Novotná is not Novotný). */
function sameWord(a: string, b: string): boolean {
  return spelled(a) === spelled(b);
}

/**
 * The man's forms of a woman's surname — one with a woman's ending a language tells apart (-ová, -owa, -ówna, -á,
 * -ska, Cyrillic -ова, -ая): Krausová → Kraus, Novotná → Novotný; none for a surname of no such ending (Kalina, Sova).
 */
function mansForms(surname: string): string[] {
  const n = surname.normalize("NFC").trim().toLowerCase();
  const self = letters(surname);
  if (!/^.{2,}(?:ov|ow)n?a$|(?:sk|ck|dzk)a$/u.test(self) && !/(?:á|(?:ов|ев|ёв|ин|ын)а|ая)$/u.test(n)) return [];
  return [...surnameForms(surname)].filter((x) => x !== self);
}

/**
 * A written word that is a woman's form of a surname (Krausová, Novákové, Novákovou, Nowakowa): its man's stem —
 * not in Cyrillic, whose -ова is a man's genitive too (сын Петрова).
 */
function womansStem(key: string): string | undefined {
  return /^(.{2,}?)(?:ova|ove|ovou|owa|owej|owny|owna|ovna|ovny)$/u.exec(key)?.[1];
}

/**
 * A surname of the other sex's form than the written word gives the person — a woman's form for a man written in a
 * man's (Krausová of "Kraus", a man), a man's for a woman written in a woman's (Novák of "Nováková", a woman): no
 * reading of the record, left out as a surname of another family. A woman written in the man's form, as Latin
 * registers write her (Dvořáková of "Dvořák"), is read so.
 */
function ofOtherSex(surname: string, key: string, sex: string | undefined): boolean {
  if (sex === "M") return !sameWord(letters(surname), key) && mansForms(surname).some((m) => sameNameWord(m, key, false));
  if (sex !== "F" || mansForms(surname).length) return false;
  const stem = womansStem(key);
  return !!stem && !sameWord(letters(surname), key) && (sameNameWord(letters(surname), stem, false) || sameFamilyName(surname, stem));
}

const EVENT_WORDS: Record<string, string> = {
  birth: "BIRT",
  born: "BIRT",
  baptism: "BAPM",
  christening: "CHR",
  marriage: "MARR",
  death: "DEAT",
  burial: "BURI",
  residence: "RESI",
};

function eventType(said: string): { type: string; label?: string } {
  const t = said.trim();
  if (/^[A-Z_]{3,5}$/u.test(t)) return { type: t };
  const known = EVENT_WORDS[foldText(t)];
  return known ? { type: known } : { type: "EVEN", label: t };
}

/** A date a reader wrote ("3.4.1846", "3 APR 1846", "1846"), in GEDCOM where it says enough; never of "[...]". */
export function gedcomDate(text: string): string | undefined {
  if (/\[\s*(?:\.{2,}|…)\s*\]/u.test(text)) return undefined;
  const s = text.replace(/\[\?\]/gu, "").trim();
  const plain = normalizeDate(s);
  if (plain) return plain;
  const dmy = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{3,4})$/u.exec(s);
  if (dmy) {
    const g = `${Number(dmy[1])} ${MONTHS[Number(dmy[2]) - 1] ?? ""} ${dmy[3]}`;
    return normalizeDate(g);
  }
  const my = /^(\d{1,2})\.\s*(\d{3,4})$/u.exec(s) ?? /^(\d{1,2})\/(\d{3,4})$/u.exec(s);
  if (my) return normalizeDate(`${MONTHS[Number(my[1]) - 1] ?? ""} ${my[2]}`);
  return undefined;
}

/**
 * A reader's entry as strom gives it on: each person's written name must stand in the transcript (folded — no
 * accents, no case — as words in a row; on a form, `form`, each word in a field of its own), else the person is left
 * out; its surname must be a form of one of those
 * words in the form of the person's sex, else it is left out (a surname of another person, of the parish's head, of
 * nowhere, a woman's form for a man written in a man's); its given name in
 * today's form must be of the letters of the others, else the name is as written and the reader's form a lead
 * (today); a given name or a surname whose words the
 * transcript marks "[?]" is uncertain, one it marks "[...]" all through is left out (the reader cannot have read it);
 * a date of "[...]" has no GEDCOM; references to people left out go too. What was left out is said (checks).
 */
/** `family`: two surnames of one family in this research (core/surnames.ts sameFamily: the user's groups of forms too). */
export function checkEntry(raw: RawEntry, id: string, blind = false, form = false, family: (a: string, b: string) => boolean = sameFamilyName): { entry: DocEntry; checks: Check[] } {
  const checks: Check[] = [];
  const text = words(raw.transcript);
  const persons: DocPerson[] = [];
  for (const p of raw.persons) {
    const written = p.fields.written?.trim();
    if (!written) {
      checks.push({ entry: id, ref: p.ref, what: [p.fields.given, p.fields.surname].filter(Boolean).join(" ") || p.role, why: "no-name" });
      continue;
    }
    // letters spaced out (a name typed letter-spaced) joined as the reader's given name and surname spell them
    const names = nameKeys(p.fields.given, p.fields.surname);
    const own = words(raw.transcript, names);
    const w = words(written, names);
    const at = find(own, w);
    // a form (a certificate) holds a name in its fields apart — the surname in one, the given names in another —:
    // its words each written there are the name; elsewhere a name stands in a row as written
    const span = at >= 0 ? own.slice(at, at + w.length) : form ? findApart(own, w) : undefined;
    if (!span) {
      checks.push({ entry: id, ref: p.ref, what: written, why: "not-in-transcript" });
      continue;
    }
    const role = ((ROLES as readonly string[]).includes(p.role) ? p.role : "other") as DocPerson["role"];
    // the transcript's comma, semicolon or colon after the name is no part of it (a stop may be: ml., st.)
    const as = (at >= 0 ? asWritten(span) : span.map((x) => x.text).join(" ")).replace(/[\s,;:]+$/u, "");
    const person: DocPerson = { ref: p.ref, role, written: as };
    if (p.roleText && !blind) person.roleText = p.roleText;
    const uncertain = new Set<Uncertain>();
    // the surname: a written word it is a form of (the last such), else the last of two or more words, "[...]" ones
    // too; a surname no written word gives — one the reader took from elsewhere — is left out
    // (a surname of the other sex's form than the word written: left out as well, the word still the surname's)
    const surname = p.fields.surname?.replace(/\[\?\]/gu, "").trim();
    const sex = p.fields.sex?.trim().toUpperCase();
    let surnameAt = -1;
    if (surname) {
      surnameAt = span.findLastIndex((x) => !x.illegible && sameSurnameWord(surname, x.key, family));
      if (surnameAt < 0 && span.length >= 2 && span.at(-1)!.illegible) {
        checks.push({ entry: id, ref: p.ref, what: `surname "${surname}"`, why: "illegible" });
        surnameAt = span.length - 1;
      } else if (surnameAt < 0 || ofOtherSex(surname, span[surnameAt]!.key, sex)) checks.push({ entry: id, ref: p.ref, what: `surname "${surname}"`, why: "not-in-transcript" });
      else {
        person.surname = surname;
        if (span[surnameAt]!.unsure || p.fields.surname!.includes("[?]")) uncertain.add("surname");
      }
    }
    // the given name: the other words; a word of today's form must be one of them in its letters (Josephi → Josef,
    // Joannes → Jan), else the name is as written and the reader's form only a lead (today)
    // (not a birth name's mark, roz. or geb., nor the birth name after it)
    const marked = new Set<number>();
    span.forEach((x, i) => {
      if (birthMarkAt(span, i, surnameAt)) [i, i + 1, ...(x.key === "domu" ? [i - 1] : [])].forEach((k) => marked.add(k));
    });
    const givenWords = span.filter((_, i) => i !== surnameAt && !marked.has(i));
    const given = p.fields.given?.replace(/\[\?\]/gu, "").trim();
    if (given) {
      const legible = givenWords.filter((x) => !x.illegible);
      if (!legible.length) checks.push({ entry: id, ref: p.ref, what: `given "${given}"`, why: givenWords.length ? "illegible" : "not-in-transcript" });
      else {
        const fits = words(given).every((g) => legible.some((x) => sameNameWord(g.key, x.key)));
        if (fits) person.given = given;
        else {
          person.given = legible.map((x) => x.text.replace(/\[\?\]|\s+/gu, "").replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "")).join(" ");
          person.today = given;
          uncertain.add("given");
          checks.push({ entry: id, ref: p.ref, what: `given "${given}" for "${person.given}"`, why: "not-of-its-letters" });
        }
        if (givenWords.some((x) => x.unsure || x.illegible) || p.fields.given!.includes("[?]")) uncertain.add("given");
      }
    }
    if (sex === "M" || sex === "F" || sex === "U") person.sex = sex;
    for (const f of ["age", "occupation", "residence"] as const) {
      const v = p.fields[f]?.trim();
      if (!v) continue;
      if (/^\[\s*(?:\.{2,}|…)\s*\]$/u.test(v)) continue;
      person[f] = v.replace(/\s*\[\?\]/gu, "").trim();
      if (v.includes("[?]") || v.includes("[...]")) uncertain.add(f);
    }
    if (uncertain.size) person.uncertain = [...uncertain];
    const region = partOf(p.region, raw.region);
    if (region) person.region = region;
    persons.push(person);
  }
  const refs = new Set(persons.map((p) => p.ref));
  const events: DocEvent[] = [];
  for (const e of raw.events) {
    const t = eventType(e.type);
    const ev: DocEvent = { type: t.type, ...(t.label ? { label: t.label } : {}), persons: [] };
    const uncertain = new Set<Uncertain>();
    const date = e.fields.date?.trim();
    if (date) {
      const gedcom = gedcomDate(date);
      ev.date = { text: date.replace(/\s*\[\?\]/gu, "").trim() || date, ...(gedcom ? { gedcom } : {}) };
      if (date.includes("[?]") || (!gedcom && /\[/u.test(date))) uncertain.add("date");
    }
    const place = e.fields.place?.trim();
    if (place && !/^\[\s*(?:\.{2,}|…)\s*\]$/u.test(place)) {
      ev.place = { text: place.replace(/\s*\[\?\]/gu, "").trim() };
      // a place the transcript does not have (the parish of the page's head) is kept, but not as read for sure
      if (place.includes("[?]") || find(text, words(place)) < 0) uncertain.add("place");
    }
    for (const x of (e.fields.persons ?? "").split(/[,;\s]+/u).filter(Boolean)) {
      const [ref = "", role = "principal"] = x.split(":");
      if (refs.has(ref.toLowerCase())) ev.persons.push({ ref: ref.toLowerCase(), role: role.toLowerCase() });
    }
    if (uncertain.size) ev.uncertain = [...uncertain];
    const region = partOf(e.region, raw.region);
    if (region) ev.region = region;
    events.push(ev);
  }
  const relations: DocEntry["relations"] = [];
  for (const [type, a = "", b = ""] of raw.relations) {
    if (!refs.has(a) || !refs.has(b) || a === b) continue;
    if (type === "parent") relations.push({ type: "parent", parent: a, child: b });
    else if (type === "spouse") relations.push({ type: "spouse", a, b });
  }
  const entry: DocEntry = { id, page: raw.page, transcript: raw.transcript, persons, events, relations };
  if (raw.region) entry.region = raw.region;
  if (!blind && raw.translation) entry.translation = raw.translation;
  if (!blind && raw.terms.length) entry.glossary = raw.terms;
  return { entry, checks };
}

/** A name's or a date's line is no more than a quarter of the page. */
const PART_AREA = 0.25;
/** How far a part may lie out of its entry's region (a reader's regions are rough). */
const PART_SLACK = 0.05;

/**
 * A person's or an event's region as a reader gave it, where it can be one: a part of the page no bigger than a
 * quarter of it, that lies (roughly) in its entry's region; else none — the app shows the entry's region then.
 */
function partOf(r: Region | undefined, entry: Region | undefined): Region | undefined {
  if (!r || r[2] * r[3] > PART_AREA) return undefined;
  if (!entry) return r;
  const [x, y, w, h] = [entry[0] - PART_SLACK, entry[1] - PART_SLACK, entry[2] + 2 * PART_SLACK, entry[3] + 2 * PART_SLACK];
  const across = Math.min(r[0] + r[2], x + w) - Math.max(r[0], x);
  const down = Math.min(r[1] + r[3], y + h) - Math.max(r[1], y);
  return across > 0 && down > 0 ? r : undefined;
}

// ── two readers ───────────────────────────────────────────────────────────────────────────────────────────────────

/** The hunks where two transcripts differ, word by word (their keys; the marks [?] are no difference). */
export function wordDiff(a: string, b: string): { at: string; other: string }[] {
  return wordHunks(a, b).map(({ at, other }) => ({ at, other }));
}

/**
 * As wordDiff, each place saying whether it lies at the start or the end of both texts (edge): nothing alike before
 * it, or after it — and at the start (start), at the end (end).
 */
export function wordHunks(a: string, b: string): { at: string; other: string; edge: boolean; start: boolean; end: boolean }[] {
  // letters one reader spaced out joined as the other wrote the word
  const x = words(a, nameKeys(b));
  const y = words(b, nameKeys(a));
  const n = x.length;
  const m = y.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i]![j] = x[i]!.key === y[j]!.key ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: { at: string; other: string; edge: boolean; start: boolean; end: boolean }[] = [];
  let i = 0;
  let j = 0;
  let hunk: { at: Word[]; other: Word[]; start: boolean } | undefined;
  const flush = () => {
    if (hunk && (hunk.at.length || hunk.other.length)) out.push({ at: hunk.at.map((w) => w.text).join(" "), other: hunk.other.map((w) => w.text).join(" "), edge: hunk.start || (i >= n && j >= m), start: hunk.start, end: i >= n && j >= m });
    hunk = undefined;
  };
  while (i < n || j < m) {
    if (i < n && j < m && x[i]!.key === y[j]!.key) {
      flush();
      i++;
      j++;
    } else if (j < m && (i >= n || lcs[i]![j + 1]! >= lcs[i + 1]![j]!)) {
      (hunk ??= { at: [], other: [], start: i === 0 && j === 0 }).other.push(y[j++]!);
    } else {
      (hunk ??= { at: [], other: [], start: i === 0 && j === 0 }).at.push(x[i++]!);
    }
  }
  flush();
  return out;
}

/** A stop, comma or colon closing a word ("22." for "22", "Lhota," for "Lhota"): no difference of two readers. */
const closing = (t: string) => foldText(t).replace(/[.,;:]+(?=\s|$)/gu, "").replace(/\s+/gu, " ").trim();

const same = (a: string | undefined, b: string | undefined) => closing(a ?? "") === closing(b ?? "");

/**
 * The people of one reader paired with the other's by the name written, the best match first: the whole name alike,
 * else the most of its words shared, a word of the surname weighing more. A person two match equally well (a father
 * and his son of one given name, two of the same name) is paired with none — missing on one side rather than another
 * one's. Index in `mine` → index in `theirs`.
 */
function pairByName(mine: DocPerson[], theirs: DocPerson[]): Map<number, number> {
  const keys = (p: DocPerson) => words(p.written, nameKeys(p.given, p.surname)).filter((x) => !x.illegible).map((x) => x.key);
  const surname = (p: DocPerson) => words(p.surname ?? "").map((x) => x.key);
  const WHOLE = 1000;
  const score = (p: DocPerson, q: DocPerson): number => {
    const a = keys(p);
    const b = keys(q);
    if (a.length && a.join(" ") === b.join(" ")) return WHOLE;
    const other = new Set(b);
    const sur = new Set([...surname(p), ...surname(q)]);
    let n = 0;
    for (const k of new Set(a)) if (other.has(k)) n += sur.has(k) ? 2 : 1;
    return n;
  };
  let open = mine.flatMap((p, i) => theirs.map((q, j) => ({ i, j, s: score(p, q) }))).filter((x) => x.s > 0);
  const out = new Map<number, number>();
  while (open.length) {
    const best = Math.max(...open.map((x) => x.s));
    const top = open.filter((x) => x.s === best);
    const done = { i: new Set<number>(), j: new Set<number>() };
    for (const x of top) {
      // equally good for either side: a tie, neither paired
      if (!top.some((y) => y !== x && (y.i === x.i || y.j === x.j))) out.set(x.i, x.j);
      done.i.add(x.i);
      done.j.add(x.j);
    }
    open = open.filter((x) => !done.i.has(x.i) && !done.j.has(x.j));
  }
  return out;
}

/**
 * The first reader's entries against the blind reader's: paired by page — where the two read as many entries of it,
 * or one of them gave no place of an entry, in their order; else each with the one its place overlaps most (a reader
 * that wrote an entry beside the one asked as well, the other not). The transcripts word by word, the people by role
 * and order (given name, surname), the events by type and order (date, place). Where they differ is a variant of the
 * entry; an entry only one of them has differs whole. of: each blind entry (its index) → the first one's it was held against.
 */
export function compareReadings(first: DocEntry[], blind: DocEntry[], o: { transcriptOnly?: boolean } = {}): { agree: "same" | "differ"; entries: DocEntry[]; of: Map<number, string> } {
  let all = true;
  const pairs = pairEntries(first, blind);
  const of = new Map<number, string>();
  for (const [i, j] of pairs) of.set(j, first[i]!.id);
  const out = first.map((e, i) => {
    const j = pairs.get(i);
    const b = j === undefined ? undefined : blind[j];
    const variants: { field: string; at: string; other: string }[] = [];
    const regions = new Map<DocPerson | DocEvent, Region>();
    if (!b) variants.push({ field: "entry", at: e.id, other: "" });
    else {
      for (const d of wordDiff(e.transcript, b.transcript)) variants.push({ field: "transcript", ...d });
    }
    // a reading service read one of the two (core/readprovider.ts: the transcript alone): only the transcripts compared
    if (b && !o.transcriptOnly) {
      const groups = (ps: DocPerson[]) => {
        const m = new Map<string, DocPerson[]>();
        for (const p of ps) m.set(p.role, [...(m.get(p.role) ?? []), p]);
        return m;
      };
      const theirs = groups(b.persons);
      const seen = new Map<string, number>();
      const fields = (p: DocPerson, q: DocPerson) => {
        for (const f of ["given", "surname"] as const) if (!same(p[f], q[f])) variants.push({ field: `${p.ref}.${f}`, at: p[f] ?? "", other: q[f] ?? "" });
        // where the name stands: the first reader's, else the blind one's of the same person
        if (!p.region && q.region) regions.set(p, q.region);
      };
      const alone: DocPerson[] = [];
      for (const p of e.persons) {
        const i = seen.get(p.role) ?? 0;
        seen.set(p.role, i + 1);
        const q = theirs.get(p.role)?.[i];
        if (q) fields(p, q);
        else alone.push(p);
      }
      // a person the blind reader gave another role (other / writer): the same one by the name written, the role a
      // variant as its other fields
      const left = [...theirs].flatMap(([role, qs]) => qs.slice(seen.get(role) ?? 0));
      const pairs = pairByName(alone, left);
      for (const [i, p] of alone.entries()) {
        const j = pairs.get(i);
        if (j === undefined) {
          variants.push({ field: `${p.ref}`, at: [p.given, p.surname].filter(Boolean).join(" ") || p.written, other: "" });
          continue;
        }
        const q = left[j]!;
        variants.push({ field: `${p.ref}.role`, at: p.role, other: q.role });
        fields(p, q);
      }
      const taken = new Set(pairs.values());
      for (const [j, q] of left.entries()) if (!taken.has(j)) variants.push({ field: "person", at: "", other: [q.given, q.surname].filter(Boolean).join(" ") || q.written });
      const evs = new Map<string, number>();
      for (const ev of e.events) {
        const i = evs.get(ev.type) ?? 0;
        evs.set(ev.type, i + 1);
        const q = b.events.filter((x) => x.type === ev.type)[i];
        if (!q) {
          variants.push({ field: ev.type, at: ev.date?.text ?? ev.type, other: "" });
          continue;
        }
        if (!ev.region && q.region) regions.set(ev, q.region);
        if ((ev.date?.gedcom ?? ev.date?.text) !== (q.date?.gedcom ?? q.date?.text) && !same(ev.date?.text, q.date?.text)) variants.push({ field: `${ev.type}.date`, at: ev.date?.text ?? "", other: q.date?.text ?? "" });
        if (!same(ev.place?.text, q.place?.text)) variants.push({ field: `${ev.type}.place`, at: ev.place?.text ?? "", other: q.place?.text ?? "" });
      }
    }
    const agree = variants.length ? "differ" : "same";
    if (variants.length) all = false;
    const placed = <T extends DocPerson | DocEvent>(x: T): T => (regions.has(x) ? { ...x, region: regions.get(x)! } : x);
    return { ...e, persons: e.persons.map(placed), events: e.events.map(placed), agree, ...(variants.length ? { variants } : {}) } as DocEntry;
  });
  // entries only the blind reader has
  if (of.size < blind.length) all = false;
  return { agree: all ? "same" : "differ", entries: out, of };
}

/** The area two regions share. */
export function overlapArea(a: Region, b: Region): number {
  const across = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const down = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  return across > 0 && down > 0 ? across * down : 0;
}

/**
 * The first reader's entries paired with the blind one's (index → index), page by page: as many of a page, or a place
 * missing, in their order; else the most overlapping pair first, entries overlapping none unpaired.
 */
function pairEntries(first: DocEntry[], blind: DocEntry[]): Map<number, number> {
  const out = new Map<number, number>();
  const pages = new Set([...first, ...blind].map((e) => e.page));
  for (const page of pages) {
    const a = first.flatMap((e, i) => (e.page === page ? [i] : []));
    const b = blind.flatMap((e, j) => (e.page === page ? [j] : []));
    if (a.length === b.length || ![...a.map((i) => first[i]!), ...b.map((j) => blind[j]!)].every((e) => e.region)) {
      a.forEach((i, k) => {
        if (k < b.length) out.set(i, b[k]!);
      });
      continue;
    }
    let open = a.flatMap((i) => b.map((j) => ({ i, j, s: overlapArea(first[i]!.region!, blind[j]!.region!) }))).filter((x) => x.s > 0);
    while (open.length) {
      const best = open.reduce((m, x) => (x.s > m.s ? x : m));
      out.set(best.i, best.j);
      open = open.filter((x) => x.i !== best.i && x.j !== best.j);
    }
  }
  return out;
}

// ── the research's tree: who a person may be, which place a place is ─────────────────────────────────────────────

/** The years a person of a role was likely born in, by the year of the record. */
function bornRange(role: string, year: number, age?: string): [number, number] | undefined {
  const a = Number(/\d+/u.exec(age ?? "")?.[0]);
  if (Number.isFinite(a) && a > 0 && a < 120) return [year - a - 2, year - a + 1];
  switch (role) {
    case "child":
      return [year - 1, year];
    case "father":
    case "mother":
      return [year - 65, year - 14];
    case "groom":
    case "bride":
      return [year - 70, year - 14];
    case "godparent":
    case "witness":
    case "midwife":
      return [year - 90, year - 12];
    default:
      return undefined;
  }
}

/**
 * The people of the tree this person of a document may be (at most 3, the likeliest first): the same first given name
 * and a surname of the same family (Novák/Nováková) are needed; the same sex, a birth year that fits the role and the
 * record's year, and a place of theirs add to it. A suggestion, never a decision: the person chooses.
 */
export function matchPerson(tree: Tree, p: DocPerson, year?: number, place?: string, own?: number, child?: number): { person: string; why: string[]; score: number }[] {
  if (!p.given || !p.surname) return [];
  const firstOf = (s: string) => foldText(s).split(" ")[0]!;
  const family = sameFamily(tree);
  const out: { person: string; why: string[]; score: number }[] = [];
  for (const o of tree.list<Person>("person")) {
    if (o.retracted || o.mergedInto) continue;
    if (p.sex && p.sex !== "U" && o.sex !== "U" && o.sex !== p.sex) continue;
    // the given name as written, else the reader's today's form of it (a lead: less sure)
    let first = firstOf(p.given);
    const fits = () => o.names.filter((n) => foldText(n.given).split(" ").includes(first) && family(n.surname, p.surname!));
    let names = fits();
    let lead = false;
    if (!names.length && p.today) {
      first = firstOf(p.today);
      names = fits();
      lead = true;
    }
    if (!names.length) continue;
    const why = [lead ? "given-today" : "given", "surname"];
    let score = (names.some((n) => foldText(n.given).split(" ")[0] === first) ? 0.7 : 0.6) - (lead ? 0.1 : 0);
    if (p.sex && p.sex !== "U" && o.sex === p.sex) {
      why.push("sex");
      score += 0.1;
    }
    const born = dateYears(birthEvent(o)?.date ?? "")[0];
    // a parent of one the document says was born then (a certificate's grandparents) as a parent of that year
    const range = child !== undefined ? bornRange("father", child) : year !== undefined ? bornRange(p.role, year, p.age) : undefined;
    // the year the document says the person was born (a certificate's parents): the tree's, a year apart at most
    if (own !== undefined && born !== undefined) {
      if (Math.abs(born - own) > 1) continue;
      why.push("years");
      score += 0.15;
    } else if (range && born !== undefined) {
      if (born < range[0] - 2 || born > range[1] + 2) continue;
      why.push("years");
      score += 0.1;
    }
    if (place && o.events.some((e) => e.place && foldText(e.place.split(",")[0]!) === foldText(place))) {
      why.push("place");
      score += 0.1;
    }
    out.push({ person: o.id, why, score: Math.round(Math.min(1, score) * 100) / 100 });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 3);
}

/** The place of the tree a place of a document names (one name of it, folded): its L…, else none. */
export function knownPlace(tree: Tree, text: string): string | undefined {
  const f = foldText(text.split(",")[0]!.replace(/\[\?\]/gu, ""));
  if (!f) return undefined;
  const hits = tree.list<Place>("place").filter((pl) => !pl.retracted && pl.names.some((n) => foldText(n.name.split(",")[0]!) === f));
  return hits.length === 1 ? hits[0]!.id : undefined;
}

/** The people and places of the entries matched against the tree. */
export function withTree(tree: Tree, entries: DocEntry[]): DocEntry[] {
  return entries.map((e) => {
    const ev = e.events.find((x) => x.date?.gedcom);
    const year = ev?.date?.gedcom ? dateYears(ev.date.gedcom)[0] : undefined;
    const place = e.events.find((x) => x.place)?.place?.text;
    const events = e.events.map((x) => {
      if (!x.place) return x;
      const known = knownPlace(tree, x.place.text);
      return known ? { ...x, place: { ...x.place, known } } : x;
    });
    // the year each person was born, where the document says so
    const bornOf = (ref: string): number | undefined => {
      const birth = e.events.find((x) => ["BIRT", "BAPM", "CHR"].includes(x.type) && x.date?.gedcom && x.persons.some((r) => r.ref === ref && r.role === "principal"));
      return birth?.date?.gedcom ? dateYears(birth.date.gedcom)[0] : undefined;
    };
    const persons = e.persons.map((p) => {
      const child = e.relations.flatMap((r) => (r.type === "parent" && r.parent === p.ref ? [bornOf(r.child)] : [])).find((y) => y !== undefined);
      const match = matchPerson(tree, p, year, place, bornOf(p.ref), child);
      return match.length ? { ...p, match } : p;
    });
    return { ...e, persons, events };
  });
}

// ── a reading's state and result ──────────────────────────────────────────────────────────────────────────────────

export interface ReadPage {
  /** The page of the document, from 1. */
  n: number;
  /** The research's record of the file: an input I… or an image M…. */
  file: string;
  sha?: string;
  name: string;
  /** The page within its file (a PDF's), from 1. */
  page: number;
  /** The page upright, in pixels. */
  w?: number;
  h?: number;
  /** Only this part of it read (fractions of the page). */
  region?: Region;
  /** What of it the readers' view showed where not all of the region: a sharper part of the image cut the place to it (fractions of the page). */
  shows?: Region;
}

export interface ReadReport {
  /** notes/readings/<id>-<n>.md */
  n: number;
  group: number;
  blind: boolean;
  version: number;
  outcome?: string;
  usd?: number;
  partial?: boolean;
  /** When the agent says its limit resets (a reader stopped by its usage limit). */
  resets?: string;
  /** Who read it: the agent, its model (none: the agent's own), its effort (none: the agent's own setting). */
  agent?: string;
  model?: string;
  effort?: string;
  /** Its agent refused the model (Codex: "model_not_found", a model its CLI installed here does not have). */
  rejected?: "model";
  /** When its reader began and ended (none of a report before strom kept them). */
  began?: string;
  ended?: string;
  /** Read by a reading service (core/readprovider.ts): the transcript alone, its lines beside the report. None: an agent. */
  kind?: "service";
  /** What a service's reading cost in the credits of the person's account with it. */
  credits?: number;
}

/** Who reads, as asked for one reader (each field left out: as the research reads — its settings). */
export interface ReaderWith {
  agent?: string;
  /** "": the agent's own model. */
  model?: string;
  /** "": the agent's own setting. */
  effort?: string;
}

/** Who read (or reads) one reader of a reading: the agent, its model and effort (none: the agent's own). */
export interface ReaderWho {
  agent: string;
  model?: string;
  effort?: string;
  /** The reading ended and this reader did not read to an end. */
  ran?: false;
  /**
   * Where this reader is (feature read.readerState): waiting its turn, reading, read to an end, could not read — none
   * where strom cannot tell (a reading cancelled before it ended, one of a page too small that no reader read).
   */
  state?: ReaderState;
  /** done: the seconds it took to read, from its first page begun to its last ended (none of a reading before strom kept when). */
  secs?: number;
  /** A reading service read (core/readprovider.ts: the transcript alone); none: an agent. */
  kind?: "service";
  /** The credits of the person's account with the service it cost. */
  credits?: number;
}

export const READER_STATES = ["queued", "reading", "done", "failed"] as const;
export type ReaderState = (typeof READER_STATES)[number];

/** A reading of a source again from its original (strom document read --source): the source, and how it compares. */
export interface SourceRead {
  id: string;
  /** Only this excerpt of it (its mark, _STROM_CLIP). */
  clip?: string;
  /** The new reading against the source's transcript (at: the transcript, other: the new reading) — once it ended. */
  agree?: "same" | "differ";
  /**
   * kind: for the Strom app alone (resultForApp), never kept. sure false: no evidence of a matter of fact — the
   * readers disagree there, or the new reading cannot read it ([...], [?]); never a task of it. judged: the task an
   * earlier reading of the source put the same place in (the same words both sides) — asked again in none.
   */
  variants?: { at: string; other: string; kind?: VariantKind; sure?: false; judged?: string }[];
  /**
   * The task to hold the two against each other, where they differ in a matter of fact (trifles alone: none) — the
   * agent's, or (taskFor person) the person's own task of a wording proposed for a transcript they confirmed.
   */
  task?: string;
  /** Whose the task is: the person's (a wording proposed for their transcript, core/proposal.ts); none: the agent's. */
  taskFor?: "person";
  /** The places went into the source's task not ended (one task of a source at a time). */
  appended?: true;
  /**
   * What became of a matter of fact it differs in (read.sourceTask; the bridge: always for an app that cannot ask):
   * ask, always (a task), never — kept as the reading was asked.
   */
  taskWith?: "ask" | "always" | "never";
  /** The places of a matter of fact no task holds yet, offered to the person (ask, never): how many; none: nothing to hand over. */
  offer?: number;
  /**
   * The entries of the reading that are the source's record (entries[].id): at most one of each view — the one its
   * reader marked, else the one most within the source's excerpt; the others are entries beside it in the excerpt's
   * margin. Only a reading that kept it (none before strom did).
   */
  entries?: string[];
  /** The new reading not held against the transcript, or not written to the research: why (agree is then missing, but for write). */
  failed?: { code: "no-entry" | "no-source" | "write" | "other"; why: string };
}

/** Why a reading failed, said for the person (`code` stable, `text` in the reading's language — else the research's —, `params` its values). */
export interface ReadFailure {
  code: "model";
  text: string;
  params: { agent: string; model: string };
  /** Which reader failed (1 the first, 2 the blind one; feature read.readerState): none where both did, or strom cannot tell. */
  reader?: 1 | 2;
}

export interface ReadState {
  id: string;
  state: ReadStateName;
  version: number;
  /** Readers asked: 1, or 2 (the second blind). */
  readers: number;
  lang: string;
  pages: ReadPage[];
  /** The pages each reader reads (a long document in parts). */
  groups: number[][];
  reports: ReadReport[];
  persons?: string[];
  note?: string;
  /** The earlier reading it reads again (strom fixes run). */
  again?: string;
  /** Whoever asked: the agent's worker, the app. */
  from?: string;
  at: string;
  since: string;
  pid?: number;
  why?: string;
  error?: string;
  /** Why it failed, for the person: a stable code, the sentence in the reading's language (else the research's) and its values. */
  failure?: ReadFailure;
  model?: string;
  /** The agent its readers read with. */
  agent?: string;
  /** Queued to be read later (strom document read --queue): only the blind reader, against the first one's reading. */
  only?: "blind";
  /** Read again (strom document again): the reading as it stood, back again when the new one is cancelled or gone. */
  before?: ReadBefore;
  /** Who reads: each reader (0 the first, 1 the blind one) as resolved when it was asked (agent, model, effort). */
  with?: ReaderWho[];
  /** A reading of a source again from its original. */
  source?: SourceRead;
}

/** What a reading read again was before: its state, version and readers (its reports stay in the list). */
export type ReadBefore = Pick<ReadState, "state" | "version" | "readers" | "since" | "groups"> & Partial<Pick<ReadState, "why" | "error" | "only" | "model" | "with">>;

const BEFORE_OPTIONAL = ["why", "error", "only", "model", "with"] as const;

/** A reading as it stands, kept to come back to when it is read again. */
export function beforeOf(s: ReadState): ReadBefore {
  const out: ReadBefore = { state: s.state, version: s.version, readers: s.readers, since: s.since, groups: s.groups };
  for (const k of BEFORE_OPTIONAL) if (s[k] !== undefined) Object.assign(out, { [k]: s[k] });
  return out;
}

/**
 * A reading read again whose new reading was cancelled (or its process gone): the reading before, as it stood — its
 * result is what it was; the reports of the new one stay in the list (their cost counted). None read again: undefined.
 */
export function backBefore(s: ReadState): ReadState | undefined {
  if (!s.before) return undefined;
  const out: ReadState = { ...s, ...s.before };
  for (const k of BEFORE_OPTIONAL) if (s.before[k] === undefined) delete out[k];
  delete out.pid;
  delete out.before;
  return out;
}

/** The version of a reading read again: past every report there is (one cancelled before kept its own). */
export function nextVersion(s: ReadState): number {
  return Math.max(s.version, ...s.reports.map((r) => r.version)) + 1;
}

/** A file's name for a person: its last part, no control characters, at most 200 characters. */
export function shownName(name: string): string {
  return path.basename(name.normalize("NFC").replace(/[\\/]+/gu, "/")).replace(/[\p{Cc}]/gu, "").trim().slice(0, 200);
}

/** Whoever asked a reading from the Strom app (its bridge). */
export const APP_READ_FROM = "app:read";

export function readsDir(root: string): string {
  return path.join(root, ".strom", "reads");
}

export function statePath(root: string, id: string): string {
  return path.join(readsDir(root), `${id}.json`);
}

export function cancelPath(root: string, id: string): string {
  return path.join(readsDir(root), `${id}.cancel`);
}

export function reportPath(root: string, id: string, n: number): string {
  return path.join(root, "notes", "readings", `${id}-${n}.md`);
}

/** The lines a reading service read, with where they stand, beside its report: notes/readings/<id>-<n>.lines.json. */
export function linesPath(root: string, id: string, n: number): string {
  return linesPathOf(reportPath(root, id, n));
}

/** The file of a report's lines beside it (<report>.md → <report>.lines.json). */
export function linesPathOf(report: string): string {
  return report.replace(/\.md$/u, "") + ".lines.json";
}

export function resultPath(root: string, id: string): string {
  return path.join(root, "notes", "readings", `${id}.json`);
}

export function loadState(root: string, id: string): ReadState | undefined {
  try {
    const s = JSON.parse(fs.readFileSync(statePath(root, id), "utf8")) as ReadState;
    return s && s.id === id ? s : undefined;
  } catch {
    return undefined;
  }
}

/** Written whole or not at all (a reader of it never sees half). */
export function saveState(root: string, s: ReadState): void {
  fs.mkdirSync(readsDir(root), { recursive: true });
  const tmp = `${statePath(root, s.id)}.${process.pid}.tmp`;
  writeInto(tmp, JSON.stringify(s, null, 2) + "\n");
  fs.renameSync(tmp, statePath(root, s.id));
}

/** A process still there (a reading at work in another one). */
export function alive(pid: number | undefined): boolean {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
}

export interface ReadResult {
  id: string;
  state: ReadStateName;
  version: number;
  lang: string;
  at: string;
  since: string;
  doc: { kind?: string; language?: string[]; script?: string; date?: string; legible?: "yes" | "partly" | "no"; why?: string | null };
  /** who: each reader (0 the first, 1 the blind one) — its agent, model and effort; none of a reading before strom kept them. */
  readers: { asked: number; ran: number; agree: "same" | "differ" | null; who?: ReaderWho[]; kinds?: { first: string; blind: string } };
  /** A reading of a source again from its original: the source, and how the new reading compares with its transcript. */
  source?: SourceRead;
  /** The agent and model its readers read with (kept with the research: a later check of strom's knows them). */
  agent?: string;
  model?: string;
  pages: ReadPage[];
  entries: DocEntry[];
  /**
   * Two readers: what the blind one read, as it wrote it — its document, its entries (of: the first reader's entry it
   * was held against). It has no translation, terms or context: it was never asked for them.
   */
  blind?: { doc: ReadResult["doc"]; entries: { id: string; page: number; region?: Region; transcript: string; of?: string }[] };
  context?: string;
  /** What strom left out of the readers' entries, and why. */
  checks: Check[];
  /** Pages no reader read to an end (a reader failed, stopped at its limit). */
  incomplete?: number[];
  persons?: string[];
  note?: string;
  /** The earlier reading it reads again (strom fixes run): never offered by a fix itself. */
  again?: string;
  /** credits: what reading services cost in the credits of the person's accounts with them (none: no service read). */
  cost?: { amount: number; currency: "USD"; partial?: true; credits?: number };
  error?: string;
  failure?: ReadFailure;
}

const LEGIBLE_ORDER = { yes: 0, partly: 1, no: 2 } as const;

/** A variant of a person's role (`p2.role`): no words of the transcript. */
const ROLE_VARIANT = /^[\p{L}\p{N}_-]+\.role$/u;

/**
 * The result as the Strom app is given it (GET /read/<id>): a variant of a person's role is no words of the
 * transcript, and the app (3.14) marks each variant where its words stand in the transcript and counts it as a
 * difference — a role code ("other") stood inside "Mother". So the role the blind reader gave goes to the person
 * (`blindRole`) and out of `variants`; the result kept and `strom document show` keep it as a variant. Each place
 * that differs (the readers', the new reading's against a source's transcript) says its kind (core/variantkind.ts).
 */
export function resultForApp(r: ReadResult): ReadResult {
  // each place the readings differ: what kind of difference it is (feature read.variantKind), worked out now — a
  // reading kept before has it too
  const kinded = <T extends { at: string; other: string; field?: string }>(vs: T[]): T[] => vs.map((v) => ({ ...v, kind: variantKind(v.at, v.other, v.field ?? undefined) }));
  return {
    ...r,
    ...(r.source?.variants ? { source: { ...r.source, variants: kinded(r.source.variants) } } : {}),
    entries: r.entries.map((e) => {
      const roles = new Map<string, string>();
      for (const v of e.variants ?? []) if (ROLE_VARIANT.test(v.field)) roles.set(v.field.slice(0, -".role".length), v.other);
      if (!roles.size) return e.variants ? { ...e, variants: kinded(e.variants) } : e;
      const variants = kinded((e.variants ?? []).filter((v) => !ROLE_VARIANT.test(v.field)));
      const { variants: _, ...rest } = e;
      return {
        ...rest,
        ...(variants.length ? { variants } : {}),
        persons: e.persons.map((p) => {
          const other = roles.get(p.ref);
          return other && (ROLES as readonly string[]).includes(other) ? { ...p, blindRole: other as DocPerson["role"] } : p;
        }),
      };
    }),
  };
}

/**
 * The result of a reading as it stands (while its readers write too: what they wrote so far): the first reader's
 * entries checked and matched with the tree, the blind reader's held against them.
 */
export function buildResult(tree: Tree, s: ReadState): ReadResult {
  const mine = s.reports.filter((r) => r.version === s.version);
  const read = (r: ReadReport): DocReport | undefined => {
    try {
      return parseDocReport(fs.readFileSync(reportPath(tree.root, s.id, r.n), "utf8"));
    } catch {
      return undefined;
    }
  };
  const checks: Check[] = [];
  const family = sameFamily(tree);
  const firsts = s.groups.map((_, g) => mine.find((r) => r.group === g && !r.blind) ?? reportOfEarlier(s, g, false));
  const blinds = s.groups.map((_, g) => mine.find((r) => r.group === g && r.blind));
  const doc: ReadResult["doc"] = {};
  const blindDoc: ReadResult["doc"] = {};
  const contexts: string[] = [];
  const incomplete: number[] = [];
  // the entries a reader marked as the one in the middle of a source's excerpt (this: yes)
  const marked = new Set<string>();
  const entriesOf = (reports: (ReadReport | undefined)[], blind: boolean): DocEntry[] => {
    const out: DocEntry[] = [];
    reports.forEach((r, g) => {
      const rep = r ? read(r) : undefined;
      if (blind && rep) mergeDoc(blindDoc, rep.doc);
      if (!blind) {
        if (rep) mergeDoc(doc, rep.doc);
        if (rep?.context && rep.doc.legible !== "no") contexts.push(rep.context);
        if (r?.outcome && r.outcome !== "ok" && !rep?.done) incomplete.push(...s.groups[g]!);
      }
      // a reader that says its pages cannot be read wrote nothing of them to go on (K1.2: never a guess)
      if (rep?.doc.legible === "no") {
        if (!blind && rep.entries.length) checks.push({ entry: `page ${s.groups[g]!.join(",")}`, what: `${rep.entries.length === 1 ? "an entry" : `${rep.entries.length} entries`} of pages the reader says cannot be read${rep.doc.why ? ` (${rep.doc.why})` : ""}`, why: "illegible" });
        return;
      }
      for (const e of rep?.entries ?? []) {
        const id = `e${out.length + 1}`;
        const c = checkEntry(e, id, blind, rep?.doc.kind === "certificate", family);
        if (!blind) checks.push(...c.checks);
        // a region of a part asked (--region): of the whole page
        const page = s.pages.find((p) => p.n === e.page);
        if (page?.region) {
          const part = page.shows ?? page.region;
          if (c.entry.region) c.entry.region = within(part, c.entry.region);
          for (const x of [...c.entry.persons, ...c.entry.events]) if (x.region) x.region = within(part, x.region);
        }
        if (!blind && e.this) marked.add(id);
        out.push(c.entry);
      }
    });
    return out;
  };
  let entries = entriesOf(firsts, false);
  const firstRead = entries.length > 0;
  // a blind reader that wrote nothing (failed before its first entry, not begun yet): nothing to hold the first one
  // against — never every entry said to differ; one that says its pages cannot be read is held against it
  const blindRan = blinds.some((r) => {
    if (!r) return false;
    const rep = read(r);
    return !!rep && (rep.entries.length > 0 || rep.doc.legible === "no");
  });
  // the first reader failed, the blind one read: its entries, untranslated — never held against themselves
  if (!entries.length && blindRan) entries = entriesOf(blinds, false);
  let agree: ReadResult["readers"]["agree"] = null;
  let blind: ReadResult["blind"];
  if (blindRan && s.readers > 1 && firstRead) {
    const blindEntries = entriesOf(blinds, true);
    // a reading service read one of them (the transcript alone, no people): only their transcripts held against each other
    const c = compareReadings(entries, blindEntries, { transcriptOnly: [...firsts, ...blinds].some((r) => r?.kind === "service") });
    entries = c.entries;
    agree = c.agree;
    if (blindEntries.length)
      blind = {
        doc: { ...blindDoc },
        entries: blindEntries.map((e, k) => ({ id: `b${k + 1}`, page: e.page, ...(e.region ? { region: e.region } : {}), transcript: e.transcript, ...(c.of.has(k) ? { of: c.of.get(k)! } : {}) })),
      };
  }
  // the readers of two kinds of record (a marriage, a baptism): said, the one and the other
  const kinds = blind && doc.kind && blindDoc.kind && doc.kind !== blindDoc.kind ? { first: doc.kind, blind: blindDoc.kind } : undefined;
  // a source read again, not held against its transcript yet: which of its entries are the source's record
  let source = s.source;
  if (source && source.agree === undefined && !source.failed && !source.entries) {
    const ids = sourceEntriesOf(tree, s, entries, marked);
    if (ids.length) source = { ...source, entries: ids };
  }
  entries = withTree(tree, entries);
  // a reader ran when it ended well and its report says something (an answer in prose only is no reading)
  const said = (r: ReadReport | undefined) => {
    if (r?.outcome !== "ok") return false;
    const rep = read(r);
    return !!rep && (rep.entries.length > 0 || rep.done || rep.doc.legible !== undefined);
  };
  const ran = (firsts.some(said) ? 1 : 0) + (blinds.some(said) ? 1 : 0);
  const who = whoRead(s, [firsts, blinds], (rs) => rs.some(said), s.state === "reading" || s.state === "queued");
  const usd = s.reports.reduce((n, r) => n + (r.usd ?? 0), 0);
  // a service says what it cost in its own credits, not in dollars: no reason to say the dollars are "at least"
  const partial = s.reports.some((r) => r.outcome !== undefined && ((r.usd === undefined && r.credits === undefined) || r.partial));
  const credits = s.reports.some((r) => r.credits !== undefined) ? Math.round(s.reports.reduce((n, r) => n + (r.credits ?? 0), 0) * 100) / 100 : undefined;
  return {
    id: s.id,
    state: s.state,
    version: s.version,
    lang: s.lang,
    at: s.at,
    since: s.since,
    doc: { ...doc, why: doc.why ?? (s.why || null) },
    readers: { asked: s.readers, ran, agree, ...(who ? { who } : {}), ...(kinds ? { kinds } : {}) },
    ...(source ? { source } : {}),
    ...(s.agent ? { agent: s.agent } : {}),
    ...(s.model ? { model: s.model } : {}),
    pages: s.pages,
    entries,
    ...(blind ? { blind } : {}),
    ...(contexts.length ? { context: contexts.join("\n\n") } : {}),
    checks,
    ...(incomplete.length ? { incomplete: [...new Set(incomplete)].sort((a, b) => a - b) } : {}),
    ...(s.persons?.length ? { persons: s.persons } : {}),
    ...(s.note ? { note: s.note } : {}),
    ...(s.again ? { again: s.again } : {}),
    ...(usd || s.reports.some((r) => r.usd !== undefined) || credits !== undefined ? { cost: { amount: Math.round(usd * 100) / 100, currency: "USD" as const, ...(partial ? { partial: true as const } : {}), ...(credits !== undefined ? { credits } : {}) } } : {}),
    ...(s.error ? { error: s.error } : {}),
    ...(s.failure ? { failure: s.failure } : {}),
  };
}

/**
 * The entries of a reading of a source again that are the source's record: of each view (page) the one its reader
 * marked; else, a view of the source's excerpt, the entry most within the excerpt itself (its margin left out) —
 * entries beside it in the margin are not; a view of a whole image, entries with no place, or none within the excerpt:
 * all of the view's (as a reading before strom told them apart).
 */
function sourceEntriesOf(tree: Tree, s: ReadState, entries: DocEntry[], marked: Set<string>): string[] {
  const src = s.source ? tree.get<Source>(s.source.id) : undefined;
  const clips = src?.type === "source" ? (src.clips ?? []) : [];
  const out: string[] = [];
  for (const page of s.pages) {
    const on = entries.filter((e) => e.page === page.n);
    if (!on.length) continue;
    const mark = on.find((e) => marked.has(e.id));
    if (mark) {
      out.push(mark.id);
      continue;
    }
    const cut = clips.filter((c) => c.media === page.file).map((c) => [c.region.x, c.region.y, c.region.w, c.region.h] as Region);
    if (on.length === 1 || !page.region || !cut.length || on.some((e) => !e.region)) {
      out.push(...on.map((e) => e.id));
      continue;
    }
    let best: DocEntry | undefined;
    let most = 0;
    for (const e of on) {
      const a = cut.reduce((n, c) => n + overlapArea(e.region!, c), 0);
      if (a > most) {
        best = e;
        most = a;
      }
    }
    out.push(...(best ? [best.id] : on.map((e) => e.id)));
  }
  return out;
}

/**
 * Who read each reader of a reading (0 the first, 1 the blind one): as its report says (the first one of its pages),
 * else as it was asked; a reading ended whose reader did not read to an end says so (ran: false). None when strom kept
 * nobody (a reading before it did).
 */
function whoRead(s: ReadState, reports: (ReadReport | undefined)[][], read: (rs: (ReadReport | undefined)[]) => boolean, atWork: boolean): ReaderWho[] | undefined {
  if (!s.with?.length && !s.reports.some((r) => r.agent)) return undefined;
  const ended = FINAL_STATES.includes(s.state);
  const out: ReaderWho[] = [];
  for (let i = 0; i < Math.min(s.readers, 2); i++) {
    const r = reports[i]!.find((x) => x?.agent);
    const asked = s.with?.[i];
    const agent = r?.agent ?? asked?.agent;
    if (!agent) return out.length ? out : undefined;
    const model = r ? r.model : asked?.model;
    const effort = r ? r.effort : asked?.effort;
    const state = readerState(s, reports[i]!, read, atWork);
    const secs = state === "done" ? readerSecs(reports[i]!) : undefined;
    // a reading service: said so, and the credits of its account it cost
    const service = r ? r.kind === "service" : false;
    const mine = reports[i]!.filter((x): x is ReadReport => !!x && x.credits !== undefined);
    const credits = mine.length ? Math.round(mine.reduce((n, x) => n + x.credits!, 0) * 100) / 100 : undefined;
    out.push({ agent, ...(model ? { model } : {}), ...(effort ? { effort } : {}), ...(ended && !read(reports[i]!) ? { ran: false as const } : {}), ...(state ? { state } : {}), ...(secs !== undefined ? { secs } : {}), ...(service ? { kind: "service" as const } : {}), ...(credits !== undefined ? { credits } : {}) });
  }
  return out;
}

/**
 * Where one reader of a reading is (its reports: one for each part of the document, none of a part not begun): queued
 * with its reading, or while no part of it began; reading while a part is being read or waits; at its end read to an
 * end (done — as its result counts it, ran), or not (failed); none where strom cannot tell — a reading cancelled before
 * this reader ended, a reading no reader of began (a page too small).
 */
function readerState(s: ReadState, reps: (ReadReport | undefined)[], read: (rs: (ReadReport | undefined)[]) => boolean, atWork: boolean): ReaderState | undefined {
  const begun = reps.filter((r): r is ReadReport => !!r);
  const open = begun.length < reps.length || begun.some((r) => r.outcome === undefined);
  if (s.state === "queued") return "queued";
  if (atWork) return !begun.length ? "queued" : open ? "reading" : read(reps) ? "done" : "failed";
  if (!begun.length) return s.state === "failed" ? "failed" : undefined;
  if (open && s.state === "cancelled") return undefined;
  return read(reps) ? "done" : "failed";
}

/** The seconds a reader took, from its first part begun to its last ended — none where a report does not say when. */
function readerSecs(reps: (ReadReport | undefined)[]): number | undefined {
  const begun = reps.filter((r): r is ReadReport => !!r);
  if (!begun.length || begun.some((r) => !r.began || !r.ended)) return undefined;
  const from = Math.min(...begun.map((r) => Date.parse(r.began!)));
  const to = Math.max(...begun.map((r) => Date.parse(r.ended!)));
  return Number.isFinite(from) && Number.isFinite(to) && to >= from ? Math.round((to - from) / 1000) : undefined;
}

/** The readers of a reading that read to an end, as its result counts them: the first (of this version or before), the blind one. */
export function readersRan(s: ReadState): number {
  const ok = (r: ReadReport) => r.outcome === "ok";
  return (s.reports.some((r) => !r.blind && ok(r) && r.version <= s.version) ? 1 : 0) + (s.reports.some((r) => r.blind && ok(r) && r.version === s.version) ? 1 : 0);
}

/** The newest report of a group read to an end in an earlier version (a blind reader added later reads against it). */
function reportOfEarlier(s: ReadState, group: number, blind: boolean): ReadReport | undefined {
  return [...s.reports].reverse().find((r) => r.group === group && r.blind === blind && r.outcome === "ok" && r.version < s.version);
}

function mergeDoc(into: ReadResult["doc"], d: DocBlock): void {
  if (d.kind && !into.kind) into.kind = d.kind;
  if (d.language?.length) into.language = [...new Set([...(into.language ?? []), ...d.language])];
  if (d.script && !into.script) into.script = d.script;
  if (d.date && !into.date) into.date = d.date;
  if (d.legible) {
    // pages of several readers: the document is legible as far as each of them says
    if (!into.legible) into.legible = d.legible;
    else if (into.legible !== d.legible) into.legible = LEGIBLE_ORDER[d.legible] > LEGIBLE_ORDER[into.legible] && into.legible === "yes" ? "partly" : into.legible === "no" && d.legible !== "no" ? "partly" : into.legible;
  }
  if (d.why && !into.why) into.why = d.why;
}

/** A region of a part, as a region of the whole the part is of. */
export function within(part: Region, r: Region): Region {
  return [round(part[0] + r[0] * part[2]), round(part[1] + r[1] * part[3]), round(r[2] * part[2]), round(r[3] * part[3])];
}

/** The state a reading ends in by what its result says. */
export function endState(r: ReadResult, anyOk: boolean): ReadStateName {
  if (r.doc.legible === "no") return "unreadable";
  if (r.entries.length) return "done";
  return anyOk ? "unreadable" : "failed";
}

/** A reading as a list says it. */
export interface ReadSummary {
  id: string;
  state: ReadStateName;
  version: number;
  readers: number;
  /** Its readers that read to an end (none of a page too small to read). */
  ran: number;
  files: string[];
  pages: number;
  at: string;
  since: string;
  from?: string;
  /** Only its result is here (read on another computer). */
  resultOnly?: true;
}

/** The readings of this research, newest first: their state on this computer, else their result kept in git. */
export function listReadings(root: string): ReadSummary[] {
  const out = new Map<string, ReadSummary>();
  const sum = (s: { id: string; state: ReadStateName; version: number; pages: ReadPage[]; at: string; since: string }, readers: number, ran: number, from?: string): ReadSummary => ({
    id: s.id,
    state: s.state,
    version: s.version,
    readers,
    ran,
    files: [...new Set(s.pages.map((p) => p.file))],
    pages: s.pages.length,
    at: s.at,
    since: s.since,
    ...(from ? { from } : {}),
  });
  const dir = readsDir(root);
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    const id = f.replace(/\.json$/u, "");
    if (!f.endsWith(".json") || !READ_ID.test(id)) continue;
    const s = loadState(root, id);
    if (s) out.set(id, sum(s, s.readers, readersRan(s), s.from));
  }
  const notes = path.join(root, "notes", "readings");
  for (const f of fs.existsSync(notes) ? fs.readdirSync(notes) : []) {
    const id = f.replace(/\.json$/u, "");
    if (!f.endsWith(".json") || !READ_ID.test(id) || out.has(id)) continue;
    try {
      const r = JSON.parse(fs.readFileSync(path.join(notes, f), "utf8")) as ReadResult;
      if (r.id === id && Array.isArray(r.pages)) out.set(id, { ...sum(r, r.readers?.asked ?? 1, r.readers?.ran ?? 0), resultOnly: true });
    } catch {
      // not one of ours
    }
  }
  // newest first: by when each began (two begun in one second have ids of that second)
  return [...out.values()].sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id));
}
