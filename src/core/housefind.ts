// Looking for a picture of a house (spec 145 T15): strom itself asks the open services, never the agent's web tools —
// Wikimedia Commons and Wikidata by their Action API (their robots.txt keeps /w/ off; their Robot policy allows the
// API one request at a time: archives.json automatedUse), Kramerius for old free pictures of the municipality, and a
// map service for a view from above. The addresses are strom's own (the house's point, its municipality's name), the
// agent only picks a candidate and takes it in by strom house add look-picture (strom fetches the file). Each request
// polite (core/net.ts: one after another, the host's pace, at least 2 s, robots.txt with the list's exceptions); a busy
// answer of Wikimedia (cirrussearch-too-busy, maxlag — HTTP 200 with an error) is waited for, then the step said busy.
// The steps in their order: 1 Commons near the point (150 m) and the municipality's category, 2 the items of Wikidata
// near it (300 m) with an image (P18), 3 old free pictures of the municipality (Kramerius, once a month a municipality,
// where a region of assets/housesources.json names it), 4 a cut of the orthophoto at the house's point — only a house
// whose point is the research's of at least medium certainty or the person's, inside a map layer of assets/maplayers.json.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { politeRequest, testHooks, NetError } from "./net.ts";
import { formatOf } from "../image/index.ts";
import { freeLicence } from "./houses.ts";
import { foldText, withoutFormat } from "./text.ts";
import { readJsonIfExists } from "./json.ts";
import { readAsset } from "./assets.ts";
import { mapLayers, inBox, type MapLayer } from "./maplayers.ts";
import { sjtsk } from "./sjtsk.ts";
import type { House, HouseCertainty, Place, Task } from "./model.ts";
import type { FetchedPicture } from "./housepicture.ts";
import { UsageError } from "./errors.ts";
import type { Tree } from "./tree.ts";

/** How far from the house's point Commons is asked for files (metres). */
export const COMMONS_RADIUS_M = 150;
/** How far from the house's point Wikidata is asked for items (metres); from its municipality's point only. */
export const WIKIDATA_RADIUS_M = 300;
export const WIKIDATA_TOWN_RADIUS_M = 1500;
/** The width of a scaled file of Commons strom names (one of its standard widths: 1280, 1920, 3840 — others are refused). */
export const THUMB_WIDTH = 1920;
/** At most so many candidates are listed (the nearest, those with the house's number first). */
export const CANDIDATES_MAX = 25;
/** How long the old pictures of a municipality found once are kept (one request a municipality, not a house). */
export const OLD_PICTURES_DAYS = 30;
/** A cut of the map at the house's point: its pixels and what it covers on the ground (metres). */
export const CUT = { width: 1024, height: 768, metresWide: 120, metresHigh: 90 } as const;
/** A cut of an old aerial photo or of the relief: the house with its neighbours, a change or a trace is told by them. */
export const WIDE_CUT = { width: 1024, height: 768, metresWide: 360, metresHigh: 270 } as const;
/** Busy answers waited for at most so many times a request, this long the first time (doubled after). */
const BUSY_TRIES = 2;
const BUSY_WAIT_MS = 5000;

/** The hosts strom asks (a test's loopback base in their place, STROM_TEST_FIND_BASE with STROM_TEST_HOSTS=1). */
export const FIND_HOSTS = { commons: "commons.wikimedia.org", wikidata: "www.wikidata.org", kramerius: "api.kramerius.mzk.cz" } as const;

export type FindStep = "commons-near" | "commons-category" | "commons-address" | "wikidata" | "old-pictures" | "map";

/** Where the house is looked for: the person's point given with the task, the house's own, else its municipality's. */
export interface FindPoint {
  lat: number;
  lon: number;
  from: "asked" | "house" | "town";
  certainty?: HouseCertainty;
  /** The person put or confirmed it. */
  person?: true;
}

export interface Candidate {
  step: 1 | 2 | 3;
  from: Exclude<FindStep, "map">;
  /** The file's or the item's name. */
  title: string;
  /** Its page (strom house add look-picture --url). */
  page: string;
  /** The address of its file, scaled (--file); none: through its page. */
  file?: string;
  /** Metres from the point. */
  dist?: number;
  /** The house's number is in its name, its description or its category. */
  number?: true;
  license?: string;
  credit?: string;
  /** Its licence is a free one (public domain, CC0, CC BY, CC BY-SA …). */
  free?: boolean;
  /** Its item of Wikidata (Q…), its monument catalogue's page. */
  item?: string;
  catalogue?: string;
  date?: string;
  /** What it shows, as its source describes it (short, plain text). */
  about?: string;
}

export interface StepReport {
  step: FindStep;
  state: "done" | "none" | "busy" | "failed" | "skipped";
  note?: string;
}

