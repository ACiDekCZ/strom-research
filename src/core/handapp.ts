// What the Strom app shows of a task before it is handed over (spec 201 U1, the bridge: GET handover/preview and
// handover/texts): the same package the terminal's preview is of (core/taskpack.ts packTask), as numbers, scans with the
// reason each stays here, and texts one by one with the places where somebody living may still be named. Reads alone.

import path from "node:path";
import { birthYearOf } from "./originalids.ts";
import { StromError, UsageError } from "./errors.ts";
import { recordLabel } from "./find.ts";
import { citedBy } from "./handfields.ts";
import { fromNameOf, handFile } from "./handfile.ts";
import { textsRead } from "./handkept.ts";
import { assertHandable, assertHandsOver, beforeHanded, isHanded } from "./handover.ts";
import { idOrder } from "./idorder.ts";
import type { AnyRecord, Person, Source, Task } from "./model.ts";
import type { Env } from "./paths.ts";
import { displayName } from "./people.ts";
import { assertNotHeld } from "./session.ts";
import { packTask, textsToRead, TASK_PACK_LIMITS, type TaskPack } from "./taskpack.ts";
import { droppable, NOTE_KIND, textKey, textKind, type OutText } from "./tasktexts.ts";
import type { Tree } from "./tree.ts";

/** What the person set in the app, as it asks and as it hands over. */
export interface HandAsk {
  task: string;
  to: "person" | "computer";
  with?: readonly string[];
  without?: readonly string[];
  drop?: readonly string[];
  /** The hand-over a new file is made instead of. */
  again?: string;
}

/** Whether the task can be handed over so, by the order the terminal says it in; the task as it would be. */
export function assertHands(tree: Tree, env: Env, id: string, again?: string): Task {
  const t = tree.get<Task>(id);
  if (t?.type !== "task" || t.retracted) throw new UsageError(`no task ${id}`, { hint: "strom task list", code: "task.none", params: { task: id } });
  if (again !== undefined && !t.handovers?.some((h) => h.id === again)) throw new UsageError(`${id} has no such hand-over`, { hint: "strom task list --handed", code: "handover.none", params: { task: id } });
  assertNotHeld(tree, env, id);
  assertHandsOver(tree);
  const was = again !== undefined && t.handed?.id === again ? beforeHanded(t) : t;
  assertHandable(was);
  return was;
}

export const packAsked = (tree: Tree, a: HandAsk, shared: string): TaskPack =>
  packTask(tree, a.task, { audience: a.to === "computer" ? "own" : "other", with: a.with ?? [], without: a.without ?? [], drop: a.drop ?? [], shared });

export interface AppText {
  key: string;
  id: string;
  kind: string;
  on: string;
  text: string;
  read: boolean;
  /** It may stay here: the record is whole without it. */
  drop?: true;
  /** Where somebody living may still be named, in UTF-16 units. */
  marks?: { from: number; to: number; why: "name" | "surname" | "phone" }[];
}

/** The texts to read through before they go: every text of words, and any other a mark is in; the same one of a record once. */
export function appTexts(tree: Tree, p: TaskPack): AppText[] {
  const read = textsRead(tree.root);
  const at = (x: { id: string; path: string }) => `${x.id}\n${x.path}`;
  const marks = new Map<string, NonNullable<AppText["marks"]>>();
  const mark = (x: { id: string; path: string; from: number; to: number }, why: "name" | "surname" | "phone") => {
    const list = marks.get(at(x)) ?? [];
    if (!list.some((m) => m.from === x.from && m.to === x.to)) list.push({ from: x.from, to: x.to, why });
    marks.set(at(x), list);
  };
  p.names.names.forEach((x) => mark(x, "name"));
  p.names.surnames.forEach((s) => s.at.forEach((x) => mark(x, "surname")));
  p.names.phones.forEach((x) => mark(x, "phone"));
  const records = new Map<string, AnyRecord>(p.cut.records.map((r) => [r.id, r]));
  const out = new Map<string, AppText>();
  const show = new Set(textsToRead(p).map(at));
  const add = (r: AnyRecord, t: OutText) => {
    const kind = textKind(r.type, t);
    const key = textKey(kind, r.id, t.text);
    if (out.has(key)) return;
    const here = marks.get(at(t))?.sort((a, b) => a.from - b.from || a.to - b.to);
    out.set(key, { key, id: r.id, kind, on: recordLabel(tree, tree.get(r.id) ?? r), text: t.text, read: read.has(key), ...(droppable(r, t) ? { drop: true as const } : {}), ...(here ? { marks: here } : {}) });
  };
  for (const t of p.texts) if (show.has(at(t)) || marks.has(at(t))) add(records.get(t.id)!, t);
  for (const n of p.notes) {
    const key = textKey(NOTE_KIND, n.name, n.text);
    out.set(key, { key, id: n.name, kind: NOTE_KIND, on: n.name, text: n.text, read: read.has(key), drop: true });
  }
  return [...out.values()];
}

/** How many of the living a source of an image tells of: only how many, who of them is on it is not known. */
function livingOn(tree: Tree, p: TaskPack, image: string): number {
  const sources = new Set(tree.list<Source>("source").filter((s) => s.media?.includes(image) || s.clips?.some((c) => c.media === image)).map((s) => s.id));
  const who = new Set<string>();
  const { ids, about } = p.cut.living;
  for (const [id, people] of [...[...ids].map((x) => [x, [x]] as const), ...about]) {
    const r = tree.get(id);
    if (!r) continue;
    const cites = new Set<string>();
    citedBy(r, cites);
    if ([...cites].some((s) => sources.has(s))) people.forEach((x) => who.add(x));
  }
  return Math.max(1, who.size);
}

