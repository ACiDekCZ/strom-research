// Files shipped with strom (method pack, templates). They live in assets/
// next to src/ and dist/, so the same relative path works from both.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "assets");

export function assetPath(...parts: string[]): string {
  return path.join(ROOT, ...parts);
}

const cache = new Map<string, string>();

export function readAsset(...parts: string[]): string | undefined {
  const file = assetPath(...parts);
  if (cache.has(file)) return cache.get(file);
  try {
    const text = fs.readFileSync(file, "utf8");
    cache.set(file, text);
    return text;
  } catch {
    return undefined;
  }
}

/** The pages of the method each level is given, besides the core and its own page. */
export const METHOD_PAGES: Record<string, string[]> = {
  link: ["recording.md", "reading.md"],
  verify: ["recording.md", "reading.md"],
  enrich: ["recording.md", "reading.md"],
  intake: ["reading.md"],
  links: [],
  house: [],
  regions: [],
};

/**
 * The method of a task of houses (spec 145 T5), whatever its level: the house's own page first (house.md, the level's
 * page), the core's parts marked for it, the pages of recording and reading a line away (strom guide reading).
 */
export const METHOD_HOUSE = "house";

/**
 * The method of a task that links hypotheses to the tree (origin hypothesis:links), whatever its level: it reads no
 * records — the core's parts marked for it, no page of a level.
 */
export const METHOD_LINKS = "links";

/**
 * The method of a task finding people and houses on photos (origin regions, spec 188), whatever its level: its own
 * page (regions.md) and the core's few unmarked lines — it reads no records and writes only proposals of frames.
 */
export const METHOD_REGIONS = "regions";

/**
 * What a part of the method may be given for besides the level: a record set of the brief comes through a connector
 * (`connector`), one that fetches a part of an image sharper (`part`), one of them has none (`no-connector`: build one),
 * or the user saves one's images by hand (`by-hand`: the archive allows no automation, or its connector only finds
 * books) — a brief that names no record set has them all.
 */
export const METHOD_CONDITIONS = ["connector", "part", "no-connector", "by-hand"] as const;
export type MethodCondition = (typeof METHOD_CONDITIONS)[number];

/**
 * Conditions of census records (spec 106), held with a level or without one: `census` — the brief of a census task
 * while census records are on (their page, census.md); `census-off` — census records off (the agent may propose them
 * once). Never given both.
 */
export const CENSUS_CONDITIONS = ["census", "census-off"] as const;

/**
 * Conditions of the tasks of houses (spec 030), each giving the method's page of houses (house.md) besides the level's,
 * with its own part: `house-takeover` — a research of a house the person made, taken over (origin house:import:);
 * `house-town` — a municipality's skeleton (origin house:town:); `house-research` — a house's research (origin house:);
 * `house-look` — a house's look after its research (origin house:look:, spec 145 T1); `house-unread` — a municipality's
 * skeleton or a house's research whose brief names claims taken over unread (spec 145 T7: how to read them);
 * `house-region` — the sources of a region's houses (origin house-region:, spec 209); `house-region-refresh` — a part of
 * its list renewed (Task.refresh).
 */
export const HOUSE_CONDITIONS = ["house-takeover", "house-town", "house-research", "house-look", "house-unread", "house-family", "house-reread", "house-region", "house-region-refresh"] as const;
export type HouseCondition = (typeof HOUSE_CONDITIONS)[number];
/**
 * The parts of the method of writing a story that are a house's (spec 145 T4: the task story:house:<A…>) or a person's
 * and a couple's (every other story) — narrate.md alone, house.md is a house's research.
 */
export const STORY_CONDITIONS = ["house-story", "person-story"] as const;
/** An intake task whose photos get the frames of their people and houses too (Task.regions, spec 199): its part of intake.md. */
export const FRAMES_CONDITION = "frames";
const CONDITIONS: readonly string[] = [...METHOD_CONDITIONS, FRAMES_CONDITION, ...CENSUS_CONDITIONS, ...HOUSE_CONDITIONS, ...STORY_CONDITIONS];

const MARK = /^<!-- for ([^>]*?) -->$/u;
const END = "<!-- end -->";

/**
 * The parts of one page of the method a level is given. A part a level does not use is marked on its page —
 * `<!-- for link verify … -->` … `<!-- end -->` — with the levels it is for and, besides, the conditions it needs
 * (any one of them). Unmarked text is everyone's; marks do not nest. With no level, the whole page but what is for a
 * task linking hypotheses alone (METHOD_LINKS).
 */
export function methodPage(text: string, level: string | undefined, conditions: readonly string[] = []): string {
  const out: string[] = [];
  let keep = true;
  for (const line of text.split("\n")) {
    const mark = MARK.exec(line);
    if (mark) {
      const words = mark[1]!.trim().split(/\s+/u);
      const levels = words.filter((w) => !CONDITIONS.includes(w));
      const when = words.filter((w) => CONDITIONS.includes(w));
      // census records on or off: held with no level too
      const census = when.filter((w) => (CENSUS_CONDITIONS as readonly string[]).includes(w));
      const held = !census.length || census.some((w) => conditions.includes(w));
      // no level (a brief with no task): the whole page, but the part of a task linking hypotheses
      // a person's story (person-story) is every story but a house's: held unless the brief says house-story
      const has = (w: string) => conditions.includes(w) || (w === "person-story" && !conditions.includes("house-story"));
      keep = !level ? held && (!levels.length || levels.some((l) => l !== METHOD_LINKS)) : ((!levels.length || levels.includes(level)) && (!when.length || when.some(has)) && held);
      continue;
    }
    if (line === END) {
      keep = true;
      continue;
    }
    if (keep) out.push(line);
  }
  return out.join("\n");
}

/** The condition of a task taking over the research of a house the person made (origin house:import:, spec 030). */
export const HOUSE_TAKEOVER: HouseCondition = "house-takeover";

/** Method text for a task level: the core plus the level's own page and the pages it works by (a census task's: census.md, a task of houses: house.md, the person's instruction: instruction.md), each with the parts the level uses. */
export function methodFor(level: string | undefined, conditions: readonly string[] = []): string {
  // a census task while census records are on: their page too (spec 106)
  const pages = [...new Set(["core.md", ...(level ? [...(level === METHOD_LINKS ? [] : [`${level}.md`]), ...(METHOD_PAGES[level] ?? [])] : []), ...(conditions.includes("census") ? ["census.md"] : []), ...(conditions.some((c) => (HOUSE_CONDITIONS as readonly string[]).includes(c)) ? ["house.md"] : []), ...(conditions.includes("instruction") ? ["instruction.md"] : [])])];
  return pages.map((p) => readAsset("method", p)).filter((t): t is string => !!t).map((t) => methodPage(t, level, conditions)).join("\n");
}
