// The houses in the research's diary (spec 145 T11): the houses a session was about (its task's subject, a
// municipality's skeleton) and those it wrote to, and the items of a house it wrote — a number, the point, a holder, a
// resident, an event, the look, a map, what is only in a reading room, what is not known, what was gone through, what
// is only by hand; of a municipality its pictures and field names. Made of the operation logs like the rest of the
// diary: no AI, nothing written.
//
// Which item an operation wrote: its ID among the operation's targets (house.item, since 145 T11); an older strom named
// only the list ("A0001 +holder") — the items of that list written that day are paired with that day's operations of
// the list in their order (the item IDs grow as they are written).

import type { House, HouseSource, Place, Source, Task } from "./model.ts";
import type { Op, Tree } from "./tree.ts";
import { whereOfSource, type DiaryWhere } from "./diary.ts";
import { housesOfTask, streetText, townOfTask, townRecord, type HouseList } from "./houses.ts";

/** A house of a session or a day: its record (A…) and its name as the list of houses says it. */
export interface DiaryHouse {
  id: string;
  /** Its name when it has one, else its municipality and number ("Lhota 9"); a municipality's skeleton: its name. */
  name: string;
  /** A municipality's skeleton, not a house. */
  town?: true;
}

export const DIARY_HOUSE_KINDS = ["number", "location", "holder", "resident", "event", "look", "map", "archive-only", "unknown", "passed", "manual", "picture", "field-name"] as const;
export type DiaryHouseKind = (typeof DIARY_HOUSE_KINDS)[number];

/** An item of a house a session wrote. */
export interface DiaryHouseFact {
  /** The house (A…). */
  house: string;
  /** The house's name (DiaryHouse.name). */
  name: string;
  kind: DiaryHouseKind;
  /** The item's ID within the house ("h2"); none for its point and its look (one each). */
  item?: string;
  /** What it says, as written (a holder's name and years, an event's text, the look, what was gone through…). */
  text: string;
  /** An event's date as written ("1868-05"). */
  date?: string;
  /** The record it cites (its book, archive, page). */
  where?: DiaryWhere;
  /** The web address it cites or is (a map, a picture, a page gone through). */
  url?: string;
}

const LIST_KIND: Record<HouseList, DiaryHouseKind> = {
  numbers: "number",
  timeline: "event",
  holders: "holder",
  residents: "resident",
  maps: "map",
  passed: "passed",
  manual: "manual",
  unknown: "unknown",
  archiveOnly: "archive-only",
  pictures: "picture",
  fieldNames: "field-name",
  // a street's renaming or renumbering (spec 145 T17): a name of the municipality found, as a field name — no kind of
  // its own the Strom app would read as "unknown" (nothing found)
  streets: "field-name",
};

/** The list an older operation's summary names ("A0001 +holder"): the words strom house add writes. */
const WHAT_LIST: Record<string, HouseList> = {
  event: "timeline",
  holder: "holders",
  resident: "residents",
  number: "numbers",
  "gone through": "passed",
  "the list gone through": "passed",
  "by hand": "manual",
  "not known": "unknown",
  "look not known": "unknown",
  "reading room only": "archiveOnly",
  picture: "pictures",
  "field name": "fieldNames",
  street: "streets",
  map: "maps",
};

const HOUSE_ID = /^A\d{4,}$/u;
const ITEM_ID = /^[a-z]\d+$/u;
const LETTER_LIST = new Map<string, HouseList>(
  (Object.entries({ n: "numbers", e: "timeline", h: "holders", r: "residents", m: "maps", p: "passed", o: "manual", u: "unknown", a: "archiveOnly", i: "pictures", f: "fieldNames", s: "streets" }) as [string, HouseList][]),
);

const placeName = (p: Place | undefined): string => (p?.names[0]?.name ?? p?.id ?? "").normalize("NFC");

/** A house's name as the list of houses says it: its own name first, else its municipality and number. */
export function diaryHouseName(tree: Tree, h: House): string {
  const town = placeName(tree.get<Place>(h.place));
  if (h.town) return town;
  return (h.name ?? `${town} ${h.house}`.trim()).normalize("NFC");
}

