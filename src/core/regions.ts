// Frames of people and houses on photos of the material (spec 188): fractions of the upright image (EXIF applied, as
// strom media view --crop), a person or a house, kept on the file's record (Input.regions — an optional field, no new
// version of the data). Confirmed frames are the person's (drawn in the Strom app, or an agent's proposal the person
// confirmed); proposals are the agent's (strom input regions --propose in a task finding people and houses, origin
// regions) and never name anybody — a person or a house only suggested from the photo's context, never from a face.
// The app writes the whole list (POST /material/regions, strom input regions --set) against the version it read; a
// write the same as what is there changes nothing. A frame naming a person new to it puts the photo at that person
// (K1.3); taking a frame off never takes the photo off anybody.

import crypto from "node:crypto";
import { UsageError } from "./errors.ts";
import { REGION_KINDS, REGION_PARTS, REGIONS_ORIGIN, type House, type Input, type Person, type PhotoRegion, type Task } from "./model.ts";
import { create, normId, update } from "./records.ts";
import { assignMaterial, isMaterial, live, materialFile, materialPersons } from "./material.ts";
import { actsAsArchive, stateOf } from "./state.ts";
import { phrase } from "./phrases.ts";
import { measured } from "./houseauto.ts";
import { runOrder } from "./queue.ts";
import { displayName, lifespan } from "./people.ts";
import { imageSizeOfFile } from "../image/index.ts";
import { now, type Tree } from "./tree.ts";
import { lookedAt, noteLooked } from "./regionslooked.ts";
import { APP_BATCH_ORIGIN, readBatch } from "./batches.ts";
import { listSorts, shownSort, SORT_FINAL } from "./sort.ts";
import { withRegions } from "./sortwhat.ts";
import { idOrder } from "./idorder.ts";

export { REGIONS_ORIGIN };
/** The most frames on one photo. */
export const REGIONS_MOST = 200;
/** The most files one find asks for (the Strom app's choice of photos, strom input regions --find). */
export const REGIONS_MOST_FILES = 100;
/** The most photos of one task finding people and houses. */
export const REGIONS_PER_TASK = 8;
/** A photo whose longer side is under this (pixels) is left out of a find: too small to frame anybody. */
export const REGIONS_MIN_SIDE = 300;
/** How long a find done or dropped is still said of its photo (days). */
export const REGIONS_FIND_DAYS = 14;
/** What a task of one photo takes until such tasks were measured here (minutes). */
export const REGIONS_MINUTES = 4;
/** The smallest side of a frame (a fraction of the photo's). */
const MIN_SIDE = 0.002;
/** A frame's own ID: the app's ('r' + its crypto id) or the research's ('r' + 10 hex). */
const REGION_ID = /^r[0-9A-Za-z_-]{1,40}$/u;
/** How much two frames overlap (of both together) before they are one. */
const SAME = 0.5;

export type RegionCode = "material.body" | "material.file" | "material.person" | "material.house" | "material.not-image" | "material.regions-changed" | "material.agent" | "task.agent" | "task.session";

/** A refusal of a write of frames, with its stable code (the bridge says it in the research's language). */
export function regionsRefused(code: RegionCode, message: string, params: Record<string, string> = {}): UsageError {
  return new UsageError(message, {
    code,
    params,
    hint:
      code === "material.file" || code === "material.not-image"
        ? "strom input list — the files of the material"
        : code === "material.person" || code === "material.house"
          ? "strom person list, strom house list — the people and houses of the research"
          : code === "material.regions-changed"
            ? "strom input regions I… — the frames as they are now, then the write again with --base <their version>"
            : "strom help input regions",
  });
}

/** The frames of a file (none: an empty list). */
export function regionsOf(i: Pick<Input, "regions">): PhotoRegion[] {
  return Array.isArray(i.regions) ? i.regions : [];
}

/** The version of a file's frames, which a write names as its base: 12 hex of their content; none: "". */
export function regionsVersion(list: readonly PhotoRegion[] | undefined): string {
  // of the frames in their own order of fields: the same frames, the same version, however a store wrote them
  return list?.length ? crypto.createHash("sha256").update(JSON.stringify(list.map(frame))).digest("hex").slice(0, 12) : "";
}

/** The file asked for: a file of the material, a picture. */
export function photoAsked(tree: Tree, raw: string): Input {
  const id = /^I\d{1,9}$/iu.test(raw.trim()) ? normId(raw.trim(), "input") : undefined;
  const i = id ? tree.get<Input & { sync?: unknown }>(id) : undefined;
  if (!i || i.type !== "input" || !isMaterial(i)) throw regionsRefused("material.file", `${raw.trim().slice(0, 40) || "(none)"} is no file of the material (I…)`, { id: raw.trim().slice(0, 40) });
  if (!isPicture(i)) throw regionsRefused("material.not-image", `${i.id} is no picture: frames are only on photos`, { id: i.id });
  return i;
}

/** A file of the material that is a picture (its original, else the working copy the app sent). */
export function isPicture(i: Pick<Input, "mime" | "working">): boolean {
  return (i.mime ?? i.working?.mime ?? "").startsWith("image/");
}

const round = (n: number) => Math.round(n * 10_000) / 10_000;
const newId = () => `r${crypto.randomBytes(5).toString("hex")}`;

