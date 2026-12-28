// A sort of the material that looks for people and houses on photos too (spec 199, what data, regions): one reader for
// both with a grid over each photo missing frames, a second look by parts only where the heads are too small in the view
// of a larger photo; frames alone asked for; nothing missing: no reader; regions.auto what is looked for by default;
// each photo looked at noted. A made-up reader (the script runner) that writes what the test gives it. Synthetic data only.

import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { encodeImage } from "../../src/image/index.ts";
import { Tree } from "../../src/core/tree.ts";
import { material } from "../../src/core/material.ts";
import { framesRead, setRegions } from "../../src/core/regions.ts";
import { appSort, queueRun, queueSort, saveSort, sortForApp, startable, APP_SORT_FROM, type SortProposal, type SortState } from "../../src/core/sort.ts";
import type { Input } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const made: World[] = [];
afterEach(() => {
  for (const w of made.splice(0)) w.cleanup();
});

// a reader of files writes files.md, one of a photo's parts parts.md; "fail" in its text: ends badly after writing
const READER = `import fs from "node:fs";
import path from "node:path";
const p = process.env.STROM_PROMPT ?? "";
const report = /Write your report to (.+) AS YOU GO/.exec(p)[1];
const dir = process.env.SORT_DIR;
const parts = p.includes("THE PARTS");
const n = fs.readdirSync(dir).filter((f) => f.startsWith("told-")).length;
fs.writeFileSync(path.join(dir, "told-" + n + (parts ? "-parts" : "") + ".txt"), p);
const body = fs.readFileSync(path.join(dir, parts ? "parts.md" : "files.md"), "utf8");
fs.writeFileSync(report, fs.readFileSync(report, "utf8").replace("<!-- next file block -->", body.trim() + "\\n<!-- next file block -->"));
console.log("cost: 0.25");
if (body.includes("fail")) process.exit(3);
`;

const photo = (w: number, h: number, grey: number) => encodeImage({ width: w, height: h, channels: 3, data: new Uint8Array(w * h * 3).fill(grey) }, "jpeg", 80);

async function setUp(files: Record<string, Uint8Array | string>): Promise<{ w: World; dir: string; told: () => string[]; say: (files: string, parts?: string) => void }> {
  const w = new World();
  made.push(w);
  await w.withTree("Lhotákovi");
  await w.ok(["person", "add", "Václav /Lhoták/", "--sex", "M", "--born", "1890"]);
  await w.ok(["person", "add", "Eva /Lhotáková/", "--sex", "F", "--born", "1893"]);
  await w.ok(["family", "add", "--partner", "P1", "--partner", "P2"]);
  await w.ok(["place", "add", "Lhota"]);
  await w.ok(["house", "add", "L0001", "16", "--name", "U Lhotáků"]);
  const dir = path.join(w.dir, "čtenář");
  const box = path.join(w.dir, "krabice");
  fs.mkdirSync(dir);
  fs.mkdirSync(box);
  fs.writeFileSync(path.join(dir, "reader.mjs"), READER);
  for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(box, name), data);
  await w.ok(["intake", ...Object.keys(files).map((n) => path.join(box, n))]);
  Object.assign(w.env, { STROM_AGENT: "script", STROM_RUNNER_SCRIPT: path.join(dir, "reader.mjs"), SORT_DIR: dir, STROM_NO_CONVERT: "1" });
  const told = () => fs.readdirSync(dir).filter((f) => f.startsWith("told-")).sort().map((f) => fs.readFileSync(path.join(dir, f), "utf8"));
  return { w, dir, told, say: (f, p = "") => (fs.writeFileSync(path.join(dir, "files.md"), f), fs.writeFileSync(path.join(dir, "parts.md"), p)) };
}

/** Sorted now, the person saying yes in their terminal. */
const sort = async (w: World, ...args: string[]) => (await w.ok(["material", "sort", ...args, "--json"], { dialog: true })).json as SortState;
const by = (s: SortState, id: string) => s.proposals?.find((p) => p.id === id) as SortProposal;
const looked = (w: World) => material(Tree.open(w.cwd, w.env), w.env.STROM_SHARED, {}).files.filter((f) => f.regionsLooked).map((f) => f.id);

