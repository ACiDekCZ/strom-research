// Text helpers for matching names across spellings and diacritics.

/**
 * Lowercase, strip diacritics, collapse whitespace: "Brdíšek  Antonín" -> "brdisek antonin". A letter's other shape is the
 * letter: the long s ("Poſt" -> "post"), the ordinal a and o ("1ª" -> "1a").
 */
export function foldText(s: string): string {
  // the same names folded again and again (each place against each record set of an export): the short ones remembered
  if (s.length > FOLDED_LONG) return fold(s);
  const had = folded.get(s);
  if (had !== undefined) return had;
  const out = fold(s);
  if (folded.size >= FOLDED_MAX) folded.clear();
  folded.set(s, out);
  return out;
}

/** The texts folded lately (foldText), at most FOLDED_MAX: then forgotten all at once. */
const folded = new Map<string, string>();
const FOLDED_MAX = 50_000;
/** A longer text (a transcript, a note) is folded each time: never kept. */
const FOLDED_LONG = 200;

function fold(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[łŁ]/g, "l")
    .replace(/[đĐ]/g, "d")
    .replace(/[øØ]/g, "o")
    .replace(/[æÆ]/g, "ae")
    .replace(/[œŒ]/g, "oe")
    .replace(/[þÞ]/g, "th")
    .replace(/ſ/g, "s")
    .replace(/ª/g, "a")
    .replace(/º/g, "o")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Where in `text` the character `at` of foldText(text) comes from: folding makes a text shorter (whitespace, marks of
 * a decomposed letter) or longer ("ß" → "ss"), so an index found in the folded text is not one of the text itself.
 */
export function unfoldIndex(text: string, at: number): number {
  let len = 0;
  let i = 0;
  let started = false;
  let space = -1; // where a run of whitespace (one space when folded) began
  for (const ch of text) {
    if (/\s/u.test(ch)) {
      if (started && space < 0) space = i;
      i += ch.length;
      continue;
    }
    if (space >= 0) {
      if (len === at) return space;
      len++;
      space = -1;
    }
    const f = foldText(ch).length;
    if (at < len + f) return i;
    len += f;
    started = true;
    i += ch.length;
  }
  return text.length;
}

/** Words of a folded text — in any script: "Шевчук Іван" has words too. */
export function tokens(s: string): string[] {
  return foldText(s)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

// Named character references of web pages. A Latin letter with a mark is composed from its
// name (&aacute; &scaron; &uring; &odblac; …); the rest are listed.
const MARKS: Record<string, string> = {
  acute: "\u0301", grave: "\u0300", circ: "\u0302", tilde: "\u0303", uml: "\u0308", ring: "\u030a", cedil: "\u0327",
  caron: "\u030c", ogon: "\u0328", dblac: "\u030b", breve: "\u0306", macr: "\u0304", dot: "\u0307",
};
const GREEK = "Alpha Beta Gamma Delta Epsilon Zeta Eta Theta Iota Kappa Lambda Mu Nu Xi Omicron Pi Rho Sigma Tau Upsilon Phi Chi Psi Omega".split(" ");
const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", shy: "\u00ad", ensp: "\u2002", emsp: "\u2003", thinsp: "\u2009",
  zwnj: "\u200c", zwj: "\u200d", lrm: "\u200e", rlm: "\u200f", ndash: "–", mdash: "—", hellip: "…", bull: "•", middot: "·",
  laquo: "«", raquo: "»", lsaquo: "‹", rsaquo: "›", ldquo: "“", rdquo: "”", bdquo: "„", lsquo: "‘", rsquo: "’", sbquo: "‚",
  prime: "′", Prime: "″", copy: "©", reg: "®", trade: "™", deg: "°", plusmn: "±", times: "×", divide: "÷", sect: "§", para: "¶",
  dagger: "†", Dagger: "‡", permil: "‰", euro: "€", pound: "£", cent: "¢", yen: "¥", curren: "¤", brvbar: "¦", not: "¬",
  micro: "µ", ordf: "ª", ordm: "º", sup1: "¹", sup2: "²", sup3: "³", frac14: "¼", frac12: "½", frac34: "¾", iexcl: "¡",
  iquest: "¿", acute: "´", uml: "¨", cedil: "¸", macr: "¯", larr: "←", rarr: "→", uarr: "↑", darr: "↓", harr: "↔",
  szlig: "ß", aelig: "æ", AElig: "Æ", oelig: "œ", OElig: "Œ", oslash: "ø", Oslash: "Ø", eth: "ð", ETH: "Ð", thorn: "þ",
  THORN: "Þ", lstrok: "ł", Lstrok: "Ł", dstrok: "đ", Dstrok: "Đ", hstrok: "ħ", Hstrok: "Ħ", tstrok: "ŧ", Tstrok: "Ŧ",
  eng: "ŋ", ENG: "Ŋ", imath: "ı", inodot: "ı", sigmaf: "ς", sdot: "⋅",
  ...Object.fromEntries(GREEK.flatMap((g, i) => [
    [g, String.fromCodePoint(0x391 + i + (i > 16 ? 1 : 0))],
    [g.toLowerCase(), String.fromCodePoint(0x3b1 + i + (i > 16 ? 1 : 0))],
  ])),
};

