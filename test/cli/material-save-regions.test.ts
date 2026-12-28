// A sort's proposals taken with the write of many files (spec 199, feature material.save.regions): the title, the people,
// the houses and the frames of a photo in one write and one commit, checked whole before anything is written; its Undo
// leaves the file as it was, with no mark, and the same proposal may be taken again; what somebody changed since is
// never written over; an agent takes nothing. Synthetic data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { keptProposals, parseSortReport, saveSort, type SortProposal, type SortState } from "../../src/core/sort.ts";
import { framesRead, regionsOf, regionsVersion, setRegions } from "../../src/core/regions.ts";
import { materialPersons } from "../../src/core/material.ts";
import { create, update } from "../../src/core/records.ts";
import type { Input, PhotoRegion, Task } from "../../src/core/model.ts";
import type { SaveChanged, SaveResult } from "../../src/core/materialsave.ts";

const opts = { skip: !hasGit };
const pictures = path.join(import.meta.dirname, "..", "fixtures", "images");
const app = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
const op = (n: number) => `3f0c0000-0000-4000-b000-${String(n).padStart(12, "0")}`;
const SORT = "sort-20261224100000-0a1b";

type Item = Record<string, unknown> & { id: string };
interface Setup {
  w: World;
  open: () => Tree;
  input: (id?: string) => Input;
  /** What the sort proposed of I0001, as the app is given it. */
  p: SortProposal;
  /** The proposal of I0001 taken: the first frame is Václav's, the second one left a proposal. */
  taken: Item;
  save: (n: number, items: Item[], env?: Record<string, string>) => Promise<SaveResult[]>;
  commits: () => number;
}

/** Two photos and a text of the material, three people, a house; a sort done that proposes all of I0001. */
async function setUp(): Promise<Setup> {
  const w = new World();
  const open = () => Tree.open(w.cwd, w.env);
  const input = (id = "I0001") => open().get<Input>(id)!;
  const save = async (n: number, items: Item[], env?: Record<string, string>) => ((await w.ok(["input", "save", "--items", JSON.stringify(items), "--op", op(n), "--json"], env ? { env } : undefined)).json as { results: SaveResult[] }).results;
  const { p, taken } = await w.ready("setUp", async () => {
    await w.withTree("Lhotákovi");
    for (const [name, sex] of [["Václav /Lhoták/", "M"], ["Евa /Лхотакова/", "F"], ["Marie /Lhotáková/", "F"]] as const) await w.ok(["person", "add", name, "--sex", sex]);
    await w.ok(["place", "add", "Horní Lhota"]);
    await w.ok(["house", "add", "L1", "12"]);
    const jpg = fs.readFileSync(path.join(pictures, fs.readdirSync(pictures).find((f) => /\.jpe?g$/u.test(f))!));
    const files = ["chalupa z Лготы.jpg", "svatba.jpg", "vzpomínky.txt"].map((n) => path.join(w.dir, n));
    fs.writeFileSync(files[0]!, jpg);
    fs.writeFileSync(files[1]!, Buffer.concat([jpg, Buffer.from("x")]));
    fs.writeFileSync(files[2]!, "Vyprávění o Lhotě\n");
    for (const f of files) await w.ok(["intake", f]);
    const tree = open();
    const raw = { id: "I0001", title: "Před chalupou", date: "1932", kind: "photo" as const, links: [{ type: "house" as const, ref: "A0001" }], why: "čp. 12", sure: "high" as const, regions: framesRead(parseSortReport("## File I0001\nwhy: dva lidé\nframe: head 0.3 0.1 0.1 0.1 high\nframe: head 0.6 0.1 0.1 0.1 low\n")[0]!.frames ?? []) };
    const proposals = keptProposals(tree, ["I0001"], [raw]).proposals;
    const at = "2026-12-24T10:00:00.000Z";
    saveSort(tree.root, { id: SORT, state: "done", files: ["I0001", "I0002"], text: "", lang: "cs", at, since: at, proposals } as SortState);
    const p = proposals[0]!;
    const [a, b] = p.regions as [PhotoRegion, PhotoRegion];
    const taken: Item = { id: "I0001", title: "Před chalupou", date: "1932", addHouses: ["A0001"], add: ["P0002"], regions: [{ ...a, state: "confirmed", personId: "P0001" }, b], regionsBase: "", sort: SORT };
    return { p, taken };
  });
  const commits = () => Number(execFileSync("git", ["-C", w.cwd, "rev-list", "--count", "HEAD"], { encoding: "utf8" }));
  return { w, open, input, p, taken, save, commits };
}

