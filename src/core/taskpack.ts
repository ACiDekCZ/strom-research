// The package of a task handed over (spec 201 U2b, K1.3, K1.4, K3.7): one ZIP file with the records its work needs
// (core/taskcut.ts), their images and two words on what it is. What it says before it is written is packTask, the file
// itself writeTaskPack: written under another name beside it, renamed when whole, then the task handed over — any
// failure on the way leaves neither the file nor the state.
//
//   strom-task.json      the manifest (TaskPackManifest)
//   records.json         the records in the canonical form, each once, by type and number: the same research gives the
//                        same bytes
//   media/<sha256>.<ext> the images and the materials, by their content — never the name they had
//   texts/<path>         the person's own computer alone: the notes kept beside its sources (their path under notes/)
//   README.txt           what it is and how it is opened
//
// Whom it is from (`from`) is what the person handing it over lets it say — the research's name unless they name another
// or none. Never in it: the seal's key, logins, leaves given to archives, settings, the history, the log of operations, a
// path of the disk, the research's ID, whom it goes to.
//
// THE VERSIONS (K3.7) — three numbers, never mixed:
//   format  the shape of this file (what stands above and the manifest)
//   schema  the shape of the records (SCHEMA_VERSION; its migrations are core/migrate.ts)
//   strom   for a person to read; nothing is decided by it
// What raises which:
//   - a new optional field of the manifest, a new kind of file a reader may leave out: nothing. An older reader says what
//     it left out.
//   - a field or a file without which an older reader would understand the package WRONG, a changed meaning, one gone:
//     format AND minFormat, both to the new number.
//   - a change an older reader still reads rightly, only poorer: format alone; minFormat stays.
//   - a new kind of package (an encrypted one): its word in `needs`; "tasks" is several tasks in one file (`tasks`), a
//     package of one task is written as before it. A reader that does not know a word of
//     `needs` refuses the package and names strom update, so one of a later strom is never opened as something else.
//   - `accepts` says what the one who handed it over reads back: the result is written in the newest format both know.
//   - the result (core/taskresult.ts) has formats of its own (TASK_RESULT_FORMATS: read, the last one written), raised by
//     the same rules. Its records are always of this strom's schema: a SCHEMA_VERSION raised past the `accepts` of
//     packages already out is to turn them into the older one in that very commit (test/cli/task-return.test.ts).
// Every format once released is read for ever. test/fixtures/task-pack/format-<n>/ holds a package of each, never made
// anew after its release; test/cli/task-pack.test.ts fails when what is written has another shape under the same number.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import type { AnyRecord, Input, Source, Task } from "./model.ts";
import { SCHEMA_VERSION, TASK_PACK_IDS_FROM } from "./model.ts";
import { StromError, UsageError } from "./errors.ts";
import { assertHandable, handTasks } from "./handover.ts";
import { ownText, type Audience, type Living } from "./handfields.ts";
import { headImages } from "./readings.ts";
import { idOrder } from "./idorder.ts";
import { readFileRetrying, removeRetrying, renameRetrying, stringifyCanonical } from "./json.ts";
import { cutTasks, type CutFile, type TaskCut } from "./taskcut.ts";
import { leftovers, NOTE_KIND, sentences, textKey, textsOf, type Leftovers, type OutText } from "./tasktexts.ts";
import { VERSION, type Tree } from "./tree.ts";
import { ZipWriter, type ZipLimits } from "./zip.ts";

export const TASK_PACK_KIND = "strom-task-pack";
export const TASK_RESULT_KIND = "strom-task-result";
export const TASK_PACK_MANIFEST = "strom-task.json";
export const TASK_PACK_RECORDS = "records.json";
export const TASK_PACK_README = "README.txt";
/** The format written, and the oldest reader that understands it (above: what raises which). */
export const TASK_PACK_FORMAT = 1;
export const TASK_PACK_MIN_FORMAT = 1;
/** The formats of a result this strom reads back: the oldest and the newest. */
export const TASK_RESULT_FORMATS: readonly [number, number] = [1, 1];
/** Records made there are numbered from here: never a number of the research it came from. */
export { TASK_PACK_IDS_FROM };

