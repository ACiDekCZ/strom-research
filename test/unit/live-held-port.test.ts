// The bridge before a new one still holding its port (15. 12., notes of the check 1215-vyzkum-most-stop): live.log says
// "ended" only when it ended — one that did not end when asked and the system could not say is the bridge (Windows,
// K076) is left running and said so; and the hint of strom live stop for that one is the same words for an agent
// (start.ts) as for a person in English (ui.ts).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { heldPortNote } from "../../src/core/live.ts";
import { UI } from "../../src/cli/ui.ts";

const ROOT = path.resolve(import.meta.dirname, "..", "..");

test("live.log: the bridge before still holding the port — ended only when stopped or killed; unheard left running, alive not ended", () => {
  assert.equal(heldPortNote(4242, 7613, "stopped"), "the bridge before (4242) still held port 7613: ended");
  assert.equal(heldPortNote(4242, 7613, "killed"), "the bridge before (4242) still held port 7613: ended");
  const unheard = heldPortNote(4242, 7613, "unheard");
  assert.equal(unheard, "the bridge before (4242) still held port 7613: it did not end when asked and the system could not say it is the bridge — left running");
  assert.doesNotMatch(unheard, /: ended/u);
  assert.equal(heldPortNote(4242, 7613, "alive"), "the bridge before (4242) still held port 7613: it could not be ended");
  // the start of the line stays as it was (test/helpers.ts reads it to tell a port taken by the bridge before)
  for (const how of ["stopped", "killed", "alive", "unheard"] as const) assert.match(heldPortNote(1, 2, how), /^the bridge before \(\d+\) still held port \d+: /u);
});

test("strom live stop of a bridge unheard: the agent's English hint (start.ts) is the person's English text (ui.ts), word for word", () => {
  const source = fs.readFileSync(path.join(ROOT, "src", "commands", "start.ts"), "utf8");
  const person = UI["ui.error.live.unheard.hint"];
  assert.ok(person.includes("{pid}"));
  assert.ok(source.includes("hint: `" + person.replaceAll("{pid}", "${pid}") + "`"), "start.ts says the hint as ui.ts does");
  assert.ok(source.includes("`" + UI["ui.error.live.unheard"].replaceAll("{pid}", "${pid}") + "`"), "and the message");
});