/** What an image is, for the sender: the source it is of, its image; a file of the person's by its name. */
export function scanTitle(tree: Tree, id: string): string {
  const r = tree.get(id);
  if (!r) return id;
  if (r.type !== "media") return recordLabel(tree, r);
  const s = tree.list<Source>("source").find((x) => !x.retracted && x.media?.includes(id));
  return s ? s.title : recordLabel(tree, r);
}

interface AppScan {
  id: string;
  title: string;
  bytes: number;
  in: boolean;
  why?: string;
  living?: number;
  host?: string;
  locked?: true;
}

/** An image the archive does not let be passed on: the app does not offer to add it (the terminal takes the person's word). */
export const lockedScans = (p: TaskPack): string[] => [...p.cut.stays].filter(([, w]) => w.host).map(([id]) => id);

/** The heaviest images whose leaving out is enough. */
function omit(p: TaskPack): { scan: string; bytes: number }[] {
  const { what, is, max } = p.over!;
  const by = [...p.cut.files].sort((a, b) => b.bytes - a.bytes || idOrder(a.id, b.id));
  if (what === "image") return by.filter((f) => f.bytes > max).map((f) => ({ scan: f.id, bytes: f.bytes }));
  if (what === "images" || what === "files") return by.slice(0, is - max).map((f) => ({ scan: f.id, bytes: f.bytes }));
  if (what !== "total") return [];
  const out: { scan: string; bytes: number }[] = [];
  for (let over = is - max, i = 0; over > 0 && i < by.length; over -= by[i++]!.bytes) out.push({ scan: by[i]!.id, bytes: by[i]!.bytes });
  return out;
}

/** What is over the limits, as the app reads it. */
export const overSaid = (p: TaskPack): { what: string; is: number; max: number; omit: { scan: string; bytes: number }[] } | undefined =>
  p.over && { what: p.over.what === "total" ? "bytes" : p.over.what, is: p.over.is, max: p.over.max, omit: omit(p) };

export function previewSaid(tree: Tree, env: Env, a: HandAsk, p: TaskPack, texts = appTexts(tree, p)): Record<string, unknown> {
  const { cut } = p;
  const count = (type: AnyRecord["type"]) => cut.records.filter((r) => r.type === type).length;
  const going = new Map(cut.files.map((f) => [f.id, f.bytes]));
  const scans = [...new Map([...cut.left.map((l) => [l.id, l.bytes] as const), ...going])].sort(([x], [y]) => idOrder(x, y)).map(([id, bytes]): AppScan => {
    const why = cut.stays.get(id);
    return {
      id, title: scanTitle(tree, id), bytes, in: going.has(id),
      ...(why ? { why: why.why, ...(why.why === "living" ? { living: livingOn(tree, p, id) } : {}), ...(why.host ? { host: why.host, locked: true as const } : {}) } : {}),
    };
  });
  const marked = (why: string) => texts.reduce((n, t) => n + (t.marks?.filter((m) => m.why === why).length ?? 0), 0);
  const over = overSaid(p);
  return {
    task: { id: a.task, what: tree.get<Task>(a.task)!.what }, for: a.to, can: true,
    counts: { full: cut.whole.length, named: cut.named.length + cut.stubs.length, livingBare: cut.hidden.length, sources: count("source"), searches: count("search"), books: count("recordset"), scans: cut.files.length },
    bytes: p.bytes, limitBytes: TASK_PACK_LIMITS.total,
    scans, missing: cut.missing.length,
    texts: { total: texts.length, unread: texts.filter((t) => !t.read).length },
    marks: { names: marked("name"), surnames: marked("surname"), phones: marked("phone") },
    about: cut.about.flatMap((id) => {
      const x = tree.get<Person>(id);
      const born = x && birthYearOf(x);
      return x ? [{ id, name: displayName(x), ...(born ? { born: String(born) } : {}) }] : [];
    }),
    fileName: path.basename(handFile(env, p)),
    whatOut: cut.task.what, fromName: fromNameOf(tree),
    ...(over ? { over } : {}),
  };
}

/** Why it cannot be handed over, as the preview and the refusals say it: one code of a state, the state beside it. */
export function handRefusal(e: unknown): { code: string; params: Record<string, unknown> } | undefined {
  if (!(e instanceof StromError) || !e.code) return undefined;
  if (e.code === "task.hand-state") return { code: e.code, params: { ...e.params, state: (e.textCode ?? "").split(".").at(-1) || "over" } };
  if (["task.handed", "task.hand-on", "task.hand-nothing", "task.hand-gone", "task.held"].includes(e.code)) return { code: e.code === "task.held" ? "task.hand-state" : e.code, params: { ...e.params, ...(e.code === "task.held" ? { state: "doing" } : {}) } };
  return undefined;
}

/** GET handover/preview: what would go, or why nothing can. */
export function preview(tree: Tree, env: Env, a: HandAsk, shared: string): Record<string, unknown> {
  const t = tree.get<Task>(a.task);
  try {
    // handed over already, whatever else it is: said with to whom, unless a new file is asked for instead
    assertHands(tree, env, a.task, a.again);
    return previewSaid(tree, env, a, packAsked(tree, a, shared));
  } catch (e) {
    const no = t && handRefusal(e);
    if (!no) throw e;
    return { task: { id: t.id, what: t.what }, for: a.to, can: false, ...no };
  }
}

/** GET handover/texts: every text that goes unless it is left here, those left here too. */
export function texts(tree: Tree, env: Env, a: HandAsk, shared: string): AppText[] {
  assertHands(tree, env, a.task, a.again ?? (isHanded(tree.get<Task>(a.task) ?? ({} as Task)) ? tree.get<Task>(a.task)!.handed!.id : undefined));
  return appTexts(tree, packAsked(tree, { ...a, drop: [] }, shared));
}

