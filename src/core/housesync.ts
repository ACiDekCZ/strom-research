// What the person said of a house in the Strom app, taken in and given back (spec 030 part 2, §4.1 answer 8; spec 170).
//
// The app keeps a house of its tree as a record of its own (its data version 27):
//
//   0 @H1@ _HOUSE
//   1 PLAC <the municipality, as its facts write it>
//   1 _NUM <the number as written>        (several: the numbers in time, each with 2 DATE FROM … TO …)
//   1 NAME <its name after the family>
//   1 _SAME @H2@                          (the person joined the two: one house)
//   1 _NOTSAME <a house's key>            (the person said that one is not this house: never joined)   — spec 170
//   1 _LOC / 2 LATI N49.5 / 2 LONG E15.2 / 2 _HOW manual|confirmed   (the person's point)              — spec 170
//   1 _HIDE_LOC Y                         (the point left out of the outputs)                          — spec 170
//   1 _REVEAL <an item of the house's history shown in the outputs all the same>                       — spec 170
//   1 _STROM_KEY <the house's key>        (as the research gave it: core/houses.ts keyOfHouse)
//
// its JSON the same as StromData.houses: { <key>: { name, merged: [key], split: [key], location: {lat, lng, how},
// hideLocation, revealInOutputs: [id] } }.
//
// All of it is the person's word: the name is theirs (nameBy user, over the research's and an import's), a number the
// research lacks is added as theirs (origin user; the research's numbers stay as they are), the houses joined are kept
// on the record (same: [A…]), those told apart too (notSameAs: [A…], the join between them undone), the point is
// theirs (origin user, confirmed). Nothing is ever taken away: a house the file no longer has, a name it no longer
// gives, a number, a point or a mark it leaves out — the research keeps them. A house of a municipality the research
// has no place record of yet gets one made of the form its facts write (as strom place identify does: nothing located);
// one nobody of the tree lived in is only said. Read by strom sync, by the first takeover of the app's tree (intake)
// and the bridge's POST /sync.
//
// Given back (gedcom/export.ts, an app from APP_READS_HOUSES): only the person's word — a house the person named, one
// with numbers or houses joined, and each house joined to it; never what the research found itself (its name, its
// numbers from the registers, its point: the bridge's GET /houses gives those). The lines of spec 170 only to an app
// that reads them (APP_READS_HOUSE_MORE).

import { children, parseGedcomText, val, type GedNode } from "../gedcom/parse.ts";
import { GedWriter } from "../gedcom/lines.ts";
import type { House, HouseLocation, HouseNumber, Place } from "./model.ts";
import { addHouse, closeLocateHand, houseIndex, houseRows, keyOfHouse, recordOf, type HouseIndex, type HouseRow } from "./houses.ts";
import { appHouseKey, houseRowKey, withoutPrepositions } from "./streets.ts";
import { importDate } from "./import.ts";
import { foldText } from "./text.ts";
import { now, type Tree } from "./tree.ts";
import { create, update } from "./records.ts";
import { UsageError } from "./errors.ts";
import { idOrder } from "./idorder.ts";

/** A number of a house as the file gives it: written as is, from and to when. */
export interface SHouseNumber {
  number: string;
  from?: string;
  to?: string;
}

/** How the person gave a house's point in the app: put it there, or confirmed one given them. */
export type SHouseHow = "manual" | "confirmed";

/** A house as the Strom app's file has it (`0 @Hn@ _HOUSE`, or an entry of its JSON's houses). */
export interface SHouse {
  /** Its xref in the file, without the @ ("H1"); in the app's JSON its key. */
  xref: string;
  /** The municipality (PLAC), NFC; "" in the app's JSON (its key says it). */
  town: string;
  numbers: SHouseNumber[];
  name?: string;
  /** The houses of the file it is joined with (their xrefs). */
  same: string[];
  /** The key the research gave it (_STROM_KEY). */
  key?: string;
  /** The houses the person said are not this one: their keys (_NOTSAME, the JSON's split). */
  notSame: string[];
  /** The person's point (_LOC, the JSON's location). */
  loc?: { lat: number; lon: number; how: SHouseHow };
  /** The point left out of the outputs (_HIDE_LOC Y, the JSON's hideLocation). */
  hideLoc?: true;
  /** The items of the house's history shown in the outputs all the same (_REVEAL, the JSON's revealInOutputs). */
  reveal: string[];
}

const clean = (s: string | undefined): string => (s ?? "").normalize("NFC").replace(/\s+/gu, " ").trim();

/** FROM … TO …, FROM …, TO …, or one date: the number's from and to. */
function numberDates(raw: string | undefined): Pick<SHouseNumber, "from" | "to"> {
  const d = clean(raw).toUpperCase();
  if (!d) return {};
  const m = /^(?:FROM\s+(.+?))?\s*(?:TO\s+(.+))?$/u.exec(d);
  const from = m?.[1] ? importDate(m[1]) : undefined;
  const to = m?.[2] ? importDate(m[2]) : undefined;
  if (from || to) return { ...(from ? { from } : {}), ...(to ? { to } : {}) };
  const one = importDate(d);
  return one ? { from: one } : {};
}

/** A coordinate as GEDCOM writes it (N49.5, S12.25, E15.2, W3.5; a bare number too): degrees, south and west below 0. */
function degrees(raw: string | undefined, max: number): number | undefined {
  const m = /^([NSEW])?\s*([+-]?\d{1,3}(?:\.\d+)?)$/iu.exec(clean(raw));
  if (!m) return undefined;
  const n = Number(m[2]) * (/^[SW]$/iu.test(m[1] ?? "") ? -1 : 1);
  return Number.isFinite(n) && Math.abs(n) <= max ? n : undefined;
}

const isKey = (k: string): boolean => {
  const i = k.indexOf("|");
  return i > 0 && i < k.length - 1;
};

const bare = (xref: string, key?: string): SHouse => ({ xref, town: "", numbers: [], same: [], ...(key ? { key } : {}), notSame: [], reveal: [] });

