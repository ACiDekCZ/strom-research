// A check of a single reading is done once (strom review): a blind reading
// that agreed — or ended without agreement, the fact kept as it is — is the
// second reading; no check of the same fact is proposed again without a new
// original. A task of facts keeps its facts (never a book in their place), and
// a second reading by a model that read the record blind already is none.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, readJsonFile } from "../helpers.ts";

const opts = { skip: !hasGit };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "images");

async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree();
    await w.ok(["lang", "en"]);
    await w.ok(["person", "add", "Vojtěch /Lhoták/", "--sex", "M"]); // P1
    await w.ok(["recordset", "add", "Lhota 3, N 1700-1730", "--kinds", "baptism", "--places", "Lhota", "--years", "1700-1730"]); // B1
    const scans = path.join(w.dir, "lhota3");
    fs.mkdirSync(scans);
    for (const f of ["s0001.jpg", "s0002.jpg"]) fs.copyFileSync(path.join(fixtures, f), path.join(scans, f));
    await w.ok(["media", "add", scans, "--recordset", "B1"]); // M1, M2
    // his residence on one reading of the entry: probable
    await w.ok(["source", "add", "Křest dcery Vojtěcha Lhotáka 1708", "--kind", "baptism", "--recordset", "B1", "--media", "B1:1", "--information", "primary", "--transcript", "Wogtiech Lhotak z Zálho[?]tí"]); // S1
    await w.ok(["event", "add", "P1", "RESI", "--date", "1708", "--place", "Zálhotí", "--cite", "S1"]); // E1, probable
  });
  return w;
}

/** A session of the model on a task, closed after `work`. */
async function session(w: World, model: string, task: string, work: () => Promise<void>): Promise<void> {
  w.env.STROM_MODEL = model;
  await w.ok(["session", "start", task]);
  await work();
  await w.ok(["session", "close", "--summary", "checked", "--next", "nothing"]);
  delete w.env.STROM_MODEL;
}

test("a check of a single reading that ended without agreement is the second reading: never proposed again, nor after another task's check", opts, async () => {
  const w = await world();
  const r = await w.ok(["review", "P1"]);
  const check = /T(\d+) verify · Check the facts of Vojtěch Lhoták[^\n]* that rest on one reading: E0001/.exec(r.out);
  assert.ok(check, r.out);
  const task = `T${check[1]!}`;

  // the brief names the book of its fact — never a guess to point the task at
  const brief = (await w.ok(["brief", task])).out;
  assert.match(brief, /## Record sets\n  B0001 Lhota 3/);
  assert.doesNotMatch(brief, /the task names none/);
  // its where are its facts: a book in their place is refused (the facts would be lost, checked again)
  const edit = await w.run(["task", "edit", task, "--where", "B1"]);
  assert.equal(edit.code, 2);
  assert.match(edit.err, /is about the facts E0001: its --where are those facts, not a book — E0001 would be lost/);
  assert.deepEqual(readJsonFile(path.join(w.cwd, "data", "tasks", `T${check[1]!.padStart(4, "0")}.json`)).where, ["E0001"]);
  await w.ok(["task", "edit", task, "--where", "E0001", "--where", "B1"]);

  // the blind reading did not agree: the fact stays probable, the reason written
  await session(w, "gpt-test-1", task, async () => {
    await w.ok(["verify", "done", "E0001", "--kept", "--reason", "Slepé čtení: z Zálho[?]tí — jen část slova; zůstává pravděpodobné."]);
    await w.ok(["task", "done", task, "--result", "E0001 stays probable"]);
  });
  assert.equal(readJsonFile(path.join(w.cwd, "data", "persons", "P0001.json")).events[0].status, "probable");

  // nothing new: no check of the same fact again
  const again = await w.ok(["review", "P1"]);
  assert.doesNotMatch(again.out, /rest on one reading/);

  // a fact verified without agreement on another task (the sweep's, the agent's own): its second reading is written too
  await w.ok(["source", "add", "Oddavky Vojtěcha Lhotáka 1719", "--kind", "marriage", "--recordset", "B1", "--media", "B1:2", "--information", "primary", "--transcript", "Wogtiech Lhotak z Zálhotj"]); // S2
  await w.ok(["event", "add", "P1", "RESI", "--date", "1719", "--place", "Zálhotí", "--cite", "S2"]); // E2, probable
  const other = (await w.ok(["task", "add", "Bydliště 1719", "--level", "verify", "--where", "B1", "--why", "jedno čtení", "--done-when", "ověřeno", "--about", "P1", "--json"])).json.task.id as string;
  await session(w, "gpt-test-1", other, async () => {
    await w.ok(["verify", "done", "E0002", "--kept", "--reason", "Slepé čtení: Zálhot[?] — nejisté."]);
    await w.ok(["task", "done", other, "--result", "E0002 stays probable"]);
  });
  assert.doesNotMatch((await w.ok(["review", "P1"])).out, /rest on one reading/);
  assert.match((await w.ok(["check"])).out, /^ok/);
  w.cleanup();
});

test("a second reading with the model that read the record blind in a check already is none: not proposed, not hinted", opts, async () => {
  const w = await world();
  // an older model read a record and wrote a fact proven on it
  await w.ok(["task", "add", "Povolání Vojtěcha", "--level", "enrich", "--where", "B1", "--why", "chybí", "--done-when", "zapsáno", "--about", "P1"]); // T1
  await session(w, "claude-sonnet-4-5", "T1", async () => {
    await w.ok(["source", "add", "Soupis 1722", "--kind", "census", "--recordset", "B1", "--media", "B1:2", "--information", "primary", "--transcript", "Wogtiech Lhotak, chalupník"]); // S2
    await w.ok(["event", "add", "P1", "OCCU", "--value", "chalupník", "--date", "1722", "--cite", "S2", "--status", "proven"]); // E2
    await w.ok(["task", "done", "T1", "--result", "zapsáno"]);
  });
  await w.ok(["config", "set", "model.vision", "gpt-test-1"]);
  assert.match((await w.ok(["--lang", "en"])).out, /second reading\s+1 fact rests only on readings by another model \(claude-sonnet-4-5\): E0002/);

  // the model the user reads with now checked that record blind (a fact of it verified in its session)
  await w.ok(["task", "add", "Ověřit povolání", "--level", "verify", "--where", "B1", "--why", "jedno čtení", "--done-when", "ověřeno", "--about", "P1"]); // T2
  await session(w, "gpt-test-1", "T2", async () => {
    await w.ok(["verify", "done", "E0002", "--kept", "--reason", "Slepé čtení se shoduje v povolání."]);
    await w.ok(["task", "done", "T2", "--result", "ověřeno"]);
  });
  // a second reading by the same model would be the same reading: none
  assert.doesNotMatch((await w.ok(["--lang", "en"])).out, /second reading/);
  assert.doesNotMatch((await w.ok(["review", "P1", "--reread"])).out, /Read again with gpt-test-1/);
  // another model the user chooses: offered
  assert.match((await w.ok(["review", "P1", "--reread", "--model", "claude-opus-5-5"])).out, /verify · Read again with claude-opus-5-5 what the facts of Vojtěch Lhoták[^\n]* rest on: E0002/);
  w.cleanup();
});
