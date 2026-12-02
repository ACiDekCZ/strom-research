// What strom update says of the work that goes on with the version it started with (win139 P4): one pair of brackets
// in every language — "(sezení N0002 nad úkolem T0002, běh úloh)", never "(sezení N0002 (úkol T0002), běh úloh)" —, a
// count of runs or conversations in words, never "(2)" inside.

import { test } from "node:test";
import assert from "node:assert/strict";
import { busyWords } from "../../src/commands/setup.ts";
import { ui } from "../../src/cli/ui.ts";

const LANGS = ["en", "cs", "de", "pl"];

test("work under way said in one pair of brackets in each language: a session's task, runs and conversations counted in words", () => {
  for (const lang of LANGS) {
    for (const busy of [
      { sessions: [{ id: "N0002", task: "T0002" }], runs: 1, conversations: 0 },
      { sessions: [{ id: "N0002", task: "T0002" }, { id: "N0003" }], runs: 2, conversations: 3 },
      { sessions: [], runs: 5, conversations: 1 },
    ]) {
      const work = busyWords(lang, busy);
      assert.doesNotMatch(work, /[()]/u, `${lang}: ${work}`);
      const said = ui(lang, "ui.update.busy.stays", { name: "Lhotákovi", work, version: "1.39.0" });
      assert.equal(said.match(/\(/gu)?.length, 1, `${lang}: ${said}`);
      assert.equal(said.match(/\)/gu)?.length, 1, `${lang}: ${said}`);
      for (const s of busy.sessions) assert.ok(said.includes(s.id) && (!s.task || said.includes(s.task)), said);
      assert.match(ui(lang, "ui.update.busy.tree", { name: "Lhotákovi", work }), /Lhotákovi/u);
    }
  }
  assert.equal(
    ui("cs", "ui.update.busy.stays", { name: "Lhotákovi", work: busyWords("cs", { sessions: [{ id: "N0002", task: "T0002" }], runs: 1, conversations: 0 }), version: "1.39.0" }),
    "Rozběhnutá práce ve výzkumu „Lhotákovi“ (sezení N0002 nad úkolem T0002, běh úloh) pojede na verzi 1.39.0, dokud se nespustí znovu.",
  );
  assert.equal(busyWords("en", { sessions: [], runs: 2, conversations: 3 }), "2 runs of tasks, 3 conversations with agents");
  assert.equal(busyWords("cs", { sessions: [], runs: 5, conversations: 2 }), "5 běhů úloh, 2 konverzace s agenty");
  assert.equal(busyWords("pl", { sessions: [], runs: 2, conversations: 5 }), "2 przebiegi zadań, 5 rozmów z agentami");
});