function reference(name: string): string | undefined {
  if (name[0] === "#") {
    const cp = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return cp > 0 && cp <= 0x10ffff && (cp < 0xd800 || cp > 0xdfff) ? String.fromCodePoint(cp) : undefined;
  }
  if (Object.hasOwn(NAMED, name)) return NAMED[name];
  const m = /^([A-Za-z])([a-z]+)$/.exec(name);
  // a dot above only on the letters that have one (&odot; is ⊙, not ȯ)
  const mark = m && Object.hasOwn(MARKS, m[2]!) && (m[2] !== "dot" || "cegzCEGIZ".includes(m[1]!)) ? MARKS[m[2]!] : undefined;
  const ch = mark && (m![1]! + mark).normalize("NFC");
  return ch && ch.length === 1 ? ch : undefined;
}

const ESCAPED: Record<string, string> = { "/": "/", "\\": "\\", '"': '"', "'": "'", n: "\n", r: "\r", t: "\t" };

/**
 * A page's text as a person reads it, with where each of its characters is in the page:
 * character references (&aacute; &#237; &#xE1; &nbsp;) and the escapes of scripts and JSON
 * (\u00e1 \/ \") written out. `at[i]` is the page's index of the text's character i, and
 * `at[text.length]` the page's length. Undefined when there is nothing to write out.
 */
