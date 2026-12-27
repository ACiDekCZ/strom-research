// The result of a task handed over (spec 201 U5, core/taskresult.ts), read by the research it was handed over from. The
// file comes from somebody else: all in it is data, nothing it says of itself is believed before it is checked, and it
// is read by the same rules as a package (core/taskopen.ts: the limits, the versions, each record, each file by its
// hash). In two steps, since how its records are read is decided here, not by the file: the manifest names the
// hand-over (openResult), the task of this research says to whom it went and by which word it is known (handedOver),
// then the records and the files (its `take`). Read only.

import path from "node:path";
import { StromError, UsageError } from "./errors.ts";
import { OFF, type Audience } from "./handfields.ts";
import { HAND_TASKS_MAX, wholeHandover, type Handover } from "./handover.ts";
import { readJsonIfExists } from "./json.ts";
import { SCHEMA_VERSION, type AnyRecord, type Input, type Media, type Task } from "./model.ts";
import {
  asRefusal, badPack, boxOf, checkFiles, fileIn, filesOf, isObj, jsonIn, knownFields, linkedWithin, notesIn, partOf, readable, saidLeftOut, SHA, takenRecords, TASK, texts, told, UUID, whole,
  type Obj, type TaskPackFile,
} from "./taskopen.ts";
import { NEEDS_TASKS, sha256, TASK_PACK_IDS_FROM, TASK_PACK_KIND, TASK_PACK_LIMITS as MAX, TASK_PACK_MANIFEST, TASK_PACK_RECORDS, TASK_RESULT_KIND } from "./taskpack.ts";
import type { TaskResultManifest } from "./taskresult.ts";
import { factIds, typeOfId, type KnownTree, type Tree } from "./tree.ts";

/** A record or a fact found there: its number is its own, not one of this research. */
export const isTheirs = (id: string): boolean => Number(id.slice(1)) >= TASK_PACK_IDS_FROM;

/** What a result brought, checked whole. */
export interface TakenResult {
  /** The new and the changed records, each whole. */
  records: Map<string, AnyRecord>;
  files: TaskPackFile[];
  notes: { name: string; text: string }[];
  leftOut: string[];
  /** Images and files a record names that are not in it. */
  absent: string[];
  read(f: TaskPackFile): Buffer;
}

export interface ResultFile {
  manifest: TaskResultManifest;
  /** The records and the files, by the rules for whom the task went to; `came`: what went with it. */
  take(audience: Audience, came: { has(id: string): boolean }): TakenResult;
}

// --------------------------------------------------------------------------------------------------------- refusals

const AS: Record<string, { code: string; hint: string; text: (detail: string) => string }> = {
  "taskpack.bad": { code: "task.accept-bad", hint: "ask for the file again, sent as a file as it is", text: (d) => `the file is damaged or not one strom made (${d}) — nothing of it was taken` },
  "taskpack.over": { code: "task.accept-over", hint: "ask for the file again, with fewer images", text: (d) => `the file holds more than a result may (${d}) — nothing of it was taken` },
  "taskpack.newer": { code: "task.accept-newer", hint: "strom update, then the same again", text: (d) => `this result is of a newer strom (${d}) — nothing of it was taken` },
};

/** What a package is refused for, said of a result. */
function refusal(e: unknown, what: string): unknown {
  const x = asRefusal(e, what);
  const as = x instanceof StromError && x.code ? AS[x.code] : undefined;
  if (!as) return x;
  const { params, details } = x as StromError;
  return new StromError(as.text(String((details as Obj | undefined)?.detail ?? what)), { hint: as.hint, code: as.code, ...(params ? { params } : {}), ...(details ? { details } : {}) });
}

// ------------------------------------------------------------------------------------------------------ the manifest

const MANIFEST: Record<keyof TaskResultManifest, readonly string[] | undefined> = {
  kind: undefined, format: undefined, minFormat: undefined, needs: undefined, schema: undefined, strom: undefined, created: undefined,
  handover: ["id", "token", "pack", "schema"], result: ["id", "seq", "finished", "summary", "left"], task: undefined, changed: undefined, new: undefined,
  removed: ["id", "of", "reason", "into"], tasks: ["id", "finished", "summary", "left", "n"], of: undefined, leftOut: undefined, records: ["count", "sha256"], media: ["id", "file", "sha256", "bytes", "mime"], texts: undefined,
};
const RECORD_ID = /^[A-Z]\d{4,9}$/u;
const isId = (v: unknown): v is string => typeof v === "string" && RECORD_ID.test(v) && (typeOfId(v) !== undefined || v.startsWith("E"));

