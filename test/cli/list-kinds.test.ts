// The Strom app's lists of houses and of the material beside its lists of people (spec 191, the app's
// ZADANI_VYZKUM_seznamy-domu-a-materialu): the research holds them and gives them back as they came, `strom list`
// names and counts them (`of`) and never puts people on them (list.kind) — and a list without a kind is one of people:
// the lists kept by published stroms (test/fixtures/lists, the app's files written by the app's own exporter) are read,
// listed, exported and sent back with the same data and the same time (K5.5).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World, hasGit, readJsonFile } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { parseGedcomText, type GedNode } from "../../src/gedcom/parse.ts";
import { APP_LISTS_FILE, listOf, type AppItem } from "../../src/core/apprecords.ts";
import { stringifyCanonical } from "../../src/core/json.ts";
import { STROM_APP_URL } from "../../src/core/stromapp.ts";
import { Tree } from "../../src/core/tree.ts";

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
        assert.equal(l.of, "people", command);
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

const HOUSES = "pl-domy";
const MEDIA = "pl-svatby";
const AGENT = { env: { CLAUDECODE: "1" } };

/** The research of strom 1.46.0 with the app's list of houses and list of the material taken over. */
async function withKinds(): Promise<World> {
  const w = unpack("1.46.0");
  await w.ok(["sync", path.join(fixtures, "1.46.0.kinds.ged"), "--apply"], PERSON);
  return w;
}

/** The lists' file as an app or an older strom left it (written through the tree: nothing in data/ changed outside). */
function rewrite(w: World, change: (items: AppItem[]) => void): void {
  const kept = JSON.parse(listsText(w));
  change(kept.items);
  Tree.open(w.cwd, w.env).putMany([], [{ rel: APP_LISTS_FILE, content: stringifyCanonical(kept) }], { op: "list.edit", targets: [], summary: "lists as another strom left them" });
}

/** The app's file of one list, as an app writes it (its people: none). */
function sent(w: World, name: string, id: string, upd: string, data: Record<string, unknown>): string {
  const file = path.join(w.dir, name);
  const back = fs.readFileSync(path.join(fixtures, "1.46.0.kinds.ged"), "utf8");
  // the app's own file, the one list in it changed
  const lines = back.split(/\r?\n/u);
  const at = lines.findIndex((l, i) => /^0 .*_STROM_LIST$/u.test(l) && lines[i + 1] === `1 _STROM_ID ${id}`);
  assert.ok(at > 0, id);
  let end = at + 1;
  while (!lines[end]!.startsWith("0 ")) end++;
  lines.splice(at, end - at, lines[at]!, `1 _STROM_ID ${id}`, `1 _UPD ${upd}`, `1 _DATA ${JSON.stringify(data)}`);
  fs.writeFileSync(file, lines.join("\n"));
  return file;
}

test("a list's kind: none or people — people; houses; media; another word — other", () => {
  const kinds: [unknown, string][] = [[undefined, "people"], ["people", "people"], [7, "people"], ["houses", "houses"], ["media", "media"], ["Лхота", "other"], ["places", "other"]];
  for (const [kind, of] of kinds) assert.equal(listOf({ kind }), of, String(kind));
  assert.equal(listOf(undefined), "people");
});