/** The houses of a GEDCOM file (`0 @Hn@ _HOUSE`), by their xref: undefined when it has none. */
export function gedHouses(records: GedNode[]): Map<string, SHouse> | undefined {
  const out = new Map<string, SHouse>();
  for (const r of records) {
    if (r.tag !== "_HOUSE" || !r.xref) continue;
    const xref = r.xref.replace(/@/gu, "");
    const numbers = children(r, "_NUM")
      .map((n) => ({ number: clean(n.value), ...numberDates(val(n, "DATE")) }))
      .filter((n) => n.number);
    const name = clean(val(r, "NAME"));
    const key = clean(val(r, "_STROM_KEY"));
    const locNode = children(r, "_LOC")[0];
    const lat = degrees(val(locNode, "LATI"), 90);
    const lon = degrees(val(locNode, "LONG"), 180);
    const how = clean(val(locNode, "_HOW")).toLowerCase();
    out.set(xref, {
      xref,
      town: clean(val(r, "PLAC")),
      numbers,
      ...(name ? { name } : {}),
      same: children(r, "_SAME")
        .map((n) => n.value.replace(/@/gu, "").trim())
        .filter(Boolean),
      ...(key ? { key } : {}),
      notSame: [...new Set(children(r, "_NOTSAME").map((n) => clean(n.value)).filter(isKey))],
      ...(lat !== undefined && lon !== undefined ? { loc: { lat, lon, how: how === "confirmed" ? ("confirmed" as const) : ("manual" as const) } } : {}),
      ...(/^y(es)?$/iu.test(clean(val(r, "_HIDE_LOC"))) ? { hideLoc: true as const } : {}),
      reveal: [...new Set(children(r, "_REVEAL").map((n) => clean(n.value)).filter(Boolean))],
    });
  }
  return out.size ? out : undefined;
}

/**
 * The houses of the app's JSON (StromData.houses: key → name, merged, split, location, hideLocation, revealInOutputs),
 * by their key: a house joined to one gets an entry of its own (as _SAME points at a record). Undefined when none.
 */
export function jsonHouses(houses: unknown): Map<string, SHouse> | undefined {
  if (!houses || typeof houses !== "object" || Array.isArray(houses)) return undefined;
  const out = new Map<string, SHouse>();
  const entry = (key: string) => out.get(key) ?? (out.set(key, bare(key, key)), out.get(key)!);
  const keys = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string").map(clean).filter(isKey))] : []);
  for (const [raw, u] of Object.entries(houses as Record<string, unknown>)) {
    const key = clean(raw);
    if (!isKey(key) || !u || typeof u !== "object") continue;
    const d = u as { name?: unknown; merged?: unknown; split?: unknown; location?: { lat?: unknown; lng?: unknown; lon?: unknown; how?: unknown }; hideLocation?: unknown; revealInOutputs?: unknown };
    const h = entry(key);
    const name = typeof d.name === "string" ? clean(d.name) : "";
    if (name) h.name = name;
    for (const m of keys(d.merged)) {
      if (m === key) continue;
      entry(m);
      if (!h.same.includes(m)) h.same.push(m);
    }
    h.notSame = keys(d.split).filter((k) => k !== key);
    const l = d.location;
    const lat = typeof l?.lat === "number" && Math.abs(l.lat) <= 90 ? l.lat : undefined;
    const lonRaw = l?.lng ?? l?.lon;
    const lon = typeof lonRaw === "number" && Math.abs(lonRaw) <= 180 ? lonRaw : undefined;
    if (lat !== undefined && lon !== undefined) h.loc = { lat, lon, how: l?.how === "confirmed" ? "confirmed" : "manual" };
    if (d.hideLocation === true) h.hideLoc = true;
    if (Array.isArray(d.revealInOutputs)) h.reveal = [...new Set(d.revealInOutputs.filter((x): x is string => typeof x === "string").map(clean).filter(Boolean))];
  }
  return out.size ? out : undefined;
}

/**
 * A change of a house the file brings: its name, a number, two houses joined or told apart, the person's point, the
 * point left out, items shown — or a municipality the research has no place of, a house it does not know.
 */
export interface HouseChange {
  what: "name" | "number" | "same" | "notSame" | "location" | "hideLocation" | "reveal" | "town" | "unknown";
  /** The house's key (`<municipality>|<number>`, as the app computes it). */
  key: string;
  /** The municipality as the file (or the facts) write it. */
  town: string;
  /** The number the house is known by. */
  house: string;
  /** The municipality's place record (L…) and the house's record (A…), where the research has them. */
  place?: string;
  id?: string;
  /** name: the file's name, and the research's before ("" none). */
  name?: string;
  was?: string;
  /** number: the number the research lacks. */
  number?: SHouseNumber;
  /** same: the house it is joined with; notSame: the house it is not. */
  same?: { key: string; house: string; id?: string };
  /** location: the person's point. */
  location?: { lat: number; lon: number; how: SHouseHow };
  /** reveal: the items shown the research did not have. */
  reveal?: string[];
}

/** A house of the file as the research knows it: its municipality (where it has a record), its key, its row. */
interface Resolved {
  place?: Place;
  key: string;
  house: string;
  row?: HouseRow;
}

/** The number a house is known by: the one it has now (no end), else the last given. */
function currentNumber(h: SHouse): string | undefined {
  return [...h.numbers].reverse().find((n) => !n.to)?.number ?? h.numbers.at(-1)?.number;
}

function resolve(tree: Tree, h: SHouse, index: HouseIndex, rows: HouseRow[]): Resolved | undefined {
  const place = h.town ? index.townRecordOf(h.town) : undefined;
  const ofPlace = (r: HouseRow) => !place || !r.place.id || r.place.id === place.id;
  const placeOf = (r: HouseRow) => (r.place.id ? (tree.get<Place>(r.place.id) ?? place) : place);
  // a row of the key, else the one row that has it among its other keys (an older strom's key, another form of the place)
  const ofKey = (key: string, mine: (r: HouseRow) => boolean = () => true): HouseRow | undefined => {
    const row = rows.find((r) => r.key === key && mine(r));
    if (row) return row;
    const also = rows.filter((r) => !!r.keys?.includes(key) && mine(r));
    return also.length === 1 ? also[0] : undefined;
  };
  const found = (row: HouseRow): Resolved => ({ ...(placeOf(row) ? { place: placeOf(row)! } : {}), key: row.key, house: row.house, row });
  // the key the research gave it, else the number it has now, else its earlier ones (latest first), else the one it has now
  const byKey = h.key ? ofKey(h.key, ofPlace) : undefined;
  if (byKey) return found(byKey);
  const number = currentNumber(h);
  // the municipality as the file writes it (the app's key of it), and as the research writes its place record
  const towns = (n: string) => [...new Set([h.town, place ? index.townOf(place, n) : undefined].filter((t): t is string => !!t?.trim()))];
  if (!h.town && !place) return undefined;
  for (const n of [...new Set([number, ...[...h.numbers].reverse().map((x) => x.number)])]) {
    if (!n) continue;
    for (const town of towns(n)) {
      const row = ofKey(houseRowKey(town, n));
      if (row) return found(row);
    }
  }
  return place && number ? { place, key: houseRowKey(index.townOf(place, number), number), house: number } : undefined;
}

