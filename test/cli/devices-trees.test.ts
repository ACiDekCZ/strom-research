// The researches a paired device may open, as the gateway tells them: device.trees of /status through the tunnel and of
// the stream's hello. One founded after the pairing is there without pairing again — a device that follows another one
// is told by a hello of its own —, one gone is not; one that cannot be read or opened never takes the others with it;
// where they are is never said; a device unpaired is told nothing. The real gateway and bridge on the loopback, made-up
// data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, until } from "../helpers.ts";
import { deviceTrees } from "../../src/core/device-gateway.ts";
import { devicesOn, pairDevice, type PairedDevice } from "../paired-device.ts";

const skip = !hasGit || process.platform === "win32";

/** /status as the device gets it, asked again while the bridge is busy. */
async function statusOf(phone: PairedDevice): Promise<{ status: number; body: any; text: string }> {
  let got = await phone.x("GET", "status");
  await until("the status", async () => got.status !== 503 || (got = await phone.x("GET", "status")).status !== 503, { ms: 20_000 });
  return got;
}

test("a strom.json that cannot be read: a device goes on with the other researches", { skip, timeout: 180_000 }, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  t.after(async () => {
    w.cleanup();
    await site.close();
  });
  // (the server looks at the batches of photos of every research at each of its ticks)
  w.env.STROM_BATCH_CHECK_MS = "50";
  await w.withTree("Lhotákovi");
  await w.ok(["init", "Lhotovi"], { cwd: w.home });
  const { known } = deviceTrees(w.env);
  const broken = known.find((k) => k.name === "Lhotovi")!;
  const { id } = known.find((k) => k.name === "Lhotákovi")!;
  const url = (await w.ok(["live", "start", "--json", "--tree", "Lhotákovi"])).json.url as string;
  const phone = await pairDevice(url, site.origin, id);
  const other = await pairDevice(url, site.origin, broken.id);
  const config = path.join(broken.root, "strom.json");
  for (const bad of ["{", ""]) {
    fs.writeFileSync(config, bad);
    const got = await statusOf(phone);
    assert.deepEqual([got.status, got.body.tree?.id], [200, id], `${JSON.stringify(bad)}: ${got.text.slice(0, 300)}`);
    const stream = await phone.follow();
    await until("the hello", () => stream.events.some((e) => e.event === "hello"), { ms: 20_000 });
    // (a tick of the server meanwhile)
    await new Promise((ok) => setTimeout(ok, 1200));
    stream.close();
    assert.equal((await statusOf(phone)).status, 200);
    // the one that cannot be read asked for: never said to be unknown
    const own = await other.x("GET", "status");
    assert.deepEqual([own.status, own.body.code], [500, "device.failed"], own.text);
  }
});
