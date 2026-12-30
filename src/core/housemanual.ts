// The steps by hand of a house (`manual`) as they stand now: one gone through since is no step any more, one whose site
// the person opened since is the agent's to go through. What was written stays in the record; it is only not shown as
// something to do. A page is the same wherever its archive moved (core/knownterms.ts pageAddress). In doubt it stays:
// what was read the same day the step was written is another thing of the same page (its text read, its picture left).

import type { House, HouseManual, Place, Source } from "./model.ts";
import { sourceRefOf, sourcesFor } from "./housesources.ts";
import { pageAddress } from "./knownterms.ts";
import { plainAddress } from "./regionsourcesview.ts";
import { sourceWay } from "./sourceroute.ts";
import type { Tree } from "./tree.ts";

const day = (at: string | undefined): string => (at ?? "").slice(0, 10);

/** The steps by hand of a house, or of a municipality's skeleton, nobody has gone through since they were written. */
export function manualLeft(tree: Tree, h: House | undefined): HouseManual[] {
  if (!h?.manual.length) return [];
  const read = h.passed.filter((p) => !p.checklist && !p.unavailable && p.range?.extent !== "part");
  if (!read.length) return h.manual;
  let sites: Map<string, string[]> | undefined;
  /** The sources of the house's list at an address: what one that says only the site of its archive is of. */
  const listedAt = (address: string): string[] => {
    if (!sites) {
      sites = new Map();
      const place = tree.get<Place>(h.place);
      for (const part of h.town ? (["town"] as const) : (["house", "special"] as const))
        for (const g of sourcesFor(place, part, undefined, tree))
          for (const x of g.items) {
            const at = pageAddress(x.url ?? plainAddress(x.where));
            const ref = sourceRefOf(g, x);
            if (at && !sites.get(at)?.includes(ref)) sites.set(at, [...(sites.get(at) ?? []), ref]);
          }
    }
    return sites.get(address) ?? [];
  };
  return h.manual.filter((m) => {
    const at = pageAddress(m.url);
    if (!at) return true;
    const since = read.filter((p) => day(p.at) > day(m.at));
    if (!since.length) return true;
    if (since.some((p) => [p.url, p.source ? tree.get<Source>(p.source)?.url : undefined].some((u) => pageAddress(u) === at))) return false;
    const its = listedAt(at);
    return !(its.length === 1 && since.some((p) => p.of?.includes(its[0]!)));
  });
}

/** A step by hand whose site the person opened after it was written (their day): the agent goes through it itself now. */
export function openedSince(tree: Tree, m: HouseManual): string | undefined {
  if (!m.url) return undefined;
  const way = sourceWay(tree, { by: "agent", url: m.url });
  return way.agent && way.route !== "ask" && way.since && day(way.since) >= day(m.at) ? day(way.since) : undefined;
}
