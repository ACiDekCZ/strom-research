// What the readers of a sort of the material are told (core/sort.ts sortPrompt): without the frames of people and
// houses asked for (spec 199, what ["data"]: every older app, regions.auto off), word for word what it was before them
// (test/fixtures/regions/prompt-data.txt, made by the strom before spec 199). Synthetic data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { sortContext, sortPrompt, type SortFileView } from "../../src/core/sort.ts";
import { assignHouses } from "../../src/core/material.ts";
import type { Input } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const fixtures = path.join(import.meta.dirname, "..", "fixtures");

/** Václav Lhoták and Eva, a house of theirs and one that is not; three files: a photo, one of them and the house, a letter. */
async function setUp(): Promise<{ w: World; tree: Tree; files: SortFileView[] }> {
  const w = new World();
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
  await w.ok(["person", "add", "Eva /Lhotáková/", "--sex", "F", "--born", "1893"]);
  await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
  await w.ok(["event", "add", "F1", "MARR", "--date", "1915", "--place", "Lhota"]);
  await w.ok(["source", "add", "Matrika zemřelých Lhota", "--kind", "burial"]);
  await w.ok(["place", "add", "Lhota"]);
  await w.ok(["house", "add", "L0001", "16", "--name", "U Lhotáků"]);
  await w.ok(["house", "add", "L0001", "12"]);
  const box = path.join(w.dir, "krabice");
  fs.mkdirSync(box);
  fs.copyFileSync(path.join(fixtures, "images", "base420.jpg"), path.join(box, "a.jpg"));
  fs.copyFileSync(path.join(fixtures, "images", "png-rgb.png"), path.join(box, "b.png"));
  fs.writeFileSync(path.join(box, "dopis Лгота.txt"), "Milá Evo, posílám fotky.\n");
  await w.ok(["intake", path.join(box, "a.jpg"), path.join(box, "b.png"), path.join(box, "dopis Лгота.txt")]);
  await w.ok(["input", "edit", "I0002", "--title", "Na zápraží"]);
  const tree = Tree.open(w.cwd, w.env);
  tree.withTreeLock(() => assignHouses(tree, "I0002", { add: ["A0001", "A0002"], remove: [] }));
  tree.withTreeLock(() => assignHouses(tree, "I0002", { add: [], remove: ["A0002"] }));
  const i = (id: string) => tree.get<Input>(id)!;
  const files: SortFileView[] = [
    { input: i("I0001"), views: [{ page: 1, view: "/views/I0001.jpg" }] },
    { input: i("I0002"), views: [{ page: 1, view: "/views/I0002.jpg" }] },
    { input: i("I0003"), views: [], text: { file: "/texts/I0003.txt", chars: 25 } },
  ];
  return { w, tree, files };
}

const text = "fotky z krabice po babičce";
const told = (tree: Tree, files: SortFileView[]) =>
  sortPrompt(tree, { files, text, lang: "cs", langName: "Czech", report: "/r/1.md", context: sortContext(tree, files.map((f) => f.input), text) });

test("without frames asked for the readers are told word for word what they were", opts, async () => {
  const { w, tree, files } = await setUp();
  try {
    const now = told(tree, files);
    assert.equal(now, fs.readFileSync(path.join(fixtures, "regions", "prompt-data.txt"), "utf8").replace(/\r\n/gu, "\n"));
  } finally {
    w.cleanup();
  }
});
