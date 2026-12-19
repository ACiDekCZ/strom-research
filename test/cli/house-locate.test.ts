// A picture of a house only after where it stands is known (spec 145 T17): a search for the picture of a house with no
// point of its own good enough (none, or a guess) is preceded by a cheap task finding where it stands — one a
// municipality for the houses asked of it —, the search waits for it; a point from the Strom app skips it. Where it
// stands not found: strom itself looks only by its street and number in its municipality's categories, nothing found —
// the task done "not found – the house's location missing" with no session of an agent; never pictures near its
// municipality's point. A search ended without a location never keeps a new one from being asked once it has one. A
// house's research finds where it stands first. Synthetic data only (made-up names), with diacritics and decomposed
// input; a local server in the services' place, no network.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { testHooks } from "../../src/core/net.ts";
import { houseChain, houseLookOrigin, houseOrigin, houseRows, houseWork, housesOfTask } from "../../src/core/houses.ts";
import { houseBrief, houseDoneLacks, inheritedTurn, locateHouses } from "../../src/core/houseauto.ts";
import { runOrder } from "../../src/core/queue.ts";
import { ADDRESS_RETRY_MS, addressDue, houseAddressStep } from "../../src/core/houselocate.ts";
import { houseAddresses, houseLocated, namesStreet } from "../../src/core/housefind.ts";
import { update } from "../../src/core/records.ts";
import { validateRecord } from "../../src/core/validate.ts";
import type { House, Session, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const AGENT_SCRIPT = path.join(import.meta.dirname, "..", "fixtures", "agent.ts");
const LHOTA = { lat: 49.8123, lon: 15.4321 };
const LHOTKA = { lat: 49.9011, lon: 15.5011 };

testHooks.sleep = async () => {};

/** Commons in a local server's place: Lhota's category, its members, a search by street and number; fail: HTTP 500. */
async function commons(): Promise<{ base: string; asked: string[]; state: { fail: boolean }; close: () => void }> {
  const asked: string[] = [];
  const state = { fail: false };
  const file = (title: string) => ({
    title: `File:${title}`,
    categories: [],
    imageinfo: [
      {
        url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/${encodeURIComponent(title)}`,
        descriptionurl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`,
        width: 1200,
        height: 900,
        mime: "image/jpeg",
        extmetadata: { LicenseShortName: { value: "CC BY-SA 4.0" }, Artist: { value: "Lhoták" } },
      },
    ],
  });
  const s = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    const p = decodeURIComponent(u.pathname);
    const q = u.searchParams;
    asked.push(`${p}?${u.search.slice(1)}`);
    const json = (o: unknown) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(o));
    if (p === "/robots.txt") return res.writeHead(200, { "content-type": "text/plain" }).end("User-agent: *\nDisallow: /private\n");
    if (state.fail && p.endsWith("/w/api.php")) return res.writeHead(500).end("broken");
    if (p === "/commons.wikimedia.org/w/api.php") {
      if (q.get("prop") === "categoryinfo") {
        const t = q.get("titles")!;
        return json({ query: { pages: [t.normalize("NFC") === "Category:Lhota" ? { ns: 14, title: "Category:Lhota", categoryinfo: { size: 40 } } : { ns: 14, title: t, missing: true }] } });
      }
      if (q.get("list") === "categorymembers") {
        assert.equal(q.get("cmtitle"), "Category:Lhota");
        return json({ query: { categorymembers: [{ title: "Category:Dlouhá 12 (Lhota)" }, { title: "Category:Krátká 12 (Lhota)" }, { title: "Category:Lhota 34" }, { title: "File:Lhota 14.jpg" }] } });
      }
      if (q.get("generator") === "categorymembers") {
        assert.equal(q.get("gcmtitle"), "Category:Dlouhá 12 (Lhota)");
        return json({ query: { pages: [file("Dlouhá 12 v zimě.jpg")] } });
      }
      if (q.get("list") === "search") {
        assert.match(q.get("srsearch")!, /^"Dlouhá" 12 Lhota$/u);
        assert.equal(q.get("srnamespace"), "6|14");
        return json({
          query: {
            search: [
              { ns: 6, title: "File:Dlouhé ulice 12, Lhota.jpg", snippet: "" },
              { ns: 6, title: "File:Krátká 12, Lhota.jpg", snippet: "" },
              { ns: 6, title: "File:Lhota.jpg", snippet: '<span class="searchmatch">Dlouhá</span> 120' },
            ],
          },
        });
      }
      if (q.get("titles")) return json({ query: { pages: q.get("titles")!.split("|").map((t) => file(t.replace(/^File:/u, ""))) } });
    }
    return res.writeHead(404).end();
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, asked, state, close: () => s.close() };
}

