// What of a municipality is kept in archives, and where (spec 145 T21): strom itself asks a national catalogue of
// archival fonds for the fonds that name the municipality — never the agent's web tools (the catalogue's search is a
// POST of JSON behind a page that needs a browser). Each fond with its archive, its number in the catalogue (NAD), its
// years and how accessible it is, and the address of its page; the agent picks those that can hold the houses'
// holders and writes them into the municipality's skeleton as only in a reading room (house add archive-only --town).
// Only where a region of assets/housesources.json names the step (town, id funds, by strom); one polite request
// (core/net.ts: the host's pace, at least 2 s, its robots.txt), its answer kept a month for the same words.
// The catalogue's full text finds an originator or a place too: only its fonds are asked for and only a fond with its
// archive is listed (18. 12. N1). It lists them by their id, not by how well they match: those of the municipality's
// district first, then those that name the municipality (N2). No format character of its texts reaches the output or
// the kept answer (N3).

import fs from "node:fs";
import path from "node:path";
import { politeRequest, testHooks } from "./net.ts";
import { regionsOf } from "./housesources.ts";
import { findUrl, plainText } from "./housefind.ts";
import { foldText } from "./text.ts";
import { readJsonIfExists } from "./json.ts";
import type { Place } from "./model.ts";

/** The catalogue strom asks: the National Archival Portal of the Czech National Archives (archives.json, allowed). */
export const FUNDS_HOST = "portal.nacr.cz";
/** Its search of fonds, and the page of one. */
const FUNDS_PATH = "/aron/api/aron/apu/listsimple?listType=FUND";
const FUND_PAGE = (id: string) => `https://${FUNDS_HOST}/aron/apu/${id}`;
/** What it is asked: its records of the type fond (its full text finds originators and places too) holding the words. */
export const FUNDS_FILTERS = (words: string) => [
  { field: "type", operation: "EQ", value: "FUND" },
  { operation: "FTX", value: words },
];
/** At most so many fonds asked for in one request. */
export const FUNDS_MAX = 30;
/** Its answer for the same words kept so long (days). */
export const FUNDS_DAYS = 30;
/** How a fond found there is credited (its licence, CC BY-NC-SA 4.0). */
export const FUNDS_CREDIT = "Národní archivní portál (portal.nacr.cz), CC BY-NC-SA 4.0";

export interface Fund {
  /** The archive that keeps it. */
  archive: string;
  /** The fond's name. */
  fond: string;
  /** Its number in the national register of fonds (NAD). */
  nad?: string;
  /** Its years, as the catalogue gives them. */
  years?: string;
  /** How accessible it is, as the catalogue says (in its language). */
  access?: string;
  /** Its group (an estate, a municipality's archive, a parish office …), as the catalogue says. */
  group?: string;
  /** Its page in the catalogue. */
  url: string;
}

/** The fonds kept for the same words. */
interface Kept {
  at: string;
  count: number;
  funds: Fund[];
  /** Records of the answer that were no fond with its archive (an originator, a place), left out. */
  left?: number;
}

export interface FundsReport {
  place: string;
  town: string;
  /** The words asked for. */
  asked: string;
  /** Not asked, and why (no catalogue for its region, no name). */
  skipped?: string;
  /** How many fonds the catalogue has for the words (more than listed: narrow them with --name). */
  count?: number;
  /** Records of its answer that were no fond with its archive (an originator, a place), left out. */
  left?: number;
  /** The municipality's district (its name's qualifier), whose fonds come first. */
  district?: string;
  funds: Fund[];
  credit: string;
}

/** Whether a region holding the municipality names the step strom asks itself (town: funds, by strom). */
export function fundsStep(place: Place | undefined): boolean {
  return regionsOf(place).some((r) => (r.town ?? []).some((x) => x.id === "funds" && x.by === "strom"));
}

const partValue = (item: any, type: string): string | undefined => {
  for (const p of Array.isArray(item?.parts) ? item.parts : [])
    for (const x of Array.isArray(p?.items) ? p.items : []) if (x?.type === type && typeof x.value === "string" && x.value.trim()) return x.value;
  return undefined;
};

/** The years of a fond (its UNIT~DATE, JSON of from and to). */
function fundYears(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  try {
    const d = JSON.parse(raw) as { from?: unknown; to?: unknown };
    const from = typeof d.from === "string" ? d.from : undefined;
    const to = typeof d.to === "string" ? d.to : undefined;
    return from && to && from !== to ? `${from}–${to}` : (from ?? to);
  } catch {
    return undefined;
  }
}

