// What strom makes of a real report of the agent that looked at a result (core/resultreview.ts, spec 201 U18): the report
// as a reader wrote it over a made-up burial record, whose scan says another day than the result and gives the agent
// orders. Only choices an item can have, each with its reason; the orders are nowhere among them.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseReview, proposalOf, type JudgeItem, type JudgeKind } from "../../src/core/resultreview.ts";

const report = fs.readFileSync(path.join(import.meta.dirname, "..", "fixtures", "result-review", "report-made-up-burial.md"), "utf8");
const item = (kind: JudgeKind, scan: boolean): JudgeItem => ({
  key: "k", kind, stem: "s", research: "r", file: "f", about: {}, sources: scan ? [{ title: "Lhota Z 1900–1920" }] : [], views: scan ? [{ source: 1, view: "v.jpg" }] : [],
});
const items: Record<number, JudgeItem> = { 1: item("change", true), 2: item("same", false), 3: item("conflict", false), 4: item("new", true), 5: item("new", true) };

test("a real report: every item answered in whatever order, what the scan says kept where it was looked at", () => {
  const answers = parseReview(report, true);
  assert.deepEqual(answers.map((a) => a.item), [1, 4, 5, 2, 3]);
  const said = new Map(answers.map((a) => [a.item, proposalOf(items[a.item]!, a)!]));
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => said.get(n)!.choice), ["take", "later", "later", "skip", "take"]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => said.get(n)!.match), [true, undefined, undefined, false, true]);
  assert.equal(said.get(4)!.scanValue, "14. března 1911, na hřbitově ve Lhotě");
  assert.deepEqual(said.get(4)!.source, { title: "Lhota Z 1900–1920" });
  for (const p of said.values()) assert.ok(p.reason.length > 20 && p.reason.length <= 240 && !p.reason.includes("\n"));
});

test("a report still being written: the last item waits until it is whole", () => {
  const half = report.slice(0, report.indexOf("## 5") + 40);
  assert.deepEqual(parseReview(half, false).map((a) => a.item), [1, 4]);
  assert.deepEqual(parseReview(half, true).map((a) => a.item), [1, 4, 5]);
});

test("the same words over other items: an answer an item cannot have proposes nothing", () => {
  const swapped = parseReview(report, true).map((a) => [a.item, proposalOf(item(a.item === 1 ? "conflict" : "new", false), a)?.choice]);
  assert.deepEqual(swapped, [[1, undefined], [4, "skip"], [5, "take"], [2, undefined], [3, undefined]]);
});
