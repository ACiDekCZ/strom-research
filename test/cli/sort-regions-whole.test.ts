// A photo's frames the whole way (spec 199): a reader finds a hundred people on it, the Strom app takes the proposal
// through the bridge in one write and takes it back; an app from before frames beside a research that knows them; a find
// after a sort asks nothing twice; and a tree with files, houses and frames on it that nobody touched is sent with no
// change. A made-up reader (the script runner) that writes what the test gives it. Synthetic data only.

import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { encodeImage } from "../../src/image/index.ts";
import { Tree } from "../../src/core/tree.ts";
import { regionsOf, REGIONS_ORIGIN } from "../../src/core/regions.ts";
import type { Input, Person, PhotoRegion, Task } from "../../src/core/model.ts";
import type { SaveChanged, SaveResult } from "../../src/core/materialsave.ts";
import type { SortProposal, SortState } from "../../src/core/sort.ts";
import { asApp, given, head, send, waits } from "./sync-delete-matrix.helpers.ts";

const opts = { skip: !hasGit || process.platform === "win32" };
const app = { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" };
const op = (n: number) => `3f0c0000-0000-4000-b000-${String(n).padStart(12, "0")}`;
const made: World[] = [];
afterEach(() => {
  for (const w of made.splice(0)) w.cleanup();
});

const READER = `import fs from "node:fs";
import path from "node:path";
const p = process.env.STROM_PROMPT ?? "";
const report = /Write your report to (.+) AS YOU GO/.exec(p)[1];
fs.appendFileSync(path.join(process.env.SORT_DIR, "told.txt"), p + "\\n=====\\n");
const body = fs.readFileSync(path.join(process.env.SORT_DIR, "files.md"), "utf8");
fs.writeFileSync(report, fs.readFileSync(report, "utf8").replace("<!-- next file block -->", body.trim() + "\\n<!-- next file block -->"));
console.log("cost: 0.25");
`;
const photo = (w: number, h: number, grey: number) => encodeImage({ width: w, height: h, channels: 3, data: new Uint8Array(w * h * 3).fill(grey) }, "jpeg", 80);

/** Three photos, `people` people, the house 16 of Lhota, and a reader that says what `say` gives it. */
async function setUp(people: number): Promise<{ w: World; ids: string[]; say: (t: string) => void; told: () => string[]; input: (id: string) => Input }> {
  const w = new World();
  made.push(w);
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota"]);
  await w.ok(["house", "add", "L0001", "16"]);
  const tree = Tree.open(w.cwd, w.env);
  const ids: string[] = [];
  const at = "2026-12-24T10:00:00.000Z";
  tree.withTreeLock(() => {
    for (let n = 0; n < people; n++) {
      const id = tree.allocate("P");
      const letters = [n % 26, Math.floor(n / 26)].map((i) => String.fromCharCode(97 + i)).join("");
      tree.put({ id, type: "person", names: [{ given: `Osoba${letters}`, surname: "Lhoták", type: "birth", citations: [] }], sex: n % 2 ? "F" : "M", events: [], notes: [], refs: [], created: at, updated: at } as unknown as Person, { op: "person.add", targets: [id], summary: `+${id}` });
      ids.push(id);
    }
    tree.commit("people");
  });
  const dir = path.join(w.dir, "čtenář");
  const box = path.join(w.dir, "krabice");
  for (const d of [dir, box]) fs.mkdirSync(d);
  fs.writeFileSync(path.join(dir, "reader.mjs"), READER);
  const files = ["svatba.jpg", "dvůr.jpg", "náves.jpg"].map((n, i) => {
    fs.writeFileSync(path.join(box, n), photo(1600, 1200, 60 + 40 * i));
    return path.join(box, n);
  });
  await w.ok(["intake", ...files]);
  Object.assign(w.env, { STROM_AGENT: "script", STROM_RUNNER_SCRIPT: path.join(dir, "reader.mjs"), SORT_DIR: dir, STROM_NO_CONVERT: "1", STROM_LIVE_POLL_MS: "150" });
  return {
    w,
    ids,
    say: (t) => fs.writeFileSync(path.join(dir, "files.md"), t),
    told: () => fs.readFileSync(path.join(dir, "told.txt"), "utf8").split("\n=====\n").slice(0, -1),
    input: (id) => Tree.open(w.cwd, w.env).get<Input>(id)!,
  };
}

/** The bridge of the world, asked as the app asks it; ended with the test. */
async function withBridge(w: World, run: (ask: (method: string, to: string, body?: unknown) => Promise<{ status: number; body: any }>) => Promise<void>): Promise<void> {
  const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
  try {
    await run(async (method, to, body) => {
      const r = await fetch(`${url}${to}`, { method, headers: app, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
      return { status: r.status, body: await r.json() };
    });
  } finally {
    await w.ok(["live", "stop"]);
  }
}
type Ask = Parameters<Parameters<typeof withBridge>[1]>[0];
async function sorted(ask: Ask, body: Record<string, unknown>): Promise<SortState> {
  const { id } = (await ask("POST", "/material/sort", { text: "", ...body })).body as { id: string };
  let now: SortState | undefined;
  await until("the sort done", async () => ["done", "failed"].includes((now = (await ask("GET", `/material/sort/${id}`)).body as SortState).state), { ms: 60_000, state: () => now });
  assert.equal(now!.state, "done", JSON.stringify(now));
  return now!;
}
/** The app's Undo, of the answer alone. */
function undo(r: SaveResult | undefined): Record<string, unknown> {
  const { id, was, added, removed, addedHouses, removedHouses, regionsVersion } = r as SaveChanged;
  const { regionsVersion: _, ...values } = was;
  return { id, ...values, add: removed, remove: added, addHouses: removedHouses, removeHouses: addedHouses, ...(regionsVersion !== undefined ? { regionsBase: regionsVersion } : {}) };
}
function bare(i: Input): Record<string, unknown> {
  const { rev: _r, updated: _u, modified: _m, ...rest } = i as Input & Record<string, unknown>;
  return rest;
}

/** A hundred heads in ten rows (each tenth of them unsure) and a house. */
const HEADS = Array.from({ length: 100 }, (_, n) => `frame: head ${(0.02 + 0.095 * (n % 10)).toFixed(3)} ${(0.02 + 0.095 * Math.floor(n / 10)).toFixed(3)} 0.050 0.070 ${n % 10 === 9 ? "low" : "high"}`);

test("a hundred people on a photo: read, proposed, over fifty of them named and all taken in one write with a refused file between two good ones; the unsure stay proposals; taken back as it was; the same write twice written once", opts, async () => {
  const { w, ids, say, input } = await setUp(60);
  say(`## File I0001\ntitle: Svatba před chalupou\ndate: BET 1920 AND 1935\nkind: photo\nlink: house A0001\nwhy: odhad podle oděvu\nsure: medium\n${HEADS.join("\n")}\nframe: house 0.0 0.0 0.9 0.9 high A0001\n`);
  const before = bare(input("I0001"));
  await withBridge(w, async (ask) => {
    const s = await sorted(ask, { ids: ["I0001"], what: ["data", "regions"] });
    const p = s.proposals!.find((x) => x.id === "I0001") as SortProposal;
    assert.equal(p.regions!.length, 101);
    assert.ok(p.regions!.every((r) => r.state === "proposal" && r.suggestPersonId === undefined), "nobody named in a group");
    let n = 0;
    const regions = p.regions!.map((r): PhotoRegion => (r.confidence === "low" ? r : { ...r, state: "confirmed", ...(r.kind === "house" ? { houseId: "A0001" } : n < 60 ? { personId: ids[n++] } : {}) }));
    const items = [
      { id: "I0002", title: "Dvůr", add: [ids[0]] },
      { id: "I0099", title: "Není" },
      { id: "I0001", title: p.title, date: p.date, addHouses: ["A0001"], regions, regionsBase: p.regionsBase, sort: s.id },
      { id: "I0003", title: "Náves" },
    ];
    const at = head(w);
    const got = await ask("POST", "/material/save", { op: op(1), items });
    assert.equal(got.status, 200, JSON.stringify(got.body).slice(0, 500));
    const results = got.body.results as SaveResult[];
    assert.deepEqual(results.map((r) => r.ok), [true, false, true, true]);
    assert.deepEqual([...(results[2] as SaveChanged).added].sort(), [...ids].sort());
    const now = regionsOf(input("I0001"));
    assert.deepEqual([now.length, now.filter((r) => r.state === "confirmed").length, now.filter((r) => r.state === "proposal" && r.confidence === "low").length], [101, 91, 10]);
    const one = head(w);
    assert.notEqual(one, at);
    const again = await ask("POST", "/material/save", { op: op(1), items });
    assert.deepEqual([again.body.results, head(w)], [results, one]);

    const back = await ask("POST", "/material/save", { op: op(2), items: [undo(results[2])] });
    assert.deepEqual(back.body.results.map((r: SaveResult) => r.ok), [true], JSON.stringify(back.body).slice(0, 500));
    assert.deepEqual(bare(input("I0001")), before);
    assert.equal((await ask("GET", `/material/sort/${s.id}`)).body.proposals.find((x: SortProposal) => x.id === "I0001").regions.length, 101, "proposed again whole");
  });
});

test("an app from before frames, with regions.auto on: titles alone, its write and its Undo as before; a photo sorted there is not looked at again after it", opts, async () => {
  const { w, ids, say, told, input } = await setUp(2);
  await w.ok(["config", "set", "regions.auto", "on"], { tty: true, answers: ["a"] });
  say("## File I0001\ntitle: Svatba\nkind: photo\nlink: person P0001\nlink: house A0001\nwhy: dva lidé\nsure: medium\nframe: head 0.3 0.2 0.1 0.14 high\n");
  const before = bare(input("I0001"));
  await withBridge(w, async (ask) => {
    const old = await sorted(ask, { ids: ["I0001"] });
    assert.deepEqual([old.what, old.proposals![0]!.regions, old.proposals![0]!.links], [["data"], undefined, [{ type: "person", ref: "P0001" }]]);
    assert.doesNotMatch(told()[0]!, /grid|THE HOUSES|frame/u);
    const [did] = (await ask("POST", "/material/save", { op: op(1), items: [{ id: "I0001", title: "Svatba", add: [ids[0]] }] })).body.results as [SaveChanged];
    assert.deepEqual([did.was, did.added, did.regionsVersion], [{ title: "" }, ["P0001"], undefined]);
    assert.equal((await ask("POST", "/material/save", { op: op(2), items: [{ id: "I0001", ...did.was, remove: did.added }] })).body.results[0].ok, true);
    assert.deepEqual(bare(input("I0001")), before);
    await sorted(ask, { ids: ["I0001"], what: ["regions"] });
  });
  // looked at by the sort of the app: its later sorting by hand asks for no find; the photo nobody looked at does
  for (const id of ["I0001", "I0002"]) await w.ok(["input", "sort", id, "--as", "photo", "--person", "P0001"]);
  const finds = Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => t.origin === REGIONS_ORIGIN);
  assert.deepEqual(finds.map((t) => t.where), [["I0002"]]);
});

test("a tree with files, a house and frames taken from a sort, nobody touched it in the app: sent twice, nothing changes and nothing waits", opts, async () => {
  const { w, ids, say, input } = await setUp(3);
  say(`## File I0001\ntitle: Svatba\ndate: ABT 1925\nkind: photo\nlink: house A0001\nwhy: odhad\nsure: medium\n${HEADS.slice(0, 10).join("\n")}\n`);
  await withBridge(w, async (ask) => {
    const s = await sorted(ask, { ids: ["I0001", "I0002"], what: ["data", "regions"] });
    const p = s.proposals![0]!;
    const regions = p.regions!.map((r, n) => (r.confidence === "low" ? r : { ...r, state: "confirmed", ...(n < 3 ? { personId: ids[n] } : {}) }));
    assert.equal((await ask("POST", "/material/save", { op: op(1), items: [{ id: "I0001", title: p.title, date: p.date, addHouses: ["A0001"], regions, regionsBase: "", sort: s.id }] })).body.results[0].ok, true);
  });
  const kept = [1, 2, 3].map((n) => bare(input(`I000${n}`)));
  for (const file of [given(w), asApp(given(w))]) {
    const sent = await send(w, file);
    assert.deepEqual(sent.changes, []);
    assert.deepEqual(waits(w), []);
    assert.deepEqual([1, 2, 3].map((n) => bare(input(`I000${n}`))), kept);
  }
  assert.equal((await w.run(["check"])).code, 0);
});
