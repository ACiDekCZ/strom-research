// Many files of the family's material written at once (strom input save; the bridge's POST /material/save, feature
// material.save): each file's title, kind and date (editMaterial), the people it is of (assignMaterial), its houses
// (assignHouses) and the frames on it (setRegions, feature material.save.regions) under one lock and in one commit. A
// file is checked whole before anything is written, and written whole or not at all; one refused never stops the others.
//
// A write of the Strom app's carries its own id (`op`, a UUID): the app that lost the answer sends the same again and gets
// what the first one did (`again`), with what takes it back. So what the files were before is kept beside the research
// (.strom/cache/material-saves/<op>.json) before the first of them is written, what was done once it is committed: a
// write whose strom was ended between them is brought to its end by the same id, and still says what the files were.
// Kept two days, the last 200; signed with the research's seal key, one not signed here is as none (an agent may write in .strom).
//
// Kept with it is what takes each file back (core/materialback.ts): an item that says exactly the reverse of what the last
// write of its file did is its Undo, and the file is again what it was, with no mark left of it.
//
// Frames, and a sort's proposals taken (`sort`), are the person's: an agent's write with them is refused whole (app.only).

import fs from "node:fs";
import path from "node:path";
import { StromError, UsageError } from "./errors.ts";
import { head as gitHead, resetCache, showFile } from "./git.ts";
import { canonicalize, readJsonIfExists, writeJson } from "./json.ts";
import { assignHouses, assignMaterial, checkAsked, checkEdit, editMaterial, holding, live, MATERIAL_MOST_EDIT, materialPersons, type Assigned, type Edited } from "./material.ts";
import { backOf, partChanged, partsOf, SAVE_MOST_PEOPLE, takeBack, takesBack, type Back, type FileParts } from "./materialback.ts";
import type { House, Input, PhotoRegion, Task } from "./model.ts";
import { normId, update } from "./records.ts";
import { photoAsked, planRegions, REGIONS_MOST, regionsOf, regionsRefused, regionsVersion, setRegions } from "./regions.ts";
import { sha256, signRecord, verifyRecord } from "./seal.ts";
import { keptProposals, loadSort, shownSort } from "./sort.ts";
import type { Tree } from "./tree.ts";

/** The most files one write takes. */
export const MATERIAL_MOST_SAVE = MATERIAL_MOST_EDIT;
/** The most houses one file of a write adds or takes off. */
export const SAVE_MOST_HOUSES = 50;
const KEEP_MS = 48 * 60 * 60_000;
const KEEP_MOST = 200;
const KIND = "material.save";
const OP_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

type Values = { title?: string; kind?: string; date?: string };
const FIELDS = ["title", "kind", "date"] as const;
const LISTS = ["add", "remove", "addHouses", "removeHouses"] as const;
const ITEM_KEYS = new Set<string>(["id", ...FIELDS, ...LISTS, "regions", "regionsBase", "sort"]);

/**
 * What a file written was: `added` also the people a frame put the photo at; `regionsVersion`, where its frames changed,
 * their version now — the `regionsBase` of the write that takes it back.
 */
export interface SaveChanged {
  id: string;
  ok: true;
  changed: true;
  was: Values & { regions?: PhotoRegion[]; regionsVersion?: string };
  added: string[];
  removed: string[];
  addedHouses: string[];
  removedHouses: string[];
  regionsVersion?: string;
}

/** What came of a file: written whole (`was`, `added`, `removed`… take it back), nothing to change, or refused and why. */
export type SaveResult =
  | SaveChanged
  | { id: string; ok: true; changed: false }
  | { id: string; ok: false; code: string; error: string; params?: Record<string, string> };

export interface Saved {
  op?: string;
  /** For each file sent, in the order sent. */
  results: SaveResult[];
  /** The files written or left as they were (none refused). */
  files: string[];
  changed: string[];
  kept: Assigned["kept"];
  warnings?: { code: string; params: Record<string, string> }[];
  /** The same write came before: what it did then, nothing written now. */
  again?: true;
  /** The research's head before and after that first write (with `again`). */
  parent?: string;
  head?: string;
}