/** A number of the file the research has already: the same number (as the app keys it) in the record's numbers or as its own. */
function hasNumber(rec: House | undefined, house: string, n: SHouseNumber): boolean {
  const k = appHouseKey(n.number);
  if (rec?.numbers.some((x) => !x.notSame && appHouseKey(x.number) === k)) return true;
  // the house's own number without a time: nothing to add
  return !n.from && !n.to && appHouseKey(house) === k && !rec?.numbers.length;
}

/** How the research gives a point back to the app: the person's put there, or confirmed. */
export function pointHow(l: HouseLocation): SHouseHow {
  return l.origin === "user" && !l.confirmedPoint ? "manual" : "confirmed";
}

/** The person's word on a house's point: theirs, or the research's they confirmed. */
export const personsPoint = (l: HouseLocation | undefined): l is HouseLocation => !!l && (l.origin === "user" || !!l.confirmed);

const samePoint = (a: { lat: number; lon: number }, b: { lat: number; lon: number }): boolean => Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lon - b.lon) < 1e-7;

/**
 * The houses the research gave the app (what the file for it says of them, all of spec 170's lines): the state a copy of
 * the app stands on (its _STROM_HEAD), so a window that changed nothing of a house never sets back what another changed.
 */
export function givenHouses(tree: Tree): Map<string, SHouse> | undefined {
  // no record of a house (most researches): nothing given, no rows of the tree's facts read
  if (!tree.list<House>("house").some((h) => !h.retracted && !h.town)) return undefined;
  const w = new GedWriter();
  if (!writeHouses(w, tree, { more: true })) return undefined;
  return gedHouses(parseGedcomText([...w.lines, "0 TRLR", ""].join("\n")).records);
}

/** A house of the copy the app was given, by the key the research knows it by now: what of it the person has not changed since. */
interface Given {
  name?: string;
  numbers: Set<string>;
  same: Set<string>;
  notSame: Set<string>;
  loc?: SHouse["loc"];
  hideLoc: boolean;
  reveal: Set<string>;
}

/**
 * What the file's houses change in the research: never anything taken away. `given`: the houses of the states the copy
 * of the app stands on (what the research gave it at its _STROM_HEAD, the send it is a copy of) — what the file says of
 * a house as one of them had it is no edit of the person's (three states, as a person's facts): the research's since
 * stands, never set back by a window that changed nothing of the house.
 */
