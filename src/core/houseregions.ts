// The task of a region's sources (spec 209 K1.1, K1.2, K2.1, K3): with the houses on, one for each region the houses of
// the research lie in that has no list of its own yet — once, its municipalities and houses behind it (core/houses.ts
// houseChain), other regions and the research of the family not. It starts from the sources strom ships for the region,
// if any, and says of each kind what there is, or that nothing is. Tried without a result: the municipalities and
// houses go on with the shipped or the general sources. Nothing done is opened again. The list itself: core/regionsources.ts.
//
// A list made is renewed only where something of it changed (K4): strom ships other sources of the region, one of its
// sources is gone (not answering over days, never one outage or a refusal), a municipality or years it does not cover —
// by a task of the same origin that says which part (Task.refresh), at most one alive for a region, for the same reason
// never sooner than REFRESH_DAYS. The age of a list is no reason. The person has a region looked for whole whenever they
// ask (askRegions), with the houses off too: on top of the queue, no agent started.

import crypto from "node:crypto";
import { HOUSE_LEVEL, LIVE, measured } from "./houseauto.ts";
import { houseRows, housesOfTask, houseWork, regionOfTask, regionOrigin, townOfTask, type HouseRow } from "./houses.ts";
import type { House, Place, Task } from "./model.ts";
import { phrase } from "./phrases.ts";
import { create, update } from "./records.ts";
import { findRegion, finishRegion, gapSaid, isOfRegion, kindsLacking, listOf, printOf, REGION_KIND_SAID, regionLists, regionRows, regionListLines, regionName, regionsAmong, regionStates, houseTowns, shippedSources, type RegionInUse, type RegionList, type RegionState } from "./regionsources.ts";
import { regionSourcesPart, regionSourcesView, validSources, type RegionSourcesPart } from "./regionsourcesview.ts";
import { isCountryWide, settleRegion, sourceUnits } from "./sourceregion.ts";
import { now, type Tree } from "./tree.ts";

/** What the sources of a region take before this research measured such sessions (minutes): as a municipality's skeleton. */
export const REGION_MINUTES = 20;
/** How many of its municipalities a region's task names. */
const PLACES_MAX = 10;
/** For the same reason a region's list is renewed at most once in this many days (spec 209 K4.4). */
export const REFRESH_DAYS = 30;
/** At most this many parts are named in a renewal's text. */
const SAID_MAX = 3;
const DAY = 86_400_000;
type Refresh = NonNullable<Task["refresh"]>;
type Reason = keyof Refresh;

/** What one region's sources take here: measured, else REGION_MINUTES and no price (never guessed). */
export function regionEstimate(tree: Tree): { minutes: number; usd?: number; measured: boolean } {
  const m = measured(tree, (t) => regionOfTask(t) !== undefined && !t.refresh);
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
  const { regions } = regionsAmong(tree, count.keys(), lists);
  const tasks = tree.list<Task>("task").filter((t) => !t.retracted && regionOfTask(t) !== undefined);
  const had = new Set(tasks.filter((t) => t.state !== "done").map((t) => regionOfTask(t)!));
  const houses = (places: string[]) => places.reduce((n, p) => n + count.get(p)!, 0);
  return [...regions.values()]
    .flatMap((r): { r: RegionInUse; l?: RegionList; refresh?: Refresh }[] => {
      const l = lists.find((x) => x.key === r.key);
      if (!l?.done) return [r.key, ...(l?.was ?? [])].some((k) => had.has(k)) ? [] : [{ r, ...(l ? { l } : {}) }];
      const refresh = refreshDue(l, tasks.filter((t) => isOfRegion(t, r.key, l)));
      return refresh ? [{ r, l, refresh }] : [];
    })
    .sort((a, b) => Number(!!a.refresh) - Number(!!b.refresh) || houses(b.r.places) - houses(a.r.places) || b.r.places.length - a.r.places.length || a.r.key.localeCompare(b.r.key))
    .map(({ r, l, refresh }) => createRegionTask(tree, r, l, [...r.places].sort((a, b) => count.get(b)! - count.get(a)!), refresh ? { refresh } : {}).id);
}

