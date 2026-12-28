// What only the Strom app keeps of its tree, carried by the research so that a device given the tree gets it too (spec
// 168 U2; the app's ZADANI_VYZKUM_strom-na-zarizeni.md): its lists of people, its saved views of the table and the crop
// of each portrait. The research keeps them as they came — no agent sees them (no brief, search, overview or history
// line names a list) but the lists through `strom list` (spec 190 U1, core/applists.ts: they write a list item by item,
// merged with the app's sends row by row, mergeListRows), no output for other programs or with the living protected
// carries them.
//
// In the app's GEDCOM (and given back in the research's `tree.ged` to an app that reads them, APP_READS_APP_RECORDS):
//
//   0 HEAD
//   1 _STROM_LISTS Y          (2 _DROP <a built-in list deleted>, each once)
//   1 _STROM_VIEWS Y
//   1 _STROM_CROPS Y          (the file with the app's files: a portrait without _STROM_CROP has none; given back only
//                             once the research has had a file of the app with it, its crops — before that the app's own
//                             would all be taken off at the first read, 168 D1)
//   0 @L1@ _STROM_LIST        1 _STROM_ID <the app's id>  1 _UPD <ISO time>  1 _DATA <its JSON> | 1 _DEL Y
//   0 @V1@ _STROM_VIEW        (the same)
//   2 _STROM_CROP x,y,w,h     under a portrait's OBJE, its source and turns at level 3 (_STROM_SHA, _STROM_DATA,
//                             _FAM @F…@, _TURN, _ANGLE, _MIRROR, …), kept as tag → value pairs as they came
//
// `_DATA` is read literally (no "@@" undone) and written so; its strings exactly "@X@" with X a person (INDI) or family
// (FAM) of the file are the app's references: turned into the research's (@P…@, @F…@), one it cannot find null. Given
// back each follows the merges since (the person kept), one gone is null. Each item is merged by its id: the later
// `_UPD` wins, a deletion is a mark that wins as any change; one missing from a file is no deletion. `_STROM_NOTERR` is
// passed by: the person's "no error" goes through /quality alone (V5).
//
// Kept in data/app/ (lists.json, views.json, crops.json), written as one logged operation `app.records` — its summary
// counts only, never a name. No SCHEMA_VERSION raised: an older strom leaves the files be.

import path from "node:path";
import { children, val, type GedNode } from "../gedcom/parse.ts";
import type { GedWriter } from "../gedcom/lines.ts";
import { readJsonIfExists, stringifyCanonical } from "./json.ts";
import type { Family, Person } from "./model.ts";
import type { Tree } from "./tree.ts";
import { showFiles } from "./git.ts";

export const APP_LISTS_FILE = "data/app/lists.json";
export const APP_VIEWS_FILE = "data/app/views.json";
export const APP_CROPS_FILE = "data/app/crops.json";

/** So many lists and views a tree keeps at most (deletion marks counted); an item past it is not written, said. */
export const APP_LISTS_MAX = 1000;
export const APP_VIEWS_MAX = 200;
/** A `_DATA` of more bytes (UTF-8, its lines joined) is not written, said. */
export const APP_DATA_MAX = 256 * 1024;
/** An id or a built-in list's name of more characters is no id. */
const ID_MAX = 200;

export type AppItemKind = "list" | "view";

/** One list or view as the research keeps it: its JSON with the research's references (@P…@, @F…@). */
export interface AppItem {
  id: string;
  upd: string;
  del?: true;
  data?: Record<string, unknown>;
  /**
   * A list strom wrote (strom list, spec 190 U1): the app's version that write started from (LIST_NEVER_SEEN: a list
   * strom made). Kept in the research only, never given to the app: a version of the app later than it is merged row by
   * row with what strom wrote since (mergeListRows), not taken over it nor skipped.
   */
  base?: string;
}

/**
 * What a list of the app holds (spec 191): people (its data says no `kind`, as every list before, or "people"), houses
 * (`houses`) or files of the material (`media`); other — a kind of a newer app this strom does not know. Only a list of
 * people is worked by strom; the others are kept and given back as they came.
 */
export type ListOf = "people" | "houses" | "media" | "other";

export function listOf(data: Record<string, unknown> | undefined): ListOf {
  const k = data?.kind;
  if (typeof k !== "string" || k === "people") return "people";
  return k === "houses" || k === "media" ? k : "other";
}

