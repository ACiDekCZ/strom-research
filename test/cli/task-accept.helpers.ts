// The research a task was handed over from, for the tests of taking its result in (spec 201 U5, task-accept*.test.ts):
// the made-up research of task-cut.helpers.ts with the hand-over the packages of format 1 were made by. Made-up names only.

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as git from "../../src/core/git.ts";
import { guard } from "../../src/core/guard.ts";
import { handTask } from "../../src/core/handover.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { RECORD_TYPES, SCHEMA_VERSION, type AnyRecord, type Event, type Person, type RecordType, type Task } from "../../src/core/model.ts";
import { acceptResult, type Accepted, type AcceptOptions } from "../../src/core/taskaccept.ts";
import { wentOut, type WentOut } from "../../src/core/taskbase.ts";
import { cutTask, livingOfTree } from "../../src/core/taskcut.ts";
import { sha256 } from "../../src/core/taskpack.ts";
import { theirsIn } from "../../src/core/tasknumbers.ts";
import { planResult, type PlanSort, type TaskPlan } from "../../src/core/taskplan.ts";
import type { TaskResultManifest } from "../../src/core/taskresult.ts";
import { isTheirs, type HandedOver, type TakenResult } from "../../src/core/taskresultin.ts";
import { Tree, typeOfId } from "../../src/core/tree.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { World } from "../helpers.ts";
import { FORMAT_1, hash, partsOf } from "./task-open.helpers.ts";
import { AT, CONTENT, event, family, image, person, source, task, world, type Raw } from "./task-cut.helpers.ts";

export const RESULT = { person: path.join(FORMAT_1, "result-person.zip"), own: path.join(FORMAT_1, "result-own.zip") };

/** The research handed over as the package of format 1 says; `more`: what its hand-over says otherwise (undefined: not at all). */
export async function handedWorld(of: "person" | "own", more: Raw = {}, change?: (r: Record<string, Raw>) => void): Promise<{ w: World; tree: Tree; shared: string; task: string }> {
  // the note the packages were made with (task-pack.test.ts)
  const { w, tree, shared } = await world((r) => {
    r.P0002!.notes = [{ at: AT, by: "user", text: "Kovář." }];
    change?.(r);
  });
  const p = partsOf(of);
  const { handover: h, media, records, hidden, schema, task } = p.manifest as Raw & { handover: Raw; media: Raw[]; records: Raw };
  const handover = JSON.parse(JSON.stringify({
    id: h.id, to: of === "own" ? "notebook" : "Karel Ukázkový", at: AT, by: "user", token: hash(String(h.token)), head: git.head(tree.root), schema, pack: records.sha256,
    ...((hidden as string[]).length ? { hidden } : {}), ...(of === "own" ? { own: true } : {}), files: media.map((f) => f.id), ...more,
  }));
  tree.withTreeLock(() => {
    const t = structuredClone(tree.get<Task>(String(task))!);
    tree.put({ ...t, handovers: [handover] } as AnyRecord, { op: "import", targets: [t.id], summary: "handed over" });
    tree.commit("handed over");
  });
  return { w, tree, shared, task: String(task) };
}

/** A task handed over here, worked on there: what its result says of the research as it is now. */
export interface Offer {
  /** For whom: another person, or the person's own computer. */
  to?: "other" | "own";
  task?: string;
  /** The research before it was handed over. */
  before?: (r: Record<string, Raw>) => void;
  /** What was done there: the records as they came, by their numbers; new ones from 900001. */
  there: (r: Record<string, Raw>) => void;
  /** What was done here meanwhile. */
  here?: (r: Record<string, Raw>) => void;
  removed?: TaskResultManifest["removed"];
  seq?: number;
  finished?: boolean;
  absent?: string[];
  /** What went is not surely known. */
  unsure?: string[];
  leftOut?: string[];
  /** What the one who worked on it said of it, and what is left. */
  summary?: string;
  left?: string;
  notes?: { name: string; text: string }[];
}
/** `accept`: the result taken in and saved; `more.commit`: how it is saved. */
export interface Offered { w: World; tree: Tree; h: HandedOver; shared: string; plan(o?: Partial<Offer>): TaskPlan; accept(o?: Partial<Offer>, more?: Partial<AcceptOptions>): Accepted; write(change: (r: Record<string, Raw>) => void): void }