/** The place of a frame as given: four fractions of the upright photo, inside it, rounded to four places. */
function boxOf(raw: Record<string, unknown>, at: string): { x: number; y: number; w: number; h: number } {
  const num = (k: string) => {
    const v = raw[k];
    if (typeof v !== "number" || !Number.isFinite(v)) throw regionsRefused("material.body", `${at}: ${k} must be a number from 0 to 1`, { index: at });
    return v;
  };
  const [x, y, w, h] = [num("x"), num("y"), num("w"), num("h")];
  // a hair over the edge (a rounding of the app's) is the edge; more is a frame off the photo
  const EDGE = 0.0005;
  if (x < 0 || y < 0 || w < MIN_SIDE || h < MIN_SIDE || x + w > 1 + EDGE || y + h > 1 + EDGE)
    throw regionsRefused("material.body", `${at}: x, y, w, h are fractions of the photo — from 0, w and h at least ${MIN_SIDE}, x + w and y + h at most 1`, { index: at });
  const rx = round(x);
  const ry = round(y);
  return { x: rx, y: ry, w: Math.max(MIN_SIDE, Math.min(round(w), round(1 - rx))), h: Math.max(MIN_SIDE, Math.min(round(h), round(1 - ry))) };
}

function personOf(tree: Tree, raw: unknown, at: string): string {
  const id = typeof raw === "string" && /^P\d{1,9}$/iu.test(raw.trim()) ? live(tree, normId(raw.trim(), "person")) : undefined;
  const p = id ? tree.get<Person>(id) : undefined;
  if (!p || p.type !== "person" || p.retracted) throw regionsRefused("material.person", `${at}: the research has no person ${String(raw).slice(0, 40)}`, { id: String(raw).slice(0, 40), index: at });
  return p.id;
}

function houseOf(tree: Tree, raw: unknown, at: string): string {
  const id = typeof raw === "string" && /^A\d{1,9}$/iu.test(raw.trim()) ? normId(raw.trim(), "house") : undefined;
  const h = id ? tree.get<House>(id) : undefined;
  if (!h || h.type !== "house" || h.retracted || h.town) throw regionsRefused("material.house", `${at}: the research has no house ${String(raw).slice(0, 40)}`, { id: String(raw).slice(0, 40), index: at });
  return h.id;
}

function objectAt(raw: unknown, at: string): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw regionsRefused("material.body", `${at}: a frame is an object {x, y, w, h, kind, …}`, { index: at });
  return raw as Record<string, unknown>;
}

function listOf(raw: unknown): unknown[] {
  if (!Array.isArray(raw)) throw regionsRefused("material.body", "regions: a list of frames", {});
  if (raw.length > REGIONS_MOST) throw regionsRefused("material.body", `at most ${REGIONS_MOST} frames on a photo (${raw.length} given)`, { most: String(REGIONS_MOST) });
  return raw;
}

/** A frame in the order of its fields (the same frame, the same text: its version holds). */
function frame(r: PhotoRegion): PhotoRegion {
  return {
    id: r.id,
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    kind: r.kind,
    ...(r.part ? { part: r.part } : {}),
    ...(r.personId ? { personId: r.personId } : {}),
    ...(r.houseId ? { houseId: r.houseId } : {}),
    by: r.by,
    state: r.state,
    ...(r.confidence ? { confidence: r.confidence } : {}),
    ...(r.suggestPersonId ? { suggestPersonId: r.suggestPersonId } : {}),
    ...(r.suggestHouseId ? { suggestHouseId: r.suggestHouseId } : {}),
    ...(r.suggestSure ? { suggestSure: r.suggestSure } : {}),
    ...(r.stale ? { stale: true as const } : {}),
  };
}

export interface RegionsSet {
  id: string;
  regions: PhotoRegion[];
  regionsVersion: string;
  changed: boolean;
  /** The people the photo was put at, named by a frame for the first time (K1.3). */
  assigned: string[];
}

/** The agent's proposals that left a photo's list (confirmed or discarded), as it made them, by their id. */
function proposedOf(i: Pick<Input, "regionsProposed">): Map<string, PhotoRegion> {
  return new Map((Array.isArray(i.regionsProposed) ? i.regionsProposed : []).map((r) => [r.id, r]));
}

/** A frame as given, its fields read as they are (none checked): to compare with one the research keeps. */
function asGiven(r: Record<string, unknown>): PhotoRegion {
  const out: Record<string, unknown> = {};
  for (const k of ["id", "x", "y", "w", "h", "kind", "part", "personId", "houseId", "by", "state", "confidence", "suggestPersonId", "suggestHouseId", "suggestSure"])
    if (r[k] !== undefined && r[k] !== null && r[k] !== "") out[k] = r[k];
  return frame(out as unknown as PhotoRegion);
}

/**
 * The same frame, its mark of a replaced photo aside (the app's copy of a proposal may be from before the mark), and how
 * sure its suggestion is (an app from before it gives the frame back without it).
 */
function sameFrame(a: PhotoRegion, b: PhotoRegion): boolean {
  const text = (r: PhotoRegion) => JSON.stringify(frame({ ...r, stale: undefined, suggestSure: undefined }));
  return text(a) === text(b);
}

/** How a write of the person's frames goes besides the list: see planRegions. */
export interface RegionsHow {
  /** The frames a sort proposed of the photo (spec 199): taken as proposals of the agent's there now. */
  offered?: PhotoRegion[] | undefined;
  /** The proposals that left the list as they were before an accepted sort taken back (its Undo): kept as given. */
  proposed?: PhotoRegion[] | undefined;
}

/**
 * The person's frames of a photo, the whole list (the Strom app's write, strom input regions --set), against the
 * version they read (`base`; none: a person in a terminal). A proposal is the agent's and stays as it is (kept or left
 * out); one that left the list (confirmed or discarded) comes back only exactly as the agent made it (the app's Undo);
 * a frame given as the agent's must be one of its; a confirmed frame suggests nothing. The same as there: nothing
 * written. A frame naming a person it did not name before puts the photo at them unless it is theirs already. The
 * caller holds the tree's lock.
 */