/**
 * A region's task done at another device: what was found came back into the list, that it is whole is told by the task
 * alone — its list, or its part, holds from now on as if it was closed here, the houses on or off. (Kinds not said yet:
 * looked for again.)
 */
export function settleHandedRegions(tree: Tree): void {
  const handed = tree.list<Task>("task").filter((t) => !t.retracted && t.state === "done" && t.handovers?.length && regionOfTask(t) !== undefined);
  for (const l of handed.length ? regionLists(tree) : []) {
    const last = tree.list<Task>("task").filter((t) => !t.retracted && isOfRegion(t, l.key, l)).sort((a, b) => a.created.localeCompare(b.created)).at(-1);
    if (last && handed.includes(last) && (!l.done || l.done < last.created.slice(0, 10)) && !kindsLacking(l.key, l).length) regionTaskDone(tree, last);
  }
}

const shortly = (s: string): string => ((c) => (c.length > 90 ? `${c.slice(0, 89).join("").trimEnd()}…` : s))([...s]);

/** A region's task, made: its list whole, or the part of it that is renewed. */
function createRegionTask(tree: Tree, r: RegionInUse, list: RegionList | undefined, places: string[], more: Pick<Task, "refresh" | "asked" | "queueAt">): Task {
  const lang = tree.lang;
  const region = list?.name ?? regionName(r, lang);
  const part = more.refresh;
  const gaps = (list?.gaps ?? []).filter((g) => part?.gaps?.includes(g.id));
  const gapPlaces = gaps.flatMap((g) => g.place ?? []);
  // the parts in words: read by the person, and where the task goes to another device (its fields do not)
  const gapNames = gaps.slice(0, SAID_MAX).map((g) => gapSaid(tree, g, false));
  const shipped = new Map(shippedSources(r.key).map((x) => [x.item.id, printOf(x.item)]));
  const sources = (is: (x: { print?: string; own?: string }) => boolean) =>
    regionRows(r.key, list).rows
      .filter((x) => is({ print: x.shipped && shipped.get(x.id), own: x.shipped ? list?.sources.find((s) => s.of === x.id)?.id : x.id }))
      .slice(0, SAID_MAX)
      .map((x) => shortly(x.what))
      .join("; ");
  const why = part
    ? [
        part.shipped?.length ? phrase(lang, "house.region.refresh.shipped", { what: sources((x) => !!x.print && part.shipped!.includes(x.print)) }) : undefined,
        part.gone?.length ? phrase(lang, "house.region.refresh.gone", { what: sources((x) => part.gone!.includes(x.own ?? "")) }) : undefined,
        part.gaps?.length ? phrase(lang, "house.region.refresh.gaps", { what: gapNames.join("; ") }) : undefined,
        phrase(lang, "house.region.refresh.why"),
      ].filter(Boolean).join(" ")
    : phrase(lang, "house.region.why");
  return create<Task>(
    tree,
    "task",
    {
      level: HOUSE_LEVEL,
      priority: 1,
      subject: [...new Set([...gapPlaces, ...places])].slice(0, PLACES_MAX),
      state: "open",
      what: phrase(lang, part ? "house.region.refresh.what" : "house.region.what", { region }).slice(0, 200),
      where: [phrase(lang, "house.region.where", { region })],
      why: why.slice(0, 1000),
      doneWhen: phrase(lang, part ? "house.region.refresh.done" : "house.region.done", { region: r.key }).slice(0, 500),
      origin: regionOrigin(r.key),
      ...more,
    },
    (id) => `+${id} task "sources of the houses in ${r.key}${part ? ", a part renewed" : ""}" (houses)${more.asked ? ": the person's word" : ""}`,
  );
}

/**
 * What of a list already made is to be looked for again (spec 209 K4.1–K4.4), undefined: nothing. The shipped sources
 * that are new or say something else than when it was made (one the person left out is none); its sources gone after days
 * without an answer; the gaps not looked for yet. A reason a task of the region was made for within REFRESH_DAYS waits;
 * what a dropped task was made for is answered and never comes again by itself. A task alive: nothing.
 */
