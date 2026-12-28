// What of a municipality is kept in archives (spec 145 T21): strom house funds asks the catalogue of archival fonds of
// the municipality's region itself (a POST of JSON, one request, its answer kept a month for the same words), lists
// each fond with its archive, number, years, accessibility and page, credited with the catalogue's licence; a region
// with no such catalogue (or no point) is not asked. The skeleton's fonds only in a reading room reach the brief of a
// house's research with what they hold. The sources of a municipality's skeleton (T20): the books of the municipality
// by title, the gazetteer, the directory, the fonds asked by strom; Europeana nowhere among them (T26). The catalogue's
// answer in the shape the real one has (18. 12. N1–N3): an originator and a place among its fonds left out, a fond
// with no number marked, those of the district first, no format character in the output or the kept answer.
// Synthetic data only (made-up names), with diacritics, decomposed input and Cyrillic; a local server in the
// catalogue's place. The catalogue's new address (December 2026): an answer kept from the old one thrown away and asked
// again, a page of the old one written down stays as it is; a redirect, a 404, an answer of another shape said as an
// error, never as "no fond names it"; what the person decided of the old address holds.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { World, hasGit } from "../helpers.ts";
import { updateArchives } from "../../src/core/terms.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { testHooks } from "../../src/core/net.ts";
import { houseOrigin, townOrigin } from "../../src/core/houses.ts";
import { houseBrief } from "../../src/core/houseauto.ts";
import { FUNDS_CREDIT, FUNDS_FILTERS, FUNDS_MAX, districtOf, fundOf, rankFunds } from "../../src/core/housefunds.ts";
import { houseSourceData, sourceChecklist, sourcesFor } from "../../src/core/housesources.ts";
import type { Place, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

testHooks.sleep = async () => {};
after(() => {
  delete testHooks.sleep;
});

// one record of the catalogue's answer, as it comes: its type, its name "<archive>: <fond> <years>", its parts
const item = (n: number, name: string, parts: Record<string, string>) => ({
  id: ID(n),
  type: "FUND",
  name,
  parts: [{ type: "PT~FUND~INFO", items: Object.entries(parts).map(([type, value]) => ({ type, value, visible: true })) }],
});

type Answer = (res: http.ServerResponse) => void;
async function catalogue(): Promise<{ base: string; asked: unknown[]; other: { answer?: Answer; hits: string[] }; close: () => Promise<void> }> {
  const asked: unknown[] = [];
  // instead of the list: what the catalogue answers to its search
  const other: { answer?: Answer; hits: string[] } = { hits: [] };
  const s = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (u.pathname === "/robots.txt") return void res.writeHead(404).end();
    // a page of the site that answers whatever it is asked: a list, and nothing in it
    if (u.pathname === "/another-page") return void res.writeHead(200, { "content-type": "application/json" }).end('{"count":0,"items":[]}');
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      other.hits.push(`${req.method} ${u.pathname}`);
      if (other.answer && req.method === "POST") return void other.answer(res);
      if (req.method !== "POST" || u.pathname !== "/archiv.gov.cz/aron/api/aron/apu/listsimple" || u.searchParams.get("listType") !== "FUND") return void res.writeHead(404).end();
      const body = JSON.parse(data);
      asked.push(body);
      return void res.writeHead(200, { "content-type": "application/json" }).end(
        JSON.stringify({
          count: 41,
          items: [
            // the catalogue lists by id: a fond of another district before those of the municipality's own
            item(8, "Státní okresní archiv Zálesí: Archiv obce Lhota 1880-1945", { TITLE: "Archiv obce Lhota", "CISLO~NAD": "55" }),
            // an originator and a place its full text finds too (with or without their type): no fond, left out
            { id: ID(3), type: "ORIGINATOR", name: "Cech kovářů Lhota (1871-1938 : Lhota, Lhotice, Česko)", parts: [] },
            { id: ID(4), name: "Horní Lhota (Lhotice, Česko)" },
            item(1, "Státní okresní archiv Lhotice: Archiv obce Lhota 1850-1945", {
              TITLE: "Archiv obce Lhota",
              "CISLO~NAD": "1234",
              "UNIT~DATE": JSON.stringify({ from: "1850", to: "1945" }),
              ACCESSIBILITY: "Přístupný",
              "FUND~THEMATIC~GROUP~TEXT": "Archivy obcí",
            }),
            item(2, "Státní oblastní archiv v Lhoticích: Velkostatek Lhota 1650-1850", { TITLE: "Velkostatek Lhota", "CISLO~NAD": "77", ACCESSIBILITY: "Částečně přístupný" }),
            // format characters of its texts (a zero width space, a bidi override and isolate): gone; no number: marked
            item(9, "Státní okresní archiv Zálesí: Spolek\u200b \u202eLhotáků 1900-1938", { TITLE: "Spolek\u200b \u202eLhotáků\u2066" }),
            { id: "not-an-id", name: "broken" },
          ],
        }),
      );
    });
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, asked, other, close: () => new Promise<void>((r) => s.close(() => r())) };
}

