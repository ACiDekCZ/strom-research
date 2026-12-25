// Who the tree is about, worked out from its lines: the person the most lines lead to, the nearest of them (24. 12.: a
// line outside the family moved the first person of the files silently). One set by hand always holds; a change is said.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { mainPerson } from "../../src/core/kin.ts";

const opts = { skip: !hasGit };

/** P0001 the person; parents P0002 × P0003; the father's parents P0004 × P0005; the mother's P0006 × P0007; P0008, P0009 of nobody's. */
async function family(): Promise<World> {
  const w = new World();
  await w.ready("family", async () => {
    await w.withTree();
    w.env.STROM_LANG = "en";
    for (const [name, sex] of [["Petr /Lhoták/", "M"], ["Jan /Lhoták/", "M"], ["Anna /Lhotová/", "F"], ["Josef /Lhoták/", "M"], ["Marie /Lhotská/", "F"], ["Karel /Lhota/", "M"], ["Eva /Lhotecká/", "F"], ["Adam /Lhotka/", "M"], ["Emil /Lhotecký/", "M"]] as const)
      await w.ok(["person", "add", name, "--sex", sex]);
    await w.ok(["family", "add", "--partner", "P0002", "--partner", "P0003", "--child", "P0001"]);
    await w.ok(["family", "add", "--partner", "P0004", "--partner", "P0005", "--child", "P0002"]);
    await w.ok(["family", "add", "--partner", "P0006", "--partner", "P0007", "--child", "P0003"]);
  });
  return w;
}
const line = (w: World, name: string, person: string) => w.ok(["research", "new", name, "--person", person]);
const main = (w: World) => mainPerson(Tree.open(w.cwd, w.env as Record<string, string>));

test("the main person: one line its focus; ancestors' lines the person they lead to; a line outside the family changes nothing", opts, async () => {
  const w = await family();
  try {
    await line(w, "Lhotákovi", "P0004");
    assert.equal(main(w), "P0004", "one line: its focus");
    await line(w, "Lhotovi", "P0006");
    assert.equal(main(w), "P0001", "the lines of both grandfathers lead to P0001");
    const r = await line(w, "Mimo rodinu", "P0008");
    assert.equal(main(w), "P0001", "a line outside the family");
    assert.doesNotMatch(r.out, /main person/);
    // still the most lines, not the nearest to one
    await line(w, "Rodiče", "P0002");
    assert.equal(main(w), "P0001");
  } finally {
    w.cleanup();
  }
});

test("the main person: lines with nobody in common — the first line's focus; one set by hand always holds", opts, async () => {
  const w = await family();
  try {
    await line(w, "První", "P0008");
    await line(w, "Druhá", "P0009");
    assert.equal(main(w), "P0008");
    await w.ok(["config", "set", "main.person", "P0005", "--for-tree"]);
    assert.equal(main(w), "P0005");
    const r = await line(w, "Lhotákovi", "P0004");
    await line(w, "Lhotovi", "P0006");
    assert.equal(main(w), "P0005");
    assert.doesNotMatch(r.out, /main person of the tree/);
    assert.equal((await w.ok(["--json"])).json.mainPerson, undefined);
  } finally {
    w.cleanup();
  }
});

test("a change of the one worked out from the lines is said: by the command, the orientation; set by hand it is silent", opts, async () => {
  const w = await family();
  try {
    assert.doesNotMatch((await line(w, "Lhotákovi", "P0004")).out, /main person of the tree/, "the first one is no change");
    const r = await line(w, "Lhotovi", "P0006");
    assert.match(r.out, /The main person of the tree, worked out from the research lines, changed: .*P0004.* before, .*P0001.* now\..*strom config set main\.person P0001 --for-tree; .*strom config set main\.person P0004 --for-tree/);
    assert.doesNotMatch((await w.ok(["person", "add", "Ivo /Lhoták/", "--sex", "M"])).out, /main person/, "once");
    assert.deepEqual((await w.ok(["--json"])).json.mainPerson, { was: "P0004", now: "P0001", command: "strom config set main.person P0004 --for-tree", keep: "strom config set main.person P0001 --for-tree" });
    assert.match((await w.ok([])).out, /The main person of the tree/);
    await w.ok(["config", "set", "main.person", "P0001", "--for-tree"]);
    assert.doesNotMatch((await w.ok([])).out, /The main person of the tree/);
  } finally {
    w.cleanup();
  }
});