const open = (w: World) => Tree.open(w.cwd, w.env);
const house = (w: World, id: string) => open(w).get<House>(id)!;
const tasksOf = (w: World, id: string, f: (t: Task) => boolean) => open(w).list<Task>("task").filter((t) => !t.retracted && houseWork(t) === "look" && housesOfTask(t).includes(id) && f(t));
const findOf = (w: World, id: string) => tasksOf(w, id, (t) => !!t.lookFind && !["done", "dropped"].includes(t.state));
const locateOf = (w: World, id: string) => tasksOf(w, id, (t) => !!t.lookLocate && !["done", "dropped"].includes(t.state));

/**
 * Lhota (L0001) and Lhotka (L0002), on the map; Czech. Lhota: Dlouhá 12 (A0001), 33 (A0002), 9 with its sure point
 * (A0003), 14 with a guessed one (A0004); Lhotka: 5 (A0005).
 */
async function towns(w: World, base: string): Promise<void> {
  Object.assign(w.env, { STROM_TEST_HOSTS: "1", STROM_TEST_FIND_BASE: base });
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village", "--lat", String(LHOTA.lat), "--lon", String(LHOTA.lon)]);
  await w.ok(["place", "add", "Lhotka", "--kind", "village", "--lat", String(LHOTKA.lat), "--lon", String(LHOTKA.lon)]);
  for (const [town, no] of [["L0001", "Dlouhá 12".normalize("NFD")], ["L0001", "33"], ["L0001", "9"], ["L0001", "14"], ["L0002", "5"]]) await w.ok(["house", "add", town!, no!]);
  await w.ok(["house", "add", "location", "A0003", "--lat", "49.8125", "--lon", "15.4319", "--how", "today-number", "--certainty", "high"], AGENT);
  await w.ok(["house", "add", "location", "A0004", "--lat", "49.8124", "--lon", "15.4322", "--how", "description", "--certainty", "guess"], AGENT);
  // the guess as an older strom left it: where it stands never said looked for
  const t = open(w);
  t.withTreeLock(() => update<House>(t, "A0004", "house", (x) => ({ ...x, locationSearch: undefined }), { op: "house.edit", summary: "test" }));
}

test("the address of a house: its street and number, never a word that only says number; a street named in any form of its ending", () => {
  const h = (house: string, numbers: string[] = []) => ({ house, numbers: numbers.map((number) => ({ number })) }) as unknown as House;
  assert.deepEqual(houseAddresses(h("Dlouhá 12".normalize("NFD"))), [{ street: "Dlouhá", number: "12" }]);
  assert.deepEqual(houseAddresses(h("čp. 16")), []);
  assert.deepEqual(houseAddresses(h("16", ["Na Návsi 3", "Nr. 7"])), [{ street: "Na Návsi", number: "3" }]);
  assert.deepEqual(houseAddresses(h("Лесная 4")), [{ street: "Лесная", number: "4" }]);
  assert.equal(namesStreet("Dlouhé ulice 12, Lhota", "Dlouhá"), true);
  assert.equal(namesStreet("Krátká 12, Lhota", "Dlouhá"), false);
  assert.equal(namesStreet("na návsi 3", "Na Návsi".normalize("NFD")), true);
});