export function planHouses(tree: Tree, houses: Map<string, SHouse> | undefined, given: (Map<string, SHouse> | undefined)[] = []): HouseChange[] {
  if (!houses?.size) return [];
  const index = houseIndex(tree);
  const rows = houseRows(tree, { index });
  const out: HouseChange[] = [];
  // a key as the rows have it now: an older strom's key of a house (its keys) its key now
  const canon = (k: string): string => {
    if (rows.some((r) => r.key === k)) return k;
    const also = rows.filter((r) => !!r.keys?.includes(k));
    return also.length === 1 ? also[0]!.key : k;
  };
  const before = new Map<string, Given[]>();
  for (const one of given) {
    if (!one?.size) continue;
    const state = new Map<string, Given>();
    const keyOf = new Map<string, string>();
    for (const g of one.values()) {
      const r = resolve(tree, g, index, rows);
      if (r) keyOf.set(g.xref, r.key);
    }
    for (const g of one.values()) {
      const k = keyOf.get(g.xref);
      if (!k) continue;
      state.set(k, {
        ...(g.name ? { name: g.name } : {}),
        numbers: new Set(g.numbers.map((n) => `${appHouseKey(n.number)}|${n.from ?? ""}|${n.to ?? ""}`)),
        same: new Set(g.same.map((x) => keyOf.get(x)).filter((x): x is string => !!x)),
        notSame: new Set(g.notSame.map(canon)),
        ...(g.loc ? { loc: g.loc } : {}),
        hideLoc: !!g.hideLoc,
        reveal: new Set(g.reveal),
      });
    }
    // a join is of both houses
    for (const [k, b] of state) for (const o of b.same) state.get(o)?.same.add(k);
    for (const [k, b] of state) before.set(k, [...(before.get(k) ?? []), b]);
  }
  const known = new Map<string, Resolved | undefined>();
  const of = (xref: string): Resolved | undefined => {
    if (!known.has(xref)) {
      const h = houses.get(xref);
      known.set(xref, h ? resolve(tree, h, index, rows) : undefined);
    }
    return known.get(xref);
  };
  const live = (r: Resolved | undefined) => (r?.row?.record ? (tree.get<House>(r.row.record.id) ?? r.row.record) : undefined);
  const joined = new Set<string>();
  const apart = new Set<string>();
  for (const h of houses.values()) {
    const r = of(h.xref);
    const said = currentNumber(h) ?? "";
    const speaks = !!(h.name || h.numbers.length || h.same.length || h.notSame.length || h.loc || h.hideLoc || h.reveal.length);
    if (!r) {
      // a municipality the research has no place of and no fact of the tree in that house: said, nothing guessed
      if (speaks && (h.town || h.key)) out.push({ what: h.town ? "town" : "unknown", key: h.key ?? "", town: h.town, house: said });
      continue;
    }
    const rec = live(r);
    const base = { key: r.key, town: h.town || r.row?.tree?.town || r.row?.place.name || "", house: r.house, ...(r.place ? { place: r.place.id } : {}), ...(rec ? { id: rec.id } : {}) };
    // the house as the app was given it: what the file says of it as it was then is not the person's edit
    const was = before.get(r.key) ?? [];
    if (h.name && h.name !== clean(rec?.name) && !was.some((b) => b.name === h.name)) out.push({ ...base, what: "name", name: h.name, was: rec?.name ?? "" });
    const added = new Set<string>();
    for (const n of h.numbers) {
      const k = appHouseKey(n.number);
      if (was.some((b) => b.numbers.has(`${k}|${n.from ?? ""}|${n.to ?? ""}`))) continue;
      if (added.has(k) || hasNumber(rec, r.house, n)) continue;
      added.add(k);
      out.push({ ...base, what: "number", number: n });
    }
    for (const x of h.same) {
      const o = of(x);
      if (!o || o.key === r.key || was.some((b) => b.same.has(o.key))) continue;
      const pair = [r.key, o.key].sort().join("\n");
      if (joined.has(pair)) continue;
      joined.add(pair);
      const other = live(o);
      if (rec && other && (rec.same?.includes(other.id) || other.same?.includes(rec.id))) continue;
      // told apart in the research since (an older file): the person's later word stands
      // (the app was given them told apart and joins them now: that is the later word)
      const apartGiven = was.some((b) => b.notSame.has(o.key)) || !!before.get(o.key)?.some((b) => b.notSame.has(r.key));
      if (rec && other && !apartGiven && (rec.notSameAs?.includes(other.id) || other.notSameAs?.includes(rec.id)) && !h.notSame.includes(o.key)) continue;
      out.push({ ...base, what: "same", same: { key: o.key, house: o.house, ...(other ? { id: other.id } : {}) } });
    }
    for (const k of h.notSame) {
      const row = rows.find((x) => x.key === canon(k));
      if (!row) {
        out.push({ ...base, what: "unknown", same: { key: k, house: k.slice(k.indexOf("|") + 1) } });
        continue;
      }
      if (row.key === r.key || was.some((b) => b.notSame.has(row.key)) || before.get(row.key)?.some((b) => b.notSame.has(r.key))) continue;
      const pair = [r.key, row.key].sort().join("\n");
      if (apart.has(pair)) continue;
      apart.add(pair);
      const other = row.record ? (tree.get<House>(row.record.id) ?? row.record) : undefined;
      const together = !!(rec && other && (rec.same?.includes(other.id) || other.same?.includes(rec.id)));
      const said = !!(rec && other && rec.notSameAs?.includes(other.id) && other.notSameAs?.includes(rec.id));
      const proposed = !!rec?.numbers.some((n) => n.proposed && !n.notSame && appHouseKey(n.number) === appHouseKey(row.house));
      if (said && !together && !proposed) continue;
      out.push({ ...base, what: "notSame", same: { key: row.key, house: row.house, ...(other ? { id: other.id } : {}) } });
    }
    if (h.loc && !was.some((b) => b.loc && samePoint(b.loc, h.loc!) && b.loc.how === h.loc!.how)) {
      const l = rec?.location;
      // the research's own point the same: anybody's but the person's sync would only write it as the research's again,
      // which the file for the app never gives back — the app keeps its point and every send proposed it anew (1219)
      const same = !tree.personWrites && !!l && samePoint(l, h.loc);
      if (!same && !(personsPoint(l) && l.confirmed && samePoint(l, h.loc) && pointHow(l) === h.loc.how)) out.push({ ...base, what: "location", location: h.loc });
    }
    if (h.hideLoc && !rec?.hideLocation && !was.some((b) => b.hideLoc)) out.push({ ...base, what: "hideLocation" });
    const reveal = h.reveal.filter((id) => !rec?.reveal?.includes(id) && !was.some((b) => b.reveal.has(id)));
    if (reveal.length) out.push({ ...base, what: "reveal", reveal });
  }
  return out;
}

/** A word of the person on a house that the file of the app no longer has. */
export interface HouseGone {
  /** The house (A…), its key, municipality and number as the research has them. */
  id: string;
  key: string;
  town: string;
  house: string;
  what: "name" | "same" | "notSame" | "location" | "hideLocation" | "reveal";
  /** Which word (takeHouseWord): name, same:A…, notSame:A…, location, hideLocation, reveal:<item>. */
  item: string;
  /** The name, the other house's number, the point ("lat lon"). */
  text?: string;
  /** The window that sends loaded it (`loaded`). */
  known: boolean;
  /** The research has it otherwise since it was given. */
  changed: boolean;
}

/** What the person had said of the houses, by the keys the research knows them by now; `lost`: a house of them it cannot tell. */
function wordsOf(tree: Tree, houses: Map<string, SHouse> | undefined, index: HouseIndex, rows: HouseRow[]) {
  const keyOf = new Map<string, string>();
  let lost = false;
  for (const h of houses?.values() ?? []) {
    const r = resolve(tree, h, index, rows);
    if (r) keyOf.set(h.xref, r.key);
    else lost = true;
  }
  const canon = (k: string): string => {
    if (rows.some((r) => r.key === k)) return k;
    const also = rows.filter((r) => !!r.keys?.includes(k));
    return also.length === 1 ? also[0]!.key : k;
  };
  const by = new Map<string, SHouse[]>();
  const joined = new Map<string, Set<string>>();
  const apart = new Set<string>();
  for (const h of houses?.values() ?? []) {
    const k = keyOf.get(h.xref);
    if (!k) continue;
    by.set(k, [...(by.get(k) ?? []), h]);
    for (const x of h.same) {
      const o = keyOf.get(x);
      if (!o || o === k) continue;
      for (const [a, b] of [[k, o], [o, k]] as const) joined.set(a, (joined.get(a) ?? new Set()).add(b));
    }
    for (const x of h.notSame) apart.add([k, canon(x)].sort().join("\n"));
  }
  // joined through others too: one house of several numbers
  const together = (a: string, b: string): boolean => {
    const seen = new Set([a]);
    for (const k of seen) for (const o of joined.get(k) ?? []) seen.add(o);
    return seen.has(b);
  };
  return { by, apart, together, lost };
}

/**
 * The person's words on the houses the app was given (`given`) and its file no longer has, where the research still has
 * them (spec 1222 D1; only of a file that says it carries the houses). Never a number: the app has them of the facts.
 */