/** The Undo of a file as the app makes it, of the answer alone. */
function undo(r: SaveResult | undefined): Item {
  const { id, was, added, removed, addedHouses, removedHouses, regionsVersion: base } = r as SaveChanged;
  const { regionsVersion: _, ...values } = was;
  return { id, ...values, add: removed, remove: added, addHouses: removedHouses, removeHouses: addedHouses, ...(base !== undefined ? { regionsBase: base } : {}) };
}
/** A file's record, its bookkeeping aside. */
function bare(i: Input): Record<string, unknown> {
  const { rev: _r, updated: _u, modified: _m, ...rest } = i as Input & Record<string, unknown>;
  return rest;
}
const codes = (r: SaveResult[]) => r.map((x) => (x.ok ? x.changed : x.code));

test("a proposal taken with its frames and house in one commit; its Undo leaves no mark, the same one is proposed and taken again; the same write twice is written once", opts, async () => {
  const s = await setUp();
  const before = bare(s.input());
  const n = s.commits();
  const [got] = (await s.save(1, [s.taken])) as [SaveChanged];
  assert.equal(s.commits(), n + 1);
  const { was, ...did } = got;
  assert.deepEqual([did.added, did.removed, did.addedHouses, did.removedHouses], [["P0002", "P0001"], [], ["A0001"], []]);
  assert.deepEqual([was.regions, was.regionsVersion], [[], ""]);
  const i = s.input();
  assert.deepEqual([i.title, i.date, i.houses], ["Před chalupou", "1932", ["A0001"]]);
  assert.deepEqual(regionsOf(i).map((r) => [r.state, r.personId]), [["confirmed", "P0001"], ["proposal", undefined]], "the unsure one stays a proposal");
  assert.equal(got.regionsVersion, regionsVersion(regionsOf(i)));
  assert.equal(s.open().list("task").length, 0, "a house taken makes no task");
  // the same write asked again: nothing written
  assert.deepEqual(await s.save(1, [s.taken]), [got]);
  assert.equal(s.commits(), n + 1);

  assert.deepEqual(codes(await s.save(2, [undo(got)])), [true]);
  assert.deepEqual(bare(s.input()), before, "exactly as before, no mark left");
  assert.deepEqual(keptProposals(s.open(), ["I0001"], [s.p]).proposals[0]!.regions?.length, 2);
  const [again] = await s.save(3, [s.taken]);
  assert.deepEqual({ ...again, regionsVersion: undefined }, { ...got, regionsVersion: undefined });
  assert.deepEqual(codes(await s.save(4, [undo(again)])), [true]);
  assert.deepEqual(bare(s.input()), before);
  assert.equal((await s.w.run(["check"])).code, 0);
  s.w.cleanup();
});

test("a frame of the proposal left out is turned down and not proposed again; with its Undo it is", opts, async () => {
  const s = await setUp();
  const before = bare(s.input());
  const [first] = s.taken.regions as PhotoRegion[];
  const [got] = await s.save(1, [{ id: "I0001", regions: [first!], regionsBase: "", sort: SORT }]);
  assert.deepEqual(regionsOf(s.input()).map((r) => r.id), [first!.id]);
  assert.ok(s.input().regionsProposed?.some((r) => r.id === s.p.regions![1]!.id));
  assert.equal(keptProposals(s.open(), ["I0001"], [s.p]).proposals[0]?.regions, undefined);
  await s.save(2, [undo(got)]);
  assert.deepEqual(bare(s.input()), before);
  const said = await s.w.ok(["input", "save", "--items", JSON.stringify([s.taken]), "--op", op(5)]);
  assert.match(said.out, /I0001: (frames on the photo 2, confirmed 1|rámečky na fotce 2, potvrzené 1)/u);
  assert.match(said.out, /A0001/u);
  await s.save(6, [undo(await s.save(5, [s.taken]).then((r) => r[0]))]);
  assert.deepEqual(bare(s.input()), before);
  // no word of the frames: nothing decided of them
  await s.save(3, [{ id: "I0001", title: "Chalupa", sort: SORT }]);
  assert.deepEqual([s.input().regions, s.input().regionsProposed], [undefined, undefined]);
  s.w.cleanup();
});

