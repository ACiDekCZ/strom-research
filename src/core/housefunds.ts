// What of a municipality is kept in archives, and where (spec 145 T21): strom itself asks a national catalogue of
// archival fonds for the fonds that name the municipality — never the agent's web tools (the catalogue's search is a
// POST of JSON behind a page that needs a browser). Each fond with its archive, its number in the catalogue (NAD), its
// years and how accessible it is, and the address of its page; the agent picks those that can hold the houses'
// holders and writes them into the municipality's skeleton as only in a reading room (house add archive-only --town).
// Only where a region of assets/housesources.json names the step (town, id funds, by strom); one polite request
// (core/net.ts: the host's pace, at least 2 s, its robots.txt), its answer kept a month for the same words.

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

export interface FundsReport {
  place: string;
  town: string;
  /** The words asked for. */
  asked: string;
  /** Not asked, and why (no catalogue for its region, no name). */
  skipped?: string;
  /** How many fonds the catalogue has for the words (more than listed: narrow them with --name). */
  count?: number;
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

/** One fond of the catalogue's answer, or nothing where it lacks its id or name. */
export function fundOf(item: any): Fund | undefined {
  const id = typeof item?.id === "string" && /^[0-9a-f-]{36}$/u.test(item.id) ? item.id : undefined;
  const name = plainText(item?.name, 400);
  if (!id || !name) return undefined;
  const title = plainText(partValue(item, "TITLE"), 300);
  // its name: "<archive>: <fond> <years>"
  const cut = name.indexOf(": ");
  const archive = cut > 0 ? name.slice(0, cut) : "";
  const fond = title ?? (cut > 0 ? name.slice(cut + 2) : name);
  const nad = plainText(partValue(item, "CISLO~NAD"), 40);
  const years = fundYears(partValue(item, "UNIT~DATE"));
  const access = plainText(partValue(item, "ACCESSIBILITY"), 100);
  const group = plainText(partValue(item, "FUND~THEMATIC~GROUP~TEXT"), 100);
  return { archive: archive || "?", fond, ...(nad ? { nad } : {}), ...(years ? { years } : {}), ...(access ? { access } : {}), ...(group ? { group } : {}), url: FUND_PAGE(id) };
}

/** The words of a full-text search, without the catalogue's own signs. */
const searchWords = (s: string) => s.normalize("NFC").replace(/[\\+\-!():^[\]"{}~*?|&/]/gu, " ").replace(/\s+/gu, " ").trim();

/** Ask the catalogue for the fonds of a municipality (its name, or the words given): one request, kept a month. */
export async function findFunds(place: Place, a: { shared: string; env: NodeJS.ProcessEnv; words?: string }): Promise<FundsReport> {
  const town = place.names[0]?.name ?? "";
  // the municipality's own name: no district in brackets, nothing after a comma
  const asked = searchWords(a.words ?? town.replace(/\s*[([].*$/u, "").split(",")[0]!);
  const report: FundsReport = { place: place.id, town, asked, funds: [], credit: FUNDS_CREDIT };
  if (!fundsStep(place)) return { ...report, skipped: "no catalogue of archival fonds strom asks for its region (or the municipality has no point)" };
  if (!asked) return { ...report, skipped: "no words to look for" };
  const file = path.join(a.shared, "net", "funds.json");
  const key = foldText(asked);
  const kept = (readJsonIfExists<Record<string, { at: string; count: number; funds: Fund[] }>>(file) ?? {}) as Record<string, { at: string; count: number; funds: Fund[] }>;
  const now = (testHooks.now ?? Date.now)();
  const had = kept[key];
  if (had && now - Date.parse(had.at) < FUNDS_DAYS * 86_400_000) return { ...report, count: had.count, funds: had.funds };
  const url = findUrl(a.env, FUNDS_HOST, FUNDS_PATH);
  const res = await politeRequest(url, {
    stateDir: path.join(a.shared, "net"),
    hosts: [new URL(url).hostname],
    robots: true,
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json" },
    body: JSON.stringify({ filters: [{ operation: "FTX", value: asked }], sort: [], offset: 0, size: FUNDS_MAX, aggregations: [] }),
  });
  if (res.status < 200 || res.status >= 300) throw new Error(`the catalogue answered HTTP ${res.status}`);
  let body: any;
  try {
    body = JSON.parse(res.body.toString("utf8"));
  } catch {
    throw new Error("no JSON in the catalogue's answer");
  }
  const funds = (Array.isArray(body?.items) ? body.items : []).map(fundOf).filter((f: Fund | undefined): f is Fund => !!f);
  const count = Number.isInteger(body?.count) ? (body.count as number) : funds.length;
  kept[key] = { at: new Date(now).toISOString(), count, funds };
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(kept, null, 2) + "\n");
  } catch {
    // only not kept: asked again next time
  }
  return { ...report, count, funds };
}

/** The fonds as the agent reads them: each with what writes it into the skeleton. */
export function fundsText(r: FundsReport): string {
  const out = [`fonds of ${r.place} ${r.town} (asked: "${r.asked}")`];
  if (r.skipped) return [...out, `not asked: ${r.skipped}`].join("\n");
  if (!r.funds.length) out.push("no fond names it");
  for (const f of r.funds)
    out.push(`- ${f.archive}: ${f.fond}${f.years ? ` (${f.years})` : ""}${f.nad ? `, NAD ${f.nad}` : ""}${f.access ? ` — ${f.access}` : ""}${f.group ? ` [${f.group}]` : ""} <${f.url}>`);
  if (r.count !== undefined && r.count > r.funds.length) out.push(`${r.count - r.funds.length} more: narrow the words (--name "<the municipality and its district>")`);
  out.push(
    `credit: ${r.credit}`,
    "Told apart by its district, lordship or parish (another municipality of the same name). Each that can hold the houses' holders:",
    `  strom house add archive-only --town ${r.place} --archive "<archive>" --fond "<fond>, NAD <n>" --what "<what it holds for the houses; its accessibility>" --url <its page>`,
  );
  return out.join("\n");
}