export interface FindReport {
  house: string;
  point?: FindPoint;
  steps: StepReport[];
  candidates: Candidate[];
  /** A view from the map: whether strom can cut one (strom house add look-map), its layer, else why not. */
  map: { can: boolean; layer?: string; why?: string };
  privatePictures: boolean;
}

// ——— the house's point and numbers ———

/** The point a house is looked for at (see FindPoint); none: no point at all. */
export function findPoint(tree: Tree, h: House, task?: Pick<Task, "lookPoint">): FindPoint | undefined {
  const lp = task?.lookPoint;
  if (lp && Number.isFinite(lp.lat) && Number.isFinite(lp.lon)) return { lat: lp.lat, lon: lp.lon, from: "asked", person: true };
  const l = h.location;
  if (l && Number.isFinite(l.lat) && Number.isFinite(l.lon))
    return { lat: l.lat, lon: l.lon, from: "house", certainty: l.certainty, ...(l.origin === "user" || l.confirmed ? { person: true as const } : {}) };
  const c = tree.get<Place>(h.place)?.coords;
  if (c && Number.isFinite(c.lat) && Number.isFinite(c.lon)) return { lat: c.lat, lon: c.lon, from: "town" };
  return undefined;
}

/** A point good enough for a cut of the map at the house: the person's, or the research's of medium certainty or more. */
export function mapPointOk(p: FindPoint | undefined): boolean {
  return !!p && p.from !== "town" && (!!p.person || p.certainty === "high" || p.certainty === "medium");
}

/**
 * Whether a house stands somewhere good enough to look for its picture there (spec 145 T17): the person's point (given
 * with the task, or the house's they put or confirmed), or the research's of medium certainty or more — never a guess,
 * never its municipality's point.
 */
export function houseLocated(tree: Tree, h: House, point?: { lat: number; lon: number }): boolean {
  return mapPointOk(findPoint(tree, h, point ? { lookPoint: point } : undefined));
}

/** The numbers of a house (its own and its earlier ones), each the digits it begins with ("13/2" → 13/2 and 13). */
export function houseNumbers(h: House): string[] {
  const out = new Set<string>();
  for (const n of [h.house, ...h.numbers.map((x) => x.number)]) {
    const t = n.normalize("NFC").match(/\p{N}+(?:\/\p{N}+)?/gu) ?? [];
    for (const x of t) {
      out.add(x);
      out.add(x.split("/")[0]!);
    }
  }
  return [...out].filter(Boolean);
}

/** Whether a text names one of the numbers alone (not inside another number, a year). */
export function namesNumber(text: string, numbers: string[]): boolean {
  const t = foldText(text);
  return numbers.some((n) => new RegExp(`(?<![\\p{N}/])${n.replace(/[/]/gu, "\\/")}(?![\\p{N}/])`, "u").test(t));
}

/** The municipality's name to search by: its first name, without what is in brackets. */
export function townName(tree: Tree, h: House): string {
  const p = tree.get<Place>(h.place);
  const name = p?.names[0]?.name ?? "";
  return name.replace(/\s*[([].*$/u, "").split(",")[0]!.trim().normalize("NFC");
}

/** Metres between two points (haversine). */
export function metres(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const R = 6371008.8;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(s))));
}

// ——— requests ———

interface Asker {
  shared: string;
  env: NodeJS.ProcessEnv;
  /** Answers already had in this run (the same municipality's category for its houses): asked once. */
  memo?: Map<string, any>;
}

/** The address of a host's path — a test's loopback base in its place (STROM_TEST_FIND_BASE, only with STROM_TEST_HOSTS=1). */
export function findUrl(env: NodeJS.ProcessEnv, host: string, pathAndQuery: string): string {
  const base = env.STROM_TEST_HOSTS === "1" ? env.STROM_TEST_FIND_BASE : undefined;
  if (base && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/u.test(base)) return `${base}/${host}${pathAndQuery}`;
  return `https://${host}${pathAndQuery}`;
}

const query = (o: Record<string, string | number>): string =>
  Object.entries(o)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");

class Busy extends Error {}

/** One polite request for JSON; a busy answer (HTTP 503, 429, or Wikimedia's cirrussearch-too-busy / maxlag) waited for, then Busy. */
async function askJson(url: string, a: Asker): Promise<any> {
  if (a.memo?.has(url)) return a.memo.get(url);
  const body = await askJsonOnce(url, a);
  a.memo?.set(url, body);
  return body;
}