test("Undo after a change by hand: what was changed stays, the rest is as before; frames changed since are refused and nothing of the file is written", opts, async () => {
  const s = await setUp();
  const [got] = (await s.save(1, [s.taken])) as [SaveChanged];
  await s.w.ok(["input", "edit", "I0001", "--title", "Chalupa čp. 12"]);
  await s.w.ok(["input", "assign", "I0001", "--add", "P0003"]);
  assert.deepEqual(codes(await s.save(2, [undo(got)])), [true]);
  const i = s.input();
  assert.deepEqual([i.title, i.date, i.houses, i.regions, i.persons], ["Chalupa čp. 12", undefined, undefined, undefined, ["P0003"]]);
  assert.equal(i.declined, undefined, "nobody taken off by the person");

  const [more] = (await s.save(3, [{ ...s.taken, title: "Před chalupou" }])) as [SaveChanged];
  const tree = s.open();
  tree.withTreeLock(() => {
    const now = regionsOf(tree.get<Input>("I0001")!);
    setRegions(tree, "I0001", now.slice(0, 1), regionsVersion(now));
    tree.commit("a frame taken off by hand");
  });
  const kept = bare(s.input());
  const n = s.commits();
  const [refused] = await s.save(4, [undo(more)]);
  assert.ok(refused && !refused.ok);
  assert.deepEqual([refused.code, refused.params?.version], ["material.regions-changed", regionsVersion(regionsOf(s.input()))]);
  assert.deepEqual(bare(s.input()), kept);
  assert.equal(s.commits(), n);
  s.w.cleanup();
});

test("each file is checked whole: one bad among good ones is said with why, nothing of it written; the shape of before works as before", opts, async () => {
  const s = await setUp();
  const before = bare(s.input());
  const [a] = s.p.regions as PhotoRegion[];
  const good = { id: "I0002", title: "Svatba", add: ["P0003"] };
  let n = 10;
  const bad = async (item: Partial<Item>, code: string) => {
    const got = await s.save(n++, [{ id: "I0001", title: "Jinak", ...item }, { ...good, title: `Svatba ${n}` }]);
    assert.deepEqual(codes(got), [code, true], JSON.stringify(item));
    assert.deepEqual(bare(s.input()), before, JSON.stringify(item));
  };
  await bad({ addHouses: ["A0099"] }, "material.house");
  await bad({ addHouses: ["A0001"], removeHouses: ["A0001"] }, "material.body");
  await bad({ regions: [] }, "material.body");
  await bad({ regions: s.taken.regions, regionsBase: "" }, "material.body");
  await bad({ regions: s.taken.regions, regionsBase: "0123", sort: SORT }, "material.regions-changed");
  await bad({ regions: [{ ...a, state: "confirmed", personId: "P0099" }], regionsBase: "", sort: SORT }, "material.person");
  await bad({ regions: s.taken.regions, regionsBase: "", sort: SORT, remove: ["P0001"] }, "material.body");
  await bad({ sort: "sort-20261224100000-ffff" }, "material.sort");
  await bad({ sort: "../../strom" }, "material.sort");
  assert.deepEqual(codes(await s.save(n++, [{ id: "I0003", title: "Paměti", regions: [], regionsBase: "" }, good])), ["material.not-image", true]);
  const tree = s.open();
  saveSort(tree.root, { id: "sort-20261224100000-0a1c", state: "queued", files: ["I0001"], text: "", lang: "cs", at: "2026-12-24T10:00:00.000Z", since: "2026-12-24T10:00:00.000Z" } as SortState);
  await bad({ sort: "sort-20261224100000-0a1c" }, "material.sort");
  s.w.cleanup();
});

test("an agent takes no proposal and writes no frame, whatever else is in the write", opts, async () => {
  const s = await setUp();
  const n = s.commits();
  for (const item of [{ id: "I0001", title: "x", sort: SORT }, { id: "I0001", regions: [], regionsBase: "" }]) {
    const r = await s.w.run(["input", "save", "--items", JSON.stringify([{ id: "I0002", title: "y" }, item]), "--json"], { env: { CLAUDECODE: "1" } });
    assert.notEqual(r.code, 0);
    assert.match(r.out + r.err, /app\.only/u);
  }
  assert.equal(s.commits(), n);
  assert.equal(s.input("I0002").title === "y", false);
  s.w.cleanup();
});

test("the tasks a file waits in are of its people while they are on it: with the Undo they are not, those of before are", opts, async () => {
  const s = await setUp();
  const tree = s.open();
  let id = "";
  tree.withTreeLock(() => {
    id = create<Task>(tree, "task", { level: "verify", priority: 3, what: "Přečíst I0001", where: ["I0001"], why: "Lhota", doneWhen: "zápis", subject: ["P0003"], state: "open", origin: "agent", notes: [] } as never, (t) => `+${t}`).id;
    tree.commit("a task");
  });
  const subject = () => s.open().get<Task>(id)!.subject;
  const [got] = await s.save(1, [s.taken]);
  assert.deepEqual(subject().sort(), ["P0001", "P0002", "P0003"]);
  await s.save(2, [undo(got)]);
  assert.deepEqual(subject(), ["P0003"]);
  s.w.cleanup();
});

