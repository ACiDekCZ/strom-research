// The Strom app's lists of houses and of the material beside its lists of people (spec 191, the app's
// ZADANI_VYZKUM_seznamy-domu-a-materialu): the research holds them and gives them back as they came, `strom list`
// names and counts them (`of`) and never puts people on them (list.kind) — and a list without a kind is one of people:
// the lists kept by published stroms (test/fixtures/lists, the app's files written by the app's own exporter) are read,
// listed, exported and sent back with the same data and the same time (K5.5).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { APP_LISTS_FILE, type AppItem } from "../../src/core/apprecords.ts";
import { STROM_APP_URL } from "../../src/core/stromapp.ts";

const hasTar = spawnSync("tar", ["--version"]).status === 0;
const opts = { skip: !hasGit || !hasTar, timeout: 240_000 };
const PERSON = { env: { STROM_FOR_APP: "1" } };
const fixtures = path.join(import.meta.dirname, "..", "fixtures", "lists");

/** The research a published strom left, with the lists of the app it was given. */
function unpack(version: string): World {
  const w = new World();
  const r = spawnSync("tar", ["-xzf", path.join(fixtures, `${version}.tar.gz`), "-C", w.dir]);
  assert.equal(r.status, 0, String(r.stderr));
  const home = path.join(w.dir, "home");
  Object.assign(w.env, { HOME: home, USERPROFILE: home, STROM_CONFIG_DIR: path.join(w.dir, "config") });
  const file = path.join(w.dir, "config", "config.json");
  fs.writeFileSync(file, JSON.stringify({ ...readJsonFile(file), home: w.home }, null, 2));
  w.cwd = w.treeDir("Lhotákovi");
  return w;
}

const listsText = (w: World) => fs.readFileSync(path.join(w.cwd, ...APP_LISTS_FILE.split("/")), "utf8");
const items = (w: World): AppItem[] => JSON.parse(listsText(w)).items;

/** The file for the app, and what it carries of the lists. */
async function forApp(w: World, version = "3.41.0"): Promise<{ text: string; lists: { id: string; upd: string; del: boolean; data: any }[] }> {
  const out = path.join(w.dir, "for-app.ged");
  await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--out", out], { env: { STROM_APP_VERSION: version, STROM_APP_URL } });
  const text = fs.readFileSync(out, "utf8");
  const of = (r: GedNode, tag: string) => r.children.find((c) => c.tag === tag);
  return {
    text,
    lists: parseGedcomText(text).records.filter((r) => r.tag === "_STROM_LIST").map((r) => {
      const d = of(r, "_DATA");
      return { id: of(r, "_STROM_ID")!.value, upd: of(r, "_UPD")!.value, del: !!of(r, "_DEL"), data: d ? JSON.parse(d.raw ?? d.value) : undefined };
    }),
  };
}

for (const version of ["1.42.0", "1.46.0"])
  test(`K5.5: the lists of people strom ${version} kept go on as they are: read, listed, exported, the same data and time`, opts, async () => {
    const w = unpack(version);
    try {
      const before = listsText(w);
      const kept = items(w);
      assert.ok(kept.length >= 7 && kept.every((x) => x.data?.kind === undefined), "none says a kind");
      await w.ok(["check"]);
      for (const l of (await w.ok(["list", "ls", "--json"])).json.lists) await w.ok(["list", "show", l.id]);
      const { lists } = await forApp(w);
      assert.deepEqual(lists, kept.map((x) => ({ id: x.id, upd: x.upd, del: !!x.del, data: x.data })), "given to the app as kept");
      assert.equal(listsText(w), before, "nothing of them written");
    } finally {
      w.cleanup();
    }
  });

test("K5.5: strom list says of the lists of people what strom 1.46.0 said, but `of` in JSON", opts, async () => {
  const w = unpack("1.46.0");
  try {
    const said = JSON.parse(fs.readFileSync(path.join(fixtures, "1.46.0.json"), "utf8")) as Record<string, { text: string; json: any }>;
    assert.ok(Object.keys(said).length >= 8);
    for (const [command, was] of Object.entries(said)) {
      const args = command.split(" ");
      assert.equal((await w.ok(args)).out.trimEnd(), was.text.trimEnd(), command);
      const now = (await w.ok([...args, "--json"])).json;
      for (const l of now.lists ?? [now.list]) {
        assert.ok(l.of === undefined || l.of === "people", `${command}: ${l.of}`);
        delete l.of;
      }
      assert.deepEqual(now, was.json, command);
    }
  } finally {
    w.cleanup();
  }
});

test("K5.5: the tree the app got and sends back unchanged (its own exporter): no change, the lists to the byte", opts, async () => {
  const w = unpack("1.46.0");
  try {
    const before = listsText(w);
    const back = path.join(fixtures, "1.46.0.back.ged");
    assert.deepEqual((await w.ok(["sync", back, "--json"])).json.changes, []);
    await w.ok(["sync", back, "--apply"], PERSON);
    assert.equal(listsText(w), before);
  } finally {
    w.cleanup();
  }
});

test("spec 191 §2.1: lists of houses and of the material the app sends (its own exporter) are held and given back as they came: kind, items, order, notes, time", opts, async () => {
  const w = unpack("1.46.0");
  try {
    const people = items(w);
    const send = path.join(fixtures, "1.46.0.kinds.ged");
    assert.deepEqual((await w.ok(["sync", send, "--json"])).json.changes, [], "never a change to look at");
    await w.ok(["sync", send, "--apply"], PERSON);
    const kept = items(w);
    assert.deepEqual(kept.slice(0, people.length), people, "the lists of people as they were");
    const [houses, media] = kept.slice(people.length) as [AppItem, AppItem];
    assert.deepEqual([houses.upd, houses.data!.updated, houses.data!.kind], ["2026-12-24T19:00:00Z", "2026-12-24T19:00:00Z", "houses"]);
    assert.deepEqual((houses.data!.houses as any[]).map((h) => h.house), ["dolni lhota|16", "belokamen|3", "лхота|7", "dolni lhota|2"], "in the person's order");
    assert.equal((houses.data!.houses as any[])[2].note, "👨‍👩‍👧‍👦🏡".repeat(150));
    assert.deepEqual([media.upd, media.data!.kind, (media.data!.media as any[]).length], ["2026-12-24T19:01:00.500Z", "media", 23]);
    assert.deepEqual((media.data!.media as any[])[5], { sha: "05".repeat(32), att: "att-18", file: "I0005", name: "Svatba 6 – Лхота", note: `Pro babičku ${"💒é漢".repeat(20)}` });
    // given back the same, and what is given back sent again changes nothing
    const { text, lists } = await forApp(w);
    assert.deepEqual(lists.slice(-2), [houses, media].map((x) => ({ id: x.id, upd: x.upd, del: false, data: x.data })));
    assert.ok(!text.includes("\uFFFD"));
    const again = path.join(w.dir, "again.ged");
    fs.writeFileSync(again, text.replace(/^1 SOUR STROM_RESEARCH$/mu, "1 SOUR STROM\n2 VERS 3.50.0"));
    const before = listsText(w);
    await w.ok(["sync", again, "--apply"], PERSON);
    assert.equal(listsText(w), before);
  } finally {
    w.cleanup();
  }
});
