// Many files of the family's material written at once (strom input save; the bridge's POST /material/save, feature
// material.save): each file's title, kind and date (editMaterial) and the people it is of (assignMaterial) under one lock
// and in one commit. A file is written whole or not at all; one refused never stops the others.
//
// A write of the Strom app's carries its own id (`op`, a UUID): the app that lost the answer sends the same again and gets
// what the first one did (`again`), with what takes it back. So what the files were before is kept beside the research
// (.strom/cache/material-saves/<op>.json) before the first of them is written, what was done once it is committed: a
// write whose strom was ended between them is brought to its end by the same id, and still says what the files were.
// Kept two days, the last 200; signed with the research's seal key, one not signed here is as none (an agent may write in .strom).

import fs from "node:fs";
import path from "node:path";
import { StromError, UsageError } from "./errors.ts";
import { head as gitHead, resetCache, showFile } from "./git.ts";
import { canonicalize, readJsonIfExists, writeJson } from "./json.ts";
import { assignMaterial, checkAsked, checkEdit, editMaterial, live, MATERIAL_MOST_EDIT, MATERIAL_MOST_PEOPLE, materialPersons, type Assigned, type Edited } from "./material.ts";
import type { Input } from "./model.ts";
import { normId } from "./records.ts";
import { sha256, signRecord, verifyRecord } from "./seal.ts";
import type { Tree } from "./tree.ts";

/** The most files one write takes. */
export const MATERIAL_MOST_SAVE = MATERIAL_MOST_EDIT;
const KEEP_MS = 48 * 60 * 60_000;
const KEEP_MOST = 200;
const KIND = "material.save";
const OP_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu;

type Values = { title?: string; kind?: string; date?: string };
const FIELDS = ["title", "kind", "date"] as const;
const ITEM_KEYS = new Set<string>(["id", ...FIELDS, "add", "remove"]);

/** What came of a file: written whole (`was`, `added`, `removed` take it back), nothing to change, or refused and why. */
export type SaveResult =
  | { id: string; ok: true; changed: true; was: Values; added: string[]; removed: string[] }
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
}

/** A file's part of the write checked whole: the values as they are kept, the people as they are now — or refused. */
function checkItem(tree: Tree, raw: Record<string, unknown>): Checked {
  const other = Object.keys(raw).find((k) => !ITEM_KEYS.has(k));
  if (other !== undefined) throw bad(`${other.slice(0, 40)}: not of this write (title, kind, date, add, remove)`, { field: other.slice(0, 40) });
  const given: Values = {};
  for (const k of FIELDS) {
    const v = raw[k];
    if (v === undefined || v === null) continue;
    if (typeof v !== "string" || v.length > 2000) throw bad(`${k}: text ("" takes it off)`, { field: k });
    given[k] = v;
  }
  const people = (k: "add" | "remove"): string[] => {
    const v = raw[k];
    if (v === undefined || v === null) return [];
    if (!Array.isArray(v) || v.length > MATERIAL_MOST_PEOPLE || !v.every((p) => typeof p === "string" && p.length <= 40)) throw bad(`${k}: up to ${MATERIAL_MOST_PEOPLE} people (P…)`, { field: k });
    return v as string[];
  };
  const add = people("add");
  const remove = people("remove");
  const edits = FIELDS.some((k) => given[k] !== undefined);
  if (!edits && !add.length && !remove.length) throw bad("nothing to write: give title, kind, date, add or remove");
  checkAsked(tree, { files: [String(raw.id)], add, remove });
  const values = edits ? checkEdit(given) : {};
  const now = (ids: string[]) => [...new Set(ids.map((p) => live(tree, normId(p, "person"))))];
  return { sent: String(raw.id), id: fileId(String(raw.id))!, values, add: now(add), remove: now(remove) };
}

/** What a file is before the write: only what the write is of. */
interface Before extends Values {
  persons: string[];
}
function beforeOf(tree: Tree, id: string): Before {
  const i = tree.get<Input>(id)!;
  return { title: i.title ?? "", kind: i.materialKind ?? "", date: i.date ?? "", persons: materialPersons(tree, i) };
}

