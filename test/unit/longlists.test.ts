// Lists as long as a large tree: never an argument each (found with 28 229 people, 142 013 changes: the sync ended in
// "Maximum call stack size exceeded" as it said them).

import { test } from "node:test";
import assert from "node:assert/strict";
import { addAll, greatestOf, keepOnly, leastOf } from "../../src/core/longlists.ts";
import { lines } from "../../src/cli/format.ts";

/** More than any call takes as its arguments. */
const MANY = 1_000_000;
const many = Array.from({ length: MANY }, (_, i) => i);

test("a list longer than a call's arguments can be: added, sifted, its least and greatest told, said line by line", () => {
  assert.throws(() => Math.max(...many), RangeError);
  const to = [-1];
  addAll(to, many);
  assert.deepEqual([to.length, to[0], to[1], to.at(-1)], [MANY + 1, -1, 0, MANY - 1]);
  keepOnly(to, (n) => n % 2 === 0);
  assert.deepEqual([to.length, to[0], to[1], to.at(-1)], [MANY / 2, 0, 2, MANY - 2]);
  assert.deepEqual([leastOf(many), greatestOf(many)], [0, MANY - 1]);
  const said = lines("head", many.map(String), undefined, "end");
  assert.equal(said.split("\n").length, MANY + 2);
  assert.ok(said.startsWith("head\n0\n1\n") && said.endsWith(`\n${MANY - 1}\nend`));
});

test("the same as the calls they stand for, of a short list and of none", () => {
  assert.deepEqual([leastOf([]), greatestOf([])], [Math.min(), Math.max()]);
  assert.deepEqual([leastOf([3, -2, 7]), greatestOf(new Map([["a", 3], ["b", 7]]).values())], [-2, 7]);
  assert.ok(Number.isNaN(leastOf([1, NaN, 2])) && Number.isNaN(greatestOf([1, NaN, 2])));
  const list = ["a", "b", "c"];
  keepOnly(list, () => true);
  assert.deepEqual(list, ["a", "b", "c"]);
  keepOnly(list, () => false);
  assert.deepEqual(list, []);
  // a list within the lines: as its items one by one, nothing of what is not there, an empty line kept
  assert.equal(lines("a", ["b", undefined, false, ""], [], "c"), lines("a", ...["b", undefined, false, ""] as const, "c"));
});