export function setRegions(tree: Tree, id: string, raw: unknown, base?: string, how: RegionsHow = {}): RegionsSet {
  const i = photoAsked(tree, id);
  const plan = planRegions(tree, i, raw, base, how);
  const { out, keep, named, version, next } = plan;
  if (!plan.changed) return { id: i.id, regions: regionsOf(i), regionsVersion: version, changed: false, assigned: [] };
  update<Input>(
    tree,
    i.id,
    "input",
    (x) => {
      const y: Input = { ...x, regions: out, regionsProposed: keep };
      if (!out.length) delete y.regions;
      if (!keep.length) delete y.regionsProposed;
      return y;
    },
    { op: "input.regions", summary: `${i.id} its frames: ${out.length} (${out.filter((r) => r.state === "confirmed").length} confirmed)` },
  );
  // K1.3: a person a frame names for the first time has the photo — as the app's Assign does (a file of its tree: a
  // place at them); one taken off it before is theirs again by this frame
  const now_ = tree.get<Input>(i.id)!;
  const on = new Set(materialPersons(tree, now_));
  const add = named.filter((p) => !on.has(p));
  if (add.length) assignMaterial(tree, { files: [i.id], add, remove: [], most: REGIONS_MOST });
  return { id: i.id, regions: out, regionsVersion: next, changed: true, assigned: add };
}

export interface RegionsPlan {
  out: PhotoRegion[];
  /** The agent's proposals that left the list, after this write. */
  keep: PhotoRegion[];
  /** The people a frame names for the first time. */
  named: string[];
  version: string;
  next: string;
  changed: boolean;
}

/** What setRegions would write, checked whole — nothing written (a write of many files checks each of them first). */
export function planRegions(tree: Tree, i: Input, raw: unknown, base?: string, how: RegionsHow = {}): RegionsPlan {
  const version = regionsVersion(regionsOf(i));
  const changedSince = () => regionsRefused("material.regions-changed", `the frames of ${i.id} changed since they were read (now ${version || "none"}): nothing written`, { id: i.id, version });
  const stored = new Map([...(how.offered ?? []), ...regionsOf(i)].map((r) => [r.id, r]));
  const proposed = proposedOf(i);
  let out: PhotoRegion[];
  try {
    out = framesGiven(tree, listOf(raw), stored, proposed);
  } catch (e) {
    // a frame of the list read that is there no more: the list is of other frames, not a wrong one
    if (base !== undefined && base !== version && e instanceof UsageError && e.code === "material.body") throw changedSince();
    throw e;
  }
  const next = regionsVersion(out);
  const same = next === version;
  if (!same && base !== undefined && base !== version) throw changedSince();
  const named = [...new Set(out.filter((r) => r.kind === "person" && r.personId && stored.get(r.id)?.personId !== r.personId).map((r) => r.personId!))];
  // the agent's proposals leaving the list kept as it made them (an Undo may bring them back), those back taken off
  const back = new Set(out.filter((r) => r.state === "proposal").map((r) => r.id));
  for (const r of stored.values()) if (r.state === "proposal" && !back.has(r.id)) proposed.set(r.id, frame(r));
  for (const rid of back) proposed.delete(rid);
  const keep = how.proposed ?? [...proposed.values()].slice(-REGIONS_MOST);
  // a sort's frames all turned down: the frames as they were (none), their leaving kept
  const turned = (how.offered ?? []).some((r) => !back.has(r.id) && !proposedOf(i).has(r.id));
  // what left the list put back as it was (an accepted sort taken back)
  const restored = how.proposed !== undefined && regionsVersion(how.proposed) !== regionsVersion(i.regionsProposed);
  return { out, keep, named, version, next, changed: !same || restored || (turned && (base === undefined || base === version)) };
}