/** Of several tasks handed over in one file: which this result is of, said by its `needs` and listed, or neither. */
function severalIn(m: Obj, seq: number, bad: (what: string) => StromError): void {
  const { tasks, of } = m;
  const says = (m.needs as string[]).includes(NEEDS_TASKS);
  if (says !== (tasks !== undefined) || (!says && of !== undefined)) throw bad("tasks");
  if (!says) return;
  if (!Array.isArray(tasks) || !tasks.length || tasks.length > HAND_TASKS_MAX) throw bad("tasks");
  for (const t of tasks)
    if (!isObj(t) || typeof t.id !== "string" || !TASK.test(t.id) || typeof t.finished !== "boolean" || typeof t.summary !== "string" || typeof t.left !== "string" || !whole(t.n, seq) || t.n < 1) throw bad("tasks");
  const ids = new Set((tasks as { id: string }[]).map((t) => t.id));
  if (ids.size !== tasks.length) throw bad("tasks");
  // whose work a record is says only a task of this very result
  if (!isObj(of) || !Object.entries(of).every(([id, x]) => isId(id) && texts(x, (t) => ids.has(t)) && x.length)) throw bad("of");
}

function manifestOf(data: Buffer, leftOut: Set<string>): TaskResultManifest {
  const m = jsonIn(data, TASK_PACK_MANIFEST);
  const bad = (what: string) => badPack(TASK_PACK_MANIFEST, `${TASK_PACK_MANIFEST}: ${what}`);
  if (isObj(m) && m.kind === TASK_PACK_KIND) {
    const task = typeof m.task === "string" && /^T\d{4,9}$/u.test(m.task) ? m.task : "T…";
    throw new UsageError(`this file is a task to work on (${task}), not a result: nothing was taken`, { hint: "strom unpack <file.zip>", code: "task.accept-pack", params: { task } });
  }
  if (!isObj(m) || m.kind !== TASK_RESULT_KIND) throw bad("it does not say it is a result of strom");
  readable(m, bad);
  const { handover: h, result: r, changed, removed } = m;
  if (!isObj(h) || typeof h.id !== "string" || !UUID.test(h.id) || typeof h.token !== "string" || !/^[\w-]{20,200}$/u.test(h.token)) throw bad("handover");
  if (typeof h.pack !== "string" || !SHA.test(h.pack) || !whole(h.schema) || h.schema < 1 || h.schema > SCHEMA_VERSION) throw bad("handover");
  if (!isObj(r) || typeof r.id !== "string" || !UUID.test(r.id) || !whole(r.seq, 1_000_000) || r.seq < 1 || typeof r.finished !== "boolean" || typeof r.summary !== "string" || typeof r.left !== "string") throw bad("result");
  if (typeof m.task !== "string" || !/^T\d{4,9}$/u.test(m.task) || typeof m.created !== "string" || typeof m.strom !== "string") throw bad("the task");
  severalIn(m, r.seq, bad);
  told(m, bad);
  if (!texts(m.new, (s) => isId(s) && isTheirs(s) && !s.startsWith("E")) || new Set(m.new).size !== m.new.length) throw bad("new");
  if (!isObj(changed)) throw bad("changed");
  for (const [id, x] of Object.entries(changed))
    if (!isId(id) || isTheirs(id) || !isObj(x) || typeof x.base !== "string" || !SHA.test(x.base) || (x.sent !== undefined && (typeof x.sent !== "string" || !SHA.test(x.sent)))) throw bad("changed");
  if (!Array.isArray(removed) || removed.length > MAX.count * 20) throw bad("removed");
  for (const x of removed) if (!isObj(x) || !isId(x.id) || typeof x.reason !== "string" || (x.of !== undefined && !isId(x.of)) || (x.into !== undefined && !isId(x.into))) throw bad("removed");
  if (m.leftOut !== undefined && !texts(m.leftOut, () => true)) throw bad("leftOut");
  return knownFields(m, MANIFEST, leftOut) as unknown as TaskResultManifest;
}

// ------------------------------------------------------------------------------------------------------- the records

/** The images and the materials something names. */
function filesIn(v: unknown, out: Set<string>): void {
  if (typeof v === "string") return void (/^[MI]\d{4,9}$/u.test(v) && out.add(v));
  if (Array.isArray(v)) return v.forEach((x) => filesIn(x, out));
  if (v && typeof v === "object") for (const x of Object.values(v)) filesIn(x, out);
}