test("a fond of the catalogue's answer: its archive from its name, its own name, number, years and accessibility, its page; one with no id nothing; no fond (an originator, a place) nothing; no format character; any script", () => {
  assert.deepEqual(fundOf(item(5, "Státní okresní archiv Lhotice: Farní úřad Lhota 1700-1900", { "CISLO~NAD": "9", "UNIT~DATE": JSON.stringify({ from: "1700", to: "1900" }) })), {
    archive: "Státní okresní archiv Lhotice",
    fond: "Farní úřad Lhota 1700-1900",
    nad: "9",
    years: "1700–1900",
    url: `https://archiv.gov.cz/aron/apu/${ID(5)}`,
  });
  assert.equal(fundOf({ id: "x", name: "y" }), undefined);
  assert.equal(fundOf(item(6, "", {})), undefined);
  assert.equal(fundOf(item(7, "Архив: Лхота", { TITLE: "Лхота" }))?.fond, "Лхота");
  // N1: the shape of the real answer — an originator's name has " : " inside its brackets, a place's no archive at all
  assert.equal(fundOf({ ...item(10, "Cech kovářů Lhota (1871-1938 : Lhota, Lhotice, Česko)", {}), type: "ORIGINATOR" }), undefined);
  assert.equal(fundOf({ ...item(11, "Cech kovářů Lhota (1871-1938 : Lhota, Lhotice, Česko)", {}), type: undefined }), undefined);
  assert.equal(fundOf({ ...item(12, "Horní Lhota (Lhotice, Česko)", {}), type: undefined }), undefined);
  assert.equal(fundOf(item(13, "Lhota (Lhotice): Archiv obce", {})), undefined, "no archive before a bracket");
  assert.equal(fundOf(item(14, ": Archiv obce Lhota", {})), undefined, "no archive at all");
  assert.equal(fundOf(item(15, "Státní okresní archiv Lhotice: Farní úřad Lhota (1700 : 1900)", {}))?.archive, "Státní okresní archiv Lhotice");
  // N3: no format character of its texts (written or as an entity); the joiners of a script kept; decomposed input in NFC
  const f = fundOf(item(16, "Архив\u200b Лхотице: Фонд\u202e Лхота\u2067&#8203;", { TITLE: "Фонд\u202e Лхота\u200dа", ACCESSIBILITY: "Přístupný".normalize("NFD") + "\u200e" }))!;
  assert.deepEqual([f.archive, f.fond, f.access], ["Архив Лхотице", "Фонд Лхота\u200dа", "Přístupný"]);
});

test("the fonds of the municipality's district first, then those that name it, then the rest, each group as the catalogue gave it (N2); its district from its name's qualifier", () => {
  assert.equal(districtOf("Lhota (okres Lhotice)"), "Lhotice");
  assert.equal(districtOf("Lhota, Lhotice".normalize("NFD")), "Lhotice");
  assert.equal(districtOf("Лхота (район Лхотице)"), "Лхотице");
  assert.equal(districtOf("Lhota"), undefined);
  assert.equal(districtOf("Lhota (u)"), undefined);
  const fund = (archive: string, fond: string, n: number) => ({ archive, fond, url: `https://archiv.gov.cz/aron/apu/${ID(n)}` });
  const funds = [
    fund("Státní okresní archiv Zálesí", "Lesní závod Zálesí", 1),
    fund("Státní okresní archiv Zálesí", "Archiv obce Horní Lhota", 2),
    fund("Státní okresní archiv Zálesí", "Lhotárna", 3),
    fund("Státní oblastní archiv v Lhoticích", "Velkostatek Lhota", 4),
    fund("Státní okresní archiv Lhotice", "Cech kovářů", 5),
  ];
  assert.deepEqual(rankFunds(funds, "Lhota", "Lhotice").map((f) => f.url.slice(-1)), ["4", "5", "2", "1", "3"]);
  assert.deepEqual(rankFunds(funds, "Lhota", undefined).map((f) => f.url.slice(-1)), ["2", "4", "1", "3", "5"]);
  assert.deepEqual(rankFunds(funds, "LHOTA".normalize("NFD"), "lhotice").map((f) => f.url.slice(-1)), ["4", "5", "2", "1", "3"]);
});

