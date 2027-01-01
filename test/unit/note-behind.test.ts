// What the user wrote behind a line the Strom app made of a fact (core/sync.ts behindNoted): the same as asking of each
// beginning of the line in turn, as it was up to 1.49.0-beta.6 — kept here as it stood — without reading the line again
// for each of its words: one very long note held a send of the app for minutes.

import { test } from "node:test";
import assert from "node:assert/strict";
import { behindNoted, noteLine } from "../../src/core/sync.ts";
import { appNotedLine } from "../../src/core/labelkind.ts";
import { foldText } from "../../src/core/text.ts";

/** As it was: every beginning asked, from the longest; none ends inside a character of two code units (it did up to 1.49.0-beta.6). */
function each(line: string, noted: (l: string) => boolean): string | undefined {
  const l = noteLine(line);
  for (let i = l.length - 1; i > 2; i--) {
    if (/[\p{L}\p{M}\p{N}]/u.test(l[i]!) && /[\p{L}\p{M}\p{N}]/u.test(l[i - 1]!)) continue;
    if (/^[\uD800-\uDBFF][\uDC00-\uDFFF]$/.test(l.slice(i - 1, i + 1))) continue;
    if (!/[^:]: \S/u.test(l.slice(0, i)) || !noted(l.slice(0, i))) continue;
    const behind = l.slice(i).replace(/^[\s.,;]+/u, "");
    return !/^[·:]/u.test(behind) && (foldText(behind).match(/[\p{L}\p{M}\p{N}]{2,}/gu) ?? []).length ? behind : undefined;
  }
  return undefined;
}

/** The same numbers each time. */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Fact = { kind: string; date?: string; [k: string]: unknown };
const DOTTED = "vysoký · modré oči";
const DOTTED_LONG = "Sloužil ve Lhotě · potom u potoka · a jako mlynář. ".repeat(6).trim();
const LONG = "Ve Lhotě u potoka sloužil pan Lhoták jako hajný a potom jako mlynář. ".repeat(6).trim();

test("behind a line of a fact: as each beginning of the line asked in turn", () => {
  const rnd = seeded(20270101);
  const one = <T>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!;
  const some = <T>(list: readonly T[], p: number): T | undefined => (rnd() < p ? one(list) : undefined);
  const values = ["mlynář", "kovář ve Lhotě", "1952", "Y", "1952 · mlynář", "мельник", "a", "č. 14: u potoka", "mlynář\nkovář", LONG, `${LONG}\n1952`, "𠮷田", "1 May 1952", DOTTED, "vysoký ·", "· oči", "5·6", DOTTED_LONG, `mlynář\n${DOTTED}`];
  const dates = ["1952", "29 JUN 1952", "BEF 29 JUN 1952", "ABT 1900", "BET 1900 AND 1910", "1 NaN 1952", "@#DJULIAN@ 3 MAY 1700", "1. 𝟏 1952"];
  const named: Record<string, string> = { RETI: "Odchod na odpočinek", CAST: "Stand", PROP: "Majetek", DSCR: "Popis", FACT: "Fact", BIRT: "Birth: Cause", DEAT: "Adresa", MARR: "Příčina" };
  const labels = ["Retirement", "Odchod na odpočinek", "Description", "Povolání", "Majetek", "Birth", "Narození", "Cause", "Příčina", "Address", "Adresa", "Note", "a:b"];
  const loose = ["hello", "Zemřel na tyfus.", "·", " · ", " · ", "-", "—", ": ", ":", ".", ", ", "; ", "~", "<", "≮", ">", "před", "before", "about", "kolem", "a", "od", "do", "29", "června", "Jun", "JUN", "1952", "1900", "1910", "12", "𝟏", "𠮷", "𐐀bc", "🙂", "\u0301", "e\u030c", "\u0338", "١٩٥٢", "maj", "Y", " ", "\u2003", "čp. 14", "14", "\ud83d", "house no. 14"];
  let found = 0;
  let asked = 0;
  for (let n = 0; n < 40_000; n++) {
    const facts: Fact[] = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => {
      const f: Fact = { kind: one(["RETI", "CAST", "PROP", "DSCR", "FACT", "BIRT", "DEAT", "MARR"]) };
      const [date, value, note, place, cause, house] = [some(dates, 0.7), some(values, 0.5), some(values, 0.4), some(["Lhota", "Лгота", "Lhota · Čechy"], 0.3), some(["tyfus", "souchotě: plíce", "tyfus · horečka"], 0.3), some(["14", "35"], 0.3)];
      // (its note the day itself at times, as a clerk's remark is)
      if (date && rnd() < 0.15) return Object.assign(f, { date, note: date });
      return Object.assign(f, date && { date }, value && { value }, note && { note }, place && { place }, cause && { cause }, house && { house });
    });
    const noted = appNotedLine(facts);
    // a line of what the facts say and of anything else
    const own = facts.flatMap((f) => Object.entries(f).flatMap(([k, v]) => (k === "kind" ? [] : [String(v), ...String(v).split("\n")])));
    const fact = one(facts);
    // (the long one cut about where the app cuts)
    const its = Object.entries(fact).flatMap(([k, v]) => (k === "kind" ? [] : String(v).split("\n"))).map((v) => ((v === LONG || v === DOTTED_LONG) && rnd() < 0.5 ? v.slice(0, 195 + Math.floor(rnd() * 10)) : v));
    // (mostly a line of one of them, something behind it; else anything at all)
    let line = rnd() < 0.6 ? `${rnd() < 0.8 ? `${named[fact.kind]}: ` : ""}${[...its, ""].slice(Math.floor(rnd() * its.length)).filter(Boolean).join(one([" · ", " · ", " "]))}${one([" ", ". ", " · ", ""])}` : rnd() < 0.85 ? `${one(labels)}${one([": ", ": ", ": ", ":", " "])}` : "";
    if (rnd() < 0.2) line += `${one(labels)}: `;
    for (let k = Math.floor(rnd() * 7); k >= 0; k--) line += `${rnd() < 0.5 ? one(own.length ? own : loose) : one(loose)}${one(["", " ", " ", " · ", " · ", ". "])}`;
    if (rnd() < 0.05) line = line.slice(0, Math.floor(rnd() * line.length));
    const want = each(line, noted);
    assert.equal(behindNoted(line, noted), want, JSON.stringify({ n, facts, line }));
    asked++;
    if (want) found++;
  }
  // (a fact's own note that reads as its day, met too rarely above)
  for (const line of ["1900: 1910 · hello", "1900: 1910 hello", "1900: 1910 · 1900-1910 · hello"]) {
    const noted = appNotedLine([{ kind: "RETI", date: "BET 1900 AND 1910", note: "1900: 1910" } as Fact]);
    assert.equal(behindNoted(line, noted), each(line, noted), line);
  }
  assert.ok(found > asked / 10, `lines with something behind: ${found} of ${asked}`);
});

