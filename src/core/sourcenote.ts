// The note of a source as the user edited it in the Strom app. The app has one note per source: strom's own lines of
// the record (its book, day, language, address, evidence, its words again for an older app, its translation), the
// research's notes under them and the line the app makes of its author. Only the lines of the research's notes are
// compared, each with the note it is of; a line strom or the app composed is never an edit of the user's, and a line
// of nobody's is a note of the user's own.

import { foldText as fold } from "./text.ts";
import { noteWhole, type Note, type RetractedNote } from "./model.ts";
import { LABELS } from "../gedcom/labels.ts";
import { noteLine } from "./sync.ts";

/** One note of the research the user edited or took off, or a new one of theirs (no `note`). */
export interface SourceNoteEdit {
  what: "new" | "changed" | "gone";
  /** The research's note, and its number (from 1). */
  note?: Note;
  n?: number;
  /** The note as the user has it now; of one taken off, as it was. */
  text: string;
  /** The research changed the note (or took it back) since the app was given it. */
  since: boolean;
}

/** What a side has of the source besides its note: what the lines strom and the app compose say. */
export interface ComposedOf {
  /** Values said behind a label ("Language: …", "Call number: …"). */
  values: (string | undefined)[];
  /** Texts given whole under a heading (the words of the record, its translation). */
  texts: (string | undefined)[];
  /** Its page: an older strom gave it as a line of its own under the book. */
  pages: (string | undefined)[];
  /** The authors its AUTH or the app's line of the note says. */
  authors: (string | undefined)[];
}

interface Line {
  raw: string;
  key: string;
  /** An empty line before it. */
  gap: boolean;
}

const linesOf = (text: string | undefined): Line[] => {
  const out: Line[] = [];
  let gap = false;
  for (const raw of (text ?? "").split(/\r?\n/)) {
    const key = noteLine(raw);
    if (key) out.push({ raw: raw.normalize("NFC").trimEnd(), key, gap: gap && out.length > 0 });
    gap = !key;
  }
  return out;
};
const keysOf = (text: string): string[] => linesOf(text).map((l) => l.key);

const labelled = (...names: ("recordset" | "recorded" | "language" | "url" | "evidence" | "transcript" | "translation")[]) => new Set(Object.values(LABELS).flatMap((l) => names.map((n) => fold(l[n]).trim())));
/** The headings of strom's own sections of the note, and its line of the evidence: in every language of a strom. */
const HEADINGS = labelled("transcript", "translation");
const EVIDENCE = labelled("evidence");
/** What strom says of the evidence ("original record, primary information"), in every language: anything else there is the user's. */
let assessed: Set<string> | undefined;
const isAssessed = (value: string) => (assessed ??= new Set(Object.values(LABELS).flatMap((l) => (["original", "derivative", "authored"] as const).flatMap((f) => (["primary", "secondary", "unknown"] as const).map((i) => noteLine(`${l[f]}, ${l[i]}`)))))).has(value);
const BOOK = labelled("recordset");
const FIELDS = labelled("recordset", "recorded", "language", "url");
const AUTHORS = new Set(["author", "autor"]);

/** A line's label and what stands behind it; none: no label. */
const labelOf = (key: string): { label: string; value: string } | undefined => {
  const at = key.indexOf(":");
  return at > 0 && at <= 40 ? { label: fold(key.slice(0, at)).trim(), value: key.slice(at + 1).trim() } : undefined;
};

/** Whether strom or the app composed the line, in any language: a heading, the evidence, a field of the record. */
function composed(of: ComposedOf, loose: boolean): (key: string) => boolean {
  const values = of.values.map((v) => noteLine(v ?? "")).filter(Boolean);
  const texts = new Set(of.texts.flatMap((t) => keysOf(t ?? "")));
  return (key) => {
    if (texts.has(key)) return true;
    const l = labelOf(key);
    if (!l) return false;
    if (HEADINGS.has(l.label) && !l.value) return true;
    if (EVIDENCE.has(l.label) && isAssessed(l.value)) return true;
    // ("Lhota 1 (sign. 5)", "https://… (day)": what strom puts behind the value)
    const inside = (v: string) => (l.value.startsWith(`${v} (`) && l.value.endsWith(")") ? l.value.slice(v.length + 2, -1) : undefined);
    if (values.some((v) => l.value === v || (inside(v) !== undefined && (values.includes(inside(v)!) || v.includes("://"))))) return true;
    return loose && FIELDS.has(l.label);
  };
}

/** The lines without those the app made of the source's author: as many as the research's notes do not have themselves. */
function withoutAuthor(lines: Line[], authors: (string | undefined)[], own: readonly string[]): Line[] {
  let out = lines;
  for (const author of new Set(authors.filter((a): a is string => !!a?.trim()))) {
    const [first, ...rest] = keysOf(author);
    const says = (key: string) => {
      const l = labelOf(key);
      return !!l && AUTHORS.has(l.label) && l.value === first;
    };
    const spare = out.filter((l) => says(l.key)).length - own.filter(says).length;
    for (let k = 0; k < spare; k++) {
      const at = out.findIndex((l) => says(l.key));
      let end = at + 1;
      while (end - at - 1 < rest.length && out[end]?.key === rest[end - at - 1]) end++;
      out = [...out.slice(0, at), ...out.slice(end)];
    }
  }
  return out;
}

