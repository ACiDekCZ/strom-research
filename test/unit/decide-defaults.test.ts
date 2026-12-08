// The default reason of a decision given in the Strom app without one (spec 175 N4): the same sentence on this computer
// and on a device of the home network — the device named there — in each language of the research.

import { test } from "node:test";
import assert from "node:assert/strict";
import { decideDefaults } from "../../src/core/decide.ts";

test("spec 175 N4: one default reason for the app here and a device, the device named", () => {
  const here = decideDefaults("cs");
  const device = decideDefaults("cs", { id: "dv_aaaaaaaaaaaaaaaa", name: "Telefon Lhotáků" });
  assert.equal(here.conflict(undefined), "vybráno v aplikaci Strom (rozhodnutí uživatele)");
  assert.equal(device.conflict(undefined), "vybráno v aplikaci Strom na zařízení Telefon Lhotáků (rozhodnutí uživatele)");
  // a reason of the person's: theirs, on both alike
  assert.equal(here.conflict("Podle matriky Lhota"), "Podle matriky Lhota (rozhodnutí uživatele)");
  assert.equal(device.conflict("Podle matriky Lhota"), here.conflict("Podle matriky Lhota"));
  assert.equal(here.hypothesis({ variant: "A", again: false }), "rozhodnuto v aplikaci Strom: varianta A");
  assert.equal(device.hypothesis({ variant: "A", again: false }), "rozhodnuto v aplikaci Strom na zařízení Telefon Lhotáků: varianta A");
  assert.equal(device.hypothesis({ variant: "B", again: true }), "změněno v aplikaci Strom na zařízení Telefon Lhotáků: varianta B");
  assert.equal(device.hypothesis({ abandon: true, again: false }), "neplatí žádná z variant – rozhodnuto v aplikaci Strom na zařízení Telefon Lhotáků");
  // a device without a name: its ID
  assert.equal(decideDefaults("en", { id: "dv_aaaaaaaaaaaaaaaa" }).conflict(undefined), "picked in the Strom app on the device dv_aaaaaaaaaaaaaaaa (the user's decision)");
  for (const lang of ["de", "pl"]) {
    const d = decideDefaults(lang, { id: "dv_aaaaaaaaaaaaaaaa", name: "Лхота" });
    assert.match(d.conflict(undefined), /Лхота/u);
    assert.match(d.hypothesis({ variant: "A", again: false }), /Лхота.*A/u);
    assert.notEqual(d.conflict(undefined), decideDefaults("en", { id: "dv_aaaaaaaaaaaaaaaa", name: "Лхота" }).conflict(undefined), lang);
  }
});
