// The excerpts kept beside a research: what an export uses stays when strom tidies (else a part of a large research's
// is made again and again), and the quality reached under the limit stays while the size moves round it (else every
// image of the file is another one after each entry added or taken away, and the app's backups hold both).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import type { Source } from "../../src/core/model.ts";
import { planExcerpts } from "../../src/core/excerpt.ts";
import { Tree } from "../../src/core/tree.ts";
import { LIMITS, tidy, tidyPlan } from "../../src/core/tidy.ts";
import { opts, world } from "./excerpts.helpers.ts";
import { fixedClock } from "../fixed-clock.ts";

const DAY = 24 * 3600_000;

/** Six people of the big scan, each cited by an entry of their own (S0001–S0006). */
async function entries() {
  const w = await world();
  for (let i = 0; i < 6; i++) {
    await w.ok(["source", "add", `Křest ${i + 1}`, "--clip", `B1:4@${(0.02 + (i % 3) * 0.32).toFixed(2)},${i < 3 ? "0.05" : "0.55"},0.28,0.35`]);
    await w.ok(["person", "add", `Jan ${"I".repeat(i + 1)} /Lhoták/`, "--sex", "M", "--born", `185${i}-01-01`, "--cite", `S000${i + 1}`]);
  }
  const shared = path.join(w.home, "shared");
  const plan = (maxBytes: number, more: { budgetMs?: number; steady?: boolean } = { steady: true }) => {
    const tree = Tree.open(w.cwd, w.env);
    const made = planExcerpts(tree, shared, { quality: "normal", for: "family", maxBytes, ...more });
    const jpeg = (id: string) => Buffer.from(made.of(tree.get<Source>(id)!)[0]?.jpeg ?? []).toString("base64");
    return { level: made.report.level, later: made.report.later, bytes: made.report.bytes, jpeg };
  };
  return { w, shared, plan, dir: path.join(w.cwd, ".strom", "excerpts") };
}

test("the quality reached under the limit stays while the size moves round it: raised again only under four fifths of it", opts, async () => {
  const { w, plan, dir } = await entries();
  try {
    const whole = plan(1e9).bytes;
    // all six are just over the limit, five of them just under it
    const limit = whole - 1;
    const first = plan(limit);
    assert.equal(first.level, "small", "over the limit: made smaller");
    await w.ok(["person", "retract", "P0006", "--reason", "omyl"]);
    const five = plan(limit);
    assert.equal(five.level, "small", "an entry less, still close to the limit: the same quality");
    assert.equal(five.jpeg("S0001"), first.jpeg("S0001"), "the same bytes");
    // an export asked for once with settings of its own neither follows it nor changes it
    assert.equal(plan(limit, {}).level, "normal");
    assert.equal(plan(whole * 2).level, "normal", "another limit: worked out anew");
    // the images left for later say nothing of the size: not raised by them
    fs.rmSync(dir, { recursive: true });
    const cold = plan(limit, { steady: true, budgetMs: -1 });
    assert.deepEqual([cold.later.length, cold.level], [5, "small"], "none made yet, no time: the quality stays");
    // under four fifths of the limit: raised, and kept so
    for (const p of ["P0004", "P0005"]) await w.ok(["person", "retract", p, "--reason", "omyl"]);
    assert.equal(plan(limit).level, "normal");
    assert.ok(!fs.existsSync(path.join(w.cwd, ".strom", "excerpts-level.json")));
  } finally {
    w.cleanup();
  }
});

test("what an export uses is not tidied away, however much it is; the longest unused beyond the limit goes", opts, async () => {
  const { w, plan, dir, shared } = await entries();
  const clock = fixedClock();
  try {
    const limit = plan(1e9).bytes - 1;
    const first = plan(limit);
    const names = fs.readdirSync(dir).sort();
    assert.equal(names.length, 12, "each at the quality asked for and at the one that fits");
    const age = (days: number) => {
      const at = new Date(Date.now() - days * DAY);
      for (const f of names) fs.utimesSync(path.join(dir, f), at, at);
    };
    // others take the whole limit (sparse: big, nothing written)
    const big = path.join(dir, "full-S0009-M0009-aaaaaaaaaaaaaaaa.jpg");
    fs.writeFileSync(big, "");
    fs.truncateSync(big, LIMITS.excerpts.bytes);
    const looked = new Date(Date.now() - DAY);
    fs.utimesSync(big, looked, looked);
    const planned = () => tidyPlan(Tree.open(w.cwd, w.env)).items.filter((i) => i.kind === "excerpts").map((i) => path.basename(i.path)).sort();
    age(LIMITS.excerpts.days + 6);
    assert.deepEqual(planned(), names, "unused for long, beyond the limit: they go");
    // an export uses them since the plan was made: they stay
    const before = tidyPlan(Tree.open(w.cwd, w.env));
    plan(limit);
    tidy(Tree.open(w.cwd, w.env), before, "person");
    assert.deepEqual(planned(), []);
    // …and the next export makes none of them again: the scan they are cut from is not even here
    const stamps = () => names.map((f) => fs.statSync(path.join(dir, f)).mtimeMs);
    const was = stamps();
    const scans = fs.readdirSync(shared, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".jpg"));
    assert.ok(scans.length);
    for (const f of scans) fs.truncateSync(path.join(shared, f), 0);
    const again = plan(limit);
    assert.deepEqual([again.level, again.later, again.jpeg("S0001")], [first.level, [], first.jpeg("S0001")]);
    assert.deepEqual(stamps(), was, "their time renewed once a day at most");
  } finally {
    clock.stop();
    w.cleanup();
  }
});