export interface SaveAsk {
  op?: string;
  items: Record<string, unknown>[];
}

const bad = (why: string, params: Record<string, string> = {}) => new UsageError(why, { code: "material.body", params, hint: "strom help input save" });

/** A write's body as a whole — refused (material.body) before any of its files is looked at; the files are checked one by one. */
export function checkSave(body: Record<string, unknown>, how: { op: boolean }): SaveAsk {
  const op = body.op;
  if (op === undefined || op === null ? how.op : typeof op !== "string" || !OP_ID.test(op)) throw bad("op: the write's own id (a UUID)", { field: "op" });
  const items = body.items;
  if (!Array.isArray(items) || !items.length || items.length > MATERIAL_MOST_SAVE) throw bad(`items: 1 to ${MATERIAL_MOST_SAVE} files ({id: I…, title?, kind?, date?, add?: [P…], remove?: [P…]})`, { field: "items", most: String(MATERIAL_MOST_SAVE) });
  const seen = new Set<string>();
  for (const i of items as unknown[]) {
    const id = i && typeof i === "object" && !Array.isArray(i) ? (i as { id?: unknown }).id : undefined;
    if (typeof id !== "string" || !id || id.length > 40) throw bad("each of items: an object with the file's id (I…)", { field: "items" });
    const file = fileId(id) ?? id;
    if (seen.has(file)) throw bad(`${file} twice in items`, { id: file });
    seen.add(file);
  }
  return { ...(typeof op === "string" ? { op: op.toLowerCase() } : {}), items: items as Record<string, unknown>[] };
}

const fileId = (raw: string): string | undefined => (/^I\d{1,9}$/iu.test(raw.trim()) ? normId(raw, "input") : undefined);

interface Checked {
  sent: string;
  id: string;
  values: Values;
  add: string[];
  remove: string[];
  addHouses: string[];
  removeHouses: string[];
  /** The photo's whole list of frames after the write, the version it was made of, those the sort taken proposed. */
  regions?: { list: unknown[]; base: string; offered: PhotoRegion[] };
  /** The people the frames name for the first time: the photo is theirs. */
  named: string[];
  /** A sort's proposal taken. */
  sort: boolean;
  /** The Undo of the last write of the file: what takes that one back. */
  back?: Back;
}

/** The last write of a file kept here: what it said it did, and what takes it back. */
interface Last {
  did: SaveChanged;
  back: Back;
}

const houseId = (raw: string): string | undefined => (/^A\d{1,9}$/iu.test(raw.trim()) ? normId(raw.trim(), "house") : undefined);
const noHouse = (raw: string) => new UsageError(`the research has no house ${raw.slice(0, 40)}`, { code: "material.house", params: { id: raw.slice(0, 40) }, hint: "strom house list — the houses of the research" });

/** A frame with no ID of its own gets one of the write's: the same write again makes the same frames. */
function framesNamed(list: unknown[], id: string, op: string | undefined): unknown[] {
  if (!op) return list;
  return list.map((r, n) => {
    if (!r || typeof r !== "object" || Array.isArray(r)) return r;
    const own = (r as { id?: unknown }).id;
    return own === undefined || own === null || own === "" ? { ...r, id: `r${sha256(`${op} ${id} ${n}`).slice(0, 10)}` } : r;
  });
}