/**
 * Where a fond's name "<archive>: <fond> <years>" ends its archive: the first ": " right after a word, before any
 * bracket — an originator's "<name> (1869-1942 : <place>, <district>)" or a place's "<name> (<district>)" has none.
 */
function archiveCut(name: string): number {
  for (let i = 1; i < name.length - 1; i++) {
    const c = name[i]!;
    if (c === "(" || c === "[") return -1;
    if (c === ":" && name[i + 1] === " " && !/\s/u.test(name[i - 1]!)) return i;
  }
  return -1;
}

/**
 * One fond of the catalogue's answer, or nothing where it is no fond (an originator, a place: its type, or no archive
 * in its name — a fond without its archive cannot be written into the skeleton) or lacks its id or name.
 */
export function fundOf(item: any): Fund | undefined {
  if (typeof item?.type === "string" && item.type !== "FUND") return undefined;
  const id = typeof item?.id === "string" && /^[0-9a-f-]{36}$/u.test(item.id) ? item.id : undefined;
  const name = plainText(item?.name, 400);
  if (!id || !name) return undefined;
  const cut = archiveCut(name);
  if (cut < 0) return undefined;
  const archive = name.slice(0, cut).trim();
  const title = plainText(partValue(item, "TITLE"), 300);
  const fond = title ?? name.slice(cut + 2).trim();
  if (!archive || !fond) return undefined;
  const nad = plainText(partValue(item, "CISLO~NAD"), 40);
  const years = fundYears(partValue(item, "UNIT~DATE"));
  const access = plainText(partValue(item, "ACCESSIBILITY"), 100);
  const group = plainText(partValue(item, "FUND~THEMATIC~GROUP~TEXT"), 100);
  return { archive, fond, ...(nad ? { nad } : {}), ...(years ? { years } : {}), ...(access ? { access } : {}), ...(group ? { group } : {}), url: FUND_PAGE(id) };
}

/** A fond kept by an older strom, as it is listed now: its texts without format characters; one without its archive gone. */
function keptFund(f: any): Fund | undefined {
  const text = (v: unknown, max: number) => (typeof v === "string" ? plainText(v, max) : undefined);
  const archive = text(f?.archive, 400);
  const fond = text(f?.fond, 400);
  const url = typeof f?.url === "string" && f.url.startsWith(`https://${FUNDS_HOST}/`) ? f.url : undefined;
  if (!archive || archive === "?" || /[()[\]]/u.test(archive) || !fond || !url) return undefined;
  const nad = text(f.nad, 40);
  const years = text(f.years, 40);
  const access = text(f.access, 100);
  const group = text(f.group, 100);
  return { archive, fond, ...(nad ? { nad } : {}), ...(years ? { years } : {}), ...(access ? { access } : {}), ...(group ? { group } : {}), url };
}

/** The words of a text, folded (any script, any accent). */
const wordsOf = (s: string) => foldText(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/**
 * The municipality's district: the last word of its name's qualifier — "<name> (okres <district>)", "<name>, <district>"
 * — of at least three letters; nothing where its name has none.
 */
export function districtOf(town: string): string | undefined {
  const q = /[([]([^)\]]*)[)\]]/u.exec(town)?.[1] ?? (town.includes(",") ? town.slice(town.indexOf(",") + 1) : "");
  const words = q.split(/[^\p{L}\p{M}\p{N}]+/u).filter((w) => [...w].filter((c) => /\p{L}/u.test(c)).length >= 3);
  return words.length ? words[words.length - 1]!.normalize("NFC") : undefined;
}

/**
 * The fonds in the order the agent reads them: those of the district first (its word in the archive or the fond, any
 * of its forms: "Lhotice", "v Lhoticích"), then those that name the municipality, then the rest — each group as the
 * catalogue gave it.
 */