/** A house as the diary gives it; none when it is no house (any more). */
export function diaryHouse(tree: Tree, id: string): DiaryHouse | undefined {
  const h = tree.get<House>(id);
  if (!h || h.type !== "house" || h.retracted) return undefined;
  return { id: h.id, name: diaryHouseName(tree, h), ...(h.town ? { town: true as const } : {}) };
}

/** The houses a task is about: its houses (A…), a municipality's skeleton's record. */
export function housesOfTaskRecords(tree: Tree, t: Task): string[] {
  const own = [...t.subject.filter((id) => HOUSE_ID.test(id)), ...housesOfTask(t)];
  const town = townOfTask(t);
  const rec = town ? townRecord(tree, town) : undefined;
  return [...new Set([...own, ...(rec ? [rec.id] : [])])];
}

/** An operation's key: the same operation read twice is one. */
const opKey = (o: Op): string => `${o.at} ${o.by} ${o.sig}`;

/**
 * The items each house.item operation of these logs wrote (by opKey): its target where it names one, else (an older
 * strom) the items of its list written that day, paired with that day's operations of the list in their order.
 */
export function houseItemsOfOps(tree: Tree, ops: readonly Op[]): Map<string, { list: HouseList; item: string }> {
  const out = new Map<string, { list: HouseList; item: string }>();
  const named = new Set<string>();
  // house, list, day → the older operations of it, in their order
  const older = new Map<string, Op[]>();
  for (const o of ops) {
    if (o.op !== "house.item" || !HOUSE_ID.test(o.targets[0] ?? "")) continue;
    const house = o.targets[0]!;
    const rest = o.summary.slice(house.length).trim();
    // "A0001 e1 event anew" (a replacement) names its item; a newer strom's target too
    const item = o.targets.find((x) => ITEM_ID.test(x)) ?? /^([a-z]\d+) .* anew$/u.exec(rest)?.[1];
    if (item) {
      const list = LETTER_LIST.get(item[0]!);
      if (list) out.set(opKey(o), { list, item });
      named.add(`${house} ${item}`);
      continue;
    }
    const what = /^\+(.+?)(?::.*)?$/u.exec(rest)?.[1];
    const list = what ? WHAT_LIST[what] : undefined;
    if (!list) continue;
    const key = `${house} ${list} ${o.at.slice(0, 10)}`;
    older.set(key, [...(older.get(key) ?? []), o]);
  }
  for (const [key, list] of older) {
    const [house, name, day] = key.split(" ") as [string, HouseList, string];
    const h = tree.get<House>(house);
    if (!h) continue;
    const num = (id: string) => Number(id.slice(1));
    const items = ((h[name] ?? []) as { id: string; at?: string; origin: string }[])
      .filter((x) => x.at === day && x.origin !== "user" && !named.has(`${house} ${x.id}`))
      .sort((a, b) => num(a.id) - num(b.id));
    const sorted = [...list].sort((a, b) => a.at.localeCompare(b.at));
    // more items than operations read (one of another log): the last ones are these operations'
    const from = Math.max(0, items.length - sorted.length);
    sorted.forEach((o, i) => {
      const it = items[from + i];
      if (it) out.set(opKey(o), { list: name, item: it.id });
    });
  }
  return out;
}

const span = (x: { from?: string; to?: string }): string => (x.from || x.to ? ` ${x.from ?? ""}–${x.to ?? ""}` : "");

function cites(tree: Tree, sources: HouseSource[] | undefined): Pick<DiaryHouseFact, "where" | "url"> {
  const s = sources?.find((x) => x.source && tree.get<Source>(x.source)?.type === "source");
  const src = s ? tree.get<Source>(s.source!) : undefined;
  const where = src ? whereOfSource(tree, src) : undefined;
  const url = sources?.find((x) => x.url)?.url;
  return {
    ...(where ? { where: { ...where, ...(!where.folio && s?.page ? { folio: s.page } : {}) } } : {}),
    ...(url ? { url } : {}),
  };
}

