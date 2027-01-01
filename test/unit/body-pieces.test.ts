// What the bridge reads in pieces — a request's body, a strom's words — is never made text piece by piece: a letter of
// several bytes cut between two of them would be damaged. The stream decodes (setEncoding), or the bytes are put together
// first. That a cut letter comes whole: batches.test (a batch's note), live-read.test (a reading's), material-sort.test.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

test("the bridge never makes text of one piece of a body", () => {
  const core = path.join(import.meta.dirname, "..", "..", "src", "core");
  const files = fs.readdirSync(core).filter((f) => /^(live|warmwriter|phone|device|receive|handin).*\.ts$/.test(f));
  assert.ok(files.length > 5);
  const wrong = files.flatMap((f) => fs.readFileSync(path.join(core, f), "utf8").split("\n").flatMap((l, i) => (/\+=? *\(?\w+\.toString\("utf-?8"\)/.test(l) ? [`${f}:${i + 1} ${l.trim()}`] : [])));
  assert.deepEqual(wrong, []);
});
