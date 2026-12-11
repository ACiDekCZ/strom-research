// strom conflict show says where a decided conflict was decided, after the decision — in the terminal, in the Strom app,
// on a device of the home network — as --json says it (decidedIn, decidedVia)
// (found by the verification of the documentation of 177: only --json told it).

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import type { Conflict } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

test("strom conflict show: the decision says where it was decided (cs, de, pl, en)", opts, async () => {
  const w = new World();
  await w.withTree();
  await w.ok(["lang", "cs"]);
  await w.ok(["person", "add", "Josef /Lhoták/", "--sex", "M"]); // P1
  await w.ok(["conflict", "add", "Rok narození Josefa", "--about", "P1", "--fact", "BIRT", "--claim", "1885", "--claim", "1884"]); // X0001
  await w.ok(["conflict", "resolve", "X0001", "--resolution", "1885", "--reasoning", "Starší záznam"]);
  const shown = await w.ok(["conflict", "show", "X0001"]);
  assert.match(shown.out, /^rozhodnutí {2}1885 \(v terminálu\)$/m, shown.out);
  const c = (await w.ok(["conflict", "show", "X0001", "--json"])).json.conflict as Conflict;
  assert.equal(c.decidedBy, "user");
  for (const [lang, said] of [["de", "(im Terminal)"], ["pl", "(w terminalu)"], ["en", "(in the terminal)"]] as const) {
    await w.ok(["lang", lang]);
    assert.ok((await w.ok(["conflict", "show", "X0001"])).out.includes(`1885 ${said}`), lang);
  }
  w.cleanup();
});