export function housesGone(tree: Tree, file: Map<string, SHouse> | undefined, given: Map<string, SHouse> | undefined, loaded: Map<string, SHouse> | undefined): HouseGone[] {
  if (!given?.size) return [];
  const index = houseIndex(tree);
  const rows = houseRows(tree, { index });
  const [now_, then, load] = [file, given, loaded].map((x) => wordsOf(tree, x, index, rows)) as [ReturnType<typeof wordsOf>, ReturnType<typeof wordsOf>, ReturnType<typeof wordsOf>];
  const out: HouseGone[] = [];
  const recs = tree.list<House>("house").filter((h) => !h.retracted);
  const row = (id: string) => rows.find((r) => r.record?.id === id);
  for (const rec of recs) {
    const r = row(rec.id);
    if (!r) continue;
    const was = then.by.get(r.key) ?? [];
    const has = now_.by.get(r.key) ?? [];
    const had = load.by.get(r.key) ?? [];
    const push = (what: HouseGone["what"], item: string, known: boolean, changed: boolean, text?: string) =>
      out.push({ id: rec.id, key: r.key, town: r.tree?.town || r.place.name || "", house: r.house, what, item, known: known && !now_.lost, changed, ...(text ? { text } : {}) });
    const name = was.find((h) => h.name)?.name;
    if (name && rec.name && rec.nameBy === "user" && !has.some((h) => h.name)) push("name", "name", had.some((h) => h.name === name), clean(rec.name) !== name, rec.name);
    for (const other of recs) {
      const o = other.id > rec.id ? row(other.id) : undefined;
      if (!o || o.key === r.key) continue;
      const pair = [r.key, o.key].sort().join("\n");
      if ((rec.same?.includes(other.id) || other.same?.includes(rec.id)) && then.together(r.key, o.key) && !now_.together(r.key, o.key) && !now_.apart.has(pair)) push("same", `same:${other.id}`, load.together(r.key, o.key), false, o.house);
      if ((rec.notSameAs?.includes(other.id) || other.notSameAs?.includes(rec.id)) && then.apart.has(pair) && !now_.apart.has(pair) && !now_.together(r.key, o.key)) push("notSame", `notSame:${other.id}`, load.apart.has(pair), false, o.house);
    }
    const loc = was.find((h) => h.loc)?.loc;
    const mine = rec.location;
    if (loc && personsPoint(mine) && !has.some((h) => h.loc)) push("location", "location", had.some((h) => h.loc && samePoint(h.loc, loc)), !samePoint(mine, loc), `${mine.lat} ${mine.lon}`);
    if (rec.hideLocation && was.some((h) => h.hideLoc) && !has.some((h) => h.hideLoc)) push("hideLocation", "hideLocation", had.some((h) => h.hideLoc), false);
    for (const x of rec.reveal ?? []) if (was.some((h) => h.reveal.includes(x)) && !has.some((h) => h.reveal.includes(x))) push("reveal", `reveal:${x}`, had.some((h) => h.reveal.includes(x)), false, x);
  }
  return out;
}

/** The words a file says of its houses, as kept of a send (core/sync.ts Seen): `<key>:<what>`. */
export function houseWordsSaid(houses: Map<string, SHouse> | undefined): string[] {
  return [...(houses?.values() ?? [])].flatMap((h) => {
    const words = [h.name && "name", h.same.length && "same", h.notSame.length && "notSame", h.loc && "location", h.hideLoc && "hideLocation", h.reveal.length && "reveal"];
    return h.key ? words.filter((w): w is string => !!w).map((w) => `${h.key}:${w}`) : [];
  });
}

/** Take a word of the person on a house off (HouseGone.item): each record's state before, for undoHouseEdit. A point the research found keeps its place, only the person's confirmation goes. */
export function takeHouseWord(tree: Tree, id: string, items: readonly string[], text: string | undefined, reason: string, changed: () => Error): { id: string; before: string }[] {
  const out: { id: string; before: string }[] = [];
  const edit = (h: House, before: object, fn: (x: House) => House, said: string) => {
    out.push({ id: h.id, before: JSON.stringify(before) });
    update<House>(tree, h.id, "house", fn, { op: "house.set", summary: `${h.id} ${said}: ${reason}`, reason });
  };
  for (const item of items) {
    const h = tree.get<House>(id);
    if (!h || h.retracted) return out;
    const [what, ref = ""] = [item.split(":")[0], item.slice(item.indexOf(":") + 1)];
    if (what === "name" && h.name) {
      if (text && h.name !== text) throw changed();
      edit(h, JSON.parse(nameBefore(h)) as object, ({ name: _n, nameBy: _b, ...x }) => x as House, `name "${h.name}" taken off`);
    } else if (what === "same" || what === "notSame") {
      const field = what === "same" ? "same" : "notSameAs";
      for (const [a, b] of [[id, ref], [ref, id]] as const) {
        const x = tree.get<House>(a);
        if (!x || x.retracted || !x[field]?.includes(b)) continue;
        edit(x, { [what === "same" ? "joined" : "unapart"]: [b] }, ({ [field]: list, ...y }) => ({ ...y, ...withoutId(field, list, b) }) as House, what === "same" ? `not joined with ${b} any more` : `not said another house than ${b} any more`);
      }
    } else if (what === "location" && personsPoint(h.location)) {
      if (text && `${h.location.lat} ${h.location.lon}` !== text) throw changed();
      const { confirmed: _c, confirmedPoint: _p, ...rest } = h.location;
      edit(h, { location: h.location }, ({ location: _l, ...x }) => ({ ...x, ...(h.location!.origin === "user" ? {} : { location: rest }) }) as House, "the person's point taken off");
    } else if (what === "hideLocation" && h.hideLocation) edit(h, { hideLocation: true }, ({ hideLocation: _h, ...x }) => x as House, "point no longer left out of the outputs");
    else if (what === "reveal" && h.reveal?.includes(ref)) edit(h, { unreveal: [ref] }, ({ reveal, ...x }) => ({ ...x, ...withoutId("reveal", reveal, ref) }) as House, `${ref} no longer shown in the outputs`);
  }
  return out;
}

/** What applying a change of a house did, for its undo: the records made, each record's state before. */
export interface HouseApplied {
  made: string[];
  /** The place records of municipalities made for it (none had one yet). */
  places: string[];
  edits: { id: string; before: string }[];
  /** Not written: the name (or the point) is the person's, and this is not the person's sync. */
  kept?: true;
}

/**
 * The place record of a municipality the facts write and the research has no record of yet: made of the form, as
 * strom place identify makes one (nothing located; the places' research identifies it as any other). None where a
 * record of that name is there already (two of one name: which one is not for a house to say).
 */
