// What of its sources a house may be researched for, as the Strom app reads it (spec 210 K5.1–K5.5; GET /houses/<ref>
// scope, feature house.request.scope): each source of the house's list and how it stands with it, which of them "only
// what is left" takes, what a session takes shared out over them. Read only; the rules are core/housescope.ts's.

import { houseSession, liveHouseTask } from "./houseauto.ts";
import { isUnpassed, houseSourceStates, SCOPE_BASE, sourcesGoneThrough, takenOf, type HouseSourceState, type SourceState } from "./housescope.ts";
import type { HouseRow } from "./houses.ts";
import type { Place, RegionSourceKind } from "./model.ts";
import { regionLists, regionName, regionsOfPlace } from "./regionsources.ts";
import { waySaid, type SourceWay } from "./sourceroute.ts";
import type { Tree } from "./tree.ts";

/** How a source stands with a house, in the words of the bridge. */
const STATE = { new: "new", part: "partial", unavailable: "failed", left: "left", read: "passed", unknown: "unknown" } as const satisfies Record<SourceState, string>;
/** At most this many sources of one house. */
export const SCOPE_SOURCES_MAX = 200;

export interface HouseScopeInfo {
  region?: { key: string; name: string };
  /** What the app offers first: all of it (not researched yet), what is left, or nothing is left. */
  default: "all" | "unpassed" | "none";
  /** new, partial, failed, left: only those "only what is left" takes. */
  counts: { new: number; partial: number; failed: number; left: number; passed: number; unknown: number; person: number };
  sources: ({ id: string; kind?: RegionSourceKind; text: string; lang?: string; years?: string; who: "research" | "person"; state: (typeof STATE)[SourceState]; unpassed?: true; at?: string } & SourceWay)[];
  estimate: { base: { minutes: number; usd?: number }; perSource: { minutes: number; usd?: number }; measured: boolean };
  running?: true;
}

const cents = (n: number): number => Math.round(n * 100) / 100;

/** The scope of a house of the tree; none where nobody of the tree lived in it: such a house is not researched. */
export function houseScopeInfo(tree: Tree, row: HouseRow): HouseScopeInfo | undefined {
  if (!row.tree?.persons.size) return undefined;
  const states = houseSourceStates(tree, row);
  const mine = (s: HouseSourceState) => s.by !== "hand";
  const left = new Set(takenOf(tree, row, states).filter(isUnpassed));
  const count = (state: SourceState, of: (s: HouseSourceState) => boolean) => states.filter((s) => s.state === state && of(s)).length;
  const lists = regionLists(tree);
  const place = row.place.id ? tree.get<Place>(row.place.id) : undefined;
  const at = place ? regionsOfPlace(tree, place, lists) : undefined;
  const region = at?.sure && at.regions.length === 1 ? at.regions[0] : undefined;
  // the words of a source strom ships are English, unless the research or the person said them anew
  const reworded = new Set(lists.flatMap((l) => l.sources.filter((s) => s.of && s.what).map((s) => s.of!)));
  const session = houseSession(tree);
  const n = states.filter(mine).length || 1;
  const share = (part: number) => ({ minutes: cents(session.minutes * part), ...(session.usd !== undefined ? { usd: Math.round(session.usd * part * 10_000) / 10_000 } : {}) });
  return {
    ...(region ? { region: { key: region.key, name: lists.find((l) => l.key === region.key)?.name ?? regionName(region, tree.lang) } } : {}),
    default: !sourcesGoneThrough(tree, row) ? "all" : left.size ? "unpassed" : "none",
    counts: {
      new: count("new", (s) => left.has(s)),
      partial: count("part", (s) => left.has(s)),
      failed: count("unavailable", (s) => left.has(s)),
      left: count("left", (s) => left.has(s)),
      passed: count("read", mine),
      unknown: count("unknown", mine),
      person: states.filter((s) => !mine(s)).length,
    },
    sources: states.slice(0, SCOPE_SOURCES_MAX).map((s) => ({
      id: s.ref,
      ...(s.kind ? { kind: s.kind } : {}),
      text: s.what,
      ...(!s.ref.includes(":") && !reworded.has(s.ref) ? { lang: "en" } : {}),
      ...(s.years ? { years: s.years } : {}),
      who: mine(s) ? ("research" as const) : ("person" as const),
      ...waySaid(s.way),
      state: STATE[s.state],
      ...(left.has(s) ? { unpassed: true as const } : {}),
      ...(s.at ? { at: s.at.slice(0, 10) } : {}),
    })),
    estimate: { base: share(SCOPE_BASE), perSource: share((1 - SCOPE_BASE) / n), measured: session.measured },
    ...(liveHouseTask(tree, row)?.state === "doing" ? { running: true as const } : {}),
  };
}
