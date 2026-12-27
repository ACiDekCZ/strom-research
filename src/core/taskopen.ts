// A package of a task handed over (spec 201 U3, core/taskpack.ts) read by the one who gets it. The file comes from
// somebody else: everything in it is data — no command, no consent, no setting — and nothing it says of itself is
// believed before it is checked. Read only: what is not whole, or not as strom writes a package, is refused here, before
// anything of it is on the disk. In this order:
//
//   its list       the limits (TASK_PACK_LIMITS, TASK_PACK_ZIP), the names, no link, no name twice
//   the manifest   its kind; then the versions (K3.7: minFormat, needs, schema — a newer strom's is not guessed at,
//                  strom update); only then its shape
//   records.json   its hash and count; each record by validateRecord, then by the same rules it went out by
//                  (core/handfields.ts): a field or a kind this strom does not know, and one that never goes with a
//                  task, is not taken and said (`leftOut`); no link to a record that is not in it
//   the files      each named by the manifest and by a record, its hash, its length, its ending, its type
//
// It is read from the ZIP file, or from the folder a system unpacked it into (Safari does that by itself).

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { StromError, UsageError } from "./errors.ts";
import { HAND_TASKS_MAX } from "./handover.ts";
import { ending, FIELDS, outgoing, type Audience, type Living, type Rule, type Table } from "./handfields.ts";
import { readFileRetrying, stringifyCanonical } from "./json.ts";
import { HANDED_EXT, mimeOfForeign } from "./media.ts";
import { recordsFrom } from "./migrate.ts";
import { RECORD_TYPES, SCHEMA_VERSION, type AnyRecord, type Input, type Media, type Task } from "./model.ts";
import { within } from "./taskcut.ts";
import {
  NEEDS_TASKS, TASK_PACK_FORMAT, TASK_PACK_KIND, TASK_PACK_LIMITS as MAX, TASK_PACK_MANIFEST, TASK_PACK_README, TASK_PACK_RECORDS, TASK_PACK_ZIP, TASK_RESULT_KIND, type TaskPackManifest,
} from "./taskpack.ts";
import { clipText, oneLineName } from "./text.ts";
import { factIds } from "./tree.ts";
import { validateRecord } from "./validate.ts";
import { BadZip, readEntry, readZip, ZipOver, type ZipEntry } from "./zip.ts";

/** Whether this strom knows a word of `needs` (taskpack.ts: what raises which). */
const knownNeed = (word: string): boolean => word === NEEDS_TASKS;

export interface TaskPackFile {
  id: string;
  /** Its name in the package. */
  name: string;
  sha: string;
  ext: string;
  bytes: number;
}

export interface OpenedPack {
  manifest: TaskPackManifest;
  audience: Audience;
  /** The records as this strom takes them, the task among them. */
  records: AnyRecord[];
  task: Task;
  /** All of them, that one first; one alone: only it. */
  tasks: Task[];
  files: TaskPackFile[];
  /** The notes of the person's own computer, their path under notes/. */
  notes: { name: string; text: string }[];
  /** What this strom does not know, or what never goes with a task: not taken. Lines fit to be shown, not all of a great many. */
  leftOut: string[];
  /** Each record as it was sent, by the hash of its canonical text: reading may have taken it in another shape. */
  sent: ReadonlyMap<string, string>;
  /** A file of the package once more, by its hash: refused when it is another one by now. */
  read(f: TaskPackFile): Buffer;
}

const MB = 1024 * 1024;
const sha256 = (data: string | Buffer): string => crypto.createHash("sha256").update(data).digest("hex");

// --------------------------------------------------------------------------------------------------------- refusals

/** Not whole, or not as strom writes a package; `what`: the file or the record it is about. */
export function badPack(what: string, detail: string): StromError {
  return new StromError(`the package of the task is damaged or not one strom made (${detail}) — nothing of it was taken`, {
    hint: "ask for the file again, sent as a file as it is",
    code: "taskpack.bad",
    params: { what },
    details: { what, detail },
  });
}

export function overPack(what: string, detail: string): StromError {
  return new StromError(`the file holds more than the package of a task may (${detail}) — nothing of it was taken`, {
    hint: "ask for the file again, with fewer images",
    code: "taskpack.over",
    params: { what },
    details: { what, detail },
  });
}

