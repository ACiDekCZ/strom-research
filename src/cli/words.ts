// Shell-like words of a command line strom reads itself (strom batch, strom --args-file): no shell in between, so
// nothing of the text is read as a variable, a redirection or another command.

import { UsageError } from "../core/errors.ts";

export interface Token {
  text: string;
  quoted: boolean;
}

/** Shell-like words: "double" (with \" \\ escapes), 'single', backslash escapes, # comments. */
export function tokenize(line: string): Token[] {
  const out: Token[] = [];
  let cur = "";
  let quoted = false;
  let started = false;
  let q: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (q === "'") {
      if (ch === "'") q = null;
      else cur += ch;
      continue;
    }
    if (q === '"') {
      if (ch === "\\" && i + 1 < line.length && '"\\$`'.includes(line[i + 1]!)) cur += line[++i];
      else if (ch === '"') q = null;
      else cur += ch;
      continue;
    }
    if (ch === "'" || ch === '"') {
      q = ch;
      quoted = true;
      started = true;
      continue;
    }
    if (ch === "\\" && i + 1 < line.length) {
      cur += line[++i];
      started = true;
      continue;
    }
    if (/\s/.test(ch)) {
      if (started) out.push({ text: cur, quoted });
      cur = "";
      quoted = false;
      started = false;
      continue;
    }
    if (ch === "#" && !started && out.length === 0) return out; // a comment line
    cur += ch;
    started = true;
  }
  if (q) throw new UsageError(`unclosed ${q === '"' ? "double" : "single"} quote`);
  if (started) out.push({ text: cur, quoted });
  return out;
}
