// The houses through the bridge (spec 030 part 1, §4.2): the features, /status houses {on, rev, counts}, GET /houses and
// GET /houses/<key|A…> (the key URL-encoded, | as %7C), POST /houses/confirm and /houses/material (the person's in the
// app: no window), the field house of POST /batch/<id>/done, the task kind house (queueCounts.kind, GET /queue?kind=house,
// known=house, the queue's row with its house's key), an archive (reads, its writes 409, nothing of a research), and the
// link house?do=import (the path asked in the terminal, then strom house import); part 2: the setting houses through the
// bridge (/status houses on, auto, estimate, held, layers by their box; POST /houses), a house asked for (POST
// /houses/request: off the link and the estimate, on its task on top), a map layer of a house. Synthetic data only
// (made-up names).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { World, hasGit } from "../helpers.ts";
import { Tree, now } from "../../src/core/tree.ts";
import { update } from "../../src/core/records.ts";
import { forHouse, housesHeldCount } from "../../src/core/houses.ts";
import { houseAuto, houseEstimate } from "../../src/core/houseauto.ts";
import { mapLayers } from "../../src/core/maplayers.ts";
import { Settings } from "../../src/core/config.ts";
import { taskKind } from "../../src/core/taskkind.ts";
import { LinkError, linkText, parseLink, type TakenLink } from "../../src/core/links.ts";
import type { House, Input, Session, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const APP = "https://beta.stromapp.info";
const AGENT = { env: { CLAUDECODE: "1" } };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, "..", "fixtures", "houses", "research");
const IMAGES = path.join(HERE, "..", "fixtures", "images");
const AI = /agent|\bAI\b|umělá inteligence|Claude|Codex|OpenCode|Grok|Antigravity|\bmodel/i;

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(typeof body === "string" ? body : JSON.stringify(body), "utf8");
    const req = http.request(url, { agent: false, method, headers: { Origin: APP, ...(data ? { "Content-Type": "text/plain;charset=UTF-8", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => {
        let parsed: any = text;
        try {
          parsed = JSON.parse(text);
        } catch {
          // not JSON
        }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

const open = (w: World) => Tree.open(w.cwd, w.env);

/**
 * The Lhotáks and the Prouzals: Lhota (L0001) with houses no. 9, 12 and 30, Bělokamen (L0002) with no. 16; the research
 * of the person's own (test/fixtures/houses) taken in — a record and a takeover task for 9, 12 and 16; 30 only of the
 * tree's facts.
 */
async function village(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  await w.ok(["place", "add", "Bělokamen", "--kind", "village"]); // L0002
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const kapradin = await person("Kapradin /Lhoták/");
  const mlhoslav = await person("Mlhoslav /Lhoták/");
  const hromoslav = await person("Hromoslav /Prouzal/");
  const fact = async (who: string, kind: string, date: string, place: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", place, "--house", house]);
  await fact(kapradin, "RESI", "1850", "Lhota", "9");
  await fact(mlhoslav, "BIRT", "1872", "Lhota", "12");
  await fact(hromoslav, "BIRT", "1781", "Bělokamen", "16");
  await fact(mlhoslav, "RESI", "1900", "Lhota", "30");
}

async function taken(w: World): Promise<void> {
  const dir = path.join(w.dir, "Rešerše domů");
  fs.cpSync(FIXTURES, dir, { recursive: true });
  await w.ok(["house", "import", dir, "--json"], AGENT);
}

test("the bridge's houses: status, the list and one house, the kind house in the queue, the person's confirm and material, a batch for a house", opts, async () => {
  const w = new World();
  await village(w);
  await taken(w);
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  const url = info.url;
  try {
    // /status: the features, houses always there — on false, counted by state, the fingerprint
    let status = (await request(`${url}/status?app=3.28.0`)).body;
    for (const f of ["house", "house.material", "house.confirm", "house.import"]) assert.ok(status.features.includes(f), f);
    assert.equal(status.houses.on, false);
    assert.deepEqual(status.houses.counts, { done: 0, running: 0, queued: 3, waiting: 0, held: 0 });
    assert.match(status.houses.rev, /^[0-9a-f]{16}$/u);
    // the kind house: counted apart, each row of a house's task with its key
    assert.equal(status.queueCounts.kind.house, 3, JSON.stringify(status.queueCounts));
    const rows = (status.queue as { taskKind: string; house?: string }[]).filter((q) => q.taskKind === "house");
    assert.deepEqual(rows.map((q) => q.house).sort(), ["belokamen|16", "lhota|12", "lhota|9"]);
    const kind = (await request(`${url}/queue?kind=house`)).body;
    assert.equal(kind.total, 3);
    assert.ok((kind.items as { house?: string }[]).every((q) => typeof q.house === "string"));
    // an older app: under other; one that knows the kind: not there
    const other = (await request(`${url}/queue?kind=other`)).body;
    assert.equal((other.items as { taskKind: string }[]).filter((q) => q.taskKind === "house").length, 3);
    const known = (await request(`${url}/queue?kind=other&known=house`)).body;
    assert.equal((known.items as { taskKind: string }[]).filter((q) => q.taskKind === "house").length, 0);
    for (const t of open(w).list<Task>("task").filter(forHouse)) assert.equal(taskKind(t), "house");

    // GET /houses: the research's houses (30, only of the facts, not), the same rev
    const list = (await request(`${url}/houses`)).body;
    assert.equal(list.rev, status.houses.rev);
    assert.deepEqual((list.houses as { key: string }[]).map((h) => h.key), ["belokamen|16", "lhota|9", "lhota|12"]);
    const b16 = (list.houses as Record<string, any>[])[0]!;
    assert.match(b16.id, /^A\d+$/u);
    assert.deepEqual(b16.place, { key: "belokamen", id: "L0002", name: "Bělokamen" });
    assert.deepEqual([b16.state, b16.work, typeof b16.task], ["queued", "takeover", "string"]);
    assert.equal(b16.summary.materials, 1);
    // located and look in the summary (spec 145 T9): none yet, both false; the features say they come
    assert.deepEqual([b16.summary.located, b16.summary.look], [false, false]);
    for (const f of ["house.located", "house.lookKnown"]) assert.ok(status.features.includes(f), f);
    // its story and its look in short (spec 145 T12): none of either yet, no task of them
    assert.ok(status.features.includes("house.storyState"));
    assert.deepEqual([b16.story, b16.look], [{ status: null }, { status: null }]);
    // one house whole: by its key (| as %7C) and by its A…; no recent, manual there, items with ids
    const one = await request(`${url}/houses/belokamen%7C16`);
    assert.equal(one.status, 200, JSON.stringify(one.body));
    assert.equal(one.body.id, b16.id);
    assert.equal(one.body.rev, list.rev);
    assert.ok(Array.isArray(one.body.manual) && Array.isArray(one.body.passed));
    assert.ok(!("recent" in one.body));
    assert.equal(one.body.materials[0].kind, "own-research");
    for (const p of one.body.passed as { id: string }[]) assert.match(p.id, /^p\d+$/u);
    assert.equal((await request(`${url}/houses/${b16.id}`)).body.key, "belokamen|16");
    // a house only of the tree's facts: whole too, nothing of it yet
    const only = (await request(`${url}/houses/lhota%7C30`)).body;
    assert.deepEqual([only.state, only.id, only.materials], ["none", undefined, []]);
    const none = await request(`${url}/houses/nowhere%7C1`);
    assert.deepEqual([none.status, none.body.code], [404, "house.unknown"]);

    // material: a memory (its witness named only with consent) and the name after a family — the person's
    const memory = await request(`${url}/houses/material`, "POST", { house: "lhota|9", memory: { text: "Děda vyprávěl, že stavení vyhořelo.", witness: "Teta Ozubka", witnessConsent: false }, name: "U Lhotáků" });
    assert.equal(memory.status, 200, JSON.stringify(memory.body));
    assert.equal(memory.body.house.name, "U Lhotáků");
    assert.equal(memory.body.house.nameBy, "user");
    const kept = (memory.body.house.materials as { id: string; kind: string }[]).find((m) => m.kind === "memory")!;
    assert.ok(kept, JSON.stringify(memory.body.house.materials));
    const input = open(w).get<Input>(kept.id)!;
    assert.deepEqual([input.text, input.from, input.witness], ["Děda vyprávěl, že stavení vyhořelo.", "user", undefined]);
    assert.notEqual(memory.body.house.rev, list.rev, "the fingerprint changed");
    assert.equal(open(w).list<Task>("task").filter(forHouse).length, 3, "no task of the material");
    const named = await request(`${url}/houses/material`, "POST", { house: "lhota|9", memory: { text: "Vzpomínka druhá.", witness: "Teta Ozubka", witnessConsent: true } });
    const second = (named.body.house.materials as { id: string; kind: string }[]).filter((m) => m.kind === "memory").at(-1)!;
    assert.equal(open(w).get<Input>(second.id)!.witness, "Teta Ozubka");
    // a house of the facts alone: its record made, then named (two commands, one answer)
    const made = await request(`${url}/houses/material`, "POST", { house: "lhota|30", memory: { text: "Na kopci." }, name: "Na Kopci" });
    assert.equal(made.status, 200, JSON.stringify(made.body));
    assert.match(made.body.house.id, /^A\d+$/u);
    assert.equal(made.body.house.name, "Na Kopci");
    // files of the research made the house's
    const files = await request(`${url}/houses/material`, "POST", { house: b16.id, files: [kept.id] });
    assert.ok((files.body.house.materials as { id: string }[]).some((m) => m.id === kept.id));
    for (const [body, code, why] of [
      [{ house: "lhota|9" }, 400, "house.body"],
      [{ house: 9, name: "X" }, 400, "house.body"],
      [{ house: "lhota|9", memory: { text: "" } }, 400, "house.body"],
      [{ house: "nowhere|1", name: "X" }, 404, "house.unknown"],
      [{ house: "lhota|9", files: ["I9999"] }, 404, "house.unknown"],
    ] as const) {
      const r = await request(`${url}/houses/material`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [code, why], JSON.stringify([body, r.body]));
    }

    // its point good enough or only the municipality's, a guess (feature house.locationOk, 1224): the list alone tells it
    assert.ok(status.features.includes("house.locationOk"));
    const placed = async () => (({ located, locationOk }) => [located, locationOk])(((await request(`${url}/houses`)).body.houses as Record<string, any>[]).find((h) => h.key === "belokamen|16")!.summary);
    assert.deepEqual(await placed(), [false, false]);
    for (const [certainty, ok] of [["guess", false], ["medium", true], ["guess", false]] as const) {
      await w.ok(["house", "add", "location", b16.id, "--lat", "49.6", "--lon", "15.1", "--how", "other", "--certainty", certainty, "--url", "https://mapy.example/belokamen"], AGENT);
      assert.deepEqual(await placed(), [true, ok], certainty);
    }

    // confirm: the point of the house, the person's (no window); a house the research has no record of: nothing to confirm
    const point = await request(`${url}/houses/confirm`, "POST", { house: "belokamen|16", what: "location", lat: 49.61, lon: 15.12 });
    assert.equal(point.status, 200, JSON.stringify(point.body));
    assert.equal(point.body.house.location.lat, 49.61);
    assert.ok(point.body.house.location.confirmed);
    // the row says it located; the look once the research wrote it (a boolean, the text in the house whole)
    await w.ok(["house", "add", "look", b16.id, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
    const row16 = ((await request(`${url}/houses`)).body.houses as Record<string, any>[]).find((h) => h.key === "belokamen|16")!;
    assert.deepEqual([row16.summary.located, row16.summary.locationOk, row16.summary.look], [true, true, true]);
    assert.deepEqual(row16.look, { status: "known" });
    // a picture of the house itself (feature house.lookImage, 1211; since spec 145 T14 only one taken into the research's
    // materials): none yet; the municipality's picture is not the house's
    assert.ok(status.features.includes("house.lookImage"));
    assert.equal(row16.summary.lookImage, false);
    await w.ok(["house", "add", "picture", "--town", b16.place.id, "--url", "https://example.org/navs.jpg", "--license", "CC BY 4.0", "--shows", "náves od jihu"], AGENT);
    const townOnly = ((await request(`${url}/houses`)).body.houses as Record<string, any>[]).find((h) => h.key === "belokamen|16")!;
    assert.equal(townOnly.summary.lookImage, false, "the municipality's picture: not the house's look");
    await w.ok(["house", "add", "look", b16.id, "--text", "přízemní chalupa", "--certainty", "guess", "--image", "https://example.org/chalupa.jpg", "--license", "CC BY 4.0"], AGENT);
    const pictured = ((await request(`${url}/houses`)).body.houses as Record<string, any>[]).find((h) => h.key === "belokamen|16")!;
    // a link alone is no picture taken in (spec 145 T14: house add look-picture, test/cli/house-picture.test.ts)
    assert.deepEqual([pictured.summary.look, pictured.summary.lookImage, pictured.summary.picture], [true, false, undefined], JSON.stringify(pictured.summary));
    const row9 = ((await request(`${url}/houses`)).body.houses as Record<string, any>[]).find((h) => h.key === "lhota|9")!;
    assert.deepEqual([row9.summary.located, row9.summary.locationOk, row9.summary.look, row9.summary.lookImage], [false, false, false, false]);
    for (const [body, code, why] of [
      [{ house: "belokamen|16", what: "maybe" }, 400, "house.body"],
      [{ house: "belokamen|16", what: "location", lat: 49.6 }, 400, "house.body"],
      [{ house: "belokamen|16", what: "renumber", id: "n99" }, 400, "house.body"],
      [{ house: "nowhere|1", what: "location", lat: 1, lon: 1 }, 404, "house.unknown"],
    ] as const) {
      const r = await request(`${url}/houses/confirm`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [code, why], JSON.stringify([body, r.body]));
    }
    await w.ok(["event", "add", "P0001", "RESI", "--date", "1910", "--place", "Lhota", "--house", "31"]);
    const bare = await request(`${url}/houses/confirm`, "POST", { house: "lhota|31", what: "location", lat: 1, lon: 1 });
    assert.deepEqual([bare.status, bare.body.code], [404, "house.unknown"]);
    // the confirm is the person's: an agent is refused at the command
    assert.notEqual((await w.run(["house", "confirm", "A0001", "location"], { env: { CLAUDECODE: "1", STROM_FOR_APP: "1" } })).code, 0);

    // a batch for a house: its files the house's material, no sorting task; an unknown house: the batch stays open
    const photo = path.join(w.dir, "stavení.jpg");
    fs.copyFileSync(path.join(IMAGES, "s0001.jpg"), photo);
    const B = "4a1b2c3d-5e6f-4a7b";
    const sent = (await w.ok(["media", "original", photo, "--batch", B, "--path", "Dům/stavení.jpg", "--json"])).json.input as string;
    const unknown = await request(`${url}/batch/${B}/done`, "POST", { house: "nowhere|1" });
    assert.deepEqual([unknown.status, unknown.body.code, unknown.body.batch], [404, "house.unknown", B]);
    const done = await request(`${url}/batch/${B}/done`, "POST", { house: "belokamen|16" });
    assert.equal(done.status, 200, JSON.stringify(done.body));
    assert.equal(done.body.house, b16.id);
    assert.deepEqual(done.body.tasks, []);
    assert.deepEqual(open(w).get<Input>(sent)!.houses, [b16.id]);
    const after = (await request(`${url}/houses/belokamen%7C16`)).body;
    assert.ok((after.materials as { id: string; kind: string }[]).some((m) => m.id === sent && m.kind === "file"));

    // the research held by another strom: never read half written (a write waits for it as the terminal's does)
    const lock = path.join(w.cwd, ".strom", "tree.lock");
    fs.writeFileSync(lock, JSON.stringify({ pid: process.pid, host: os.hostname(), at: now(), owner: "a test" }));
    try {
      const busy = await request(`${url}/houses`);
      assert.deepEqual([busy.status, busy.body.code], [503, "research.busy"]);
      assert.equal((await request(`${url}/houses/lhota%7C9`)).status, 503);
    } finally {
      fs.rmSync(lock, { force: true });
    }
    status = (await request(`${url}/status?app=3.28.0`)).body;
    assert.equal(status.houses.rev, (await request(`${url}/houses`)).body.rev);
  } finally {
    await w.run(["live", "stop"]);
  }
  w.cleanup();
});

test("the material's houses (feature material.houses, spec 145): each file of a house with the id and key of its row of GET /houses, also in /material/<I…>/uses; a file of no house no field", opts, async () => {
  const w = new World();
  await village(w);
  await taken(w);
  // a photo of two houses (a batch for Bělokamen 16, then made Lhota 9's too); one of none
  const photo = path.join(w.dir, "stavení.jpg");
  fs.copyFileSync(path.join(IMAGES, "s0001.jpg"), photo);
  const loose = path.join(w.dir, "Ŝtěpánův dopis.jpg".normalize("NFD"));
  fs.copyFileSync(path.join(IMAGES, "grey.jpg"), loose);
  const B = "5b2c3d4e-6f7a-4b8c";
  const both = (await w.ok(["media", "original", photo, "--batch", B, "--path", "Dům/stavení.jpg", "--json"])).json.input as string;
  const none = (await w.ok(["media", "original", loose, "--json"])).json.input as string;
  const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
  const url = info.url;
  try {
    const status = (await request(`${url}/status?app=3.33.0`)).body;
    assert.ok(status.features.includes("material.houses"));
    assert.equal((await request(`${url}/batch/${B}/done`, "POST", { house: "belokamen|16" })).status, 200);
    const list = (await request(`${url}/houses`)).body.houses as { id: string; key: string }[];
    const row = (key: string) => list.find((h) => h.key === key)!;
    assert.equal((await request(`${url}/houses/material`, "POST", { house: row("lhota|9").id, files: [both] })).status, 200);
    const expected = [row("belokamen|16"), row("lhota|9")].map((h) => ({ id: h.id, key: h.key })).sort((a, b) => a.id.localeCompare(b.id));
    const files = (await request(`${url}/material`)).body.files as { id: string; houses?: { id: string; key: string }[] }[];
    const of = (id: string) => files.find((f) => f.id === id)!;
    assert.deepEqual([...of(both).houses!].sort((a, b) => a.id.localeCompare(b.id)), expected, JSON.stringify(of(both)));
    assert.ok(of(none), JSON.stringify(files.map((f) => f.id)));
    assert.ok(!("houses" in of(none)), "no house, no field");
    const uses = (await request(`${url}/material/${both}/uses`)).body;
    assert.deepEqual([...uses.houses].sort((a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id)), expected);
    assert.ok(!("houses" in (await request(`${url}/material/${none}/uses`)).body));
    // a house taken back: left out (its row gone from GET /houses too)
    const gone = row("lhota|9").id;
    const tree = open(w);
    tree.withTreeLock(() => {
      update<House>(tree, gone, "house", (h) => ({ ...h, retracted: { at: now(), by: "user", reason: "not this house" } }), { op: "house.edit", summary: `${gone} taken back` });
      tree.commit("a house taken back");
    });
    const later = ((await request(`${url}/material`)).body.files as { id: string; houses?: { id: string }[] }[]).find((f) => f.id === both)!;
    assert.deepEqual(later.houses!.map((h) => h.id), [row("belokamen|16").id]);
  } finally {
    await w.run(["live", "stop"]);
  }
  w.cleanup();
});

test("an archive's houses: read, nothing of a research or an agent, every write 409 house.archive, the import link refused", opts, async () => {
  const w = new World();
  await village(w);
  await taken(w);
  await w.ok(["mode", "archive"], { tty: true });
  const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
  try {
    const status = (await request(`${url}/status?app=3.28.0`)).body;
    assert.ok(status.features.includes("house") && status.features.includes("house.material"));
    assert.ok(!status.features.includes("house.import"), "the takeover is the agent's");
    assert.ok(!status.features.includes("house.chat"), "a conversation with the agent: none in an archive");
    assert.ok(!status.features.includes("house.story"), "the story of a house asked for: none in an archive");
    assert.equal(status.houses.look, undefined);
    assert.equal(status.houses.on, false);
    assert.deepEqual(status.houses.counts, { done: 0, running: 0, queued: 0, waiting: 0, held: 0 });
    const list = await request(`${url}/houses`);
    assert.equal(list.status, 200);
    assert.equal(list.body.houses.length, 3, "the houses with their material");
    for (const h of list.body.houses as Record<string, unknown>[]) assert.deepEqual([h.state, h.task, h.work, h.question, h.story, h.look], ["none", undefined, undefined, undefined, { status: null }, { status: null }]);
    const one = await request(`${url}/houses/lhota%7C9`);
    assert.equal(one.status, 200);
    assert.equal(one.body.state, "none");
    assert.doesNotMatch(JSON.stringify([list.body, one.body, status.houses]), AI);
    for (const [route, body] of [
      ["houses/confirm", { house: "lhota|9", what: "location", lat: 1, lon: 1 }],
      ["houses/material", { house: "lhota|9", name: "U Lhotáků" }],
    ] as const) {
      const r = await request(`${url}/${route}`, "POST", body);
      assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [409, "house.archive", "archive"], JSON.stringify(r.body));
      assert.doesNotMatch(JSON.stringify(r.body), AI);
    }
    const photo = path.join(w.dir, "stavení.jpg");
    fs.copyFileSync(path.join(IMAGES, "s0001.jpg"), photo);
    const B = "5b1b2c3d-5e6f-4a7b";
    await w.ok(["media", "original", photo, "--batch", B, "--path", "stavení.jpg"]);
    const batch = await request(`${url}/batch/${B}/done`, "POST", { house: "lhota|9" });
    assert.deepEqual([batch.status, batch.body.code], [409, "house.archive"]);
    assert.equal(open(w).list<House>("house").find((h) => h.house === "9")!.name, undefined, "nothing written");
  } finally {
    await w.run(["live", "stop"]);
  }
  const id = open(w).config.id;
  const link = await w.run(["link", "open", `strom-research://house?tree=${id}&do=import`], { tty: true, answers: [""] });
  assert.doesNotMatch(link.out, AI, link.out);
  assert.equal(open(w).list<Input>("input").length, 3, "nothing taken in");
  w.cleanup();
});

test("the link house?do=import: only do=import; the path asked in the terminal, then strom house import; Enter takes nothing", opts, async () => {
  const T = "0f6e1c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  assert.deepEqual(parseLink(`strom-research://house?tree=${T}&do=import`), { action: "house", tree: T, do: "import" });
  assert.throws(() => parseLink(`strom-research://house?tree=${T}&do=delete`), LinkError);
  assert.throws(() => parseLink(`strom-research://house?tree=${T}`), LinkError);
  const w = new World();
  await village(w);
  await w.ok(["lang", "cs"]);
  const id = open(w).config.id;
  const link = `strom-research://house?tree=${id}&do=import`;
  // Enter at the path: nothing taken in
  const back = await w.run(["link", "open", link], { tty: true, answers: ["", ""] });
  assert.equal(back.code, 0, back.err);
  assert.match(back.out, /převzít vlastní rešerši domu/u, back.out);
  assert.equal(open(w).list<Input>("input").length, 0);
  // a file dragged in (quoted, a name with diacritics and spaces): taken in, its house's takeover task
  const file = path.join(w.dir, "Bělokamen čp. 16.md");
  fs.copyFileSync(path.join(FIXTURES, "Bělokamen čp. 16.md"), file);
  const r = await w.run(["link", "open", link], { tty: true, answers: [`'${file}'`, ""] });
  assert.equal(r.code, 0, r.out + r.err);
  const tree = open(w);
  const house = tree.list<House>("house").find((h) => h.house === "16")!;
  assert.ok(house, r.out);
  assert.deepEqual(tree.list<Input>("input").map((i) => [i.ownResearch, i.houses]), [[true, [house.id]]]);
  assert.equal(tree.list<Task>("task").filter((t) => forHouse(t)).length, 1);
  w.cleanup();
});

test("the link house?do=search: a house of the tree by its record or key (at most 2 with it), never a text; the estimate and the person's yes in the terminal, its task and its municipality's skeleton on top; a house the tree has not: one sentence, nothing done", opts, async () => {
  const T = "0f6e1c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  const L = (q: string) => `strom-research://house?tree=${T}&do=search${q}`;
  assert.deepEqual(parseLink(L("&house=a0001")), { action: "house", tree: T, do: "search", house: "A0001" });
  assert.deepEqual(parseLink(L("&house=lhota%7C9")), { action: "house", tree: T, do: "search", house: "lhota|9" });
  const nfd = parseLink(L(`&house=${encodeURIComponent("bělokamen|16".normalize("NFD"))}&with=A0002,${encodeURIComponent("лхота|5")}`));
  assert.deepEqual(nfd, { action: "house", tree: T, do: "search", house: "bělokamen|16", with: "A0002,лхота|5" });
  assert.deepEqual(parseLink(linkText(nfd as Exclude<TakenLink, { action: "menu" }>)), nfd, "written again as read");
  for (const bad of ["", "&house=", "&house=Lhota%209", "&house=A0001&with=A0002,A0003,A0004", "&house=a%7Cb%7Cc", "&house=A0001&with=", "&house=lhota%7C9%0A"])
    assert.throws(() => parseLink(L(bad)), LinkError, bad);
  const w = new World();
  await village(w);
  const id = open(w).config.id;
  const link = (q: string) => w.run(["link", "open", `strom-research://house?tree=${id}&do=search${q}`], { tty: true, answers: ["", ""] });
  const houseTasks = () => open(w).list<Task>("task").filter((t) => forHouse(t));
  // a house the tree has not, one of another municipality with it: one sentence, nothing written
  const none = await link("&house=lhota%7C99");
  assert.match(none.out, /Dům lhota\|99, kde žil někdo ze stromu, v tomto výzkumu není/u, none.out);
  const other = await link("&house=lhota%7C9&with=belokamen%7C16");
  assert.match(other.out, /nejsou domy téže obce/u, other.out);
  assert.deepEqual(houseTasks(), []);
  assert.deepEqual(open(w).list<House>("house"), []);
  // asked: the estimate said, Enter (no): nothing
  const no = await link("&house=lhota%7C9&with=lhota%7C12");
  assert.match(no.out, /hledat historii domu Lhota 9, Lhota 12/u, no.out);
  assert.match(no.out, /Asi \d+ minut práce agenta/u, no.out);
  assert.deepEqual(houseTasks(), []);
  // yes: the house's task (with its neighbour) and the municipality's skeleton on top; not started now
  const yes = await w.run(["link", "open", `strom-research://house?tree=${id}&do=search&house=lhota%7C9&with=lhota%7C12`], { tty: true, answers: ["y", ""] });
  assert.equal(yes.code, 0, yes.out + yes.err);
  assert.match(yes.out, /Historie domu Lhota 9, Lhota 12 je ve frontě první/u, yes.out);
  const made = houseTasks();
  const house = made.find((t) => t.origin.startsWith("house:A"))!;
  const town = made.find((t) => t.origin === "house:town:L0001")!;
  assert.ok(house && town, JSON.stringify(made));
  assert.equal(house.houses?.length, 1);
  assert.ok(house.asked && house.queueAt?.do === "next");
  assert.ok(town.queueAt!.at > house.queueAt!.at, "the skeleton before its house");
  assert.ok(!open(w).list<Task>("session" as never).length);
  // an archive: refused in one sentence before anything is asked
  await w.ok(["mode", "archive"], { tty: true });
  const archive = await link("&house=lhota%7C30");
  assert.doesNotMatch(archive.out, /Asi \d+ minut/u, archive.out);
  assert.doesNotMatch(archive.out, AI, archive.out);
  assert.equal(houseTasks().length, 2);
  w.cleanup();
});

test("the link house?do=search under the person's run.confirm no (spec 030 K6.3a): the estimate one line, the house's task and its skeleton queued and started at once — a price in money too; ask: asked as before", opts, async () => {
  const w = new World();
  await village(w);
  const id = open(w).config.id;
  const link = (house: string, answers: string[] = []) =>
    w.run(["link", "open", `strom-research://house?tree=${id}&do=search&house=${encodeURIComponent(house)}`], { tty: true, answers });
  const houseTasks = () => open(w).list<Task>("task").filter((t) => forHouse(t));
  const sessions = () => open(w).list<Session>("session");
  await w.ok(["config", "set", "run.confirm", "no"], { tty: true, answers: ["a"] });

  // no price yet: the minutes one line, the line that it starts, queued and started — no question at all
  const first = await link("lhota|9");
  assert.equal(first.code, 0, first.out + first.err);
  assert.match(first.out, /^Asi \d+ minut práce agenta; bere čas agenta a čerpá předplatné\.$/mu, first.out);
  assert.match(first.out, /▶ Spouští se bez potvrzení \(výzkum Lhotákovi\): hledat historii domu Lhota 9/u, first.out);
  assert.match(first.out, /Historie domu Lhota 9 je ve frontě první/u, first.out);
  assert.doesNotMatch(first.out, /Pokračovat\?|Spustit práci agenta hned\?/u, first.out);
  const made = houseTasks();
  assert.ok(made.find((t) => t.origin === "house:town:L0001") && made.find((t) => t.origin.startsWith("house:A")), JSON.stringify(made));
  assert.ok(sessions().length >= 1, "started at once");

  // three sessions on houses measured: the price in money said in the same line — and still not asked (Milan's word)
  for (const s of sessions()) if (s.state === "open") await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
  const house = houseTasks().find((t) => t.origin.startsWith("house:A"))!;
  for (let i = 0; i < 3; i++) {
    await w.ok(["session", "start", house.id]);
    await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
  }
  const tree = open(w);
  tree.withTreeLock(() => {
    for (const s of tree.list<Session>("session").filter((x) => x.task === house.id))
      tree.put({ ...s, metrics: { ...s.metrics, costUsd: 0.5 } }, { op: "session.update", targets: [s.id], summary: `${s.id} measured` });
    tree.commit("Sessions measured");
  });
  const before = sessions().length;
  const priced = await link("lhota|30");
  assert.equal(priced.code, 0, priced.out + priced.err);
  assert.match(priced.out, /^Asi \d+ minut práce agenta; bere čas agenta a čerpá předplatné\. Taková sezení tu zatím stojí asi .+\.$/mu, priced.out);
  assert.match(priced.out, /▶ Spouští se bez potvrzení \(výzkum Lhotákovi\): hledat historii domu Lhota 30/u, priced.out);
  assert.doesNotMatch(priced.out, /Pokračovat\?|Spustit práci agenta hned\?/u, priced.out);
  assert.ok(sessions().length > before, "started at once");

  // ask again: the estimate and the question as before, Enter is no
  for (const s of sessions()) if (s.state === "open") await w.ok(["session", "close", "--continue", "--summary", "nic", "--next", "dál"]);
  await w.ok(["config", "unset", "run.confirm"]);
  const tasks = houseTasks().length;
  const asked = await link("bělokamen|16".normalize("NFD"), ["", ""]);
  assert.match(asked.out, /Pokračovat\? \(a\/n, Enter = n\)/u, asked.out);
  assert.doesNotMatch(asked.out, /bez potvrzení/u, asked.out);
  assert.equal(houseTasks().length, tasks, "nothing queued");
  w.cleanup();
});

/**
 * The Lhotáks in Lhota (L0001): Kapradin (the main person) and his father Mlhoslav born in no. 9 (two generations of
 * direct ancestors, over a hundred years ago); his grandfather Ozubec in no. 12 once, and sixty years in Bělokamen (L0002,
 * written decomposed) no. 14 (a task raised by itself there); Hromoslav Prouzal in Bělokamen no. 16.
 */
async function lhotaks(w: World): Promise<void> {
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota", "--kind", "village"]); // L0001
  await w.ok(["place", "add", "Bělokamen".normalize("NFD"), "--kind", "village"]); // L0002
  const person = async (name: string) => (await w.ok(["person", "add", name, "--json"])).json.person.id as string;
  const p1 = await person("Kapradin /Lhoták/");
  const p2 = await person("Mlhoslav /Lhoták/");
  const p3 = await person("Ozubec /Lhoták/");
  const p4 = await person("Hromoslav /Prouzal/");
  await w.ok(["family", "add", "--partner", p2, "--child", p1]);
  await w.ok(["family", "add", "--partner", p3, "--child", p2]);
  await w.ok(["config", "set", "main.person", p1, "--for-tree"]);
  const fact = async (who: string, kind: string, date: string, place: string, house: string) => w.ok(["event", "add", who, kind, "--date", date, "--place", place, "--house", house]);
  await fact(p1, "BIRT", "1900", "Lhota", "9");
  await fact(p2, "BIRT", "1870", "Lhota", "9");
  await fact(p3, "RESI", "1850", "Lhota", "12");
  await fact(p3, "BIRT", "1820", "Bělokamen", "14");
  await fact(p3, "DEAT", "1880", "Bělokamen", "14");
  await fact(p4, "BIRT", "1820", "Bělokamen", "16");
}

test("the setting houses and a house asked for through the bridge: /status on, auto, estimate, held, layers by their box; POST /houses; POST /houses/request off the link, on its task; a map layer of a house; an archive", opts, async () => {
  const w = new World();
  await lhotaks(w);
  const url = ((await w.ok(["live", "start", "--json"])).json as { url: string }).url;
  try {
    let status = (await request(`${url}/status?app=3.28.0`)).body;
    for (const f of ["house.auto", "house.request", "house.chat", "house.look", "house.story"]) assert.ok(status.features.includes(f), f);
    assert.ok(!status.features.includes("house.request.direct"), "the bridge never starts an agent");
    // the look of the houses (spec 145 T1): on by default, the person's switch
    assert.equal(status.houses.look, true);
    // off: what the research would take by itself, before the person turns it on
    const auto = houseAuto(open(w));
    assert.ok(auto.houses.some((h) => h.key === "lhota|9"), JSON.stringify(auto.houses.map((h) => h.key)));
    assert.equal(status.houses.on, false);
    assert.deepEqual(status.houses.auto, { houses: auto.houses.length, towns: auto.towns.length });
    assert.deepEqual(status.houses.estimate, JSON.parse(JSON.stringify(houseEstimate(open(w), auto))));
    assert.equal(status.houses.estimate.measured, false);
    assert.deepEqual(status.houses.counts, { done: 0, running: 0, queued: 0, waiting: 0, held: 0 });
    assert.equal(status.houses.layers, undefined, "no municipality on the map yet");

    // layers: only where a layer's box holds a municipality of a house
    await w.ok(["place", "identify", "L0002", "--lat=-33.9", "--lon=18.4", "--why", "made up"], AGENT);
    status = (await request(`${url}/status?app=3.28.0`)).body;
    assert.equal(status.houses.layers, undefined, "a point no layer covers");
    await w.ok(["place", "identify", "L0001", "--lat", "49.61", "--lon", "15.12", "--why", "made up"], AGENT);
    status = (await request(`${url}/status?app=3.28.0`)).body;
    const layer = mapLayers().find((l) => l.bbox[0] <= 15.12 && l.bbox[2] >= 15.12 && l.bbox[1] <= 49.61 && l.bbox[3] >= 49.61)!;
    assert.ok(layer);
    const shown = (status.houses.layers as { id: string; label: string; url: string; bbox: number[] }[]).find((l) => l.id === layer.id);
    assert.ok(shown, JSON.stringify(status.houses.layers));
    assert.equal(shown!.label, layer.label[open(w).lang] ?? layer.label.en);
    assert.equal(shown!.url, layer.url);
    assert.deepEqual((status.houses.layers as { id: string }[]).map((l) => l.id), ["cz-ortho", "cz-ortho-1950", "cz-relief"], "the relief of the terrain after the two photos (208 K6.1)");

    // a house asked for, the setting off: the link to the terminal and the estimate, nothing written
    const asked = await request(`${url}/houses/request`, "POST", { house: "lhota|9", with: ["lhota|12"] });
    assert.equal(asked.status, 403, JSON.stringify(asked.body));
    assert.equal(asked.body.code, "house.link");
    assert.deepEqual(parseLink(asked.body.link), { action: "house", tree: open(w).config.id, do: "search", house: "lhota|9", with: "lhota|12" });
    assert.deepEqual([asked.body.estimate.measured, asked.body.estimate.perHouse, asked.body.estimate.perTown], [false, { minutes: 30 }, { minutes: 20 }]);
    assert.equal(asked.body.estimate.minutes, 2 * 30 + 20, "two houses and the municipality's skeleton");
    assert.equal(open(w).list<Task>("task").filter(forHouse).length, 0, "nothing written");
    await w.ok(["house", "add", "L0001", "77"]); // the person's record: nobody of the tree lived there
    for (const [body, code, why] of [
      [{}, 400, "house.body"],
      [{ house: "lhota|9", more: 1 }, 400, "house.body"],
      [{ house: "lhota|9", with: ["lhota|12", "lhota|77", "lhota|30"] }, 400, "house.body"],
      [{ house: "lhota|9", with: ["belokamen|16"] }, 400, "house.body"],
      [{ house: "nowhere|1" }, 404, "house.unknown"],
      [{ house: "lhota|77" }, 404, "house.unknown"],
      [{ house: "lhota|9", with: ["lhota|77"] }, 404, "house.unknown"],
    ] as const) {
      const r = await request(`${url}/houses/request`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [code, why], JSON.stringify([body, r.body]));
    }

    // the setting through the bridge: the body exact, the person's decision (no window), as it is already: nothing written
    for (const body of [{}, { on: "yes" }, { on: true, more: 1 }]) {
      const r = await request(`${url}/houses`, "POST", body);
      assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify(r.body));
    }
    const on = await request(`${url}/houses`, "POST", { on: true });
    assert.equal(on.status, 200, JSON.stringify(on.body));
    assert.equal(on.body.houses.on, true);
    assert.notEqual(on.body.head, on.body.parent);
    assert.equal(new Settings(w.env, {}).houses(open(w).config), true, "the tree's own value");
    assert.ok(on.body.houses.counts.queued > 0, JSON.stringify(on.body.houses));
    const again = await request(`${url}/houses`, "POST", { on: true });
    assert.deepEqual([again.status, again.body.head], [200, again.body.parent]);

    // a house asked for, on: its task on top of the queue
    const top = await request(`${url}/houses/request`, "POST", { house: "lhota|9" });
    assert.equal(top.status, 200, JSON.stringify(top.body));
    assert.deepEqual([top.body.house.key, top.body.state], ["lhota|9", "queued"]);
    assert.match(top.body.task, /^T\d+$/u);
    const t = open(w).get<Task>(top.body.task)!;
    assert.equal(t.queueAt?.do, "next");
    assert.notEqual(top.body.head, top.body.parent);

    // off: the houses' tasks raised by themselves held
    const off = await request(`${url}/houses`, "POST", { on: false });
    assert.equal(off.status, 200, JSON.stringify(off.body));
    assert.equal(off.body.houses.on, false);
    assert.equal(off.body.houses.counts.held, housesHeldCount(open(w), false));
    assert.ok(off.body.houses.counts.held >= 1, "the task raised by itself held; the one asked for not");

    // a map layer of a house: by its id; the rev changes with the municipality's skeleton
    const before = (await request(`${url}/status?app=3.28.0`)).body.houses.rev;
    await w.ok(["house", "add", "map", "lhota|9", "--layer", layer.id], AGENT);
    const house = (await request(`${url}/houses/lhota%7C9`)).body;
    const m = (house.maps as { layer?: string; kind: string }[]).find((x) => x.layer === layer.id);
    assert.ok(m, JSON.stringify(house.maps));
    assert.equal(m!.kind, layer.kind);
    await w.ok(["house", "add", "map", "lhota|9", "--layer", "cz-relief"], AGENT);
    const relief = open(w).list<House>("house").flatMap((h) => h.maps).find((x) => x.layer === "cz-relief");
    assert.equal(relief?.kind, "other", "the relief brings no new kind into a research's data");
    assert.notEqual((await w.run(["house", "add", "map", "lhota|9", "--layer", "nowhere"], AGENT)).code, 0);
    const mid = (await request(`${url}/status?app=3.28.0`)).body.houses.rev;
    assert.notEqual(mid, before);
    await w.ok(["house", "add", "summary", "--town", "L0001", "--text", "Panství i fara v obci."], AGENT);
    assert.notEqual((await request(`${url}/status?app=3.28.0`)).body.houses.rev, mid, "the municipality's skeleton changes it");

    // an archive: on false whatever is set, zeros, nothing more; its writes 409; nothing of a request
    await w.ok(["config", "set", "houses", "on", "--for-tree"], { tty: true });
    await w.ok(["mode", "archive"], { tty: true });
    status = (await request(`${url}/status?app=3.28.0`)).body;
    assert.ok(status.features.includes("house.auto"));
    assert.ok(!status.features.includes("house.request"), "asked for only where the research has its agent");
    assert.deepEqual(Object.keys(status.houses).sort(), ["counts", "on", "rev"]);
    assert.equal(status.houses.on, false);
    assert.deepEqual(status.houses.counts, { done: 0, running: 0, queued: 0, waiting: 0, held: 0 });
    for (const [path, body] of [["houses", { on: false }], ["houses/request", { house: "lhota|9" }]] as const) {
      const r = await request(`${url}/${path}`, "POST", body);
      assert.deepEqual([r.status, r.body.code, r.body.reasonCode], [409, "house.archive", "archive"], JSON.stringify(r.body));
      assert.doesNotMatch(JSON.stringify(r.body), AI);
    }
  } finally {
    await w.run(["live", "stop"]);
    w.cleanup();
  }
});

test("the link house?do=chat (spec 145 T2): one house by its record or key; the agent's cost asked in the terminal, then a conversation that loads the house, its skeleton, the house method and its list of sources; none in an archive", opts, async () => {
  const T = "0f6e1c2a-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
  const L = (q: string) => `strom-research://house?tree=${T}&do=chat${q}`;
  assert.deepEqual(parseLink(L("&house=a0001")), { action: "house", tree: T, do: "chat", house: "A0001" });
  const nfd = parseLink(L(`&house=${encodeURIComponent("bělokamen|16".normalize("NFD"))}`));
  assert.deepEqual(nfd, { action: "house", tree: T, do: "chat", house: "bělokamen|16" });
  assert.deepEqual(parseLink(linkText(nfd as Exclude<TakenLink, { action: "menu" }>)), nfd, "written again as read");
  for (const bad of ["", "&house=", "&house=Lhota%209", "&house=A0001&with=A0002", "&house=lhota%7C9%0A"]) assert.throws(() => parseLink(L(bad)), LinkError, bad);
  const w = new World();
  await village(w);
  const id = open(w).config.id;
  const before = execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" });
  // a house the tree has not: one sentence, nothing asked
  const none = await w.run(["link", "open", `strom-research://house?tree=${id}&do=chat&house=lhota%7C99`], { tty: true, answers: [""] });
  assert.match(none.out, /Dům lhota\|99, kde žil někdo ze stromu, v tomto výzkumu není/u, none.out);
  // asked with what it is and its cost; no: nothing started, nothing written
  const no = await w.run(["link", "open", `strom-research://house?tree=${id}&do=chat&house=lhota%7C9`], { tty: true, answers: ["n"] });
  assert.match(no.out, /Pokračovat\?/u, no.out);
  assert.doesNotMatch(no.out, /Otevírám rozhovor/u, no.out);
  assert.match(no.out, /rozhovor s agentem \([^)]+\) o domě Lhota 9: co zjistí, zapíše k domu/u, no.out);
  assert.equal(execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }), before);
  // the conversation's first message: the house, its skeleton, the method, the list; only findings, no task unasked
  const args = (await w.ok(["chat", "--house", "lhota|9", "--where", "terminal", "--agent", "claude", "--print", "--json"])).json.args as string[];
  const say = args.find((a) => a.startsWith("Probereme dům"))!;
  assert.ok(say, JSON.stringify(args));
  assert.match(say, /^Probereme dům Lhota 9 \(lhota\|9\)\./u);
  for (const part of ['`strom house show "lhota|9"`', "`strom house show --town L0001`", "`strom guide house`", '`strom house sources "lhota|9"`', "navazující úkol jen tehdy, když o něj řeknu"]) assert.ok(say.includes(part), part);
  assert.match((await w.run(["chat", "--house", "lhota|9", "--task", "T0001", "--print"])).err, /one of --say, --task or --house/u);
  assert.match((await w.run(["chat", "--house", "lhota|99", "--print"])).err, /house/u);
  // its list of sources, read only (the general list: no point of the municipality yet)
  const list = (await w.ok(["house", "sources", "lhota|9", "--json"])).json;
  assert.equal(list.work, "house");
  assert.deepEqual(list.regions, []);
  assert.equal(list.lines[0], "## Sources to go through (the list is yours, never the house's)");
  assert.ok((list.lines as string[]).some((l) => /--checklist/u.test(l)));
  await w.ok(["place", "identify", "L0001", "--lat", "49.61", "--lon", "15.12", "--why", "made up"], AGENT);
  const cz = (await w.ok(["house", "sources", "--town", "L0001", "--json"])).json;
  assert.deepEqual([cz.work, cz.regions], ["town", ["cz"]]);
  assert.ok((cz.lines as string[]).some((l) => /Schaller/u.test(l)));
  assert.ok((cz.lines as string[]).some((l) => /by hand: .*stable cadastre/u.test(l)));
  // an archive: refused before anything is asked, nothing of an agent
  await w.ok(["mode", "archive"], { tty: true });
  const archive = await w.run(["link", "open", `strom-research://house?tree=${id}&do=chat&house=lhota%7C9`], { tty: true, answers: [""] });
  assert.doesNotMatch(archive.out, AI, archive.out);
  w.cleanup();
});