function newerPack(m: Obj, detail: string): StromError {
  const strom = typeof m.strom === "string" ? clean(m.strom).slice(0, 40) : "?";
  return new StromError(`this package is of a newer strom (${strom}: ${detail}) — nothing of it was taken`, {
    hint: "strom update, then the same again",
    code: "taskpack.newer",
    params: { strom },
    details: { strom, detail },
  });
}

/** What reading the file threw, said as what is wrong with the package; a file another program holds stays that. */
export function asRefusal(e: unknown, what: string): unknown {
  if (e instanceof ZipOver) return ["twice", "link", "packed"].includes(e.what) ? badPack(e.entry ?? what, e.message) : overPack(e.entry ?? what, e.message);
  if (e instanceof BadZip) return badPack(what, e.message);
  if (e instanceof StromError || (e as NodeJS.ErrnoException)?.code) return e;
  // a shape no check above names: a value nested too deep, a list where a text belongs
  return badPack(what, e instanceof Error ? e.message : String(e));
}

// ------------------------------------------------------------------------------------------------- where it is read from

export interface Box {
  entries: { name: string; size: number }[];
  read(name: string): Buffer;
}

function zipBox(file: string): Box {
  const entries = readZip(file, TASK_PACK_ZIP).filter((e) => !e.dir);
  const by = new Map<string, ZipEntry>(entries.map((e) => [e.name, e]));
  return { entries, read: (name) => readEntry(file, by.get(name)!) };
}

/** What a system leaves beside the files of a folder. */
const LITTER = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);

function folderBox(dir: string): Box {
  const entries: Box["entries"] = [];
  let total = 0;
  const walk = (rel: string): void => {
    for (const e of fs.readdirSync(path.join(dir, ...rel.split("/").filter(Boolean)), { withFileTypes: true })) {
      if (LITTER.has(e.name)) continue;
      const name = (rel ? `${rel}/${e.name}` : e.name).normalize("NFC");
      if (e.isDirectory()) {
        if (name.split("/").length > 20) throw overPack(name, "folders in folders");
        walk(rel ? `${rel}/${e.name}` : e.name);
        continue;
      }
      if (!e.isFile()) throw badPack(name, `${name} is a link`);
      const size = fs.lstatSync(path.join(dir, ...rel.split("/").filter(Boolean), e.name)).size;
      total += size;
      entries.push({ name, size });
      if (entries.length > MAX.files) throw overPack(`> ${MAX.files}`, `more than ${MAX.files} files`);
      if (total > MAX.total) throw overPack(`> ${MAX.total / MB} MB`, `over ${MAX.total / MB} MB`);
    }
  };
  walk("");
  return { entries, read: (name) => readFileRetrying(path.join(dir, ...name.split("/"))) };
}

/** A ZIP file, or the folder a system made of it. */
export const boxOf = (src: string): Box => (fs.statSync(src).isDirectory() ? folderBox(src) : zipBox(src));

/** Whether a ZIP file or a folder is the package of a task: its manifest lies on its top. Nothing else of it is read. */
export function isTaskPack(src: string): boolean {
  try {
    if (fs.statSync(src).isDirectory()) return fs.existsSync(path.join(src, TASK_PACK_MANIFEST));
    return readZip(src).some((e) => e.name === TASK_PACK_MANIFEST);
  } catch {
    return false; // what is wrong with it is said by who reads it
  }
}

// ----------------------------------------------------------------------------------------------------------- its texts

export type Obj = Record<string, unknown>;
export const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

/** Without what would command a terminal; one end of line, whatever wrote it. */
const clean = (s: string): string => s.replace(/\r\n?/gu, "\n").replace(/[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/gu, "").normalize("NFC");

export function textIn(data: Buffer, what: string): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    throw badPack(what, `${what} is not UTF-8 text`);
  }
}