/**
 * Whether a list keeps itself up to date (what is on it comes from its rule): the app's ready-made one, an automatic one,
 * one of a custom rule — also of a rule the app that sent it could not read whole (`customUnknown`; specs 136, 202).
 */
export function autoOf(d: Record<string, unknown>): boolean {
  if (d.builtin !== undefined) return true;
  if (d.dynamic === true) return true;
  const custom = isObj(d.custom) ? d.custom : isObj(d.customUnknown) ? d.customUnknown : undefined;
  return custom?.auto === true;
}

/** The base of a list strom made itself: any version of the app is later. */
export const LIST_NEVER_SEEN = "1970-01-01T00:00:00.000Z";

/** One list or view as a file carries it: its JSON with the file's references (@I7@) as they came. */
export interface AppItemIn extends AppItem {
  kind: AppItemKind;
}

/** A portrait's crop: its frame and the lines below it, as they came (_FAM: the research's family once taken). */
export interface AppCrop {
  box: string;
  lines: [string, string][];
}

/** A crop kept: of the portrait of this file (its key: the original's hash, else its bytes'). */
export interface AppCropKept extends AppCrop {
  file: string;
}

/** An item a file carries that is not written, and why: its JSON unreadable, or too large / one too many. */
export interface AppItemLeft {
  kind: AppItemKind;
  id?: string;
  code: "app.unreadable" | "app.tooLarge";
}

/** What a file of the app carries of these (core/sync.ts readTreeFile). */
export interface AppRecordsIn {
  /** The header says the file carries its lists (_STROM_LISTS Y): the built-in lists deleted (_DROP). */
  lists?: { drop: string[] };
  /** The header says the file carries its views (_STROM_VIEWS Y). */
  views?: true;
  /** The header says the file carries the crops of its portraits (_STROM_CROPS Y). */
  crops?: true;
  /** The lists and views, in the file's order. */
  items: AppItemIn[];
  /** Those that cannot be taken. */
  left: AppItemLeft[];
  /**
   * The research's commit the app was given its tree from (the file's _STROM_HEAD): which of the rows strom wrote on a
   * list the app had (mergeListRows).
   */
  head?: string;
  /** What the window held of them after its last send ("list:<id>" → its `_UPD`), where it says so. */
  held?: () => Map<string, string> | undefined;
  /** Whether nothing the app sent since could know what is on its automatic lists better (core/sync.ts appSendNewest); none: no. */
  newest?: () => boolean;
}

const yes = (v: string | undefined) => /^y(es)?$/iu.test(v?.trim() ?? "");
const XREF = /^@([^@\s]+)@$/u;

/** An ISO 8601 time, as `_UPD` must be: its milliseconds since 1970, none if it is no time. */
function timeOf(v: string | undefined): number | undefined {
  const s = v?.trim();
  if (!s || !/^\d{4}-\d{2}-\d{2}T/u.test(s)) return undefined;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : undefined;
}

/** An id as the app gives it: one line, NFC, of some characters (anything else none). */
function idOf(v: string | undefined): string | undefined {
  const s = v?.normalize("NFC").trim();
  return s && s.length <= ID_MAX && !/[\p{Cc}�]/u.test(s) ? s : undefined;
}