/** The lines without the page an older strom gave bare right under its line of the book, unless a note of the research says it. */
function withoutPage(lines: Line[], pages: (string | undefined)[], own: readonly string[]): Line[] {
  const said = new Set(pages.map((p) => noteLine(p ?? "")).filter((p) => p && !own.includes(p)));
  return lines.filter((l, i) => !(i > 0 && said.has(l.key) && BOOK.has(labelOf(lines[i - 1]!.key)?.label ?? "")));
}

/** So many lines on either side at most are aligned by their longest common run. */
const ALIGN_MAX = 1500;

/** The lines both have, in one order: pairs of indices (longer texts than ALIGN_MAX: each by the next one alike). */
function sameLines(was: string[], now: string[]): [number, number][] {
  const out: [number, number][] = [];
  let from = 0;
  while (from < was.length && from < now.length && was[from] === now[from]) out.push([from, from++]);
  let [m, n] = [was.length, now.length];
  const tail: [number, number][] = [];
  while (m > from && n > from && was[m - 1] === now[n - 1]) tail.push([--m, --n]);
  const [a, b] = [was.slice(from, m), now.slice(from, n)];
  if (a.length > ALIGN_MAX || b.length > ALIGN_MAX) {
    for (let i = 0, j = 0; i < a.length; i++) {
      const at = b.indexOf(a[i]!, j);
      if (at >= 0) out.push([from + i, from + at]);
      if (at >= 0) j = at + 1;
    }
  } else if (a.length && b.length) {
    const lcs = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
    for (let i = 0, j = 0; i < a.length && j < b.length; ) {
      if (a[i] === b[j]) out.push([from + i++, from + j++]);
      else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) i++;
      else j++;
    }
  }
  return [...out, ...tail.reverse()];
}

/** A note of the research (or one it took back) and which of the lines the app was given are its. */
interface Owner {
  note: Note;
  n?: number;
  since: boolean;
  /** The note as the app was given it: its lines, each with its index among the given ones (none: not found there). */
  lines: (Line & { at?: number })[];
}

/** Whose each line the app was given is: a note as it is now, else as it was before an edit, else line by line. */
function ownersOf(given: Line[], notes: Note[], retracted: RetractedNote[]): { owners: Owner[]; of: (Owner | undefined)[] } {
  const of: (Owner | undefined)[] = given.map(() => undefined);
  const keys = given.map((l) => l.key);
  const owners: Owner[] = [];
  const run = (want: string[]) => {
    for (let i = 0; want.length && i + want.length <= keys.length; i++) if (want.every((k, j) => keys[i + j] === k && !of[i + j])) return i;
    return -1;
  };
  const claim = (note: Note, n: number | undefined, text: string, since: boolean): boolean => {
    const lines = linesOf(text);
    const at = run(lines.map((l) => l.key));
    if (at < 0) return false;
    const owner: Owner = { note, ...(n ? { n } : {}), since, lines: lines.map((l, i) => ({ ...l, at: at + i })) };
    lines.forEach((_, i) => (of[at + i] = owner));
    owners.push(owner);
    return true;
  };
  const versions = (note: Note) => [...(note.edits ?? [])].reverse().map((e) => e.text);
  const left: { note: Note; n: number }[] = [];
  notes.forEach((note, i) => claim(note, i + 1, noteWhole(note), false) || left.push({ note, n: i + 1 }));
  for (const { note, n } of left) {
    if (versions(note).some((v) => claim(note, n, v, true))) continue;
    // changed in the app before and not taken: its lines that are still there
    const lines: Owner["lines"] = linesOf(noteWhole(note)).map((l) => {
      const at = keys.findIndex((k, j) => k === l.key && !of[j]);
      return at < 0 ? l : { ...l, at };
    });
    if (!lines.some((l) => l.at !== undefined)) continue;
    const owner: Owner = { note, n, since: true, lines };
    for (const l of lines) if (l.at !== undefined) of[l.at] = owner;
    owners.push(owner);
  }
  for (const note of retracted) void ([noteWhole(note), ...versions(note)].some((v) => claim(note, undefined, v, true)));
  return { owners, of };
}