/** Records changed here as strom writes them, saved. */
function written(tree: Tree, change: (r: Record<string, Raw>) => void): void {
  tree.withTreeLock(() => {
    const types = Object.keys(RECORD_TYPES) as RecordType[];
    const all = Object.fromEntries(types.flatMap((t) => tree.list<AnyRecord>(t).map((r) => [r.id, structuredClone(r) as unknown as Raw])));
    const was = new Map(Object.entries(all).map(([id, r]) => [id, JSON.stringify(r)]));
    change(all);
    for (const [id, r] of Object.entries(all)) {
      if (was.get(id) === JSON.stringify(r)) continue;
      const rec = JSON.parse(JSON.stringify({ created: AT, updated: AT, type: typeOfId(id), ...r, id })) as AnyRecord;
      assert.deepEqual(validateRecord(rec), [], id);
      tree.put(rec, { op: "import", targets: [id], summary: id });
    }
    tree.commit("changed here");
  });
}

export interface Came { h: HandedOver; m: TaskResultManifest; r: TakenResult; base: WentOut }

/** What an offer brings to the research as it is now. */
export function cameOf(now: Tree, id: string, audience: "other" | "own", x: Offer): Came {
  const t = now.get<Task>(id)!;
  const h: HandedOver = { task: t, handover: t.handovers!.at(-1)!, audience };
  const base = wentOut(now, h, { changed: {}, handover: { id: "", token: "", pack: h.handover.pack!, schema: SCHEMA_VERSION } });
  const all = Object.fromEntries([...base.records].map(([k, r]) => [k, structuredClone(r) as unknown as Raw]));
  x.there(all);
  const records = new Map(
    Object.entries(all).map(([k, r]) => [k, JSON.parse(JSON.stringify({ created: AT, updated: AT, type: typeOfId(k), ...r, id: k })) as AnyRecord] as const).filter(([k, r]) => !base.records.has(k) || stringifyCanonical(r) !== stringifyCanonical(base.records.get(k))),
  );
  for (const r of records.values()) assert.deepEqual(validateRecord(r), [], r.id);
  const seq = x.seq ?? 1;
  const m = {
    created: AT, task: id, changed: {}, new: [...records.keys()].filter(isTheirs), removed: x.removed ?? [], leftOut: x.leftOut ?? [],
    result: { id: `00000000-0000-4000-8000-00000000000${seq}`, seq, finished: x.finished ?? true, summary: x.summary ?? "", left: x.left ?? "" },
  } as unknown as TaskResultManifest;
  const unsure = new Set(x.unsure ?? []);
  // the scans made there, as task-cut.helpers.ts image() makes them
  const files = [...records.values()].flatMap((r) => (r.type === "media" && isTheirs(r.id) && CONTENT.has(r.sha) ? [{ id: r.id, name: `${r.id}.jpg`, sha: r.sha, ext: ".jpg", bytes: r.size }] : [])) as TakenResult["files"];
  const read: TakenResult["read"] = (f) => Buffer.from(CONTENT.get(f.sha)!);
  return { h, m, r: { records, files, notes: x.notes ?? [], leftOut: [], absent: x.absent ?? [], read }, base: { ...base, sure: (k) => !unsure.has(k) && base.sure(k) } };
}

/** Nothing lost by it, as every command checks before it saves (cli/commit.ts). */
export const kept = (tree: Tree): void => assert.deepEqual(guard(tree).map((f) => `${f.id} ${f.message}`), []);

export async function offered(o: Offer): Promise<Offered> {
  const { w, tree, shared } = await world(o.before);
  const audience = o.to ?? "other";
  const id = o.task ?? "T0001";
  const cut = cutTask(tree, id, { audience, living: livingOfTree(tree, new Date().getFullYear()), shared: path.join(w.home, "shared") });
  tree.withTreeLock(() => {
    handTask(tree, id, { to: "Karel Ukázkový", own: audience === "own", token: hash("x"), schema: SCHEMA_VERSION, pack: sha256(stringifyCanonical(cut.records)), files: cut.files.map((f) => f.id) });
    tree.commit("handed over");
  });
  if (o.here) written(tree, o.here);
  const came = (now: Tree, more: Partial<Offer>): Came => cameOf(now, id, audience, { ...o, ...more });
  const plan: Offered["plan"] = (more = {}) => {
    const now = Tree.open(tree.root, w.env);
    const { h, m, r, base } = came(now, more);
    return planResult(now, h, m, r, base);
  };
  const accept: Offered["accept"] = (more = {}, opts = {}) => {
    const now = Tree.open(tree.root, w.env);
    try {
      return acceptResult(now, { manifest: came(now, more).m, read: (t) => came(t, more), shared, commit: () => (kept(now), now.commit("taken in"), now.markCommitted()), ...opts });
    } catch (e) {
      // as the command does (cli/main.ts)
      now.rollback();
      throw e;
    }
  };
  const write: Offered["write"] = (change) => written(Tree.open(tree.root, w.env), change);
  const t = tree.get<Task>(id)!;
  return { w, tree, h: { task: t, handover: t.handovers!.at(-1)!, audience }, shared, plan, accept, write };
}

