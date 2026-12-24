// The words of a fact against what a reading of its image says (spec 193): where a mark of doubt stands, how sure the
// reader was of a name, whether two readings read the same word. Of any script and accent (foldText); a word is held to
// be another writing of one only when it begins the same and differs in a few letters.

import { foldText } from "./text.ts";
import type { Finding } from "./reader.ts";

/** Under this certainty of a name (%) the image is read again (the mode smart). Decided by the measure of spec 193. */
export const SURE_PERCENT = 80;

export const wordKey = (w: string): string => foldText(w).replace(/ſ/gu, "s");

const WORD = /[\p{L}\p{M}]+|\p{N}+/gu;
/** The words of a text as they are compared (one letter alone says nothing). */
export function wordsOf(text: string): { key: string; word: string }[] {
  return [...text.normalize("NFC").matchAll(WORD)].map((m) => ({ key: wordKey(m[0]), word: m[0] })).filter((w) => isNumber(w.key) || [...w.key].length > 1);
}
const isNumber = (k: string) => /^\p{N}+$/u.test(k);

function edits(a: string[], b: string[]): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length]!;
}

/** The same word, or another writing of it (Dvořák, Dworzak); a number only the same. */
export function near(a: string, b: string): boolean {
  if (a === b) return true;
  const [x, y] = [[...a], [...b]];
  if (isNumber(a) || isNumber(b) || x[0] !== y[0] || Math.min(x.length, y.length) < 4) return false;
  return edits(x, y) <= Math.max(1, Math.floor(Math.min(x.length, y.length) / 3));
}
const nearAny = (k: string, words: ReadonlySet<string>): boolean => words.has(k) || [...words].some((w) => near(k, w));

/** A word a mark of doubt stands at: "Dworzak [?]", "Dworz[a]k", "Dwo[…]", "14(?)". */
const DOUBT = /([\p{L}\p{M}\p{N}]+)\s?(?:\[\s*\?\s*\]|\(\s*\?\s*\)|\?)|([\p{L}\p{M}\p{N}]*\[[\p{L}\p{M}\p{N}]+\??\][\p{L}\p{M}\p{N}]*)|([\p{L}\p{M}\p{N}]+)\s?\[(?:…|\.{2,})\]|\[(?:…|\.{2,})\]\s?([\p{L}\p{M}\p{N}]+)/gu;

/** Whether a mark of doubt stands at one of these words in the text. */
export function doubtAt(text: string | undefined, words: ReadonlySet<string>): boolean {
  if (!text) return false;
  for (const m of text.normalize("NFC").matchAll(DOUBT)) {
    const k = wordKey((m[1] ?? m[2] ?? m[3] ?? m[4] ?? "").replace(/[[\]?]/gu, ""));
    if (k && nearAny(k, words)) return true;
    // a word of which only a part was read: "Lho[…]", "[…]ták"
    if ([...k].length > 1 && (m[3] || m[4]) && [...words].some((w) => (m[3] ? w.startsWith(k) : w.endsWith(k)))) return true;
  }
  return false;
}

/** Whether what the reader called illegible names one of these words. */
export const illegibleAt = (b: Pick<Finding, "illegible">, words: ReadonlySet<string>): boolean => (b.illegible ?? []).some((l) => wordsOf(l).some((w) => !isNumber(w.key) && nearAny(w.key, words)));

/** The lowest certainty (%) readings gave one of these words; of one word the highest any of them gave it. None said: undefined. */
export function leastSure(blocks: readonly Pick<Finding, "certainty">[], words: ReadonlySet<string>): number | undefined {
  const sure = new Map<string, number>();
  for (const line of blocks.flatMap((b) => b.certainty ?? []))
    for (const piece of line.split(/[;,·、，；]|\s\/\s/u)) {
      const m = /(\p{N}{1,3})\s*%/u.exec(piece);
      const percent = m ? Number(m[1]) : NaN;
      if (!(percent <= 100)) continue;
      const named = wordsOf(piece.slice(0, m!.index)).filter((w) => !isNumber(w.key) && nearAny(w.key, words));
      for (const w of named) sure.set(w.key, Math.max(sure.get(w.key) ?? 0, percent));
    }
  return sure.size ? Math.min(...sure.values()) : undefined;
}

/** What two readings say of these words: the ones both read the same, the ones read otherwise (each as written). */
export interface WordsCompared {
  same: string[];
  differ: { first: string; second: string }[];
}

/**
 * Two readings of an entry compared at the words of its facts: a word of the first one the second has too is the same;
 * one the second has only in another writing differs. A word the second does not have at all says nothing — another
 * entry, a shorter reading — and is no difference.
 */
export function compareWords(first: string, second: string, words: ReadonlySet<string>): WordsCompared {
  const other = wordsOf(second);
  const had = new Set(other.map((w) => w.key));
  const mine = new Set(wordsOf(first).map((w) => w.key));
  const out: WordsCompared = { same: [], differ: [] };
  const seen = new Set<string>();
  for (const w of wordsOf(first)) {
    if (isNumber(w.key) || seen.has(w.key) || !nearAny(w.key, words)) continue;
    seen.add(w.key);
    if (had.has(w.key)) out.same.push(w.word);
    else {
      // another writing of it, and no word the first reading has as well (Lhoták beside Lhotáková)
      const read = other.find((o) => !mine.has(o.key) && near(o.key, w.key));
      if (read) out.differ.push({ first: w.word, second: read.word });
    }
  }
  return out;
}