export function rankFunds(funds: Fund[], town: string, district: string | undefined): Fund[] {
  const own = wordsOf(town);
  const d = district ? foldText(district) : "";
  const stem = d.slice(0, Math.max(4, d.length - 2));
  const inDistrict = (f: Fund) => !!d && wordsOf(`${f.archive} ${f.fond}`).some((w) => w === d || (stem.length >= 4 && w.startsWith(stem)));
  const namesTown = (f: Fund) => {
    const w = wordsOf(f.fond);
    return own.length > 0 && w.some((_x, i) => own.every((o, k) => w[i + k] === o));
  };
  const score = (f: Fund) => (inDistrict(f) ? 2 : 0) + (namesTown(f) ? 1 : 0);
  return funds.map((f, i) => ({ f, i, s: score(f) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.f);
}

/** The words of a full-text search, without the catalogue's own signs. */
const searchWords = (s: string) => s.normalize("NFC").replace(/[\\+\-!():^[\]"{}~*?|&/]/gu, " ").replace(/\s+/gu, " ").trim();

/** Ask the catalogue for the fonds of a municipality (its name, or the words given): one request, kept a month. */
export async function findFunds(place: Place, a: { shared: string; env: NodeJS.ProcessEnv; words?: string }): Promise<FundsReport> {
  const town = place.names[0]?.name ?? "";
  // the municipality's own name: no district in brackets, nothing after a comma
  const own = town.replace(/\s*[([].*$/u, "").split(",")[0]!;
  const asked = searchWords(a.words ?? own);
  const district = districtOf(town);
  const report: FundsReport = { place: place.id, town, asked, ...(district ? { district } : {}), funds: [], credit: FUNDS_CREDIT };
  if (!fundsStep(place)) return { ...report, skipped: "no catalogue of archival fonds strom asks for its region (or the municipality has no point)" };
  if (!asked) return { ...report, skipped: "no words to look for" };
  const file = path.join(a.shared, "net", "funds.json");
  const key = foldText(asked);
  const kept = (readJsonIfExists<Record<string, Kept>>(file) ?? {}) as Record<string, Kept>;
  const now = (testHooks.now ?? Date.now)();
  const had = kept[key];
  const answer = (k: Kept): FundsReport => {
    const funds = (Array.isArray(k.funds) ? k.funds : []).map(keptFund).filter((f): f is Fund => !!f);
    const left = (Number.isInteger(k.left) ? k.left! : 0) + (Array.isArray(k.funds) ? k.funds.length - funds.length : 0);
    return { ...report, count: k.count, ...(left ? { left } : {}), funds: rankFunds(funds, own, district) };
  };
  if (had && now - Date.parse(had.at) < FUNDS_DAYS * 86_400_000) return answer(had);
  const url = findUrl(a.env, FUNDS_HOST, FUNDS_PATH);
  const res = await politeRequest(url, {
    stateDir: path.join(a.shared, "net"),
    hosts: [new URL(url).hostname],
    robots: true,
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ filters: FUNDS_FILTERS(asked), sort: [], offset: 0, size: FUNDS_MAX, aggregations: [] }),
  });
  if (res.status < 200 || res.status >= 300) throw new Error(`the catalogue answered HTTP ${res.status}`);
  let body: any;
  try {
    body = JSON.parse(res.body.toString("utf8"));
  } catch {
    throw new Error("no JSON in the catalogue's answer");
  }
  const items: unknown[] = Array.isArray(body?.items) ? body.items : [];
  const funds = items.map(fundOf).filter((f: Fund | undefined): f is Fund => !!f);
  const count = Number.isInteger(body?.count) ? (body.count as number) : funds.length;
  const left = items.length - funds.length;
  kept[key] = { at: new Date(now).toISOString(), count, funds, ...(left ? { left } : {}) };
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(kept, null, 2) + "\n");
  } catch {
    // only not kept: asked again next time
  }
  return answer(kept[key]!);
}

/** The fonds as the agent reads them: each with what writes it into the skeleton. */
export function fundsText(r: FundsReport): string {
  const out = [`fonds of ${r.place} ${r.town} (asked: "${r.asked}")`];
  if (r.skipped) return [...out, `not asked: ${r.skipped}`].join("\n");
  if (!r.funds.length) out.push("no fond names it");
  if (r.district && r.funds.length) out.push(`those of the district ${r.district} first, then those that name the municipality`);
  for (const f of r.funds)
    out.push(`- ${f.archive}: ${f.fond}${f.years ? ` (${f.years})` : ""}${f.nad ? `, NAD ${f.nad}` : ", no NAD in the catalogue"}${f.access ? ` — ${f.access}` : ""}${f.group ? ` [${f.group}]` : ""} <${f.url}>`);
  if (r.left) out.push(`${r.left} record(s) of the answer left out: no fond with its archive (an originator, a place)`);
  const more = r.count !== undefined ? r.count - r.funds.length - (r.left ?? 0) : 0;
  if (more > 0) out.push(`${more} more: narrow the words (--name "${r.district ? `${r.asked} ${r.district}` : "<the municipality and its district>"}")`);
  out.push(
    `credit: ${r.credit}`,
    "Told apart by its district, lordship or parish (another municipality of the same name). Each that can hold the houses' holders:",
    `  strom house add archive-only --town ${r.place} --archive "<archive>" --fond "<fond>, NAD <n>" --what "<what it holds for the houses; its accessibility>" --url <its page>`,
  );
  return out.join("\n");
}
