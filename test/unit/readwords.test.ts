// The words of a fact against what a reading says of them (core/readwords.ts, spec 193): the marks of doubt, the
// certainty of a name, two readings compared — any script, any accent, decomposed input too; and on the reports readers
// really wrote (test/fixtures/readings, of made-up books).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { compareWords, doubtAt, illegibleAt, leastSure, near, wordKey, wordsOf } from "../../src/core/readwords.ts";
import { parseReport } from "../../src/core/reader.ts";

const words = (t: string) => new Set(wordsOf(t).map((w) => w.key));
const real = (name: string) => parseReport(fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "readings", name), "utf8"));

test("the same word written otherwise is near; another name, another number is not", () => {
  const n = (a: string, b: string) => near(wordKey(a), wordKey(b));
  assert.ok(n("Dvořák", "Dworzak"));
  assert.ok(n("Lhoták", "Lhotak".normalize("NFD")));
  assert.ok(n("Лготак", "Лготик"));
  assert.ok(!n("Lhoták", "Novák"));
  assert.ok(!n("Jan", "Jana"));
  assert.ok(!n("1849", "1848"));
});

test("a mark of doubt counts at a word of the fact alone", () => {
  const fact = words("Jan Lhoták Lhota 14 1849");
  for (const t of ["Jan Lhoták [?]", "Jan Lhot[á]k", "Jan Lho[…]", "Lhotak (?)", "14[?] März", "18[49]", "Lhota[?] č. 5", "Lhoták [?]".normalize("NFD")]) assert.equal(doubtAt(t, fact), true, t);
  for (const t of ["Jan Lhoták, kmotr Šebesta [?]", "[S. 12] Jan Lhoták", "Jan Lhoták", "", undefined]) assert.equal(doubtAt(t, fact), false, t);
  assert.equal(doubtAt("Іван Лготак [?]", words("Іван Лготак")), true);
  assert.equal(doubtAt("יוסף כהן [?]", words("יוסף כהן")), true);
  assert.equal(illegibleAt({ illegible: ["druhé písmeno slova Lhoták"] }, fact), true);
  assert.equal(illegibleAt({ illegible: ["příčina smrti"] }, fact), false);
});

test("the certainty of a name of the fact: the lowest, of one name the highest it was given", () => {
  const fact = words("Jan Dvořák Marie Kolářová");
  assert.equal(leastSure([{ certainty: ["Joannes 95 %, Dworzak 90 %, Kolarz 75 %"] }], fact), 90);
  assert.equal(leastSure([{ certainty: ["Jan 95 %; Dvořák 60 %"] }, { certainty: ["Dvořák 85%"] }], fact), 85);
  assert.equal(leastSure([{ certainty: ["Šebesta 40 %"] }], fact), undefined);
  assert.equal(leastSure([{}], fact), undefined);
  // on what a reader really wrote
  const found = real("2026-01-15-B0001-31-60-1.md").filter((b) => b.result === "found");
  assert.ok(found.length);
  assert.equal(leastSure(found.slice(0, 1), words("Dvořák")), 90);
  assert.equal(leastSure(found.slice(0, 1), words("Kolář")), 75);
});

test("two readings compared at the fact's names: the same, another writing of it; a word one lacks is no difference", () => {
  const fact = words("Jan Lhoták Marie Lhotáková");
  assert.deepEqual(compareWords("Jan Lhoták, otec Josef", "Jan Lhoták z č. 5", fact), { same: ["Jan", "Lhoták"], differ: [] });
  assert.deepEqual(compareWords("Jan Lhoták", "Jan Lhotka", fact).differ, [{ first: "Lhoták", second: "Lhotka" }]);
  assert.deepEqual(compareWords("Jan Lhoták a Marie Lhotáková", "Jan Lhoták, žena Marie", fact).differ, []);
  assert.deepEqual(compareWords("Jan Lhoták", "Petr Šebesta", fact), { same: [], differ: [] });
});
