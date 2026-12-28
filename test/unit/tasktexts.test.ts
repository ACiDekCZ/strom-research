// What looks like a telephone number in the texts that go out with a task (spec 201 U2b): shown to the person before
// the file is made — also one written without its country and without a word saying what it is, never the number of a
// book, an image or an archive.

import { test } from "node:test";
import assert from "node:assert/strict";
import { leftovers, type OutText } from "../../src/core/tasktexts.ts";
import type { Living } from "../../src/core/handfields.ts";
import type { Tree } from "../../src/core/tree.ts";

const nobody = { list: () => [] } as unknown as Tree;
const phones = (text: string, more: Partial<OutText> = {}): string[] =>
  leftovers(nobody, [{ id: "P0002", path: "notes.1.text", kind: "free", text, ...more }], { ids: new Set<string>() } as unknown as Living).phones.map((p) => p.words);

test("a telephone number is shown with its country or a word, and nine digits by threes without either", () => {
  for (const text of [
    "+420 777 123 456", "00420 602-123-456", "tel. 777123456", "Telefon: 777 123 456", "777 123 456", "Volat 602-123-456.", "Kontakt 777.123.456, večer",
    "Lhoták (777\u00a0123\u00a0456)", "0903 123 456", "tel. č. 777 123 456", "Ανδρέας 697 123 456", "strýc 777 123 456",
  ])
    assert.equal(phones(text).length, 1, text);
  assert.equal(phones("777 123 456, 602 654 321").length, 2);
  assert.equal(phones("tel. 777 123 456 nebo 602 654 321").length, 2);
});

test("a number of a book, an image or an archive is no telephone; neither is an amount nor a part of a longer number", () => {
  for (const text of [
    "sign. 777 123 456", "inv. č. 602 123 456", "kniha 602 123 456", "Knihy č. 602 123 456", "snímek 777 123 456", "snímky: 201-202-203", "snímky 201, 202, 203", "Sni\u0301mek 777 123 456",
    "film 777 123 456", "fol. 201 202 203", "Bild Nr. 777 123 456", "sygn. 777 123 456", "image no. 777 123 456", "007 548 211", "100 200 300", "12 345 678 901", "777 123 456 789",
    "777 000 000 zl.", "B0001/777-123-456", "777-123-456/12", "1850-1860", "5. 5. 1990", "č. p. 777", "A777 123 456",
  ])
    assert.deepEqual(phones(text), [], text);
  for (const path of ["locator", "callNumber", "folio", "image", "events.E0001.citations.1.locator"]) assert.deepEqual(phones("777 123 456", { path, kind: "record" }), [], path);
  assert.equal(phones("777 123 456", { path: "transcript", kind: "record" }).length, 1);
  assert.deepEqual(phones("https://archiv.example.org/777 123 456", { kind: "url" }), []);
});