async function askJsonOnce(url: string, a: Asker): Promise<any> {
  const host = new URL(url).hostname;
  const sleep = testHooks.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  for (let tryNo = 0; ; tryNo++) {
    let res;
    try {
      res = await politeRequest(url, { stateDir: path.join(a.shared, "net"), hosts: [host], robots: true, headers: { accept: "application/json" } });
    } catch (e) {
      if (e instanceof NetError && (e.status === 503 || e.status === 429)) {
        if (tryNo >= BUSY_TRIES) throw new Busy(`HTTP ${e.status}`);
        await sleep(BUSY_WAIT_MS * 2 ** tryNo);
        continue;
      }
      throw e;
    }
    let body: any;
    try {
      body = JSON.parse(res.body.toString("utf8"));
    } catch {
      body = undefined;
    }
    const code = typeof body?.error?.code === "string" ? body.error.code : "";
    const busy = res.status === 503 || res.status === 429 || code === "maxlag" || /too-busy/u.test(code);
    if (busy) {
      if (tryNo >= BUSY_TRIES) throw new Busy(code || `HTTP ${res.status}`);
      const after = Number(res.headers["retry-after"]);
      await sleep(Number.isFinite(after) && after > 0 ? Math.min(after * 1000, 60_000) : BUSY_WAIT_MS * 2 ** tryNo);
      continue;
    }
    if (res.status < 200 || res.status >= 300) throw new Error(`HTTP ${res.status}`);
    if (body === undefined) throw new Error("no JSON in its answer");
    if (code) throw new Error(`its error ${code}`);
    return body;
  }
}

/**
 * Plain text of a piece of a catalogue's HTML or text (Commons' author or description, an archival catalogue's fond):
 * tags gone, entities read, no control or format characters (a bidi override, a zero width space — read or written as
 * an entity; the joiners ZWJ and ZWNJ kept: withoutFormat), spaces one.
 */
