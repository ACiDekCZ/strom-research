// The occupation column of a form said of a child (D15a, 1211): a home certificate of 1948 gives a six-year-old "v
// domácnosti" (at home) in its column of occupations — no occupation of the child's, only what the form's column holds.
// Written as a fact OCCU it stands in the Strom app's card in the place of the occupation the person had later. Of a
// person certainly under CHILD_YEARS at the date of the record (their birth known, the fact's date or its record's
// known), what such a column says — at home, child, none, pupil, in any language of assets/terms/not-occupations.json —
// is never a fact OCCU: strom event add refuses it (the words stay in the record's transcript), and strom fixes
// child-occupations finds those written before (core/childoccupationfix.ts). An adult's ("a woman in the household")
// is a value like any other; an age not known lets it pass.

import { readAsset } from "./assets.ts";
import { dateMonths } from "./gdate.ts";
import { birthEvent } from "./people.ts";
import { foldText } from "./text.ts";
import type { Citation, Event, Person, Source } from "./model.ts";
import type { Tree } from "./tree.ts";

/** Under this age at the date of the record a column of occupations says no occupation of the person's. */
export const CHILD_YEARS = 15;

const WORD_SPLIT = /[^\p{L}\p{M}\p{N}]+/u;
const words = (text: string): string[] => foldText(text.normalize("NFC")).split(WORD_SPLIT).filter(Boolean);

let forms: string[][] | undefined;

/** The forms of every language, each as its folded words (a list that cannot be read: none, nothing refused). */
function notOccupationForms(): string[][] {
  if (forms) return forms;
  let file: { forms?: Record<string, unknown> } = {};
  try {
    file = JSON.parse(readAsset("terms", "not-occupations.json") ?? "{}") as typeof file;
  } catch {
    file = {};
  }
  const out: string[][] = [];
  for (const list of Object.values(file.forms ?? {})) if (Array.isArray(list)) for (const f of list) if (typeof f === "string" && words(f).length) out.push(words(f));
  forms = out;
  return forms;
}

/**
 * Whether a value of an occupation column says no occupation (at home, child, none, pupil): its words begin with the
 * words of a form of the list, whole words, folded ("Žák obecné školy", "v dom.", "im Haushalt", "w domu").
 */
export function notAnOccupation(value: string | undefined): boolean {
  const w = words(value ?? "");
  if (!w.length) return false;
  return notOccupationForms().some((f) => f.length <= w.length && f.every((x, i) => w[i] === x));
}

/** The date a fact is of: its own, else the date of the first record it cites that has one. */
export function factDate(tree: Tree, date: string | undefined, citations: readonly Citation[] | undefined): string | undefined {
  if (date?.trim()) return date;
  for (const c of citations ?? []) {
    const s = tree.get<Source>(c.source);
    if (s && s.type === "source" && s.date?.trim()) return s.date;
  }
  return undefined;
}

/**
 * The person's age at a date in whole years, where both are known and the person is certainly under CHILD_YEARS then
 * (read as loosely as each date is written: the latest the date may mean against the earliest the birth may) — else
 * undefined (an age not known, or one that may be CHILD_YEARS or more).
 */
export function childAgeAt(person: Person, date: string | undefined): number | undefined {
  const born = dateMonths(birthEvent(person)?.date);
  const at = dateMonths(date);
  if (!born || !at) return undefined;
  if (at.max - born.min >= CHILD_YEARS * 12 || at.max < born.min) return undefined;
  return Math.max(0, Math.floor((at.max - born.min) / 12));
}

/**
 * A fact OCCU that is a child's column of a form: its value says no occupation, and the person is certainly under
 * CHILD_YEARS at its date (its own, else its record's). The age in years, else undefined.
 */
export function childOccupation(tree: Tree, person: Person, fact: Pick<Event, "kind" | "value" | "date" | "citations">): number | undefined {
  if (fact.kind !== "OCCU" || !notAnOccupation(fact.value)) return undefined;
  return childAgeAt(person, factDate(tree, fact.date, fact.citations));
}