/** The result of a task, its manifest checked; the rest by whom the task went to (`take`). Refused with why, nothing written. */
export function openResult(src: string): ResultFile {
  const name = path.basename(src);
  try {
    const box = boxOf(src);
    const leftOut = new Set<string>();
    const manifest = manifestOf(partOf(box, TASK_PACK_MANIFEST, MAX.manifest), leftOut);
    const take: ResultFile["take"] = (audience, came) => {
      const made = new Set(manifest.new);
      const all = takenRecords(partOf(box, TASK_PACK_RECORDS, MAX.records), manifest, audience, leftOut, () => false);
      for (const [id, r] of all) {
        // sessions, the research of the task: never of a result
        if (r.type === "session" || r.type === "research") {
          leftOut.add(r.type);
          all.delete(id);
          continue;
        }
        const there = isTheirs(id) ? made.has(id) : Object.hasOwn(manifest.changed, id);
        if (!there) throw badPack(id, `${id} is in it and the manifest does not say so`);
        if (!isTheirs(id) && !came.has(id)) throw badPack(id, `${id} did not go with the task`);
        for (const e of factIds(r)) if (!isTheirs(e) && isTheirs(id)) throw badPack(id, `the fact ${e} of ${id} has a number of this research`);
      }
      // what it names of files and does not hold
      const absent = new Set<string>();
      const files = filesOf(manifest, [...all.values()], new Map(box.entries.map((e) => [e.name, e.size])), (r: Media | Input) => {
        if (!isTheirs(r.id)) return;
        absent.add(r.id);
        if (r.type === "input") delete r.file;
        else all.delete(r.id);
      });
      const named = new Set<string>();
      for (const [id, r] of all) filesIn({ ...r, id: "" }, named);
      for (const id of named) if (isTheirs(id) && !all.has(id)) absent.add(id);
      const there = { has: (id: string) => (isTheirs(id) ? all.has(id) : came.has(id)) } as ReadonlyMap<string, AnyRecord>;
      const records = linkedWithin(all.values(), there);
      checkFiles(box, files, records);
      const notes = notesIn(box, manifest, audience, leftOut);
      return {
        records: new Map(records.map((r) => [r.id, r])), files, notes, leftOut: saidLeftOut(box, leftOut), absent: [...absent].sort(),
        read(f) {
          try {
            return fileIn(box, f);
          } catch (e) {
            throw refusal(e, f.id);
          }
        },
      };
    };
    return {
      manifest,
      take(audience, came) {
        try {
          return take(audience, came);
        } catch (e) {
          throw refusal(e, name);
        }
      },
    };
  } catch (e) {
    throw refusal(e, name);
  }
}

// ----------------------------------------------------------------------------------------------- which hand-over it is

/** The task and the hand-over a result is of. */
export interface HandedOver {
  task: Task;
  handover: Handover;
  audience: Audience;
  /** Of several handed over in one file those this result is of; `task` is then their lead, in it or not. */
  tasks?: Task[];
}

const handoverIn = (t: Task | undefined, id: string): Handover | undefined => (t?.type === "task" && Array.isArray(t.handovers) ? t.handovers.find((h) => h.id === id) : undefined);

/**
 * The hand-over of this research a result is of, by its number and by the word only its package had. Refused: one of
 * another research on this computer (named), one nobody here knows, one that does not have the word.
 */
export function handedOver(tree: Tree, m: TaskResultManifest, known: readonly KnownTree[]): HandedOver {
  const of = [tree.get<Task>(m.task)].concat(tree.list<Task>("task")).filter((t) => handoverIn(t, m.handover.id));
  // of several the one that keeps what is of the whole file
  const task = of.find((t) => handoverIn(t, m.handover.id)!.lead === undefined) ?? of[0];
  const handover = handoverIn(task, m.handover.id);
  if (!task || !handover) {
    const other = known.find((k) => k.root !== tree.root && handoverIn(readJsonIfExists<Task>(path.join(k.root, "data", "tasks", `${m.task}.json`)), m.handover.id));
    if (other)
      throw new UsageError(`this result belongs to "${other.name}", not to this research`, { hint: `strom trees use "${other.name}", then the same again`, code: "task.accept-other", params: { name: other.name } });
    throw new UsageError(`no research here handed over the task this result is of (${m.task})`, { hint: "it is taken in where the task was handed over from", code: "task.accept-unknown", params: { task: m.task } });
  }
  if (!handover.token || handover.token !== sha256(m.handover.token) || (handover.pack && handover.pack !== m.handover.pack))
    throw new StromError(`the file does not come from the pack that was handed over (${task.id})`, { hint: "ask for the result again, from who got the task", code: "task.accept-token", params: { task: task.id } });
  // of several: the ones it is of went with this very file, all of them
  const whole = handover.tasks ? wholeHandover(tree, task, handover) : undefined;
  const tasks = m.tasks?.map(({ id }) => whole?.tasks.find((x) => x.task.id === id)?.task);
  if (!!handover.tasks !== !!tasks || handover.lead !== undefined || (tasks && (m.task !== task.id || !tasks.every((t) => !!t))))
    throw new StromError("the file is damaged or not one strom made (tasks that did not go with it) — nothing of it was taken", {
      hint: "ask for the file again, sent as a file as it is", code: "task.accept-bad", params: { what: task.id }, details: { detail: "tasks" },
    });
  // one that does not say to whom it went (none released wrote it so): by the rules for another person
  return { task, handover, audience: handover.own ? "own" : "other", ...(tasks ? { tasks: tasks as Task[] } : {}) };
}

