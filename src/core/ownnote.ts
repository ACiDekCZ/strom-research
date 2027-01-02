// The person's own note of a line of research (Research.ownNote; Milan, 30 Dec 2026: "why I started it"): written and
// read by the person alone — the Strom app, their terminal. No agent is told it: neither the brief nor the output of a
// command an agent runs (withoutOwnNote), and none writes it. It never leaves the research: not in a GEDCOM file, nor in a
// task handed over (core/handfields.ts), nor does strom find look in it.

/** The most of a note: a few paragraphs. */
export const OWN_NOTE_MAX = 2000;

/** The name of the field, in the record and in every JSON output of it. */
export const OWN_NOTE = "ownNote";

/** A note as it is kept: composed, its ends trimmed, line ends one kind; empty: none. */
export function ownNoteOf(text: string): string | undefined {
  return text.normalize("NFC").replace(/\r\n?/gu, "\n").trim() || undefined;
}

/** A command's data as an agent gets it: the same without the person's own notes (the common case costs one search). */
export function withoutOwnNote(json: string): string {
  if (!json.includes(`"${OWN_NOTE}"`)) return json;
  return JSON.stringify(JSON.parse(json), (key, value) => (key === OWN_NOTE ? undefined : value));
}