export function plainText(html: unknown, max = 300): string | undefined {
  if (typeof html !== "string") return undefined;
  const t = withoutFormat(html
    .replace(/<[^>]*>/gu, " ")
    .replace(/&nbsp;/gu, " ")
    .replace(/&amp;/gu, "&")
    .replace(/&lt;/gu, "<")
    .replace(/&gt;/gu, ">")
    .replace(/&quot;/gu, '"')
    .replace(/&#0*39;/gu, "'")
    .replace(/&#(\d+);/gu, (_m, d: string) => String.fromCodePoint(Math.min(Number(d), 0x10ffff)))
    .replace(/&#x([\da-f]+);/giu, (_m, h: string) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/\p{Cc}/gu, " "))
    .replace(/\s+/gu, " ")
    .trim()
    .normalize("NFC");
  return t ? t.slice(0, max) : undefined;
}

/** A file of Commons as a candidate, of its page's imageinfo (scaled to THUMB_WIDTH where it is wider). */
function commonsFile(page: any, step: 1 | 2, from: Candidate["from"], at: FindPoint | undefined, numbers: string[], cats: string[] = []): Candidate | undefined {
  const info = Array.isArray(page?.imageinfo) ? page.imageinfo[0] : undefined;
  if (!info || typeof page.title !== "string") return undefined;
  const mime = typeof info.mime === "string" ? info.mime : "";
  if (mime && !/^image\/(jpeg|png|webp|gif|tiff)$/u.test(mime)) return undefined;
  const meta = info.extmetadata ?? {};
  const license = plainText(meta.LicenseShortName?.value, 200);
  const credit = plainText(meta.Artist?.value, 300);
  const about = plainText(meta.ImageDescription?.value, 300);
  const date = plainText(meta.DateTimeOriginal?.value, 40);
  const wide = typeof info.width === "number" && info.width > THUMB_WIDTH;
  const file = wide && typeof info.thumburl === "string" ? info.thumburl : typeof info.url === "string" ? info.url : undefined;
  const pageUrl = typeof info.descriptionurl === "string" ? info.descriptionurl : `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replace(/ /gu, "_"))}`;
  const coord = Array.isArray(page.coordinates) ? page.coordinates[0] : undefined;
  const dist = at && coord && Number.isFinite(coord.lat) && Number.isFinite(coord.lon) ? metres(at, coord) : undefined;
  const title = page.title.replace(/^File:/u, "");
  const number = namesNumber([title, about ?? "", ...cats].join(" "), numbers);
  return {
    step,
    from,
    title,
    page: pageUrl,
    ...(file ? { file } : {}),
    ...(dist !== undefined ? { dist } : {}),
    ...(number ? { number: true as const } : {}),
    ...(license ? { license, free: freeLicence(license) } : {}),
    ...(credit ? { credit } : {}),
    ...(date ? { date } : {}),
    ...(about ? { about } : {}),
  };
}

const IMAGEINFO = { prop: "coordinates|imageinfo|categories", coprimary: "all", iiprop: "url|extmetadata|size|mime", iiurlwidth: THUMB_WIDTH, iiextmetadatafilter: "LicenseShortName|Artist|ImageDescription|DateTimeOriginal", clshow: "!hidden", cllimit: "max" };

/** Step 1: the files of Commons within COMMONS_RADIUS_M of the point, with their categories. */
async function commonsNear(a: Asker, p: FindPoint, numbers: string[]): Promise<{ files: Candidate[]; cats: string[] }> {
  const url = findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, generator: "geosearch", ggscoord: `${p.lat}|${p.lon}`, ggsradius: COMMONS_RADIUS_M, ggsnamespace: 6, ggslimit: 50, ggsprimary: "all", ...IMAGEINFO, maxlag: 5 })}`);
  const body = await askJson(url, a);
  const pages: any[] = Array.isArray(body?.query?.pages) ? body.query.pages : [];
  const cats = new Set<string>();
  const files: Candidate[] = [];
  for (const pg of pages) {
    const own = (Array.isArray(pg.categories) ? pg.categories : []).map((c: any) => String(c?.title ?? "")).filter(Boolean);
    own.forEach((c: string) => cats.add(c));
    const c = commonsFile(pg, 1, "commons-near", p, numbers, own);
    if (c) files.push(c);
  }
  return { files, cats: [...cats] };
}

/** The municipality's category among those of the files near it: its name alone, or with what tells it apart in brackets. */
export function townCategory(cats: string[], town: string): string | undefined {
  const t = foldText(town);
  return cats.find((c) => foldText(c.replace(/^Category:/u, "")) === t) ?? cats.find((c) => foldText(c.replace(/^Category:/u, "")).startsWith(`${t} (`));
}

/** Step 1, then: the municipality's category — its subcategories of the house's number, their files. */
async function commonsCategory(a: Asker, category: string, p: FindPoint | undefined, numbers: string[], from: Candidate["from"] = "commons-category", streets: string[] = []): Promise<Candidate[]> {
  const list = await askJson(findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, list: "categorymembers", cmtitle: category, cmtype: "subcat|file", cmlimit: 100, maxlag: 5 })}`), a);
  const members: any[] = Array.isArray(list?.query?.categorymembers) ? list.query.categorymembers : [];
  // a house of a street: its number with its street, never another street's same number
  const street = (t: string) => !streets.length || streets.some((x) => namesStreet(t, x));
  const subcats = members.map((m) => String(m?.title ?? "")).filter((t) => t.startsWith("Category:") && namesNumber(t.replace(/^Category:/u, ""), numbers) && street(t)).slice(0, 2);
  const files = members.map((m) => String(m?.title ?? "")).filter((t) => t.startsWith("File:") && namesNumber(t, numbers) && street(t)).slice(0, 10);
  const out: Candidate[] = [];
  for (const sub of subcats) {
    const body = await askJson(findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, generator: "categorymembers", gcmtitle: sub, gcmtype: "file", gcmlimit: 20, ...IMAGEINFO, maxlag: 5 })}`), a);
    for (const pg of Array.isArray(body?.query?.pages) ? body.query.pages : []) {
      const c = commonsFile(pg, 1, from, p, numbers, [sub]);
      if (c) out.push({ ...c, number: true });
    }
  }
  if (files.length) {
    const body = await askJson(findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, titles: files.join("|"), ...IMAGEINFO, maxlag: 5 })}`), a);
    for (const pg of Array.isArray(body?.query?.pages) ? body.query.pages : []) {
      const c = commonsFile(pg, 1, from, p, numbers);
      if (c) out.push(c);
    }
  }
  return out;
}

/** Words that only say "number" before a house's number ("čp. 12", "Nr. 5"): no street. */
const NUMBER_WORDS = new Set(["cp", "c.p", "cislo", "popisne", "nr", "no", "num", "hausnummer", "nummer", "numer", "conscription"]);

/** The addresses of a house with a street (spec 145 T17): its street and number of each number it had ("Dlouhá 12"). */
export function houseAddresses(h: House): { street: string; number: string }[] {
  const out = new Map<string, { street: string; number: string }>();
  for (const label of [h.house, ...h.numbers.map((x) => x.number)]) {
    const t = label.normalize("NFC");
    const number = t.match(/\p{N}+(?:\/\p{N}+)?/u)?.[0];
    if (!number) continue;
    const words = t
      .replace(/\p{N}+(?:\/\p{N}+)?/gu, " ")
      .split(/[^\p{L}\p{M}.]+/u)
      .map((w) => w.replace(/\.+$/u, ""))
      .filter((w) => w.length >= 2 && !NUMBER_WORDS.has(foldText(w)));
    const street = words.filter((w) => w.length >= 3 || words.length > 1).join(" ");
    if (street.length < 3) continue;
    out.set(`${foldText(street)} ${number}`, { street, number });
  }
  return [...out.values()];
}