const wordsOf = (key: string) => new Set(fold(key).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
const alike = (a: string, b: string): number => {
  const [x, y] = [wordsOf(a), wordsOf(b)];
  let both = 0;
  for (const w of x) if (y.has(w)) both++;
  return both / Math.max(1, Math.max(x.size, y.size));
};

/** What the user wrote behind a line strom composed, on the same line. */
function behind(key: string, lines: string[]): string | undefined {
  const start = lines.filter((l) => key.length > l.length && key.startsWith(l)).sort((a, b) => b.length - a.length)[0];
  if (!start) return undefined;
  const rest = key.slice(start.length);
  // (the line's last word goes on: another word, no text behind it)
  if (/[\p{L}\p{M}\p{N}]$/u.test(start) && /^[\p{L}\p{M}\p{N}]/u.test(rest)) return undefined;
  return /[\p{L}\p{N}]/u.test(rest) ? rest.replace(/^[\s.,;]+/u, "") : undefined;
}

const joined = (lines: { raw: string; gap: boolean }[]) => lines.map((l, i) => `${i && l.gap ? "\n" : ""}${l.raw}`).join("\n").trim();

/**
 * The research's notes of a source as the user edited them in the app: `now` its note in the file, `given` as the app
 * was given it (undefined: no state the file stands on, `ours` — as the research gives it now — in its place).
 */
export function sourceNoteEdits(now: string | undefined, given: string | undefined, known: boolean, notes: Note[], retracted: RetractedNote[], of: ComposedOf): SourceNoteEdit[] {
  const own = notes.flatMap((n) => keysOf(noteWhole(n)));
  const before = [...notes, ...retracted].flatMap((n) => [noteWhole(n), ...(n.edits ?? []).map((e) => e.text)]).flatMap(keysOf);
  const was = withoutPage(withoutAuthor(linesOf(given), of.authors, own), of.pages, own);
  let is = withoutPage(withoutAuthor(linesOf(now), of.authors, own), of.pages, own);
  // a long note an older strom gave cut ("…"): its end is no line the user took off
  for (const n of notes) {
    const whole = noteWhole(n);
    if (whole === n.text) continue;
    const [cut, all] = [linesOf(n.text), linesOf(whole)];
    const at = is.findIndex((l) => l.key === cut.at(-1)?.key);
    if (at >= 0 && !own.includes(is[at]!.key)) is = [...is.slice(0, at), ...all.slice(cut.length - 1), ...is.slice(at + 1)];
  }
  const { owners, of: ownerAt } = ownersOf(was, notes, retracted);
  const made = composed(of, !known);
  const history = new Set(before);
  const stays = new Set(was.map((l) => l.key));
  // what the research has (without a state the file stands on: ever had) is nothing the user wrote
  const said = (key: string) => made(key) || (known ? own.includes(key) && !stays.has(key) : history.has(key));

  const text = new Map<Owner, Map<number, { raw: string; gap: boolean }[]>>();
  const at = (o: Owner, i: number) => {
    let m = text.get(o);
    if (!m) text.set(o, (m = new Map()));
    let l = m.get(i);
    if (!l) m.set(i, (l = []));
    return l;
  };
  const kept = new Set<number>();
  const fresh: Line[][] = [];
  let [i, j] = [0, 0];
  for (const [ki, kj] of [...sameLines(was.map((l) => l.key), is.map((l) => l.key)), [was.length, is.length] as [number, number]]) {
    const gone = Array.from({ length: ki - i }, (_, k) => i + k);
    const theirs = gone.filter((g) => ownerAt[g]);
    const stroms = gone.filter((g) => !ownerAt[g]).map((g) => was[g]!.key);
    let came = is.slice(j, kj);
    if (came.length) {
      const inside = i > 0 && ownerAt[i - 1] && ownerAt[i - 1] === ownerAt[ki] ? ownerAt[i - 1] : undefined;
      if (theirs.length) {
        // written over lines of the research's notes: each to the note it is most like, else in their order
        const plain = came.filter((l) => !stroms.length || !said(l.key));
        plain.forEach((l, k) => {
          const like = theirs.map((g) => ({ g, score: alike(l.key, was[g]!.key) })).sort((x, y) => y.score - x.score)[0]!;
          const g = like.score > 0 ? like.g : theirs[Math.min(k, theirs.length - 1)]!;
          at(ownerAt[g]!, g).push(l);
        });
      } else if (inside) for (const l of came.filter((x) => !said(x.key))) at(inside, i - 1).push(l);
      else {
        const lines = came.filter((l) => !said(l.key)).map((l) => {
          const tail = behind(l.key, stroms);
          return tail ? { ...l, raw: tail, key: tail } : l;
        });
        if (lines.length) fresh.push(lines);
      }
    }
    if (ki < was.length) kept.add(ki);
    [i, j] = [ki + 1, kj + 1];
  }

  const out: SourceNoteEdit[] = [];
  for (const o of owners) {
    const lines = o.lines.flatMap((l) => (l.at === undefined ? [l] : [...(kept.has(l.at) ? [l] : []), ...(text.get(o)?.get(l.at) ?? [])]));
    if (!text.has(o) && o.lines.every((l) => l.at === undefined || kept.has(l.at))) continue;
    const next = joined(lines);
    // the research took it back since: written over in the app it is the user's note again, else nothing
    if (o.n === undefined) {
      if (next && text.has(o)) out.push({ what: "new", text: next, since: true });
      continue;
    }
    if (!next) out.push({ what: "gone", note: o.note, n: o.n, text: noteWhole(o.note), since: o.since });
    else if (keysOf(next).join("\n") !== keysOf(noteWhole(o.note)).join("\n")) out.push({ what: "changed", note: o.note, n: o.n, text: next, since: o.since });
  }
  for (const lines of fresh) out.push({ what: "new", text: joined(lines), since: false });
  return out;
}