/** The lists, views and header marks of the app's file (only the Strom app's: its `1 SOUR STROM`). */
export function gedAppRecords(records: readonly GedNode[], head: GedNode | undefined): AppRecordsIn {
  const out: AppRecordsIn = { items: [], left: [] };
  if (head) {
    const lists = children(head, "_STROM_LISTS").find((n) => yes(n.value));
    if (lists) out.lists = { drop: [...new Set(children(lists, "_DROP").map((n) => idOf(n.value)).filter((x): x is string => !!x))] };
    if (children(head, "_STROM_VIEWS").some((n) => yes(n.value))) out.views = true;
    if (children(head, "_STROM_CROPS").some((n) => yes(n.value))) out.crops = true;
  }
  for (const r of records) {
    const kind: AppItemKind | undefined = r.tag === "_STROM_LIST" ? "list" : r.tag === "_STROM_VIEW" ? "view" : undefined;
    if (!kind) continue;
    const id = idOf(val(r, "_STROM_ID"));
    const updRaw = val(r, "_UPD");
    const upd = timeOf(updRaw) !== undefined ? updRaw!.trim() : undefined;
    if (!id || !upd) {
      out.left.push({ kind, ...(id ? { id } : {}), code: "app.unreadable" });
      continue;
    }
    if (yes(val(r, "_DEL"))) {
      out.items.push({ kind, id, upd, del: true });
      continue;
    }
    const node = r.children.find((c) => c.tag === "_DATA");
    // its lines as they were written: no "@@" undone (the app doubles a string of its own that begins with "@")
    const text = node ? (node.raw ?? node.value) : undefined;
    if (text === undefined) {
      out.left.push({ kind, id, code: "app.unreadable" });
      continue;
    }
    if (Buffer.byteLength(text, "utf8") > APP_DATA_MAX) {
      out.left.push({ kind, id, code: "app.tooLarge" });
      continue;
    }
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      out.left.push({ kind, id, code: "app.unreadable" });
      continue;
    }
    out.items.push({ kind, id, upd, data: composed(data) as Record<string, unknown> });
  }
  return out;
}

/** Its texts composed (NFC), as the research keeps every text — keys too; the rest as it came. */
function composed(v: unknown): unknown {
  if (typeof v === "string") return v.normalize("NFC");
  if (Array.isArray(v)) return v.map(composed);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k.normalize("NFC"), composed(x)]));
  return v;
}

/** The crop under a portrait's OBJE (`2 _STROM_CROP x,y,w,h` and its lines), as it came; none: none. */
export function cropOfObje(node: GedNode): AppCrop | undefined {
  const c = node.children.find((x) => x.tag === "_STROM_CROP");
  const box = c?.value.trim();
  if (!c || !box) return undefined;
  return { box: box.normalize("NFC"), lines: c.children.map((l) => [l.tag, l.value.trim().normalize("NFC")] as [string, string]) };
}

/**
 * A GEDCOM text with the lines of these emptied (the lists' and views' records, the header's marks, a crop and the
 * lines below it), every other line where it was: what an agent may search of a file the person gave (strom grep).
 */
export function withoutAppRecords(text: string): string {
  if (!/_STROM_(?:LIST|VIEW|CROP)/u.test(text)) return text;
  let hide = -1;
  return text
    .split("\n")
    .map((line) => {
      const m = /^\s*(\d+)\s+(?:@[^@]+@\s+)?(\S+)/u.exec(line);
      if (!m) return hide >= 0 ? "" : line;
      const level = Number(m[1]);
      if (hide >= 0 && level > hide) return "";
      hide = -1;
      if (/^_STROM_(?:LISTS?|VIEWS?|CROPS?)$/u.test(m[2]!)) {
        hide = level;
        return "";
      }
      return line;
    })
    .join("\n");
}

/** Whether a file carries anything of these: something to take even where it brings nothing else. */
export function carriesAppRecords(a: AppRecordsIn | undefined, cropsOf?: () => boolean): boolean {
  return !!a && (a.items.length > 0 || a.left.length > 0 || (a.lists?.drop.length ?? 0) > 0 || (!!a.crops && (cropsOf?.() ?? false)));
}

// ── kept ──────────────────────────────────────────────────────────────────────────────────────────────────────

interface ListsFile {
  drop: string[];
  items: AppItem[];
}
interface ViewsFile {
  items: AppItem[];
}
interface CropsFile {
  crops: Record<string, AppCropKept>;
  /** A file of the app said it carries its crops (_STROM_CROPS Y): the research has them, its files given back say so (168 D1). */
  received?: true;
}

/** A file of these as it is kept (unreadable — damaged by hand: none, written again whole at the next send). */
function kept<T>(tree: { root: string }, rel: string): Partial<T> | undefined {
  try {
    return readJsonIfExists<Partial<T>>(path.join(tree.root, ...rel.split("/")));
  } catch {
    return undefined;
  }
}

const itemsOf = (v: unknown): AppItem[] =>
  Array.isArray(v)
    ? v.filter((x): x is AppItem => !!x && typeof x === "object" && typeof (x as AppItem).id === "string" && typeof (x as AppItem).upd === "string")
    : [];

/** The lists the research keeps of the app (none: none). */
export function readAppLists(tree: { root: string }): ListsFile {
  const f = kept<ListsFile>(tree, APP_LISTS_FILE);
  return { drop: Array.isArray(f?.drop) ? f.drop.filter((x): x is string => typeof x === "string") : [], items: itemsOf(f?.items) };
}

