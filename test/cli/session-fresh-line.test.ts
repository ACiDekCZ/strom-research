// K075: after a session in a conversation strom advises a fresh context (/clear, then `strom`), and `strom` alone takes
// the next task of the whole queue — maybe of another research than the one the user was going on with. A session of
// a research with tasks left names it: the user's words for the fresh context, which start a session of that research.
// A session of no research (or of one paused, or with nothing left) keeps the advice as it was.

import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";
import { ui } from "../../src/cli/ui.ts";

const opts = { skip: !hasGit };
const cite = ["--level", "link", "--where", "jinde", "--why", "rodiče", "--done-when", "zápis"];

async function lhota(): Promise<World> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["research", "new", "Předci Václava Lhotáka", "--new-person", "Václav /Lhoták/", "--sex", "M", "--born", "ABT 1905", "--born-place", "Lhota"]);
  return w;
}

test("K075 a session of a research with tasks left: the fresh context's words name it and start a session of it; without one, the advice as it was", opts, async () => {
  const w = await lhota();
  await w.ok(["task", "add", "Křest Václava Lhotáka", ...cite, "--about", "P1"]);
  await w.ok(["session", "start"]);
  w.env.CLAUDECODE = "1";
  const closed = await w.ok(["session", "close", "--summary", "zatím nic", "--next", "fol. 40-60", "--continue"]);
  const words = "Pokračujme ve výzkumu Předci Václava Lhotáka (G0001): spusť `strom session start --research G0001`.";
  assert.ok(closed.out.includes(`typing /clear, then the research Předci Václava Lhotáka (G0001) goes on with their words "${words}" (\`strom\` alone: the next task of the whole queue)`), closed.out);
  // the fresh context does what the words say: a session of that research, its task
  const next = (await w.ok(["session", "start", "--research", "G0001", "--json"])).json;
  assert.equal(next.session.research, "G0001");
  assert.equal(next.session.task, "T0001");
  // the research paused meanwhile: nothing of it to go on with — `strom` goes on, as before
  await w.ok(["research", "pause", "G0001"]);
  const paused = await w.ok(["session", "close", "--summary", "zatím nic", "--next", "fol. 60-80", "--continue"]);
  assert.match(paused.out, /typing \/clear, then `strom` goes on\. A long queue/);
  assert.doesNotMatch(paused.out, /Pokračujme ve výzkumu|their words/);
  w.cleanup();
});

test("K075 a session of no research: the advice as it was", opts, async () => {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M"]);
  await w.ok(["task", "add", "Křest Václava Lhotáka", ...cite, "--about", "P1"]);
  const start = (await w.ok(["session", "start", "--json"])).json;
  assert.equal(start.session.research, undefined);
  w.env.CLAUDECODE = "1";
  const closed = await w.ok(["session", "close", "--summary", "zatím nic", "--next", "fol. 40-60", "--continue"]);
  assert.match(closed.out, /next task: best in a fresh context\. Nothing is lost: strom keeps it all\.\n\s+Suggest it to the user in a sentence: typing \/clear, then `strom` goes on\. A long queue/);
  w.cleanup();
});

test("K075 the words for the fresh context in every language: the research's name and ID, the command that starts it", () => {
  const values = { name: "Предки Łukasza Lhotáka", research: "G0012" };
  assert.equal(ui("en", "ui.chat.line.say", values), "Let us go on with the research Предки Łukasza Lhotáka (G0012): run `strom session start --research G0012`.");
  assert.equal(ui("cs", "ui.chat.line.say", values), "Pokračujme ve výzkumu Предки Łukasza Lhotáka (G0012): spusť `strom session start --research G0012`.");
  assert.equal(ui("de", "ui.chat.line.say", values), "Machen wir mit der Forschung Предки Łukasza Lhotáka (G0012) weiter: führe `strom session start --research G0012` aus.");
  assert.equal(ui("pl", "ui.chat.line.say", values), "Kontynuujmy badanie Предки Łukasza Lhotáka (G0012): uruchom `strom session start --research G0012`.");
});