/** The items of a plan in short: "1 change P0002 events.date 1820 → 1821". */
export const short = (p: TaskPlan): string[] =>
  p.items.map((x) => [x.n, x.sort, x.id, x.field, ...(x.fact ? [x.fact] : []), ...(typeof x.from === "string" || typeof x.to === "string" ? [`${x.from ?? ""} → ${x.to ?? ""}`] : [])].join(" "));
export const filled = (p: TaskPlan): string[] => p.added.map((x) => [x.id, x.field, ...(typeof x.to === "string" ? [x.to] : [])].join(" "));

// ------------------------------------------------------------------------------------------- the research after it

export const list = (r: Raw, name: string): Raw[] => r[name] as Raw[];
/** The fact of a kind of a record being written. */
export const of = (r: Raw, kind: string): Raw => list(r, "events").find((e) => e.kind === kind)!;
/** The research as it is on the disk. */
export const now = (x: Offered): Tree => Tree.open(x.tree.root, x.w.env);
export const fact = (t: Tree, id: string, kind = "BIRT"): Event => t.get<Person>(id)!.events.find((e) => e.kind === kind)!;
export const results = (t: Tree) => t.get<Task>("T0001")!.handovers![0]!.results!;
/** The numbers of the items of a kind, of one record. */
export const numbers = (p: TaskPlan, sort: PlanSort, id?: string): number[] => p.items.filter((i) => i.sort === sort && (id === undefined || i.id === id)).map((i) => i.n);

const files = (x: Offered): string => {
  const at = path.join(x.tree.root, "data");
  const all = (fs.readdirSync(at, { recursive: true, withFileTypes: true }) as fs.Dirent[]).filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name)).sort();
  return all.map((f) => `${f} ${crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex")}`).join("\n");
};
/** Not a byte of the data written by it. */
export const untouched = (x: Offered, act: () => void): void => {
  const before = files(x);
  act();
  assert.equal(files(x), before);
};

/** Every record and fact that is there, by its number: none of them goes by taking a result in. */
export const alive = (t: Tree): string[] => (Object.keys(RECORD_TYPES) as RecordType[]).flatMap((k) => t.list<AnyRecord>(k).filter((r) => !r.retracted && !r.mergedInto).flatMap((r) => [r.id, ...((r as Person).events ?? []).filter((e) => !e.retracted).map((e) => e.id)]));

/** The research sound after it: no number of there anywhere, no error. */
export async function sound(x: Offered): Promise<void> {
  const t = now(x);
  for (const k of Object.keys(RECORD_TYPES) as RecordType[]) for (const r of t.list<AnyRecord>(k)) if (r.type !== "task") assert.deepEqual(theirsIn(r), [], r.id);
  const v = await x.w.run(["verify"]);
  assert.equal(v.code, 0, v.out + v.err);
  const c = await x.w.run(["check", "--json"]);
  assert.deepEqual(c.json.findings.filter((f: any) => f.level === "error").map((f: any) => `${f.code} ${f.id ?? ""} ${f.message}`), []);
}

/** A small work of each kind of file: records, a scan, notes (task-accept-cut.test.ts, made again in the process it kills). */
export const CUT_WORK: Offer = {
  there: (r) => {
    r.M900001 = image("nový", { recordset: "B0001", image: 7 });
    r.S900001 = source("Křest Prokopa", { recordset: "B0001", media: ["M900001"] });
    r.P900001 = person("Prokop", "Lhoták", "M", undefined, undefined, { events: [event("E900001", "BIRT", "1853", "S900001")] });
    (r.F0001!.children as Raw[]).push({ person: "P900001", relation: "birth" });
    r.F900001 = family(["P900001"], []);
    r.T0001!.result = "Nalezen P900001.";
  },
  notes: [{ name: "čtení.md", text: "Slova o P900001" }],
};

/** What is said yes to, of each kind: a changed value, a task, the person's own value (a conflict), one to take back (a note). */
export const CUT_DECIDED: Offer = {
  before: (r) => void (of(r.P0003!, "BIRT").origin = { by: "user" }),
  there: (r) => {
    r.S900001 = source("Křest Matěje", { recordset: "B0001", folio: "12", media: ["M0001"] });
    Object.assign(of(r.P0002!, "BIRT"), { date: "1821", citations: [{ source: "S900001" }] });
    of(r.P0003!, "BIRT").date = "1826";
    r.T900001 = task(["P0002"], ["B0001"], { what: "Dohledat svatbu, viz S900001" });
  },
  // the death of P0003
  removed: [{ id: "E0006", of: "P0003", reason: "úmrtí jiné Doroty" } as never],
};