test("an Undo killed on the way is brought to its end by the same id", { skip: opts.skip || process.platform === "win32" }, async () => {
  const s = await setUp();
  const before = [bare(s.input()), bare(s.input("I0002"))];
  // (no sort said: then a part changed since makes it an edit as any other)
  const { sort: _, ...plain } = s.taken;
  const own = (plain.regions as PhotoRegion[]).slice(0, 1).map((r) => ({ x: r.x, y: r.y, w: r.w, h: r.h, kind: r.kind, state: "confirmed", personId: "P0001" }));
  const did = await s.save(1, [{ ...plain, regions: own }, { id: "I0002", title: "Svatba", add: ["P0001"] }]);
  assert.deepEqual(codes(did), [true, true], JSON.stringify(did));
  const items = did.map(undo);
  const src = path.join(import.meta.dirname, "..", "..", "src", "core");
  const script = `import { Tree } from ${JSON.stringify(path.join(src, "tree.ts"))};
import { saveMaterial } from ${JSON.stringify(path.join(src, "materialsave.ts"))};
const tree = Tree.open(${JSON.stringify(s.w.cwd)}, process.env);
tree.withTreeLock(() => { saveMaterial(tree, ${JSON.stringify({ op: op(2), items })}, "app"); process.kill(process.pid, "SIGKILL"); });`;
  const killed = spawnSync(process.execPath, ["--input-type=module", "-e", script], { env: s.w.env as NodeJS.ProcessEnv, cwd: s.w.cwd, encoding: "utf8" });
  assert.equal(killed.signal, "SIGKILL", killed.stderr);
  assert.deepEqual(codes(await s.save(2, items)), [true, true]);
  assert.deepEqual([bare(s.input()), bare(s.input("I0002"))], before);
  assert.equal(execFileSync("git", ["-C", s.w.cwd, "status", "--porcelain", "--", "data"], { encoding: "utf8" }), "");
  s.w.cleanup();
});

test("a photo's place in the app's tree given by the write is taken back as undone; one given by hand since stays, the rest is taken back", opts, async () => {
  const s = await setUp();
  const tree = s.open();
  tree.withTreeLock(() => {
    update<Input>(tree, "I0001", "input", (i) => ({ ...i, links: [{ type: "person", ref: "P0003", order: 0, at: "2026-12-01T10:00:00.000Z" }] }), { op: "input.edit", summary: "a place" });
    tree.commit("a place");
  });
  const had = s.input().links!;
  const people = () => materialPersons(s.open(), s.input()).sort();
  const [got] = await s.save(1, [{ ...s.taken, remove: ["P0003"] }]);
  assert.deepEqual(people(), ["P0001", "P0002"]);
  assert.deepEqual(codes(await s.save(2, [undo(got)])), [true]);
  assert.deepEqual(people(), ["P0003"]);
  const links = s.input().links!;
  assert.deepEqual(links[0], had[0], "the place of before is as it was");
  assert.deepEqual(links.slice(1).map((l) => [l.ref, l.retracted?.undone]).sort(), [["P0001", true], ["P0002", true]]);
  assert.equal(s.input().declined, undefined);

  // taken again; P0002's place taken off by hand and given again: theirs now
  const [again] = await s.save(3, [s.taken]);
  await s.w.ok(["input", "assign", "I0001", "--remove", "P0002"]);
  await s.w.ok(["input", "assign", "I0001", "--add", "P0002"]);
  assert.deepEqual(codes(await s.save(4, [undo(again)])), [true]);
  assert.deepEqual(people(), ["P0002", "P0003"]);
  assert.deepEqual([s.input().title, s.input().houses, s.input().regions], [undefined, undefined, undefined]);
  s.w.cleanup();
});

test("the bridge: the feature said, a proposal taken and taken back, each refusal by its code", opts, async () => {
  const s = await setUp();
  const before = bare(s.input());
  const { url } = (await s.w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    const { features } = (await (await fetch(`${url}/status`, { headers: { Origin: app.Origin } })).json()) as { features: string[] };
    assert.ok(features.includes("material.save.regions"));
    const post = async (n: number, items: unknown[]) => {
      const r = await fetch(`${url}/material/save`, { method: "POST", headers: app, body: JSON.stringify({ op: op(n), items }) });
      return { status: r.status, body: (await r.json()) as { results: SaveResult[] } };
    };
    const got = await post(1, [s.taken, { id: "I0002", addHouses: ["A0099"] }, { id: "I0003", regions: [], regionsBase: "" }]);
    assert.equal(got.status, 200, JSON.stringify(got.body));
    assert.deepEqual(codes(got.body.results), [true, "material.house", "material.not-image"]);
    const back = await post(2, [undo(got.body.results[0])]);
    assert.deepEqual([back.status, codes(back.body.results)], [200, [true]]);
    assert.deepEqual(bare(s.input()), before);
  } finally {
    await s.w.ok(["live", "stop"]);
  }
  s.w.cleanup();
});
