// The pictures of houses the person chose by hand in the Strom app, kept for the other devices of the same research
// (spec 145 T38): under .strom/portraits/ of the research, outside its data, its history and every file made of it.
//
//   <record>.bin      the picture of one house: which, how it is cut, whose it is, when it was chosen, what was before it
//   img/<sha>.bin     a JPEG of it, by the hash of its bytes
//
// A picture is nothing of the family tree: no commit, no head moved, nothing of it in the GEDCOM, a package, a task
// handed over, the agent's brief or the log. Some are for private use alone (a snapshot of a street, a photo of somebody
// else's), so nobody but the bridge, answering the person's own app, gives any of them out.
//
// Everything there is sealed (ChaCha20-Poly1305) by a key made of the research's seal key: an agent working in the
// research can read and write .strom, but has no key — it reads nothing of a picture, and one it made up is none. A file
// is sealed for its own name: two of them swapped are none either.
//
// Two devices chose differently: the newer choice holds, the older is kept with it and can be put back. Nothing is ever
// taken away because a device did not send it: only its word that the person took the picture off.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { formatOf, imageSize } from "../image/index.ts";
import { newNonce, open, seal } from "./cipher.ts";
import { StromError } from "./errors.ts";
import { forget } from "./handkept.ts";
import { freeLicence, houseByRef, houseRows, type HouseRow } from "./houses.ts";
import { keepInside, writeInto } from "./inside.ts";
import { canonicalize } from "./json.ts";
import { acquireLock } from "./lock.ts";
import { sha256 } from "./seal.ts";
import type { Tree } from "./tree.ts";

type Json = Record<string, unknown>;

/** A JPEG kept: its hash, its size. */
export interface PortraitImage {
  sha: string;
  bytes: number;
  width: number;
  height: number;
}

/** One choice of the person's. */
export interface PortraitChoice {
  /** The fingerprint of what was chosen: the same pictures cut the same way have the same one. */
  rev: string;
  /** When it was chosen (ISO); left out: nobody knows (chosen before the app kept the time). */
  at?: string;
  /** The person took the picture off. */
  removed?: true;
  /** What the app says of the picture (its portraitSource), word for word. */
  source?: Json;
  portrait?: PortraitImage;
  /** The whole photo it is cut of, to cut it again. */
  photo?: PortraitImage;
  /** The view from above beside a snapshot of the street. */
  top?: PortraitImage & { source: Json };
}

interface PortraitKept extends PortraitChoice {
  /** The house: its key as it was, its record when it had one. */
  house: string;
  id?: string;
  earlier: PortraitChoice[];
}

/** How many choices before the one that holds are kept of a house. */
export const PORTRAIT_EARLIER_MAX = 5;
/** The most of a picture shown, and of the photo it is cut of: the longer side, the bytes. */
export const PORTRAIT_MAX = { side: 1600, bytes: 1024 * 1024 } as const;
export const PORTRAIT_PHOTO_MAX = { side: 2400, bytes: 2 * 1024 * 1024 } as const;
/** The most of the body of POST /houses/portrait: the three pictures in base64 and their sources. */
export const PORTRAIT_BODY_MAX = 6 * 1024 * 1024;
const SOURCE_MAX = 8192;
const RECORD_MAX = 256 * 1024;
const SHA = /^[0-9a-f]{64}$/;

const dirOf = (root: string): string => path.join(root, ".strom", "portraits");
const imageFile = (root: string, sha: string): string => path.join(dirOf(root), "img", `${sha}.bin`);

// ------------------------------------------------------------------------------------------------ the sealed files

const keyOf = (key: Buffer): Buffer => Buffer.from(crypto.hkdfSync("sha256", key, Buffer.alloc(0), "strom-portrait/1", 32));
const aadOf = (tree: Tree, file: string): Buffer => Buffer.from(`strom-portrait/1|${tree.config.id}|${path.basename(path.dirname(file))}|${path.basename(file)}`, "utf8");

