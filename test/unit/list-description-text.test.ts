// A list's description as taken (descriptionText, spec 190 W4): no control characters and no format characters either
// (17. 12. N1: a bidi override turned a name round where the app draws it) — the joiners an emoji, Persian or an Indic
// script needs stay.

import { test } from "node:test";
import assert from "node:assert/strict";
import { descriptionText } from "../../src/core/applists.ts";
import type { Tree } from "../../src/core/tree.ts";

// no picture in these texts: the tree is never asked
const tree = {} as Tree;

test("17. 12. N1: bidi overrides, isolates, zero-width and other format characters (Cf) taken out of a description; ZWJ and ZWNJ kept", () => {
  const bidi = "Kapradin \u202Etxt.exe\u202C Lhoták \u2066(1880)\u2069 \u202Dnaopak\u202C \u200Eznak\u200F";
  assert.equal(descriptionText(tree, bidi).text, "Kapradin txt.exe Lhoták (1880) naopak znak");
  // zero width space, word joiner, soft hyphen, BOM inside, an invisible tag character, Arabic letter mark
  assert.equal(descriptionText(tree, "Lho\u200Bták\u2060 Lho\u00ADta\uFEFF \u{E0041}Лхота\u061C").text, "Lhoták Lhota Лхота");
  // a family emoji (ZWJ), Persian with a ZWNJ, Devanagari with a ZWJ: as written
  const kept = "Rodina 👨\u200D👩\u200D👧 · می\u200Cخواهم · क्\u200Dष";
  assert.equal(descriptionText(tree, kept).text, kept);
  // decomposed input with a format character: NFC, the character gone
  assert.equal(descriptionText(tree, "Kapradin\u202E Lhoták – Dolní Lhota".normalize("NFD")).text, "Kapradin Lhoták – Dolní Lhota");
  // only format characters: no text, refused as an empty one
  assert.throws(() => descriptionText(tree, "\u202E\u200B\u2066"), /no text/u);
  // a heading and a bullet keep their marks once the format character before them is gone
  assert.equal(descriptionText(tree, "\u200E## Vojáci\n\n\u2067- Kapradin").text, "## Vojáci\n\n- Kapradin");
});
