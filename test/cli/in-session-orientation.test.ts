// strom alone, called by the agent inside the session strom gave it: a few lines, not the whole orientation (1214: an
// agent ran it before each command, the whole overview each time). The guide says when to run it.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";

const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-orientace" };

test("strom inside its own session: the session, strom brief, and when strom alone is for — short; --json whole; another session's agent the whole orientation", { skip: !hasGit }, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Jan /Lhoták/", "--born", "1905"]);
  await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "matrika Lhota", "--why", "a", "--done-when", "b"]); // T1
  const session = ((await w.ok(["session", "start", "T1", "--json"], { env: AGENT })).json.session as { id: string }).id;
  const whole = (await w.ok([], { env: AGENT })).out;
  const short = (await w.ok([], { env: { ...AGENT, STROM_SESSION: session } })).out;
  assert.match(short, /strom brief/);
  assert.match(short, new RegExp(`${session}.*T0001|${session}.*T1`));
  assert.match(short, /samotný strom jen mezi úkoly, nikdy před každým příkazem/);
  assert.ok(short.length < whole.length / 2, `${short.length} of ${whole.length}\n${short}`);
  assert.ok(short.trim().split("\n").length <= 5, short);
  // --json: the whole orientation, with the session named
  const json = (await w.ok(["--json"], { env: { ...AGENT, STROM_SESSION: session } })).json;
  assert.equal(json.inSession, session);
  assert.equal(json.next.command, "strom brief");
  assert.ok(Array.isArray(json.trees) && json.trees.length === 1);
  // the same agent without the session in its environment (a conversation): the whole orientation as before
  assert.equal((await w.ok(["--json"], { env: AGENT })).json.inSession, undefined);
});

test("the guide: strom alone at the start and between tasks, never before each command", async () => {
  const w = new World();
  const guide = (await w.ok(["guide"])).out;
  assert.doesNotMatch(guide, /before each step/);
  assert.match(guide, /at the start and between tasks/);
  assert.match(guide, /never before each command/);
});
