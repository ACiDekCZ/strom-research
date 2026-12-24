// Where a house stands, from what the research found of its street (spec 145 T17, 14 Dec): the houses of the same
// street with a point (how, how sure, from what) or not found (what was looked through), and the renamings and
// renumberings of the street its municipality's skeleton holds — given to the task finding where it stands first.
// A house of numbers alone: the other houses of numbers alone of its municipality. A search not found is made again
// only when something of this changed since (its basis): no session for nothing new.

import crypto from "node:crypto";

import { houseLocated } from "./housefind.ts";
import { streetText, townRecord } from "./houses.ts";
import type { House, HouseStreet } from "./model.ts";
import { streetKey } from "./streets.ts";
import type { Tree } from "./tree.ts";
import { idOrder } from "./idorder.ts";

/** At most so many houses of the street with a point given, the nearest by number; so many not found. */
export const STREET_POINTS_MAX = 5;
export const STREET_NOT_FOUND_MAX = 3;

/** The labels a house had: its number and its earlier ones (never one the person said is another house). */
const labelsOf = (h: House): string[] => [h.house, ...h.numbers.filter((n) => !n.notSame).map((n) => n.number)].filter(Boolean);

/** The first number of a label ("Dlouhá 12a" → 12), for the nearest by number. */
const numberOf = (label: string): number => Number(label.match(/\p{N}+/u)?.[0] ?? NaN);

/** The streets the municipality's skeleton holds of a house's streets (by today's or an earlier name). */
function streetRecords(tree: Tree, h: House, keys: Set<string>): HouseStreet[] {
  if (!keys.size) return [];
  return (townRecord(tree, h.place)?.streets ?? []).filter((s) => keys.has(streetKey(s.name)) || (!!s.was && keys.has(streetKey(s.was))));
}

/**
 * The keys of a house's streets (streets.ts streetKey): each of its labels', and the other names its municipality's
 * skeleton gives the same street (renamed). Empty for a house of numbers alone.
 */
export function houseStreetKeys(tree: Tree, h: House): Set<string> {
  const keys = new Set(labelsOf(h).map(streetKey).filter(Boolean));
  for (const s of streetRecords(tree, h, keys)) for (const k of [streetKey(s.name), s.was ? streetKey(s.was) : ""]) if (k) keys.add(k);
  return keys;
}

/** The other houses of its street (a house of numbers alone: the other ones of numbers alone of its municipality). */
export function streetPeers(tree: Tree, h: House): House[] {
  const keys = houseStreetKeys(tree, h);
  return tree.list<House>("house").filter((x) => {
    if (x.retracted || x.town || x.id === h.id || x.place !== h.place || h.same?.includes(x.id) || x.same?.includes(h.id)) return false;
    const own = labelsOf(x).map(streetKey).filter(Boolean);
    return keys.size ? own.some((k) => keys.has(k)) : !own.length;
  });
}

/**
 * What the research knows where a house stands from its street, in short lines for the brief: the street's renamings
 * and renumberings first (the skeleton's), the houses with a point (the nearest by number), the ones not found with
 * what was looked through (never looked through again for the same).
 */
export function streetLines(tree: Tree, h: House): string[] {
  const keys = houseStreetKeys(tree, h);
  const out: string[] = [];
  const streets = streetRecords(tree, h, keys);
  if (streets.length)
    out.push(`  its street in the municipality's skeleton, first: ${streets.map((s) => `${streetText(s)}${s.source ? ` ← ${s.source}` : s.url ? ` <${s.url}>` : ""}`).join("; ")}`);
  const peers = streetPeers(tree, h);
  const own = numberOf(labelsOf(h)[0] ?? "");
  const far = (x: House) => (Number.isFinite(own) && Number.isFinite(numberOf(x.house)) ? Math.abs(numberOf(x.house) - own) : Infinity);
  const located = peers.filter((x) => x.location && houseLocated(tree, x)).sort((a, b) => far(a) - far(b) || idOrder(a.id, b.id));
  const lost = peers
    .filter((x) => !houseLocated(tree, x) && x.locationSearch && !x.locationSearch.found)
    .sort((a, b) => (b.locationSearch!.at > a.locationSearch!.at ? 1 : b.locationSearch!.at < a.locationSearch!.at ? -1 : idOrder(a.id, b.id)));
  const whose = keys.size ? "the same street" : "the municipality's other houses of numbers alone";
  if (located.length) {
    const src = (x: House) => {
      const l = x.location!;
      if (l.origin === "user" || l.confirmed) return " (the person's)";
      const s = l.sources?.[0];
      return s ? ` ← ${[s.source, s.page, s.url && `<${s.url}>`].filter(Boolean).join(" ")}` : "";
    };
    const shown = located.slice(0, STREET_POINTS_MAX);
    out.push(
      `  ${whose}, located: ${shown.map((x) => `${x.house} (${x.id}) ${x.location!.lat}, ${x.location!.lon} [${x.location!.certainty}, ${x.location!.how}]${src(x)}`).join("; ")}${located.length > shown.length ? ` (+${located.length - shown.length} more: strom house list)` : ""}`,
    );
  }
  if (lost.length) {
    const shown = lost.slice(0, STREET_NOT_FOUND_MAX);
    out.push(
      `  ${whose}, not found (never what they looked through again, unless something new): ${shown.map((x) => `${x.house} (${x.id}) ${x.locationSearch!.at.slice(0, 10)}${x.locationSearch!.text ? ` — ${x.locationSearch!.text.slice(0, 200)}` : ""}`).join("; ")}${lost.length > shown.length ? ` (+${lost.length - shown.length} more)` : ""}`,
    );
  }
  if (located.length)
    out.push(`  a point told from the neighbours' numbers alone is a guess (--certainty guess): never a point for its picture — its own number on a map, a plan, the cadastre or a description is`);
  return out;
}

/**
 * What where a house stands was looked for from (a not found's basis): the points of the houses of its street, the
 * skeleton's records of its street and its maps, the house's numbers. Another basis later: something new to look with.
 */
export function locateBasis(tree: Tree, h: House): string {
  const keys = houseStreetKeys(tree, h);
  const rec = townRecord(tree, h.place);
  const parts = [
    ...streetPeers(tree, h)
      .filter((x) => x.location && houseLocated(tree, x))
      .map((x) => `p ${x.id} ${x.location!.lat} ${x.location!.lon}`),
    ...streetRecords(tree, h, keys).map((s) => `s ${s.id}`),
    ...(rec?.maps ?? []).map((m) => `m ${m.id}`),
    ...h.numbers.filter((n) => !n.notSame).map((n) => `n ${n.id}`),
  ].sort();
  return crypto.createHash("sha256").update(parts.join("\n")).digest("hex").slice(0, 16);
}

/**
 * Whether where a house stands is looked for (again): never looked for; or not found, and something new since (its
 * basis changed). Found, or not found with nothing new (or found by an older strom with no basis): no.
 */
export function locateAgain(tree: Tree, h: House): boolean {
  const s = h.locationSearch;
  if (!s) return true;
  if (s.found || !s.basis) return false;
  return s.basis !== locateBasis(tree, h);
}

/** A house where it stands was not found and nothing new since (no task, no session): when it was looked for. */
export function locateNothingNew(tree: Tree, h: House): string | undefined {
  const s = h.locationSearch;
  return s && !s.found && !houseLocated(tree, h) && !locateAgain(tree, h) ? s.at.slice(0, 10) : undefined;
}