/** What the sort taken proposed of the photo's frames, as the app was given them; a sort gone, not done or not of the file: refused. */
function offeredBy(tree: Tree, sort: string, id: string): PhotoRegion[] {
  const s = loadSort(tree.root, sort);
  if (!s || shownSort(s).state !== "done" || !s.files.includes(id))
    throw new UsageError(`${sort.slice(0, 60)} is no sort done of ${id} (gone, or not done yet)`, { code: "material.sort", params: { sort: sort.slice(0, 60) }, hint: "strom material sort — the sorts kept here" });
  const p = s.proposals?.find((x) => x.id === id);
  return p?.regions?.length ? (keptProposals(tree, [id], [{ id, regions: p.regions }]).proposals[0]?.regions ?? []) : [];
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

/** Whether what is asked of a file is the exact reverse of what its last write did (the Undo of the Strom app). */
function reverses(tree: Tree, c: Checked, given: { base: string | undefined }, did: SaveChanged): boolean {
  const { was } = did;
  const now = (ids: string[]) => ids.map((p) => live(tree, p));
  if (c.sort || FIELDS.some((k) => c.values[k] !== was[k])) return false;
  if (!sameSet(c.add, now(did.removed)) || !sameSet(c.remove, now(did.added)) || !sameSet(c.addHouses, did.removedHouses) || !sameSet(c.removeHouses, did.addedHouses)) return false;
  if (!c.regions || !was.regions) return !c.regions && !was.regions;
  const list = c.regions.list;
  return given.base === did.regionsVersion && list.every((r) => !!r && typeof r === "object") && regionsVersion(list as PhotoRegion[]) === was.regionsVersion;
}

/** A file's part of the write checked whole: the values as they are kept, the people as they are now — or refused. */
function checkItem(tree: Tree, raw: Record<string, unknown>, op: string | undefined, last: Map<string, Last>): Checked {
  const other = Object.keys(raw).find((k) => !ITEM_KEYS.has(k));
  if (other !== undefined) throw bad(`${other.slice(0, 40)}: not of this write (${[...ITEM_KEYS].slice(1).join(", ")})`, { field: other.slice(0, 40) });
  const given: Values = {};
  for (const k of FIELDS) {
    const v = raw[k];
    if (v === undefined || v === null) continue;
    if (typeof v !== "string" || v.length > 2000) throw bad(`${k}: text ("" takes it off)`, { field: k });
    given[k] = v;
  }
  const ids = (k: (typeof LISTS)[number], most: number, what: string): string[] => {
    const v = raw[k];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v) || v.length > most || !v.every((p) => typeof p === "string" && p.length <= 40)) throw bad(`${k}: up to ${most} ${what}`, { field: k });
    return v as string[];
  };
  const add = ids("add", SAVE_MOST_PEOPLE, "people (P…)");
  const remove = ids("remove", SAVE_MOST_PEOPLE, "people (P…)");
  const addHouses = ids("addHouses", SAVE_MOST_HOUSES, "houses (A…)");
  const removeHouses = ids("removeHouses", SAVE_MOST_HOUSES, "houses (A…)");
  const text = (k: "regionsBase" | "sort"): string | undefined => {
    const v = raw[k];
    if (v === undefined || v === null) return undefined;
    if (typeof v !== "string" || v.length > 60) throw bad(k === "sort" ? "sort: the sort taken (sort-…)" : 'regionsBase: the version the frames were made of ("" for none)', { field: k });
    return v;
  };
  const base = text("regionsBase");
  const sort = text("sort");
  const list = raw.regions ?? undefined;
  if (list !== undefined && (!Array.isArray(list) || list.length > REGIONS_MOST)) throw bad(`regions: a list of at most ${REGIONS_MOST} frames`, { field: "regions", most: String(REGIONS_MOST) });
  if (list !== undefined && base === undefined) throw bad('regions: with regionsBase, the version they were made of ("" for none)', { field: "regionsBase" });
  const edits = FIELDS.some((k) => given[k] !== undefined);
  if (!edits && !add.length && !remove.length && !addHouses.length && !removeHouses.length && list === undefined) throw bad(`nothing to write: give ${[...FIELDS, ...LISTS].join(", ")} or regions`);
  checkAsked(tree, { files: [String(raw.id)], add, remove, most: SAVE_MOST_PEOPLE });
  const values = edits ? checkEdit(given) : {};
  const id = fileId(String(raw.id))!;
  const file = tree.get<Input>(id)!;
  const houses = (asked: string[], has: (h: string) => boolean) => [
    ...new Set(
      asked.map((h) => {
        const a = houseId(h);
        const r = a ? tree.get<House>(a) : undefined;
        if (!a || !(has(a) || (r && r.type === "house" && !r.retracted && !r.town))) throw noHouse(h);
        return a;
      }),
    ),
  ];
  const now = (people: string[]) => [...new Set(people.map((p) => live(tree, normId(p, "person"))))];
  const c: Checked = {
    sent: String(raw.id),
    id,
    values,
    add: now(add),
    remove: now(remove),
    addHouses: houses(addHouses, () => false),
    // one the research let go since: off the file all the same
    removeHouses: houses(removeHouses, (h) => !!file.houses?.includes(h)),
    named: [],
    sort: sort !== undefined,
  };
  const both = c.addHouses.find((h) => c.removeHouses.includes(h));
  if (both) throw bad(`${both} both added and taken off`, { id: both });
  const offered = sort !== undefined ? offeredBy(tree, sort, id) : [];
  if (list !== undefined) {
    const photo = photoAsked(tree, id);
    c.regions = { list: framesNamed(list as unknown[], id, op), base: base!, offered };
    const l = last.get(id);
    if (l && reverses(tree, c, { base }, l.did) && takesBack(l.back, file)) {
      // its Undo: the frames as they were are the research's own word, only their version is asked
      const version = regionsVersion(regionsOf(photo));
      if (version !== base && version !== l.did.was.regionsVersion) throw regionsRefused("material.regions-changed", `the frames of ${id} changed since they were read (now ${version || "none"}): nothing written`, { id, version });
      return { ...c, back: l.back };
    }
    c.named = planRegions(tree, photo, c.regions.list, base, { offered }).named;
    const off = c.named.find((p) => c.remove.includes(p));
    if (off) throw bad(`${off} taken off the photo and named by a frame of it`, { id: off });
    return c;
  }
  const l = last.get(id);
  return l && reverses(tree, c, { base }, l.did) && takesBack(l.back, file) ? { ...c, back: l.back } : c;
}

