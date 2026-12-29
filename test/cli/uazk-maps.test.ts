// The scanned maps of an archive that lie at a path of a host that serves other things too (spec 211 K3.2): the pages
// are the archive's (`pagesAt` of the shipped list), so its level, the person's word for it and the archives view hold
// there — its direct map services, strom's web tool and any other path stay as the host has them. No network.

import { test } from "node:test";
import assert from "node:assert/strict";
import { AGENT, file, hook, open, opts, shared, stored, world } from "../signed-world.ts";
import type { World } from "../helpers.ts";
import fs from "node:fs";
import { archivesView } from "../../src/core/archivesview.ts";
import { archiveOfPage, browserDisallow, pageHosts } from "../../src/core/knownterms.ts";

const APP = "https://ags.cuzk.gov.cz/archiv/";
const SHEET = "https://ags.cuzk.gov.cz/archiv/openmap.html?typ=cioc&idrastru=B2_a_6C_1217-1_2";
const DIRECT = "https://ags.cuzk.gov.cz/arcgis4/rest/services/Archiv/MapServer";

const check = async (w: World, url: string, browser = true) => {
  const r = await w.run(["net", "web", "--check", url, ...(browser ? ["--browser"] : []), "--json"], { env: AGENT });
  const j = JSON.parse(r.out);
  return (j.data?.allow ?? j.allow) as boolean;
};
const both = async (w: World, url: string) => {
  const [asked, nav] = [await check(w, url), await hook(w, "navigate", { url })];
  assert.equal(nav.ok, asked, `the check and the hook say the same of ${url}: ${nav.reason}`);
  return asked;
};
const item = (w: World, key: string) => archivesView({ env: { ...w.env, ...AGENT }, tree: open(w), shared: shared(w) }).rows.find((r) => r.item.key === key)!.item;

test("a page of an archive on a shared host is known by its path alone", () => {
  assert.equal(archiveOfPage(SHEET), "archivnimapy.cuzk.cz");
  assert.equal(archiveOfPage("https://ags.cuzk.cz/archiv/"), "archivnimapy.cuzk.cz");
  for (const other of [DIRECT, "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer", "https://ags.cuzk.gov.cz/archiv/../arcgis4/rest/services/Archiv/", "https://ags.cuzk.gov.cz/archivy/", "https://evil.example/archiv/", "nonsense"])
    assert.equal(archiveOfPage(other), undefined, other);
  assert.ok(pageHosts("archivnimapy.cuzk.cz").includes("ags.cuzk.gov.cz"));
  assert.ok(!browserDisallow(SHEET).includes("/"));
  assert.ok(browserDisallow(DIRECT).some((p) => p.startsWith("/arcgis4/")));
});

test("the agent's browser opens the maps and nothing beside them; the check and the hook say the same", opts, async () => {
  const w = await world(false);
  try {
    assert.equal(item(w, "cuzk-mapy").route, "browser");
    assert.equal(item(w, "cuzk-uazk").route, "manual");
    assert.equal(await both(w, APP), true);
    assert.equal(await both(w, SHEET), true);
    for (const closed of [DIRECT, "https://ags.cuzk.gov.cz/archiv/../arcgis4/rest/services/Archiv/MapServer", "https://uazk.cuzk.gov.cz/"]) assert.equal(await both(w, closed), false, closed);
    assert.equal(await check(w, SHEET, false), false, "strom's web tool never");
  } finally {
    w.cleanup();
  }
});

test("the person's word for the archive holds at the address its maps lie on, and leaves the host's services alone", opts, async () => {
  const w = await world(false);
  try {
    const s = stored(w);
    s.archives["archivnimapy.cuzk.cz"] = { way: "manual", by: "terminal", at: "2026-12-29T10:00:00.000Z" };
    fs.writeFileSync(file(w), JSON.stringify({ version: 1, ...s }));
    assert.equal(item(w, "cuzk-mapy").route, "manual");
    assert.equal(await both(w, SHEET), false);
    assert.equal(await check(w, "https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/MapServer", false), true);
  } finally {
    w.cleanup();
  }
});