function townPlace(tree: Tree, form: string, places: string[]): Place | undefined {
  const name = withoutPrepositions(form.normalize("NFC").trim());
  if (!name) return undefined;
  const fold = foldText(name);
  if (tree.list<Place>("place").some((p) => !p.retracted && p.names.some((n) => foldText(n.name) === fold))) return undefined;
  const made = create<Place>(tree, "place", { names: [{ name }], jurisdictions: [], notes: [] } as never, (id) => `+${id} place "${name}" (a municipality of a house the person spoke of)`);
  places.push(made.id);
  return made;
}

/** The record of a house of the file: the one the research has, one of the tree's house, else one the person made. */
function recordFor(tree: Tree, key: string, place: string | undefined, house: string, made: string[], places: string[]): House {
  let rows = houseRows(tree);
  let row = rows.find((r) => r.key === key);
  if (row?.record) return tree.get<House>(row.record.id) ?? row.record;
  if (row?.tree && !row.tree.place) {
    // a house of the tree's facts in a municipality the research has no record of yet: its record made of their form
    const town = row.tree.town;
    const p = townPlace(tree, town, places);
    if (!p) throw new UsageError(`the municipality of the house "${key}" is no place of the research`, { code: "house.town", params: { house: key } });
    const number = row.tree.house;
    rows = houseRows(tree);
    row = rows.find((r) => r.key === key) ?? rows.find((r) => r.place.id === p.id && r.tree?.house === number);
  }
  if (row?.tree?.place) {
    const had = new Set(tree.list<House>("house").map((h) => h.id));
    const rec = recordOf(tree, row);
    if (!had.has(rec.id)) made.push(rec.id);
    return rec;
  }
  const p = place ? tree.get<Place>(place) : undefined;
  if (!p || p.retracted) throw new UsageError(`the municipality of the house "${key}" is no place of the research`, { code: "house.town", params: { house: key } });
  const rec = addHouse(tree, p, house, { byUser: true });
  made.push(rec.id);
  return rec;
}

/** A record's name as it was before a sync named it (its undo); a number's, a join's undo names what it added. */
const nameBefore = (h: House) => JSON.stringify({ name: h.name ?? null, nameBy: h.nameBy ?? null });

/** A house's list of others without one of them; the field left out when none is left. */
const withoutId = (field: "same" | "notSameAs" | "reveal", list: string[] | undefined, id: string) => {
  const left = (list ?? []).filter((x) => x !== id);
  return left.length ? { [field]: left } : {};
};

/** Write one change of a house: `by` the person (their sync, their tree taken in), else the research (never over the person's word). */
export function applyHouseChange(tree: Tree, c: HouseChange, by: "user" | "research", reason: string): HouseApplied {
  const made: string[] = [];
  const places: string[] = [];
  const edits: HouseApplied["edits"] = [];
  const done = (): HouseApplied => ({ made, places, edits });
  if (c.what === "town" || c.what === "unknown") return done();
  const rec = recordFor(tree, c.key, c.place, c.house, made, places);
  const day = now().slice(0, 10);
  if (c.what === "name" && c.name) {
    if (by !== "user" && rec.nameBy === "user" && rec.name) return { ...done(), kept: true };
    if (rec.name === c.name && rec.nameBy === by) return done();
    edits.push({ id: rec.id, before: nameBefore(rec) });
    update<House>(tree, rec.id, "house", (h) => ({ ...h, name: c.name!, nameBy: by }), { op: "house.set", summary: `${rec.id} name "${c.name}": ${reason}`, reason });
  } else if (c.what === "number" && c.number) {
    const n = c.number;
    if (hasNumber(rec, rec.house, n)) return done();
    let id = "";
    update<House>(
      tree,
      rec.id,
      "house",
      (h) => {
        let max = 0;
        for (const x of h.numbers) max = Math.max(max, Number(/^n(\d+)$/u.exec(x.id)?.[1] ?? 0));
        id = `n${max + 1}`;
        const item: HouseNumber = { id, origin: by, at: day, number: n.number, ...(n.from ? { from: n.from } : {}), ...(n.to ? { to: n.to } : {}), certainty: "high" };
        return { ...h, numbers: [...h.numbers, item] };
      },
      { op: "house.item", summary: `${rec.id} +number ${n.number}: ${reason}`, reason },
    );
    edits.push({ id: rec.id, before: JSON.stringify({ numbers: [id] }) });
  } else if (c.what === "same" && c.same) {
    const other = recordFor(tree, c.same.key, c.place, c.same.house, made, places);
    if (other.id === rec.id) return done();
    for (const [a, b] of [
      [rec, other],
      [other, rec],
    ] as const) {
      const now_ = tree.get<House>(a.id) ?? a;
      if (now_.same?.includes(b.id)) continue;
      // told apart before: joined now, that word is off
      const unapart = !!now_.notSameAs?.includes(b.id);
      edits.push({ id: a.id, before: JSON.stringify({ same: [b.id], ...(unapart ? { unapart: [b.id] } : {}) }) });
      update<House>(tree, a.id, "house", ({ notSameAs, ...h }) => ({ ...h, ...withoutId("notSameAs", notSameAs, b.id), same: [...(h.same ?? []), b.id] }) as House, { op: "house.set", summary: `${a.id} the same house as ${b.id}: ${reason}`, reason });
    }
  } else if (c.what === "notSame" && c.same) {
    // told apart: the join between them undone, each the other's "not this house", a renumbering proposed between them said not to be one
    const other = recordFor(tree, c.same.key, c.place, c.same.house, made, places);
    if (other.id === rec.id) return done();
    for (const [a, b] of [
      [rec, other],
      [other, rec],
    ] as const) {
      const h = tree.get<House>(a.id) ?? a;
      const bHouse = (tree.get<House>(b.id) ?? b).house;
      const joined = !!h.same?.includes(b.id);
      const apart = !h.notSameAs?.includes(b.id);
      const numbers = h.numbers.filter((n) => n.proposed && !n.notSame && appHouseKey(n.number) === appHouseKey(bHouse)).map((n) => n.id);
      if (!joined && !apart && !numbers.length) continue;
      edits.push({ id: a.id, before: JSON.stringify({ ...(joined ? { joined: [b.id] } : {}), ...(apart ? { apart: [b.id] } : {}), ...(numbers.length ? { notSameNumbers: numbers } : {}) }) });
      update<House>(
        tree,
        a.id,
        "house",
        ({ same, ...x }) => {
          const left = (same ?? []).filter((s) => s !== b.id);
          return {
            ...x,
            ...(left.length ? { same: left } : {}),
            notSameAs: [...new Set([...(x.notSameAs ?? []), b.id])],
            numbers: x.numbers.map((n) => (numbers.includes(n.id) ? (({ confirmed: _c, ...rest }) => ({ ...rest, notSame: day }))(n) : n)),
          } as House;
        },
        { op: "house.set", summary: `${a.id} not the same house as ${b.id}: ${reason}`, reason },
      );
    }
  } else if (c.what === "location" && c.location) {
    const l = c.location;
    const was = rec.location;
    if (by !== "user" && was && (was.origin === "user" || was.confirmed)) return { ...done(), kept: true };
    const theirs: HouseLocation =
      l.how === "confirmed" && was && samePoint(was, l)
        ? { ...was, certainty: "high", ...(by === "user" ? { confirmed: day } : {}) }
        : {
            lat: l.lat,
            lon: l.lon,
            how: was?.how ?? "other",
            certainty: "high",
            origin: by,
            ...(by === "user" ? { confirmed: day } : {}),
            ...(by === "user" && l.how === "confirmed" ? { confirmedPoint: true as const } : {}),
          };
    edits.push({ id: rec.id, before: JSON.stringify({ location: was ?? null }) });
    const after = update<House>(tree, rec.id, "house", (h) => ({ ...h, location: theirs }), { op: "house.set", summary: `${rec.id} point ${l.lat} ${l.lon} (${l.how}): ${reason}`, reason });
    // its task by hand to set where it stands done: the point is there (spec 145 T31 Z3)
    closeLocateHand(tree, after);
  } else if (c.what === "hideLocation") {
    if (rec.hideLocation) return done();
    edits.push({ id: rec.id, before: JSON.stringify({ hideLocation: null }) });
    update<House>(tree, rec.id, "house", (h) => ({ ...h, hideLocation: true }), { op: "house.set", summary: `${rec.id} point left out of the outputs: ${reason}`, reason });
  } else if (c.what === "reveal" && c.reveal?.length) {
    const add = c.reveal.filter((id) => !rec.reveal?.includes(id));
    if (!add.length) return done();
    edits.push({ id: rec.id, before: JSON.stringify({ reveal: add }) });
    update<House>(tree, rec.id, "house", (h) => ({ ...h, reveal: [...(h.reveal ?? []), ...add] }), { op: "house.set", summary: `${rec.id} shown in the outputs: ${add.join(", ")}: ${reason}`, reason });
  }
  return done();
}

