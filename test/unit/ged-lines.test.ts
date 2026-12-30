// The tree for the Strom app is checked and written line by line, never one text of all of it in the memory
// (writeTreeGed): the same bytes and the same findings as of its text.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { writeFileAtomic, writeLinesAtomic } from "../../src/core/json.ts";
import { GedWriter, linesText } from "../../src/gedcom/lines.ts";
import { validateGedcom } from "../../src/gedcom/validate.ts";

function sample(): GedWriter {
  const w = new GedWriter();
  w.line(0, "HEAD");
  w.line(1, "SOUR", "STROM_RESEARCH");
  w.line(1, "CHAR", "UTF-8");
  w.record("@P0001@", "INDI");
  w.line(1, "NAME", "Řehoř /Lhoták/".normalize("NFD"));
  w.text(1, "NOTE", `první řádek\r\ndruhý 𐐷👨‍👩‍👧 Ελένη\rtřetí\n\n${"дом 家 ".repeat(200)}`);
  w.wrapped(1, "FILE", `data:image/jpeg;base64,${"QUJD".repeat(60_000)}`);
  w.line(1, "SEX", "X"); // a finding
  w.line(0, "TRLR");
  return w;
}

test("a file written by its lines is the file written as one text, of any length and script", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom lines ěš "));
  try {
    const w = sample();
    // more lines than are written at once, and exactly as many
    const many = Array.from({ length: 45_001 }, (_, i) => `1 NOTE řádek ${i} 𐐷`);
    for (const lines of [w.lines, many, many.slice(0, 20_000), ["0 HEAD"]]) {
      const text = linesText(lines);
      assert.equal(text, `${lines.join("\n")}\n`);
      writeLinesAtomic(path.join(dir, "a.ged"), lines);
      writeFileAtomic(path.join(dir, "b.ged"), text);
      assert.ok(fs.readFileSync(path.join(dir, "a.ged")).equals(fs.readFileSync(path.join(dir, "b.ged"))));
    }
    assert.deepEqual(fs.readdirSync(dir).sort(), ["a.ged", "b.ged"], "no half left");
    // one that fails leaves the file as it was and no half beside it
    const before = fs.readFileSync(path.join(dir, "a.ged"));
    const broken = new Proxy(many, { get: (t, k) => (k === "slice" ? () => { throw new Error("disk full"); } : Reflect.get(t, k)) });
    assert.throws(() => writeLinesAtomic(path.join(dir, "a.ged"), broken), /disk full/);
    assert.ok(fs.readFileSync(path.join(dir, "a.ged")).equals(before));
    assert.deepEqual(fs.readdirSync(dir).sort(), ["a.ged", "b.ged"]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("no line holds a line break; the findings of the lines are those of the text", () => {
  const w = sample();
  assert.ok(w.lines.every((l) => !/[\r\n]/.test(l)));
  for (const strict of [false, true]) {
    const of = validateGedcom(w.lines, { strict });
    assert.deepEqual(of, validateGedcom(w.toString(), { strict }));
    assert.ok(of.some((f) => f.message.startsWith("SEX")));
  }
});