test("one reader for titles and frames: a grid over each photo missing frames, a name only at the only head, each photo looked at noted", opts, async () => {
  const { w, told, say } = await setUp({ "a.jpg": photo(800, 600, 90), "b.jpg": photo(800, 600, 120), "c.jpg": photo(800, 600, 150), "dopis.txt": "Milá Evo\n" });
  say(`## File I0001
title: Václav před chalupou č. 16
date: ABT 1925
kind: photo
link: person P0001
link: house A0001
why: podle slov
sure: medium
frame: head 0.3 0.2 0.1 0.14 high
frame: house 0.05 0.02 0.6 0.55 low A0001

## File I0002
title: Dvojice
kind: photo
link: person P0001
why: dva lidé
sure: high
frame: head 0.3 0.2 0.1 0.14 high
frame: head 0.6 0.2 0.1 0.14 low

## File I0003
why: prázdný dvůr
sure: low

## File I0004
title: Dopis
frame: head 0.1 0.1 0.1 0.1 high
why: dopis
sure: high
`);
  const s = await sort(w, "I1", "I2", "I3", "I4", "--what", "regions,data", "--text", "dům č. 16");
  assert.equal(s.state, "done", JSON.stringify(s));
  assert.deepEqual(s.what, ["data", "regions"]);
  assert.equal(told().length, 1);
  assert.match(told()[0]!, /grid strom drew over it/u);
  assert.match(told()[0]!, /A0001 · 16, Lhota · U Lhotáků/u);
  const a = by(s, "I0001");
  assert.deepEqual(a.links, [{ type: "person", ref: "P0001" }, { type: "house", ref: "A0001" }]);
  assert.deepEqual(a.regions!.map((r) => [r.kind, r.state, r.confidence, r.suggestPersonId ?? r.suggestHouseId, r.suggestSure]), [["person", "proposal", "high", "P0001", "medium"], ["house", "proposal", "low", "A0001", "medium"]]);
  assert.equal(a.regionsBase, "");
  // two heads: nobody named
  assert.ok(by(s, "I0002").regions!.every((r) => r.suggestPersonId === undefined && r.suggestSure === undefined));
  // a letter has no frames, whatever was written of it
  assert.equal(by(s, "I0004").regions, undefined);
  assert.deepEqual(s.unproposed?.map((u) => [u.id, u.why]), [["I0003", "nothing-said"]]);
  assert.deepEqual(looked(w), ["I0001", "I0002", "I0003"]);
  const shown = await w.ok(["material", "show", s.id]);
  assert.match(shown.out, /1 head, 1 house, 1 unsure/u);
  assert.match((await w.ok(["material", "show", "I0003"])).out, /looked for people and houses \d{4}-/u);
  // nothing written to the research
  assert.equal(Tree.open(w.cwd, w.env).get<Input>("I0001")!.regions, undefined);
  // asked again for frames alone: none is missing them any more, no reader starts
  const again = await sort(w, "I1", "I2", "I3", "I4", "--what", "regions");
  assert.equal(again.state, "done");
  assert.deepEqual(again.unproposed?.map((u) => u.why), ["nothing-new", "nothing-new", "nothing-new", "nothing-new"]);
  assert.equal(again.filesDone, 4);
  assert.equal(told().length, 1);
});

test("frames alone: only the photos missing them are read, no title proposed", opts, async () => {
  const { w, told, say } = await setUp({ "a.jpg": photo(800, 600, 90), "b.jpg": photo(800, 600, 120) });
  const tree = Tree.open(w.cwd, w.env);
  const own = framesRead([{ x: 0.1, y: 0.1, w: 0.1, h: 0.1, kind: "person", confidence: "high" }]);
  tree.withTreeLock(() => setRegions(tree, "I0002", own, "", { offered: own }));
  say("## File I0001\ntitle: Vymyšlený titulek\nlink: person P0001\nframe: head 0.3 0.2 0.1 0.14 high\nsure: low\n");
  const s = await sort(w, "I1", "I2", "--what", "regions");
  assert.doesNotMatch(told()[0]!, /I0002/u);
  assert.match(told()[0]!, /HEADS AND THE HOUSES/u);
  const p = by(s, "I0001");
  assert.deepEqual([p.title, p.links, p.regions?.length], [undefined, undefined, 1]);
  assert.deepEqual(s.unproposed, [{ id: "I0002", why: "nothing-new" }]);
  assert.equal(s.filesDone, 2);
});