/**
 * Take in what the person said of the houses of their tree (the first takeover of the Strom app's tree, its GEDCOM
 * or JSON): every change as theirs. What was written, and what could not be (a municipality nobody of the tree lived
 * in, a house the research does not know): never an error of the takeover.
 */
export function takeHouses(tree: Tree, houses: Map<string, SHouse> | undefined, reason: string): { houses: string[]; places: string[]; notWritten: { key: string; why: string }[] } {
  const out = { houses: [] as string[], places: [] as string[], notWritten: [] as { key: string; why: string }[] };
  for (const c of planHouses(tree, houses)) {
    if (c.what === "town" || c.what === "unknown") {
      out.notWritten.push({ key: c.same?.key ?? (c.key || `${c.town}|${c.house}`), why: c.what === "town" ? "house.town" : "house.unknown" });
      continue;
    }
    try {
      const r = applyHouseChange(tree, c, "user", reason);
      out.places.push(...r.places);
      for (const id of [...r.made, ...r.edits.map((e) => e.id), ...(c.id ? [c.id] : [])]) if (!out.houses.includes(id)) out.houses.push(id);
    } catch (e) {
      if (!(e instanceof UsageError)) throw e;
      out.notWritten.push({ key: c.key, why: e.code ?? "house.body" });
    }
  }
  return out;
}

/** Undo a change of a house a sync made: as it was — its name, the numbers, joins, marks it added taken off, a join it undid back. */
export function undoHouseEdit(tree: Tree, id: string, before: string, reason: string): void {
  const h = tree.get<House>(id);
  if (!h || h.retracted) return;
  const b = JSON.parse(before || "{}") as {
    name?: string | null;
    nameBy?: House["nameBy"] | null;
    numbers?: string[];
    same?: string[];
    joined?: string[];
    apart?: string[];
    notSameNumbers?: string[];
    location?: HouseLocation | null;
    hideLocation?: true | null;
    reveal?: string[];
    /** Taken off (takeHouseWord), back: the houses told apart, the items shown in the outputs. */
    unapart?: string[];
    unreveal?: string[];
  };
  update<House>(
    tree,
    id,
    "house",
    ({ name: _n, nameBy: _b, same: _s, notSameAs: _a, location: _l, hideLocation: _h, reveal: _r, ...x }) => {
      const same = [...(h.same ?? []).filter((s) => !(b.same ?? []).includes(s)), ...(b.joined ?? []).filter((s) => !(h.same ?? []).includes(s))];
      const back = (list: string[] | undefined, off: string[] | undefined, on: string[] | undefined) => [...(list ?? []).filter((s) => !off?.includes(s)), ...(on ?? []).filter((s) => !list?.includes(s))];
      const notSameAs = back(h.notSameAs, b.apart, b.unapart);
      const reveal = back(h.reveal, b.reveal, b.unreveal);
      const name = "name" in b ? b.name : h.name;
      const nameBy = "nameBy" in b ? b.nameBy : h.nameBy;
      const location = "location" in b ? (b.location ?? undefined) : h.location;
      const hide = "hideLocation" in b ? (b.hideLocation ?? undefined) : h.hideLocation;
      return {
        ...x,
        ...(name ? { name } : {}),
        ...(name && nameBy ? { nameBy } : {}),
        numbers: x.numbers.filter((n) => !(b.numbers ?? []).includes(n.id)).map((n) => ((b.notSameNumbers ?? []).includes(n.id) ? (({ notSame: _ns, ...rest }) => rest)(n) : n)),
        ...(same.length ? { same } : {}),
        ...(notSameAs.length ? { notSameAs } : {}),
        ...(location ? { location } : {}),
        ...(hide ? { hideLocation: hide } : {}),
        ...(reveal.length ? { reveal } : {}),
      } as House;
    },
    { op: "house.set", summary: `${id} as before: ${reason}`, reason },
  );
}

