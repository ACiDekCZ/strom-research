// The text of a record a full-text search reads (strom find; strom query counts the people who have a word only there).

import type { AnyRecord } from "./model.ts";
import { OWN_NOTE } from "./ownnote.ts";

/** What was taken back or replaced (spec 016), kept for the history, and the person's own note of a line: never searched — at any depth of a record. */
const NOT_SEARCHED = new Set(["retractedNames", "retractedNotes", "retractedStories", "edits", "noteEdits", OWN_NOTE]);

/** One text of a record and the field it stands in (strom find says where it found a word: name, note, story…). */
export interface SearchField {
  field: string;
  text: string;
}

/** The value of an attribute fact named for what it is (GEDCOM tags of a person's or a family's facts). */
const VALUE_OF: Record<string, string> = {
  OCCU: "occupation",
  RELI: "religion",
  EDUC: "education",
  NATI: "nationality",
  TITL: "title",
  RESI: "residence",
  CAST: "caste",
  DSCR: "description",
  PROP: "property",
  FACT: "fact",
};

/** Keys that say nothing by themselves (a note's text, a fact's value): the field is named by what holds them. */
const GENERIC = new Set(["text", "value"]);

/** The field a text stands in, by the keys leading to it (and the kind of the fact it belongs to). */
function fieldOf(keys: readonly string[], kind: string | undefined): string {
  const top = keys[0] ?? "";
  const last = keys[keys.length - 1] ?? top;
  if (keys.includes("story")) return "story";
  // a house's history: its events, holders and residents (the app opens the house at its history for each)
  if (top === "timeline") return "timeline";
  if ((top === "holders" || top === "residents") && keys.length > 1) return top.slice(0, -1);
  if (top === "names") return "name";
  if (keys.includes("citations")) return "citation";
  if (top === "notes" || last === "note") return "note";
  if (top === "events" && keys.length > 1) {
    if (last === "value") return (kind && VALUE_OF[kind.toUpperCase()]) ?? "fact";
    if (keys.includes("participants")) return "participant";
    return last;
  }
  if (keys.length > 1 && GENERIC.has(last)) {
    const holder = keys[keys.length - 2]!;
    // an item of a list named by the list ("timeline" stays, "holders" → "holder")
    return holder.length > 4 && holder.endsWith("s") ? holder.slice(0, -1) : holder;
  }
  return last;
}

/** Every text of a record with its field, in the order of the record: what taken back or replaced left out. */
export function searchFields(r: AnyRecord): SearchField[] {
  const out: SearchField[] = [];
  const add = (v: unknown, keys: string[], kind: string | undefined) => {
    if (typeof v === "string") out.push({ field: fieldOf(keys, kind), text: v });
    else if (Array.isArray(v)) for (const x of v) add(x, keys, kind);
    else if (v && typeof v === "object" && keys.length === 1 && keys[0] === "names" && ("given" in v || "surname" in v)) {
      // a person's name as one text: "Jan Novák" found as written, and said whole
      const { given, surname, ...more } = v as { given?: unknown; surname?: unknown };
      const whole = [given, surname].filter((x): x is string => typeof x === "string" && x.trim() !== "").join(" ");
      if (whole) out.push({ field: "name", text: whole });
      for (const [k, x] of Object.entries(more)) if (!NOT_SEARCHED.has(k)) add(x, [...keys, k], kind);
    } else if (v && typeof v === "object") {
      const own = keys[0] === "events" && typeof (v as { kind?: unknown }).kind === "string" && keys.length === 1 ? (v as { kind: string }).kind : kind;
      for (const [k, x] of Object.entries(v)) if (!NOT_SEARCHED.has(k)) add(x, [...keys, k], own);
    }
  };
  const { id: _i, type: _t, created: _c, updated: _u, ...rest } = r as unknown as Record<string, unknown>;
  // a person's titles ("Ing.", "ml.") are never searched as their name — the Strom app finds nobody by them either
  if (r.type === "person") rest.names = r.names.map(({ prefix: _p, suffix: _s, ...n }) => n);
  for (const [k, x] of Object.entries(rest)) if (!NOT_SEARCHED.has(k)) add(x, [k], undefined);
  return out;
}

/** Searchable text of a record: every string of it, its parts apart (\u0001). */
export function searchText(r: AnyRecord): string {
  return searchFields(r)
    .map((f) => f.text)
    .join(" \u0001 ");
}