function readSealed(tree: Tree, file: string, most: number): Buffer | undefined {
  if (!tree.key) return undefined;
  try {
    keepInside(file);
    const st = fs.lstatSync(file);
    if (!st.isFile() || st.size > most + 28) return undefined;
    const all = fs.readFileSync(file);
    return open(keyOf(tree.key), all.subarray(0, 12), aadOf(tree, file), all.subarray(12));
  } catch {
    return undefined;
  }
}

/**
 * The folders of the pictures are the account's alone (0700), as what is in them: also those made before by a strom
 * that left them open to others (755), and the one its lock made. Nothing there, a link, Windows: left as it is.
 */
export function ownPortraits(root: string): void {
  if (process.platform === "win32") return;
  for (const dir of [dirOf(root), path.join(dirOf(root), "img")]) {
    const st = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (!st?.isDirectory() || !(st.mode & 0o077)) continue;
    keepInside(dir);
    fs.chmodSync(dir, 0o700);
  }
}

/** Written whole or not at all: aside first, then under its name. */
function writeSealed(tree: Tree, file: string, plain: Uint8Array): void {
  const nonce = newNonce();
  const aside = `${file}.${process.pid}.tmp`;
  keepInside(file);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  ownPortraits(tree.root);
  try {
    writeInto(aside, Buffer.concat([nonce, seal(keyOf(tree.key!), nonce, aadOf(tree, file), plain)]), { mode: 0o600 });
    fs.renameSync(aside, file);
  } catch (e) {
    forget(aside);
    throw e;
  }
}

/** Every record there, oldest name first; `whole`: none of them was unreadable. */
function readAll(tree: Tree): { kept: { file: string; rec: PortraitKept }[]; whole: boolean } {
  let names: string[];
  try {
    names = fs.readdirSync(dirOf(tree.root)).filter((n) => /^[0-9a-f]{16}\.bin$/.test(n)).sort();
  } catch {
    return { kept: [], whole: true };
  }
  const kept: { file: string; rec: PortraitKept }[] = [];
  for (const n of names) {
    const file = path.join(dirOf(tree.root), n);
    const text = readSealed(tree, file, RECORD_MAX);
    if (text) kept.push({ file, rec: JSON.parse(text.toString("utf8")) as PortraitKept });
  }
  return { kept, whole: kept.length === names.length };
}

// ------------------------------------------------------------------------------------------------------ the rule

const choiceOf = ({ rev, at, removed, source, portrait, photo, top }: PortraitChoice): PortraitChoice => ({
  rev,
  ...(at ? { at } : {}),
  ...(removed ? { removed } : {}),
  ...(source ? { source } : {}),
  ...(portrait ? { portrait } : {}),
  ...(photo ? { photo } : {}),
  ...(top ? { top } : {}),
});

const revOf = (c: Omit<PortraitChoice, "rev" | "at">): string => sha256(JSON.stringify(canonicalize(c))).slice(0, 16);
const newer = (a: PortraitChoice, b: PortraitChoice): boolean => (a.at ?? "") > (b.at ?? "");

/** The choices before the one that holds: each once, no removal (there is nothing to put back), the newest first. */
function earlierOf(now: PortraitChoice, all: PortraitChoice[]): PortraitChoice[] {
  const by = new Map<string, PortraitChoice>();
  for (const c of all) {
    if (c.removed || c.rev === now.rev) continue;
    const had = by.get(c.rev);
    if (!had || newer(c, had)) by.set(c.rev, choiceOf(c));
  }
  return [...by.values()].sort((a, b) => (b.at ?? "").localeCompare(a.at ?? "")).slice(0, PORTRAIT_EARLIER_MAX);
}

/** Records that are of one house now (two houses made one): the newest choice of them holds. */
function asOne(recs: PortraitKept[]): PortraitKept | undefined {
  const [first, ...rest] = recs;
  if (!first || !rest.length) return first;
  const now = rest.reduce((a, b) => (newer(b, a) ? b : a), first);
  return { ...now, earlier: earlierOf(now, recs.flatMap((r) => [r, ...r.earlier])) };
}

