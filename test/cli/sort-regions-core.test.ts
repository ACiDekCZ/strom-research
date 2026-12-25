// The frames a sort proposes of a photo, in the research (spec 199): kept only where the photo has none, taken by the
// person's list with what was offered, taken back whole; a proposal of frames or a house taken over; when a photo was
// last looked at (core/regionslooked.ts): signed lines only, of the picture it shows now. Synthetic data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { keptProposals, parseSortReport } from "../../src/core/sort.ts";
import { framesMissing, framesRead, regionsOf, regionsVersion, setRegions } from "../../src/core/regions.ts";
import { lookedFile, noteLooked, noteReplacedPhoto } from "../../src/core/regionslooked.ts";
import { assignHouses, declinedHousesOf, material } from "../../src/core/material.ts";
import type { Input, PhotoRegion } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const picture = path.join(import.meta.dirname, "..", "fixtures", "images");

async function setUp(): Promise<{ w: World; open: () => Tree }> {
  const w = new World();
  await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
    const jpg = fs.readdirSync(picture).find((f) => /\.jpe?g$/u.test(f))!;
    const photo = path.join(w.dir, "chalupa z Лготы.jpg");
    fs.copyFileSync(path.join(picture, jpg), photo);
    await w.ok(["intake", photo]);
  });
  return { w, open: () => Tree.open(w.cwd, w.env) };
}

const REPORT = "## File I0001\ntitle: Před chalupou\nkind: photo\nwhy: dva lidé\nsure: medium\nframe: head 0.3 0.1 0.1 0.1 high\nframe: head 0.6 0.1 0.1 0.1 low\n";
const proposed = (tree: Tree) => keptProposals(tree, ["I0001"], parseSortReport(REPORT).map(({ frames, ...r }) => ({ ...r, regions: framesRead(frames ?? []) }))).proposals[0]!;

test("a photo's frames proposed, taken by the person's list, and taken back as they were", opts, async () => {
  const { w, open } = await setUp();
  try {
    const tree = open();
    const p = proposed(tree);
    const [a, b] = p.regions as [PhotoRegion, PhotoRegion];
    assert.equal(p.regionsBase, "");
    assert.deepEqual([a.state, a.confidence, b.confidence], ["proposal", "high", "low"]);
    tree.withTreeLock(() => {
      // a frame of nobody knows where from: refused, nothing written
      assert.throws(() => setRegions(tree, "I0001", [a], ""), /I0001|r[0-9a-f]{10}/u);
      const got = setRegions(tree, "I0001", [{ ...a, state: "confirmed", personId: "P0001" }, b], "", { offered: p.regions });
      assert.equal(got.changed, true);
      assert.deepEqual(got.assigned, ["P0001"]);
      assert.deepEqual(regionsOf(tree.get<Input>("I0001")!).map((r) => [r.id, r.state]), [[a.id, "confirmed"], [b.id, "proposal"]]);
      // the photo has frames now: the sort's are no proposal any more
      assert.equal(proposed(tree).regions, undefined);
      // changed meanwhile: said so, whatever the list
      assert.throws(() => setRegions(tree, "I0001", [a], "", { offered: p.regions }), (e: { code?: string }) => e.code === "material.regions-changed");
      // back: none, and what left the list as before the write
      setRegions(tree, "I0001", [], got.regionsVersion, { proposed: [] });
      const back = tree.get<Input>("I0001")!;
      assert.equal(back.regions, undefined);
      assert.equal(back.regionsProposed, undefined);
      assert.equal(regionsVersion(regionsOf(back)), "");
    });
    // all turned down: none on it, their leaving kept — the same ones are not proposed again
    tree.withTreeLock(() => assert.equal(setRegions(tree, "I0001", [], "", { offered: p.regions }).changed, true));
    const off = tree.get<Input>("I0001")!;
    assert.deepEqual(off.regionsProposed?.map((r) => r.id), [a.id, b.id]);
    assert.equal(keptProposals(tree, ["I0001"], [{ id: "I0001", regions: p.regions!, why: "x" }]).proposals.length, 0);
    assert.deepEqual(framesMissing(tree, undefined, [off]), []);
  } finally {
    w.cleanup();
  }
});

test("when a photo was looked at: signed lines alone, of the picture it shows", opts, async () => {
  const { w, open } = await setUp();
  try {
    const tree = open();
    const i = () => tree.get<Input>("I0001")!;
    const looked = () => material(tree, undefined).files.find((f) => f.id === "I0001")!.regionsLooked;
    assert.equal(looked(), undefined);
    // a line nobody signed (an agent may write there): as none
    fs.mkdirSync(path.dirname(lookedFile(tree.root)), { recursive: true });
    fs.appendFileSync(lookedFile(tree.root), JSON.stringify({ id: "I0001", sha: i().sha, at: "2026-12-24T10:00:00.000Z", sig: "x" }) + "\nnot json\n");
    assert.equal(looked(), undefined);
    noteLooked(tree, [i()], "2026-12-24T11:00:00.000Z");
    assert.equal(looked(), "2026-12-24T11:00:00.000Z");
    assert.deepEqual(framesMissing(tree, undefined, [i()]), []);
    // another picture in its place: not looked at yet; looked at again, it is
    noteReplacedPhoto(tree, i(), "2026-12-24T12:00:00.000Z");
    assert.equal(looked(), undefined);
    noteLooked(tree, [i()], "2026-12-24T13:00:00.000Z");
    assert.equal(looked(), "2026-12-24T13:00:00.000Z");
  } finally {
    w.cleanup();
  }
});

test("a house of a file: taken off by the person is marked, taken back whole is not", opts, async () => {
  const { w, open } = await setUp();
  try {
    await w.ok(["place", "add", "Horní Lhota"]);
    await w.ok(["house", "add", "L1", "12"]);
    const tree = open();
    const house = tree.list("house")[0]!.id;
    const i = () => tree.get<Input>("I0001")!;
    const raw = [{ id: "I0001", links: [{ type: "house" as const, ref: house }], why: "čp. 12", sure: "high" }];
    assert.deepEqual(keptProposals(tree, ["I0001"], raw).proposals[0]!.links, [{ type: "house", ref: house }]);
    tree.withTreeLock(() => {
      assert.deepEqual(assignHouses(tree, "I0001", { add: [house], remove: [] }), { added: [house], removed: [] });
      assert.deepEqual(i().houses, [house]);
      assert.equal(keptProposals(tree, ["I0001"], raw).proposals.length, 0, "there already");
      assignHouses(tree, "I0001", { add: [], remove: [house], undone: true });
      assert.equal(i().houses, undefined);
      assert.equal(declinedHousesOf(i()).size, 0);
      assignHouses(tree, "I0001", { add: [house], remove: [] });
      assignHouses(tree, "I0001", { add: [], remove: [house] });
      assert.deepEqual([...declinedHousesOf(i())], [house]);
      assert.equal(keptProposals(tree, ["I0001"], raw).proposals.length, 0, "taken off by the person");
    });
  } finally {
    w.cleanup();
  }
});