/** The views of the table the research keeps of the app. */
export function readAppViews(tree: { root: string }): ViewsFile {
  return { items: itemsOf(kept<ViewsFile>(tree, APP_VIEWS_FILE)?.items) };
}

/** The lists and views the research kept at a commit of its ("list:<id>" → its `_UPD`), none where that commit is not here. */
export function appItemsAt(tree: { root: string }, commit: string): Map<string, string> | undefined {
  if (!/^[0-9a-f]{7,64}$/iu.test(commit)) return undefined;
  try {
    const files = showFiles(tree.root, commit, [APP_LISTS_FILE, APP_VIEWS_FILE]);
    const of = (kind: AppItemKind, rel: string) => itemsOf((JSON.parse(files.get(rel) ?? "{}") as { items?: unknown }).items).map((x): [string, string] => [`${kind}:${x.id}`, x.upd]);
    return new Map([...of("list", APP_LISTS_FILE), ...of("view", APP_VIEWS_FILE)]);
  } catch {
    return undefined;
  }
}

/** The crops of the portraits the research keeps of the app, by the person (P…). */
export function readAppCrops(tree: { root: string }): CropsFile {
  const f = kept<CropsFile>(tree, APP_CROPS_FILE);
  const crops: Record<string, AppCropKept> = {};
  if (f?.crops && typeof f.crops === "object")
    for (const [k, v] of Object.entries(f.crops)) if (v && typeof v.file === "string" && typeof v.box === "string" && Array.isArray(v.lines)) crops[k] = v;
  return { crops, ...(f?.received === true ? { received: true as const } : {}) };
}

/** A JSON value with each string exactly "@X@" put through `ref` (undefined: as it is); keys never. */
export function mapRefs(v: unknown, ref: (x: string) => string | null | undefined): unknown {
  if (typeof v === "string") {
    const m = XREF.exec(v);
    if (!m) return v;
    const to = ref(m[1]!);
    return to === undefined ? v : to;
  }
  if (Array.isArray(v)) return v.map((x) => mapRefs(x, ref));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapRefs(x, ref)]));
  return v;
}

/** How a file's references are taken: its person (INDI xref) or family (FAM xref) → the research's ID, none found null; not one of its records: undefined. */
export interface AppRefs {
  person(xref: string): string | null | undefined;
  family(xref: string): string | null | undefined;
}

/** Each "@X@" of a file → "@P…@" / "@F…@" of the research, null where it has none; anything else as it is. */
function refsIn(refs: AppRefs) {
  return (x: string): string | null | undefined => {
    const p = refs.person(x);
    if (p !== undefined) return p === null ? null : `@${p}@`;
    const f = refs.family(x);
    if (f !== undefined) return f === null ? null : `@${f}@`;
    return undefined;
  };
}

/** What a portrait's crop of the file is in the research: its lines with `_FAM` the research's family (one it lacks: left out). */
function cropIn(c: AppCrop, refs: AppRefs): AppCrop {
  const lines: [string, string][] = [];
  for (const [tag, value] of c.lines) {
    if (tag !== "_FAM") {
      lines.push([tag, value]);
      continue;
    }
    const m = XREF.exec(value);
    const f = m ? refs.family(m[1]!) : undefined;
    if (f) lines.push([tag, `@${f}@`]);
  }
  return { box: c.box, lines };
}

/** A portrait of a person in a send: who (the research's P…, once taken), the file's key, its crop if it has one. */
export interface PortraitIn {
  person: string;
  file: string;
  crop?: AppCrop;
}

/** What was taken: whether anything changed, and what was not written (for the app's answer). */
export interface AppTaken {
  changed: boolean;
  left: AppItemLeft[];
}

/**
 * Take what a file of the app carries of its lists, views and portraits' crops (inside the tree's lock): merged item by
 * item (the later `_UPD` wins; the same time: the one kept), a deletion kept as a mark, nothing removed for being
 * missing; what is on an automatic list, which the app works out anew without a later `_UPD`, taken from its newest send
 * (listContentNow); the built-in lists deleted joined; a crop set with its portrait, taken off where the header says crops, the
 * portrait comes without one and the app could hold the research's crop (`given`, core/sync.ts appCropsGiven; none: never
 * taken off) — never all of them at once from a file that carries not one (1215). One logged operation, its summary only
 * counts.
 */