const MB = 1024 * 1024;
/** The most a package holds; a reader refuses more before it unpacks anything. */
export const TASK_PACK_LIMITS = { manifest: MB, records: 50 * MB, count: 5000, images: 2000, image: 100 * MB, total: 1024 * MB, files: 2500, name: 200 } as const;

export interface TaskPackManifest {
  kind: typeof TASK_PACK_KIND;
  format: number;
  minFormat: number;
  /** What a reader has to know to read it; a word it does not know: refused. */
  needs: string[];
  /** What the one who handed it over reads back. */
  accepts: { format: [number, number]; schema: number };
  /** The schema of the records. */
  schema: number;
  strom: string;
  created: string;
  lang: string;
  /** Its number, the word that proves a result is of it, for whom it is, whether the living are protected in it. */
  handover: { id: string; token: string; for: "person" | "own"; protected: boolean };
  task: string;
  title: string;
  /** Several tasks in one file (`needs`: NEEDS_TASKS): all of them, the one of `task` first; none: that one alone. */
  tasks?: { id: string; title: string }[];
  ids: { from: number };
  /** People of whom only the name goes, and the living of whom nothing does. */
  stubs: string[];
  hidden: string[];
  records: { count: number; sha256: string };
  media: { id: string; file: string; sha256: string; bytes: number; mime: string }[];
  /** The notes under texts/; the person's own computer alone. */
  texts?: string[];
  /** Whom it is from, as its sender lets it say; none: not said. A reader before it was kept only lists it as left out. */
  from?: string;
}

export interface PackOptions {
  audience: Audience;
  with?: readonly string[];
  without?: readonly string[];
  /** The texts that stay here (core/tasktexts.ts textKey). */
  drop?: readonly string[];
  shared?: string;
  living?: Living;
  cut?: TaskCut;
}

/** The word of `needs` of a package or a result of several tasks: a reader that knows one task only refuses it. */
export const NEEDS_TASKS = "tasks";

/** What would go, before anything is written: the preview shows it, writeTaskPack writes it. */
export interface TaskPack {
  audience: Audience;
  cut: TaskCut;
  /** The bytes of records.json. */
  records: string;
  /** The notes of the person's own computer, their path under notes/. */
  notes: { name: string; text: string }[];
  /** Every text of the records that goes out. */
  texts: OutText[];
  /** Where a living person may still be named (for another person). */
  names: Leftovers;
  /** About how big the file is. */
  bytes: number;
  /** What it has too much of (the limits above); none: it can be written. */
  over?: { what: keyof typeof TASK_PACK_LIMITS; is: number; max: number };
}

/** What of a package a program of the system may unpack or pack anew: never more than this of its list, never packed so small. */
export const TASK_PACK_ZIP: ZipLimits = { files: TASK_PACK_LIMITS.files, total: TASK_PACK_LIMITS.total, list: 4 * MB, name: TASK_PACK_LIMITS.name, ratio: 200 };

export const sha256 = (data: string | Buffer): string => crypto.createHash("sha256").update(data).digest("hex");
export const mediaName = (f: Pick<CutFile, "sha" | "ext">): string => `media/${f.sha}${f.ext}`;