/** The person's list of frames read and checked, against those there (`stored`) and those that left (`proposed`). */
function framesGiven(tree: Tree, list: unknown[], stored: Map<string, PhotoRegion>, proposed: Map<string, PhotoRegion>): PhotoRegion[] {
  const seen = new Set<string>();
  const out: PhotoRegion[] = [];
  list.forEach((item, n) => {
    const at = String(n);
    const r = objectAt(item, at);
    const rid = r.id === undefined || r.id === null || r.id === "" ? newId() : typeof r.id === "string" && REGION_ID.test(r.id) ? r.id : undefined;
    if (!rid) throw regionsRefused("material.body", `${at}: id is 'r' and up to 40 letters, digits, - or _`, { index: at });
    if (seen.has(rid)) throw regionsRefused("material.body", `${at}: the frame ${rid} twice`, { index: at, id: rid });
    seen.add(rid);
    const was = stored.get(rid);
    const state = r.state ?? "confirmed";
    if (state !== "confirmed" && state !== "proposal") throw regionsRefused("material.body", `${at}: state is confirmed or proposal`, { index: at });
    if (r.stale !== undefined && r.stale !== null && typeof r.stale !== "boolean") throw regionsRefused("material.body", `${at}: stale is true or none`, { index: at });
    if (state === "proposal") {
      // the agent's: kept as it proposed it, or left out — never made or changed here; its mark of a replaced photo the
      // person's, as a confirmed frame's (Done in the app: written without it)
      if (was?.state === "proposal") {
        out.push(frame({ ...was, stale: r.stale === true ? true : undefined }));
        return;
      }
      // one confirmed or discarded since, back as the agent made it (the app's Undo): only in exactly that form; a mark
      // it got while aside stays (the photo was replaced since)
      const before = proposed.get(rid);
      if (!before || !sameFrame(asGiven({ ...r, id: rid }), before))
        throw regionsRefused("material.body", `${at}: a proposal is the agent's — ${rid} is none the research has, nor had in this form`, { index: at, id: rid });
      out.push(frame({ ...before, stale: before.stale || r.stale === true ? true : undefined }));
      return;
    }
    const by = r.by ?? "user";
    if (by !== "user" && by !== "agent") throw regionsRefused("material.body", `${at}: by is user or agent`, { index: at });
    if (by === "agent" && was?.by !== "agent" && !proposed.has(rid)) throw regionsRefused("material.body", `${at}: only a frame the agent proposed is the agent's — a new one is the user's`, { index: at, id: rid });
    const kind = r.kind;
    if (!(REGION_KINDS as readonly unknown[]).includes(kind)) throw regionsRefused("material.body", `${at}: kind is ${REGION_KINDS.join(" or ")}`, { index: at });
    const box = boxOf(r, at);
    const part = r.part === undefined || r.part === null ? undefined : r.part;
    if (part !== undefined && (kind !== "person" || !(REGION_PARTS as readonly unknown[]).includes(part))) throw regionsRefused("material.body", `${at}: part (${REGION_PARTS.join(" or ")}) is a person's frame's`, { index: at });
    const given = (v: unknown) => v !== undefined && v !== null && v !== "";
    if (given(r.personId) && kind !== "person") throw regionsRefused("material.body", `${at}: a house's frame names no person`, { index: at });
    if (given(r.houseId) && kind !== "house") throw regionsRefused("material.body", `${at}: a person's frame names no house`, { index: at });
    out.push(
      frame({
        id: rid,
        ...box,
        kind: kind as PhotoRegion["kind"],
        ...(part ? { part: part as PhotoRegion["part"] } : {}),
        ...(given(r.personId) ? { personId: personOf(tree, r.personId, at) } : {}),
        ...(given(r.houseId) ? { houseId: houseOf(tree, r.houseId, at) } : {}),
        by,
        state: "confirmed",
        ...(r.stale === true ? { stale: true as const } : {}),
      }),
    );
  });
  return out;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * One frame the same as another: their overlap at least SAME of both together (intersection over union) — a head
 * proposed again from the next tile. Less is two people standing close: in a group photo the agent's figures overlap
 * by a third and more (test/fixtures/regions, photo 02), its heads up to just under a half (06).
 */
function same(a: PhotoRegion | Box, b: PhotoRegion | Box): boolean {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return false;
  const both = w * h;
  return both / (a.w * a.h + b.w * b.h - both) >= SAME;
}

/** A part of the photo given as four fractions ("x,y,w,h"), as strom media view --crop takes it. */
export function tileOf(raw: string): Box {
  const parts = raw.split(",").map((p) => Number(p.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) throw regionsRefused("material.body", `--within takes x,y,w,h — fractions of the photo, as media view --crop (${raw.slice(0, 60)})`, {});
  const [x, y, w, h] = parts as [number, number, number, number];
  return boxOf({ x, y, w, h }, "--within");
}

/**
 * The frames a sort proposed of a photo (spec 199), as they are kept beside the research — read anew each time, none of
 * it trusted: a place inside the photo, a person's head or a house, only the agent's proposals; a person or a house
 * suggested only where the research has them (a duplicate merged away: the one it went into), and how sure, only beside
 * one. One that is no frame is left out.
 */
export function sortFrames(tree: Pick<Tree, "get">, raw: unknown): PhotoRegion[] {
  const out: PhotoRegion[] = [];
  const seen = new Set<string>();
  for (const item of Array.isArray(raw) ? raw.slice(0, REGIONS_MOST) : []) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    if (typeof r.id !== "string" || !REGION_ID.test(r.id) || seen.has(r.id) || !(REGION_KINDS as readonly unknown[]).includes(r.kind)) continue;
    let box: Box;
    try {
      box = boxOf(r, r.id);
    } catch {
      continue;
    }
    const kind = r.kind as PhotoRegion["kind"];
    const known = <T>(f: () => T): T | undefined => {
      try {
        return f();
      } catch {
        return undefined;
      }
    };
    const person = kind === "person" && r.suggestPersonId ? known(() => personOf(tree as Tree, r.suggestPersonId, "")) : undefined;
    const house = kind === "house" && r.suggestHouseId ? known(() => houseOf(tree as Tree, r.suggestHouseId, "")) : undefined;
    const sure = r.suggestSure === "high" || r.suggestSure === "medium" ? r.suggestSure : "low";
    seen.add(r.id);
    out.push(
      frame({
        id: r.id,
        ...box,
        kind,
        ...(kind === "person" ? { part: r.part === "figure" ? ("figure" as const) : ("head" as const) } : {}),
        by: "agent",
        state: "proposal",
        confidence: r.confidence === "high" ? "high" : "low",
        ...(person ? { suggestPersonId: person } : {}),
        ...(house ? { suggestHouseId: house } : {}),
        ...(person || house ? { suggestSure: sure } : {}),
      }),
    );
  }
  return out;
}

/** A frame as a reader wrote it (`frame: head x y w h high`): its place, not checked against the research yet. */
export interface ReadFrame extends Box {
  kind: PhotoRegion["kind"];
  confidence: "high" | "low";
  house?: string;
}

/**
 * A reader's frames as proposals: each its own ID; the frames of a part of the photo (`within`, a tile) made places in
 * the whole; one the same as one there already (a tile's overlap, said twice) left out.
 */
export function framesRead(read: readonly ReadFrame[], there: readonly PhotoRegion[] = [], within?: Box): PhotoRegion[] {
  const out = [...there];
  for (const f of read) {
    let box: Box;
    try {
      const own = boxOf({ ...f }, "");
      box = within ? boxOf({ x: within.x + own.x * within.w, y: within.y + own.y * within.h, w: own.w * within.w, h: own.h * within.h }, "") : own;
    } catch {
      continue;
    }
    if (out.length >= REGIONS_MOST) break;
    if (out.some((r) => r.kind === f.kind && same(r, box))) continue;
    out.push(frame({ id: newId(), ...box, kind: f.kind, ...(f.kind === "person" ? { part: "head" as const } : {}), by: "agent", state: "proposal", confidence: f.confidence, ...(f.house ? { suggestHouseId: f.house } : {}) }));
  }
  return out;
}

/** One head framed twice: as `same`, or each frame's middle within the other (a look closer places it better). */
function sameHead(a: Box, b: Box): boolean {
  const within = (p: Box, q: Box) => p.x + p.w / 2 > q.x && p.x + p.w / 2 < q.x + q.w && p.y + p.h / 2 > q.y && p.y + p.h / 2 < q.y + q.h;
  return same(a, b) || (within(a, b) && within(b, a));
}

/**
 * A photo's frames once its parts were looked at closer (spec 199): the heads of the parts, each once; a head of the
 * first look none of them has stays, as do its houses.
 */
export function framesCloser(first: readonly PhotoRegion[], parts: readonly { within: Box; read: readonly ReadFrame[] }[]): PhotoRegion[] {
  const heads: PhotoRegion[] = [];
  const add = (r: PhotoRegion) => {
    if (!heads.some((h) => sameHead(h, r))) heads.push(r);
  };
  for (const p of parts) for (const r of framesRead(p.read.filter((f) => f.kind === "person"), [], p.within)) add(r);
  for (const r of first) if (r.kind === "person") add(r);
  return [...first.filter((r) => r.kind !== "person"), ...heads].slice(0, REGIONS_MOST);
}

export interface RegionsProposed {
  id: string;
  added: number;
  /** Proposals left out: over a confirmed frame, the same as one proposed already (a tile's overlap). */
  dropped: { confirmed: number; same: number };
  regions: PhotoRegion[];
  regionsVersion: string;
}

/**
 * The agent's proposals of the people and houses on a photo (strom input regions --propose): only proposals — a person
 * or a house suggested from the photo's context at most —, their places in a part of the photo (`within`, a tile)
 * made places in the whole. Confirmed frames stay; a proposal over one is left out, as is one the same as a proposal
 * there; `replace`: the proposals there before go first. The caller holds the tree's lock.
 */
export function proposeRegions(tree: Tree, id: string, raw: unknown, how: { within?: Box; replace?: boolean } = {}): RegionsProposed {
  const i = photoAsked(tree, id);
  const list = listOf(raw);
  const before = regionsOf(i);
  const kept = before.filter((r) => r.state === "confirmed" || !how.replace);
  const confirmed = kept.filter((r) => r.state === "confirmed");
  const proposals = kept.filter((r) => r.state === "proposal");
  const dropped = { confirmed: 0, same: 0 };
  const added: PhotoRegion[] = [];
  const t = how.within;
  list.forEach((item, n) => {
    const at = String(n);
    const r = objectAt(item, at);
    for (const k of ["personId", "houseId"])
      if (r[k] !== undefined && r[k] !== null) throw regionsRefused("material.body", `${at}: a proposal names nobody — suggestPersonId / suggestHouseId (from the photo's context only), the person confirms`, { index: at });
    const kind = r.kind ?? "person";
    if (!(REGION_KINDS as readonly unknown[]).includes(kind)) throw regionsRefused("material.body", `${at}: kind is ${REGION_KINDS.join(" or ")}`, { index: at });
    const inTile = boxOf(r, at);
    const box = t ? boxOf({ x: t.x + inTile.x * t.w, y: t.y + inTile.y * t.h, w: inTile.w * t.w, h: inTile.h * t.h }, at) : inTile;
    const confidence = r.confidence ?? "high";
    if (confidence !== "high" && confidence !== "low") throw regionsRefused("material.body", `${at}: confidence is high or low`, { index: at });
    const part = kind === "person" ? (r.part ?? "head") : undefined;
    if (kind === "person" && !(REGION_PARTS as readonly unknown[]).includes(part)) throw regionsRefused("material.body", `${at}: part is ${REGION_PARTS.join(" or ")}`, { index: at });
    if (kind !== "person" && r.part !== undefined && r.part !== null) throw regionsRefused("material.body", `${at}: part is a person's frame's`, { index: at });
    const given = (v: unknown) => v !== undefined && v !== null && v !== "";
    if (given(r.suggestPersonId) && kind !== "person") throw regionsRefused("material.body", `${at}: a house's frame suggests no person`, { index: at });
    if (given(r.suggestHouseId) && kind !== "house") throw regionsRefused("material.body", `${at}: a person's frame suggests no house`, { index: at });
    const proposal = frame({
      id: newId(),
      ...box,
      kind: kind as PhotoRegion["kind"],
      ...(part ? { part: part as PhotoRegion["part"] } : {}),
      by: "agent",
      state: "proposal",
      confidence,
      ...(given(r.suggestPersonId) ? { suggestPersonId: personOf(tree, r.suggestPersonId, at) } : {}),
      ...(given(r.suggestHouseId) ? { suggestHouseId: houseOf(tree, r.suggestHouseId, at) } : {}),
    });
    // a head and the figure it is the head of are two frames: the same only of one kind and part
    const alike = (r: PhotoRegion) => r.kind === proposal.kind && (r.part ?? "head") === (proposal.part ?? "head") && same(proposal, r);
    if (confirmed.some(alike)) dropped.confirmed++;
    else if ([...proposals, ...added].some(alike)) dropped.same++;
    else added.push(proposal);
  });
  const out = [...kept, ...added];
  if (out.length > REGIONS_MOST) throw regionsRefused("material.body", `at most ${REGIONS_MOST} frames on a photo (${out.length} with these)`, { most: String(REGIONS_MOST) });
  // a new look of the agent's replaces its earlier one whole: what left the list before comes back no more
  const forget = how.replace && i.regionsProposed !== undefined;
  if (regionsVersion(out) !== regionsVersion(before) || forget)
    update<Input>(
      tree,
      i.id,
      "input",
      (x) => {
        const y: Input = { ...x, regions: out };
        if (!out.length) delete y.regions;
        if (how.replace) delete y.regionsProposed;
        return y;
      },
      { op: "input.regions", summary: `${i.id} the agent's proposals of frames: ${added.length} added${how.replace ? `, ${before.length - kept.length} of before replaced` : ""}` },
    );
  return { id: i.id, added: added.length, dropped, regions: out, regionsVersion: regionsVersion(out) };
}

/** A task finding people and houses on photos (origin regions). */
export function isRegionsTask(t: Pick<Task, "origin">): boolean {
  return t.origin === REGIONS_ORIGIN;
}

const liveState = (t: Task) => t.state === "open" || t.state === "doing" || t.state === "parked" || t.state === "waiting";

/** The tasks finding people and houses, by the photos they hold (the newest last). */
export function findTasks(tree: Tree): Map<string, Task[]> {
  const out = new Map<string, Task[]>();
  for (const t of tree.list<Task>("task")) {
    if (t.retracted || !isRegionsTask(t)) continue;
    for (const w of t.where) if (/^I\d{4,}$/u.test(w)) out.set(w, [...(out.get(w) ?? []), t]);
  }
  for (const ts of out.values()) ts.sort((a, b) => a.created.localeCompare(b.created) || idOrder(a.id, b.id));
  return out;
}

/** The files of intake tasks waiting or at work that get their frames there too (Task.regions), but of `but`. */
function framedByTasks(tree: Tree, but?: string): Set<string> {
  return new Set(tree.list<Task>("task").filter((t) => t.regions && t.id !== but && !t.retracted && liveState(t)).flatMap((t) => t.where));
}

/** The files a sort of the material queued or at work looks for frames on. */
function framedBySorts(tree: Tree): Set<string> {
  return new Set(listSorts(tree.root).filter((s) => withRegions(s.what) && !SORT_FINAL.includes(shownSort(s).state)).flatMap((s) => s.files));
}

export interface RegionsFind {
  task: string;
  state: "queued" | "running" | "done" | "dropped";
  /** Queued: how many tasks stand before it in the order of a run. */
  ahead?: number;
  at: string;
}

/**
 * What a photo's last find is (MaterialFile.regionsFind): queued (with the tasks before it), running, done or dropped
 * within REGIONS_FIND_DAYS. `order`: the queue's order, made once for a whole list.
 */
export function regionsFindOf(tasks: Task[] | undefined, order: () => Map<string, number>, nowIso: string = now()): RegionsFind | undefined {
  const t = tasks?.at(-1);
  if (!t) return undefined;
  if (liveState(t)) {
    if (t.state === "doing") return { task: t.id, state: "running", at: t.updated };
    const ahead = order().get(t.id);
    return { task: t.id, state: "queued", ...(ahead !== undefined ? { ahead } : {}), at: t.updated };
  }
  if (t.state !== "done" && t.state !== "dropped") return undefined;
  const since = new Date(Date.parse(nowIso) - REGIONS_FIND_DAYS * 86_400_000).toISOString();
  return t.updated >= since ? { task: t.id, state: t.state, at: t.updated } : undefined;
}

/** The queue's order: each task's place in a run (0 = the next). */
export function queuePlaces(tree: Tree): Map<string, number> {
  return new Map(runOrder(tree).map((r, n) => [r.task.id, n]));
}

export const FIND_SKIPS = ["has", "notImage", "small", "queued"] as const;
export type FindSkip = (typeof FIND_SKIPS)[number];

export interface FindPlan {
  photos: Input[];
  skipped: Partial<Record<FindSkip, number>>;
  /** The photos by task: REGIONS_PER_TASK at most each. */
  groups: Input[][];
  estimate: { minutes: number; usd?: number; measured: boolean };
}

/**
 * What a find of people and houses on these files would do (nothing written): the photos it takes, those it leaves out
 * by why — a photo with frames (unless its proposals are to be replaced: `replaceProposals`), no picture, too small,
 * one with a find already in the queue (a sort or an intake task that looks for its frames is one too) — and what its tasks would take (measured here, else REGIONS_MINUTES a photo,
 * no price).
 */
export function findPlan(tree: Tree, shared: string | undefined, raw: string[], how: { replaceProposals?: boolean } = {}): FindPlan {
  if (!raw.length) throw regionsRefused("material.body", "give the files (I…)", {});
  if (raw.length > REGIONS_MOST_FILES) throw regionsRefused("material.body", `at most ${REGIONS_MOST_FILES} files at once (${raw.length} given)`, { most: String(REGIONS_MOST_FILES) });
  const tasks = findTasks(tree);
  const underWay = new Set([...framedByTasks(tree), ...framedBySorts(tree)]);
  const skipped: Partial<Record<FindSkip, number>> = {};
  const skip = (k: FindSkip) => (skipped[k] = (skipped[k] ?? 0) + 1);
  const photos: Input[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    const id = /^I\d{1,9}$/iu.test(r.trim()) ? normId(r.trim(), "input") : undefined;
    const i = id ? tree.get<Input & { sync?: unknown }>(id) : undefined;
    if (!i || i.type !== "input" || !isMaterial(i)) throw regionsRefused("material.file", `${r.trim().slice(0, 40) || "(none)"} is no file of the material (I…)`, { id: r.trim().slice(0, 40) });
    if (seen.has(i.id)) continue;
    seen.add(i.id);
    if (!isPicture(i)) skip("notImage");
    else if (tooSmall(tree, shared, i)) skip("small");
    else if (underWay.has(i.id) || (tasks.get(i.id) ?? []).some(liveState)) skip("queued");
    else if (regionsOf(i).length && !how.replaceProposals) skip("has");
    else photos.push(i);
  }
  const groups: Input[][] = [];
  for (let n = 0; n < photos.length; n += REGIONS_PER_TASK) groups.push(photos.slice(n, n + REGIONS_PER_TASK));
  const past = measured(tree, isRegionsTask);
  const estimate = past
    ? { minutes: past.minutes * groups.length, usd: Math.round(past.usd * groups.length * 100) / 100, measured: true }
    : { minutes: REGIONS_MINUTES * photos.length, measured: false };
  return { photos, skipped, groups, estimate };
}

/** Whether a photo is too small to frame anybody on it (its longer side under REGIONS_MIN_SIDE). */
export function tooSmall(tree: Tree, shared: string | undefined, i: Input): boolean {
  const file = materialFile(tree, shared, i);
  const size = (i.file ? (file ? imageSizeOfFile(file) : undefined) : undefined) ?? (i.working?.width && i.working.height ? { width: i.working.width, height: i.working.height } : undefined);
  return !!size && Math.max(size.width, size.height) < REGIONS_MIN_SIDE;
}

/**
 * The tasks of a find (the plan's groups): one a group, the agent's in the research language; `top`: next in the queue
 * (the person asked now). Refused in an archive or a research waiting for its agent (nobody would do it), and inside
 * an agent's session (the find is the person's). The caller holds the tree's lock.
 */
export function queueFind(tree: Tree, plan: FindPlan, how: { top?: boolean } = {}): Task[] {
  if (/^N\d+$/u.test(tree.actor)) throw regionsRefused("task.session", "a find of people and houses is the person's — not asked inside an agent's session", {});
  if (actsAsArchive(tree)) throw regionsRefused("task.agent", `no agent works in this research now (${stateOf(tree)}): a find waits for nobody to do it`, { state: stateOf(tree) });
  return plan.groups.map((group, n) => createFindTask(tree, group, how.top ? new Date(Date.parse(now()) + n).toISOString() : undefined));
}

/** A task finding people and houses on these photos (a find, or regions.auto after a sort). */
export function createFindTask(tree: Tree, photos: Input[], next?: string): Task {
  const lang = tree.lang;
  const first = photos[0]!;
  const title = `${first.title ?? first.name} (${first.id})`;
  const what = photos.length > 1 ? phrase(lang, "task.regions.what.more", { n: photos.length, title }) : phrase(lang, "task.regions.what", { title });
  return create<Task>(
    tree,
    "task",
    {
      level: "intake",
      priority: 3,
      what: what.slice(0, 200),
      where: photos.map((i) => i.id),
      why: phrase(lang, "task.regions.why").slice(0, 1000),
      doneWhen: phrase(lang, "task.regions.done").slice(0, 500),
      subject: [],
      state: "open",
      origin: REGIONS_ORIGIN,
      ...(next ? { asked: next, queueAt: { do: "next" as const, at: next } } : {}),
    },
    (id) => `+${id} task "people and houses on ${photos.map((i) => i.id).join(", ")}" (frames)`,
  );
}

/**
 * The photos an agent may still look at for people and houses by itself (spec 199): pictures with no frame, no proposal
 * the person turned down, never looked at, big enough, with no find waiting nor an intake task that frames them (but
 * the task `of`) — all else is the person's to ask for.
 */
export function framesMissing(tree: Tree, shared: string | undefined, files: readonly Input[], of?: string): Input[] {
  const tasks = findTasks(tree);
  const others = framedByTasks(tree, of);
  const looked = lookedAt(tree, tasks);
  return files.filter(
    (i) => !i.retracted && isMaterial(i) && isPicture(i) && !regionsOf(i).length && !i.regionsProposed?.length && !others.has(i.id) && !(tasks.get(i.id) ?? []).some(liveState) && !looked(i) && !tooSmall(tree, shared, i),
  );
}

/** So many files an intake task takes at most when its photos get their frames too (spec 199). */
export const REGIONS_TASK_FILES = 12;

/** The files an intake task made now would have frames to propose on: framesMissing, but those a sort looks at. */
export function framesToAsk(tree: Tree, shared: string | undefined, files: readonly Input[]): Input[] {
  const sorting = framedBySorts(tree);
  return framesMissing(tree, shared, files).filter((i) => !sorting.has(i.id));
}

/** The files of batches the person asked to be sorted alone (Batch.what without regions), while their task is at it. */
function dataAlone(tree: Tree): Set<string> {
  const files = new Set(tree.list<Task>("task").filter((t) => t.origin === APP_BATCH_ORIGIN && !t.regions && !t.retracted && liveState(t)).flatMap((t) => t.where));
  const said = new Map<string, boolean>();
  return new Set(
    [...files].filter((id) => {
      const b = tree.get<Input>(id)?.batch;
      if (!b) return false;
      if (!said.has(b)) said.set(b, ((what) => !!what && !withRegions(what))(readBatch(tree.root, b)?.what));
      return said.get(b)!;
    }),
  );
}

/**
 * regions.auto on (spec 188 K2.2): the files just sorted as photos get a find — those framesToAsk says, not those of a
 * batch asked to be sorted alone —, REGIONS_PER_TASK a task, at the end of the queue. In an archive or a research
 * waiting for its agent: nothing. The caller holds the tree's lock.
 */
export function autoFind(tree: Tree, shared: string | undefined, sorted: Input[]): Task[] {
  if (actsAsArchive(tree)) return [];
  const alone = dataAlone(tree);
  const photos = framesToAsk(tree, shared, sorted.filter((i) => !alone.has(i.id)));
  const out: Task[] = [];
  for (let n = 0; n < photos.length; n += REGIONS_PER_TASK) out.push(createFindTask(tree, photos.slice(n, n + REGIONS_PER_TASK)));
  return out;
}

/** An intake task that was to frame its photos is done: those it sorted as photos and never looked at get a find. */
export function framesLeft(tree: Tree, shared: string | undefined, t: Task): Task[] {
  if (!t.regions) return [];
  const files = t.where.map((id) => (/^I\d{4,}$/u.test(id) ? tree.get<Input>(id) : undefined)).filter((i): i is Input => !!i && i.type === "input");
  // framed part by part alone (--within): no one call saw the photo whole, the task done says it was looked at
  const seen = lookedAt(tree, findTasks(tree));
  noteLooked(tree, files.filter((i) => isPicture(i) && !seen(i) && (!!i.regionsProposed?.length || regionsOf(i).some((r) => r.by === "agent"))));
  return autoFind(tree, shared, files.filter((i) => !i.hidden && (i.sorted ? i.sorted.as === "photo" : i.kind === "photo")));
}

/**
 * How many people and houses the frames show: a person's head and their figure are two frames of one person, so the
 * people are counted by their heads (figures without a head besides) — what a find is checked by, never the frames.
 */
export function regionCounts(list: readonly PhotoRegion[]): { heads: number; figures: number; houses: number } {
  const of = (f: (r: PhotoRegion) => boolean) => list.filter(f).length;
  return { heads: of((r) => r.kind === "person" && r.part !== "figure"), figures: of((r) => r.kind === "person" && r.part === "figure"), houses: of((r) => r.kind === "house") };
}

/** The counts said: "15 heads, 15 figures, 1 house" (none: "no frames"). */
export function regionCountsSaid(list: readonly PhotoRegion[]): string {
  const c = regionCounts(list);
  const said = [c.heads ? `${c.heads} head${c.heads === 1 ? "" : "s"}` : "", c.figures ? `${c.figures} figure${c.figures === 1 ? "" : "s"}` : "", c.houses ? `${c.houses} house${c.houses === 1 ? "" : "s"}` : ""].filter(Boolean);
  return said.length ? said.join(", ") : "no frames";
}

export function regionLines(tree: Tree, i: Input): string[] {
  const list = regionsOf(i);
  if (!list.length) return [];
  const pct = (n: number) => `${Math.round(n * 1000) / 10}`;
  const who = (id: string | undefined) => {
    if (!id) return "";
    const p = tree.get<Person>(id);
    const name = p?.type === "person" ? displayName(p) : "";
    return name ? `${id} ${name}` : id;
  };
  return [
    `frames (${list.length}, version ${regionsVersion(list)}: ${regionCountsSaid(list)}; x,y,w,h in % of the upright photo):`,
    ...list.map(
      (r) =>
        `  ${r.id} ${r.state === "proposal" ? `proposal (${r.confidence ?? "high"})` : "confirmed"} ${r.kind}${r.part ? `/${r.part}` : ""} ${pct(r.x)},${pct(r.y)},${pct(r.w)},${pct(r.h)}` +
        (r.personId ? ` → ${who(r.personId)}` : r.houseId ? ` → ${r.houseId}` : r.suggestPersonId ? ` maybe ${who(r.suggestPersonId)}?` : r.suggestHouseId ? ` maybe ${r.suggestHouseId}?` : "") +
        (r.by === "agent" && r.state === "confirmed" ? " (the agent's, confirmed)" : "") +
        (r.stale ? " (stale: the file changed)" : ""),
    ),
  ];
}

/**
 * Whom a photo is of, by name (its people, those it is placed at) and what it says of itself — what an agent finding
 * the people on it may suggest a person from (never from a face): lines of the brief of a find.
 */
export function regionsContext(tree: Tree, i: Input, o: { known?: boolean } = {}): string[] {
  const people = materialPersons(tree, i).map((id) => tree.get<Person>(id)).filter((p): p is Person => !!p && p.type === "person" && !p.retracted);
  const houses = (i.houses ?? []).map((h) => tree.get<House>(h)).filter((h): h is House => !!h && h.type === "house" && !h.retracted);
  return [
    people.length ? `whom it is of (suggestPersonId only from these or the title, a note, the date — never from a face): ${people.map((p) => `${p.id} ${displayName(p)}${lifespan(p) ? ` (${lifespan(p)})` : ""}`).join("; ")}` : o.known ? "" : "whom it is of: nobody said — suggest nobody",
    houses.length ? `the houses it is of: ${houses.map((h) => `${h.id} ${h.house}${h.name ? ` (${h.name})` : ""}`).join("; ")}` : "",
    i.title ? `its title: ${i.title}` : "",
    i.date ? `its date: ${i.date}` : "",
  ].filter(Boolean);
}