export function takeAppRecords(tree: Tree, incoming: AppRecordsIn, refs: AppRefs, portraits: readonly PortraitIn[] = [], given?: (person: string, kept: AppCropKept) => boolean): AppTaken {
  const left = [...incoming.left];
  const ref = refsIn(refs);
  const files: { rel: string; content: string }[] = [];
  let changedItems = 0;
  let deleted = 0;
  // the lists as the app was given them (the research at the file's _STROM_HEAD), read once and only when needed
  let givenLists: AppItem[] | null | undefined;
  const givenRows = (id: string): { rows: Set<string>; described: string | null } | undefined => {
    if (givenLists === undefined) {
      givenLists = null;
      if (incoming.head && /^[0-9a-f]{7,64}$/iu.test(incoming.head))
        try {
          const text = showFiles(tree.root, incoming.head, [APP_LISTS_FILE]).get(APP_LISTS_FILE);
          const parsed = text ? (JSON.parse(text) as { items?: unknown }) : undefined;
          givenLists = Array.isArray(parsed?.items) ? (parsed.items as AppItem[]) : text === undefined ? [] : null;
        } catch {
          givenLists = null;
        }
    }
    if (!givenLists) return undefined;
    const it = givenLists.find((x) => x && x.id === id);
    const persons = it?.data && Array.isArray(it.data.personIds) ? it.data.personIds : [];
    const d = it?.data?.description;
    return { rows: new Set(persons.map((x) => personRef(tree, x)).filter((x): x is string => !!x)), described: isObj(d) && typeof d.at === "string" ? d.at : null };
  };
  let held: Map<string, string> | null | undefined = null;
  let newest: boolean | undefined;
  const merge = (kept: AppItem[], kind: AppItemKind, max: number): boolean => {
    let changed = false;
    for (const it of incoming.items.filter((x) => x.kind === kind)) {
      const item: AppItem = { id: it.id, upd: it.upd, ...(it.del ? { del: true as const } : { data: mapRefs(it.data, ref) as Record<string, unknown> }) };
      const at = kept.findIndex((x) => x.id === it.id);
      if (at < 0) {
        if (kept.length >= max) {
          left.push({ kind, id: it.id, code: "app.tooLarge" });
          continue;
        }
        kept.push(item);
      } else {
        const was = kept[at]!;
        const content = kind === "list" ? listContentNow(was, item) : undefined;
        if (content) {
          if (!(newest ??= incoming.newest?.() ?? false)) continue;
          kept[at] = content;
        } else if (kind === "list" && was.base !== undefined && !was.del) {
          // a list strom wrote since the app's version it started from: the app's later one merged row by row (190 U1)
          const given = givenRows(it.id);
          const merged = mergeListRows(tree, was, item, given?.rows, given?.described);
          if (!merged) continue;
          kept[at] = merged;
        } else {
          const [then, last] = [timeOf(item.upd) ?? 0, timeOf(was.upd) ?? 0];
          if (then <= last) {
            // the app's undo sets an item back with its earlier time: taken from the very window that sent the change it
            // undoes (its own, nothing written by another since); a window that has it from before sets nothing back
            const own = then < last ? (held === null ? (held = incoming.held?.()) : held)?.get(`${kind}:${it.id}`) : undefined;
            const near = (t: string) => Math.abs(last - (timeOf(t) ?? 0)) < 1000;
            if (own === undefined || own === item.upd || !(near(own) || near(item.upd))) continue;
            item.upd = new Date(last + 1).toISOString();
          }
          kept[at] = keepKind(was, item);
        }
      }
      changed = true;
      changedItems++;
      if (item.del) deleted++;
    }
    return changed;
  };
  const lists = readAppLists(tree);
  let listsChanged = merge(lists.items, "list", APP_LISTS_MAX);
  for (const d of incoming.lists?.drop ?? [])
    if (!lists.drop.includes(d)) {
      lists.drop.push(d);
      listsChanged = true;
    }
  if (listsChanged) files.push({ rel: APP_LISTS_FILE, content: stringifyCanonical(lists) });
  const views = readAppViews(tree);
  if (merge(views.items, "view", APP_VIEWS_MAX)) files.push({ rel: APP_VIEWS_FILE, content: stringifyCanonical(views) });
  const crops = readAppCrops(tree);
  let cropsSet = 0;
  const off: string[] = [];
  for (const p of portraits) {
    const was = crops.crops[p.person];
    if (p.crop) {
      const next: AppCropKept = { file: p.file, ...cropIn(p.crop, refs) };
      // (compared as kept: its keys in order — found 15. 12.: each send counted every crop as set)
      if (was && stringifyCanonical(was) === stringifyCanonical(next)) continue;
      crops.crops[p.person] = next;
      cropsSet++;
    } else if (incoming.crops && was && given?.(p.person, was)) {
      // the header says the file carries the crops: this portrait has none (taken off, or a new one without) — of a
      // crop the app was given with its source (one it could not hold it never had: no removal, found 15. 12.)
      off.push(p.person);
    }
  }
  // a file that says it carries the crops and carries not one, where more than one would go: an app that kept none of
  // them (found 15. 12.: its sources not in its tree, every crop of the research taken off), not the person — all kept
  if (off.length > 1 && !portraits.some((p) => p.crop)) off.length = 0;
  for (const person of off) delete crops.crops[person];
  const cropsChanged = cropsSet + off.length;
  // the first file that says it carries the crops: from now on the research has them all and says so (168 D1)
  const firstCrops = !!incoming.crops && !crops.received;
  if (firstCrops) crops.received = true;
  if (cropsChanged || firstCrops) files.push({ rel: APP_CROPS_FILE, content: stringifyCanonical(crops) });
  if (!files.length) return { changed: false, left };
  const said = [
    changedItems ? `${changedItems} list(s) or view(s) kept${deleted ? ` (${deleted} deleted)` : ""}` : "",
    cropsSet ? `${cropsSet} crop(s) set` : "",
    off.length ? `${off.length} crop(s) taken off` : "",
    firstCrops ? "the crops of the portraits received" : "",
  ].filter(Boolean).join(", ");
  tree.withTreeLock(() => tree.putMany([], files, { op: "app.records", targets: [], summary: `the Strom app's own data: ${said || "deleted built-in lists kept"}` }));
  return { changed: true, left };
}

