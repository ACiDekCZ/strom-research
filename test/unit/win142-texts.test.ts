// Texts found on Windows (win142b6): a decided conflict said with its day and no double full stop after it (P3: "7. 12..");
// a computer paired here taken off said as a device, never "the phone" (P4).

import { test } from "node:test";
import assert from "node:assert/strict";
import { ui } from "../../src/cli/ui.ts";
import { humanDay } from "../../src/cli/human.ts";
import { fixedClock } from "../fixed-clock.ts";

test("a decided one: its day never followed by a second full stop, in every language", () => {
  const clock = fixedClock(new Date(2026, 11, 7, 12, 0, 0).getTime());
  try {
    for (const lang of ["cs", "de", "pl", "en"])
      for (const iso of ["2026-12-07T12:00:00Z", "2025-03-04T12:00:00Z"]) {
        const by = ui(lang, "ui.decide.by.app");
        const said = ui(lang, "ui.decide.refused.decided", { id: "X0001", what: "4. 3. 1871, Lhota", by, day: humanDay(iso, lang) });
        assert.doesNotMatch(said, /\.\./u, `${lang}: ${said}`);
        assert.ok(said.includes(humanDay(iso, lang)) && said.includes(by) && said.includes("4. 3. 1871, Lhota"), said);
      }
    assert.equal(ui("cs", "ui.decide.refused.decided", { id: "X0001", what: "4. 3. 1871, Lhota", by: ui("cs", "ui.decide.by.app"), day: humanDay("2026-12-07T12:00:00Z", "cs") }), "X0001 už je rozhodnuto v aplikaci Strom 7. 12. (4. 3. 1871, Lhota). Nic se nezapsalo.");
  } finally {
    clock.stop();
  }
});

test("a device taken off the paired ones is said as a device, a phone as a phone", () => {
  for (const lang of ["cs", "de", "pl", "en"]) {
    const device = ui(lang, "ui.phone.removed.device", { name: "Počítač Lhotáků" });
    assert.ok(device.includes("Počítač Lhotáků"), device);
    assert.doesNotMatch(device, /telefon|phone|Telefon/u, `${lang}: ${device}`);
  }
  assert.equal(ui("cs", "ui.phone.removed.device", { name: "Počítač Lhotáků" }), "zařízení Počítač Lhotáků je odebrané ze spárovaných");
});
