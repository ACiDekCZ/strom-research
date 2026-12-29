// The list of sources of a region as the Strom app reads and changes it (spec 210 K2.1–K2.6; GET and POST
// /houses/sources, feature house.sources): every source of it — shipped, found by the research, the person's own; one that
// answers no more and one left out too —, what may be changed of each, and what the app's write asks of `strom house
// sources`. The texts are data from the web, an agent and the person: plain text always; an address only a whole
// http(s) one with no name and password in it. A list permits nothing.

import crypto from "node:crypto";
import { UsageError } from "./errors.ts";
import type { BridgeRegion } from "./houseregions.ts";
import { REGION_SOURCE_KINDS, type RegionSourceKind } from "./model.ts";
import { waySaid, type SourceWay } from "./sourceroute.ts";
import { kindsLacking, regionRows, sameUrl, sameWords, shippedSources, wayOfRow, type RegionList, type RegionSourceRow } from "./regionsources.ts";

/** The most of a source's address, its words, its years, the reason it is left out for (as the record keeps them). */
export const SOURCE_URL_MAX = 2000;
export const SOURCE_TEXT_MAX = 1000;
export const SOURCE_YEARS_MAX = 100;
export const SOURCE_WHY_MAX = 500;

/** What is wrong with an address of a source: no http(s) address, a name or password in it, too long. */
export function addressWrong(url: string): "url.scheme" | "url.login" | "url.long" | undefined {
  if (url.length > SOURCE_URL_MAX) return "url.long";
  if (!/^https?:\/\/[^\s/]/iu.test(url) || /[\s\p{Cc}]/u.test(url) || !URL.canParse(url)) return "url.scheme";
  const u = new URL(url);
  // "https://name@site" says a name with nothing of it in username only when it is empty: the sign alone is enough
  return u.username || u.password || /^https?:\/\/[^/?#]*@/iu.test(url) ? "url.login" : undefined;
}

export interface RegionSourceView extends SourceWay {
  id: string;
  kind?: RegionSourceKind;
  text: string;
  /** en: a source as strom ships it; of any other its language is not known. */
  lang?: string;
  /** Only a whole http(s) address. */
  url?: string;
  /** Without an address: where it is, in words. */
  where?: string;
  years?: string;
  /** Who goes through it now, as its site is; of the person's own source what they chose. */
  who: "research" | "person";
  origin: "supplied" | "found" | "person";
  addedAt?: string;
  openedAt?: string;
  /** On how many days it did not answer since it was opened; it holds. */
  failDays?: number;
  invalid?: { since: string; why: string };
  dropped?: { at: string; by: "person"; why?: string };
  /** The address strom ships, once it was set right. */
  suppliedUrl?: string;
  can: { text: boolean; url: boolean; years: boolean; who: boolean; kind: boolean; drop: boolean; delete: boolean };
}

/** An address out of the words of the shipped list: a whole one, or a site's alone ("schlesien.example/x"); undefined: words. */
export function plainAddress(where: string | undefined): string | undefined {
  const s = where?.trim();
  if (!s) return undefined;
  const url = /^https?:\/\//iu.test(s) ? s : /^[^\s/:@]+\.\p{L}{2,}(?:\/\S*)?$/u.test(s) ? `https://${s}` : undefined;
  return url && !addressWrong(url) ? url : undefined;
}

const day = (at: string | undefined): string | undefined => at?.slice(0, 10);

function rowView(tree: object | undefined, key: string, x: RegionSourceRow, list: RegionList | undefined, shipped: Map<string, { what: string; where?: string }>): RegionSourceView {
  const is = shipped.get(x.id);
  const kept = list?.sources.find((s) => (x.shipped ? s.of === x.id : s.id === x.id));
  const url = plainAddress(x.where);
  const supplied = x.shipped && kept?.url ? plainAddress(is?.where) : undefined;
  const whole = x.own === true;
  const way = wayOfRow(tree, key, list, x);
  const added = x.shipped ? undefined : day(kept?.added ?? kept?.at);
  return {
    id: x.id,
    ...(x.kind ? { kind: x.kind } : {}),
    text: x.what,
    ...(x.shipped && x.what === is?.what ? { lang: "en" } : {}),
    ...(url ? { url } : x.where ? { where: x.where.slice(0, 1000) } : {}),
    ...(x.years ? { years: x.years } : {}),
    who: (whole ? x.by === "hand" : !way.agent) ? "person" : "research",
    ...waySaid(way),
    origin: x.shipped ? "supplied" : whole ? "person" : "found",
    ...(added ? { addedAt: added } : {}),
    ...(x.opened ? { openedAt: day(x.opened)! } : {}),
    ...(x.failed?.length && !x.gone ? { failDays: x.failed.length } : {}),
    ...(x.gone ? { invalid: { since: day(x.gone)!, why: x.why ?? "" } } : {}),
    ...(x.off ? { dropped: { at: day(x.off.at)!, by: "person" as const, ...(x.off.why ? { why: x.off.why } : {}) } } : {}),
    ...(supplied && sameUrl(supplied) !== sameUrl(url) ? { suppliedUrl: supplied } : {}),
    can: { text: whole, url: true, years: true, who: whole, kind: whole, drop: true, delete: whole },
  };
}

export interface RegionSourcesPart {
  /**
   * Another whenever anything of the list changes, or the way to a source of it — nothing else: a task of the region
   * begun changes no list. Before the dash the list alone, after it how its sources are gone through now.
   */
  rev: string;
  searched: RegionSourceKind[];
  missing: { kind: RegionSourceKind; where: string }[];
  sources: RegionSourceView[];
}

/** The list of a region: what is of it alone; how its sources are gone through where the research is given. */
export function regionSourcesPart(key: string, list: RegionList | undefined, tree?: object): RegionSourcesPart {
  const { rows, none } = regionRows(key, list);
  const lacking = new Set(kindsLacking(key, list));
  const shipped = new Map(shippedSources(key).map((x) => [x.item.id, x.item]));
  const said = {
    searched: REGION_SOURCE_KINDS.filter((k) => !lacking.has(k)),
    // a kind there is a source of is found, whatever was said before
    missing: none.filter((n) => !rows.some((r) => r.kind === n.kind && !r.gone && !r.off)).map((n) => ({ kind: n.kind, where: n.what ?? "" })),
    sources: rows.map((x) => rowView(tree, key, x, list, shipped)),
  };
  const print = (v: unknown): string => crypto.createHash("sha256").update(JSON.stringify(v)).digest("hex").slice(0, 16);
  const ways = said.sources.map(({ route, sign, why, covers, archive, who }) => [route, sign, why, archive, who, ...(covers ?? [])]);
  const alone = said.sources.map(({ route: _r, sign: _s, why: _w, covers: _c, archive: _a, who: _p, ...x }, i) => ({ ...x, by: rows[i]!.by }));
  return { rev: `${print({ ...said, sources: alone })}-${print(ways).slice(0, 8)}`, ...said };
}

/** How many sources of a list hold: not left out, not gone. */
export const validSources = (sources: Pick<RegionSourceView, "invalid" | "dropped">[]): number => sources.filter((s) => !s.invalid && !s.dropped).length;

/** A region's list whole, as GET /houses/sources gives it. */
export function regionSourcesView(region: BridgeRegion, list: RegionList | undefined, tree?: object): RegionSourcesPart & { region: Record<string, unknown>; building?: true } {
  const { key, name, houses, towns, state, base, at, refreshing } = region;
  const { rev, ...part } = regionSourcesPart(key, list, tree);
  return { rev, region: { key, name, houses, towns, state, base, ...(at ? { at } : {}) }, ...(state === "queued" || state === "running" || refreshing ? { building: true as const } : {}), ...part };
}

/** The source of a list a source is the same as: at its address, or of its kind in its words — one that holds before one that does not. */
export function sameAs(sources: RegionSourceView[], s: { kind?: string; text?: string; url?: string }, except?: string): RegionSourceView | undefined {
  const same = sources.filter((x) => x.id !== except && ((!!s.url && !!x.url && sameUrl(x.url) === sameUrl(s.url)) || (!!s.text && !!s.kind && x.kind === s.kind && sameWords(x.text, s.text))));
  return same.find((x) => !x.dropped && !x.invalid) ?? same.find((x) => !x.dropped) ?? same[0];
}

// ── the app's write ──

const OPS = ["add", "edit", "fix", "supplied-url", "drop", "restore", "delete"] as const;
export type SourceOp = (typeof OPS)[number];
type Refusal = { code: number; error: string; is: string; reasonCode?: string; more?: Record<string, unknown> };
/** The command of an op, nothing to write (a source taken back in that is not left out), or why not. */
export type SourceAsk = { args: string[]; id?: string } | { same: string } | { refused: Refusal };

const FIELDS: Record<SourceOp, readonly string[]> = {
  add: ["kind", "text", "url", "years", "who"],
  edit: ["kind", "text", "url", "years", "who"],
  fix: ["url", "years"],
  "supplied-url": [],
  drop: ["why"],
  restore: [],
  delete: [],
};
const SHAPE = `the body: {"region": "<key>", "op": "${OPS.join("|")}", "id"?, "rev"?, "kind"?, "text"?, "url"?, "years"?, "who"?: "research"|"person", "why"?}`;

export const sourceChanged = (rev: string): Refusal => ({ code: 409, error: "the list of the region has changed: read it again", is: "source.changed", more: { rev } });
export const sourceGone = (id: string): Refusal => ({ code: 404, error: `no source ${id.slice(0, 60)} on the list of the region`, is: "source.gone" });
export const sourceTwice = (x: Pick<RegionSourceView, "id" | "dropped" | "invalid">): Refusal => ({
  code: 409,
  error: `the list has this source already: ${x.id}`,
  is: "source.duplicate",
  more: { id: x.id, dropped: !!x.dropped, ...(x.invalid ? { invalid: true } : {}) },
});

/** What the app's write asks of a region's list as it is now: every value checked here, once more by the command under the lock. */
export function sourceAsk(key: string, part: RegionSourcesPart, body: Record<string, unknown>): SourceAsk {
  const no = (reasonCode: string | undefined, error: string): { refused: Refusal } => ({ refused: { code: 400, error, is: "house.body", ...(reasonCode ? { reasonCode } : {}) } });
  const op = OPS.find((o) => o === body.op);
  if (!op) return no(undefined, SHAPE);
  for (const [k, v] of Object.entries(body)) if (!["region", "op", "id", "rev", "kind", "text", "url", "years", "who", "why"].includes(k) || (k !== "region" && v !== undefined && typeof v !== "string")) return no(undefined, SHAPE);
  // one line, as a brief gives it; no control character reaches a command line
  const said = (k: string): string | undefined => (typeof body[k] === "string" ? (body[k] as string).normalize("NFC").replace(/[\s\p{Cc}]+/gu, " ").trim() : undefined);
  const [kind, text, url, years, who, why] = ["kind", "text", "url", "years", "who", "why"].map(said);
  const id = said("id");
  let row: RegionSourceView | undefined;
  if (op !== "add") {
    if (!id || typeof body.rev !== "string") return no(undefined, SHAPE);
    if (!sameList(body.rev, part.rev)) return { refused: sourceChanged(part.rev) };
    row = part.sources.find((s) => s.id === id);
    if (!row) return { refused: sourceGone(id) };
  }
  const given = ["kind", "text", "url", "years", "who", "why"].filter((k) => body[k] !== undefined);
  // what may not be changed of this source, before what is wrong with it
  if (row && op === "edit" && ((given.includes("kind") && !row.can.kind) || (given.includes("text") && !row.can.text) || (given.includes("who") && !row.can.who))) return no("source.readonly", `${row.id}: only its address and its years are set right`);
  if (given.some((k) => !FIELDS[op].includes(k))) return no(undefined, SHAPE);
  if (op === "add" && !kind) return no("kind.missing", "what kind of source it is: kind");
  if (kind !== undefined && !REGION_SOURCE_KINDS.some((k) => k === kind)) return no("kind.missing", `kind: ${REGION_SOURCE_KINDS.join(", ")}`);
  if ((op === "add" || text !== undefined) && !text) return no("text.empty", "what the source holds: text");
  if (text && text.length > SOURCE_TEXT_MAX) return no("text.long", `text: at most ${SOURCE_TEXT_MAX} characters`);
  const wrong = url ? addressWrong(url) : undefined;
  if (wrong) return no(wrong, { "url.scheme": "url: a whole http(s) address", "url.login": "url: no name or password in it", "url.long": `url: at most ${SOURCE_URL_MAX} characters` }[wrong]);
  if (years && years.length > SOURCE_YEARS_MAX) return no("years.long", `years: at most ${SOURCE_YEARS_MAX} characters`);
  if (why && why.length > SOURCE_WHY_MAX) return no("why.long", `why: at most ${SOURCE_WHY_MAX} characters`);
  if (who !== undefined && who !== "research" && who !== "person") return no(undefined, SHAPE);
  const by = who === undefined ? [] : [`--by=${who === "research" ? "agent" : "hand"}`];
  if (who === "research" && !(url ?? row?.url)) return no("url.missing", "a source the research goes through has an address: url");
  const region = `--region=${key}`;
  const list = (cmd: string, ...more: string[]) => ({ args: ["house", "sources", cmd, region, ...(row ? [`--rev=${part.rev}`] : []), ...more, ...(row ? ["--", row.id] : [])], ...(row ? { id: row.id } : {}) });
  const values = [...(kind ? [`--kind=${kind}`] : []), ...(text ? [`--what=${text}`] : []), ...(url ? [`--url=${url}`] : []), ...(years ? [`--years=${years}`] : []), ...by];
  switch (op) {
    case "add": {
      const same = sameAs(part.sources, { ...(kind ? { kind } : {}), ...(text ? { text } : {}), ...(url ? { url } : {}) });
      return same ? { refused: sourceTwice(same) } : list("add", ...values);
    }
    case "edit":
    case "fix": {
      if (!given.length) return no(undefined, SHAPE);
      const same = changedTwice(part.sources, row!, { ...(kind ? { kind } : {}), ...(text ? { text } : {}), ...(url ? { url } : {}) });
      if (same) return { refused: sourceTwice(same) };
      return list("edit", ...values, ...(url === "" ? ["--no-url"] : []), ...(years === "" ? ["--no-years"] : []));
    }
    case "supplied-url":
      return row!.origin === "supplied" ? list("edit", "--no-url") : no("source.readonly", `${row!.id}: no source strom ships`);
    case "drop":
      return list("mark", `--off=${why ?? ""}`);
    case "restore":
      return row!.dropped ? list("mark", "--on") : { same: row!.id };
    case "delete":
      return row!.can.delete ? list("remove") : no("source.readonly", `${row!.id} was not added by the person: it is left out, not deleted`);
  }
}

/** The source another becomes by a change of it: only what changes is compared (two at one address may stand there already). */
function changedTwice(sources: RegionSourceView[], row: RegionSourceView, change: { kind?: string; text?: string; url?: string }): RegionSourceView | undefined {
  const kind = change.kind ?? row.kind;
  return (
    (change.url && sameUrl(change.url) !== sameUrl(row.url) ? sameAs(sources, { url: change.url }, row.id) : undefined) ??
    ((change.kind && change.kind !== row.kind) || (change.text && !sameWords(change.text, row.text)) ? sameAs(sources, { ...(kind ? { kind } : {}), text: change.text ?? row.text }, row.id) : undefined)
  );
}

/** Two revs of the same list, whatever changed meanwhile in how its sources are gone through (a signature, a setting). */
const sameList = (a: string, b: string): boolean => a.split("-")[0] === b.split("-")[0];

/** The list a write was made over is not the one there is (`--rev` of the app's write): nothing is written. */
export function assertRev(key: string, list: RegionList | undefined, rev: unknown): void {
  if (rev === undefined) return;
  const now = regionSourcesPart(key, list).rev;
  if (!sameList(String(rev), now)) throw new UsageError(`the list of ${key} has changed since`, { code: "house.sources.changed", hint: `strom house sources --region ${key}`, details: { rev: now } });
}

/** The app adds no second one of a source on the list, whatever stands there (a terminal and an agent join them). */
export function assertNew(key: string, list: RegionList | undefined, s: { kind?: string; text?: string; url?: string }): void {
  const same = sameAs(regionSourcesPart(key, list).sources, s);
  if (same) throw new UsageError(`the list has this source already: ${same.id}`, { code: "house.sources.same", hint: `strom house sources --region ${key}`, details: { id: same.id, dropped: !!same.dropped, ...(same.invalid ? { invalid: true } : {}) } });
}