/** What a file is before the write: only what the write is of. */
interface Before extends Values {
  persons: string[];
  /** None of a write begun by a strom from before houses were written here. */
  houses?: string[];
}
function beforeOf(tree: Tree, id: string): Before {
  const i = tree.get<Input>(id)!;
  return { title: i.title ?? "", kind: i.materialKind ?? "", date: i.date ?? "", persons: materialPersons(tree, i), houses: i.houses ?? [] };
}

/** What is kept of a write by its id: what its files were, and once it is committed what it did. */
interface Kept {
  op: string;
  at: string;
  /** Of what was asked: the same id with another content is refused. */
  asked: string;
  before: Record<string, Before>;
  /** The same files' records as they were, part by part, and who the tasks they wait in were not of yet (T… → P…). */
  parts?: Record<string, FileParts>;
  tasks?: Record<string, Record<string, string[]>>;
  /** Once done: what takes each file changed back. */
  back?: Record<string, Back>;
  /** The operation logs it wrote to: one ended before its commit left them uncommitted. */
  logs?: string[];
  done?: Omit<Saved, "op" | "again">;
}

const folder = (root: string) => path.join(root, ".strom", "cache", "material-saves");
const fileOf = (root: string, op: string) => path.join(folder(root), `${op}.json`);
const askedOf = (ask: SaveAsk) => sha256(JSON.stringify(canonicalize(ask.items)));

function readKept(tree: Tree, op: string): Kept | undefined {
  const key = tree.key;
  if (!key) return undefined;
  try {
    const got = readJsonIfExists<{ kept?: Kept; sig?: unknown }>(fileOf(tree.root, op));
    return got?.kept?.op === op && verifyRecord(key, KIND, got.kept, got.sig) ? got.kept : undefined;
  } catch {
    return undefined; // cut off, no JSON: as none
  }
}

function writeKept(tree: Tree, kept: Kept): void {
  const key = tree.key;
  if (key) writeJson(fileOf(tree.root, kept.op), { kept, sig: signRecord(key, KIND, kept) });
}

