// The task of a region's sources (spec 209 K1.1, K1.2, K2.1, K3): with the houses on, one for each region the houses of
// the research lie in that has no list of its own yet — once, its municipalities and houses behind it (core/houses.ts
// houseChain), other regions and the research of the family not. It starts from the sources strom ships for the region,
// if any, and says of each kind what there is, or that nothing is. Tried without a result: the municipalities and
// houses go on with the shipped or the general sources. Nothing done is opened again. The list itself: core/regionsources.ts.

import { HOUSE_LEVEL, LIVE, measured } from "./houseauto.ts";
import { housesOfTask, houseWork, regionOfTask, regionOrigin, townOfTask } from "./houses.ts";
import type { House, Place, Task } from "./model.ts";
import { phrase } from "./phrases.ts";
import { create } from "./records.ts";
import { findRegion, finishRegion, kindsLacking, listOf, REGION_KIND_SAID, regionLists, regionListLines, regionName, regionsAmong, shippedSources } from "./regionsources.ts";
import { sourceUnits } from "./sourceregion.ts";
import type { Tree } from "./tree.ts";

/** What the sources of a region take before this research measured such sessions (minutes): as a municipality's skeleton. */
export const REGION_MINUTES = 20;
/** How many of its municipalities a region's task names. */
const PLACES_MAX = 10;

/** What one region's sources take here: measured, else REGION_MINUTES and no price (never guessed). */
export function regionEstimate(tree: Tree): { minutes: number; usd?: number; measured: boolean } {
  const m = measured(tree, (t) => regionOfTask(t) !== undefined);
  return m ? { minutes: m.minutes, usd: m.usd, measured: true } : { minutes: REGION_MINUTES, measured: false };
}

/** The municipalities whose houses are researched, or were, each with how many of its houses. */
function researched(tree: Tree): Map<string, number> {
  const houses = new Set<string>();
  const towns = new Set<string>();
  for (const t of tree.list<Task>("task")) {
    if (t.retracted || (!LIVE.has(t.state) && t.state !== "done")) continue;
    const work = houseWork(t);
    if (work === "town") towns.add(townOfTask(t)!);
    else if (work) for (const h of housesOfTask(t)) houses.add(h);
  }
  const out = new Map<string, number>([...towns].map((p) => [p, 0]));
  for (const h of tree.list<House>("house")) {
    if (h.retracted) continue;
    if (h.town ? h.done : houses.has(h.id)) out.set(h.place, (out.get(h.place) ?? 0) + (h.town ? 0 : 1));
  }
  return out;
}

/**
 * The tasks of the regions, made (inside the tree's lock, with the houses on): of each region known for sure — on the
 * border both — that has no list and no task (alive, or dropped: the answer), the most houses first. A task closed done
 * with no list said done was closed by a strom that knows no lists: it is made again.
 */
export function raiseRegions(tree: Tree): string[] {
  const count = researched(tree);
  if (!count.size) return [];
  const lists = regionLists(tree);
  const had = new Set(tree.list<Task>("task").filter((t) => !t.retracted && t.state !== "done").map(regionOfTask).filter((k): k is string => k !== undefined));
  const { regions } = regionsAmong(tree, count.keys(), lists);
  const houses = (places: string[]) => places.reduce((n, p) => n + count.get(p)!, 0);
  return [...regions.values()]
    .filter((r) => {
      const l = lists.find((x) => x.key === r.key);
      return !l?.done && ![r.key, ...(l?.was ?? [])].some((k) => had.has(k));
    })
    .sort((a, b) => houses(b.places) - houses(a.places) || b.places.length - a.places.length || a.key.localeCompare(b.key))
    .map((r) => {
      const region = lists.find((l) => l.key === r.key)?.name ?? regionName(r, tree.lang);
      const places = [...r.places].sort((a, b) => count.get(b)! - count.get(a)!).slice(0, PLACES_MAX);
      return create<Task>(
        tree,
        "task",
        {
          level: HOUSE_LEVEL,
          priority: 1,
          subject: places,
          state: "open",
          what: phrase(tree.lang, "house.region.what", { region }).slice(0, 200),
          where: [phrase(tree.lang, "house.region.where", { region })],
          why: phrase(tree.lang, "house.region.why").slice(0, 1000),
          doneWhen: phrase(tree.lang, "house.region.done", { region: r.key }).slice(0, 500),
          origin: regionOrigin(r.key),
        },
        (id) => `+${id} task "sources of the houses in ${r.key}" (houses)`,
      ).id;
    });
}

/** What a region's list still lacks before an agent closes its task done: a kind nothing is said of (K1.2). */
export function regionLacks(tree: Tree, key: string): string[] {
  return kindsLacking(key, listOf(tree, key)).map((k) => `${k} (${REGION_KIND_SAID[k]}): a source, or that there is none — strom house sources add --region ${key} --kind ${k} --what "…" --url <…>, or --kind ${k} --none --what "<where it was looked for>"`);
}

/** A region's task closed done: its list holds, with the day and what strom shipped then. */
export function regionTaskDone(tree: Tree, t: Task): void {
  const key = regionOfTask(t);
  if (!key || tree.dryRun) return;
  const list = listOf(tree, key);
  finishRegion(tree, list ? { ...(sourceUnits().find((u) => u.key === list.key) ?? {}), key: list.key, name: list.name, ...(list.country ? { country: list.country } : {}) } : findRegion(tree, key));
}

/** The section of a region's task in its brief: its municipalities, the list as it is now, what nothing is said of. */
export function regionBrief(tree: Tree, t: Task): string | undefined {
  const key = regionOfTask(t);
  if (!key) return undefined;
  const lists = regionLists(tree);
  const list = lists.find((l) => l.key === key || l.was?.includes(key));
  const at = list?.key ?? key;
  const shipped = shippedSources(at).length > 0;
  const unit = sourceUnits().find((u) => u.key === at);
  const country = list?.country ?? unit?.country ?? (/^([a-z]{2})(?:-|$)/u.exec(at)?.[1] ?? "").toUpperCase();
  const name = list?.name ?? (unit ? regionName(unit, tree.lang) : undefined) ?? at;
  const places = t.subject.map((id) => tree.get<Place>(id)).filter((p): p is Place => !!p && p.type === "place");
  const others = lists.filter((l) => l.key !== at && l.country === country);
  return [
    `## The region ${at} (${name}): the sources of the history of its houses`,
    ...(places.length ? [`its municipalities in the research: ${places.map((p) => `${p.id} ${p.names[0]?.name ?? ""}`.trim()).join(", ")}`] : []),
    shipped ? "the list so far — strom ships it, for this research it is checked, corrected and completed here:" : "strom ships no source of this region: its list is made here from nothing.",
    ...regionListLines(tree, at),
    ...(others.length ? [`lists of the same country the research has: ${others.map((l) => `${l.key} ${l.name}`).join(", ")} — should ${at} be one of them under another name: strom house sources region ${at} --same-as <key>, then close`] : []),
    ...(unit ? [] : [`its name as the person is told it, in the research language, if "${name}" is not: strom house sources region ${at} --name "…"`]),
  ].join("\n");
}