/** JSON of the package, its texts clean; half of a character is damage, never a name written another way. */
export function jsonIn(data: Buffer, what: string): unknown {
  let half = false;
  const text = (s: string): string => {
    half ||= /[\ud800-\udfff]/u.test(s);
    return clean(s);
  };
  try {
    const value: unknown = JSON.parse(textIn(data, what), (_, v: unknown) => (typeof v === "string" ? text(v) : v));
    if (half) throw badPack(what, `half of a character in ${what}`);
    return value;
  } catch (e) {
    throw e instanceof SyntaxError ? badPack(what, `${what} is no JSON`) : e;
  }
}

// -------------------------------------------------------------------------------------------------------- the manifest

export const SHA = /^[0-9a-f]{64}$/u;
export const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u;
const PERSON = /^P\d{4,9}$/u;
export const TASK = /^T\d{4,9}$/u;
export const whole = (v: unknown, max: number = Number.MAX_SAFE_INTEGER): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
export const texts = (v: unknown, one: (s: string) => boolean): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string" && one(x));

/** The fields of the manifest this strom knows, and those of what is in it. */
const MANIFEST: Record<keyof TaskPackManifest, readonly string[] | undefined> = {
  kind: undefined, format: undefined, minFormat: undefined, needs: undefined, accepts: ["format", "schema"], schema: undefined, strom: undefined,
  created: undefined, lang: undefined, handover: ["id", "token", "for", "protected"], task: undefined, title: undefined, tasks: ["id", "title"], ids: ["from"],
  stubs: undefined, hidden: undefined, records: ["count", "sha256"], media: ["id", "file", "sha256", "bytes", "mime"], texts: undefined, from: undefined,
};

/** The versions before anything else (K3.7): what a newer strom changed is not read by the rules of this one. */
export function readable(m: Obj, bad: (what: string) => StromError): void {
  if (!whole(m.format) || !whole(m.minFormat) || m.minFormat < 1 || m.minFormat > m.format) throw bad("no version");
  if (m.minFormat > TASK_PACK_FORMAT) throw newerPack(m, `format ${m.format}, readable from ${m.minFormat}`);
  if (!texts(m.needs, () => true)) throw bad("needs");
  const unknown = m.needs.filter((w) => !knownNeed(w));
  if (unknown.length) throw newerPack(m, `it needs ${unknown.join(", ").slice(0, 100)}`);
  if (!whole(m.schema) || m.schema < 1) throw bad("no schema");
  if (m.schema > SCHEMA_VERSION) throw newerPack(m, `records of schema ${m.schema}, this strom knows ${SCHEMA_VERSION}`);
}

/**
 * The tasks a manifest of several names: said by its `needs` and listed, or neither — a list a reader of one task would
 * have taken for a word it does not know is no list. The one of `task` first, none twice, never one alone, at most
 * HAND_TASKS_MAX.
 */
export function severalOf(m: Obj, bad: (what: string) => StromError): void {
  const says = (m.needs as string[]).includes(NEEDS_TASKS);
  if (says !== (m.tasks !== undefined)) throw bad("tasks");
  if (!says) return;
  if (!Array.isArray(m.tasks) || !m.tasks.every((t) => isObj(t) && typeof t.id === "string" && TASK.test(t.id))) throw bad("tasks");
  const ids = (m.tasks as { id: string }[]).map((t) => t.id);
  if (ids.length > HAND_TASKS_MAX) throw overPack(`> ${HAND_TASKS_MAX}`, `${ids.length} tasks, at most ${HAND_TASKS_MAX}`);
  if (ids.length < 2 || ids[0] !== m.task || new Set(ids).size !== ids.length) throw bad("tasks");
}

/** The records and the files a manifest tells of, within the limits. */
export function told(m: Obj, bad: (what: string) => StromError): void {
  const { records: r, media } = m;
  if (!isObj(r) || !whole(r.count) || typeof r.sha256 !== "string" || !SHA.test(r.sha256)) throw bad("records");
  if (r.count > MAX.count) throw overPack(`> ${MAX.count}`, `${r.count} records, at most ${MAX.count}`);
  if (m.texts !== undefined && !texts(m.texts, () => true)) throw bad("texts");
  if (!Array.isArray(media)) throw bad("media");
  if (media.length > MAX.images) throw overPack(`> ${MAX.images}`, `${media.length} images, at most ${MAX.images}`);
  for (const f of media)
    if (!isObj(f) || typeof f.id !== "string" || typeof f.file !== "string" || typeof f.sha256 !== "string" || !SHA.test(f.sha256) || !whole(f.bytes) || typeof f.mime !== "string") throw bad("media");
}

