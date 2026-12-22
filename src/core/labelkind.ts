// The kind of fact an event of its own (EVEN + TYPE) names by its label: "Census", "Sčítání lidu", "Volkszählung" …

import { EVENT_KINDS } from "./model.ts";
import { foldText } from "./text.ts";
import { LABELS, labels, type LabelKey } from "../gedcom/labels.ts";
import { UI, ui, type UIKey } from "../cli/ui.ts";

const fold = (s: string | undefined) => (s ? foldText(s).replace(/\s+/g, " ").trim() : "");
/** Christening and baptism are one fact here, as in the import. */
const kindOf = (k: string) => (k === "CHR" ? "BAPM" : k);

/** The words a fact's label may name a kind of fact by (EVEN + TYPE): its tag, its name, the app's and strom's words for it. */
let labelKinds: Map<string, string> | undefined;
export function kindOfLabel(label: string | undefined): string | undefined {
  if (!labelKinds) {
    const m = new Map<string, string>();
    const set = (word: string, kind: string) => {
      const k = fold(word);
      if (k && !m.has(k)) m.set(k, kindOf(kind));
    };
    for (const [kind, name] of Object.entries(EVENT_KINDS)) {
      if (kind === "EVEN") continue;
      set(kind, kind);
      set(name, kind);
      for (const lang of ["en", "cs", "de", "pl", "sk"]) {
        if (`ui.ev.${kind}` in UI) set(ui(lang, `ui.ev.${kind}` as UIKey), kind);
        if (kind in LABELS.en) set(labels(lang)(kind as LabelKey), kind);
      }
    }
    labelKinds = m;
  }
  return label ? labelKinds.get(fold(label)) : undefined;
}

/** A census of a person: `CENS`, or an event of its own whose label names a census ("Sčítání lidu", written so by hand). */
export const isCensus = (e: { kind: string; label?: string | undefined }): boolean => e.kind === "CENS" || (e.kind === "EVEN" && kindOfLabel(e.label) === "CENS");

/**
 * The Strom app's words for what it adds of its own (its gedcomNotes in each language it runs in: en, cs, de, pl), as
 * it writes them — the TYPE of an EVEN comes back in the language the app ran in when it read our file:
 * - altBirth, altDeath ("Birth (alternative record)"): a second birth or death of ours as an event of its own;
 * - birthRecord, deathRecord ("Birth record"): its entry of a birth, a death, carrying the people of the entry.
 * A language the app adds goes here with all four.
 */
export const APP_WORDS: Record<"altBirth" | "altDeath" | "birthRecord" | "deathRecord", readonly string[]> = {
  altBirth: ["Birth (alternative record)", "Narození (alternativní záznam)", "Geburt (alternativer Eintrag)", "Urodzenie (alternatywny zapis)"],
  altDeath: ["Death (alternative record)", "Úmrtí (alternativní záznam)", "Tod (alternativer Eintrag)", "Zgon (alternatywny zapis)"],
  birthRecord: ["Birth record", "Zápis o narození", "Geburtseintrag", "Akt urodzenia"],
  deathRecord: ["Death record", "Zápis o úmrtí", "Sterbeeintrag", "Akt zgonu"],
};

let altWords: Map<string, "BIRT" | "DEAT"> | undefined;

/**
 * An alternative record of the birth or the death (spec 196 K1.1): an event of its own named as the Strom app names a
 * second birth or death (APP_WORDS altBirth, altDeath — in any of its languages, any case and accents) → BIRT, DEAT.
 */
export function altRecordOf(e: { kind: string; label?: string | undefined }): "BIRT" | "DEAT" | undefined {
  if (e.kind !== "EVEN" || !e.label) return undefined;
  altWords ??= new Map([...APP_WORDS.altBirth.map((w) => [fold(w), "BIRT"] as const), ...APP_WORDS.altDeath.map((w) => [fold(w), "DEAT"] as const)]);
  return altWords.get(fold(e.label));
}

/**
 * The names of an exhumation (spec 196 K5.1): GEDCOM has no tag for it — the Strom app writes 1 EVEN + 2 TYPE in its
 * language (en, cs, de, pl) and reads any of them, or the word exhumation, back; strom knows Slovak too.
 */
const EXHUMATION_WORDS: Record<string, string> = { en: "Exhumation", cs: "Exhumace", de: "Exhumierung", pl: "Ekshumacja", sk: "Exhumácia" };
const EXHUMATION = new Set(Object.values(EXHUMATION_WORDS).map(fold));

/** The label of an exhumation in the research's language (no word there: English) — for one the app's JSON names by its type. */
export const exhumationLabel = (lang: string): string => (Object.hasOwn(EXHUMATION_WORDS, lang) ? EXHUMATION_WORDS[lang]! : EXHUMATION_WORDS.en!);

/**
 * An exhumation: an event of its own whose label names one (EXHUMATION, any case and accents) — after a death by its
 * nature. "1 EVEN Exhumace" with no TYPE is one too (the import keeps the value as its label, and the app reads the
 * research's export of it as an exhumation — spec 196 §F, so the findings agree).
 */
export function isExhumation(e: { kind: string; label?: string | undefined; value?: string | undefined }): boolean {
  return e.kind === "EVEN" && !!e.label && EXHUMATION.has(fold(e.label));
}