/** The last write kept here of each of these files (this one's own, begun before, aside): one never said done, none. */
function lastWrites(tree: Tree, ids: readonly string[], own: string | undefined): Map<string, Last> {
  const out = new Map<string, Last>();
  const key = tree.key;
  if (!key || !ids.length) return out;
  let names: string[] = [];
  try {
    names = fs.readdirSync(folder(tree.root)).filter((n) => n.endsWith(".json") && n !== `${own}.json`);
  } catch {
    return out;
  }
  const kept = names.flatMap((n) => {
    try {
      const text = fs.readFileSync(path.join(folder(tree.root), n), "utf8");
      // (a few files asked, as an edit is: most writes kept are of others, said without reading them whole)
      if (ids.length <= 20 && !ids.some((id) => text.includes(`"${id}"`))) return [];
      const got = JSON.parse(text) as { kept?: Kept; sig?: unknown };
      return got.kept && `${got.kept.op}.json` === n && verifyRecord(key, KIND, got.kept, got.sig) ? [got.kept] : [];
    } catch {
      return [];
    }
  });
  kept.sort((a, b) => b.at.localeCompare(a.at));
  const seen = new Set<string>();
  for (const k of kept)
    for (const id of k.done?.changed ?? Object.keys(k.before)) {
      if (seen.has(id) || !ids.includes(id)) continue;
      seen.add(id);
      const did = k.done?.results.find((r): r is SaveChanged => r.ok && r.changed && fileId(r.id) === id);
      if (did && k.back?.[id]) out.set(id, { did, back: k.back[id] });
    }
  return out;
}

/** Writes of two days ago, and any past the last 200, forgotten. */
function prune(root: string, now = Date.now()): void {
  try {
    const all = fs
      .readdirSync(folder(root))
      .map((n) => ({ file: path.join(folder(root), n), at: fs.statSync(path.join(folder(root), n)).mtimeMs }))
      .sort((a, b) => b.at - a.at);
    for (const [n, f] of all.entries()) if (n >= KEEP_MOST || now - f.at > KEEP_MS) fs.rmSync(f.file, { force: true });
  } catch {
    // tidied with the next write
  }
}

const differs = (op: string) => new UsageError("this id was used by a write of another content", { code: "material.op", params: { op }, hint: "strom help input save" });

/** What a write of this id did already, committed (the bridge answers it with nothing run) — another content of the same id refused. */
export function savedBefore(tree: Tree, ask: SaveAsk): Saved | undefined {
  const kept = ask.op ? readKept(tree, ask.op) : undefined;
  if (!kept) return undefined;
  if (kept.asked !== askedOf(ask)) throw differs(kept.op);
  return kept.done ? { op: kept.op, ...kept.done, again: true } : undefined;
}

/** The people a file's write puts on the tasks it waits in (a file not sorted yet): of each, those it is not of yet. */
function tasksWithout(tasks: Task[], people: string[]): Record<string, string[]> {
  return Object.fromEntries(tasks.map((t) => [t.id, people.filter((p) => !t.subject.includes(p))] as const).filter(([, p]) => p.length));
}

/** A write taken back: the tasks its files wait in are of its people no more, unless by another file they are of. */
function letTasksGo(tree: Tree, backs: Back[]): void {
  const off = new Map<string, Set<string>>();
  for (const b of backs) for (const [t, people] of Object.entries(b.tasks ?? {})) off.set(t, new Set([...(off.get(t) ?? []), ...people]));
  for (const [id, people] of off) {
    const t = tree.get<Task>(id);
    if (!t || t.type !== "task" || t.retracted || t.state === "done" || t.state === "dropped") continue;
    const still = new Set(t.where.flatMap((w) => (fileId(w) ? [tree.get<Input>(fileId(w)!)].flatMap((i) => (i?.type === "input" ? materialPersons(tree, i) : [])) : [])));
    const gone = t.subject.filter((p) => people.has(p) && !still.has(p));
    if (gone.length) update<Task>(tree, id, "task", (x) => ({ ...x, subject: x.subject.filter((p) => !gone.includes(p)) }), { op: "task.edit", summary: `${id}: no longer of ${gone.join(", ")} (a write of the material taken back)` });
  }
}

/**
 * The files written, those that pass their check. The caller holds the tree lock and commits; then `committed` with the
 * research's head keeps what was done under the write's id. A failure as it writes is the command's rollback, whole.
 * `agent`: written by an agent — no frames, no sort's proposals taken, and no Undo of the person's write.
 */
