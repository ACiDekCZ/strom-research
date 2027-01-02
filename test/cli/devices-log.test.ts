// What the gateway of the devices writes of a request the research's bridge did not answer: which one it was — its path
// alone, never what it asks with nor the bridge's secret. Made-up data only.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type net from "node:net";
import { World, hasGit, until } from "../helpers.ts";
import { deviceTrees } from "../../src/core/device-gateway.ts";
import { liveFile } from "../../src/core/live.ts";
import { devicesOn, pairDevice } from "../paired-device.ts";

test("a device's request the bridge did not answer: the gateway's log says which, without its words and the bridge's secret", { skip: !hasGit || process.platform === "win32", timeout: 120_000 }, async (t) => {
  const w = new World();
  const site = await devicesOn(w);
  // a stand-in of the bridge: it takes the request and ends the connection with no answer
  const TOKEN = crypto.randomBytes(16).toString("hex");
  const asked: string[] = [];
  const mute = http.createServer((req) => {
    asked.push(req.url!);
    req.socket.destroy();
  });
  await new Promise<void>((ok) => mute.listen(0, "127.0.0.1", ok));
  t.after(async () => {
    mute.closeAllConnections();
    mute.close();
    w.cleanup();
    await site.close();
  });
  await w.withTree("Lhotákovi");
  const phone = await pairDevice((await w.ok(["live", "start", "--json"])).json.url as string, site.origin);
  // (where the tree's bridge is found: an isolated strom has its researches in a folder of its own)
  const root = deviceTrees(w.env).known[0]!.root;
  await w.ok(["live", "stop"], { cwd: root });
  const port = (mute.address() as net.AddressInfo).port;
  const file = liveFile(root);
  fs.writeFileSync(file, JSON.stringify({ port, token: TOKEN, pid: process.pid, url: `http://127.0.0.1:${port}/${TOKEN}`, started: new Date().toISOString(), root }));
  try {
    const got = await phone.x("GET", "recent", undefined, { q: "Žofie Lhotáková" });
    assert.deepEqual([got.status, got.body.code], [502, "bridge.down"]);
    assert.equal(asked.length, 1);
    const log = path.join(w.env.STROM_CONFIG_DIR!, "phone.log");
    const line = () => fs.readFileSync(log, "utf8").split("\n").find((l) => l.includes("not carried to the bridge")) ?? "";
    await until("the line of the log", () => line() !== "");
    assert.match(line(), new RegExp(`a request of the device ${phone.id} \\(GET recent\\) not carried to the bridge: `, "u"));
    assert.doesNotMatch(fs.readFileSync(log, "utf8"), new RegExp(`${TOKEN}|Lhot|%C5%BD`, "u"));
  } finally {
    fs.rmSync(file, { force: true });
  }
});