/** What is kept of a write by its id: what its files were, and once it is committed what it did. */
interface Kept {
  op: string;
  at: string;
  /** Of what was asked: the same id with another content is refused. */
  asked: string;
  before: Record<string, Before>;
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

/**
 * The files written, those that pass their check. The caller holds the tree lock and commits; then `committed` with the
 * research's head keeps what was done under the write's id. A failure as it writes is the command's rollback, whole.
 */
export function saveMaterial(tree: Tree, ask: SaveAsk, by: string): { saved: Saved; committed: () => void } {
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
  const checked = ask.items.map((raw): Checked | Extract<SaveResult, { ok: false }> => {
    try {
      return checkItem(tree, raw);
    } catch (e) {
      if (!(e instanceof StromError) || !e.code?.startsWith("material.")) throw e;
      return { id: String(raw.id), ok: false, code: e.code, error: e.message, ...(e.params && Object.keys(e.params).length ? { params: e.params } : {}) };
    }
  });
  const good = checked.filter((c): c is Checked => !("ok" in c));
  const before = new Map(good.map((c) => [c.id, beforeOf(tree, c.id)]));
  if (op && good.length && !tree.dryRun) {
    // taken back with the rest when the command fails
    tree.remember(fileOf(tree.root, op));
    writeKept(tree, { op, at: new Date().toISOString(), asked: askedOf(ask), before: { ...Object.fromEntries(before), ...begun?.before }, logs: [...(begun?.logs ?? []), tree.opsLog] });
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
    const { id, values, add, remove } = c;
    const edited: Edited | undefined = FIELDS.some((k) => values[k] !== undefined) ? editMaterial(tree, [id], values, by) : undefined;
    const assigned: Assigned | undefined = add.length || remove.length ? assignMaterial(tree, { files: [id], add, remove }) : undefined;
    for (const w of edited?.warnings ?? []) warnings.push({ code: w.code, params: { ...w.params, id } });
    out.kept.push(...(assigned?.kept ?? []));
    // what the write did: against what the file was — of a write ended on the way, what it was before that one, where the
    // file is as asked already
    const old = before.get(id)!;
    const first = begun?.before[id];
    const now = beforeOf(tree, id);
    const was: Values = {};
    for (const k of FIELDS) {
      const want = values[k];
      if (want === undefined) continue;
      if (old[k] !== want) was[k] = old[k]!;
      else if (first && first[k] !== undefined && first[k] !== want) was[k] = first[k]!;
    }
    const had = (p: string) => old.persons.includes(p) && !(first && !first.persons.includes(p));
    const lacked = (p: string) => !old.persons.includes(p) && !first?.persons.includes(p);
    const added = add.filter((p) => now.persons.includes(p) && !had(p));
    const removed = remove.filter((p) => !now.persons.includes(p) && !lacked(p));
    if (Object.keys(was).length || added.length || removed.length || edited?.changed.length || assigned?.changed.length) {
      out.results.push({ id: c.sent, ok: true, changed: true, was, added, removed });
      out.changed.push(id);
    } else out.results.push({ id: c.sent, ok: true, changed: false });
  }
  if (warnings.length) out.warnings = warnings;
  // all of it written by the one that ended, never committed: something of this command's own for a commit to hold
  if (good.length && !tree.dryRun && !tree.uncommitted().length && [...tree.endedLogs].some((l) => fs.existsSync(path.join(tree.root, l)) && showFile(tree.root, "HEAD", l) === undefined))
    tree.put(tree.get<Input>(good[0]!.id)!, { op: "input.edit", targets: [good[0]!.id], summary: `${good[0]!.id}: a write of the material that ended on the way brought to its end` });
  const committed = () => {
    if (!op || tree.dryRun) return;
    const { op: _, ...done } = out;
    writeKept(tree, { op, at: new Date().toISOString(), asked: askedOf(ask), before: {}, done: { ...done, parent, head: headNow() } });
    prune(tree.root);
  };
  return { saved: out, committed };
}