/** Whether a text names a street: the stem of its longest word (its endings vary: "Dlouhá", "Dlouhé"). */
export function namesStreet(text: string, street: string): boolean {
  const word = street.split(/\s+/u).sort((x, y) => y.length - x.length)[0] ?? "";
  const w = foldText(word);
  const stem = w.slice(0, Math.max(4, w.length - 2));
  return stem.length >= 3 && foldText(text).includes(stem);
}

/**
 * The step of a house with no point of its own good enough (spec 145 T17): the municipality's category by its name, its
 * subcategories and files of the house's number (and street); then Commons searched for each street and number with the
 * municipality's name — only what names both. Never anything near a point: the municipality's point is not the house's.
 */
async function commonsAddress(a: Asker, town: string, h: House, numbers: string[]): Promise<Candidate[]> {
  const out: Candidate[] = [];
  const addresses = houseAddresses(h);
  const streets = addresses.map((x) => x.street);
  const api = (o: Record<string, string | number>) => findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, ...o, maxlag: 5 })}`);
  const info = await askJson(api({ titles: `Category:${town}`, prop: "categoryinfo", redirects: 1 }), a);
  const page = Array.isArray(info?.query?.pages) ? info.query.pages[0] : undefined;
  if (page && !page.missing && page.ns === 14 && typeof page.title === "string") out.push(...(await commonsCategory(a, page.title, undefined, numbers, "commons-address", streets)));
  for (const ad of addresses.slice(0, 3)) {
    const found = await askJson(api({ list: "search", srsearch: `"${ad.street.replace(/"/gu, "")}" ${ad.number} ${town.replace(/"/gu, "")}`, srnamespace: "6|14", srlimit: 20, srprop: "snippet" }), a);
    const hits: any[] = Array.isArray(found?.query?.search) ? found.query.search : [];
    const named = hits.filter((x) => {
      const text = `${String(x?.title ?? "")} ${plainText(x?.snippet, 1000) ?? ""}`;
      return namesNumber(text, [ad.number]) && namesStreet(text, ad.street);
    });
    const files = named.filter((x) => x.ns === 6).map((x) => String(x.title)).slice(0, 10);
    const cats = named.filter((x) => x.ns === 14).map((x) => String(x.title)).slice(0, 2);
    for (const sub of cats) {
      const body = await askJson(api({ generator: "categorymembers", gcmtitle: sub, gcmtype: "file", gcmlimit: 20, ...IMAGEINFO }), a);
      for (const pg of Array.isArray(body?.query?.pages) ? body.query.pages : []) {
        const c = commonsFile(pg, 1, "commons-address", undefined, numbers, [sub]);
        if (c) out.push({ ...c, number: true });
      }
    }
    if (files.length) {
      const body = await askJson(api({ titles: files.join("|"), ...IMAGEINFO }), a);
      for (const pg of Array.isArray(body?.query?.pages) ? body.query.pages : []) {
        const c = commonsFile(pg, 1, "commons-address", undefined, numbers);
        if (c) out.push({ ...c, number: true });
      }
    }
  }
  return out;
}

/** The first value of a claim of an item (its mainsnak's datavalue). */
function claim(item: any, prop: string): any {
  const c = item?.claims?.[prop];
  return Array.isArray(c) ? c[0]?.mainsnak?.datavalue?.value : undefined;
}

/** Step 2: the items of Wikidata near the point with an image (P18) — a monument, a church, a mill — and those files of Commons. */
async function wikidataNear(a: Asker, p: FindPoint, numbers: string[], lang: string): Promise<Candidate[]> {
  const radius = p.from === "town" ? WIKIDATA_TOWN_RADIUS_M : WIKIDATA_RADIUS_M;
  const near = await askJson(findUrl(a.env, FIND_HOSTS.wikidata, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, list: "geosearch", gscoord: `${p.lat}|${p.lon}`, gsradius: radius, gslimit: 50, maxlag: 5 })}`), a);
  const ids: string[] = (Array.isArray(near?.query?.geosearch) ? near.query.geosearch : []).map((g: any) => String(g?.title ?? "")).filter((t: string) => /^Q\d+$/u.test(t)).slice(0, 50);
  if (!ids.length) return [];
  const got = await askJson(findUrl(a.env, FIND_HOSTS.wikidata, `/w/api.php?${query({ action: "wbgetentities", format: "json", ids: ids.join("|"), props: "labels|claims", maxlag: 5 })}`), a);
  const items = Object.values((got?.entities ?? {}) as Record<string, any>);
  const withImage: { id: string; label: string; file: string; dist?: number; number: boolean; catalogue?: string }[] = [];
  for (const it of items) {
    const file = claim(it, "P18");
    if (typeof file !== "string" || !file.trim()) continue;
    const labels = Object.values((it.labels ?? {}) as Record<string, any>).map((l) => String(l?.value ?? ""));
    const label = String(it.labels?.[lang]?.value ?? it.labels?.en?.value ?? labels[0] ?? it.id);
    const coord = claim(it, "P625");
    const dist = coord && Number.isFinite(coord.latitude) && Number.isFinite(coord.longitude) ? metres(p, { lat: coord.latitude, lon: coord.longitude }) : undefined;
    const cat = claim(it, "P4075");
    withImage.push({ id: String(it.id), label, file, ...(dist !== undefined ? { dist } : {}), number: namesNumber(labels.join(" "), numbers), ...(typeof cat === "string" && /^[\p{L}\p{N}]+$/u.test(cat) ? { catalogue: `https://pamatkovykatalog.cz/uskp/podle-relevance/1/seznam/?h=${encodeURIComponent(cat)}` } : {}) });
  }
  // those with the house's number first, then the nearest; their files asked in one request
  withImage.sort((x, y) => Number(y.number) - Number(x.number) || (x.dist ?? 1e9) - (y.dist ?? 1e9));
  const picked = withImage.slice(0, 12);
  if (!picked.length) return [];
  const body = await askJson(findUrl(a.env, FIND_HOSTS.commons, `/w/api.php?${query({ action: "query", format: "json", formatversion: 2, titles: picked.map((x) => `File:${x.file}`).join("|"), ...IMAGEINFO, maxlag: 5 })}`), a);
  const pages: any[] = Array.isArray(body?.query?.pages) ? body.query.pages : [];
  const norm = (s: string) => s.replace(/^File:/u, "").replace(/_/gu, " ").normalize("NFC");
  const out: Candidate[] = [];
  for (const x of picked) {
    const pg = pages.find((q) => norm(String(q?.title ?? "")) === norm(x.file));
    const c = pg ? commonsFile(pg, 2, "wikidata", undefined, numbers) : undefined;
    if (!c) continue;
    out.push({ ...c, title: `${x.label} — ${c.title}`.slice(0, 300), item: x.id, ...(x.dist !== undefined ? { dist: x.dist } : {}), ...(x.number ? { number: true as const } : {}), ...(x.catalogue ? { catalogue: x.catalogue } : {}) });
  }
  return out;
}