test("a tree of an older strom, whose files open on somebody else: said without a write, then by the first one", opts, async () => {
  const w = await family();
  try {
    await line(w, "Lhotákovi", "P0004");
    await line(w, "Lhotovi", "P0006");
    fs.rmSync(path.join(w.cwd, ".strom", "main-person.json"));
    fs.mkdirSync(path.join(w.cwd, "output"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "output", "tree.ged"), "0 HEAD\n1 GEDC\n2 VERS 5.5.1\n0 @P0004@ INDI\n1 NAME Josef /Lhoták/\n0 TRLR\n");
    assert.equal((await w.ok(["--json"])).json.mainPerson.was, "P0004");
    assert.match((await w.ok(["person", "add", "Ivo /Lhoták/", "--sex", "M"])).out, /The main person of the tree.*P0004.*P0001/);
  } finally {
    w.cleanup();
  }
});

const SAID = /The main person of the tree, worked out/;
const keptIn = (w: World) => path.join(w.cwd, ".strom", "main-person.json");
const told = (w: World) => typeof JSON.parse(fs.readFileSync(keptIn(w), "utf8")).told === "string";
/** A line on P0008, then one that goes before it: the main person P0009 instead of P0008. */
const away = async (w: World) => {
  await line(w, "První", "P0008");
  await w.ok(["research", "new", "Druhá", "--person", "P0009", "--priority", "2"]);
  assert.equal(main(w), "P0009");
};
/** P0008 found to be a child of P0009, both lines lead there: P0008 again. */
const back = async (w: World) => {
  await w.ok(["family", "add", "--partner", "P0009", "--child", "P0008"]);
  assert.equal(main(w), "P0008");
};
/** The menu opened and left at once. */
const menu = async (w: World, env: Record<string, string> = {}) => (await w.run(["menu"], { tty: true, answers: ["0"], env })).out;

test("the menu tells the person of a change once; the next change once again; the orientation is silent after it", opts, async () => {
  const w = await family();
  try {
    await away(w); // nobody at a terminal: the person does not know yet
    assert.equal(told(w), false);
    // an agent, nobody who can answer, the orientation read by an agent: the person still not told
    await menu(w, { CLAUDECODE: "1" });
    await menu(w, { STROM_NONINTERACTIVE: "1" });
    assert.match((await w.ok([], { env: { CLAUDECODE: "1" } })).out, SAID);
    assert.match((await w.ok([])).out, SAID);
    assert.equal(told(w), false);
    const said = await menu(w);
    assert.match(said, SAID);
    // both ways offered: the one now kept for good, the one before back
    assert.match(said.replace(/\s+/g, " "), /for good: strom config set main\.person P0009 --for-tree; .*back: strom config set main\.person P0008 --for-tree/);
    assert.equal(told(w), true);
    assert.doesNotMatch(await menu(w), SAID, "once");
    assert.doesNotMatch((await w.ok([])).out, SAID, "the agent does not repeat it");
    assert.equal((await w.ok(["--json"])).json.mainPerson, undefined);
    // a write that changes nobody keeps it told
    await w.ok(["person", "add", "Ivo /Lhoták/", "--sex", "M"]);
    assert.doesNotMatch(await menu(w), SAID);
    // another change: once again
    await back(w);
    assert.match(await menu(w), SAID);
    assert.doesNotMatch(await menu(w), SAID);
  } finally {
    w.cleanup();
  }
});

test("a change kept by an older strom with no mark: said at most once; a person's own command tells them itself", opts, async () => {
  const w = await family();
  try {
    await line(w, "Lhotákovi", "P0004");
    const r = await w.run(["research", "new", "Lhotovi", "--person", "P0006"], { tty: true });
    assert.match(r.out, SAID);
    assert.equal(told(w), true);
    assert.doesNotMatch(await menu(w), SAID);
    fs.writeFileSync(keptIn(w), JSON.stringify({ person: "P0001", was: "P0004", at: "2026-11-18T12:00:00.000Z" }));
    assert.match(await menu(w), SAID);
    assert.doesNotMatch(await menu(w), SAID);
  } finally {
    w.cleanup();
  }
});

test("changed again before the person was told: said from who they know; back to them, no news", opts, async () => {
  const w = await family();
  try {
    await away(w);
    await back(w);
    assert.doesNotMatch(await menu(w), SAID);
  } finally {
    w.cleanup();
  }
});
