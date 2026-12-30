// A batch of material from the Strom app (the app's ZADANI_VYZKUM_app-vstup-dat.md, step C2): many files at once — a
// folder, a ZIP, a box of the family's papers — sent through the bridge one by one (PUT /media/<sha256> with
// X-Strom-Batch and X-Strom-Path), kept like any original (the shared media store, never git), and sorted later by the
// agent: when the app says the batch is whole (POST /batch/<id>/done), or a day after its last file, it becomes intake
// tasks of some 25 files each, by the folders the files came in. What a batch is lives in .strom/batches/<id>.json
// (the tree's working folder, not its data); its inputs carry the batch and their path in it.

import fs from "node:fs";
import path from "node:path";
import { REGIONS_ORIGIN, type Input, type Person, type Session, type Task } from "./model.ts";
import { create, update } from "./records.ts";
import { makeNote } from "./actions.ts";
import { phrase } from "./phrases.ts";
import { actsAsArchive } from "./state.ts";
import { UsageError } from "./errors.ts";
import type { Env } from "./paths.ts";
import type { Tree } from "./tree.ts";
import { costPartial, sessionCost } from "./session.ts";
import { listSorts } from "./sort.ts";
import { autoFind, framesToAsk, REGIONS_TASK_FILES } from "./regions.ts";
import { withRegions, type SortWhat } from "./sortwhat.ts";
import { Settings } from "./config.ts";
import { writeInto } from "./inside.ts";

/**
 * A file of the material sorted already for sorting's sake: one that is a house's (Input.houses: a photo of it, its
 * plan, any file of it, with no person or with one — "a house is enough") and one the person said not to sort
 * (Input.noSort). No agent is sent it to sort, nor is it counted as waiting (materialWaiting) — as the Strom app counts
 * it (1216, the app's 188). One the person picks is sorted as any (strom material sort I…).
 */
export const notToSort = (i: Pick<Input, "houses" | "noSort">): boolean => !!i.houses?.length || !!i.noSort;

/** A batch's mark, as the app makes it (a UUID, or letters, digits and "-"). */
export const BATCH_ID = /^[A-Za-z0-9-]{8,64}$/;
/** Where tasks to sort a batch come from. */
export const APP_BATCH_ORIGIN = "app:batch";
/** About so many files one sorting task takes (one session reads them). */
export const BATCH_TASK_FILES = 25;
/** A batch nobody said is whole is closed with what came, so long after its last file. */
export const BATCH_IDLE_MS = 24 * 60 * 60_000;
/** A batch from a phone, so long after its last file (a phone's page is closed without handing it over easily). */
export const PHONE_BATCH_IDLE_MS = 60 * 60_000;
/** More images than this in one folder of a batch look like the scans of a book. */
const BOOK_IMAGES = 20;

