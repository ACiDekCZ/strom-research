// What went with a task handed over, made again (spec 201 U5): a result says what changed since then, so it is read
// against that, not against the research of today. Nothing of the package is kept here, only the commit before it was
// made (`handovers[].head`), whose files went (`files`) and the hash of its records (`pack`): the research as it was at
// that commit goes through the very same cut (core/taskcut.ts), and the hash tells whether it came out the same. Where
// a newer strom cuts otherwise, each record is asked for itself by the hash the result carries; one that does not fit
// is not `sure`, and nothing of it is taken as a change of a value nobody touched. Read only.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { StromError } from "./errors.ts";
import * as git from "./git.ts";
import { idOrder } from "./idorder.ts";
import { stringifyCanonical } from "./json.ts";
import { recordsFrom } from "./migrate.ts";
import { RECORD_TYPES, SCHEMA_VERSION, type AnyRecord, type RecordType, type Task } from "./model.ts";
import { cutTasks, livingOfTree } from "./taskcut.ts";
import { linkedWithin, takenRecord } from "./taskopen.ts";
import { sha256 } from "./taskpack.ts";
import type { HandedOver } from "./taskresultin.ts";
import type { TaskResultManifest } from "./taskresult.ts";
import type { Living } from "./handfields.ts";
import { blobOf, Tree } from "./tree.ts";
import { settledRecord } from "./validate.ts";

/** The kinds a cut reads: all but the sessions. */
const TYPES = (Object.keys(RECORD_TYPES) as RecordType[]).filter((t) => t !== "session");

/** The records of this research as a commit had them, in the schema of this strom; undefined where the history does not have it. */
function recordsAt(tree: Tree, rev: string): { config: string; records: Map<RecordType, AnyRecord[]> } | undefined {
  const config = git.showFile(tree.root, rev, "strom.json");
  const dirs = TYPES.map((t) => `data/${RECORD_TYPES[t].dir}`);
  const blobs = config && git.blobsAt(tree.root, rev, dirs);
  if (!config || !blobs) return undefined;
  const { schema = 1 } = JSON.parse(config) as { schema?: number };
  // a record nothing was written into since is not read once more
  const now = git.blobsAt(tree.root, "HEAD", dirs);
  const typeOf = new Map(TYPES.map((t) => [RECORD_TYPES[t].dir as string, t]));
  const all: AnyRecord[] = [];
  const other: string[] = [];
  for (const [file, blob] of blobs) {
    const [, dir = "", name = ""] = file.split("/");
    if (!name.endsWith(".json")) continue;
    const held = schema === SCHEMA_VERSION ? tree.records(typeOf.get(dir)!).get(name.slice(0, -5)) : undefined;
    if (held && (blobOf(held) ?? now?.get(file)) === blob) all.push(held);
    else other.push(file);
  }
  const read = git.showFiles(tree.root, rev, other);
  const old = other.map((f) => JSON.parse(read.get(f)!) as AnyRecord);
  const records = new Map<RecordType, AnyRecord[]>(TYPES.map((t) => [t, []]));
  for (const r of [...all, ...(recordsFrom(old, schema) as AnyRecord[]).map(settledRecord)]) records.get(r.type)?.push(r);
  for (const list of records.values()) list.sort((a, b) => idOrder(a.id, b.id));
  return { config: JSON.stringify({ ...(JSON.parse(config) as object), schema: SCHEMA_VERSION }), records };
}