test("spec 191 §2.2: strom list ls and show name and count houses and files; what the research has not is said, no error; a kind of a newer app is other", opts, async () => {
  const w = await withKinds();
  try {
    const text = (await w.ok(["list", "ls"])).out;
    assert.match(text, /^pl-domy +K návštěvě +houses +4 houses/mu);
    assert.match(text, /^pl-svatby +Svatby +materials +23 files/mu);
    const rows = (await w.ok(["list", "ls", "--json"])).json.lists as any[];
    const row = (id: string) => rows.find((l) => l.id === id);
    assert.deepEqual([row(HOUSES).of, row(HOUSES).kind, row(HOUSES).count, row(HOUSES).proposed], ["houses", "fixed", 4, undefined]);
    assert.deepEqual([row(MEDIA).of, row(MEDIA).kind, row(MEDIA).count], ["media", "fixed", 23]);
    assert.ok(rows.filter((l) => l.id !== HOUSES && l.id !== MEDIA).every((l) => l.of === "people"));

    // none of the houses here yet: said of each, in the person's order
    const none = (await w.ok(["list", "show", "K NÁVŠTĚVĚ".normalize("NFD"), "--json"])).json;
    assert.deepEqual([none.list.id, none.persons, none.removed], [HOUSES, undefined, undefined]);
    assert.deepEqual(none.houses.map((h: any) => [h.house, h.known]), [["dolni lhota|16", false], ["belokamen|3", false], ["лхота|7", false], ["dolni lhota|2", false]]);
    // one becomes the research's: a house of a fact
    await w.ok(["place", "add", "Bělokamen", "--kind", "village"]);
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1850", "--place", "Bělokamen", "--house", "3"]);
    const fact = (await w.ok(["list", "show", HOUSES, "--json"])).json.houses[1];
    assert.deepEqual([fact.house, fact.known], ["belokamen|3", true]);
    const shown = (await w.ok(["list", "show", HOUSES])).out;
    assert.match(shown, /^pl-domy "K návštěvě" — houses, 4 houses \(edited in the Strom app: only read here\)$/mu);
    assert.match(shown, /лхота\|7 +not in the research/u);

    const media = (await w.ok(["list", "show", MEDIA, "--limit", "20", "--json"])).json;
    assert.equal(media.media.length, 20, "in pages as every list");
    assert.equal(media.page.total, 23);
    assert.deepEqual([media.media[5].name, media.media[5].sha], ["Svatba 6 – Лхота", "05".repeat(32)]);
    const page2 = (await w.ok(["list", "show", MEDIA, "--limit", "20", "--page", "2", "--json"])).json;
    assert.equal(page2.media.length, 3);
    assert.match((await w.ok(["list", "show", MEDIA])).out, /materials, 23 files/u);
  } finally {
    w.cleanup();
  }
});

test("spec 191 §2.2: a house by its record (id) where its key is another by now, a file by its hash or its record; one of each counted in the singular", opts, async () => {
  const w = await withKinds();
  try {
    await w.ok(["place", "add", "Bělokamen", "--kind", "village"]);
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1850", "--place", "Bělokamen", "--house", "16"]);
    // the house's own record
    await w.ok(["house", "add", "unknown", "Bělokamen", "16", "--text", "Kdy dům vyhořel?"]);
    const id = "A0001";
    const scan = path.join(w.dir, "Křest Лхота.txt");
    fs.writeFileSync(scan, "Křest Kapradina Lhotáka\n");
    const input = JSON.stringify((await w.ok(["intake", scan, "--json"])).json).match(/I\d{4}/u)![0];
    rewrite(w, (l) => {
      l.find((x) => x.id === HOUSES)!.data!.houses = [{ house: "stara lhota|99", name: "U Lhotáků", id }];
      l.find((x) => x.id === MEDIA)!.data!.media = [{ sha: "ab".repeat(32), file: input, name: "Křest" }];
    });
    const shown = (await w.ok(["list", "show", HOUSES, "--json"])).json;
    assert.deepEqual(shown.houses, [{ house: "stara lhota|99", name: "U Lhotáků", known: true, id }]);
    assert.deepEqual((await w.ok(["list", "show", MEDIA, "--json"])).json.media, [{ sha: "ab".repeat(32), name: "Křest", known: true, id: input }]);
    const text = (await w.ok(["list", "ls"])).out;
    assert.match(text, /houses +1 house(?!s)/u);
    assert.match(text, /materials +1 file(?!s)/u);
    // a kind of a newer app: listed and shown, nothing counted, nothing of it guessed
    rewrite(w, (l) => {
      l.find((x) => x.id === HOUSES)!.data!.kind = "places";
    });
    const other = (await w.ok(["list", "show", HOUSES, "--json"])).json;
    assert.deepEqual([other.list.of, other.list.count, other.houses, other.persons], ["other", undefined, undefined, undefined]);
    assert.match((await w.ok(["list", "ls"])).out, /K návštěvě +other/u);
    const refused = await w.run(["list", "add", HOUSES, "P0001", "--json"], PERSON);
    assert.deepEqual([refused.json.code, refused.json.params], ["list.kind", { list: HOUSES, of: "other" }]);
  } finally {
    w.cleanup();
  }
});

