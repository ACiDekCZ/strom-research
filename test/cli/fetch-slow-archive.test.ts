// A slow archive (24. 12.: 91 fetches of one day ended with "strom failed: The operation was aborted due to timeout"):
// an image whose answer does not come whole takes no other with it, what came stays, the output says the archive —
// never strom — failed; and how long a fetch takes is said as the archive's last runs here really went.

import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { opts, scans } from "./connectors.helpers.ts";
import { World, fakeConnector } from "../helpers.ts";
import { testHooks } from "../../src/core/net.ts";

afterEach(() => delete testHooks.bodyQuietMs);

/** A book of 9 images; the images of `cut` begin and never end. */
async function archive(cut: number[]): Promise<{ base: string; hits: string[]; close: () => void }> {
  const scan = fs.readFileSync(path.join(scans, "s0001.jpg"));
  const hits: string[] = [];
  const s = http.createServer((req, res) => {
    const n = Number(/^\/img\/5359\/(\d+)\.jpg$/.exec(req.url ?? "")?.[1]);
    if (!n) return void res.writeHead(404).end();
    hits.push(String(n));
    const note = Buffer.from(`image ${n}`);
    const body = Buffer.concat([scan.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, note.length + 2]), note, scan.subarray(2)]);
    res.writeHead(200, { "content-type": "image/jpeg", "content-length": String(body.length) });
    if (cut.includes(n)) res.write(body.subarray(0, 2000));
    else res.end(body);
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, hits, close: () => (s.closeAllConnections(), s.close()) };
}

async function setUp(cut: number[]) {
  const a = await archive(cut);
  const w = new World();
  await w.withTree();
  w.env.STROM_LANG = "en";
  await fakeConnector(w, "zkusebni", a.base);
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism"]);
  testHooks.bodyQuietMs = 150;
  return { a, w, end: () => (w.cleanup(), a.close()) };
}

test("an image that never comes whole: the others are fetched, what is left and why is said, never that strom failed", opts, async () => {
  const { a, w, end } = await setUp([2]);
  try {
    const r = await w.run(["fetch", "zkusebni", "5359", "--images", "1-4", "--recordset", "B1"]);
    assert.equal(r.code, 1, r.out + r.err);
    assert.match(r.out, /3 images of B0001 \(images 1, 3–4\) fetched and registered/, r.out);
    assert.match(r.out, /not fetched: images 2 — the same command fetches them/, r.out);
    assert.match(r.out, /stopped: 127\.0\.0\.1 stopped sending in the middle of an answer/, r.out);
    assert.match(r.err, /image 2 did not come whole \(.*\) — going on with the others/, r.err);
    assert.doesNotMatch(r.out + r.err, /strom failed|aborted due to timeout/);
    assert.deepEqual(a.hits, ["1", "2", "2", "3", "4"], "asked once more, no other twice");
  } finally {
    end();
  }
});

test("two images in a row that do not come: the archive has trouble now — no more is asked", opts, async () => {
  const { a, w, end } = await setUp([2, 3, 4, 5, 6]);
  try {
    const r = await w.run(["fetch", "zkusebni", "5359", "--images", "1-6", "--recordset", "B1", "--json"]);
    assert.equal(r.code, 1, r.out + r.err);
    const d = JSON.parse(r.out) as { missed: number[]; added: { image: number }[]; resume?: string };
    assert.deepEqual(d.added.map((x) => x.image), [1]);
    assert.deepEqual(d.missed, [2, 3, 4, 5, 6]);
    assert.ok(d.resume);
    assert.deepEqual(a.hits, ["1", "2", "2", "3", "3"]);
  } finally {
    end();
  }
});

test("how long a fetch takes: as the last runs of the archive here really went, its waits for a limit aside", opts, async () => {
  const { w, end } = await setUp([]);
  try {
    const file = path.join(w.cwd, ".strom", "metrics", "fetch.jsonl");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const run = (got: number[], ms: number, waits?: { ms: number; why: string }[]) => JSON.stringify({ connector: "zkusebni", via: "direct", cmd: "fetch", got, ms, hosts: { "127.0.0.1": { requests: got.length, ...(waits ? { waits } : {}) } } });
    fs.writeFileSync(file, [run([1, 2], 80_000), run([3, 4], 3_680_000, [{ ms: 3_600_000, why: "cap" }]), ""].join("\n"));
    const r = await w.run(["fetch", "zkusebni", "5359", "--images", "1-4", "--recordset", "B1"]);
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(r.err, /4 images through zkusebni: at least 4 requests to 127\.0\.0\.1, about 3 min as its last runs here went \(40 s an image\), at least 6 s at its pace \(≥2 s apart\)/, r.err);
  } finally {
    end();
  }
});
