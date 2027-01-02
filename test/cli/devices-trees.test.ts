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

test("the researches a device may open come with its status: one founded since the pairing, none that is gone, never where they are", { skip, timeout: 180_000 }, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  let close = () => {};
  t.after(async () => {
    close();
    w.cleanup();
    await site.close();
  });
  await w.withTree("Lhotákovi");
  const first = deviceTrees(w.env).known[0]!;
  const phone = await pairDevice((await w.ok(["live", "start", "--json", "--tree", "Lhotákovi"])).json.url as string, site.origin);
  type Said = { id: string; name: string; archive: boolean }[];
  const names = (said: Said | undefined) => said?.map((s) => s.name).sort();
  const own = (await statusOf(phone)).body.device.trees as Said;
  // as the answer of the pairing says them
  assert.deepEqual(own, deviceTrees(w.env).said);
  assert.deepEqual(own.map((s) => [s.id, s.name, typeof s.archive]), [[first.id, "Lhotákovi", "boolean"]]);

  // it follows its research: another one founded is told by a hello of its own, with the whole status
  const stream = await phone.follow();
  close = stream.close;
  const hellos = () => stream.events.filter((e) => e.event === "hello").map((e) => e.data as { tree?: { id: string }; head?: string; device: { trees: Said } });
  await until("the hello", () => hellos().length === 1, { ms: 20_000 });
  assert.deepEqual(hellos()[0]!.device.trees, own);
  const SECOND = "Лготовы z Lhoty".normalize("NFD");
  await w.ok(["init", SECOND], { cwd: w.home });
  const second = deviceTrees(w.env).known.find((k) => k.id !== first.id)!;
  await until("a hello with the new research", () => hellos().length === 2, { ms: 40_000 });
  const told = hellos()[1]!;
  assert.deepEqual([told.tree?.id, told.head], [first.id, hellos()[0]!.head]);
  assert.deepEqual(told.device.trees, deviceTrees(w.env).said);
  assert.deepEqual(told.device.trees.map((s) => s.id).sort(), [first.id, second.id].sort());
  const asked = await statusOf(phone);
  assert.deepEqual(asked.body.device.trees, told.device.trees);
  // (in parts, as the app asks it)
  assert.deepEqual((await phone.x("GET", "status", undefined, { parts: "1" })).body.device.trees, told.device.trees);
  for (const text of [asked.text, JSON.stringify(stream.events)]) for (const where of [first.root, second.root, path.dirname(first.root), w.home]) assert.ok(!text.includes(where), where);

  // one this strom cannot open (a newer one's) is not offered, the others are; back as it was, it is there again
  const config = path.join(second.root, "strom.json");
  const good = fs.readFileSync(config, "utf8");
  fs.writeFileSync(config, JSON.stringify({ ...JSON.parse(good), schema: 999 }));
  assert.deepEqual(names((await statusOf(phone)).body.device.trees), ["Lhotákovi"]);
  fs.writeFileSync(config, "{");
  assert.deepEqual(names((await statusOf(phone)).body.device.trees), ["Lhotákovi"]);
  fs.writeFileSync(config, good);
  assert.equal((await statusOf(phone)).body.device.trees.length, 2);

  // gone from the computer: gone from the list
  await until("the stream told of both", () => hellos().at(-1)!.device.trees.length === 2, { ms: 20_000 });
  fs.rmSync(second.root, { recursive: true, force: true });
  assert.deepEqual((await statusOf(phone)).body.device.trees, own);
  await until("a hello without it", () => hellos().at(-1)!.device.trees.length === 1, { ms: 40_000 });

  // unpaired: refused before anything is told, its stream told that alone and ended
  const before = hellos().length;
  await w.ok(["init", "Lhotovi"], { cwd: w.home });
  assert.equal((await phone.x("POST", "device/unpair", {}, undefined, { "X-Strom-Ask": "0123456789abcdef0123456789abcdef" })).status, 200);
  await assert.rejects(phone.x("GET", "status"), /401.*device\.unpaired/u);
  await until("told it is unpaired", () => stream.events.at(-1)?.event === "device", { ms: 20_000 });
  assert.ok(hellos().length <= before + 1, `${hellos().length}`);
});