/** The house a record is of now: by its record, else by its key (a renumbered place: one of its other keys). */
function rowOf(tree: Tree, rec: Pick<PortraitKept, "house" | "id">, rows: HouseRow[], byId: Map<string, HouseRow>, byKey: Map<string, HouseRow>): HouseRow | undefined {
  const found = (rec.id ? byId.get(rec.id) : undefined) ?? byKey.get(rec.house);
  if (found) return found;
  try {
    return houseByRef(tree, rec.house, rows);
  } catch {
    return undefined; // no such house just now: kept, said again once it is back
  }
}

function byHouse(tree: Tree, rows: HouseRow[]): { of: Map<HouseRow, { files: string[]; rec: PortraitKept }>; whole: boolean } {
  const { kept, whole } = readAll(tree);
  const byId = new Map(rows.flatMap((r) => (r.id ? [[r.id, r] as const] : [])));
  const byKey = new Map(rows.map((r) => [r.key, r] as const));
  const groups = new Map<HouseRow, { files: string[]; recs: PortraitKept[] }>();
  for (const k of kept) {
    const row = rowOf(tree, k.rec, rows, byId, byKey);
    if (!row) continue;
    const g = groups.get(row) ?? { files: [], recs: [] };
    g.files.push(k.file);
    g.recs.push(k.rec);
    groups.set(row, g);
  }
  return { of: new Map([...groups].map(([row, g]) => [row, { files: g.files, rec: asOne(g.recs)! }])), whole };
}

// --------------------------------------------------------------------------------------------------- what is private

/**
 * Whether a picture is for private use alone: its source says so, it is a snapshot of a street — or nobody can be sure
 * it is not (a photo of the person's without a word of its licence, a source this strom does not know, no free licence).
 */
export function portraitPrivate(source: Json | undefined): boolean {
  const from = source?.from as Json | undefined;
  if (!source || (source.private !== undefined && source.private !== false) || (source.view !== undefined && source.view !== "map")) return true;
  if (from?.kind !== "research" && from?.kind !== "web") return true;
  return typeof source.license !== "string" || !freeLicence(source.license);
}

// ---------------------------------------------------------------------------------------------------- what is said

const said = (c: PortraitChoice): Json => ({
  rev: c.rev,
  at: c.at ?? null,
  ...(c.removed ? { removed: true } : { source: c.source, ...(portraitPrivate(c.source) ? { private: true } : {}), portrait: c.portrait }),
  ...(c.photo ? { photo: c.photo } : {}),
  ...(c.top ? { top: { ...c.top, ...(portraitPrivate(c.top.source) ? { private: true } : {}) } } : {}),
});

const rowSaid = (row: HouseRow, rec: PortraitKept): Json => ({ house: row.key, ...(row.id ? { id: row.id } : {}), ...said(rec), earlier: rec.earlier.map(said) });

/** GET /houses/portraits: the picture that holds of each house, those before it, the fingerprint of it all. */
export function portraitList(tree: Tree, rows: HouseRow[] = houseRows(tree)): { rev: string; portraits: Json[] } {
  const portraits = [...byHouse(tree, rows).of].map(([row, g]) => rowSaid(row, g.rec)).sort((a, b) => String(a.house).localeCompare(String(b.house)));
  return { rev: sha256(JSON.stringify(portraits)).slice(0, 16), portraits };
}

/** /status houses.portraits: when to read the list again; undefined: none was ever given here. */
export function portraitsStatus(tree: Tree, rows: HouseRow[]): { rev: string; count: number } | undefined {
  if (!fs.existsSync(dirOf(tree.root))) return undefined;
  const { rev, portraits } = portraitList(tree, rows);
  return portraits.length ? { rev, count: portraits.filter((p) => !p.removed).length } : undefined;
}

/** A JPEG of a house's picture by its hash, as it was given. */
export function portraitBytes(tree: Tree, sha: string): Buffer | undefined {
  if (!SHA.test(sha)) return undefined;
  const got = readSealed(tree, imageFile(tree.root, sha), PORTRAIT_PHOTO_MAX.bytes);
  return got && sha256(got) === sha ? got : undefined;
}

// --------------------------------------------------------------------------------------------------- what is taken

const refuse = (message: string, code: string, params?: Record<string, string>): never => {
  throw new StromError(message, { code, ...(params ? { params } : {}) });
};

