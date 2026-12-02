// The house of an address the Strom app sends (core/import.ts houseOf): the word for a house left out in any language
// the app writes it in — "dom nr 31" (pl), "No 31" without its dot (en) the same house as "31", never a house of its
// own beside it; a street's name stays whole (1201).

import { test } from "node:test";
import assert from "node:assert/strict";
import { houseOf } from "../../src/core/import.ts";

test("houseOf: čp., Nr., House No., dom nr, No/Nr without a dot and № → the number; a street, a name stays", () => {
  for (const a of ["čp. 31", "č. p. 31", "Nr. 31", "House No. 31", "Haus Nr. 31", "dom nr 31", "dom nr. 31", "nr 31", "No 31", "No. 31", "№ 31", "Dom  Nr  31"]) {
    assert.equal(houseOf(a), "31", a);
  }
  assert.equal(houseOf("č. p. 31".normalize("NFD")), "31", "decomposed input read as composed");
  assert.equal(houseOf("Nordweg 5"), "Nordweg 5", "a street beginning with No… stays");
  assert.equal(houseOf("Nowa Lhota 7"), "Nowa Lhota 7");
  assert.equal(houseOf("Mill Lane"), "Mill Lane");
  assert.equal(houseOf("Лхота 5"), "Лхота 5");
});
