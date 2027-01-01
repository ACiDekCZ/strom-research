// A body the bridge takes in no route (core/nul.ts): a NUL in a text of it where it is not read by a command of strom's
// own (a list kept, a batch closed; a sort and a reading beside their own tests), and one nested so deep that going
// through it ran out of the stack — 400 with the route's code, nothing written, never 500; by a device's gateway too.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { World, hasGit, notBusy } from "../helpers.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";
import { BODY_DEPTH_MAX, tooDeep, unfitBody } from "../../src/core/nul.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const NUL = "Lho\0ta";
const nested = (deep: number): string => `${"[".repeat(deep)}${"]".repeat(deep)}`;

function send(origin: string, method: string, url: string, body: string | Buffer, more: Record<string, string> = {}): Promise<{ status: number; body: any }> {
  return new Promise((resolve, reject) => {
    const data = Buffer.from(body);
    const req = http.request(url, { agent: false, method, headers: { Origin: origin, "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length), ...more } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text || "{}") }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

test("a body's depth and its texts looked at without running out of the stack", () => {
  assert.equal(unfitBody({ a: [{ b: "C:\\0 \\u0000 Лгота" }], c: null, d: 1 }), undefined);
  assert.match(unfitBody({ a: [{ b: NUL }] })!, /NUL/);
  assert.match(unfitBody({ a: [{ [NUL]: 1 }] })!, /NUL/);
  assert.equal(tooDeep(JSON.parse(nested(BODY_DEPTH_MAX))), false);
  assert.equal(tooDeep(JSON.parse(nested(BODY_DEPTH_MAX + 1))), true);
  assert.match(unfitBody(JSON.parse(`{"a":${nested(200_000)}}`))!, /deep/);
});

test("the bridge: a list and a batch with a NUL refused as their bodies, nothing kept; a body nested out of the stack 400, never 500 — from a device too", opts, async () => {
  const w = new World();
  const site = await (async () => {
    await w.withTree("Lhotákovi");
    await w.ok(["person", "add", "Ozubec /Lhoták/", "--json"]);
    return devicesOn(w);
  })();
  const app = site.origin;
  try {
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const put = (id: string, body: unknown) => notBusy(() => send(app, "PUT", `${url}/lists/${id}`, typeof body === "string" ? body : JSON.stringify(body)));
    const list = { name: "Lhotákovi z Lhoty", kind: "fixed", persons: ["P0001"] };
    for (const body of [{ ...list, name: NUL }, { ...list, rule: NUL }, { ...list, ruleData: { place: NUL } }, { ...list, ruleData: { [NUL]: 1 } }, `{"name":"Lhotákovi","persons":["P0001"],"ruleData":${nested(20_000)}}`]) {
      const r = await put("l-1", body);
      assert.deepEqual([r.status, r.body.code], [400, "list.bad-body"], JSON.stringify(r.body));
      assert.match(JSON.stringify(r.body), /NUL|nested/, "refused for that, not for another part of it");
    }
    assert.equal(fs.existsSync(path.join(w.cwd, ".strom", "lists", "l-1.json")), false, "no list kept");
    assert.equal((await put("l-1", { ...list, ruleData: { place: "C:\\0" } })).status, 200);

    // a batch of one file, closed with a NUL: open as it was, then closed by a body without
    const file = Buffer.from("Milá Kvítko …\n");
    const batch = "4f1c2a9e-0b7d-4c55-9a7e-3d2c1b0a9f88";
    const sent = await notBusy(() => send(app, "PUT", `${url}/media/${crypto.createHash("sha256").update(file).digest("hex")}`, file, { "X-Strom-Batch": batch, "X-Strom-Path": "dopis.txt", "X-Strom-Name": "dopis.txt" }));
    assert.equal(sent.status, 200, JSON.stringify(sent.body));
    const done = (body: unknown) => notBusy(() => send(app, "POST", `${url}/batch/${batch}/done`, JSON.stringify(body)));
    for (const body of [{ name: NUL }, { name: "Krabice", note: NUL }]) {
      const r = await done(body);
      assert.deepEqual([r.status, r.body.code, r.body.batch], [400, "batch.bad-body", batch], JSON.stringify(r.body));
      assert.match(JSON.stringify(r.body), /NUL/);
    }
    assert.equal(JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "batches", `${batch}.json`), "utf8")).name, undefined, "its name not written");
    assert.equal((await done({ name: "Krabice" })).status, 200);

    // nested out of the stack: a write of a command of its own, and one whose list goes on as it came
    for (const [where, code, body] of [
      ["material/edit", "material.body", `{"ids":["I0001"],"title":"Dopis","x":${nested(100_000)}}`],
      ["material/regions", "material.body", `{"id":"I0001","regions":${nested(30_000)}}`],
      ["houses/portrait", "house.body", `{"house":"lhota|12","x":${nested(200_000)}}`],
    ] as const) {
      const r = await notBusy(() => send(app, "POST", `${url}/${where}`, body));
      assert.deepEqual([r.status, r.body.code], [400, code], `${where}: ${JSON.stringify(r.body).slice(0, 300)}`);
      assert.match(JSON.stringify(r.body), /nested/, where);
    }

    const phone = await pairDevice(url, app);
    const deep = await phone.x("POST", "directions/G0001", { ownNote: "x", y: JSON.parse(nested(1000)) });
    assert.deepEqual([deep.status, deep.body.code], [400, "device.body"], deep.text);
  } finally {
    await w.run(["live", "stop"]);
    await site.close();
    w.cleanup();
  }
});
