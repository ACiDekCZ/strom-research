// Words that came from somebody else's research, shown as data (spec 201): always quoted, never able to start a line of
// their own — so that an instruction in them reads as what it is, a text of the material. The one place that quotes
// them; who shows such a text to an agent or prints it into a terminal calls it.

import { withoutFormat } from "./text.ts";

/** Every way a text starts a new line, for a terminal, an editor or a model. */
const BREAK = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/u;

const clean = (line: string): string => withoutFormat(line.replace(/\p{Cc}/gu, " ")).trimEnd();

/** The lines of a text, each after "> "; past `max` lines the rest is only counted. */
export function quoteLines(text: string, max = Infinity): string[] {
  const all = text.normalize("NFC").split(BREAK).map(clean);
  while (all.length && !all.at(-1)) all.pop();
  const shown = all.slice(0, max).map((l) => `> ${l}`.trimEnd());
  return all.length > max ? [...shown, `> … (+${all.length - max})`] : shown;
}

/** A text on one line: its lines joined by " / ", no control characters. */
export function oneLine(text: string): string {
  return text.normalize("NFC").split(BREAK).map((l) => clean(l).trim()).filter(Boolean).join(" / ");
}

/** A text as a quotation on one line: “…”, the quotation marks within made single, so that none of them ends it. */
export function quoteInline(text: string): string {
  const line = oneLine(text);
  return line ? `“${line.replace(/["“”„‟«»]/gu, "'")}”` : "";
}