export function saveMaterial(tree: Tree, ask: SaveAsk, by: string, how: { agent?: boolean } = {}): { saved: Saved; committed: () => void } {
  const agent = !!how.agent || /^N\d+$/u.test(tree.actor);
  if (agent && ask.items.some((i) => (i.regions ?? undefined) !== undefined || (i.sort ?? undefined) !== undefined))
    throw new UsageError("the frames of photos and a sort's proposals are taken by the person in the Strom app, never by an agent: nothing written", { code: "app.only", hint: "strom input regions I… --propose - — an agent proposes frames" });
  const again = savedBefore(tree, ask);
  if (again) return { saved: again, committed: () => {} };
  const { op } = ask;
  // begun once and never said done: its strom ended on the way
  const begun = op ? readKept(tree, op) : undefined;
  const headNow = () => {
    resetCache(tree.root);
    return gitHead(tree.root) ?? "";
  };
  const parent = headNow();
  const last = agent ? new Map<string, Last>() : lastWrites(tree, ask.items.flatMap((i) => (i.sort ? [] : (fileId(String(i.id)) ?? []))), op);
  const checked = ask.items.map((raw): Checked | Extract<SaveResult, { ok: false }> => {
    try {
      return checkItem(tree, raw, op, last);
    } catch (e) {
      if (!(e instanceof StromError) || !e.code?.startsWith("material.")) throw e;
      return { id: String(raw.id), ok: false, code: e.code, error: e.message, ...(e.params && Object.keys(e.params).length ? { params: e.params } : {}) };
    }
  });
  const good = checked.filter((c): c is Checked => !("ok" in c));
  const before = new Map(good.map((c) => [c.id, beforeOf(tree, c.id)]));
  const parts: Record<string, FileParts> = { ...Object.fromEntries(good.map((c) => [c.id, partsOf(tree.get<Input>(c.id)!)])), ...begun?.parts };
  const tasks: Record<string, Record<string, string[]>> = { ...begun?.tasks };
  for (const c of good) {
    const more = [...new Set([...c.add, ...c.named])];
    if (tasks[c.id] || !more.length || tree.get<Input>(c.id)!.state !== "new") continue;
    const of = tasksWithout(holding(tree, c.id), more);
    if (Object.keys(of).length) tasks[c.id] = of;
  }
  if (op && good.length && !tree.dryRun) {
    // taken back with the rest when the command fails
    tree.remember(fileOf(tree.root, op));
    writeKept(tree, { op, at: new Date().toISOString(), asked: askedOf(ask), before: { ...Object.fromEntries(before), ...begun?.before }, parts, tasks, logs: [...(begun?.logs ?? []), tree.opsLog] });
  }
  // what the ended one left uncommitted: committed with this
  for (const l of begun?.logs ?? []) tree.endedLogs.add(l);
  const out: Saved = { ...(op ? { op } : {}), results: [], files: good.map((c) => c.id), changed: [], kept: [] };
  const warnings: NonNullable<Saved["warnings"]> = [];
  for (const c of checked) {
    if ("ok" in c) {
      out.results.push(c);
      continue;
    }
    const { id, values, remove, regions } = c;
    const add = [...new Set([...c.add, ...c.named])];
    const written = tree.written.length;
    if (c.back) {
      takeBack(tree, id, c.back, { add, remove, addHouses: c.addHouses, removeHouses: c.removeHouses, regions: !!regions && regionsVersion(regionsOf(tree.get<Input>(id)!)) === regions.base });
      // an Undo itself taken back: the tasks the file waits in are of its people again
      for (const [t, people] of Object.entries(tasks[id] ?? {}))
        update<Task>(tree, t, "task", (x) => ({ ...x, subject: [...new Set([...x.subject, ...people])] }), { op: "task.edit", summary: `${t}: of ${people.join(", ")} too (the material)`, targets: people });
    } else {
      const edited: Edited | undefined = FIELDS.some((k) => values[k] !== undefined) ? editMaterial(tree, [id], values, by) : undefined;
      // the people the frames name with the others, before the frames: one write of them, the same when it is done again
      const assigned: Assigned | undefined = add.length || remove.length ? assignMaterial(tree, { files: [id], add, remove, most: SAVE_MOST_PEOPLE + REGIONS_MOST }) : undefined;
      if (c.addHouses.length || c.removeHouses.length) assignHouses(tree, id, { add: c.addHouses, remove: c.removeHouses });
      if (regions) setRegions(tree, id, regions.list, regions.base, { offered: regions.offered });
      for (const w of edited?.warnings ?? []) warnings.push({ code: w.code, params: { ...w.params, id } });
      out.kept.push(...(assigned?.kept ?? []));
    }
    // what the write did: against what the file was — of a write ended on the way, what it was before that one, where the
    // file is as asked already
    const old = before.get(id)!;
    const first = begun?.before[id];
    const now = beforeOf(tree, id);
    const was: SaveChanged["was"] = {};
    for (const k of FIELDS) {
      const want = values[k];
      // (a value changed by hand since the write taken back: left as it is)
      if (want === undefined || now[k] !== want) continue;
      if (old[k] !== want) was[k] = old[k]!;
      else if (first && first[k] !== undefined && first[k] !== want) was[k] = first[k]!;
    }
    const gained = (is: string[], a: string[], b: string[] | undefined, asked: string[]) => asked.filter((x) => is.includes(x) && !(a.includes(x) && !(b && !b.includes(x))));
    const lost = (is: string[], a: string[], b: string[] | undefined, asked: string[]) => asked.filter((x) => !is.includes(x) && (a.includes(x) || !!b?.includes(x)));
    const framed = regions ? regionsOf(tree.get<Input>(id)!).flatMap((r) => r.personId ?? []) : [];
    const added = gained(now.persons, old.persons, first?.persons, [...new Set([...add, ...framed])]);
    const removed = lost(now.persons, old.persons, first?.persons, remove);
    const addedHouses = gained(now.houses!, old.houses!, first?.houses, c.addHouses);
    const removedHouses = lost(now.houses!, old.houses!, first?.houses, c.removeHouses);
    const is = partsOf(tree.get<Input>(id)!);
    let version: string | undefined;
    if (regions && partChanged("regions", parts[id]!, is)) {
      was.regions = regionsOf(parts[id]!.regions);
      was.regionsVersion = regionsVersion(was.regions);
      version = regionsVersion(regionsOf(is.regions));
    }
    if (Object.keys(was).length || added.length || removed.length || addedHouses.length || removedHouses.length || tree.written.length > written) {
      out.results.push({ id: c.sent, ok: true, changed: true, was, added, removed, addedHouses, removedHouses, ...(version !== undefined ? { regionsVersion: version } : {}) });
      out.changed.push(id);
    } else out.results.push({ id: c.sent, ok: true, changed: false });
  }
  letTasksGo(tree, good.flatMap((c) => c.back ?? []));
  if (warnings.length) out.warnings = warnings;
  // all of it written by the one that ended, never committed: something of this command's own for a commit to hold
  if (good.length && !tree.dryRun && !tree.uncommitted().length && [...tree.endedLogs].some((l) => fs.existsSync(path.join(tree.root, l)) && showFile(tree.root, "HEAD", l) === undefined))
    tree.put(tree.get<Input>(good[0]!.id)!, { op: "input.edit", targets: [good[0]!.id], summary: `${good[0]!.id}: a write of the material that ended on the way brought to its end` });
  const at = new Date().toISOString();
  const back: Record<string, Back> = {};
  for (const c of good) {
    const b = backOf(parts[c.id]!, partsOf(tree.get<Input>(c.id)!), { at, accepted: c.sort || !!c.back?.accepted, tasks: tasks[c.id] });
    if (b) back[c.id] = b;
  }
  const committed = () => {
    if (!op || tree.dryRun) return;
    const { op: _, ...done } = out;
    writeKept(tree, { op, at: new Date().toISOString(), asked: askedOf(ask), before: {}, back, done: { ...done, parent, head: headNow() } });
    prune(tree.root);
  };
  return { saved: out, committed };
}