function imageOf(v: unknown, name: string, max: { side: number; bytes: number }): { bytes: Buffer; image: PortraitImage } {
  const b64 = typeof v === "string" ? /^data:image\/jpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(v)?.[1] : undefined;
  const bytes = b64 === undefined ? undefined : Buffer.from(b64, "base64");
  const size = bytes && formatOf(bytes) === "jpeg" ? imageSize(bytes) : undefined;
  if (!bytes || !size?.width || !size.height) return refuse(`${name}: a JPEG as data:image/jpeg;base64,…`, "portrait.image", { field: name });
  if (bytes.length > max.bytes || Math.max(size.width, size.height) > max.side)
    return refuse(`${name}: at most ${max.side} px and ${max.bytes} bytes`, "portrait.large", { field: name, max: String(max.bytes), side: String(max.side) });
  return { bytes, image: { sha: sha256(bytes), bytes: bytes.length, width: size.width, height: size.height } };
}

/** What the app says of a picture: looked over, kept word for word (a field of a newer app's too). */
function sourceOf(v: unknown, name: string): Json {
  const s = v as Json | undefined;
  const bad = (why: string): never => refuse(`${name}: ${why}`, "house.body");
  if (!s || typeof s !== "object" || Array.isArray(s)) return bad("the portraitSource of the app");
  if (Buffer.byteLength(JSON.stringify(s)) > SOURCE_MAX) return bad(`at most ${SOURCE_MAX} bytes`);
  const from = s.from as Json | undefined;
  if (!from || typeof from !== "object" || typeof from.kind !== "string") return bad('from: {"kind": "research" | "web" | "own", …}');
  if (from.kind === "web" && (typeof from.url !== "string" || !/^https?:\/\//iu.test(from.url))) return bad("from.url: http(s)://…");
  const region = s.region as Json | undefined;
  if (region !== undefined && (!region || typeof region !== "object" || ["x", "y", "w", "h"].some((k) => !Number.isFinite(region[k])))) return bad("region: {x, y, w, h}");
  return s;
}

/** When it was chosen: a time ahead of this computer's clock counts as now. */
function timeOf(v: unknown, now: Date): string | undefined {
  if (v === undefined || v === null) return undefined;
  const t = typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v) ? Date.parse(v) : NaN;
  if (!Number.isFinite(t)) return refuse("at: when it was chosen, as 2026-01-31T10:00:00.000Z", "house.body");
  return new Date(Math.min(t, now.getTime())).toISOString();
}

export type PortraitApplied = "current" | "earlier" | "same";

/**
 * The person's choice from one of their devices (POST /houses/portrait): a picture, a picture taken off ({remove}), an
 * earlier one put back ({restore: rev}). What was chosen knowing what holds (`base`: its rev) holds; else the newer by
 * `at`. Without `at` nobody knows when: it holds only where nothing was ever chosen, not even to have none.
 */
export function takePortrait(tree: Tree, body: Json, now: Date = new Date()): { applied: PortraitApplied; entry: Json; rev: string } {
  if (!tree.key) refuse("the research has no seal key on this computer: no picture is kept for other devices here", "portrait.no-key");
  const ref = body.house;
  if (typeof ref !== "string" || !ref.trim() || ref.length > 300) return refuse('the body: {"house": "<its key or A…>", "portrait", "source", …}', "house.body");
  const ways = [body.portrait !== undefined, body.remove !== undefined, body.restore !== undefined].filter(Boolean).length;
  if (ways !== 1 || (body.remove !== undefined && body.remove !== true)) return refuse('one of: "portrait" with its "source", "remove": true, "restore": "<rev>"', "house.body");
  for (const k of ["base", "restore"]) if (body[k] !== undefined && (typeof body[k] !== "string" || !/^[0-9a-f]{16}$/.test(body[k] as string))) return refuse(`${k}: a rev of the list`, "house.body");

  const images: { bytes: Buffer; image: PortraitImage }[] = [];
  const take = (v: unknown, name: string, max: { side: number; bytes: number }): PortraitImage => {
    const got = imageOf(v, name, max);
    images.push(got);
    return got.image;
  };
  const at = timeOf(body.at, now);
  let asked: PortraitChoice | undefined;
  if (body.portrait !== undefined) {
    const source = sourceOf(body.source, "source");
    if (source.by !== "user") return refuse("only a picture the person chose goes to the other devices: each finds its own by itself", "portrait.auto");
    const top = body.top as Json | undefined;
    if (top !== undefined && (!top || typeof top !== "object")) return refuse('top: {"image", "source"}', "house.body");
    const c = {
      source,
      portrait: take(body.portrait, "portrait", PORTRAIT_MAX),
      ...(body.photo !== undefined ? { photo: take(body.photo, "photo", PORTRAIT_PHOTO_MAX) } : {}),
      ...(top ? { top: { ...take(top.image, "top.image", PORTRAIT_MAX), source: sourceOf(top.source, "top.source") } } : {}),
    };
    asked = { rev: revOf(c), ...(at ? { at } : {}), ...c };
  } else if (body.remove) asked = { rev: revOf({ removed: true }), ...(at ? { at } : {}), removed: true };

  const rows = houseRows(tree);
  const row = houseByRef(tree, ref, rows);
  const done = acquireLock(path.join(dirOf(tree.root), "lock"), { owner: "portrait", waitMs: 2000, staleMs: 30_000 });
  try {
    const { of } = byHouse(tree, rows);
    const had = of.get(row);
    const was = had?.rec;
    const stamp = now.toISOString();
    if (body.restore !== undefined) {
      const back = was?.rev === body.restore ? was : was?.earlier.find((c) => c.rev === body.restore);
      if (!back || back.removed) return refuse("that picture is not kept any more", "portrait.unknown");
      asked = { ...choiceOf(back), at: stamp };
    }
    const next = asked!;
    const knowing = body.restore !== undefined || (was !== undefined && body.base === was.rev);
    if (knowing && !next.at) next.at = stamp;
    let applied: PortraitApplied;
    let rec: PortraitKept;
    if (was && was.rev === next.rev) {
      applied = "same";
      rec = newer(next, was) ? { ...was, at: next.at! } : was;
    } else if (!was || knowing || newer(next, was)) {
      applied = "current";
      // (chosen knowing what holds, by a clock behind: still after it)
      if (was && knowing && !newer(next, was)) next.at = was.at!;
      rec = { ...next, house: row.key, earlier: earlierOf(next, was ? [was, ...was.earlier] : []) };
    } else {
      applied = "earlier";
      rec = { ...was, earlier: earlierOf(was, [next, ...was.earlier]) };
    }
    rec = { ...choiceOf(rec), house: row.key, ...(row.id ? { id: row.id } : {}), earlier: rec.earlier };
    const used = shasOf(rec);
    for (const i of images) if (used.has(i.image.sha) && !portraitBytes(tree, i.image.sha)) writeSealed(tree, imageFile(tree.root, i.image.sha), i.bytes);
    const [file, ...others] = had?.files ?? [path.join(dirOf(tree.root), `${crypto.randomBytes(8).toString("hex")}.bin`)];
    writeSealed(tree, file!, Buffer.from(JSON.stringify(rec), "utf8"));
    others.forEach(forget);
    dropUnused(tree);
    return { applied, entry: rowSaid(row, rec), rev: portraitList(tree, rows).rev };
  } finally {
    done();
  }
}

const shasOf = (rec: PortraitKept): Set<string> => new Set([rec, ...rec.earlier].flatMap((c) => [c.portrait, c.photo, c.top]).flatMap((i) => (i ? [i.sha] : [])));

/** The JPEGs no record names any more; none taken away while a record there cannot be read. */
function dropUnused(tree: Tree): void {
  const { kept, whole } = readAll(tree);
  if (!whole) return;
  const used = new Set(kept.flatMap((k) => [...shasOf(k.rec)]));
  const dir = path.join(dirOf(tree.root), "img");
  try {
    for (const n of fs.readdirSync(dir)) if (!used.has(n.replace(/\.bin$/, ""))) forget(path.join(dir, n));
  } catch {
    // none there
  }
}