export function readable(page: string): { text: string; at: Int32Array } | undefined {
  const at = new Int32Array(page.length + 1); // written out, a text is never longer than its page
  const parts: string[] = [];
  let n = 0;
  let last = 0;
  const keep = (to: number) => {
    for (let i = last; i < to; i++) at[n++] = i;
    parts.push(page.slice(last, to));
  };
  for (const m of page.matchAll(/&(#[0-9]{1,7}|#[xX][0-9a-fA-F]{1,6}|[A-Za-z][A-Za-z0-9]{1,31});|\\(u[0-9a-fA-F]{4}|[/\\"'nrt])/g)) {
    const ch = m[1] !== undefined ? reference(m[1]) : m[2]![0] === "u" ? String.fromCharCode(parseInt(m[2]!.slice(1), 16)) : ESCAPED[m[2]!];
    if (ch === undefined) continue;
    keep(m.index);
    for (let k = 0; k < ch.length; k++) at[n++] = m.index;
    parts.push(ch);
    last = m.index + m[0].length;
  }
  if (!parts.length) return undefined;
  keep(page.length);
  at[n] = page.length;
  return { text: parts.join(""), at: at.subarray(0, n + 1) };
}

/**
 * A text of a list (its name, rule, a row's why, a note of its alert) without the format characters (Cf) that turn a
 * text round or hide in it where the app draws it — a bidi override or isolate, a zero width one (17. 12. N1, 18. 12.);
 * the joiners ZWJ and ZWNJ stay (an emoji, Persian, the Indic scripts). The control characters are the caller's.
 */
export const withoutFormat = (s: string): string => s.replace(/(?![\u200c\u200d])\p{Cf}/gu, "");

/**
 * A name another program gives (the Strom app's tree, a link's name=): one line in NFC, no control or format characters
 * (the joiners of a script or an emoji kept),
 * spaces made one, at most `max` characters (whole characters as people see them: never half of one) — "" when nothing
 * is left.
 */
export function oneLineName(raw: string | null | undefined, max: number): string {
  const line = (raw ?? "").normalize("NFC").replace(/[\p{Cc}\p{Zl}\p{Zp}]|(?![\u200c\u200d])\p{Cf}/gu, " ").replace(/\s+/gu, " ").trim();
  const chars = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(line)].map((g) => g.segment);
  return chars.length <= max ? line : chars.slice(0, max).join("").trim();
}

/**
 * A text cut to at most `max` characters as a record counts them (code points), whole characters as people see them
 * (never half of an emoji or of a letter with its marks): what is cut ends in "…". The text itself when it fits.
 */
export function clipText(text: string, max: number): { text: string; cut: boolean } {
  if ([...text].length <= max) return { text, cut: false };
  let out = "";
  let n = 0;
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)) {
    const len = [...segment].length;
    if (n + len > max - 1) break;
    out += segment;
    n += len;
  }
  return { text: `${out.trimEnd()}…`, cut: true };
}

/** Folder-safe name keeping diacritics (works on Windows, macOS, Linux). */
export function safeFolderName(name: string): string {
  const cleaned = name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "");
  const reserved = /^(con|prn|aux|nul|com\d|lpt\d)$/i;
  if (cleaned === "" || reserved.test(cleaned) || cleaned.toLowerCase() === "shared") return `${cleaned || "tree"}-1`;
  return cleaned;
}

/**
 * A text file's bytes as text, whatever saved it: UTF-8 with or without a BOM (Notepad, PowerShell 5's
 * `-Encoding UTF8`), UTF-16 LE or BE by its BOM (PowerShell's `-Encoding Unicode`), or without one when it opens with
 * two characters of ASCII (a GEDCOM's "0 ", a JSON's "{"). The BOM is never part of the text.
 */
export function decodeText(buf: Uint8Array): string {
  const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength);
  const le = (from: number) => b.subarray(from, from + ((b.length - from) & ~1)).toString("utf16le");
  const be = (from: number) => Buffer.from(b.subarray(from, from + ((b.length - from) & ~1))).swap16().toString("utf16le");
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return b.subarray(3).toString("utf8");
  if (b[0] === 0xff && b[1] === 0xfe) return le(2);
  if (b[0] === 0xfe && b[1] === 0xff) return be(2);
  const ascii = (x: number | undefined) => x !== undefined && x > 0 && x < 0x80;
  if (b.length >= 4 && ascii(b[0]) && b[1] === 0 && ascii(b[2]) && b[3] === 0) return le(0);
  if (b.length >= 4 && b[0] === 0 && ascii(b[1]) && b[2] === 0 && ascii(b[3])) return be(0);
  return b.toString("utf8").replace(/^﻿/, "");
}

/**
 * Text folded for a search in a list (the queue, the agent's decisions): foldText (case, the marks of any accent, ß, ł,
 * đ, ø, æ, œ) — any mark left, and the dotless ı, too.
 */
export function searchFold(s: string): string {
  return foldText(s).replace(/\p{M}/gu, "").replace(/ı/gu, "i");
}
