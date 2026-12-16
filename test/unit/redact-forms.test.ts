// strom error --note masks what the research knows in any of its forms: a name or a place declined (z Brna, v Praze,
// Lhotákovi, Lhotas) as well as written — by a common stem with short endings, no list of one language's endings — while
// the person's other words stay readable. Made-up people (Lhoták, Žofie, Lhota), Brno and Praha as any city; NFD as typed
// on a Mac; Cyrillic.

import { test } from "node:test";
import assert from "node:assert/strict";
import { MASK_CODE, Masker } from "../../src/core/redact.ts";
import { stromVocabulary } from "../../src/cli/vocab.ts";

const masker = () => new Masker({ key: Buffer.alloc(32, 7), vocabulary: stromVocabulary(), terms: ["Jan /Lhoták/", "Žofie /Lhotáková/", "Brno", "Praha", "Lhota", "Лхота"] });

/** The words of a note left as written (the codes dropped). */
const left = (m: Masker, note: string): string[] => m.note(note).replace(MASK_CODE, " ").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

test("a note: the forms of a known place or name masked — a changed ending (z Brna, v Praze), a longer one (Lhotákovi, Lhotas), NFD and Cyrillic", () => {
  const m = masker();
  for (const word of ["Brna", "Brnem", "Praze", "Prahy", "Prahou", "Lhoty", "Lhotě", "Lhotákovi", "Lhotákové", "Lhotas", "Lhotakowie", "Žofii", "Jana", "Лхоты", "Лхоте"]) {
    for (const form of [word, word.normalize("NFD"), word.toUpperCase()]) assert.deepEqual(left(m, `z ${form} dál`), ["z", "dál"], form);
  }
  // a code is the word's own, the same whatever its form of writing
  assert.equal(m.note("v Praze"), m.note("v Praze".normalize("NFD")));
  assert.equal(m.note("z Brna").normalize("NFC"), m.note("Z BRNA".toLowerCase()));
});

test("a note: a word that only begins as a known one stays readable — a short stem takes a short ending only; a known word of 3 letters one letter more", () => {
  const m = masker();
  const note = "pravda je, že stahování brněnský problém nevyřešilo, leden Janovice письмо Ярослав";
  assert.deepEqual(left(m, note), ["pravda", "je", "že", "stahování", "brněnský", "problém", "nevyřešilo", "leden", "Janovice", "письмо", "Ярослав"]);
  // nothing else of the note changed
  assert.match(m.note(note.normalize("NFD")), /^pravda je, že stahování brněnský problém nevyřešilo, leden Janovice письмо Ярослав$/u);
});

test("a code the masking made, kept as it is, never stops a path's parts from being masked", () => {
  const m = masker();
  // a user's folder, a folder named by a word of strom's: masked as with no code among them
  const user = m.text("/Users/update/‹abcde›");
  assert.match(user, /^\/Users\/‹[0-9a-f]{5}›\/‹abcde›$/u, user);
  assert.ok(!user.includes("update"), user);
  const vol = m.text("open /Volumes/Data/Beta/x‹abcde› failed");
  assert.ok(!vol.includes("Beta"), vol);
  assert.ok(!vol.includes("‹‹"), vol);
  // never doubled: alone, in a quote, among words, a path's own part
  assert.equal(m.text("‹abcde›, ‹12345›"), "‹abcde›, ‹12345›");
  assert.equal(m.text('research "‹abcde›" not found'), 'research "‹abcde›" not found');
  assert.equal(m.text("~/Documents/Strom/‹abcde›"), "~/Documents/Strom/‹abcde›");
  const glued = m.text("Lhota‹abcde›Lhoták");
  assert.ok(glued.includes("‹abcde›") && !/Lhot/u.test(glued), glued);
});

test("a whole date is one code before the words are cut — dots, slashes, spaces that do not break, a month's name, a Roman month; a version, an ID, a range, a time stay (audit R2)", () => {
  const m = masker();
  const dates = ["2.3.1850", "2. 3. 1850", "2.\u00a03.\u00a01850", "2.\u202f3.\u202f1850", "02/03/1850", "3/14/1850", "1850-03-02", "1850/3/2", "1850.03.02", "2-3-1850", "2. března 1850", "2. März 1850", "2 marca 1850", "2. III. 1850", "March 2, 1850", "2nd March 1850", "2 марта 1850", "1850年3月2日"];
  for (const d of dates) {
    for (const form of [d, d.normalize("NFD")]) {
      assert.match(m.note(`dne ${form} ve mlýně`), /^dne ‹[0-9a-f]{5}› ve mlýně$/u, form);
      assert.match(m.text(`cannot read ${form} here`), /^cannot read ‹[0-9a-f]{5}› here$/u, form);
    }
  }
  const kept = "strom 1.44.0, 1.12.10, v1.44.0-beta.2, P0012, S0003, B0001:12-40, roky 1850–1860, 1850 1851 1852, 3 of 1850, 12:30, 192.168.1.20, 2026-12-16T10:00:00Z";
  assert.equal(m.note(kept), kept);
  assert.equal(m.text("at 2026-12-16T10:00:00Z strom 1.44.0 read P0012 and B0001:12-40"), "at 2026-12-16T10:00:00Z strom 1.44.0 read P0012 and B0001:12-40");
});

test("a note's phone number is one code: a country's prefix, groups of digits; a count or a list of years stays (audit R2)", () => {
  const m = masker();
  for (const p of ["+420 777 123 456", "+420\u00a0777\u00a0123\u00a0456", "00420 602-123-456", "+1 (555) 123-4567", "+49 30 1234 5678", "777 123 456", "602-123-456", "06 12 34 56 78"]) {
    assert.match(m.note(`volat ${p}, prosím`), /^volat ‹[0-9a-f]{5}›, prosím$/u, p);
  }
  for (const k of ["staženo 120 stránek z 3 knih", "roky 1850 1851 1852", "verze 1.44.0", "B0001:12-40"]) assert.equal(m.note(k), k);
});

test("a version whose last part has three digits stays readable — a dotted date without a space takes a year of 4 digits; with spaces a short year is still a date (R2 finding 2)", () => {
  const m = masker();
  for (const v of ["2.1.350", "10.9.200", "1.12.100", "3.4.567.89", "120.1.2"]) {
    assert.equal(m.note(`Claude Code ${v} spadl`), `Claude Code ${v} spadl`, v);
    assert.equal(m.text(`cannot read ${v} here`), `cannot read ${v} here`, v);
  }
  for (const d of ["2. 1. 350", "2.3.1850", "1850.3.2", "2. 1. 50"]) assert.match(m.note(`dne ${d} ve mlýně`), /^dne ‹[0-9a-f]{5}› ve mlýně$/u, d);
});

test("a phone number in strom's own messages (doctor, a log's line, why a fetch) is one code too; a version, an ID, a time, a list of years, an address of a computer stay (R2 finding 1)", () => {
  const m = masker();
  for (const p of ["+420 777 123 456", "+420\u00a0777\u00a0123\u00a0456", "602 12 34 56", "0041 44 123 45 67", "777 123 456", "+1 (555) 123-4567"]) {
    for (const form of [p, p.normalize("NFD")]) assert.match(m.text(`cannot read ${form} here`), /^cannot read ‹[0-9a-f]{5}› here$/u, form);
  }
  const kept = "at 2026-12-16T10:00:00Z strom 1.44.0 read P0012 and B0001:12-40 from 192.168.1.20:8080 years 1850 1851 1852 pid 36212 took 1234 ms";
  assert.equal(m.text(kept), kept);
});
