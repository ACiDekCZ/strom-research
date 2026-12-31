// The tree for the app built by a bridge's thread that keeps what it read (core/json.ts keepReads, K071): the same file,
// byte for byte, as one read whole from the disk; built again, its records not read again; a record changed meanwhile
// told at once.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { buildGed } from "../../src/core/liveged.ts";
import { head as headOf } from "../../src/core/git.ts";
import { keepReads, readsCount } from "../../src/core/json.ts";
import { fixedClock } from "../fixed-clock.ts";

const opts = { skip: !hasGit };
const PERSON = { tty: true };

/** Every file of the research and its settings as it was a while ago (a file changed a moment ago is never kept). */
function settle(dir: string, at: Date): void {
  for (const e of fs.readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (e.isFile()) fs.utimesSync(path.join(e.parentPath, e.name), at, at);
  }
}

test("tree.ged with what was read kept: the same bytes as read whole, not read again, a change told at once", opts, async () => {
  // the files' age is told by the clock: a fixed one (ZAKLAD §10)
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1850"], PERSON);
    await w.ok(["person", "add", "Anna /Lhotáková/", "--sex", "F", "--born", "1852"], PERSON);
    await w.ok(["person", "add", "Иван /Лхота/", "--sex", "M", "--born", "1878"], PERSON);
    await w.ok(["family", "add", "--partner", "P0001", "--partner", "P0002", "--child", "P0003"], PERSON);
    await w.ok(["source", "add", "Kniha usedlíků 東京", "--kind", "other", "--date", "1900"], PERSON);
    await w.ok(["event", "add", "P0001", "EVEN", "--label", "Prodej pole", "--date", "23 DEC 1900", "--cite", "S0001", "--locator", "fol. 5", "--with", "witness:Jan Lhota (soused)"], PERSON);
    // (when the file was made stands in it to a second, and the clock runs on: left out)
    const build = () =>
      buildGed({ root: w.cwd, env: w.env, head: headOf(w.cwd) ?? "", version: "3.40.0", links: [], budgetMs: 0 })
        .bytes.toString("utf8")
        .replace(/^1 _STROM_ASOF .*$/mu, "1 _STROM_ASOF");

    // (settled before and after: what the build keeps beside the research, of the files as they are then)
    const past = new Date(Date.now() - 60_000);
    settle(w.dir, past);
    const whole = build(); // read whole from the disk (nothing kept in this process yet)
    settle(w.dir, past);
    keepReads();
    const first = build();
    assert.equal(first, whole, "the same file as read whole");
    const before = readsCount.read;
    const second = build();
    assert.equal(second, whole);
    assert.equal(readsCount.read - before, 0, "built again: nothing read again");
    assert.ok(readsCount.kept > 0);

    // a record changed (strom writes it anew): told at once
    await w.ok(["person", "edit", "P0003", "--name", "Ivan /Lhota/", "--reason", "přepis jména latinkou"], PERSON);
    const changed = build();
    assert.match(changed, /^1 NAME Ivan \/Lhota\//mu);
    assert.doesNotMatch(changed, /Иван/u);
  } finally {
    w.cleanup();
    clock.stop();
  }
});