export function refreshDue(list: RegionList, tasks: Task[]): Refresh | undefined {
  if (!list.done || tasks.some((t) => LIVE.has(t.state))) return undefined;
  const made = tasks.filter((t) => t.refresh);
  const at = Date.parse(now());
  const waits = (k: Reason) => made.some((t) => t.refresh![k]?.length && at - Date.parse(t.created) < REFRESH_DAYS * DAY);
  const dropped = made.filter((t) => t.state === "dropped");
  const out: Refresh = {};
  if (!waits("shipped")) {
    const base = new Set(list.base ?? []);
    const left = new Set(list.sources.filter((s) => s.of && s.off).map((s) => s.of));
    const changed = shippedSources(list.key).filter((x) => !left.has(x.item.id)).map((x) => printOf(x.item)).filter((p) => !base.has(p) && !dropped.some((t) => t.refresh!.shipped?.includes(p)));
    if (changed.length) out.shipped = changed;
  }
  if (!waits("gone")) {
    const gone = list.sources.filter((s) => s.gone && s.failed?.length && !s.off && !dropped.some((t) => t.refresh!.gone?.includes(s.id) && t.created.slice(0, 10) >= s.gone!)).map((s) => s.id);
    if (gone.length) out.gone = gone;
  }
  if (!waits("gaps")) {
    const gaps = (list.gaps ?? []).filter((g) => !g.seen && !dropped.some((t) => t.refresh!.gaps?.includes(g.id))).map((g) => g.id);
    if (gaps.length) out.gaps = gaps;
  }
  return Object.keys(out).length ? out : undefined;
}

/** The municipalities with houses of the research (a place record), each with how many: of the tree's facts too, houses on or off. */
export function townsOf(rows: HouseRow[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of rows) if (r.place.id) out.set(r.place.id, (out.get(r.place.id) ?? 0) + 1);
  return out;
}

/** The regions of every house with a municipality, of the tree's facts too (strom house sources, /status houses.regions). */
export const regionsNow = (tree: Tree, rows: HouseRow[] = houseRows(tree)): ReturnType<typeof regionStates> => regionStates(tree, townsOf(rows));

/** At most this many regions one /status names, and one request of the app asks for. */
export const REGIONS_MAX = 200;
/** The name of a region over the bridge, at most this long. */
const NAME_MAX = 80;

/** A region as the app reads it (/status houses.regions items). */
export interface BridgeRegion {
  key: string;
  name: string;
  houses: number;
  towns: number;
  /** found: its list made; none: neither made nor asked for; queued, running: its task waits, is at work. */
  state: RegionState["state"];
  /** What holds while there is no list of its own: strom's own list of the region, or the general guide. */
  base: "list" | "guide";
  /** The day its list was made last, kept while it is looked for again. */
  at?: string;
  refreshing?: true;
  failed?: true;
  /** How many sources of its list hold, shipped and own: none left out, none gone (spec 210, feature house.sources). */
  sources: number;
}

/** A region as the app reads it, of its state and what its list holds. */
export const bridgeRegion = (r: RegionState, part: RegionSourcesPart): BridgeRegion => ({
  key: r.key,
  name: [...r.name].slice(0, NAME_MAX).join(""),
  houses: r.houses,
  towns: r.places.length,
  state: r.state,
  base: r.shipped ? "list" : "guide",
  ...(r.done ? { at: r.done } : {}),
  ...(r.refreshing ? { refreshing: true as const } : {}),
  ...(r.failed ? { failed: true as const } : {}),
  sources: validSources(part.sources),
});

/**
 * /status houses.regions (spec 209 K5.1, feature house.regions): the regions the houses of the research lie in, the one
 * with the most houses first; unknown — the houses and municipalities whose region is not known for sure; estimate — what
 * one region takes here (usd only once measured); rev — another whenever any of it or anything of a list changes. The
 * houses on or off.
 */
