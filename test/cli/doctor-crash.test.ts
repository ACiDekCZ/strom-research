// A check of strom doctor that itself fails (K081): said as a problem of its own, with its code; the others go on — in
// strom error's report too, which the person sends just when something of strom is broken.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit } from "../helpers.ts";
import { readEntry, readZip } from "../../src/core/zip.ts";
import { Settings } from "../../src/core/config.ts";

type Checks = { ok: boolean; checks: { name: string; status: string; detail: string; fix?: string; code?: string }[] };

test("strom doctor: a check that throws is said and the others go on", { skip: !hasGit }, async (t) => {
  const w = new World();
  t.after(() => w.cleanup());
  await w.withTree("Lhota");
  const before = (await w.run(["doctor", "--json"])).json as Checks;
  const names = (c: Checks) => [...new Set(c.checks.map((x) => x.name))];
  // a fault of strom's own in one check (the folder downloads are taken from)
  const was = Settings.prototype.downloadsFrom;
  t.after(() => void (Settings.prototype.downloadsFrom = was));
  Settings.prototype.downloadsFrom = function brokenHere(): never {
    throw new TypeError("no such text: ui.lhota");
  };
  const r = await w.run(["doctor", "--json"]);
  const after = r.json as Checks;
  assert.equal(r.code, 1);
  assert.equal(after.ok, false);
  assert.deepEqual(names(after), names(before), "every other check ran");
  const said = after.checks.filter((c) => c.code === "check.crashed");
  assert.deepEqual(said.map((c) => [c.name, c.status, c.fix]), [["downloads", "fail", "strom error"]]);
  assert.match(said[0]!.detail, /no such text: ui\.lhota.*brokenHere/);
  const text = await w.run(["doctor"]);
  assert.match(text.out, /kontrola sama selhala: no such text: ui\.lhota/);
  const report = (await w.run(["error", "--json"])).json as { file: string };
  const inside = readZip(report.file).map((f) => readEntry(report.file, f).toString("utf8")).join("\n");
  assert.match(inside, /check\.crashed/, "strom error's report says it");
});

test("strom doctor: a research that cannot be opened is said once, the computer's checks go on", { skip: !hasGit }, async (t) => {
  const w = new World();
  t.after(() => w.cleanup());
  const root = await w.withTree("Lhota");
  fs.writeFileSync(path.join(root, "strom.json"), "{ broken");
  const r = await w.run(["doctor", "--json"]);
  const c = r.json as Checks;
  assert.equal(r.code, 1);
  assert.equal(c.checks.filter((x) => x.code === "check.crashed").length, 1, JSON.stringify(c.checks.filter((x) => x.status === "fail"), null, 1));
  assert.equal(c.checks.find((x) => x.name === "trees")?.status, "fail");
  for (const name of ["program", "git", "home", "downloads", "terminal", "bridges"]) if (name !== "terminal" || process.platform !== "linux") assert.ok(c.checks.some((x) => x.name === name), name);
});
