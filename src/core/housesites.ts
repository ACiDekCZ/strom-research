// The sites the sources of the houses' tasks lie at that only a browser goes to (spec 211 K3.3): a source of a house is
// no archive, book or record of the tree, so its site would get no browser otherwise. Only of a task there is, only a
// source of its list, only where its site's own way is the agent's browser now (core/sourceroute.ts) — a source on a
// list opens nothing, and each page is still asked of the gate.

import { HOUSE_REGION_PREFIX, housesOfTask, houseRows, houseWork, townOfTask } from "./houses.ts";
import { sourceRefOf, sourcesFor, type SourcePart } from "./housesources.ts";
import type { House, Place, Task } from "./model.ts";
import { listOf, regionRows, wayOfRow } from "./regionsources.ts";
import { plainAddress } from "./regionsourcesview.ts";
import type { Way } from "./sourceroute.ts";
import type { Tree } from "./tree.ts";

/** A task of the houses' history whose sources its agent goes through: of houses, a municipality, their look, a region. */
export const goesThroughSources = (t: Pick<Task, "origin">): boolean => (typeof t.origin === "string" && t.origin.startsWith(HOUSE_REGION_PREFIX)) || ["house", "town", "look"].includes(houseWork(t) ?? "");

const PARTS: Record<"house" | "town" | "look", SourcePart[]> = { house: ["house", "town", "special"], town: ["town"], look: ["look"] };

/** The hosts of the sources of the houses' tasks to be done that the agent goes to through its browser. */
export function houseSourceHosts(tree: Tree): string[] {
  const out = new Set<string>();
  const add = (url: string | undefined, way: Way | undefined) => {
    if (!url || !way?.agent || (way.route !== "browser" && way.route !== "signed") || !URL.canParse(url)) return;
    out.add(new URL(url).hostname.toLowerCase());
  };
  const seen = new Set<string>();
  let rows: ReturnType<typeof houseRows> | undefined;
  for (const t of tree.list<Task>("task")) {
    if (t.retracted || (t.state !== "open" && t.state !== "doing" && t.state !== "waiting") || !goesThroughSources(t)) continue;
    if (t.origin.startsWith(HOUSE_REGION_PREFIX)) {
      const key = t.origin.slice(HOUSE_REGION_PREFIX.length);
      const list = listOf(tree, key);
      for (const x of regionRows(list?.key ?? key, list).rows) if (!x.off && !x.gone) add(x.url ?? plainAddress(x.where), wayOfRow(tree, list?.key ?? key, list, x));
      continue;
    }
    const work = houseWork(t) as "house" | "town" | "look";
    const town = townOfTask(t);
    const places = town ? [town] : housesOfTask(t).map((h) => tree.get<House>(h)?.place ?? (rows ??= houseRows(tree)).find((r) => r.key === h || r.id === h)?.place.id);
    const only = t.scope?.sources ? new Set(t.scope.sources) : undefined;
    for (const id of new Set(places)) {
      const place = id ? tree.get<Place>(id) : undefined;
      for (const part of PARTS[work]) {
        const key = `${id} ${part} ${only ? [...only].join(" ") : ""}`;
        if (seen.has(key)) continue;
        seen.add(key);
        for (const g of sourcesFor(place, part, undefined, tree)) for (const x of g.items) if (!only || only.has(sourceRefOf(g, x))) add(x.url ?? plainAddress(x.where), x.way);
      }
    }
  }
  return [...out];
}