test("the sources of a municipality's skeleton (T20, T21, T26): books by title, the gazetteer, the directory, the fonds asked by strom; the 20th century's land books by hand; Europeana nowhere", () => {
  const cz = { id: "L0001", type: "place", names: [{ name: "Lhota" }], coords: { lat: 49.61, lon: 15.12 } } as unknown as Place;
  const town = sourcesFor(cz, "town")[0]!.items;
  for (const id of ["books", "sedlacek", "chytil"]) assert.equal(town.find((x) => x.id === id)?.by, "agent", id);
  assert.equal(town.find((x) => x.id === "funds")?.by, "strom");
  assert.match(town.find((x) => x.id === "books")!.where!, /dc\.title:.*title\.search:/u);
  assert.equal(sourcesFor(cz, "house")[0]!.items.find((x) => x.id === "land-books")?.by, "hand");
  const all = JSON.stringify(houseSourceData());
  assert.doesNotMatch(all, /europeana/iu, "Europeana among no sources");
});

test("strom house funds: the catalogue asked once for the municipality's name (NFC, no district), each fond listed with its archive, number and page, credited; kept a month; a region with none not asked; the skeleton's fonds in a house's brief", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await catalogue();
  try {
    Object.assign(w.env, { STROM_TEST_HOSTS: "1", STROM_TEST_FIND_BASE: srv.base });
    await w.withTree("Lhotákovi");
    await w.ok(["lang", "cs"]);
    await w.ok(["place", "add", "Lhota (okres Lhotice)".normalize("NFD"), "--kind", "village", "--lat", "49.81", "--lon", "15.43"]);
    const h = (await w.ok(["house", "add", "L0001", "9", "--json"])).json.house.id as string;
    // the skeleton's list names the step strom asks itself
    const town = sourceChecklist(Tree.open(w.cwd, w.env), "L0001", "town").join("\n");
    assert.match(town, /asked by strom: what of the municipality is kept in archives.*strom house funds --town L…/u);
    assert.match(town, /Sedláček/u);
    assert.doesNotMatch(town, /Europeana/u);

    const r = await w.ok(["house", "funds", "--town", "L0001"], AGENT);
    assert.match(r.out, /fonds of L0001 Lhota \(okres Lhotice\) \(asked: "Lhota"\)/u, r.out);
    assert.match(r.out, /- Státní okresní archiv Lhotice: Archiv obce Lhota \(1850–1945\), NAD 1234 — Přístupný \[Archivy obcí\] <https:\/\/archiv\.gov\.cz\/aron\/apu\/00000000-0000-4000-8000-000000000001>/u, r.out);
    assert.match(r.out, /Velkostatek Lhota, NAD 77 — Částečně přístupný/u);
    // N1: only fonds, each with its archive; N2: those of the district first
    const listed = r.out.split("\n").filter((l) => l.startsWith("- "));
    assert.deepEqual(listed.map((l) => l.slice(-3, -1)), ["01", "02", "08", "09"], r.out);
    assert.ok(listed.every((l) => /^- Státní (okresní|oblastní) archiv/u.test(l)), r.out);
    assert.doesNotMatch(r.out, /\?: |Cech kovářů Lhota|Horní Lhota|1871-1938/u);
    assert.match(r.out, /those of the district Lhotice first/u);
    assert.match(r.out, /- Státní okresní archiv Zálesí: Spolek Lhotáků, no NAD in the catalogue </u);
    assert.match(r.out, /3 record\(s\) of the answer left out: no fond with its archive \(an originator, a place\)/u);
    assert.match(r.out, /34 more: narrow the words \(--name "Lhota Lhotice"\)/u);
    // N3: no format character in the output or the kept answer
    const kept = fs.readFileSync(path.join(w.home, "shared", "net", "funds~archiv.gov.cz.json"), "utf8");
    for (const t of [r.out, kept]) assert.doesNotMatch(t, /(?![\u200c\u200d])\p{Cf}/u);
    assert.ok(r.out.includes(`credit: ${FUNDS_CREDIT}`));
    assert.match(r.out, /strom house add archive-only --town L0001 --archive "<archive>" --fond "<fond>, NAD <n>"/u);
    assert.deepEqual(srv.asked, [{ filters: [{ field: "type", operation: "EQ", value: "FUND" }, { operation: "FTX", value: "Lhota" }], sort: [], offset: 0, size: FUNDS_MAX, aggregations: [] }]);
    assert.deepEqual((srv.asked[0] as { filters: unknown }).filters, FUNDS_FILTERS("Lhota"));
    // asked again within the month: kept, not asked; other words: asked
    const j = (await w.ok(["house", "funds", "--town", "L0001", "--json"], AGENT)).json;
    assert.deepEqual([j.count, j.left, j.district, j.funds.length, j.funds[1].nad], [41, 3, "Lhotice", 4, "77"]);
    assert.equal(srv.asked.length, 1);
    await w.ok(["house", "funds", "--town", "L0001", "--name", "Lhota u Lhotic"], AGENT);
    assert.equal((srv.asked[1] as { filters: { value: string }[] }).filters[1]!.value, "Lhota u Lhotic");
    // an answer kept by an older strom (a format character, an originator listed as "?"): listed as now, not asked
    const file = path.join(w.home, "shared", "net", "funds~archiv.gov.cz.json");
    const old = JSON.parse(fs.readFileSync(file, "utf8"));
    old["lhota"].funds.push({ archive: "?", fond: "Horní Lhota (Lhotice, Česko)", url: `https://archiv.gov.cz/aron/apu/${ID(20)}` });
    old["lhota"].funds.push({ archive: "Cech kovářů Lhota (1871-1938 ", fond: "Lhota, Lhotice, Česko)", url: `https://archiv.gov.cz/aron/apu/${ID(21)}` });
    old["lhota"].funds[0].fond = "Archiv\u200b obce\u202e Lhota";
    fs.writeFileSync(file, JSON.stringify(old));
    const again = (await w.ok(["house", "funds", "--town", "L0001", "--json"], AGENT)).json;
    assert.equal(srv.asked.length, 2);
    assert.deepEqual([again.left, again.funds.length, again.funds[2].fond], [5, 4, "Archiv obce Lhota"]);
    assert.doesNotMatch(JSON.stringify(again), /(?![\u200c\u200d])\p{Cf}/u);
    // a municipality no region with a catalogue holds: not asked
    await w.ok(["place", "add", "Лхота", "--kind", "village", "--lat", "40.0", "--lon", "-3.7"]);
    const far = (await w.ok(["house", "funds", "--town", "L0002", "--json"], AGENT)).json;
    assert.match(far.skipped, /no catalogue of archival fonds/u);
    assert.equal(srv.asked.length, 2);
    assert.match((await w.run(["house", "funds", "--json"], AGENT)).out, /which municipality\?/u);

    // a fond written into the skeleton: a house's research reads it with what it holds
    await w.ok(["house", "add", "archive-only", "--town", "L0001", "--archive", "Státní okresní archiv Lhotice", "--fond", "Archiv obce Lhota, NAD 1234", "--what", "pozemkové knihy 1870–1950; přístupný", "--url", `https://archiv.gov.cz/aron/apu/${ID(1)}`], AGENT);
    const brief = houseBrief(Tree.open(w.cwd, w.env), { origin: houseOrigin(h) } as Task)!;
    assert.match(brief, /only in a reading room: Státní okresní archiv Lhotice, Archiv obce Lhota, NAD 1234 — pozemkové knihy 1870–1950; přístupný/u, brief);
    assert.match(houseBrief(Tree.open(w.cwd, w.env), { origin: townOrigin("L0001") } as Task)!, /strom house funds --town L…/u);
  } finally {
    await srv.close();
    w.cleanup();
  }
});

