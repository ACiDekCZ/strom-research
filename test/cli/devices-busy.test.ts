// A file of a phone sent while another of it is still being taken (as right after a sending given up): refused with
// 429 device.busy, an answer the phone gets every time however much of the file is still to come, never a connection
// broken under it — and ended soon all the same, not held for a body nobody takes. Made-up data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import type net from "node:net";
import { World, hasGit, until } from "../helpers.ts";
import { MEDIA_BLOCK, MEDIA_META, MEDIA_TAG } from "../../src/core/devices.ts";
import { uploadFiles } from "../../src/core/device-uploads.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";

/** One in eight or more was broken before, on a connection that ends with its answer. */
const TRIES = 60;

test("a large file sent while another of the phone is being taken: 429 device.busy every time, never a broken connection, ended soon", { skip: !hasGit || process.platform === "win32", timeout: 180_000 }, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  const kept = new http.Agent({ keepAlive: true });
  const open: http.ClientRequest[] = [];
  t.after(async () => {
    for (const r of open) r.destroy();
    kept.destroy();
    w.cleanup();
    await site.close();
  });
  await w.withTree("Lhotákovi");
  const phone = await pairDevice((await w.ok(["live", "start", "--json"])).json.url as string, site.origin);
  // one file held after its first block
  const first = phone.sealed(crypto.randomBytes(2 * MEDIA_BLOCK));
  const held = http.request(first.url, { method: "PUT", agent: false, headers: { ...first.headers, "Content-Length": String(first.body.length) } });
  held.on("error", () => undefined);
  open.push(held);
  held.write(first.body.subarray(0, MEDIA_META + MEDIA_TAG + MEDIA_BLOCK + MEDIA_TAG));
  await until("the first block taken", () => fs.existsSync(uploadFiles(w.env, phone.id, first.sha).note), { ms: 20_000 });

  const large = crypto.randomBytes(20_000_000);
  for (const [how, agent] of [["a connection kept", kept], ["one that ends with its answer", false]] as const) {
    const got: Record<string, number> = {};
    for (let i = 0; i < TRIES; i++) {
      const r = phone.sealed(large);
      let socket: net.Socket | undefined;
      const said = await new Promise<string>((resolve) => {
        const req = http.request(r.url, { method: "PUT", agent, headers: { ...r.headers, "Content-Length": String(r.body.length) } }, (res) => {
          const parts: Buffer[] = [];
          res.on("data", (c: Buffer) => parts.push(c));
          res.on("error", (e) => resolve(`cut: ${e.message}`));
          res.on("end", () => {
            const { status, body } = r.read(JSON.parse(Buffer.concat(parts).toString("utf8")));
            resolve(`${status} ${body.code}`);
          });
        });
        open.push(req);
        req.on("socket", (s) => (socket = s));
        req.on("error", (e: NodeJS.ErrnoException) => resolve(e.code ?? e.message));
        req.end(r.body);
      });
      got[said] = (got[said] ?? 0) + 1;
      if (i === 0) await until("the connection ended by the gateway", () => socket!.destroyed, { ms: 20_000 });
      else socket!.destroy();
    }
    assert.deepEqual(got, { "429 device.busy": TRIES }, how);
  }
});
