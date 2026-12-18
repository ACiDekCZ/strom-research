// What of a municipality is kept in archives (spec 145 T21): strom house funds asks the catalogue of archival fonds of
// the municipality's region itself (a POST of JSON, one request, its answer kept a month for the same words), lists
// each fond with its archive, number, years, accessibility and page, credited with the catalogue's licence; a region
// with no such catalogue (or no point) is not asked. The skeleton's fonds only in a reading room reach the brief of a
// house's research with what they hold. The sources of a municipality's skeleton (T20): the books of the municipality
// by title, the gazetteer, the directory, the fonds asked by strom; Europeana nowhere among them (T26). Synthetic data
// only (made-up names), with diacritics, decomposed input and Cyrillic; a local server in the catalogue's place.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { testHooks } from "../../src/core/net.ts";
import { houseOrigin, townOrigin } from "../../src/core/houses.ts";
import { houseBrief } from "../../src/core/houseauto.ts";
import { FUNDS_CREDIT, FUNDS_MAX, fundOf } from "../../src/core/housefunds.ts";
import { houseSourceData, sourceChecklist, sourcesFor } from "../../src/core/housesources.ts";
import type { Place, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

testHooks.sleep = async () => {};
after(() => {
  delete testHooks.sleep;
});

const item = (n: number, name: string, parts: Record<string, string>) => ({
  id: ID(n),
  name,
  parts: [{ type: "PT~FUND~INFO", items: Object.entries(parts).map(([type, value]) => ({ type, value, visible: true })) }],
});

async function catalogue(): Promise<{ base: string; asked: unknown[]; close: () => Promise<void> }> {
  const asked: unknown[] = [];
  const s = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (u.pathname === "/robots.txt") return void res.writeHead(404).end();
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      if (req.method !== "POST" || u.pathname !== "/portal.nacr.cz/aron/api/aron/apu/listsimple" || u.searchParams.get("listType") !== "FUND") return void res.writeHead(404).end();
      const body = JSON.parse(data);
      asked.push(body);
      return void res.writeHead(200, { "content-type": "application/json" }).end(
        JSON.stringify({
          count: 41,
          items: [
            item(1, "Státní okresní archiv Lhotice: Archiv obce Lhota 1850-1945", {
              TITLE: "Archiv obce Lhota",
              "CISLO~NAD": "1234",
              "UNIT~DATE": JSON.stringify({ from: "1850", to: "1945" }),
              ACCESSIBILITY: "Přístupný",
              "FUND~THEMATIC~GROUP~TEXT": "Archivy obcí",
            }),
            item(2, "Státní oblastní archiv v Lhoticích: Velkostatek Lhota 1650-1850", { TITLE: "Velkostatek Lhota", "CISLO~NAD": "77", ACCESSIBILITY: "Částečně přístupný" }),
            { id: "not-an-id", name: "broken" },
          ],
        }),
      );
    });
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, asked, close: () => new Promise<void>((r) => s.close(() => r())) };
}

test("a fond of the catalogue's answer: its archive from its name, its own name, number, years and accessibility, its page; one with no id nothing; any script", () => {
  assert.deepEqual(fundOf(item(5, "Státní okresní archiv Lhotice: Farní úřad Lhota 1700-1900", { "CISLO~NAD": "9", "UNIT~DATE": JSON.stringify({ from: "1700", to: "1900" }) })), {
    archive: "Státní okresní archiv Lhotice",
    fond: "Farní úřad Lhota 1700-1900",
    nad: "9",
    years: "1700–1900",
    url: `https://portal.nacr.cz/aron/apu/${ID(5)}`,
  });
  assert.equal(fundOf({ id: "x", name: "y" }), undefined);
  assert.equal(fundOf(item(6, "", {})), undefined);
  assert.equal(fundOf(item(7, "Архив: Лхота", { TITLE: "Лхота" }))?.fond, "Лхота");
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
    assert.match(r.out, /- Státní okresní archiv Lhotice: Archiv obce Lhota \(1850–1945\), NAD 1234 — Přístupný \[Archivy obcí\] <https:\/\/portal\.nacr\.cz\/aron\/apu\/00000000-0000-4000-8000-000000000001>/u, r.out);
    assert.match(r.out, /Velkostatek Lhota, NAD 77 — Částečně přístupný/u);
    assert.match(r.out, /39 more: narrow the words/u);
    assert.ok(r.out.includes(`credit: ${FUNDS_CREDIT}`));
    assert.match(r.out, /strom house add archive-only --town L0001 --archive "<archive>" --fond "<fond>, NAD <n>"/u);
    assert.deepEqual(srv.asked, [{ filters: [{ operation: "FTX", value: "Lhota" }], sort: [], offset: 0, size: FUNDS_MAX, aggregations: [] }]);
    // asked again within the month: kept, not asked; other words: asked
    const j = (await w.ok(["house", "funds", "--town", "L0001", "--json"], AGENT)).json;
    assert.deepEqual([j.count, j.funds.length, j.funds[1].nad], [41, 2, "77"]);
    assert.equal(srv.asked.length, 1);
    await w.ok(["house", "funds", "--town", "L0001", "--name", "Lhota u Lhotic"], AGENT);
    assert.equal((srv.asked[1] as { filters: { value: string }[] }).filters[0]!.value, "Lhota u Lhotic");
    // a municipality no region with a catalogue holds: not asked
    await w.ok(["place", "add", "Лхота", "--kind", "village", "--lat", "40.0", "--lon", "-3.7"]);
    const far = (await w.ok(["house", "funds", "--town", "L0002", "--json"], AGENT)).json;
    assert.match(far.skipped, /no catalogue of archival fonds/u);
    assert.equal(srv.asked.length, 2);
    assert.match((await w.run(["house", "funds", "--json"], AGENT)).out, /which municipality\?/u);

    // a fond written into the skeleton: a house's research reads it with what it holds
    await w.ok(["house", "add", "archive-only", "--town", "L0001", "--archive", "Státní okresní archiv Lhotice", "--fond", "Archiv obce Lhota, NAD 1234", "--what", "pozemkové knihy 1870–1950; přístupný", "--url", `https://portal.nacr.cz/aron/apu/${ID(1)}`], AGENT);
    const brief = houseBrief(Tree.open(w.cwd, w.env), { origin: houseOrigin(h) } as Task)!;
    assert.match(brief, /only in a reading room: Státní okresní archiv Lhotice, Archiv obce Lhota, NAD 1234 — pozemkové knihy 1870–1950; přístupný/u, brief);
    assert.match(houseBrief(Tree.open(w.cwd, w.env), { origin: townOrigin("L0001") } as Task)!, /strom house funds --town L…/u);
  } finally {
    await srv.close();
    w.cleanup();
  }
});