/** A manifest with the fields this strom knows; the others are said in `leftOut`. */
export function knownFields(m: Obj, shape: Record<string, readonly string[] | undefined>, leftOut: Set<string>): Obj {
  const only = (v: Obj, known: readonly string[], at: string): Obj =>
    Object.fromEntries(Object.entries(v).filter(([k]) => known.includes(k) || (leftOut.add(`${at}${k}`), false)));
  const out = only(m, Object.keys(shape), `${TASK_PACK_MANIFEST}: `);
  for (const [k, known] of Object.entries(shape)) {
    if (!known || out[k] === undefined) continue;
    const at = `${TASK_PACK_MANIFEST}: ${k}.`;
    out[k] = Array.isArray(out[k]) ? (out[k] as Obj[]).map((x) => only(x, known, at)) : only(out[k] as Obj, known, at);
  }
  return out;
}

function manifestOf(data: Buffer, leftOut: Set<string>): TaskPackManifest {
  const m = jsonIn(data, TASK_PACK_MANIFEST);
  const bad = (what: string) => badPack(TASK_PACK_MANIFEST, `${TASK_PACK_MANIFEST}: ${what}`);
  if (isObj(m) && m.kind === TASK_RESULT_KIND) {
    const task = typeof m.task === "string" && /^T\d{4,}$/u.test(m.task) ? m.task : "T…";
    throw new UsageError(`this file is a result of ${task}, not a package to work on: nothing was opened`, { hint: "it belongs to the research the task was handed over from", code: "taskpack.result", params: { task } });
  }
  if (!isObj(m) || m.kind !== TASK_PACK_KIND) throw bad("it does not say it is a task of strom");
  readable(m, bad);

  const { accepts: a, handover: h, ids } = m;
  if (!isObj(h) || typeof h.id !== "string" || !UUID.test(h.id) || typeof h.token !== "string" || !/^[\w-]{20,200}$/u.test(h.token)) throw bad("handover");
  if ((h.for !== "person" && h.for !== "own") || typeof h.protected !== "boolean") throw bad("handover");
  if (!isObj(a) || !Array.isArray(a.format) || a.format.length !== 2 || !a.format.every((n) => whole(n)) || !whole(a.schema)) throw bad("accepts");
  if (!isObj(ids) || !whole(ids.from, 999_999_999)) throw bad("ids");
  told(m, bad);
  if (typeof m.task !== "string" || !TASK.test(m.task) || typeof m.title !== "string" || typeof m.created !== "string" || typeof m.strom !== "string") throw bad("the task");
  severalOf(m, bad);
  if ((m.tasks as Obj[] | undefined)?.some((t) => typeof t.title !== "string")) throw bad("tasks");
  if (m.from !== undefined && typeof m.from !== "string") throw bad("from");
  if (typeof m.lang !== "string" || !/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u.test(m.lang)) throw bad("lang");
  if (!texts(m.stubs, (s) => PERSON.test(s)) || !texts(m.hidden, (s) => PERSON.test(s))) throw bad("stubs");
  return knownFields(m, MANIFEST, leftOut) as unknown as TaskPackManifest;
}

// --------------------------------------------------------------------------------------------------------- the records

/** Nobody is living to these rules: who is was judged where the task came from, and does not go. */
export const NOBODY: Living = { ids: new Set(), about: new Map(), sources: new Set(), label: "", together: [] };

/** The fields of a record that are not taken, by their path: unknown to this strom, or never sent with a task. */
function notTaken(v: unknown, table: Table, audience: Audience, at: string, out: Set<string>): void {
  if (Array.isArray(v)) return void v.forEach((x) => notTaken(x, table, audience, at, out));
  if (!isObj(v)) return;
  for (const [k, x] of Object.entries(v)) {
    if (Array.isArray(x) && !x.length) continue;
    const rule: Rule | Table | undefined = Object.hasOwn(table, k) ? table[k] : undefined;
    if (rule === undefined || rule === "-" || (rule === "V" && audience === "other")) out.add(`${at}.${k}`);
    else if (typeof rule !== "string") notTaken(x, rule, audience, `${at}.${k}`, out);
  }
}