/** The regions of assets/housesources.json whose look names a step strom asks itself (by: strom). */
function strommedSteps(p: FindPoint | undefined): Set<string> {
  const out = new Set<string>();
  if (!p) return out;
  let v: any;
  try {
    v = JSON.parse(readAsset("housesources.json") ?? "{}");
  } catch {
    return out;
  }
  for (const r of Array.isArray(v?.regions) ? v.regions : []) {
    const b = r?.bbox;
    if (!Array.isArray(b) || b.length !== 4 || !(p.lon >= b[0] && p.lon <= b[2] && p.lat >= b[1] && p.lat <= b[3])) continue;
    for (const s of Array.isArray(r.look) ? r.look : []) if (s?.by === "strom" && typeof s.id === "string") out.add(s.id);
  }
  return out;
}

/** Step 3: old pictures of the municipality free to use in Kramerius (its graphics by the place they show), kept a month. */
async function oldPictures(a: Asker, town: string, numbers: string[]): Promise<Candidate[]> {
  const file = path.join(a.shared, "net", "old-pictures.json");
  const key = foldText(town);
  const kept = (readJsonIfExists<Record<string, { at: string; found: Candidate[] }>>(file) ?? {}) as Record<string, { at: string; found: Candidate[] }>;
  const now = (testHooks.now ?? Date.now)();
  const had = kept[key];
  if (had && now - Date.parse(had.at) < OLD_PICTURES_DAYS * 86_400_000) return had.found.map((c) => ({ ...c, ...(namesNumber(`${c.title} ${c.about ?? ""}`, numbers) ? { number: true as const } : {}) }));
  const words = town.replace(/[\\+\-!():^[\]"{}~*?|&/]/gu, " ").trim();
  if (!words) return [];
  const q = `model:graphic AND geographic_names.search:"${words}"`;
  const body = await askJson(findUrl(a.env, FIND_HOSTS.kramerius, `/search/api/client/v7.0/search?${query({ q, fl: "pid,title.search,date.str,licenses,geographic_names.search", rows: 20 })}`), a);
  const docs: any[] = Array.isArray(body?.response?.docs) ? body.response.docs : [];
  const found: Candidate[] = [];
  for (const d of docs) {
    const licenses: string[] = Array.isArray(d.licenses) ? d.licenses.map(String) : [];
    if (!licenses.includes("public") || typeof d.pid !== "string" || !/^uuid:[0-9a-f-]{36}$/u.test(d.pid)) continue;
    const title = plainText(Array.isArray(d["title.search"]) ? d["title.search"][0] : d["title.search"], 300) ?? d.pid;
    const date = plainText(d["date.str"], 40);
    found.push({ step: 3, from: "old-pictures", title, page: `https://www.digitalniknihovna.cz/mzk/uuid/${d.pid}`, license: "public domain", free: true, ...(date ? { date } : {}) });
  }
  kept[key] = { at: new Date(now).toISOString(), found };
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(kept, null, 2) + "\n");
  } catch {
    // only not kept: asked again next time
  }
  return found.map((c) => ({ ...c, ...(namesNumber(c.title, numbers) ? { number: true as const } : {}) }));
}