test("spec 191 §2.3: no command puts a person, a note, a task or a description on a list of houses or of the material — the person nor the agent; nothing written", opts, async () => {
  const w = await withKinds();
  try {
    const before = listsText(w);
    const tasks = () => fs.readdirSync(path.join(w.cwd, "data", "tasks")).sort();
    const had = tasks();
    for (const list of [HOUSES, MEDIA])
      for (const who of [PERSON, AGENT])
        for (const args of [
          ["add", list, "P0001", "--why", "sloužil u pluku"],
          ["remove", list, "P0001"],
          ["note", list, "P0001", "Лхотак"],
          ["task", list, "--request", "vojáci z Lhoty"],
          ["task", list],
          ["task", list, "--describe"],
          ["describe", list, "--text", "Domy k návštěvě"],
        ]) {
          const r = await w.run(["list", ...args, "--json"], who);
          assert.notEqual(r.code, 0, `${args.join(" ")}: ${r.out}`);
          // a task of a list is never an agent's to ask, whatever the list
          const asked = who === AGENT && args[0] === "task";
          assert.equal(r.json.code, asked ? "list.session" : "list.kind", `${args.join(" ")}: ${r.out}`);
          if (!asked) assert.deepEqual(r.json.params, { list, of: list === HOUSES ? "houses" : "media" });
          assert.equal(listsText(w), before, args.join(" "));
        }
    assert.deepEqual(tasks(), had, "no task asked");
    const said = await w.run(["list", "add", HOUSES, "P0001"], PERSON);
    assert.match(said.out + said.err, /'K návštěvě' is a list of houses; people cannot be added to it\. Lists of houses and materials are edited in the Strom app\./u);
    // its name is taken: a list of people of that name is not made (any case, any accent)
    for (const args of [["create", "k navsteve"], ["task", "--new", "SVATBY", "--request", "svatby z Lhoty"]]) {
      const r = await w.run(["list", ...args, "--json"], PERSON);
      assert.equal(r.json.code, "list.exists", r.out);
    }
    assert.equal(listsText(w), before);
  } finally {
    w.cleanup();
  }
});

test("spec 191 §2.4: a task of a list that came back from the app as one of houses: its brief says so, never a list with nobody on it", opts, async () => {
  const w = await withKinds();
  try {
    const task = items(w).find((x) => x.id === "pl-ukol")!.data!.request as { task: string };
    rewrite(w, (l) => {
      const at = l.findIndex((x) => x.id === "pl-ukol");
      l[at] = { ...l[at]!, data: { ...l.find((x) => x.id === HOUSES)!.data!, name: "Švadleny" } };
    });
    const brief = (await w.ok(["session", "start", task.task])).out;
    assert.match(brief, /The list pl-ukol "Švadleny"\nis a list of houses, edited in the Strom app only: no person belongs on it/u);
    assert.doesNotMatch(brief, /nobody|0 people/iu);
  } finally {
    w.cleanup();
  }
});

