// A tree of the app that takes longer to take in than the app waits (POST /adopt → 202, tens of thousands of people):
// until it is in, the research has nobody, and the app that asks for its version at once must not get the empty one —
// it would load it over its own tree.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";

test("adopted longer than the app waits: /tree.ged is busy until the tree is in, then whole", { skip: !hasGit || process.platform === "win32" }, async () => {
  const w = new World();
  await w.ok(["setup", "--yes"]);
  await w.ok(["init", "Lhotákovi", "--mode", "archive"]);
  w.cwd = w.treeDir("Lhotákovi");
  const { awaitAdoption } = await import("../../src/core/sync.ts");
  awaitAdoption(w.cwd, "D".repeat(43));
  w.env.STROM_ADOPT_ANSWER_MS = "1"; // the app waits no longer: 202
  const info = (await w.ok(["live", "start", "--json"])).json;
  const headers = { Origin: "https://beta.stromapp.info" };
  const lock = path.join(w.cwd, ".strom", "tree.lock");
  try {
    const before = await fetch(`${info.url}/tree.ged`, { headers });
    assert.equal(before.status, 200, "an empty research that takes nothing in gives its file as ever");
    await before.text();
    // another strom (this process) holds the research: the taking in waits for it, however fast the computer is
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: new Date().toISOString(), owner: "strom" }));
    const ged = ["0 HEAD", "1 SOUR STROM", "1 GEDC", "2 VERS 5.5.1", "1 CHAR UTF-8", "0 @I1@ INDI", "1 NAME Žofie /Lhotáková/", "1 SEX F", "0 @I2@ INDI", "1 NAME Анна /Лгота/", "1 SEX F", "0 TRLR", ""].join("\n");
    const r = await fetch(`${info.url}/adopt`, { method: "POST", body: ged, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
    assert.equal(r.status, 202);
    assert.equal(((await r.json()) as { pending?: boolean }).pending, true);
    for (const address of ["tree.ged", "tree.ged?stale=1", "images.ged"]) {
      const busy = await fetch(`${info.url}/${address}`, { headers });
      assert.equal(busy.status, 503, address);
      assert.ok(Number(busy.headers.get("retry-after")) > 0, address);
      const said = (await busy.json()) as { code?: string; holding?: string };
      assert.deepEqual([said.code, said.holding], ["research.busy", "adoption"], address);
    }
    fs.rmSync(lock);
    let text = "";
    for (const until = Date.now() + 110_000; Date.now() < until; ) {
      const got = await fetch(`${info.url}/tree.ged`, { headers });
      text = await got.text();
      if (got.status === 200) break;
      assert.equal(got.status, 503);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.match(text, /1 NAME Žofie \/Lhotáková\//, "the first file given has the people");
    assert.match(text, /1 NAME Анна \/Лгота\//);
  } finally {
    fs.rmSync(lock, { force: true });
    await w.ok(["live", "stop"]);
  }
  w.cleanup();
});
