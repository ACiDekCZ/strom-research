// The words of names as texts write them: folded, in the case forms a text gives them (approximate, by design). One
// place for the two that write the living in a protected file as the file names them — the trace of the research
// (core/extendedcut.ts) and the texts of the dead (gedcom/livingtexts.ts); the Strom app's gift-research-trace.ts has
// the same, so a name in a text ends the same in both.

/**
 * A word as names compare it: no diacritics, no case, the letters without a decomposition spelled plainly. The words
 * folded so far are kept: the texts of a large tree repeat the same ones.
 */
export function foldWord(w: string): string {
  let f = folded.get(w);
  if (f === undefined) {
    f = w
      .normalize("NFD")
      .replace(/\p{M}+/gu, "")
      .toLocaleLowerCase()
      .replace(/[øœæłđßþ]/g, (c) => ({ ø: "o", œ: "oe", æ: "ae", ł: "l", đ: "d", ß: "ss", þ: "th" })[c] ?? c);
    if (folded.size >= FOLDED_MAX) folded.clear();
    folded.set(w, f);
  }
  return f;
}
const folded = new Map<string, string>();
const FOLDED_MAX = 20_000;

/** The endings a name takes in a text after its stem (folded): Czech, Polish and German cases and possessives, the genitive "s". */
const NAME_ENDINGS = [
  "a", "e", "i", "o", "u", "y", "em", "ou", "ho", "eho", "emu", "mu", "iho", "imu", "ym", "ymi", "ych", "im", "imi", "ich", "ech", "ami", "ach",
  "ovi", "ove", "ova", "ovu", "ovo", "ovou", "ovy", "ovych", "ovym", "ovymi", "ovic", "uv",
  "in", "ina", "ino", "ine", "iny", "inu", "inou", "inych", "inym",
  "iego", "iemu", "iej", "ego", "ej", "owi", "owa", "owej", "owie", "ow", "ie", "s", "es",
];
const SHORT_STEM_ENDINGS = NAME_ENDINGS.filter((e) => e.length >= 2 && e !== "es");
/** The endings after a softened consonant: the dative and locative "-e" and the possessive "-in". */
const SOFTENED_ENDINGS = ["e", "in", "ina", "ino", "ine", "iny", "inu", "inou", "inych", "inym"];

/**
 * The folded forms of a name word in a text: itself, its stem (final vowel, "-ová", a fleeting "e" off) with the
 * endings; a stem of two letters takes only the longer ones ("Evou", not "Eve"). A Czech "-a" softens its consonant
 * before "-e" and in the possessive (folded, so č, ž, š read c, z, s): Jitka → Jitce, Jitčin; Olga → Olze, Olžin.
 */
export function nameForms(word: string): Set<string> {
  const n = foldWord(word);
  const forms = new Set<string>([n]);
  let stem = n;
  if (n.length >= 6 && n.endsWith("ova")) stem = n.slice(0, -3);
  else if (/[aeiouy]$/.test(n) && n.length >= 3) stem = n.slice(0, -1);
  const stems = [stem];
  if (/[^aeiouy]e[lkcrn]$/.test(n) && n.length >= 4) stems.push(n.slice(0, -2) + n.slice(-1));
  for (const st of stems) {
    const endings = st.length >= 3 ? NAME_ENDINGS : st.length === 2 ? SHORT_STEM_ENDINGS : [];
    for (const e of endings) forms.add(st + e);
  }
  if (n.endsWith("a") && stem.length >= 3) {
    const soft = /ch$/.test(stem) ? `${stem.slice(0, -2)}s` : /k$/.test(stem) ? `${stem.slice(0, -1)}c` : /[gh]$/.test(stem) ? `${stem.slice(0, -1)}z` : undefined;
    if (soft) for (const e of SOFTENED_ENDINGS) forms.add(soft + e);
  }
  return forms;
}

/** `nameForms`, each word worked out once. */
export function nameFormsCache(): (word: string) => Set<string> {
  const cache = new Map<string, Set<string>>();
  return (w) => {
    let f = cache.get(w);
    if (!f) cache.set(w, (f = nameForms(w)));
    return f;
  };
}

/** The words of names (split at spaces, commas and hyphens), at least two letters. */
export function wordsOf(...names: (string | undefined)[]): string[] {
  return names.flatMap((n) => (n ?? "").split(/[\s,\-‐]+/u)).map((w) => w.trim()).filter((w) => [...w].length > 1);
}

/** A word written as a name: with a capital ("Will", not "will"); of a script with no capitals, any. */
function capitalized(raw: string): boolean {
  return /^[\p{Lu}\p{Lt}\p{Lo}]/u.test(raw);
}

/** What may stand between the words of one name: a space, a comma ("Lhoták, Jan"), a hyphen. */
export const NAME_GAP = /^(?:\s+|\s*,\s*|[-‐])$/u;

export interface NameToken {
  start: number;
  end: number;
  raw: string;
  key: string;
  cap: boolean;
}

/** The words of a text. */
export function nameTokens(text: string): NameToken[] {
  return [...text.matchAll(/[\p{L}\p{M}\p{N}]+/gu)].map((m) => ({ start: m.index!, end: m.index! + m[0].length, raw: m[0], key: foldWord(m[0]), cap: capitalized(m[0]) }));
}

/** Whether the words of a name stand at `i`, each with a capital and nothing but a NAME_GAP between them. */
export function wordsAt(words: readonly ReadonlySet<string>[], tokens: readonly NameToken[], i: number, text: string): boolean {
  if (i + words.length > tokens.length) return false;
  for (let k = 0; k < words.length; k++) {
    const t = tokens[i + k]!;
    if (!t.cap || !words[k]!.has(t.key) || (k > 0 && !NAME_GAP.test(text.slice(tokens[i + k - 1]!.end, t.start)))) return false;
  }
  return true;
}