/** The research as it was at a commit, to be read by `look` alone: nothing of it is on the disk but its settings. */
function lookAt<T>(tree: Tree, rev: string, look: (then: Tree) => T): T | undefined {
  const at = recordsAt(tree, rev);
  if (!at) return undefined;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-task-"));
  try {
    fs.writeFileSync(path.join(dir, "strom.json"), at.config);
    const then = Tree.open(dir, tree.env);
    for (const [type, records] of at.records) then.hold(type, records);
    then.hold("session", []);
    return look(then);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export interface WentOut {
  /** The records that went, as they are read there and come back when nothing is changed in them. */
  records: Map<string, AnyRecord>;
  /** The same records as this research had them then. */
  here: Map<string, AnyRecord>;
  /** Whether a record is surely the one that went. */
  sure(id: string): boolean;
  /** Who was living then. */
  living: Living;
}

/** What went with a task: refused when the history of this research does not hold it any more. */
export function wentOut(tree: Tree, h: HandedOver, m: Pick<TaskResultManifest, "changed" | "handover">): WentOut {
  const { task, handover, audience } = h;
  const lost = (detail: string) =>
    new StromError(`the history of this research does not hold how ${task.id} was handed over (${detail}): what is new in the result cannot be told`, {
      hint: "strom check",
      code: "task.accept-base",
      params: { task: task.id },
      details: { detail },
    });
  if (!handover.head || !git.hasCommit(tree.root, handover.head)) throw lost("no such commit");
  let out: WentOut | undefined;
  try {
    out = lookAt(tree, handover.head, (then) => {
      const living = livingOfTree(then, new Date(handover.at).getFullYear());
      const cut = cutTasks(then, handover.tasks ?? [task.id], { audience, living, went: handover.files ?? [], drop: handover.dropped ?? [] });
      const exact = sha256(stringifyCanonical(cut.records)) === handover.pack && m.handover.schema === SCHEMA_VERSION;
      const hash = new Map(exact ? [] : cut.records.map((r) => [r.id, sha256(stringifyCanonical(r))]));
      const taken = new Map<string, AnyRecord>();
      const leftOut = new Set<string>();
      for (const r of cut.records) {
        const x = takenRecord(r, audience, leftOut);
        if (x) taken.set(x.id, x);
      }
      const records = new Map(linkedWithin(taken.values(), taken).map((r) => [r.id, r]));
      // the answers a task already had do not come back
      for (const id of handover.tasks ?? [task.id]) delete (records.get(id) as Task | undefined)?.answers;
      return {
        records,
        here: new Map([...records.keys()].flatMap((id) => (then.get(id) ? [[id, then.get(id)!] as const] : []))),
        sure: (id) => exact || (hash.has(id) && hash.get(id) === (m.changed[id]?.sent ?? m.changed[id]?.base)),
        living,
      };
    });
  } catch (e) {
    throw lost(e instanceof Error ? e.message : String(e));
  }
  if (!out) throw lost("not readable");
  return out;
}

/** A result taken in: the records it wrote into, as they were before it and after it. */
export interface TakenIn {
  before(id: string): AnyRecord | undefined;
  after(id: string): AnyRecord | undefined;
}

/** Records of one commit, each read when it is asked for. */
function at(tree: Tree, rev: string | undefined): (id: string) => AnyRecord | undefined {
  const known = new Map<string, AnyRecord | undefined>();
  return (id) => {
    if (!known.has(id)) {
      const type = (Object.keys(RECORD_TYPES) as RecordType[]).find((t) => RECORD_TYPES[t].prefix === id[0]);
      const text = rev && type ? git.showFile(tree.root, rev, `data/${RECORD_TYPES[type].dir}/${id}.json`) : undefined;
      known.set(id, text === undefined ? undefined : (settledRecord(JSON.parse(text)) as AnyRecord));
    }
    return known.get(id);
  };
}

/**
 * What the taking in of an earlier result wrote, out of the history: `head` before it, the first commit that knows it after;
 * then each time what waited of it was taken in (the entry of the result changes with nothing else). None: not saved there.
 */
export function takenIn(tree: Tree, task: string, r: { id: string; head?: string }): TakenIn[] {
  if (!r.head || !git.hasCommit(tree.root, r.head)) return [];
  const file = `data/${RECORD_TYPES.task.dir}/${task}.json`;
  const revs = git.runGit(tree.root, ["log", "--reverse", "--format=%H", `${r.head}..HEAD`, "--", file]).stdout.split("\n").filter(Boolean);
  const texts = git.showAtRevs(tree.root, file, revs);
  const out: TakenIn[] = [];
  let was: string | undefined;
  for (const [i, t] of texts.entries()) {
    const entry = t === undefined ? undefined : (JSON.parse(t) as Task).handovers?.flatMap((h) => h.results ?? []).find((x) => x.id === r.id && !x.undone);
    const now = entry && stringifyCanonical(entry);
    if (now && now !== was) out.push({ before: at(tree, was === undefined ? r.head : `${revs[i]}^`), after: at(tree, revs[i]) });
    was = now ?? was;
  }
  return out;
}