/** An item of a house as the diary gives it; none when it is gone. */
export function houseFactOf(tree: Tree, h: House, list: HouseList, item: string): DiaryHouseFact | undefined {
  const base = { house: h.id, name: diaryHouseName(tree, h), kind: LIST_KIND[list], item };
  const x = ((h[list] ?? []) as { id: string }[]).find((y) => y.id === item);
  if (!x) return undefined;
  const out = (text: string, more: Partial<DiaryHouseFact> = {}): DiaryHouseFact => ({ ...base, text: text.replace(/\s+/gu, " ").trim().normalize("NFC"), ...more });
  switch (list) {
    case "numbers": {
      const n = x as House["numbers"][number];
      return out(`${n.number}${span(n)}`, cites(tree, n.sources));
    }
    case "timeline": {
      const e = x as House["timeline"][number];
      return out(e.text, { ...(e.date ? { date: e.date } : {}), ...cites(tree, e.sources) });
    }
    case "holders":
    case "residents": {
      const p = x as House["holders"][number] | House["residents"][number];
      return out(`${p.name}${span(p)}`, cites(tree, p.sources));
    }
    case "maps": {
      const m = x as House["maps"][number];
      return out([m.label ?? m.kind, m.sheet ? `(${m.sheet})` : ""].filter(Boolean).join(" "), m.url ? { url: m.url } : {});
    }
    case "passed": {
      const p = x as House["passed"][number];
      const src = p.source ? tree.get<Source>(p.source) : undefined;
      return out(p.what, { ...(src?.type === "source" ? { where: whereOfSource(tree, src) } : {}), ...(p.url ? { url: p.url } : {}) });
    }
    case "manual": {
      const m = x as House["manual"][number];
      return out(m.what, m.url ? { url: m.url } : {});
    }
    case "unknown":
      return out((x as House["unknown"][number]).text);
    case "archiveOnly": {
      const a = x as House["archiveOnly"][number];
      return out([[a.archive, a.fond, a.signature].filter(Boolean).join(", "), a.what].filter(Boolean).join(" – "), a.url ? { url: a.url } : {});
    }
    case "pictures": {
      const p = x as NonNullable<House["pictures"]>[number];
      return out(p.shows, { url: p.url });
    }
    case "fieldNames": {
      const f = x as NonNullable<House["fieldNames"]>[number];
      return out(f.kind ? `${f.name} (${f.kind})` : f.name, f.url ? { url: f.url } : {});
    }
    case "streets": {
      const s = x as NonNullable<House["streets"]>[number];
      return out(streetText(s), s.url ? { url: s.url } : {});
    }
  }
}

/** The houses and their items a session's operations wrote (in their order, each once). */
export function houseWrites(tree: Tree, ops: readonly Op[], items: Map<string, { list: HouseList; item: string }>): { houses: string[]; facts: DiaryHouseFact[] } {
  const houses: string[] = [];
  const facts: DiaryHouseFact[] = [];
  const seen = new Set<string>();
  const add = (f: DiaryHouseFact | undefined) => {
    if (!f) return;
    const key = `${f.house} ${f.item ?? f.kind}`;
    if (seen.has(key)) return;
    seen.add(key);
    facts.push(f);
  };
  for (const o of ops) {
    const [first] = o.targets;
    if (!first || !HOUSE_ID.test(first) || !(o.op.startsWith("house.") || o.op === "story.set")) continue;
    const h = tree.get<House>(first);
    if (!h || h.type !== "house" || h.retracted) continue;
    if (!houses.includes(h.id)) houses.push(h.id);
    if (o.op === "house.item") {
      const it = items.get(opKey(o));
      if (it) add(houseFactOf(tree, h, it.list, it.item));
    } else if (o.op === "house.set") {
      const what = o.summary.slice(first.length).trim();
      if (what === "look" && h.look) {
        const url = h.look.images?.find((i) => i.url)?.url;
        add({ house: h.id, name: diaryHouseName(tree, h), kind: "look", text: h.look.text.replace(/\s+/gu, " ").trim().normalize("NFC"), ...(url ? { url } : {}) });
      } else if (what.startsWith("point ") && h.location)
        add({ house: h.id, name: diaryHouseName(tree, h), kind: "location", text: `${h.location.lat}, ${h.location.lon}`, ...cites(tree, h.location.sources) });
    }
  }
  return { houses, facts };
}

/** What of a house was found, not only gone through or said not known. */
export const houseFound = (f: DiaryHouseFact): boolean => f.kind !== "passed" && f.kind !== "unknown" && f.kind !== "manual";