test("where a house stands, first: one task a municipality ahead of the searches for pictures (a sure point or the app's pin: none); asked again — joined, never twice; its brief, what it lacks, --none; a house's research locates first", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await commons();
  try {
    await towns(w, srv.base);
    const asked = (await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0001", "A0002", "A0003", "A0004", "A0005"])).json;
    assert.deepEqual(asked.tasks.map((t: any) => t.house), ["A0001", "A0002", "A0003", "A0004", "A0005"]);
    // one task a municipality, for its houses with no point good enough (a guess is none); the sure one needs none —
    // by their streets (14 Dec): numbers alone first, then a street's houses
    assert.deepEqual(asked.locate.map((l: any) => [l.houses, l.made]), [[["A0004", "A0002", "A0001"], true], [["A0005"], true]]);
    assert.equal(locateOf(w, "A0003").length, 0);
    const lhota = locateOf(w, "A0001")[0]!;
    assert.equal(lhota.state, "open");
    assert.ok(lhota.asked && lhota.queueAt?.do === "next");
    assert.match(lhota.what, /^Poloha domů: Lhota 14, 33, Dlouhá 12$/u);
    assert.equal(validateRecord(lhota).length, 0, JSON.stringify(validateRecord(lhota)));
    // the search for a picture waits for it; the sure house's search for nothing; the locate task for nothing
    const tree = open(w);
    const chain = houseChain(tree);
    assert.deepEqual(chain(findOf(w, "A0001")[0]!).map((t) => t.id), [lhota.id]);
    assert.deepEqual(chain(findOf(w, "A0003")[0]!), []);
    assert.deepEqual(chain(lhota), []);
    // the house's look over the bridge: the search queued (the locate task not shown on its own)
    const row = houseRows(tree, { on: true }).find((r) => r.id === "A0001")!;
    assert.equal(row.look?.find, true);
    // asked again: never a second task; a house more of Lhota joins the one alive; the app's pin needs none
    await w.ok(["house", "add", "L0001", "40"]);
    await w.ok(["house", "add", "L0001", "41"]);
    const again = (await w.ok(["house", "picture", "--find", "--yes", "--json", "--points", JSON.stringify({ A0007: { lat: 49.8127, lon: 15.4317 } }), "--", "A0001", "A0006", "A0007"])).json;
    assert.deepEqual(again.locate, [{ task: lhota.id, houses: ["A0006"], made: false }]);
    assert.deepEqual(housesOfTask(locateOf(w, "A0001")[0]!), ["A0004", "A0002", "A0001", "A0006"]);
    assert.equal(locateOf(w, "A0007").length, 0, "the person's point: located");
    // a guess written since (a house's research looked): looked for already — never a second time, strom looks by its address
    await w.ok(["house", "add", "L0002", "6"]);
    await w.ok(["house", "add", "location", "A0008", "--lat", "49.9013", "--lon", "15.5014", "--how", "description", "--certainty", "guess"], AGENT);
    assert.deepEqual(house(w, "A0008").locationSearch, { at: house(w, "A0008").locationSearch!.at, found: false });
    assert.deepEqual((await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0008"])).json.locate, []);
    assert.deepEqual(addressDue(open(w)).map((t) => housesOfTask(t)), [["A0008"]]);
    assert.deepEqual(findOf(w, "A0007")[0]!.lookPoint, { lat: 49.8127, lon: 15.4317 });
    // its brief: only where they stand, by the address books, plans, the cadastre, old maps — a point or why none
    const brief = houseBrief(open(w), lhota)!;
    assert.match(brief, /this task only finds where the house stands/u);
    assert.match(brief, /address books and directories/u);
    assert.match(brief, /the cadastre/u);
    assert.match(brief, /old maps, the street's renamings/u);
    assert.match(brief, /strom house add location A0002 --none --text/u);
    assert.match(brief, /its municipality's: 49\.8123, 15\.4321 \(never the house's\)/u);
    assert.doesNotMatch(brief, /strom house candidates|look-picture|Sources to go through/u);
    // what it lacks: each house's point or why none
    const lhotaNow = () => locateOf(w, "A0001")[0] ?? open(w).get<Task>(lhota.id)!;
    assert.equal(houseDoneLacks(open(w), lhotaNow()).length, 4);
    await w.ok(["house", "add", "location", "A0001", "--lat", "49.8131", "--lon", "15.4333", "--how", "old-map", "--certainty", "medium", "--url", "https://example.org/mapa"], AGENT);
    assert.deepEqual(house(w, "A0001").locationSearch, { at: house(w, "A0001").locationSearch!.at, found: true, task: lhota.id });
    assert.equal((await w.run(["house", "add", "location", "A0002", "--none"], AGENT)).code, 2, "--none needs its why");
    assert.equal((await w.run(["house", "add", "location", "A0002", "--none", "--text", "x", "--lat", "1", "--lon", "1"], AGENT)).code, 2);
    await w.ok(["house", "add", "location", "A0002", "--none", "--text", "adresáře a katastr prošly: číslo nenalezeno"], AGENT);
    const h2 = house(w, "A0002");
    assert.equal(h2.locationSearch?.found, false);
    assert.equal(h2.locationSearch?.text, "adresáře a katastr prošly: číslo nenalezeno");
    assert.ok(h2.unknown.some((u) => u.text === "Poloha domu neurčena: adresáře a katastr prošly: číslo nenalezeno"));
    await w.ok(["house", "add", "location", "A0004", "--lat", "49.8124", "--lon", "15.4322", "--how", "description", "--certainty", "guess"], AGENT);
    assert.equal(house(w, "A0004").locationSearch?.found, false, "a guess: no point good enough");
    assert.deepEqual(houseDoneLacks(open(w), lhotaNow()).map((l) => l.slice(0, 5)), ["A0006"]);
    await w.ok(["house", "add", "location", "A0006", "--none", "--text", "nenalezeno"], AGENT);
    assert.deepEqual(houseDoneLacks(open(w), lhotaNow()), []);
    assert.equal(houseLocated(open(w), house(w, "A0001")), true);
    // a house's research: where it stands first, while it has none; never again once looked for
    const research = { origin: houseOrigin("A0005") } as Task;
    assert.match(houseBrief(open(w), research)!, /where it stands, first/u);
    assert.doesNotMatch(houseBrief(open(w), { origin: houseOrigin("A0003") } as Task)!, /where it stands, first/u);
    assert.doesNotMatch(houseBrief(open(w), { origin: houseOrigin("A0002") } as Task)!, /where it stands, first/u);
    assert.equal(srv.asked.filter((a) => a.includes("/w/api.php")).length, 0, "nothing asked of the services by asking");
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("no location after it: strom alone looks by the street and number in the municipality's categories — none: done 'not found – the house's location missing' with no session; found: the agent picks; failed: again in an hour; never near a point; a location later — asked again", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await commons();
  try {
    await towns(w, srv.base);
    await w.ok(["house", "add", "L0001", "40"]); // A0006
    await w.ok(["house", "picture", "--find", "--yes", "--", "A0001", "A0004", "A0006"]);
    const locate = locateOf(w, "A0001")[0]!;
    // nothing ahead of the searches while it is alive
    assert.deepEqual(addressDue(open(w)), []);
    for (const id of ["A0001", "A0004", "A0006"]) await w.ok(["house", "add", "location", id, "--none", "--text", "nenalezeno"], AGENT);
    const t1 = open(w);
    t1.withTreeLock(() => update<Task>(t1, locate.id, "task", (x) => ({ ...x, state: "done", result: "hotovo" }), { op: "task.done", summary: "test" }));
    const due = addressDue(open(w)).map((t) => housesOfTask(t)[0]);
    assert.deepEqual(due.sort(), ["A0001", "A0004", "A0006"]);
    // strom run, between its sessions: no session on the one with nothing found
    const run = await w.run(["run", "--agent", "script", "--json"], { env: { STROM_RUNNER_SCRIPT: AGENT_SCRIPT, AGENT_MODE: "die" } });
    assert.ok(run.json, run.out + run.err);
    const six = open(w).list<Task>("task").find((t) => t.lookFind && housesOfTask(t).includes("A0006"))!;
    assert.equal(six.state, "done");
    // not found before, nothing new since (14 Dec): said so, short
    assert.equal(six.result, "nenalezeno – chybí poloha (neurčena 18. 11., od té doby nic nového)");
    assert.deepEqual(six.lookAddress, { at: six.lookAddress!.at, found: 0 });
    assert.ok(!open(w).list<Session>("session").some((s) => s.task === six.id), "no session of an agent");
    assert.ok(!(run.json.sessions ?? []).some((s: { task: string }) => s.task === six.id));
    assert.deepEqual(house(w, "A0006").pictureSearch, { at: house(w, "A0006").pictureSearch!.at, found: false, text: "V kategoriích obce podle ulice a čísla žádný obrázek domu a jeho poloha není známa: obrázek se hledá u jeho bodu, až ho bude mít", task: six.id });
    // found by its street and number (Dlouhá 12, never Krátká 12 or Dlouhá 120): the agent picks
    const one = open(w).list<Task>("task").find((t) => t.lookFind && housesOfTask(t).includes("A0001"))!;
    assert.deepEqual(one.lookAddress, { at: one.lookAddress!.at, found: 2 });
    const four = open(w).list<Task>("task").find((t) => t.lookFind && housesOfTask(t).includes("A0004"))!;
    assert.deepEqual(four.lookAddress, { at: four.lookAddress!.at, found: 1 });
    const cand = (await w.ok(["house", "candidates", "A0001", "--json"], AGENT)).json;
    assert.deepEqual(cand.candidates.map((c: any) => c.title).sort(), ["Dlouhá 12 v zimě.jpg", "Dlouhé ulice 12, Lhota.jpg"]);
    assert.ok(cand.candidates.every((c: any) => c.from === "commons-address" && c.number));
    assert.match(houseBrief(open(w), one)!, /where it stands is not known .* looks only by its street and number .*\(strom found 2\)/u);
    // never near a point: the municipality's (Wikidata, Commons near), the guess (Commons near); the category asked once a run
    assert.ok(!srv.asked.some((a) => /geosearch|gsradius|ggsradius|wikidata|kramerius/u.test(a)), srv.asked.join("\n"));
    assert.equal(srv.asked.filter((a) => a.includes("prop=categoryinfo")).length, 2, "once in the run, once by candidates");
    // the services failing: marked, again after an hour — never closed for it
    await w.ok(["house", "add", "L0001", "50"]); // A0007
    await w.ok(["house", "picture", "--find", "--yes", "--", "A0007"]);
    await w.ok(["house", "add", "location", "A0007", "--none", "--text", "nenalezeno"], AGENT);
    const t2 = open(w);
    t2.withTreeLock(() => update<Task>(t2, locateOf(w, "A0007")[0]!.id, "task", (x) => ({ ...x, state: "done", result: "hotovo" }), { op: "task.done", summary: "test" }));
    srv.state.fail = true;
    const t3 = open(w);
    const step = await houseAddressStep(t3, { shared: path.join(w.dir, "shared"), env: w.env, privatePictures: false });
    srv.state.fail = false;
    const seven = open(w).list<Task>("task").find((t) => t.lookFind && housesOfTask(t).includes("A0007"))!;
    assert.deepEqual(step.failed, [seven.id]);
    assert.equal(seven.state, "open");
    assert.equal(seven.lookAddress?.failed, true);
    assert.ok(!addressDue(open(w)).some((t) => t.id === seven.id));
    assert.ok(addressDue(open(w), Date.parse(seven.lookAddress!.at) + ADDRESS_RETRY_MS).some((t) => t.id === seven.id));
    // not found without a location never keeps a new search from being asked once it has one
    await w.ok(["house", "add", "location", "A0006", "--lat", "49.8129", "--lon", "15.4329", "--how", "cadastre", "--certainty", "high"], AGENT);
    const later = (await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0006"])).json;
    assert.equal(later.tasks[0].made, true);
    assert.deepEqual(later.locate, []);
    assert.ok(fs.existsSync(w.cwd));
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("a search for a picture made by an older strom (a house never located, no task finding it): where it stands looked for first; one the person dropped: never made again", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await commons();
  try {
    await towns(w, srv.base);
    await w.ok(["house", "picture", "--find", "--yes", "--", "A0005"]);
    // as an older strom left it: no task finding where it stands
    const t1 = open(w);
    t1.withTreeLock(() => update<Task>(t1, locateOf(w, "A0005")[0]!.id, "task", (x) => ({ ...x, retracted: { at: x.created, reason: "test" } }), { op: "task.edit", summary: "test" }));
    assert.equal(addressDue(open(w)).length, 1);
    const step = await houseAddressStep(open(w), { shared: path.join(w.dir, "shared"), env: w.env, privatePictures: false });
    assert.equal(step.locate.length, 1);
    assert.deepEqual(step.closed, []);
    const made = locateOf(w, "A0005")[0]!;
    assert.deepEqual(housesOfTask(made), ["A0005"]);
    assert.equal(addressDue(open(w)).length, 0, "it waits for it");
    // the person drops it: the search goes on by the address, no task finding it made again
    const t2 = open(w);
    t2.withTreeLock(() => update<Task>(t2, made.id, "task", (x) => ({ ...x, state: "dropped" }), { op: "task.drop", summary: "test" }));
    const after = await houseAddressStep(open(w), { shared: path.join(w.dir, "shared"), env: w.env, privatePictures: false });
    assert.deepEqual(after.locate, []);
    assert.equal(after.closed.length, 1, "Lhotka has no category: nothing found, done");
    assert.equal(open(w).get<Task>(after.closed[0]!)!.result, "nenalezeno – chybí poloha", "never looked for: no day");
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("a task finding where houses stand made for searches of an older strom takes their turn (1214 N1): at the end where the person put them, asked when they were, never next by itself — what the person asked since goes first; one task's done each house apart (N2); a search of a house with no point lists nothing at its point (N3)", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await commons();
  try {
    await towns(w, srv.base);
    await w.ok(["house", "picture", "--find", "--yes", "--", "A0001", "A0002", "A0005"]);
    // as an older strom left them: no task finding where they stand; the person put Lhota's searches at the end
    const t1 = open(w);
    t1.withTreeLock(() => {
      for (const t of t1.list<Task>("task").filter((x) => x.lookLocate)) update<Task>(t1, t.id, "task", (x) => ({ ...x, retracted: { at: x.created, reason: "test" } }), { op: "task.edit", summary: "test" });
      for (const id of ["A0001", "A0002"]) update<Task>(t1, findOf(w, id)[0]!.id, "task", (x) => ({ ...x, queueAt: { do: "last", at: x.asked! } }), { op: "task.order", summary: "test: last" });
    });
    const searched = findOf(w, "A0001")[0]!;
    const lhotkaSearch = findOf(w, "A0005")[0]!;
    // the person asks for the picture of a house with a sure point since: next
    await w.ok(["house", "picture", "--find", "--yes", "--", "A0003"]);
    const sure = findOf(w, "A0003")[0]!;
    const step = await houseAddressStep(open(w), { shared: path.join(w.dir, "shared"), env: w.env, privatePictures: false });
    assert.equal(step.locate.length, 2);
    const lhota = locateOf(w, "A0001")[0]!;
    assert.deepEqual(housesOfTask(lhota), ["A0002", "A0001"]);
    assert.deepEqual(lhota.queueAt, { do: "last", at: searched.asked }, "at the end, as its searches");
    assert.equal(lhota.asked, searched.asked, "asked when its searches were, never now");
    assert.match(lhota.why, /^Obrázek domu hledaný dřív/u);
    assert.doesNotMatch(lhota.why, /Vyžádáno/u);
    const lhotka = locateOf(w, "A0005")[0]!;
    assert.deepEqual(lhotka.queueAt, lhotkaSearch.queueAt, "next as its search, at its time");
    // what the person asked since goes first; Lhota's at the end
    const order = runOrder(open(w)).map((r) => r.task.id);
    assert.equal(order[0], sure.id, order.join(" "));
    assert.ok(order.indexOf(lhotka.id) < order.indexOf(lhota.id));
    // N2: one command a house, never one for all
    assert.match(lhota.doneWhen, /^pro každý dům zvlášť \(A0002, A0001\): .*strom house add location <dům> --lat .*strom house add location <dům> --none/u);
    assert.doesNotMatch(lhota.doneWhen, /location A0002, A0001/u);
    assert.match(lhotka.doneWhen, /^bod domu .*strom house add location A0005 --lat .*location A0005 --none/u);
    // one alive joined for a search of a house more: raised only to that search's turn (next at its time), asked kept
    await w.ok(["house", "add", "L0001", "40"]); // A0006
    const at = new Date().toISOString();
    const t2 = open(w);
    const lone = { id: "T9999", origin: houseLookOrigin("A0006"), subject: ["A0006"], lookFind: true, state: "open", asked: at, queueAt: { do: "next", at } } as unknown as Task;
    assert.deepEqual(inheritedTurn(t2, [lone, searched]), { asked: at, queueAt: { do: "next", at } });
    const two = findOf(w, "A0002")[0]!;
    const latest = (a: string, b: string) => (a > b ? a : b);
    assert.deepEqual(inheritedTurn(t2, [two, searched]), { asked: latest(two.asked!, searched.asked!), queueAt: { do: "last", at: latest(two.queueAt!.at, searched.queueAt!.at) } }, "all at the end: at the end");
    assert.deepEqual(inheritedTurn(t2, [two, { ...searched, queueAt: undefined }]), { asked: latest(two.asked!, searched.asked!) }, "one with no turn: none");
    const joined = t2.withTreeLock(() => locateHouses(t2, [t2.get<House>("A0006")!], { searches: [lone] }));
    assert.deepEqual(joined, [{ task: lhota.id, houses: ["A0006"], made: false }]);
    const raised = open(w).get<Task>(lhota.id)!;
    assert.deepEqual(raised.queueAt, { do: "next", at });
    assert.equal(raised.asked, searched.asked);
    assert.match(raised.doneWhen, /\(A0002, A0001, A0006\)/u);
    // N3: a search of a house with no point: the sources at its point left out; one with its point: listed
    const unplacedBrief = houseBrief(open(w), searched)!;
    assert.match(unplacedBrief, /Sources to go through/u);
    assert.match(unplacedBrief, /indication sketch/u);
    assert.doesNotMatch(unplacedBrief, /150 m|aerial photo|orthophoto|Wikidata/u);
    const placedBrief = houseBrief(open(w), sure)!;
    assert.match(placedBrief, /within 150 m of the house's point/u);
    assert.match(placedBrief, /old aerial photo at the house's point/u);
    assert.match(placedBrief, /orthophoto of ČÚZK cut at the house's point/u);
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("where a house stands from its street (14 Dec): the street's renaming in the municipality's skeleton first, the houses of the street located (how, from what) or not (what was looked through), a guess from their numbers no point; the houses by their streets; not found and nothing new since — never looked for again (no task, no session), something new — again", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await commons();
  try {
    await towns(w, srv.base);
    for (const no of ["Dlouhé ulice 20", "Lhotecká 8".normalize("NFD"), "Krátká 5", "Dlouhá 3"]) await w.ok(["house", "add", "L0001", no]); // A0006–A0009
    await w.ok(["house", "add", "location", "A0006", "--lat", "49.8141", "--lon", "15.4351", "--how", "old-map", "--certainty", "high", "--url", "https://example.org/plan-1930"], AGENT);
    await w.ok(["house", "add", "location", "A0007", "--none", "--text", "adresář 1930 prošel: číslo nenalezeno"], AGENT);
    await w.ok(["house", "add", "location", "A0008", "--lat", "49.8101", "--lon", "15.4301", "--how", "cadastre", "--certainty", "high"], AGENT);
    // the street's renaming into the municipality's skeleton: its name, what of it, where it is written — each needed
    assert.equal((await w.run(["house", "add", "street", "--town", "L0001", "--name", "Dlouhá", "--url", "https://example.org/ulice"], AGENT)).code, 2, "what of it");
    assert.equal((await w.run(["house", "add", "street", "--town", "L0001", "--name", "Dlouhá", "--was", "Lhotecká"], AGENT)).code, 2, "where it is written");
    assert.equal((await w.run(["house", "add", "street", "A0001", "--name", "Dlouhá", "--was", "Lhotecká"], AGENT)).code, 2, "only the skeleton's");
    await w.ok(["house", "add", "street", "--town", "L0001", "--name", "Dlouhá", "--was", "Lhotecká".normalize("NFD"), "--since", "1946", "--url", "https://example.org/ulice"], AGENT);
    const rec = open(w).list<House>("house").find((h) => h.town && h.place === "L0001")!;
    assert.deepEqual(rec.streets?.map(({ id, name, was, from, url }) => ({ id, name, was, from, url })), [{ id: "s1", name: "Dlouhá", was: "Lhotecká", from: "1946", url: "https://example.org/ulice" }]);
    assert.equal(validateRecord(rec).length, 0, JSON.stringify(validateRecord(rec)));
    assert.match((await w.ok(["house", "show", "--town", "L0001"])).out, /Ulice \(přejmenování, přečíslování\)\n {2}s1 Lhotecká → Dlouhá \(1946\) https:\/\/example\.org\/ulice/u);
    // asked: the task finding where they stand — by their streets, the street's renaming and its houses in the brief
    const asked = (await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0001", "A0009", "A0002"])).json;
    assert.deepEqual(asked.locate.map((l: any) => l.houses), [["A0002", "A0009", "A0001"]]);
    const locate = locateOf(w, "A0001")[0]!;
    const brief = houseBrief(open(w), locate)!;
    assert.match(brief, /the houses by their streets, a street at once .*: A0002, A0009, A0001/u);
    const of = (id: string) => brief.slice(brief.indexOf(`## The house ${id}`)).split("\n## ")[0]!;
    const twelve = of("A0001");
    assert.match(twelve, /its street in the municipality's skeleton, first: Lhotecká → Dlouhá \(1946\) <https:\/\/example\.org\/ulice>/u);
    assert.match(twelve, /the same street, located: Dlouhé ulice 20 \(A0006\) 49\.8141, 15\.4351 \[high, old-map\] ← <https:\/\/example\.org\/plan-1930>/u);
    assert.match(twelve, /the same street, not found .*: Lhotecká 8 \(A0007\) \d{4}-\d{2}-\d{2} — adresář 1930 prošel: číslo nenalezeno/u, "the old name's house: the same street");
    assert.match(twelve, /a point told from the neighbours' numbers alone is a guess \(--certainty guess\): never a point for its picture/u);
    assert.doesNotMatch(twelve, /Krátká|A0008|\(A0003\)/u, "another street's, the houses of numbers alone: none");
    assert.ok(twelve.indexOf("its street in the municipality's skeleton") < twelve.indexOf("look it up by its address"), "first");
    assert.match(twelve, /renumbering of its houses found: into the municipality's skeleton, once for every house of the street — strom house add street --town L0001 /u);
    // a house of numbers alone: the municipality's other houses of numbers alone (the sure 9; the guessed 14 no point)
    const thirtyThree = of("A0002");
    assert.match(thirtyThree, /the municipality's other houses of numbers alone, located: 9 \(A0003\) 49\.8125, 15\.4319 \[high, today-number\]/u);
    assert.doesNotMatch(thirtyThree, /Dlouh|\(A0004\)|skeleton, first/u);
    // not found, nothing new since: asked again — no task finding it, said so; its research does not look first either
    for (const id of ["A0001", "A0002", "A0009"]) await w.ok(["house", "add", "location", id, "--none", "--text", "adresáře a plán prošly"], AGENT);
    assert.match(house(w, "A0001").locationSearch!.basis!, /^[0-9a-f]{16}$/u);
    const t1 = open(w);
    t1.withTreeLock(() => update<Task>(t1, locate.id, "task", (x) => ({ ...x, state: "done", result: "hotovo" }), { op: "task.done", summary: "test" }));
    const again = await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0001", "A0002"]);
    assert.deepEqual(again.json.locate, []);
    const said = await w.ok(["house", "picture", "--find", "--yes", "--", "A0001"]);
    assert.match(said.out, /A0001: where it stands not found \d{4}-\d{2}-\d{2}, nothing new since — not looked for again/u);
    const pinned = await w.ok(["house", "picture", "--find", "--yes", "--points", JSON.stringify({ A0009: { lat: 49.8138, lon: 15.4348 } }), "--", "A0009"]);
    assert.doesNotMatch(pinned.out, /nothing new since/u, "the person's pin: looked for there");
    assert.doesNotMatch(houseBrief(open(w), { origin: houseOrigin("A0001") } as Task)!, /where it stands, first/u);
    // something new of its street: a house of it located since — looked for again, the not found said with what is new
    await w.ok(["house", "add", "location", "A0007", "--lat", "49.8139", "--lon", "15.4349", "--how", "cadastre", "--certainty", "medium"], AGENT);
    assert.match(houseBrief(open(w), { origin: houseOrigin("A0001") } as Task)!, /where it stands, first/u);
    const renewed = (await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0001", "A0002"])).json;
    assert.deepEqual(renewed.locate.map((l: any) => l.houses), [["A0001"]], "the house of numbers alone: nothing new of its own");
    const second = houseBrief(open(w), locateOf(w, "A0001")[0]!)!;
    assert.match(second, /not found \d{4}-\d{2}-\d{2}: adresáře a plán prošly — look with what is known since \(below\), never what was looked through again/u);
    assert.match(second, /Lhotecká 8 \(A0007\) 49\.8139, 15\.4349 \[medium, cadastre\]/u);
    // a map of the municipality since: something new for its houses of numbers alone too
    await w.ok(["house", "add", "map", "--town", "L0001", "--kind", "cadastre", "--url", "https://example.org/katastr"], AGENT);
    assert.deepEqual((await w.ok(["house", "picture", "--find", "--yes", "--json", "--", "A0002"])).json.locate.map((l: any) => l.houses), [["A0002"]]);
    // a guess (from the neighbours' numbers) is no point: the search for its picture still has none
    await w.ok(["house", "add", "location", "A0009", "--lat", "49.8140", "--lon", "15.4350", "--how", "other", "--certainty", "guess"], AGENT);
    assert.equal(houseLocated(open(w), house(w, "A0009")), false);
    assert.equal(srv.asked.filter((a) => a.includes("/w/api.php")).length, 0, "nothing asked of the services by asking");
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});