/** The map layer a cut at the point comes from: a layer of today's orthophoto drawn in Web Mercator whose box holds it. */
export function cutLayer(p: { lat: number; lon: number } | undefined, layers: MapLayer[] = mapLayers()): MapLayer | undefined {
  if (!p) return undefined;
  return layers.find((l) => l.kind === "ortho" && !l.crs && inBox(l, p));
}

/** The layers a view is cut from only to be looked at (spec 208, 1228): the old aerial photo, the relief — never the house's picture. */
const GUIDE_KINDS = ["ortho-1950", "relief"];
/** The systems of a layer strom can ask a cut in besides Web Mercator. */
const CUT_CRS = "EPSG:5514";

/** The layers strom can cut such a view from at the point. */
export function guideLayers(p: { lat: number; lon: number }, layers: MapLayer[] = mapLayers()): MapLayer[] {
  return layers.filter((l) => !!l.kind && GUIDE_KINDS.includes(l.kind) && (!l.crs || l.crs === CUT_CRS) && inBox(l, p));
}

/** Whether a cut of the map can be made for the house (step 4), and why not. */
export function mapChance(p: FindPoint | undefined): FindReport["map"] {
  if (!p || p.from === "town") return { can: false, why: "the house has no point of its own (strom house add location, or the person's point in the Strom app)" };
  if (!mapPointOk(p)) return { can: false, why: "its point is a guess: a cut would show a neighbour's house" };
  const l = cutLayer(p);
  if (!l) return { can: false, why: "no map service strom ships covers its point" };
  return { can: true, layer: l.id };
}

/**
 * Ask every step for the house (outside the tree's lock): the candidates in their order — those with the house's number
 * first, then the nearest — and what each step did. A step that fails or finds the service busy is said so, the others go on.
 */
export async function findCandidates(tree: Tree, h: House, a: Asker & { task?: Pick<Task, "lookPoint">; privatePictures: boolean }): Promise<FindReport> {
  const p = findPoint(tree, h, a.task);
  // no point of the house good enough (none, its municipality's, a guess): only its street and number (spec 145 T17)
  const located = mapPointOk(p);
  const nowhere = "the house has no point of its own good enough (none, or a guess): what is near a point is not of it";
  const numbers = houseNumbers(h);
  const town = townName(tree, h);
  const steps: StepReport[] = [];
  const all: Candidate[] = [];
  const run = async (step: FindStep, why: string | undefined, fn: () => Promise<Candidate[]>): Promise<void> => {
    if (why) {
      steps.push({ step, state: "skipped", note: why });
      return;
    }
    try {
      const got = await fn();
      all.push(...got);
      steps.push({ step, state: got.length ? "done" : "none" });
    } catch (e) {
      if (e instanceof Busy) steps.push({ step, state: "busy", note: `the service is busy (${e.message}): asked again later, not now` });
      else steps.push({ step, state: "failed", note: (e instanceof NetError ? e.message : (e as Error).message).slice(0, 200) });
    }
  };
  let cats: string[] = [];
  await run("commons-near", !located ? nowhere : undefined, async () => {
    const got = await commonsNear(a, p!, numbers);
    cats = got.cats;
    return got.files;
  });
  const category = townCategory(cats, town);
  if (located) await run("commons-category", category ? undefined : "no category of the municipality among the files near the house", () => commonsCategory(a, category!, p, numbers));
  else await run("commons-address", !town ? "its municipality has no name" : !numbers.length ? "the house has no number" : undefined, () => commonsAddress(a, town, h, numbers));
  await run("wikidata", !located ? nowhere : undefined, () => wikidataNear(a, p!, numbers, tree.lang));
  await run("old-pictures", !located ? nowhere : !strommedSteps(p).has("old-pictures") ? "no service of old pictures strom asks for its region" : !town ? "its municipality has no name" : undefined, () => oldPictures(a, town, numbers));
  // one candidate a page: the first step's
  const seen = new Set<string>();
  const candidates = all
    .filter((c) => (seen.has(c.page) ? false : (seen.add(c.page), true)))
    .sort((x, y) => Number(!!y.number) - Number(!!x.number) || x.step - y.step || (x.dist ?? 1e9) - (y.dist ?? 1e9))
    .slice(0, CANDIDATES_MAX);
  const map = mapChance(p);
  steps.push({ step: "map", state: map.can ? "done" : "skipped", ...(map.why ? { note: map.why } : { note: `strom house add look-map ${h.id}` }) });
  return { house: h.id, ...(p ? { point: p } : {}), steps, candidates, map, privatePictures: a.privatePictures };
}

