// K067 on a Mac whose Documents iCloud keeps (Desktop & Documents Folders): the setup suggests the research outside
// iCloud (~/Strom) and says why; a research there already is said in the setup run again, and strom doctor warns
// "where the research lies: iCloud" with what to do. (macOS only: iCloud Drive's own folder in ~/Library — JEN-MAC.)

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World } from "../helpers.ts";

/** iCloud Drive keeps the world's Documents: its own folder names them. */
function icloudDocuments(w: World): string {
  const home = w.env.HOME!;
  fs.mkdirSync(path.join(home, "Documents"), { recursive: true });
  const drive = path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs");
  fs.mkdirSync(drive, { recursive: true });
  fs.symlinkSync(path.join(home, "Documents"), path.join(drive, "Documents"));
  return home;
}

test("setup on a Mac whose Documents iCloud keeps: ~/Strom suggested and why said; a research in them warned by doctor and said when the setup runs again", { skip: process.platform !== "darwin" }, async (t) => {
  const w = new World();
  t.after(() => w.cleanup());
  const home = icloudDocuments(w);
  const config = () => JSON.parse(fs.readFileSync(path.join(w.env.STROM_CONFIG_DIR!, "config.json"), "utf8"));
  // the setup in a terminal: why said, ~/Strom suggested and taken with Enter
  const r = await w.ok(["setup"], { tty: true, answers: Array(20).fill(""), env: { STROM_LANG: "en" } });
  assert.match(r.out, /Documents on this Mac are kept by iCloud/u);
  assert.equal(path.resolve(config().home), path.join(home, "Strom"));
  await w.ok(["doctor", "--json"]).then((d) => assert.equal(d.json.checks.find((c: { name: string }) => c.name === "place"), undefined));

  // a research set up in the Documents before (an agent's setup --yes --home, an older strom)
  const v = new World();
  t.after(() => v.cleanup());
  const vhome = icloudDocuments(v);
  await v.ok(["setup", "--yes", "--home", path.join(vhome, "Documents", "Strom")]);
  const d = await v.run(["doctor", "--json"], { env: { STROM_LANG: "en" } });
  const place = d.json.checks.find((c: { name: string }) => c.name === "place");
  assert.equal(place?.status, "warn");
  assert.match(place.detail, /in iCloud/u);
  assert.match(place.fix, /outside iCloud, e\.g\. ~\/Strom/u);
  const again = await v.run(["setup"], { tty: true, answers: ["en", ...Array(20).fill("")] });
  assert.match(again.out, /The research lies in a folder iCloud keeps/u);
  // Enter keeps it where it is: the person's choice
  assert.equal(path.resolve(JSON.parse(fs.readFileSync(path.join(v.env.STROM_CONFIG_DIR!, "config.json"), "utf8")).home), path.join(vhome, "Documents", "Strom"));
});