/** A made-up research with one municipality and a catalogue at a local server. */
async function townWorld(): Promise<{ w: World; srv: Awaited<ReturnType<typeof catalogue>>; net: string; done: () => Promise<void> }> {
  const w = new World();
  Object.assign(w.env, fixedClock().env);
  const srv = await catalogue();
  Object.assign(w.env, { STROM_TEST_HOSTS: "1", STROM_TEST_FIND_BASE: srv.base });
  await w.withTree("Lhotákovi");
  await w.ok(["place", "add", "Lhota (okres Lhotice)", "--kind", "village", "--lat", "49.81", "--lon", "15.43"]);
  const net = path.join(w.home, "shared", "net");
  fs.mkdirSync(net, { recursive: true });
  return { w, srv, net, done: async () => { await srv.close(); w.cleanup(); } };
}

test("the catalogue moved: an answer kept from its old address stays as it is and is not taken for a new one, asked again; a page of the old one written into the skeleton stays as it is", opts, async () => {
  const { w, srv, net, done } = await townWorld();
  try {
    const before = `https://portal.nacr.cz/aron/apu/${ID(1)}`;
    // as strom 1.46 kept it, an hour ago
    const at = new Date(Date.now() - 3_600_000).toISOString();
    const old = JSON.stringify({ lhota: { at, count: 1, funds: [{ archive: "Státní okresní archiv Lhotice", fond: "Archiv obce Lhota", nad: "1234", url: before }] } });
    fs.writeFileSync(path.join(net, "funds.json"), old);
    await w.ok(["house", "add", "archive-only", "--town", "L0001", "--archive", "Státní okresní archiv Lhotice", "--fond", "Archiv obce Lhota, NAD 1234", "--what", "pozemkové knihy", "--url", before], AGENT);
    const r = (await w.ok(["house", "funds", "--town", "L0001", "--json"], AGENT)).json;
    assert.equal(srv.asked.length, 1, "asked again");
    assert.equal(r.funds.length, 4);
    assert.ok(r.funds.every((f: { url: string }) => f.url.startsWith("https://archiv.gov.cz/aron/apu/")), JSON.stringify(r.funds));
    assert.deepEqual(fs.readdirSync(net).filter((f) => f.startsWith("funds")).sort(), ["funds.json", "funds~archiv.gov.cz.json"]);
    // the new one kept
    await w.ok(["house", "funds", "--town", "L0001"], AGENT);
    assert.equal(srv.asked.length, 1);
    assert.equal(fs.readFileSync(path.join(net, "funds.json"), "utf8"), old, "the old answers untouched");
    // what was written down is not touched
    assert.ok(JSON.stringify(Tree.open(w.cwd, w.env).list("house")).includes(before));
  } finally {
    await done();
  }
});

