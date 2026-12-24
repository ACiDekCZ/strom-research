// A source with no place of its own in the book is given one by the Strom app: that of the first citation in the file —
// a couple's or a name's as well as an event's. A tree nobody touched says nothing of it (1223 E6); a page the user did
// write is still heard. Made-up names only.

import assert from "node:assert/strict";
import { test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import type { Source } from "../../src/core/model.ts";
import { PERSON, given, inRecord, open, send, waits } from "./sync-delete-matrix.helpers.ts";

const COUPLE = ["family", "add", "--partner", "P1", "--partner", "P2"];
const at = (locator: string) => ["--cite", "S1", "--locator", locator];
const birth = ["event", "add", "P1", "BIRT", "--date", "1850", ...at("fol. 46"), "--status", "probable"];

/** The app's page of a source: written on its record. */
const paged = (page: string) => (t: string) => inRecord(t, "S0001", (r) => r.replace(/\n1 TITL [^\n]*/u, (l) => `${l}\n1 PAGE ${page}`));

for (const [what, page, commands] of [
  ["the couple alone", "fol. 45", [[...COUPLE, ...at("fol. 45")]]],
  ["the couple, their wedding by no record", "fol. 45", [[...COUPLE, ...at("fol. 45")], ["event", "add", "F1", "MARR", "--date", "1850"]]],
  ["two couples, each at another page", "fol. 45", [[...COUPLE, ...at("fol. 45")], ["family", "add", "--partner", "P1", "--partner", "P3", ...at("fol. 47")]]],
  ["a name alone", "fol. 45", [["name", "add", "P1", "Matouš /Lhota/", ...at("fol. 45"), "--status", "probable"]]],
  ["a name, and a birth at another page", "fol. 45", [["name", "add", "P1", "Matouš /Lhota/", ...at("fol. 45"), "--status", "probable"], birth]],
  ["the couple, and a birth at another page", "fol. 46", [[...COUPLE, ...at("fol. 45")], birth]],
] as const)
  test(`a source cited by ${what}: a tree nobody touched changes nothing, a page written in the app does (E6)`, { skip: !hasGit }, async () => {
    const w = new World();
    try {
      await w.withTree("Lhotákovi");
      for (const [name, sex] of [["Matouš /Lhoták/", "M"], ["Rozálie /Hluchavka/", "F"], ["Dorota /Hluchavka/", "F"]] as const) await w.ok(["person", "add", name, "--sex", sex], PERSON);
      await w.ok(["source", "add", "Zápis ve Lhotě", "--kind", "baptism", "--transcript", "Zapsáno."], PERSON);
      for (const c of commands) await w.ok([...c], PERSON);
      const text = given(w);
      const before = open(w).get<Source>("S0001");
      assert.deepEqual((await send(w, paged(page)(text))).changes, []);
      assert.deepEqual(open(w).get<Source>("S0001"), before);
      assert.deepEqual(waits(w), []);
      const { changes } = await send(w, paged("fol. 99")(text));
      assert.deepEqual(changes.map((c) => [c.sourceId, c.fields]), [["S0001", ["page"]]]);
    } finally {
      w.cleanup();
    }
  });