test("behind a line of a fact: a very long note is read once, not once for each of its words", () => {
  const facts: Fact[] = [{ kind: "RETI", date: "BEF 29 JUN 1952", note: LONG }, { kind: "CAST", value: "mlynář" }, { kind: "BIRT", cause: "tyfus" }];
  const noted = appNotedLine(facts);
  const words = "Syn zdědil dům po otci a pole u potoka. ";
  for (const begun of ["", "Retirement: before 29 Jun 1952. ", `Retirement: ${LONG} `, "Birth: Cause: tyfus. ", "Stand: mlynář · ", "Retirement: od do a ", "Poznámka: "]) {
    const ends = (times: number) => {
      let n = 0;
      const got = behindNoted(`${begun}${words.repeat(times)}`, { upTo: (l, ok) => noted.upTo(l, (e) => (n++, ok(e))) });
      assert.equal(got?.length, each(`${begun}${words}`, noted) === undefined ? undefined : words.length * times - 1, begun);
      return n;
    };
    // as many ends tried of four megabytes as of the shortest (the old way never came to the end of these)
    assert.equal(ends(100_000), ends(2), begun);
  }
});

test("a line of a fact whose own words have what the app joins them by: the app's line; what is written behind it, or another of its words, is not", () => {
  const facts: Fact[] = [
    { kind: "RETI", value: "vysoký · modré oči", date: "1840", place: "Lhota · Čechy", note: "Psáno · německy." },
    { kind: "CAST", value: "· sedlák ·", date: "1841" },
    { kind: "PROP", value: LONG.replaceAll(". ", " · "), date: "1842" },
    { kind: "MARR", cause: "vysoký: modré oči" },
    { kind: "FACT", note: "První řádek.\nPsáno · německy", date: "1843" },
  ];
  const noted = appNotedLine(facts);
  for (const line of [
    "Retirement: vysoký · modré oči",
    "Odchod na odpočinek: vysoký · modré oči · Psáno · německy. · 1840 · Lhota · Čechy",
    "Ruhestand: vysoký · modré oči · 1840 · Lhota · Čechy".normalize("NFD"),
    "Stand: · sedlák · · 1841",
    `Majetek: ${LONG.replaceAll(". ", " · ").slice(0, 250)} · 1842`,
    "Psáno · německy · 1843",
    "Cause: vysoký: modré oči",
    "Marriage: Příčina: vysoký: modré oči",
  ]) {
    assert.ok(noted(line), line);
    assert.equal(behindNoted(`${line}. Dožil ve Lhotě.`, noted), /^Psáno/.test(line) ? undefined : "Dožil ve Lhotě.", line);
  }
  for (const line of [
    "Retirement: vysoký · modré oči · 1850 · Lhota · Čechy",
    "Retirement: vysoký · 1840 · Lhota · Čechy",
    "Retirement: modré oči · 1840",
    "Retirement: vysoký · modré oči · 1840 · Lhota",
    "Retirement: vysoký · modré oči · 1840 · Lhota · Čechy · vdovec",
    "Retirement: vysoký · modré oči a vousy · 1840",
    "Description: vysoký · modré oči",
    "Cause: vysoký",
    "modré oči: Cause: vysoký",
  ])
    assert.ok(!noted(line), line);
});

test("what is written behind a line of a fact begins with a whole character", () => {
  const noted = appNotedLine([{ kind: "RETI", date: "1952" }, { kind: "CAST", value: `${"Ve Lhotě u potoka. ".repeat(12)}😀 konec` } as Fact]);
  for (const [line, want] of [
    ["Retirement: 1952 𠮷田", "𠮷田"],
    ["Retirement: 1952𠮷田", "𠮷田"],
    ["Retirement: 1952. 𠮷田 ve Lhotě", "𠮷田 ve Lhotě"],
    ["Retirement: 1952 𝒜b", "𝒜b"],
    // (cut by the app where another character has the same first half)
    [`Stand: ${"Ve Lhotě u potoka. ".repeat(12)}😁 dožil`, "😁 dožil"],
  ] as const)
    assert.equal(behindNoted(line, noted), want, line);
  for (const line of ["Retirement: 1952 😀 dožil ve Lhotě", "Retirement: 1952😀dožil ve Lhotě", "Retirement: 1952 👨‍👩‍👧 dožil"]) assert.doesNotMatch(behindNoted(line, noted)!, /^[\uDC00-\uDFFF]/, line);
});