// ——— a view from the map (step 4) ———

/** Web Mercator (EPSG:3857) of a point, metres. */
export function mercator(p: { lat: number; lon: number }): { x: number; y: number } {
  const R = 6378137;
  const rad = Math.PI / 180;
  return { x: R * p.lon * rad, y: R * Math.log(Math.tan(Math.PI / 4 + (p.lat * rad) / 2)) };
}

/** What a cut of the layer shows on the ground: the house alone, or with its neighbours (GUIDE_KINDS). */
export const cutOf = (l: Pick<MapLayer, "kind">): typeof CUT | typeof WIDE_CUT => (l.kind && GUIDE_KINDS.includes(l.kind) ? WIDE_CUT : CUT);

/**
 * The GetMap address of a cut of the layer at the point: cutOf on the ground — its box in Web Mercator (wider by
 * 1/cos φ), or in the one system the layer draws in (CUT_CRS, in metres).
 */
export function cutUrl(l: MapLayer, p: { lat: number; lon: number }): string {
  const own = l.crs === CUT_CRS;
  const cut = cutOf(l);
  const { x, y } = own ? sjtsk(p) : mercator(p);
  const k = own ? 1 : 1 / Math.cos((p.lat * Math.PI) / 180);
  const hw = (cut.metresWide / 2) * k;
  const hh = (cut.metresHigh / 2) * k;
  const bbox = [x - hw, y - hh, x + hw, y + hh].map((n) => n.toFixed(2)).join(",");
  return `${l.url}?${query({ SERVICE: "WMS", VERSION: "1.3.0", REQUEST: "GetMap", LAYERS: l.layers, STYLES: "", CRS: own ? CUT_CRS : "EPSG:3857", BBOX: bbox, WIDTH: cut.width, HEIGHT: cut.height, FORMAT: l.format ?? "image/jpeg" })}`;
}

/** The name a cut is kept under, without its extension; of a view only looked at with its point: cut there once, never asked again. */
export const cutName = (l: MapLayer, p: { lat: number; lon: number }, houseId: string): string =>
  `${l.id}-${houseId}${cutOf(l) === WIDE_CUT ? `-${p.lat.toFixed(5)}-${p.lon.toFixed(5)}` : ""}`;

/** Fetch the cut (one polite request; outside the tree's lock): a JPEG or PNG, else refused. */
export async function fetchCut(l: MapLayer, p: { lat: number; lon: number }, a: Asker, houseId: string): Promise<FetchedPicture & { url: string }> {
  let url = cutUrl(l, p);
  const base = a.env.STROM_TEST_HOSTS === "1" ? a.env.STROM_TEST_FIND_BASE : undefined;
  if (base && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/u.test(base)) {
    const u = new URL(url);
    url = `${base}/${u.hostname}${u.pathname}${u.search}`;
  }
  const host = new URL(url).hostname;
  let res;
  try {
    res = await politeRequest(url, { stateDir: path.join(a.shared, "net"), hosts: [host], robots: true, headers: { accept: "image/jpeg, image/png" } });
  } catch (e) {
    throw new UsageError(`the view from the map was not cut: ${(e as Error).message.slice(0, 200)}`, { code: "house.picture", hint: "later again, or describe the house in its look's words" });
  }
  const type = (res.contentType.split(";")[0] ?? "").trim().toLowerCase();
  const fmt = formatOf(res.body.subarray(0, 16));
  if (res.status !== 200 || !/^image\/(jpeg|png)$/u.test(type) || (fmt !== "jpeg" && fmt !== "png"))
    throw new UsageError(`the view from the map was not cut: the service answered ${res.status !== 200 ? `HTTP ${res.status}` : `no picture (${type || "no type"})`}`, { code: "house.picture", hint: "later again, or describe the house in its look's words" });
  const ext = fmt === "png" ? ".png" : ".jpg";
  return { bytes: res.body, sha: crypto.createHash("sha256").update(res.body).digest("hex"), mime: fmt === "png" ? "image/png" : "image/jpeg", ext, host: new URL(cutUrl(l, p)).hostname, name: `${cutName(l, p, houseId)}${ext}`, url: cutUrl(l, p) };
}