export function regionsBridge(tree: Tree, rows: HouseRow[] = houseRows(tree)): { rev: string; items: BridgeRegion[]; unknown: { houses: number; towns: number }; estimate: { minutes: number; usd?: number; measured: boolean } } {
  const { regions, unsure } = regionsNow(tree, rows);
  const lists = regionLists(tree);
  const revs: string[] = [];
  const items = regions.filter((r) => r.houses > 0).slice(0, REGIONS_MAX).map((r): BridgeRegion => {
    const part = regionSourcesPart(r.key, lists.find((l) => l.key === r.key), tree);
    revs.push(part.rev);
    return bridgeRegion(r, part);
  });
  const said = { items, unknown: { houses: unsure.reduce((n, u) => n + u.houses, 0), towns: unsure.length }, estimate: regionEstimate(tree) };
  return { rev: crypto.createHash("sha256").update(JSON.stringify([said, revs])).digest("hex").slice(0, 16), ...said };
}

/** The list of sources of one region as the app reads it (GET /houses/sources); none: no region the houses lie in. */
export function regionSourcesOf(tree: Tree, key: string): ReturnType<typeof regionSourcesView> | undefined {
  const r = regionsNow(tree).regions.find((x) => x.key === key && x.houses > 0);
  if (!r) return undefined;
  const list = regionLists(tree).find((l) => l.key === key);
  return regionSourcesView(bridgeRegion(r, regionSourcesPart(key, list, tree)), list, tree);
}

/**
 * The person has the sources of regions looked for (spec 209 K5.2, K5.3; strom house sources find, the Strom app's
 * POST /houses/regions): of each one task for its list whole, on top of the queue in the order given — the houses on or
 * off, no agent started, no wait of REFRESH_DAYS. A task of it alive: no second one, that one comes first.
 */
export function askRegions(tree: Tree, regions: RegionState[]): { queued: string[]; alive: string[]; tasks: string[] } {
  return tree.withTreeLock(() => {
    const out = { queued: [] as string[], alive: [] as string[], tasks: [] as string[] };
    const lists = regionLists(tree);
    const among = regionsAmong(tree, regions.flatMap((r) => r.places), lists).regions;
    const t0 = Date.parse(now());
    // the last asked comes first: the times go down, so they come in the order given
    regions.forEach((s, n) => {
      const list = lists.find((l) => l.key === s.key);
      const at = new Date(t0 - n).toISOString();
      const top = { asked: at, queueAt: { do: "next" as const, at } };
      const live = tree.list<Task>("task").find((t) => !t.retracted && LIVE.has(t.state) && isOfRegion(t, s.key, list));
      if (live) {
        if (live.state === "open" || live.state === "parked") update<Task>(tree, live.id, "task", (t) => ({ ...t, state: "open" as const, ...top }), { op: "task.order", summary: `${live.id} asked by the person: next` });
        out.alive.push(s.key);
        out.tasks.push(live.id);
        return;
      }
      out.tasks.push(createRegionTask(tree, among.get(s.key)!, list, s.places, top).id);
      out.queued.push(s.key);
    });
    return out;
  });
}

/** What a region's list still lacks before an agent closes its task done: a kind nothing is said of (K1.2). */
export function regionLacks(tree: Tree, key: string): string[] {
  return kindsLacking(key, listOf(tree, key)).map((k) => `${k} (${REGION_KIND_SAID[k]}): a source, or that there is none — strom house sources add --region ${key} --kind ${k} --what "…" --url <…>, or --kind ${k} --none --what "<where it was looked for>"`);
}

/** Is a region's key a whole country whose regions strom does not know: what a municipality recorded by its country alone gives? */
const countryAlone = (key: string): boolean => isCountryWide({ key, country: key.toUpperCase() }) && /^[a-z]{2}$/u.test(key) && !sourceUnits().some((u) => u.key === key);

/**
 * The regions a task of a whole country went over to: each of its municipalities has its region in its record since, and
 * none of the research is left in the country alone. Undefined: the task makes the country's list, as any other.
 */
export function regionsSettled(tree: Tree, t: Task): RegionState[] | undefined {
  const key = regionOfTask(t);
  if (!key || t.refresh || !countryAlone(key) || !t.subject.length || listOf(tree, key)?.sources.length) return undefined;
  const { regions, unsure } = regionsAmong(tree, new Set([...t.subject, ...houseTowns(tree)]));
  if (regions.has(key) || unsure.some((u) => t.subject.includes(u.place))) return undefined;
  return regionStates(tree, new Map([...regions.values()].filter((r) => r.places.some((p) => t.subject.includes(p))).flatMap((r) => r.places.map((p) => [p, 1] as const)))).regions;
}