/** What of the research goes with a task, or with several as one file, as it goes: read only. */
export function packTask(tree: Tree, taskId: string | readonly string[], o: PackOptions): TaskPack {
  const cut = o.cut ?? cutTasks(tree, typeof taskId === "string" ? [taskId] : taskId, o);
  // a material registered before strom kept the hash of its content: known by it from here on
  for (const f of cut.files) {
    if (f.sha) continue;
    f.sha = sha256(readFileRetrying(f.file));
    const r = cut.records.find((x) => x.id === f.id) as Input | undefined;
    if (r) Object.assign(r, { sha: f.sha, file: `media:media/${f.sha.slice(0, 2)}/${f.sha.slice(2, 4)}/${f.sha}${f.ext}` });
  }
  const records = stringifyCanonical(cut.records);
  const texts = textsOf(cut.records);
  const notes = o.audience === "own"
    ? notesOf(tree, { images: new Set(cut.files.map((f) => f.id)), named: new Set([...cut.tasks.map((t) => t.id), ...cut.records.filter((r): r is Source => r.type === "source").map((r) => r.id)]), living: cut.living })
      .filter((n) => !o.drop?.includes(textKey(NOTE_KIND, n.name, n.text)))
    : [];
  const files = new Map(cut.files.map((f) => [mediaName(f), f]));
  const recordBytes = Buffer.byteLength(records);
  const noteBytes = notes.reduce((n, t) => n + Buffer.byteLength(t.text), 0);
  const mediaBytes = [...files.values()].reduce((n, f) => n + f.bytes, 0);
  const biggest = cut.files.reduce((n, f) => Math.max(n, f.bytes), 0);
  const is: [keyof typeof TASK_PACK_LIMITS, number][] = [
    ["count", cut.records.length], ["records", recordBytes], ["images", files.size], ["image", biggest], ["files", files.size + notes.length + 3],
    ["total", mediaBytes + recordBytes + noteBytes + TASK_PACK_LIMITS.manifest],
  ];
  const over = is.find(([what, n]) => n > TASK_PACK_LIMITS[what]);
  return {
    audience: o.audience, cut, records, notes, texts,
    names: o.audience === "other" ? leftovers(tree, texts, cut.living) : { names: [], surnames: [], phones: [] },
    bytes: mediaBytes + zlib.deflateRawSync(records).length + noteBytes,
    ...(over ? { over: { what: over[0], is: over[1], max: TASK_PACK_LIMITS[over[0]] } } : {}),
  };
}

/** The texts a person reads through before they go. */
export const textsToRead = (p: TaskPack): OutText[] => sentences(p.texts);

/** The images and materials that weigh the most, heaviest first. */
export const heaviest = (p: TaskPack, n = 5): CutFile[] => [...p.cut.files].sort((a, b) => b.bytes - a.bytes || idOrder(a.id, b.id)).slice(0, n);

const NOTE = /\.(?:md|txt)$/iu;
const NOTE_MAX = MB;
const NUMBERS = /(?<![\p{L}\p{M}\p{N}])[ST]\d{4,}(?![\p{L}\p{M}\p{N}])/gu;

/**
 * The notes kept beside the records that belong to what goes: a reader's report of one of `images`, and a note that
 * names the task or a source of `named`. Without what is of this computer.
 */
export function notesOf(tree: Tree, { images, named, living }: { images: ReadonlySet<string>; named: ReadonlySet<string>; living: Living }): { name: string; text: string }[] {
  const root = path.join(tree.root, "notes");
  const out: { name: string; text: string }[] = [];
  const walk = (rel: string): void => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(path.join(root, ...rel.split("/").filter(Boolean)), { withFileTypes: true });
    } catch {
      return; // no notes kept
    }
    for (const e of entries.sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const at = rel ? `${rel}/${e.name}` : e.name;
      if (e.name.startsWith(".")) continue;
      // the lists of the research are not its sources'
      if (e.isDirectory()) at !== "lists" && walk(at);
      else if (e.isFile() && NOTE.test(e.name) && at.length <= TASK_PACK_LIMITS.name - 6) {
        const file = path.join(root, ...at.split("/"));
        if (fs.statSync(file).size > NOTE_MAX) continue;
        const text = readFileRetrying(file).toString("utf8");
        const its = at.startsWith("readings/") ? headImages(text.split(/^##\s/mu)[0]!).some((i) => images.has(i.id)) : (text.match(NUMBERS) ?? []).some((id) => named.has(id));
        // one end of line, whatever a program of Windows wrote: the same note gives the same bytes
        if (its) out.push({ name: at.normalize("NFC"), text: ownText(text.replace(/\r\n?/gu, "\n"), living) });
      }
    }
  };
  walk("");
  return out;
}