export function batchLimits(env: Env): { files: number; bytes: number } {
  const n = (v: string | undefined, d: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  return { files: n(env.STROM_BATCH_MAX_FILES, 5000), bytes: n(env.STROM_BATCH_MAX_BYTES, 20 * 1024 ** 3) };
}

export interface Batch {
  id: string;
  name?: string;
  /** The people the app said it is all of. */
  persons?: string[];
  created: string;
  updated: string;
  /** When it was closed: said whole by the app, or after a day without a file. */
  done?: string;
  /** "app": the app said it is whole; "idle": closed after a day. */
  closed?: "app" | "idle";
  /** How many files the app said it sends. */
  expected?: number;
  inputs: string[];
  /** Files the research had already (by content). */
  known: string[];
  bytes: number;
  /** Files not taken: their path in the batch and why. */
  refused: { path: string; why: string }[];
  /** ZIP files inside a ZIP: said, not unpacked. */
  nested: string[];
  tasks?: string[];
  /**
   * false: closed without sorting tasks — intake.auto off, or the app said not to sort it (spec 130); its files wait in
   * the material unsorted. Unset: sorted as it was closed (a batch an older strom closed).
   */
  sort?: boolean;
  /**
   * What the person asked its sorting to look for (spec 199, feature batch.what): kept whenever said, for a later
   * sorting too. Unset: as the research's regions.auto says when it is sorted.
   */
  what?: SortWhat[];
  /** The user's note to the whole batch (the app's "Note for the research"): told in each of its tasks. */
  note?: string;
  /** Where it came from: a phone (strom phone); none: the Strom app. */
  from?: "phone";
  /** The batch a phone's files go on in once this one was closed (a file of its queue never refused for that). */
  next?: string;
  /** What became of each file the bridge queued (PUT with Prefer: respond-async), as it was taken: said when it is closed. */
  taken?: BatchTaken[];
}

/** What became of one queued file (strom media queued, strom input batch done). */
export interface BatchTaken {
  sha: string;
  /** Its path in the batch. */
  path?: string;
  batch?: string;
  /** The input it became… */
  input?: string;
  /** …or what the research had of it already… */
  known?: string;
  /** …or why it was not taken (its code and the text). */
  refused?: { code: string; why: string };
  /** A ZIP of the batch: what each file in it became. */
  zip?: { name: string; files: number; inputs: string[]; known: string[]; refused: { path: string; why: string }[]; nested: string[] };
  /** Material of people: what was added to what the research had (its people, the note, its couples)… */
  added?: { persons: string[]; note: boolean; families?: string[] };
  /** …and its intake task. */
  task?: string;
}

const dirOf = (root: string) => path.join(root, ".strom", "batches");
export const batchFileOf = (root: string, id: string): string => fileOf(root, id);
const fileOf = (root: string, id: string) => path.join(dirOf(root), `${id}.json`);

export function readBatch(root: string, id: string): Batch | undefined {
  try {
    return JSON.parse(fs.readFileSync(fileOf(root, id), "utf8")) as Batch;
  } catch {
    return undefined;
  }
}

export function writeBatch(root: string, b: Batch): void {
  fs.mkdirSync(dirOf(root), { recursive: true });
  const f = fileOf(root, b.id);
  writeInto(`${f}.${process.pid}`, JSON.stringify(b, null, 2));
  fs.renameSync(`${f}.${process.pid}`, f);
}

export function listBatches(root: string): Batch[] {
  let names: string[] = [];
  try {
    names = fs.readdirSync(dirOf(root)).filter((n) => n.endsWith(".json"));
  } catch {
    return [];
  }
  return names
    .map((n) => readBatch(root, n.slice(0, -5)))
    .filter((b): b is Batch => !!b)
    .sort((a, b) => a.created.localeCompare(b.created));
}

/** A path in a batch as the app gives it: forward slashes, nothing above it, no hidden parts; undefined when none is left. */
export function batchPath(raw: string | undefined): string | undefined {
  const parts = (raw ?? "")
    .normalize("NFC")
    .replace(/\\/g, "/")
    .split("/")
    .map((p) => p.replace(/[\u0000-\u001f]/g, "").trim())
    .filter((p) => p && p !== "." && p !== "..");
  const out = parts.join("/").slice(0, 500);
  return out || undefined;
}

/** A batch to add to: made at its first file; one closed takes nothing more. */
export function openBatch(root: string, id: string, from?: "phone"): Batch {
  if (!BATCH_ID.test(id)) throw new UsageError(`not a batch: "${id.slice(0, 64)}"`, { code: "batch.bad-id", params: { batch: id.slice(0, 64) } });
  const b = readBatch(root, id);
  if (b?.done) throw new UsageError(`the batch ${id} is closed already`, { hint: "send the rest as a new batch", code: "batch.closed", params: { batch: id } });
  const t = new Date().toISOString();
  return b ?? { id, created: t, updated: t, inputs: [], known: [], bytes: 0, refused: [], nested: [], ...(from ? { from } : {}) };
}

/** What came into a batch, noted (the caller holds the tree lock). */
export function noteBatch(root: string, b: Batch, add: { input?: string; known?: string; bytes?: number; refused?: { path: string; why: string }; nested?: string; taken?: BatchTaken }): Batch {
  const next: Batch = {
    ...b,
    updated: new Date().toISOString(),
    inputs: add.input && !b.inputs.includes(add.input) ? [...b.inputs, add.input] : b.inputs,
    known: add.known && !b.known.includes(add.known) ? [...b.known, add.known] : b.known,
    bytes: b.bytes + (add.bytes ?? 0),
    refused: add.refused ? [...b.refused, add.refused].slice(-500) : b.refused,
    nested: add.nested ? [...b.nested, add.nested].slice(-200) : b.nested,
    // the same file at the same path taken again (its command failed before its commit): said once, as it is now
    ...(add.taken ? { taken: [...(b.taken ?? []).filter((t) => t.sha !== add.taken!.sha || (t.path ?? "") !== (add.taken!.path ?? "")), add.taken] } : {}),
  };
  writeBatch(root, next);
  return next;
}

/** Whether a batch has room for one more file of this size; why not, else undefined. */
export function batchFull(b: Batch, bytes: number, env: Env): string | undefined {
  return batchRoom(b, bytes, env)?.text;
}

/** Why a batch has no room for one more file of this size — the English words and, for the app, its code — else undefined. */
export function batchRoom(b: Batch, bytes: number, env: Env): { text: string; code: string; params: Record<string, string> } | undefined {
  const lim = batchLimits(env);
  if (b.inputs.length + b.known.length >= lim.files) return { text: `the batch has ${lim.files} files already (the most one takes)`, code: "batch.full-files", params: { batch: b.id, files: String(lim.files) } };
  const gb = String(Math.round(lim.bytes / 1024 ** 3));
  if (b.bytes + bytes > lim.bytes) return { text: `the batch would be larger than ${gb} GB (the most one takes)`, code: "batch.full-bytes", params: { batch: b.id, gb } };
  return undefined;
}

/** The folder of a file in its batch that it is sorted with: its first one (a ZIP's: the ZIP and its first one), else none. */
function folderOf(p: string | undefined): string {
  const parts = (p ?? "").split("/");
  if (parts.length < 2) return "";
  return /\.zip$/i.test(parts[0]!) && parts.length > 2 ? `${parts[0]}/${parts[1]}` : parts[0]!;
}

const IMAGE = /^image\//;

/**
 * Close a batch: with sort, its new files become intake tasks of some 25 each, by the folder they came in (the scans of
 * a book — many numbered images of one folder — said so in the task); without, they wait in the material unsorted
 * (spec 130: intake.auto off, the default). In an archive the tasks wait put aside. A batch closed without its tasks is
 * sorted when asked again with sort (the app's choice for this batch). `what`: what its sorting looks for (else as said
 * of it before, else as regions.auto has it) — with regions the photos get their frames in the same tasks, of at most
 * REGIONS_TASK_FILES files; regions alone: finds of its photos, its files unsorted (sort false). The caller holds the
 * tree lock and commits.
 */
export function closeBatch(tree: Tree, id: string, opts: { name?: string | undefined; persons?: string[]; expected?: number | undefined; note?: string | undefined; why: "app" | "idle"; sort: boolean; what?: SortWhat[] | undefined }): Batch & { tasks: string[] } {
  const b = readBatch(tree.root, id);
  if (!b) throw new UsageError(`no batch ${id} here`, { hint: "strom input batch", code: "batch.none", params: { batch: id } });
  if (b.done) {
    const late = b.closed === "idle" && opts.why === "app" && b.from === "phone" ? handOverLate(tree, b, opts) : { ...b, tasks: b.tasks ?? [] };
    // closed unsorted, now asked to sort it: its files still new become its tasks
    if (b.sort !== false) return late;
    const now = { ...late, ...(opts.what ? { what: opts.what } : {}) };
    if (opts.sort) return sortLate(tree, now);
    if (opts.what) writeBatch(tree.root, now);
    return now;
  }
  const what = opts.what ?? b.what;
  const sorts = opts.sort && whatFor(tree, what).includes("data");
  const lang = tree.lang;
  const phone = b.from === "phone";
  const name = opts.name?.trim().slice(0, 120) || b.name || phrase(lang, phone ? "batch.unnamed.phone" : "batch.unnamed");
  const persons = [...new Set([...(b.persons ?? []), ...(opts.persons ?? [])])];
  const note = opts.note?.replace(/[\p{Cc}]/gu, " ").replace(/\s+/gu, " ").trim().slice(0, 500) || b.note;
  const inputs = b.inputs.map((i) => tree.get<Input>(i)).filter((i): i is Input => !!i && !i.retracted && i.state === "new");
  // a house's file, one not to sort (notToSort): never a sorting task's (the batch's note it has as any)
  const tasks = opts.sort ? tasksOf(tree, b, { name, persons, note, inputs: inputs.filter((i) => !notToSort(i)), what }) : [];
  // the user's note to the batch on each of its files too, as theirs (found on Windows: only in the tasks' why)
  if (note && note !== b.note)
    for (const i of inputs)
      if (!i.notes.some((n) => n.text === note))
        update<Input>(tree, i.id, "input", (x) => ({ ...x, notes: [...x.notes, makeNote(tree, note)] }), { op: "input.note", summary: `${i.id}: the batch's note (the Strom app)` });
  const done: Batch = { ...b, name, ...(persons.length ? { persons } : {}), ...(opts.expected ? { expected: opts.expected } : {}), ...(note ? { note } : {}), done: new Date().toISOString(), closed: opts.why, tasks, ...(what ? { what } : {}), ...(sorts ? {} : { sort: false }) };
  writeBatch(tree.root, done);
  return { ...done, tasks };
}

/** A batch closed unsorted, sorted when asked: its files still new (and not sorted by hand) become its tasks. */
function sortLate(tree: Tree, b: Batch): Batch & { tasks: string[] } {
  const inputs = b.inputs.map((i) => tree.get<Input>(i)).filter((i): i is Input => !!i && !i.retracted && i.state === "new" && !i.sorted && !notToSort(i));
  const made = tasksOf(tree, b, { what: b.what, name: b.name ?? phrase(tree.lang, b.from === "phone" ? "batch.unnamed.phone" : "batch.unnamed"), persons: b.persons ?? [], note: b.note, inputs });
  const tasks = [...(b.tasks ?? []), ...made];
  const { sort: _unsorted, ...rest } = b;
  const done: Batch = { ...rest, tasks, ...(whatFor(tree, b.what).includes("data") ? {} : { sort: false }) };
  writeBatch(tree.root, done);
  return { ...done, tasks };
}

/** What the sorting of a batch looks for: as said of it, else data, and regions with regions.auto on. */
export function whatFor(tree: Tree, said: SortWhat[] | undefined): SortWhat[] {
  return said ?? (new Settings(tree.env, {}).regionsAuto(tree.config) ? ["data", "regions"] : ["data"]);
}

interface BatchFiles {
  name: string;
  persons: string[];
  note: string | undefined;
  inputs: Input[];
}

/** The tasks a batch's files get: sorting ones, or — regions alone asked for — finds of its photos. */
function tasksOf(tree: Tree, b: Batch, { what, ...of }: BatchFiles & { what: SortWhat[] | undefined }): string[] {
  const looks = whatFor(tree, what);
  const shared = withRegions(looks) ? new Settings(tree.env, {}).shared()?.value : undefined;
  // the frames alone: every photo of the batch, also one sorted before
  if (!looks.includes("data")) return autoFind(tree, shared, b.inputs.map((i) => tree.get<Input>(i)).filter((i): i is Input => !!i && !i.retracted)).map((t) => t.id);
  return sortingTasks(tree, b, of, new Set(withRegions(looks) ? framesToAsk(tree, shared, of.inputs).map((i) => i.id) : []));
}

/**
 * The sorting tasks of a batch's files: some 25 each, by the folder they came in, in the order they came. `framed`: the
 * photos that get their frames in them too — tasks of fewer files; never the scans of a book.
 */
function sortingTasks(tree: Tree, b: Batch, { name, persons, note, inputs }: BatchFiles, framed: ReadonlySet<string>): string[] {
  const lang = tree.lang;
  const phone = b.from === "phone";
  // by folder, in the order they came; each folder in parts of about 25
  const byFolder = new Map<string, Input[]>();
  for (const i of inputs) byFolder.set(folderOf(i.path), [...(byFolder.get(folderOf(i.path)) ?? []), i]);
  const groups: { folder: string; files: Input[]; book: boolean }[] = [];
  for (const [folder, files] of byFolder) {
    const book = files.filter((i) => IMAGE.test(i.mime ?? "")).length > BOOK_IMAGES && files.filter((i) => /\d/.test(path.basename(i.path ?? i.name))).length > BOOK_IMAGES;
    const parts = Math.ceil(files.length / (!book && files.some((i) => framed.has(i.id)) ? REGIONS_TASK_FILES : BATCH_TASK_FILES));
    const per = Math.ceil(files.length / parts);
    for (let k = 0; k < parts; k++) groups.push({ folder, files: files.slice(k * per, (k + 1) * per), book });
  }
  const who = persons.map((p) => tree.get<Person>(p)).filter((p): p is Person => !!p && !p.retracted);
  const whoText = who.map((p) => `${[p.names[0]?.given, p.names[0]?.surname].filter(Boolean).join(" ")} [${p.id}]`).join(", ");
  const tasks: string[] = [];
  groups.forEach((g, k) => {
    const regions = !g.book && g.files.some((i) => framed.has(i.id));
    const what = phrase(lang, "batch.what", {
      name,
      part: k + 1,
      parts: groups.length,
      count: g.files.length,
      folder: g.folder || phrase(lang, "batch.top"),
      first: g.files[0]!.id,
      last: g.files.at(-1)!.id,
    });
    const t = create<Task>(
      tree,
      "task",
      {
        level: "intake",
        priority: 4,
        what,
        where: g.files.map((i) => i.id),
        why: [phrase(lang, phone ? "batch.why.phone" : "batch.why", { name, who: whoText || phrase(lang, "app.media.nobody") }), g.book ? phrase(lang, "batch.book") : "", note ? phrase(lang, "batch.note", { note }) : ""].filter(Boolean).join(" "),
        doneWhen: [phrase(lang, "batch.done"), regions ? phrase(lang, "task.regions.done") : ""].filter(Boolean).join("; "),
        subject: [...g.files.map((i) => i.id), ...who.map((p) => p.id)],
        state: "open",
        origin: APP_BATCH_ORIGIN,
        ...(regions ? { regions: true } : {}),
      } as never,
      (tid) => `+${tid} task "sort ${g.files.length} file(s) of the batch ${name.slice(0, 40)}"`,
    );
    tasks.push(t.id);
  });
  return tasks;
}

/** How long a batch waits for its next file before it is closed (a phone's an hour, the app's a day). */
export function batchIdleMs(b: Batch, env: Env = {}): number {
  const set = Number(env.STROM_PHONE_BATCH_IDLE_MS);
  return b.from === "phone" ? (Number.isFinite(set) && set > 0 ? set : PHONE_BATCH_IDLE_MS) : BATCH_IDLE_MS;
}

/** Batches nobody said are whole, a day after their last file (a phone's an hour). */
/**
 * A phone's batch closed an hour after its last file and handed over afterwards (its files went on in the next one): the
 * note and the people of the handing over told in its tasks not taken up yet and on its files, as when it is closed.
 */
function handOverLate(tree: Tree, b: Batch, opts: { persons?: string[]; note?: string | undefined }): Batch & { tasks: string[] } {
  const tasks = b.tasks ?? [];
  const persons = (opts.persons ?? []).filter((p) => !(b.persons ?? []).includes(p));
  const note = opts.note?.replace(/[\p{Cc}]/gu, " ").replace(/\s+/gu, " ").trim().slice(0, 500);
  const newNote = note && note !== b.note ? note : undefined;
  if (!persons.length && !newNote) return { ...b, tasks };
  const lang = tree.lang;
  const who = persons.map((p) => tree.get<Person>(p)).filter((p): p is Person => !!p && !p.retracted);
  const whoText = who.map((p) => `${[p.names[0]?.given, p.names[0]?.surname].filter(Boolean).join(" ")} [${p.id}]`).join(", ");
  for (const id of tasks) {
    const t = tree.get<Task>(id);
    if (!t || t.state !== "open") continue;
    const told = [whoText ? phrase(lang, "batch.who", { who: whoText }) : "", newNote ? phrase(lang, "batch.note", { note: newNote }) : ""].filter(Boolean).join(" ");
    update<Task>(tree, id, "task", (x) => ({ ...x, why: [x.why, told].filter(Boolean).join(" "), subject: [...new Set([...(x.subject ?? []), ...who.map((p) => p.id)])] }), { op: "task.edit", summary: `${id}: the batch's note and people (a phone)` });
  }
  if (newNote)
    for (const i of b.inputs.map((x) => tree.get<Input>(x)).filter((x): x is Input => !!x))
      if (!i.notes.some((n) => n.text === newNote))
        update<Input>(tree, i.id, "input", (x) => ({ ...x, notes: [...x.notes, makeNote(tree, newNote)] }), { op: "input.note", summary: `${i.id}: the batch's note (a phone)` });
  const done: Batch = { ...b, ...(persons.length ? { persons: [...(b.persons ?? []), ...persons] } : {}), ...(newNote ? { note: newNote } : {}) };
  writeBatch(tree.root, done);
  return { ...done, tasks };
}

export function idleBatches(root: string, now = Date.now(), env: Env = {}): string[] {
  return listBatches(root)
    .filter((b) => !b.done && now - Date.parse(b.updated) > batchIdleMs(b, env))
    .map((b) => b.id);
}

/**
 * The batch a phone's file goes into: the one it names while open, else the one that took over from it — a batch closed
 * meanwhile (an hour without a file, or handed over) is never an error to a phone's queue: a new one goes on after it,
 * noted in the closed one, so that the same file sent again (its answer lost) comes to the same one. A mark of no batch
 * here yet is that one (made at its first file).
 */
export function phoneBatch(root: string, id: string, fresh: () => string): string {
  let at = id;
  for (let hops = 0; hops < 100; hops++) {
    const b = readBatch(root, at);
    if (!b || !b.done) return at;
    if (b.next) {
      at = b.next;
      continue;
    }
    const next = fresh();
    writeBatch(root, { ...b, next });
    return next;
  }
  return at;
}

/**
 * The files a sort of the material went through to its end (done, its files read: with a proposal or without one) — a
 * file of a batch closed unsorted that the person had sorted in the Strom app (POST /material/sort) or by
 * `strom material sort` is sorted, though nothing of the sort is written into the research. Found when read, from the
 * sorts kept in .strom/sorts, so a research whose app sorted its batches before says so with no change of its data.
 * A sort queued, at work, failed or cancelled sorted nothing.
 */
export function filesSortedBySorts(root: string): Set<string> {
  const out = new Set<string>();
  for (const s of listSorts(root)) if (s.state === "done" && (!s.what || s.what.includes("data"))) for (const id of s.files) out.add(id);
  return out;
}

/**
 * The batches for the app (/status batches): each with how far it is sorted — the last 30 days', and any not sorted yet.
 * A file is sorted when its batch's sorting (strom input sort, a reading, media) moved it on, or a sort of the material
 * went through it to its end (filesSortedBySorts).
 */
export function batchStatus(tree: Tree): Record<string, unknown>[] {
  const month = Date.now() - 30 * 24 * 60 * 60_000;
  // In an archive (or a research waiting for its agent) a batch is kept as it came: nothing sorts it, so it is no
  // batch "waiting to be sorted" — said as `kept`, and gone from the list after a month like a sorted one.
  const kept = actsAsArchive(tree);
  const out: Record<string, unknown>[] = [];
  let bySorts: Set<string> | undefined;
  for (const b of listBatches(tree.root)) {
    // a file deleted for good is no file of the batch any more
    const inputs = b.inputs.map((i) => tree.get<Input>(i)).filter((i): i is Input => !!i && i.retracted?.reason !== "deleted");
    // the sorts are read only when a batch has a file its own sorting did not move on (once for all batches)
    const sorted = inputs.filter((i) => i.sorted || i.state !== "new" || (bySorts ??= filesSortedBySorts(tree.root)).has(i.id)).length;
    if (Date.parse(b.updated) < month && (kept || sorted === inputs.length)) continue;
    const persons = [...new Set(inputs.flatMap((i) => [...(i.persons ?? []), ...(i.sorted?.persons ?? [])]))];
    out.push({
      id: b.id,
      ...(b.name ? { name: b.name } : {}),
      state: b.done ? "closed" : "open",
      at: b.created,
      files: inputs.length,
      known: b.known.length,
      refused: b.refused.length,
      ...(b.nested.length ? { nested: b.nested.length } : {}),
      sorted,
      ...(b.what ? { what: b.what } : {}),
      ...(kept ? { kept: true } : {}),
      persons,
      tasks: b.tasks ?? [],
    });
  }
  return out;
}

/**
 * What sorting a batch costs, for the app to say before it is sent: a task takes about BATCH_TASK_FILES files
 * (REGIONS_TASK_FILES with regions.auto on); what one costs is the research's own past intake sessions (three or more), else a typical one. In an archive (or a research waiting for its agent) nothing is sorted.
 */
export function batchEstimate(tree: Tree): Record<string, unknown> | null {
  if (actsAsArchive(tree)) return null;
  const tasks = new Map(tree.list<Task>("task").map((t) => [t.id, t]));
  const costs = tree
    .list<Session>("session")
    .filter((s) => s.task && tasks.get(s.task)?.level === "intake" && tasks.get(s.task)?.origin !== REGIONS_ORIGIN && !costPartial(s.metrics) && typeof s.metrics?.costUsd === "number")
    .map((s) => sessionCost(s.metrics)!);
  const past = costs.length >= 3;
  const perTask = past ? costs.reduce((a, b) => a + b, 0) / costs.length : 1;
  return { filesPerTask: withRegions(whatFor(tree, undefined)) ? REGIONS_TASK_FILES : BATCH_TASK_FILES, perTask: Math.round(perTask * 100) / 100, currency: "USD", basis: past ? "past" : "typical" };
}