test("spec 191 §2.1: a later version of an app that knows no kinds keeps the kind and the items; one that says its kind may take all items off", opts, async () => {
  const clock = fixedClock();
  const w = await withKinds();
  Object.assign(w.env, clock.env);
  try {
    const was = items(w).find((x) => x.id === HOUSES)!;
    const upd = "2026-12-24T20:00:00.000Z";
    const { kind: _k, houses: _h, ...rest } = was.data as Record<string, unknown>;
    // renamed in an older app: it left the kind and the houses out
    await w.ok(["sync", sent(w, "older.ged", HOUSES, upd, { ...rest, name: "K návštěvě v létě", personIds: [], updated: upd }), "--apply"], PERSON);
    const kept = items(w).find((x) => x.id === HOUSES)!;
    assert.deepEqual([kept.data!.kind, kept.data!.houses, kept.data!.name], ["houses", was.data!.houses, "K návštěvě v létě"]);
    assert.ok(Date.parse(kept.upd) > Date.parse(upd) && kept.data!.updated === kept.upd, "later than the app's: the app takes the houses back");
    // the same file again: nothing
    const text = listsText(w);
    await w.ok(["sync", path.join(w.dir, "older.ged"), "--apply"], PERSON);
    assert.equal(listsText(w), text);
    // emptied where the kinds are known: empty
    const later = "2026-12-24T21:00:00.000Z";
    const empty = { ...was.data, houses: [], updated: later };
    await w.ok(["sync", sent(w, "empty.ged", HOUSES, later, empty), "--apply"], PERSON);
    const now = items(w).find((x) => x.id === HOUSES)!;
    assert.deepEqual([now.upd, now.data!.houses], [later, []]);
    assert.match((await w.ok(["list", "show", HOUSES])).out, /houses, 0 houses.*\n(?:.*\n)*?nothing on it yet/u);
  } finally {
    clock.stop();
    w.cleanup();
  }
});

test("spec 191 §2.1: a person an older strom put on a list of houses (its base kept) goes with the app's next version, the houses stay", opts, async () => {
  const w = await withKinds();
  try {
    const was = items(w).find((x) => x.id === HOUSES)!;
    rewrite(w, (l) => {
      const at = l.findIndex((x) => x.id === HOUSES);
      const upd = "2026-12-24T22:00:00.000Z";
      l[at] = { ...was, upd, base: was.upd, data: { ...was.data, personIds: ["@P0001@"], proposed: [{ person: "@P0001@", at: upd }], personNotes: [{ person: "@P0001@", note: "sloužil" }], updated: upd } };
    });
    // the app's version is later than the one that strom started from, earlier than what it wrote
    const upd = "2026-12-24T21:00:00.000Z";
    await w.ok(["sync", sent(w, "next.ged", HOUSES, upd, { ...was.data, name: "K návštěvě II", updated: upd }), "--apply"], PERSON);
    const now = items(w).find((x) => x.id === HOUSES)!;
    assert.deepEqual([now.data!.name, now.data!.houses, now.data!.proposed, now.data!.personNotes, now.base], ["K návštěvě II", was.data!.houses, undefined, undefined, undefined]);
    assert.deepEqual(now.data!.personIds ?? [], was.data!.personIds ?? []);
    assert.ok(Date.parse(now.upd) > Date.parse("2026-12-24T22:00:00.000Z"));
  } finally {
    w.cleanup();
  }
});

const ask = (url: string, method = "GET", body?: unknown): Promise<{ status: number; body: any }> =>
  new Promise((resolve, reject) => {
    const req = http.request(url, { agent: false, method, headers: { Origin: "https://beta.stromapp.info", ...(body !== undefined ? { "Content-Type": "text/plain; charset=utf-8" } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
    });
    req.on("error", reject);
    if (body !== undefined) req.write(JSON.stringify(body));
    req.end();
  });

test("bridge: feature lists.kinds; POST /lists/task for a list of houses or of the material refused: 409 list.kind, nothing written", { ...opts, skip: opts.skip || process.platform === "win32" }, async () => {
  const w = await withKinds();
  try {
    const before = listsText(w);
    const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
    assert.ok((await ask(`${url}/status?app=3.50.0`)).body.features.includes("lists.kinds"));
    for (const body of [{ list: HOUSES, request: "vojáci z Lhoty" }, { list: HOUSES }, { list: MEDIA, describe: true }]) {
      const r = await ask(`${url}/lists/task`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [409, "list.kind"], JSON.stringify(r.body));
    }
    assert.equal(listsText(w), before);
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});