test("heads too small in the view of a larger photo: its parts looked at closer by a reader of its own, one proposal", opts, async () => {
  const { w, told, say } = await setUp({ "velká.jpg": photo(2400, 900, 90), "malá.jpg": photo(900, 600, 120) });
  const small = "frame: head 0.100 0.500 0.012 0.022 high\nframe: head 0.900 0.500 0.012 0.022 low\n";
  const files = `## File I0001\ntitle: Procesí\nkind: photo\nwhy: dav\nsure: low\n${small}frame: house 0.4 0.1 0.2 0.3 high\n\n## File I0002\ntitle: Dvůr\nkind: photo\nwhy: dvůr\nsure: low\nframe: head 0.1 0.1 0.012 0.022 high\n`;
  const first = await (say(files, "## Part 1\nframe: head 0.153 0.500 0.018 0.022 high\nframe: head 0.5 0.5 0.02 0.03 high\n\n## Part 2\n"), sort(w, "I1", "I2", "--what", "data,regions"));
  assert.equal(first.state, "done", JSON.stringify(first));
  assert.equal(told().length, 2);
  const parts = told()[1]!;
  assert.match(parts, /- Part 1 · 1 of 2 \(left\)\n {2}open: /u);
  assert.doesNotMatch(parts, /THE HOUSES|frame: house|A0001/u);
  const p = by(first, "I0001");
  // the first head placed better by its part (not twice), a new one, the one no part has kept, the house kept
  assert.deepEqual(p.regions!.map((r) => r.kind).sort(), ["house", "person", "person", "person"]);
  assert.equal(p.regionsPartial, undefined);
  assert.equal(first.filesDone, 2);
  assert.deepEqual(first.readers?.map((r) => r.files), [["I0001", "I0002"], ["I0001"]]);
  assert.deepEqual(looked(w), ["I0001", "I0002"]);
});

test("the look at the parts did not end well: what was found stays, said not whole, the photo may be looked at again", opts, async () => {
  const { w, say } = await setUp({ "velká.jpg": photo(2400, 900, 90) });
  say("## File I0001\ntitle: Procesí\nkind: photo\nwhy: dav\nsure: low\nframe: head 0.1 0.5 0.012 0.022 high\n", "## Part 1\nframe: head 0.5 0.5 0.02 0.03 high\nfail\n");
  const s = await sort(w, "I1", "--what", "data,regions");
  assert.equal(s.state, "done");
  const p = by(s, "I0001");
  assert.equal(p.title, "Procesí");
  assert.equal(p.regionsPartial, true);
  assert.equal(p.regions?.length, 2);
  assert.deepEqual(looked(w), []);
});

test("what is not said follows the person's regions.auto; a sort for data alone keeps no word of it and no frame", opts, async () => {
  const { w, told, say } = await setUp({ "a.jpg": photo(800, 600, 90) });
  say("## File I0001\ntitle: Dvůr\nlink: house A0001\nwhy: dvůr\nsure: low\nframe: head 0.1 0.1 0.1 0.1 high\n");
  const plain = await sort(w, "I1");
  assert.equal(plain.what, undefined);
  assert.deepEqual([by(plain, "I0001").regions, by(plain, "I0001").links], [undefined, undefined]);
  assert.doesNotMatch(told()[0]!, /grid|THE HOUSES|frame/u);
  assert.deepEqual(looked(w), []);
  await w.ok(["config", "set", "regions.auto", "on"], { tty: true, answers: ["a"] });
  const both = await sort(w, "I1");
  assert.deepEqual(both.what, ["data", "regions"]);
  const one = await sort(w, "I1", "--what", "data");
  assert.equal(one.what, undefined);
  for (const bad of ["", "faces", "data,faces"]) assert.equal((await w.run(["material", "sort", "I1", "--what", bad])).code, 2, bad);
});

test("what the bridge signs of a sort holds the frames asked for: one added or taken by hand is no sort of the app's", opts, async () => {
  const { w } = await setUp({ "a.jpg": photo(800, 600, 90) });
  const tree = Tree.open(w.cwd, w.env);
  const key = tree.key!;
  const ask = { files: ["I0001"], text: "" };
  const plain = queueSort(tree, ask, { lang: "cs", from: APP_SORT_FROM, key });
  assert.equal("what" in plain, false);
  assert.ok(startable(key, plain));
  assert.equal(appSort(key, { ...plain, what: ["data", "regions"] }), false);
  const both = queueSort(tree, { ...ask, what: ["data", "regions"] }, { lang: "cs", from: APP_SORT_FROM, key });
  assert.ok(startable(key, both));
  const { what: _w, ...without } = both;
  assert.equal(appSort(key, without), false);
  assert.deepEqual(sortForApp(tree, plain).what, ["data"]);
  assert.deepEqual(sortForApp(tree, both).what, ["data", "regions"]);
  for (const part of queueRun(tree, { ...ask, what: ["regions"] }, { lang: "cs", key })) assert.ok(appSort(key, part) && part.what?.[0] === "regions");
  saveSort(tree.root, plain);
});