/** The hash of each record as it stands in the package, nothing in it put right. */
function sentOf(data: Buffer): Map<string, string> {
  const out = new Map<string, string>();
  for (const r of JSON.parse(textIn(data, TASK_PACK_RECORDS)) as unknown[]) if (isObj(r) && typeof r.id === "string") out.set(clean(r.id), sha256(stringifyCanonical(r)));
  return out;
}

const badRecord = (r: Obj, what: string) => badPack(typeof r.id === "string" ? r.id.slice(0, 20) : TASK_PACK_RECORDS, what);

/**
 * The records of a package or a result as this strom takes them, by their IDs, their links not yet cut: each valid, by
 * the rules it went out by. `foreign`: whether a number cannot be of a record (of a fact of one) of this file.
 */
export function takenRecords(data: Buffer, m: { records: { count: number; sha256: string }; schema: number }, audience: Audience, leftOut: Set<string>, foreign: (id: string, of?: string) => boolean): Map<string, AnyRecord> {
  if (sha256(data) !== m.records.sha256) throw badPack(TASK_PACK_RECORDS, `${TASK_PACK_RECORDS} is not the one the manifest names`);
  const all = jsonIn(data, TASK_PACK_RECORDS);
  if (!Array.isArray(all) || all.length !== m.records.count) throw badPack(TASK_PACK_RECORDS, "not as many records as the manifest says");
  const out = new Map<string, AnyRecord>();
  const facts = new Set<string>();
  for (const r of recordsFrom(all, m.schema)) {
    if (!isObj(r)) throw badPack(TASK_PACK_RECORDS, "a record that is none");
    if (typeof r.type !== "string" || !Object.hasOwn(RECORD_TYPES, r.type)) {
      leftOut.add(typeof r.type === "string" ? r.type.slice(0, 40) : "?");
      continue;
    }
    const wrong = validateRecord(r)[0];
    if (wrong) throw badRecord(r, `${String(r.id)}: ${wrong.path} ${wrong.message}`);
    const was = r as unknown as AnyRecord;
    if (out.has(was.id)) throw badRecord(r, `${was.id} is in it twice`);
    if (foreign(was.id)) throw badRecord(r, `${was.id} is a number that cannot be in it`);
    for (const id of factIds(was)) {
      if (facts.has(id) || foreign(id, was.id)) throw badRecord(r, `the fact ${id} of ${was.id} has a number that is another's`);
      facts.add(id);
    }
    const record = takenRecord(was, audience, leftOut);
    if (record) out.set(record.id, record);
  }
  return out;
}

/** One record as reading takes it: by the rules it went out by, what is not taken said in `leftOut`. */
export function takenRecord(was: AnyRecord, audience: Audience, leftOut: Set<string>): AnyRecord | undefined {
  notTaken(was, FIELDS[was.type] as Table, audience, was.type, leftOut);
  const { record } = outgoing(was, audience, NOBODY);
  if (!record) return void leftOut.add(was.type);
  // set by the cut, not by the rules (taskcut.ts)
  if (record.type === "search" && was.type === "search" && was.task) record.task = was.task;
  if (record.type === "task" && was.type === "task" && was.research) record.research = was.research;
  if (record.type === "research") record.notes ??= [];
  return record;
}

/** The records with no link to one that is not in `there`; each valid without them. */
export function linkedWithin(records: Iterable<AnyRecord>, there: ReadonlyMap<string, AnyRecord>): AnyRecord[] {
  const out = [...records].map((r) => within(r, there, () => undefined));
  for (const r of out) {
    const wrong = validateRecord(r)[0];
    if (wrong) throw badRecord(r as unknown as Obj, `${r.id}: ${wrong.path} ${wrong.message}`);
  }
  return out;
}