/** Every entry of the same package has the same time: when it was made is said by its manifest alone. */
const ENTRY_TIME = { mtime: new Date(2020, 0, 1), mode: 0o644 };

/** What a package or a result holds, as it is written. */
export interface PackParts {
  readme: string;
  manifest: object;
  records: string;
  notes: readonly { name: string; text: string }[];
  files: readonly CutFile[];
}

/**
 * The file of a package or a result, whole or not at all; one that is there is never written over. An image that is not
 * what its record says is refused by `damaged`.
 */
export function writeZip(out: string, p: PackParts, damaged: (f: CutFile) => Error): void {
  const part = halfOf(out);
  writeHalf(part, p, damaged);
  settleHalf(part, out);
}

/** Beside the file, under another name: a half of it is never taken for a package. */
export const halfOf = (out: string): string => path.join(path.dirname(out), `.${crypto.randomBytes(6).toString("hex")}.strom-part`);

/** The file whole under its other name, nothing of it left on a failure. `at`: before each image, and once all are in. */
export function writeHalf(part: string, p: PackParts, damaged: (f: CutFile) => Error, at: (done: number, total: number) => void = () => {}): void {
  const zip = new ZipWriter(part);
  try {
    const text = (name: string, s: string) => zip.add(name, Buffer.from(s, "utf8"), ENTRY_TIME);
    // CRLF: Notepad of an older Windows shows it right too
    text(TASK_PACK_README, p.readme.replace(/\r?\n/gu, "\r\n"));
    text(TASK_PACK_MANIFEST, stringifyCanonical(p.manifest));
    text(TASK_PACK_RECORDS, p.records);
    for (const n of p.notes) text(`texts/${n.name}`, n.text);
    const files = new Map(p.files.map((f) => [mediaName(f), f]));
    let done = 0;
    for (const [name, f] of files) {
      at(done++, files.size);
      const data = readFileRetrying(f.file);
      // another file under its name, or one a disk damaged, never goes out as the image it is not
      if (sha256(data) !== f.sha || data.length !== f.bytes) throw damaged(f);
      zip.add(name, data, ENTRY_TIME);
    }
    at(done, files.size);
    zip.close();
  } catch (e) {
    zip.abort();
    throw e;
  }
}

/** The whole file under its own name. */
export function settleHalf(part: string, out: string): void {
  try {
    if (fs.existsSync(out)) throw fileThere(out);
    renameRetrying(part, out);
  } catch (e) {
    fs.rmSync(part, { force: true });
    throw e;
  }
}

export interface WriteOptions {
  to: string;
  /** Whom the file says it is from (core/handfile.ts fromNameOf); empty: nobody. */
  from?: string;
  /** What README.txt says. */
  readme: string;
  /** The commit of the hand-over (cli/commit.ts); it throws: neither the file nor the state stays. */
  commit: () => void;
}

/** The manifest of a package, with a number and a word of its own. */
export function manifestOf(tree: Tree, p: TaskPack, from?: string, id: string = crypto.randomUUID()): TaskPackManifest {
  const { cut } = p;
  return {
    kind: TASK_PACK_KIND, format: TASK_PACK_FORMAT, minFormat: TASK_PACK_MIN_FORMAT, needs: cut.tasks.length > 1 ? [NEEDS_TASKS] : [],
    accepts: { format: [...TASK_RESULT_FORMATS], schema: SCHEMA_VERSION },
    schema: SCHEMA_VERSION, strom: VERSION, created: new Date().toISOString(), lang: tree.lang,
    handover: { id, token: crypto.randomBytes(32).toString("base64url"), for: p.audience === "own" ? "own" : "person", protected: p.audience === "other" },
    task: cut.task.id, title: cut.task.what,
    ...(cut.tasks.length > 1 ? { tasks: cut.tasks.map((t) => ({ id: t.id, title: t.what })) } : {}),
    ids: { from: TASK_PACK_IDS_FROM },
    stubs: cut.stubs, hidden: cut.hidden,
    records: { count: cut.records.length, sha256: sha256(p.records) },
    media: cut.files.map((f) => ({ id: f.id, file: mediaName(f), sha256: f.sha, bytes: f.bytes, mime: f.mime })),
    ...(p.notes.length ? { texts: p.notes.map((n) => `texts/${n.name}`) } : {}),
    ...(from ? { from } : {}),
  };
}