/** A region's task closed done: its list holds, with the day and what strom shipped then. */
export function regionTaskDone(tree: Tree, t: Task): void {
  const key = regionOfTask(t);
  if (!key || tree.dryRun) return;
  const settled = regionsSettled(tree, t);
  if (settled) {
    // the person asked for them: what they asked is looked for in the regions (else made as any region's, the houses on)
    const left = t.asked ? settled.filter((r) => r.state !== "found") : [];
    if (left.length) askRegions(tree, left);
    return;
  }
  const list = listOf(tree, key);
  finishRegion(tree, list ? { ...(sourceUnits().find((u) => u.key === list.key) ?? {}), key: list.key, name: list.name, ...(list.country ? { country: list.country } : {}) } : findRegion(tree, key), t.refresh);
}

/** Whether a region's task renews a part of a list made (its list gone from the research meanwhile: the list whole). */
export const regionPartOnly = (tree: Tree, t: Task): boolean => !!t.refresh && !!listOf(tree, regionOfTask(t) ?? "")?.done;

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
  if (t.refresh && list && regionPartOnly(tree, t)) return refreshBrief(tree, t.refresh, list, places);
  return [
    `## The region ${at} (${name}): the sources of the history of its houses`,
    ...(places.length ? [`its municipalities in the research: ${places.map((p) => `${p.id} ${p.names[0]?.name ?? ""}`.trim()).join(", ")}`] : []),
    ...(countryAlone(at) && !list?.sources.length ? [`${at} is a whole country: the records of these municipalities name no region of it. First the region of each, from its point or a source, never a guess: ${settleRegion(undefined, `"state:<region>"`)}. Each settled: close this task without a list, strom makes the region's own. Only where one cannot be told, or the country has no regions, the list is made here.`] : []),
    shipped ? "the list so far — strom ships it, for this research it is checked, corrected and completed here:" : "strom ships no source of this region: its list is made here from nothing.",
    ...regionListLines(tree, at),
    ...(others.length ? [`lists of the same country the research has: ${others.map((l) => `${l.key} ${l.name}`).join(", ")} — should ${at} be one of them under another name: strom house sources region ${at} --same-as <key>, then close`] : []),
    ...(unit ? [] : [`its name as the person is told it, in the research language, if "${name}" is not: strom house sources region ${at} --name "…"`]),
  ].join("\n");
}

/** The section of a task that renews a part of a list (spec 209 K4): what of it changed, then the list as it holds. */
function refreshBrief(tree: Tree, part: Refresh, list: RegionList, places: Place[]): string {
  const shipped = shippedSources(list.key).filter((x) => part.shipped?.includes(printOf(x.item))).map((x) => x.item.id);
  const gone = list.sources.filter((s) => part.gone?.includes(s.id)).map((s) => s.of ?? s.id);
  const gaps = (list.gaps ?? []).filter((g) => part.gaps?.includes(g.id));
  return [
    `## The region ${list.key} (${list.name}): a part of its list of sources, renewed`,
    ...(places.length ? [`its municipalities in the research: ${places.map((p) => `${p.id} ${p.names[0]?.name ?? ""}`.trim()).join(", ")}`] : []),
    "Only this is looked for, the rest of the list stays as it is and holds meanwhile:",
    ...(shipped.length ? [`  - what strom ships of the region changed: ${shipped.join(", ")} — each opened and marked, or corrected`] : []),
    ...(gone.length ? [`  - no answer any more: ${gone.join(", ")} — where it moved to (its new address), else another source of the kind, else that there is none`] : []),
    ...gaps.map((g) => `  - not covered: ${gapSaid(tree, g)}${g.why ? ` — ${g.why}` : ""}: a source that covers it, of the kinds missed; nothing found: said in the close`),
    `the list whole, made ${list.done}:`,
    ...regionListLines(tree, list.key),
  ].join("\n");
}