/** A kept reference "@P…@" as the person now (merges followed); anything else as it is. */
function personRef(tree: Tree, v: unknown): string | undefined {
  const m = typeof v === "string" ? /^@(P\d+)@$/u.exec(v) : null;
  if (!m) return undefined;
  let id = m[1]!;
  for (let i = 0; i < 16; i++) {
    const r = tree.get<Person>(id);
    if (!r?.mergedInto) break;
    id = r.mergedInto;
  }
  return id;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * A later version of a list of houses or of the material from an app older than these lists (it leaves out the fields it
 * does not know: no `kind`): what it carries is taken, its kind, its items and all else it lacks kept from the
 * research's — written later than it, so the app takes them back. A version that says its kind is taken as it came
 * (no items: the person took them off).
 */
function keepKind(was: AppItem, item: AppItem): AppItem {
  if (item.del || !item.data || item.data.kind !== undefined || was.del || listOf(was.data) === "people") return item;
  const upd = new Date(Math.max(timeOf(item.upd) ?? 0, timeOf(was.upd) ?? 0) + 1).toISOString();
  return { ...item, upd, data: { ...was.data, ...item.data, updated: upd } };
}

/** Where a list keeps what is on it, by its kind (of a newer app's kind: not known). */
const LIST_CONTENT: Partial<Record<ListOf, string>> = { people: "personIds", houses: "houses", media: "media" };

/**
 * An automatic list whose content alone the app worked out anew (specs 136 D3, 202 K1.6: its `_UPD` stays, the list itself
 * did not change): the kept one with what is on it now — its time, its rule and all else as kept. Undefined: another
 * change, or none.
 */
function listContentNow(was: AppItem, item: AppItem): AppItem | undefined {
  if (!was.data || !item.data || timeOf(was.upd) !== timeOf(item.upd) || !autoOf(was.data) || !autoOf(item.data)) return undefined;
  const key = LIST_CONTENT[listOf(was.data)];
  if (!key || !Array.isArray(item.data[key])) return undefined;
  const content = item.data[key];
  if (stringifyCanonical(was.data[key] ?? null) === stringifyCanonical(content)) return undefined;
  const rest = (d: Record<string, unknown>) => stringifyCanonical({ ...d, [key]: null, updated: null });
  return rest(was.data) === rest(item.data) ? { ...was, data: { ...was.data, [key]: content } } : undefined;
}

/**
 * A version of the app of a list strom wrote since `was.base` (spec 190 U1): older than that base or the same, nothing
 * (undefined); a deletion later than strom's, taken; else the app's version — all the person did there — with what
 * strom put on the list that the app was never given: the agent's proposed rows, their notes and marks, unless the
 * person took them off by hand (in its removed); and the later request. A proposed row the app was given (`given`: the
 * people of the list as the app got it, from the file's _STROM_HEAD) and that its version lacks was taken off by the
 * person: kept in removed (K1.2: an agent never puts them back — the app takes out without it a fixed list's person).
 * Without `given` (a file of no known head): a row written after the app's version is one it never had; any other it
 * lacks, left off. A list the person made automatic meanwhile takes none of them: only its rule says who is on it.
 * Written later than both (the app takes it back); the same as the kept one: nothing.
 */
export function mergeListRows(tree: Tree, was: AppItem, incoming: AppItem, given?: ReadonlySet<string>, givenDescribed?: string | null): AppItem | undefined {
  const t = (v: string | undefined) => timeOf(v) ?? 0;
  if (t(incoming.upd) <= t(was.base)) return undefined;
  if (incoming.del || !incoming.data) return t(incoming.upd) > t(was.upd) ? incoming : undefined;
  const mine = was.data ?? {};
  if (listOf(mine) !== "people" || listOf(incoming.data) !== "people") {
    // a list of houses or of the material (spec 191) an older strom put people on: no rows to merge, the app's version
    // is the list — later than what strom wrote, so the app takes it back
    const whole = keepKind(was, incoming);
    const latest = Math.max(t(whole.upd), t(was.upd));
    if (t(whole.upd) > t(was.upd)) return { id: was.id, upd: whole.upd, data: whole.data! };
    const upd = new Date(latest + 1).toISOString();
    return { id: was.id, upd, data: { ...whole.data!, updated: upd } };
  }
  const theirs = incoming.data;
  const persons = Array.isArray(theirs.personIds) ? [...theirs.personIds] : [];
  const on = new Set(persons.map((x) => personRef(tree, x)));
  const removed = Array.isArray(theirs.removed) ? [...theirs.removed] : [];
  const off = new Set(removed.map((x) => personRef(tree, x)));
  const notes = Array.isArray(theirs.personNotes) ? [...theirs.personNotes] : [];
  const proposed = Array.isArray(theirs.proposed) ? [...theirs.proposed] : [];
  const noted = new Set(notes.map((n) => (isObj(n) ? personRef(tree, n.person) : undefined)));
  for (const row of Array.isArray(mine.proposed) && !autoOf(theirs) ? mine.proposed : []) {
    const p = isObj(row) ? personRef(tree, row.person) : undefined;
    if (!p || on.has(p) || off.has(p)) continue;
    const had = given ? given.has(p) : !(isObj(row) && typeof row.at === "string" && t(row.at) > t(incoming.upd));
    if (had) {
      // the app had them and its version has them not: the person took them off
      if (given) {
        off.add(p);
        removed.push(`@${p}@`);
      }
      continue;
    }
    on.add(p);
    persons.push(`@${p}@`);
    proposed.push(row);
    const note = (Array.isArray(mine.personNotes) ? mine.personNotes : []).find((n) => isObj(n) && personRef(tree, n.person) === p);
    if (note && !noted.has(p)) notes.push(note);
  }
  const data: Record<string, unknown> = { ...theirs, personIds: persons };
  if (removed.length) data.removed = removed;
  if (notes.length) data.personNotes = notes;
  if (proposed.length) data.proposed = proposed;
  const reqAt = (r: unknown) => (isObj(r) && typeof r.at === "string" ? t(r.at) : -1);
  if (isObj(mine.request) && reqAt(mine.request) > reqAt(theirs.request)) data.request = mine.request;
  // the description (spec 190 W4): the later one; strom's the app lacks — kept unless the app was given it (the person
  // took it off there: `givenDescribed` the description's time at the file's head, null none; unknown head: written
  // after the app's version is one it never had)
  if (isObj(mine.description) && typeof mine.description.at === "string") {
    const mineAt = mine.description.at;
    if (isObj(theirs.description)) {
      if (reqAt(mine.description) > reqAt(theirs.description)) data.description = mine.description;
    } else if (givenDescribed !== undefined ? givenDescribed !== mineAt : t(mineAt) > t(incoming.upd)) data.description = mine.description;
  }
  const strip = (d: Record<string, unknown>) => stringifyCanonical({ ...d, updated: null });
  if (strip(data) === strip(mine)) return undefined;
  // as the app sent it, later than strom's: taken as it came; else written later than both (an app's version older than
  // strom's write but newer than what that write started from: the person's changes there would be lost to strom's)
  if (stringifyCanonical(data) === stringifyCanonical(theirs) && t(incoming.upd) > t(was.upd)) return { ...incoming, base: incoming.upd };
  const latest = Math.max(t(incoming.upd), t(was.upd));
  const upd = new Date(Math.max(Date.now(), latest + 1)).toISOString();
  return { id: was.id, upd, base: incoming.upd, data: { ...data, updated: upd } };
}

// ── given back ────────────────────────────────────────────────────────────────────────────────────────────────

/** What a file for the app carries of these: lists and views always, the crops only with the app's files (media=app; `crops: false` none). */
export interface AppRecordsOut {
  crops?: boolean;
}

/** A reference kept, as it is given back: the person or family now (merges followed), null if it is gone or not in the file. */
function refOut(tree: Tree, written: { persons: Set<string>; families: Set<string> }) {
  return (x: string): string | null | undefined => {
    if (!/^[PF]\d+$/u.test(x)) return undefined;
    let id = x;
    for (let i = 0; i < 16; i++) {
      const r = tree.get<Person | Family>(id);
      if (!r?.mergedInto) break;
      id = r.mergedInto;
    }
    const set = id.startsWith("P") ? written.persons : written.families;
    return set.has(id) ? `@${id}@` : null;
  };
}

/** The header's lines: the kinds the file carries (lists and views always, the app keeps its own where none came; the crops as `out` says). */
export function writeAppRecordsHead(w: GedWriter, tree: Tree, out: AppRecordsOut): void {
  w.line(1, "_STROM_LISTS", "Y");
  for (const d of readAppLists(tree).drop) w.line(2, "_DROP", d);
  w.line(1, "_STROM_VIEWS", "Y");
  if (out.crops) w.line(1, "_STROM_CROPS", "Y");
}

/** The lists and views as records (their order: as the research first had each), the references given back. */
export function writeAppRecords(w: GedWriter, tree: Tree, written: { persons: Set<string>; families: Set<string> }): void {
  const ref = refOut(tree, written);
  const one = (xref: string, tag: string, it: AppItem) => {
    w.record(xref, tag);
    w.line(1, "_STROM_ID", it.id);
    w.line(1, "_UPD", it.upd);
    if (it.del || !it.data) w.line(1, "_DEL", "Y");
    else w.literal(1, "_DATA", JSON.stringify(mapRefs(it.data, ref)));
  };
  readAppLists(tree).items.forEach((it, i) => one(`@L${i + 1}@`, "_STROM_LIST", it));
  readAppViews(tree).items.forEach((it, i) => one(`@V${i + 1}@`, "_STROM_VIEW", it));
}

/** The crop of a person's portrait, for the record the portrait is (its hash or its working copy's): none if it is of another. */
export function cropFor(crops: CropsFile, person: string, shas: (string | undefined)[]): AppCropKept | undefined {
  const c = crops.crops[person];
  return c && shas.includes(c.file) ? c : undefined;
}

/** A crop's lines under a portrait's OBJE (`level` = the OBJE's + 1), `_FAM` given back as the family now. */
export function writeCrop(w: GedWriter, tree: Tree, level: number, c: AppCrop, families: Set<string>): void {
  const ref = refOut(tree, { persons: new Set(), families });
  w.line(level, "_STROM_CROP", c.box);
  for (const [tag, value] of c.lines) {
    if (tag === "_FAM") {
      const m = XREF.exec(value);
      const to = m ? ref(m[1]!) : null;
      if (to) w.line(level + 1, "_FAM", to);
      continue;
    }
    w.line(level + 1, tag, value);
  }
}
