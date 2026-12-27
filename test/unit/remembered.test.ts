// What strom keeps in its memory of a folder is forgotten before a test is given a research in that folder again
// (src/core/remembered.ts, test/ready.ts): a memory left out would say of the new one what was true of the one before,
// and a test would pass or fail by the test before it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { forgetFolder, ofFolder, ofOne } from "../../src/core/remembered.ts";

test("what is remembered of a folder is forgotten by a part of its path, of others kept; a memory of one thing is emptied", () => {
  const asked = ofFolder(new Set(["/tmp/world aB3/tree", "/tmp/world xY9/tree"]));
  const read = ofFolder(new Map([[JSON.stringify(["/tmp/world aB3/tree", "I0001"]), 1], ["/tmp/world xY9/tree|I0001", 2]]));
  let last: string | undefined = "/tmp/world xY9/tree";
  ofOne(() => (last = undefined));
  forgetFolder("aB3");
  assert.deepEqual([...asked], ["/tmp/world xY9/tree"]);
  assert.deepEqual([...read.values()], [2]);
  assert.equal(last, undefined);
});

/** Memories of a module by a text that names no folder, or one the process fills and empties itself. */
const OTHERS = new Set([
  "src/cli/human.ts formatters", // a language and a form
  "src/core/assets.ts cache", // strom's own files
  "src/core/git.ts settingsSeen", // a file's content
  "src/core/givennames.ts GROUP_OF", // a given name, of a fixed table
  "src/core/knownterms.ts downloads", // a host
  "src/core/metrics.ts domains", // a host
  "src/core/nameforms.ts folded", // a text
  "src/core/net.ts foregroundMarks", // removed as the process ends
  "src/core/phrases.ts catalogs", // a language
  "src/core/phrases.ts parsed", // a text
  "src/core/phrases.ts rules", // a language
  "src/core/proposalsettle.ts deciding", // while one is being decided
  "src/core/readable.ts memo", // a text
  "src/core/receive.ts closing", // while a batch is being closed
  "src/core/sync.ts noteLines", // a text
  "src/core/streets.ts tokensRead", // a text
  "src/core/taskaudit.ts nameRes", // a pattern
  "src/core/terms.ts hostsRead", // an address
  "src/core/terms.ts resolved", // a host
  "src/core/text.ts folded", // a text
  "src/core/timing.ts steps", // a step's name
  "src/core/waitkind.ts archivesOfSites", // a host, in strom's own list
]);

test("every memory of a module by a text is one that is forgotten with its folder, or known to name none", () => {
  const root = path.join(import.meta.dirname, "..", "..");
  const found: string[] = [];
  for (const e of fs.readdirSync(path.join(root, "src"), { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith(".ts")) continue;
    const file = path.join(e.parentPath, e.name);
    for (const m of fs.readFileSync(file, "utf8").matchAll(/^(?:export )?(?:const|let) (\w+)(?:: [^=\n]+)? = new (?:Map|Set)<string\b.*>\(\);/gmu))
      found.push(`${path.relative(root, file).split(path.sep).join("/")} ${m[1]}`);
  }
  assert.deepEqual(found.filter((f) => !OTHERS.has(f)).sort(), [], "of a folder: ofFolder(…) of src/core/remembered.ts; else named here with what it is by");
  assert.deepEqual([...OTHERS].filter((o) => !found.includes(o)), [], "no longer there");
});