/** An image that is not what its record says. */
export const damagedImage = (task: string) => (f: CutFile): Error =>
  new StromError(`${f.id} on the disk is not the image its record says`, {
    hint: `leave it here: --without ${f.id} — what is wrong with it: strom check`,
    code: "task.hand-image",
    params: { task, id: f.id },
  });

/** The tasks handed over as their package says it, the first of them given back; `again`: in place of that hand-over. The caller commits. */
export function handPack(tree: Tree, p: TaskPack, m: TaskPackManifest, o: { to: string; again?: string }): Task {
  const { cut } = p;
  return handTasks(tree, cut.tasks.map((t) => ({ id: t.id, whatOut: t.what })), {
    to: o.to, ...(p.audience === "own" ? { own: true } : {}), id: m.handover.id,
    sent: Object.fromEntries(cut.records.filter((r: AnyRecord) => r.type === "person").map((r) => [r.id, sha256(stringifyCanonical(r))])),
    schema: SCHEMA_VERSION, pack: m.records.sha256, hidden: cut.hidden, files: cut.files.map((f) => f.id), token: sha256(m.handover.token),
    ...(m.from ? { fromName: m.from } : {}), ...(cut.dropped.length ? { dropped: cut.dropped } : {}), ...(o.again ? { again: o.again } : {}),
  })[0]!;
}

/**
 * Write the package and hand the task over (all of them), as one: `out` must not be there. The caller holds what a failure takes
 * back of the records (a writing command is a transaction); the file is taken back here.
 */
export function writeTaskPack(tree: Tree, p: TaskPack, out: string, o: WriteOptions): { file: string; bytes: number; manifest: TaskPackManifest; task: Task } {
  return tree.withTreeLock(() => {
    const { cut } = p;
    for (const t of cut.tasks) assertHandable(tree.get<Task>(t.id)!);
    if (p.over) throw overError(p);
    if (fs.existsSync(out)) throw fileThere(out);
    const manifest = manifestOf(tree, p, o.from);
    writeZip(out, { readme: o.readme, manifest, records: p.records, notes: p.notes, files: cut.files }, damagedImage(cut.task.id));
    try {
      const task = handPack(tree, p, manifest, o);
      o.commit();
      return { file: out, bytes: fs.statSync(out).size, manifest, task };
    } catch (e) {
      try {
        removeRetrying(out);
      } catch {
        // held by another program: what is said is why the task was not handed over
      }
      throw e;
    }
  });
}

/** The person's file of the same name is never written over. */
export function fileThere(file: string): UsageError {
  return new UsageError(`${file} is there already`, { hint: "another --out, or without it", code: "task.hand-file", params: { file } });
}

/** Too much for one package, and what weighs the most in it. */
export function overError(p: TaskPack): UsageError {
  const { what, is, max } = p.over!;
  const counted = what === "count" || what === "images" || what === "files";
  const size = (n: number) => (counted ? String(n) : `${Math.ceil(n / MB)} MB`);
  // fewer images help a package too big or of too many of them, never one of too many records
  const heavy = what === "count" || what === "records" ? "" : heaviest(p, 3).map((f) => `--without ${f.id}`).join(" ");
  return new UsageError(`the package of ${p.cut.task.id} would be over what one may hold (${what}: ${size(is)}, at most ${size(max)})`, {
    ...(heavy ? { hint: `leave the heaviest images here: ${heavy}` } : {}),
    code: "task.hand-big",
    ...(counted ? { textCode: "task.hand-big.count" } : {}),
    hintCode: "task.hand-big",
    params: { task: p.cut.task.id, is: size(is), max: size(max), images: heavy },
  });
}