/** Undo a house record a sync made: retracted with the reason. */
export function undoHouseAdd(tree: Tree, id: string, reason: string): void {
  const h = tree.get<House>(id);
  if (!h || h.retracted) return;
  update<House>(tree, id, "house", (x) => ({ ...x, retracted: { at: now(), reason } }), { op: "house.retract", summary: `${id} retracted: ${reason}`, reason });
}

// ── given back: the app's `_HOUSE` (gedcom/export.ts) ───────────────────────────────────────────────────────────

/** What the export gives the app of the houses: the lines of spec 170 too (`more`), only the people's of a file. */
export interface HouseOut {
  /** _NOTSAME, _LOC, _HIDE_LOC, _REVEAL (an app from APP_READS_HOUSE_MORE). */
  more: boolean;
}

/** The person's word on a house: the person's name, numbers, joins (and, `more`, the houses told apart, the point, its marks). */
function personsWord(h: House, more: boolean, own: string): boolean {
  if (h.name && h.nameBy === "user") return true;
  if (h.numbers.some((n) => n.origin === "user" && !n.notSame && appHouseKey(n.number) !== own)) return true;
  if (h.same?.length) return true;
  if (!more) return false;
  return !!(h.notSameAs?.length || personsPoint(h.location) || h.hideLocation || h.reveal?.length);
}

const yearOf = (d: string | undefined): string | undefined => (d ? /(\d{3,4})(?!.*\d{3,4})/u.exec(d)?.[1] : undefined);
const spanOf = (from?: string, to?: string): string | undefined => {
  const a = yearOf(from);
  const b = yearOf(to);
  return a && b ? `FROM ${a} TO ${b}` : a ? `FROM ${a}` : b ? `TO ${b}` : undefined;
};

/** GEDCOM's coordinate: N49.5, S12.25, E15.2, W3.5. */
const coord = (n: number, pos: string, neg: string): string => `${n < 0 ? neg : pos}${Math.abs(Math.round(n * 1e7) / 1e7)}`;

/**
 * The `0 @Hn@ _HOUSE` records the app reads back (spec 170 K1.1): each house the person said something of, and each
 * house joined to it (so _SAME points at a record), in the order of their records. `persons`: only the houses some of
 * these people lived in (a file of a part of the tree) and the houses joined to them; `hidden`: a house of a living
 * person the file protects goes without its name (as the app's own protected file).
 */
export function writeHouses(w: GedWriter, tree: Tree, opts: HouseOut & { persons?: Set<string>; hidden?: Set<string> }): number {
  const index = houseIndex(tree);
  const rows = houseRows(tree, { index });
  const rowOf = new Map(rows.filter((r) => r.id).map((r) => [r.id!, r]));
  const live = (id: string) => {
    const h = tree.get<House>(id);
    return h && !h.retracted && !h.town ? h : undefined;
  };
  const ofPeople = (r: HouseRow | undefined) => !opts.persons || [...(r?.tree?.persons ?? [])].some((p) => opts.persons!.has(p));
  const wanted: House[] = [];
  const seen = new Set<string>();
  const want = (h: House) => {
    if (seen.has(h.id)) return;
    seen.add(h.id);
    wanted.push(h);
  };
  for (const h of tree.list<House>("house").sort((a, b) => idOrder(a.id, b.id))) {
    if (h.retracted || h.town) continue;
    const r = rowOf.get(h.id);
    if (!r || !ofPeople(r) || !personsWord(h, opts.more, appHouseKey(h.house))) continue;
    want(h);
    for (const s of h.same ?? []) {
      const o = live(s);
      if (o && rowOf.has(o.id)) want(o);
    }
  }
  const xref = new Map(wanted.map((h, i) => [h.id, `@H${i + 1}@`]));
  const joined = new Set<string>();
  for (const h of wanted) {
    const r = rowOf.get(h.id)!;
    const p = tree.get<Place>(h.place);
    const own = appHouseKey(h.house);
    const mine = h.numbers.filter((n) => n.origin === "user" && !n.notSame);
    w.record(xref.get(h.id)!, "_HOUSE");
    // the municipality as the facts write it, the whole place (its key the app's id of the house)
    w.line(1, "PLAC", r.tree?.town ?? (p ? index.townOf(p, h.house) : r.place.name));
    // its own number first, as the person wrote it (and the years they gave it, where they did), then the numbers the
    // person gave it besides
    const ownSaid = mine.find((n) => appHouseKey(n.number) === own);
    w.line(1, "_NUM", ownSaid?.number ?? h.house);
    const ownSpan = spanOf(ownSaid?.from, ownSaid?.to);
    if (ownSpan) w.line(2, "DATE", ownSpan);
    const done = new Set([own]);
    for (const n of mine) {
      const k = appHouseKey(n.number);
      if (done.has(k)) continue;
      done.add(k);
      w.line(1, "_NUM", n.number);
      const span = spanOf(n.from, n.to);
      if (span) w.line(2, "DATE", span);
    }
    const protectedHouse = !!opts.hidden?.size && [...(r.tree?.persons ?? [])].some((x) => opts.hidden!.has(x));
    if (h.name && h.nameBy === "user" && !protectedHouse) w.line(1, "NAME", h.name);
    // a join once, on the record that comes first (the app keeps it on one house: merged), read back the same either way
    for (const s of h.same ?? []) {
      const pair = [h.id, s].sort().join(" ");
      if (!xref.has(s) || s === h.id || joined.has(pair)) continue;
      joined.add(pair);
      w.line(1, "_SAME", xref.get(s)!);
    }
    if (opts.more) {
      for (const s of h.notSameAs ?? []) {
        const o = tree.get<House>(s);
        if (o && !o.retracted) w.line(1, "_NOTSAME", keyOfHouse(tree, o, index));
      }
      const l = h.location;
      if (personsPoint(l)) {
        w.line(1, "_LOC");
        w.line(2, "LATI", coord(l.lat, "N", "S"));
        w.line(2, "LONG", coord(l.lon, "E", "W"));
        w.line(2, "_HOW", pointHow(l));
      }
      if (h.hideLocation) w.line(1, "_HIDE_LOC", "Y");
      for (const id of h.reveal ?? []) w.line(1, "_REVEAL", id);
    }
    w.line(1, "_STROM_KEY", r.key);
  }
  return wanted.length;
}
