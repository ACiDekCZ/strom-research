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
    assert.match(r.out, /The main person of the tree, worked out from the research lines, changed: .*P0004.* before, .*P0001.* now\..*strom config set main\.person P0004 --for-tree/);
    assert.doesNotMatch((await w.ok(["person", "add", "Ivo /Lhoták/", "--sex", "M"])).out, /main person/, "once");
    assert.deepEqual((await w.ok(["--json"])).json.mainPerson, { was: "P0004", now: "P0001", command: "strom config set main.person P0004 --for-tree" });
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