function recordsOf(data: Buffer, m: TaskPackManifest, audience: Audience, leftOut: Set<string>): AnyRecord[] {
  // the numbers from ids.from on are of what is found there
  const out = takenRecords(data, m, audience, leftOut, (id) => Number(id.slice(1)) >= m.ids.from);
  const records = linkedWithin(out.values(), out);
  const named = m.tasks?.map((t) => t.id) ?? [m.task];
  const there = records.filter((r) => r.type === "task").map((r) => r.id);
  if (there.length !== named.length || !named.every((id) => there.includes(id))) throw badPack(m.task, named.length > 1 ? "the tasks in it are not those it names" : `the one task in it is not ${m.task}`);
  // each line whose task is in it, never more
  if (records.filter((r) => r.type === "research").length > named.length) throw badPack(TASK_PACK_RECORDS, "more than one research");
  for (const id of [...m.stubs, ...m.hidden]) if (out.get(id)?.type !== "person") throw badPack(id, `${id} is named in the manifest and is not in it`);
  return records;
}

// ----------------------------------------------------------------------------------------------------------- the files

const isMedia = (r: AnyRecord): r is Media | Input => r.type === "media" || r.type === "input";
const MEDIA_FILE = /^media\/([0-9a-f]{64})(\.[a-z0-9]{1,5})?$/u;

/** The files the manifest names, each of a record; `absent`: what a record says of a file that did not come. */
export function filesOf(m: Pick<TaskPackManifest, "media">, records: AnyRecord[], names: ReadonlyMap<string, number>, absent: (r: Media | Input) => void): TaskPackFile[] {
  const of = new Map(records.filter(isMedia).map((r) => [r.id, r]));
  const out: TaskPackFile[] = [];
  for (const f of m.media) {
    const r = of.get(f.id);
    const [, sha, ext = ""] = MEDIA_FILE.exec(f.file) ?? [];
    if (!sha || sha !== f.sha256 || (ext && !HANDED_EXT.has(ext))) throw badPack(f.file.slice(0, 80), `${f.file.slice(0, 80)} is no file a package holds`);
    if (!r || r.sha !== f.sha256 || out.some((x) => x.id === f.id)) throw badPack(f.id, `no one record of ${f.id} with this file`);
    if (f.bytes > MAX.image) throw overPack(`${f.id} > ${MAX.image / MB} MB`, `${f.id} is ${f.bytes} bytes`);
    if (names.get(f.file) !== f.bytes) throw badPack(f.id, `the file of ${f.id} is not there whole`);
    out.push({ id: f.id, name: f.file, sha, ext, bytes: f.bytes });
  }
  const known = new Set(out.map((f) => f.name));
  for (const name of names.keys()) if (name.startsWith("media/") && !known.has(name)) throw badPack(name.slice(0, 80), `${name.slice(0, 80)} is named by no record`);
  const here = new Map(out.map((f) => [f.id, f]));
  for (const r of of.values()) {
    const f = here.get(r.id);
    if (!f && r.file) absent(r);
    // kept under the ending it came with
    if (f && (!r.file || ending(r.file) !== f.ext)) r.file = `${r.type === "input" ? "media:" : ""}media/${f.sha.slice(0, 2)}/${f.sha.slice(2, 4)}/${f.sha}${f.ext}`;
  }
  return out;
}

