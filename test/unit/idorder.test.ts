// Records in the order of their numbers, never of their text: P10000 as text comes before P9999. Every list of the
// research goes by one helper (core/idorder.ts); no source compares two IDs as text on its own.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { idOrder } from "../../src/core/idorder.ts";
import { workOrder } from "../../src/core/order.ts";
import { Tree } from "../../src/core/tree.ts";
import { World } from "../helpers.ts";
import { RECORD_TYPES, type Media, type Person, type Task } from "../../src/core/model.ts";

test("IDs across 9999/10000: by the number; up to 9999 as the text did; files' names the same; kinds apart", () => {
  const ids = ["P10001", "P0002", "P9999", "P10000", "P0010", "P9998", "P100000"];
  assert.deepEqual([...ids].sort(idOrder), ["P0002", "P0010", "P9998", "P9999", "P10000", "P10001", "P100000"]);
  assert.deepEqual(ids.map((x) => `${x}.json`).sort(idOrder).map((x) => x.slice(0, -5)), [...ids].sort(idOrder));
  const small = Array.from({ length: 500 }, (_, i) => `${"EFPS"[i % 4]}${String((i * 7919) % 10000).padStart(4, "0")}`);
  assert.deepEqual([...small].sort(idOrder), [...small].sort());
  assert.deepEqual(["S0001", "P10000", "F0002"].sort(idOrder), ["F0002", "P10000", "S0001"]);
  const line = (id: string) => ({ id, priority: 1, created: "2026-01-01T00:00:00Z" });
  assert.deepEqual(workOrder([line("G10000"), line("G9999")]).map((x) => x.id), ["G9999", "G10000"]);
});

test("a research past 9999: its records listed 9998, 9999, 10000, 10001 — persons, tasks, images", async (t) => {
  const w = new World();
  t.after(() => w.cleanup());
  const at = await w.withTree("Lhota");
  const data = path.join(at, "data");
  const put = (dir: string, rec: { id: string }) => {
    fs.mkdirSync(path.join(data, dir), { recursive: true });
    fs.writeFileSync(path.join(data, dir, `${rec.id}.json`), JSON.stringify(rec));
  };
  const stamp = { created: "2026-01-01T00:00:00Z", updated: "2026-01-01T00:00:00Z" };
  for (const n of ["10000", "9999", "10001", "9998"]) {
    put("persons", { id: `P${n}`, type: "person", ...stamp, sex: "U", names: [{ given: "Jan", surname: "Lhoták", citations: [] }], events: [], notes: [] } as never);
    put("tasks", { id: `T${n}`, type: "task", ...stamp, what: "x", state: "open", priority: 1 } as never);
    put(RECORD_TYPES.media.dir, { id: `M${n}`, type: "media", ...stamp, file: "x.jpg", sha256: n } as never);
  }
  const tree = Tree.open(at, w.env);
  const want = ["9998", "9999", "10000", "10001"];
  assert.deepEqual(tree.list<Person>("person").map((x) => x.id), want.map((n) => `P${n}`));
  assert.deepEqual(tree.list<Task>("task").map((x) => x.id), want.map((n) => `T${n}`));
  assert.deepEqual(tree.list<Media>("media").map((x) => x.id), want.map((n) => `M${n}`));
  assert.deepEqual((await w.ok(["person", "list", "--json"])).json.persons.map((x: { id: string }) => x.id), want.map((n) => `P${n}`));
});

/** Where two `id`s are compared as text on purpose: IDs of other things than records (events of history, sends, readings). */
const NOT_RECORDS = new Set([
  "src/core/pastevents.ts", "src/core/placehistory.ts", "src/brief/history.ts", "src/commands/history.ts", // events of history
  "src/core/document.ts", "src/core/live-read.ts", "src/core/sort.ts", "src/core/readstats.ts", // readings and sortings
  "src/core/placeadopt.ts", // researches
]);

test("no source orders records by the text of their IDs", () => {
  const src = path.resolve(import.meta.dirname, "..", "..", "src");
  const bad = (fs.readdirSync(src, { recursive: true }) as string[])
    .filter((f) => f.endsWith(".ts") && !NOT_RECORDS.has(`src/${f.split(path.sep).join("/")}`))
    .filter((f) => /\.id\.localeCompare\(/u.test(fs.readFileSync(path.join(src, f), "utf8")));
  assert.deepEqual(bad, [], "use idOrder of core/idorder.ts");
});