test("a redirect, a 404, an answer with no list: an error that says why, never \"no fond names it\"; nothing kept, asked again", opts, async () => {
  const { w, srv, net, done } = await townWorld();
  try {
    const cases: [string, Answer, RegExp][] = [
      ["moved to another host", (res) => void res.writeHead(302, { location: "https://archive.example.org/aron/api/aron/apu/listsimple?listType=FUND" }).end(), /sends to another address \(archive\.example\.org\)/u],
      ["another page of the site, the words lost", (res) => void res.writeHead(302, { location: "/archiv.gov.cz/aron/api/aron/apu/listsimple?listType=FUND&x=1" }).end(), /HTTP 404/u],
      ["another page of the site that answers", (res) => void res.writeHead(302, { location: "/another-page" }).end(), /sends its search to another page/u],
      ["404", (res) => void res.writeHead(404, { "content-type": "application/json" }).end('{"status":404}'), /HTTP 404/u],
      ["no list", (res) => void res.writeHead(200, { "content-type": "application/json" }).end('{"status":"moved"}'), /no list in its answer/u],
      ["a list of another shape", (res) => void res.writeHead(200, { "content-type": "application/json" }).end('{"count":2,"items":[{"title":"Archiv obce Lhota"},{"title":"Velkostatek Lhota"}]}'), /nothing it lists can be read as a fond/u],
      ["a web page", (res) => void res.writeHead(200, { "content-type": "text/html" }).end("<html>Lhota</html>"), /no JSON in its answer/u],
    ];
    for (const [what, answer, why] of cases) {
      srv.other.answer = answer;
      const r = await w.run(["house", "funds", "--town", "L0001"], AGENT);
      const said = r.out + r.err;
      assert.notEqual(r.code, 0, what);
      assert.match(said, why, what);
      assert.match(said, /this does not mean that no fond names the municipality/u, what);
      assert.doesNotMatch(said, /no fond names it|connector\.json/u, what);
      assert.ok(!fs.existsSync(path.join(net, "funds~archiv.gov.cz.json")), what);
    }
    delete srv.other.answer;
    assert.match((await w.ok(["house", "funds", "--town", "L0001"], AGENT)).out, /Velkostatek Lhota, NAD 77/u);
  } finally {
    await done();
  }
});

test("the old address forbidden by the person: the catalogue at its new one is not asked, until the person allows it there", opts, async () => {
  const { w, srv, done } = await townWorld();
  try {
    assert.ok(updateArchives(w.env, (s) => void (s.archives["portal.nacr.cz"] = { floor: "forbidden", floorBy: "person", floorAt: "2026-11-01T10:00:00.000Z" })));
    const r = await w.ok(["house", "funds", "--town", "L0001"], AGENT);
    assert.match(r.out, /not asked: archiv\.gov\.cz is kept from strom \(forbidden\); only the person makes it milder: strom allow archive archiv\.gov\.cz --level allowed/u);
    assert.deepEqual(srv.other.hits, []);
    // the command it says, by the person
    await w.ok(["allow", "archive", "archiv.gov.cz", "--level", "allowed"], { tty: true });
    assert.match((await w.ok(["house", "funds", "--town", "L0001"], AGENT)).out, /Archiv obce Lhota/u);
    assert.equal(srv.asked.length, 1);
  } finally {
    await done();
  }
});