/** A note's path as every system takes it; none: no note a package holds. */
function noteName(name: string): string | undefined {
  const parts = name.slice("texts/".length).split("/");
  if (!/\.(?:md|txt)$/iu.test(name) || parts.some((p) => !p || p.startsWith("."))) return undefined;
  const fits = (p: string) => p.replace(/[<>:"|?*]/gu, " ").replace(/\s+/gu, " ").trim().replace(/[. ]+$/u, "").replace(/^(con|prn|aux|nul|com\d|lpt\d)(?=\.|$)/iu, "$1-1");
  const out = parts.map(fits);
  return out.every(Boolean) ? out.join("/") : undefined;
}

export function notesIn(box: Box, m: Pick<TaskPackManifest, "texts">, audience: Audience, leftOut: Set<string>): { name: string; text: string }[] {
  const out = new Map<string, string>();
  const named = new Set((m.texts ?? []).map((t) => t.replace(/\\/gu, "/").normalize("NFC")));
  for (const e of box.entries) {
    if (!e.name.startsWith("texts/")) continue;
    // for another person none goes
    if (audience === "other" || !named.has(e.name.normalize("NFC"))) {
      leftOut.add(e.name);
      continue;
    }
    const name = noteName(e.name);
    if (!name) throw badPack(e.name, `${e.name} is no note`);
    if (e.size > MB) throw overPack(`${e.name} > 1 MB`, `${e.name} is ${e.size} bytes`);
    // two names one system takes for one
    let at = name;
    for (let n = 2; [...out.keys()].some((k) => k.toLowerCase() === at.toLowerCase()); n++) at = name.replace(/(\.[^./]+)$/u, ` (${n})$1`);
    out.set(at, clean(textIn(box.read(e.name), e.name)));
  }
  return [...out].map(([name, text]) => ({ name, text }));
}

// ----------------------------------------------------------------------------------------------------------- the whole

/** A file of the box that must be there and within its limit. */
export function partOf(box: Box, name: string, max: number): Buffer {
  const n = box.entries.find((e) => e.name === name)?.size;
  if (n === undefined) throw badPack(name, `no ${name}`);
  if (n > max) throw overPack(`${name} > ${max / MB} MB`, `${name} is ${n} bytes`);
  return box.read(name);
}

/** A file by its hash, refused when it is another one by now. */
export function fileIn(box: Box, f: TaskPackFile): Buffer {
  const data = box.read(f.name);
  if (data.length !== f.bytes || sha256(data) !== f.sha) throw badPack(f.id, `the file of ${f.id} is not the one its record names`);
  return data;
}

/** Every file checked by its hash, its record told what it is by what it holds. */
export function checkFiles(box: Box, files: readonly TaskPackFile[], records: readonly AnyRecord[]): void {
  const heads = new Map<string, Buffer>();
  for (const f of files) {
    if (!heads.has(f.name)) heads.set(f.name, Buffer.from(fileIn(box, f).subarray(0, 16)));
    const r = records.find((x) => x.id === f.id) as Media | Input;
    r.mime = mimeOfForeign(heads.get(f.name)!, f.ext, r.mime ?? "");
    r.size = f.bytes;
  }
}

/** What was not taken as lines fit to be shown; a file no part of it names is one of them. */
export function saidLeftOut(box: Box, leftOut: Set<string>): string[] {
  for (const e of box.entries)
    if (![TASK_PACK_MANIFEST, TASK_PACK_RECORDS, TASK_PACK_README].includes(e.name) && !/^(?:media|texts)\//u.test(e.name)) leftOut.add(e.name);
  return [...new Set([...leftOut].map((s) => clipText(oneLineName(s, 200), 80).text))].filter(Boolean).sort().slice(0, 100);
}

/** The package of a task, checked whole (above); refused with why, nothing written. */
export function readTaskPack(src: string): OpenedPack {
  const file = path.basename(src);
  try {
    const box = boxOf(src);
    const names = new Map(box.entries.map((e) => [e.name, e.size]));
    const leftOut = new Set<string>();
    const manifest = manifestOf(partOf(box, TASK_PACK_MANIFEST, MAX.manifest), leftOut);
    const audience: Audience = manifest.handover.for === "own" ? "own" : "other";
    const data = partOf(box, TASK_PACK_RECORDS, MAX.records);
    const records = recordsOf(data, manifest, audience, leftOut);
    const files = filesOf(manifest, records, names, (r) => {
      throw badPack(r.id, `the file of ${r.id} did not come`);
    });
    checkFiles(box, files, records);
    const notes = notesIn(box, manifest, audience, leftOut);
    return {
      manifest, audience, records, task: records.find((r) => r.id === manifest.task) as Task, tasks: (manifest.tasks?.map((t) => t.id) ?? [manifest.task]).map((id) => records.find((r) => r.id === id) as Task), files, notes, sent: sentOf(data), leftOut: saidLeftOut(box, leftOut),
      read(f) {
        try {
          return fileIn(box, f);
        } catch (e) {
          throw asRefusal(e, f.id);
        }
      },
    };
  } catch (e) {
    throw asRefusal(e, file);
  }
}
