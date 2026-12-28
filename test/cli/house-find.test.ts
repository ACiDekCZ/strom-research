// Looking for a picture of a house (spec 145 T15): strom asks the open services itself — Wikimedia Commons near the
// house's point and its municipality's category, the items of Wikidata near it with an image, Kramerius for old free
// pictures — one polite request after another (a busy answer waited for, then the step said busy), the candidates
// ordered (the house's number first, then the nearest), the scaled file at Commons' standard width; a view from the
// map cut by strom at the house's point (its WMS box, its credit and licence); pictures for private use only where the
// person turned them on; the person's strom house picture --find and the bridge's POST /houses/picture {find}; the
// panorama by hand (POST /houses/manual, wait.human, never an agent's); /status, GET /houses for an old and a new app;
// the device's decisions. Synthetic data only (made-up names), with diacritics, decomposed input and Cyrillic; a local
// server in the services' place, no network.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { testHooks } from "../../src/core/net.ts";
import { houseWork, housesOfTask } from "../../src/core/houses.ts";
import { PICTURE_MINUTES, houseBrief, houseEstimate } from "../../src/core/houseauto.ts";
import { deviceAllows } from "../../src/core/device-allow.ts";
import { BRIDGE_FEATURES } from "../../src/core/live.ts";
import { CUT, THUMB_WIDTH, WIDE_CUT, cutLayer, cutUrl, guideLayers, mapChance, mercator, namesNumber, townCategory } from "../../src/core/housefind.ts";
import { mapLayer, mapLayers } from "../../src/core/maplayers.ts";
import { krovak, sjtsk } from "../../src/core/sjtsk.ts";
import { APP_SHOWS_PICTURE_KIND, APP_SHOWS_PICTURE_KIND_BETA, appShowsPictureKind } from "../../src/core/stromapp.ts";
import { Settings } from "../../src/core/config.ts";
import { validateRecord } from "../../src/core/validate.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import { blank } from "../../src/image/image.ts";
import type { House, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit || process.platform === "win32", timeout: 240_000 };
const AGENT = { env: { CLAUDECODE: "1" } };
const UNATTENDED = { env: { AI_AGENT: "1", STROM_NONINTERACTIVE: "1" } };
const APP = "https://beta.stromapp.info";
// Lhota's green and the house no. 9 on it (inside the Czech orthophoto's box)
const TOWN = { lat: 49.8123, lon: 15.4321 };
const H9 = { lat: 49.81251, lon: 15.43198 };

testHooks.sleep = async () => {};
after(() => {
  delete testHooks.sleep;
});

const JPEG = Buffer.from(encodeJpeg(blank(60, 40, 1, 120), 85));
const OLD = Buffer.from(encodeJpeg(blank(60, 40, 1, 90), 85));
const RELIEF = Buffer.from(encodeJpeg(blank(60, 40, 1, 160), 85));
const PHOTO = Buffer.from(encodeJpeg(blank(40, 60, 1, 200), 85));

test("the numbers: Commons' standard width, the cut's box in Web Mercator, its layer and when it can be cut; the municipality's category, the house's number in any script", () => {
  assert.equal(THUMB_WIDTH, 1920);
  assert.ok([1280, 1920, 3840].includes(THUMB_WIDTH), "only a standard width of Commons");
  const layer = cutLayer(H9)!;
  assert.equal(layer.id, "cz-ortho");
  assert.equal(layer.attribution, "ČÚZK – on-line");
  assert.equal(layer.license, "CC BY 4.0");
  assert.equal(cutLayer({ lat: 47.05, lon: 10.2 }), undefined, "outside the box: none");
  assert.equal(cutLayer(H9, mapLayers().filter((l) => l.id !== "cz-ortho")), undefined, "a layer of another system (the 1950s): never cut");
  const u = new URL(cutUrl(layer, H9));
  assert.equal(u.hostname, "ags.cuzk.gov.cz");
  assert.deepEqual(
    ["SERVICE", "VERSION", "REQUEST", "CRS", "WIDTH", "HEIGHT", "FORMAT"].map((k) => u.searchParams.get(k)),
    ["WMS", "1.3.0", "GetMap", "EPSG:3857", String(CUT.width), String(CUT.height), "image/jpeg"],
  );
  const [x0, y0, x1, y1] = u.searchParams.get("BBOX")!.split(",").map(Number) as [number, number, number, number];
  const m = mercator(H9);
  const k = 1 / Math.cos((H9.lat * Math.PI) / 180);
  assert.ok(Math.abs((x0 + x1) / 2 - m.x) < 0.01 && Math.abs((y0 + y1) / 2 - m.y) < 0.01, "centred on the house");
  assert.ok(Math.abs(x1 - x0 - CUT.metresWide * k) < 0.02 && Math.abs(y1 - y0 - CUT.metresHigh * k) < 0.02, "120 × 90 m on the ground");
  assert.ok(Math.abs((x1 - x0) / (y1 - y0) - CUT.width / CUT.height) < 1e-3, "its pixels not stretched");
  // when it can be cut: the person's point or a sure one of the research; a guess or the municipality's: never
  assert.deepEqual(mapChance({ ...H9, from: "house", certainty: "medium" }), { can: true, layer: "cz-ortho" });
  assert.equal(mapChance({ ...H9, from: "asked", person: true }).can, true);
  assert.equal(mapChance({ ...H9, from: "house", certainty: "guess" }).can, false);
  assert.equal(mapChance({ ...TOWN, from: "town" }).can, false);
  assert.equal(mapChance(undefined).can, false);
  // the municipality's category: its name alone or told apart in brackets, any form of its letters
  assert.equal(townCategory(["Category:Lhotka", "Category:Lhota (Kolín District)"], "Lhota"), "Category:Lhota (Kolín District)");
  assert.equal(townCategory(["Category:Lhotáková", "Category:Lhotákov"], "Lhotákov".normalize("NFD")), "Category:Lhotákov");
  assert.equal(townCategory(["Category:Лхота"], "Лхота"), "Category:Лхота");
  // the house's number: whole, never a part of another
  assert.equal(namesNumber("Lhota č. p. 9 (náves)", ["9"]), true);
  assert.equal(namesNumber("Lhota čp. 19", ["9"]), false);
  assert.equal(namesNumber("Лхота, дом 9", ["9"]), true);
});

test("S-JTSK (1228): Krovak by the example of the EPSG Guidance Note 7-2, WGS 84 points within 2 m of PROJ's; the box of a view of the 1950s and of the relief, wider than the house's cut", () => {
  const rad = Math.PI / 180;
  const k = krovak((50 + 12 / 60 + 32.442 / 3600) * rad, (16 + 50 / 60 + 59.179 / 3600) * rad);
  assert.ok(Math.abs(k.southing - 1050538.643) < 0.05 && Math.abs(k.westing - 568990.997) < 0.05, JSON.stringify(k));
  for (const [lat, lon, x, y] of [
    [50.0876, 14.4213, -742804.366, -1042998.464],
    [49.8347, 18.2625, -472050.383, -1101533.557],
    [50.2, 12.8, -855585.899, -1013591.397],
    [49.1951, 16.6068, -598248.812, -1160744.686],
  ] as const) {
    const p = sjtsk({ lat, lon });
    assert.ok(Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2, `${lat} ${lon}`);
  }
  assert.deepEqual(guideLayers(H9).map((l) => l.id), ["cz-ortho-1950", "cz-relief"], "never today's orthophoto");
  assert.deepEqual(guideLayers({ lat: 47.05, lon: 10.2 }), []);
  assert.deepEqual(guideLayers(H9, mapLayers().map((l) => (l.crs ? { ...l, crs: "EPSG:2065" } : l))).map((l) => l.id), ["cz-relief"], "a system strom cannot convert into: none");
  for (const [id, crs, centre, scale] of [
    ["cz-ortho-1950", "EPSG:5514", sjtsk(H9), 1],
    ["cz-relief", "EPSG:3857", mercator(H9), 1 / Math.cos(H9.lat * rad)],
  ] as const) {
    const q = new URL(cutUrl(mapLayer(id)!, H9)).searchParams;
    assert.equal(q.get("CRS"), crs);
    const [x0, y0, x1, y1] = q.get("BBOX")!.split(",").map(Number) as [number, number, number, number];
    assert.ok(Math.abs((x0 + x1) / 2 - centre.x) < 0.01 && Math.abs((y0 + y1) / 2 - centre.y) < 0.01, id);
    assert.ok(Math.abs(x1 - x0 - WIDE_CUT.metresWide * scale) < 0.02 && Math.abs(y1 - y0 - WIDE_CUT.metresHigh * scale) < 0.02, id);
  }
});

/** The services in a local server's place: Commons, Wikidata, Kramerius and the orthophoto's WMS, each by its host. */
async function services(): Promise<{ base: string; hits: Record<string, number>; asked: string[]; state: { busy: number; wdBusy: boolean }; close: () => void }> {
  const hits: Record<string, number> = {};
  const asked: string[] = [];
  const state = { busy: 1, wdBusy: false };
  const file = (title: string, o: { lat?: number; lon?: number; width?: number; license?: string; artist?: string; about?: string; cats?: string[] }) => ({
    title: `File:${title}`,
    ...(o.lat !== undefined ? { coordinates: [{ lat: o.lat, lon: o.lon }] } : {}),
    categories: (o.cats ?? []).map((c) => ({ title: c })),
    imageinfo: [
      {
        url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/${encodeURIComponent(title)}`,
        thumburl: `https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/${encodeURIComponent(title)}/${THUMB_WIDTH}px-${encodeURIComponent(title)}`,
        descriptionurl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(title)}`,
        width: o.width ?? 4000,
        height: 3000,
        mime: "image/jpeg",
        extmetadata: {
          LicenseShortName: { value: o.license ?? "CC BY-SA 4.0" },
          Artist: { value: o.artist ?? '<a href="//commons.wikimedia.org/wiki/User:Lhoták">Ратибор Лхотак</a>' },
          ...(o.about ? { ImageDescription: { value: o.about } } : {}),
        },
      },
    ],
  });
  const s = http.createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://x");
    const p = decodeURIComponent(u.pathname);
    const q = u.searchParams;
    const key = `${p}${q.get("generator") ? `#${q.get("generator")}` : q.get("list") ? `#${q.get("list")}` : q.get("action") === "wbgetentities" ? "#entities" : q.get("titles") ? "#titles" : ""}`;
    hits[key] = (hits[key] ?? 0) + 1;
    asked.push(`${p}?${u.search.slice(1)}`);
    const json = (o: unknown, h: Record<string, string> = {}) => res.writeHead(200, { "content-type": "application/json", ...h }).end(JSON.stringify(o));
    if (p === "/robots.txt") return res.writeHead(200, { "content-type": "text/plain" }).end("User-agent: *\nDisallow: /private\n");
    if (p === "/commons.wikimedia.org/w/api.php") {
      // the first ask near the house: Wikimedia busy (maxlag, HTTP 200 with an error) — waited for, then answered
      if (q.get("generator") === "geosearch") {
        if (state.busy > 0) {
          state.busy--;
          return json({ error: { code: "maxlag", info: "Waiting for a database server" } }, { "retry-after": "1" });
        }
        assert.equal(q.get("ggscoord"), `${H9.lat}|${H9.lon}`);
        assert.equal(q.get("ggsradius"), "150");
        assert.equal(q.get("iiurlwidth"), String(THUMB_WIDTH));
        return json({
          query: {
            pages: [
              file("Lhota, náves.jpg", { lat: 49.8128, lon: 15.4325, cats: ["Category:Lhota (Kolín District)", "Category:Village greens"] }),
              file("Lhota čp. 9.jpg", { lat: 49.8126, lon: 15.4321, about: "<p>Chalupa <b>čp.&nbsp;9</b> na návsi</p>", cats: ["Category:Lhota (Kolín District)"] }),
              file("Lhota, mapa.pdf", { lat: 49.8125, lon: 15.432, cats: [] }),
            ].map((x, i) => (i === 2 ? { ...x, imageinfo: [{ ...x.imageinfo[0], mime: "application/pdf" }] } : x)),
          },
        });
      }
      if (q.get("list") === "categorymembers") {
        assert.equal(q.get("cmtitle"), "Category:Lhota (Kolín District)");
        return json({ query: { categorymembers: [{ title: "Category:Lhota 9" }, { title: "Category:Lhota 19" }, { title: "File:Lhota 9, zahrada.jpg" }, { title: "File:Lhota 14.jpg" }] } });
      }
      if (q.get("generator") === "categorymembers") {
        assert.equal(q.get("gcmtitle"), "Category:Lhota 9");
        return json({ query: { pages: [file("Lhota 9 v zimě.jpg", { width: 1200, license: "CC0" })] } });
      }
      if (q.get("titles")) {
        const t = q.get("titles")!;
        if (t.includes("Kaple")) return json({ query: { pages: [file("Kaple v Lhotě.jpg", { license: "Public domain" })] } });
        return json({ query: { pages: [file("Lhota 9, zahrada.jpg", { license: "CC BY-NC 4.0" })] } });
      }
    }
    if (p === "/www.wikidata.org/w/api.php") {
      if (state.wdBusy) return res.writeHead(503, { "retry-after": "1" }).end("busy");
      if (q.get("list") === "geosearch") return json({ query: { geosearch: [{ title: "Q900001" }, { title: "Q900002" }, { title: "P31" }] } });
      if (q.get("action") === "wbgetentities") {
        assert.equal(q.get("ids"), "Q900001|Q900002");
        return json({
          entities: {
            Q900001: { id: "Q900001", labels: { cs: { value: "Kaple na návsi v Lhotě" } }, claims: { P18: [{ mainsnak: { datavalue: { value: "Kaple v Lhotě.jpg" } } }], P625: [{ mainsnak: { datavalue: { value: { latitude: 49.8122, longitude: 15.4318 } } } }], P4075: [{ mainsnak: { datavalue: { value: "1000123456" } } }] } },
            Q900002: { id: "Q900002", labels: { cs: { value: "Lhota" } }, claims: {} },
          },
        });
      }
    }
    if (p === "/api.kramerius.mzk.cz/search/api/client/v7.0/search") {
      assert.match(q.get("q")!, /geographic_names\.search:"Lhota"/u);
      return json({
        response: {
          docs: [
            { pid: "uuid:0a1b2c3d-1111-4222-8333-944455556666", "title.search": ["Pozdrav z Lhoty, čp. 9"], "date.str": "1905", licenses: ["public"] },
            { pid: "uuid:0a1b2c3d-1111-4222-8333-944455557777", "title.search": ["Lhota, náves"], licenses: ["dnnto"] },
            { pid: "not-an-uuid", "title.search": ["Lhota"], licenses: ["public"] },
          ],
        },
      });
    }
    if (p === "/ags.cuzk.gov.cz/arcgis1/services/ORTOFOTO/MapServer/WMSServer") return res.writeHead(200, { "content-type": "image/jpeg" }).end(JPEG);
    if (p === "/gis.cenia.cz/mapcache/ortofotomapa_historicka/wms" || p === "/ags.cuzk.gov.cz/arcgis2/services/dmr5g/ImageServer/WMSServer") return res.writeHead(200, { "content-type": "image/jpeg" }).end(q.get("LAYERS") === "orto" ? OLD : RELIEF);
    if (p === "/foto/9.jpg") return res.writeHead(200, { "content-type": "image/jpeg" }).end(PHOTO);
    return res.writeHead(404).end();
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, hits, asked, state, close: () => s.close() };
}

type Answer = { status: number; body: any };
function request(url: string, method = "GET", body?: unknown): Promise<Answer> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body), "utf8");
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
const house = (w: World, id: string) => open(w).get<House>(id)!;
const findTasks = (w: World, id: string) => open(w).list<Task>("task").filter((t) => !t.retracted && t.lookFind && houseWork(t) === "look" && housesOfTask(t).includes(id));

/** Lhota (L0001, on the map) with the Lhotáks' no. 9 (A0001, its point sure) and no. 14 (A0002, no point); Czech. */
async function village(w: World, base: string): Promise<{ h9: string; h14: string }> {
  Object.assign(w.env, { STROM_TEST_HOSTS: "1", STROM_TEST_FIND_BASE: base });
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  await w.ok(["place", "add", "Lhota", "--kind", "village", "--lat", String(TOWN.lat), "--lon", String(TOWN.lon)]);
  const h9 = (await w.ok(["house", "add", "L0001", "9", "--name", "U Lhotáků".normalize("NFD"), "--json"])).json.house.id as string;
  const h14 = (await w.ok(["house", "add", "L0001", "14", "--json"])).json.house.id as string;
  await w.ok(["house", "add", "location", h9, "--lat", String(H9.lat), "--lon", String(H9.lon), "--how", "today-number", "--certainty", "high"], AGENT);
  return { h9, h14 };
}

test("the candidates: Commons near the house (busy once, waited for) and its municipality's category, Wikidata's item with an image, Kramerius' free old pictures kept a month; ordered, scaled, licences as given", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await services();
  try {
    const { h9, h14 } = await village(w, srv.base);
    const r = (await w.ok(["house", "candidates", h9, "--json"], AGENT)).json;
    assert.deepEqual(r.point, { lat: H9.lat, lon: H9.lon, from: "house", certainty: "high" });
    assert.deepEqual(
      r.steps.map((s: any) => [s.step, s.state]),
      [["commons-near", "done"], ["commons-category", "done"], ["wikidata", "done"], ["old-pictures", "done"], ["map", "done"]],
    );
    assert.equal(srv.hits["/commons.wikimedia.org/w/api.php#geosearch"], 2, "busy once (maxlag), asked again");
    const titles = r.candidates.map((c: any) => c.title);
    // the house's number first (in its name, its description, its category), then by step and distance
    assert.deepEqual(titles, ["Lhota čp. 9.jpg", "Lhota 9 v zimě.jpg", "Lhota 9, zahrada.jpg", "Pozdrav z Lhoty, čp. 9", "Lhota, náves.jpg", "Kaple na návsi v Lhotě — Kaple v Lhotě.jpg"]);
    const [own, winter, garden, old, green, chapel] = r.candidates;
    // a file wider than 1920 px: its scaled file at the standard width; a smaller one: the file itself
    assert.match(own.file, new RegExp(`/${THUMB_WIDTH}px-`, "u"));
    assert.doesNotMatch(winter.file, /px-/u);
    assert.deepEqual([own.number, own.license, own.free, own.credit, own.about, own.dist], [true, "CC BY-SA 4.0", true, "Ратибор Лхотак", "Chalupa čp. 9 na návsi", 13]);
    assert.equal(own.page, "https://commons.wikimedia.org/wiki/File:Lhota%20%C4%8Dp.%209.jpg");
    assert.deepEqual([garden.license, garden.free], ["CC BY-NC 4.0", false], "a licence as given, never deciding");
    assert.deepEqual([old.step, old.from, old.license, old.free, old.date, old.page], [3, "old-pictures", "public domain", true, "1905", "https://www.digitalniknihovna.cz/mzk/uuid/uuid:0a1b2c3d-1111-4222-8333-944455556666"]);
    assert.equal(green.number, undefined);
    assert.deepEqual([chapel.step, chapel.item, chapel.catalogue, chapel.license], [2, "Q900001", "https://pamatkovykatalog.cz/uskp/podle-relevance/1/seznam/?h=1000123456", "Public domain"]);
    assert.ok(!titles.some((t: string) => /pdf|náves"$/u.test(t)), "no PDF, no licence not public");
    assert.deepEqual(r.map, { can: true, layer: "cz-ortho" });
    assert.equal(r.privatePictures, false);
    // again: Kramerius not asked (a month kept, the municipality's), Wikidata busy now — said so, the others go on
    srv.state.wdBusy = true;
    const again = (await w.ok(["house", "candidates", h9, "--json"], AGENT)).json;
    assert.equal(srv.hits["/api.kramerius.mzk.cz/search/api/client/v7.0/search"], 1);
    assert.deepEqual(again.steps.map((s: any) => s.state), ["done", "done", "busy", "done", "done"]);
    assert.ok(again.candidates.some((c: any) => c.from === "old-pictures" && c.number));
    srv.state.wdBusy = false;
    // the text the agent reads
    const text = (await w.ok(["house", "candidates", h9], AGENT)).out;
    assert.match(text, /\[1\] commons-near: Lhota čp\. 9\.jpg — 13 m, its number, CC BY-SA 4\.0/u);
    assert.match(text, /CC BY-NC 4\.0 \(not free\)/u);
    assert.match(text, new RegExp(`strom house add look-map ${h9}`, "u"));
    // a house with no point of its own (spec 145 T17): only its street and number in its municipality's categories —
    // nothing near its municipality's point (Wikidata, Commons), no old pictures of the municipality, no map
    const far = (await w.ok(["house", "candidates", h14, "--json"], AGENT)).json;
    assert.deepEqual(far.steps.map((s: any) => s.step), ["commons-near", "commons-address", "wikidata", "old-pictures", "map"]);
    assert.deepEqual(far.steps.map((s: any) => s.state), ["skipped", "none", "skipped", "skipped", "skipped"]);
    assert.equal(far.map.can, false);
    assert.ok(!srv.asked.some((a) => a.includes("gsradius=1500")), "nothing around the municipality's point");
    // every request polite: robots.txt asked first, nothing of upload.wikimedia.org fetched by candidates
    assert.ok((srv.hits["/robots.txt"] ?? 0) >= 1);
    assert.ok(!srv.asked.some((a) => a.includes("upload.wikimedia.org")));
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("a view from the map: cut by strom at the house's sure point (its box, its credit and licence), the look first, replaced never two; none for a house without its point; for private use only where the person turned it on", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await services();
  try {
    const { h9, h14 } = await village(w, srv.base);
    const first = await w.run(["house", "add", "look-map", h9, "--json"], AGENT);
    assert.notEqual(first.code, 0);
    assert.match(`${first.err}${first.out}`, /house add look/u);
    await w.ok(["house", "add", "look", h9, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
    const cut = (await w.ok(["house", "add", "look-map", h9, "--json"], AGENT)).json;
    const asked = srv.asked.filter((a) => a.startsWith("/ags.cuzk.gov.cz/"));
    assert.equal(asked.length, 1);
    const q = new URL(`http://x${asked[0]}`).searchParams;
    assert.deepEqual([q.get("CRS"), q.get("WIDTH"), q.get("HEIGHT"), q.get("LAYERS")], ["EPSG:3857", "1024", "768", "0"]);
    const img = house(w, h9).look!.images!;
    assert.equal(img.length, 1);
    assert.deepEqual(
      [img[0]!.kind, img[0]!.house, img[0]!.taken, img[0]!.credit, img[0]!.license, img[0]!.file, new URL(img[0]!.url!).hostname],
      ["map", true, true, "ČÚZK – on-line", "CC BY 4.0", cut.input, "ags.cuzk.gov.cz"],
    );
    assert.equal(open(w).get<any>(cut.input)!.title, "Pohled na dům z mapy (ČÚZK – on-line)");
    assert.deepEqual(validateRecord(house(w, h9) as never), []);
    // again at another point: replaced, never two
    await w.ok(["house", "add", "location", h9, "--lat", "49.81252", "--lon", "15.43199", "--how", "today-number", "--certainty", "high"], AGENT);
    await w.ok(["house", "add", "look-map", h9], AGENT);
    assert.equal(house(w, h9).look!.images!.filter((i) => i.kind === "map").length, 1);
    // a house without its own point: none (and a guess would show a neighbour)
    await w.ok(["house", "add", "look", h14, "--text", "mlýn", "--certainty", "guess"], AGENT);
    const none = await w.run(["house", "add", "look-map", h14, "--json"], AGENT);
    assert.notEqual(none.code, 0);
    assert.match(`${none.err}${none.out}`, /house\.map\.none/u);
    await w.ok(["house", "add", "location", h14, "--lat", "49.8119", "--lon", "15.4330", "--certainty", "guess"], AGENT);
    assert.match((await w.run(["house", "add", "look-map", h14, "--json"], AGENT)).out, /house\.map\.none/u);
    // a picture for private use: off — refused, nothing fetched; an agent never turns it on; the person does
    const file = `${srv.base}/foto/9.jpg`;
    const off = await w.run(["house", "add", "look-picture", h9, "--url", "https://example.org/realitky/9", "--file", file, "--private", "--json"], AGENT);
    assert.notEqual(off.code, 0);
    assert.match(off.out, /house\.picture\.private/u);
    assert.notEqual((await w.run(["house", "add", "look-picture", h9, "--url", "https://example.org/9", "--file", file, "--private", "--license", "CC0"], AGENT)).code, 0);
    const agentOn = await w.run(["config", "set", "houses.privatePictures", "on", "--for-tree"], UNATTENDED);
    assert.equal(agentOn.code, 4, agentOn.out + agentOn.err);
    await w.ok(["config", "set", "houses.privatePictures", "on", "--for-tree"], { tty: true });
    const priv = (await w.ok(["house", "add", "look-picture", h9, "--url", "https://example.org/realitky/9", "--file", file, "--private", "--json"], AGENT)).json;
    const p = house(w, h9).look!.images!.find((i) => i.file === priv.input)!;
    assert.deepEqual([p.private, p.license, p.kind], [true, undefined, undefined]);
    // the list for this strom's own (every kind): the free photo none, so the private photo before the map
    const row = (await w.ok(["house", "list", "--json"])).json.houses.find((x: any) => x.id === h9);
    assert.deepEqual([row.summary.picture.file, row.summary.picture.kind, row.summary.picture.private], [priv.input, "photo", true], "strom's own list: every kind, a photo before the map");
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("a view of an old aerial photo and of the relief (1228): a material of the house with its layer's credit, its file named to be looked at, never a picture of its look; cut at a point once; none at a guess or of another layer", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await services();
  try {
    const { h9, h14 } = await village(w, srv.base);
    const cenia = () => srv.asked.filter((a) => a.startsWith("/gis.cenia.cz/")).length;
    // no look of the house needed: nothing of it goes there
    const old = (await w.ok(["house", "add", "look-map", h9, "--layer", "cz-ortho-1950", "--json"], AGENT)).json;
    assert.deepEqual([old.layer, old.had, old.metres], ["cz-ortho-1950", undefined, [360, 270]]);
    assert.ok(fs.readFileSync(old.file).equals(OLD), "the file to look at");
    const input = open(w).get<any>(old.input)!;
    assert.deepEqual([input.houses, input.kind, input.state], [[h9], "photo", "processed"]);
    assert.match(input.title, /^Pohled na dům z mapy \(Letecké snímky ČR \(50\. léta\); Historická ortofotomapa ©CENIA 2010/u);
    assert.deepEqual(validateRecord(input), []);
    assert.equal(house(w, h9).look, undefined);
    // again at the same point: the same file, no request
    const again = await w.ok(["house", "add", "look-map", h9, "--layer", "cz-ortho-1950"], AGENT);
    assert.match(again.out, new RegExp(`${old.input}: the view cut before`, "u"));
    assert.match(again.out, /never a year of building/u);
    assert.equal(cenia(), 1);
    // the relief beside today's view: the look keeps its one picture from the map
    await w.ok(["house", "add", "look", h9, "--text", "přízemní chalupa", "--certainty", "guess"], AGENT);
    const today = (await w.ok(["house", "add", "look-map", h9, "--json"], AGENT)).json;
    const relief = await w.ok(["house", "add", "look-map", h9, "--layer", "cz-relief"], AGENT);
    assert.match(relief.out, /never by itself a proof of its place/u);
    assert.deepEqual(house(w, h9).look!.images!.map((i) => i.file), [today.input]);
    assert.deepEqual(validateRecord(house(w, h9) as never), []);
    // another point: asked there anew
    await w.ok(["house", "add", "location", h9, "--lat", "49.81262", "--lon", "15.43199", "--how", "today-number", "--certainty", "high"], AGENT);
    await w.ok(["house", "add", "look-map", h9, "--layer", "cz-ortho-1950"], AGENT);
    assert.equal(cenia(), 2);
    // none: a guess, no point, today's orthophoto and an unknown layer — nothing asked
    const asked = srv.asked.length;
    for (const [id, layer] of [[h14, "cz-relief"], [h9, "cz-ortho"], [h9, "no-such"]] as const) {
      const none = await w.run(["house", "add", "look-map", id, "--layer", layer, "--json"], AGENT);
      assert.notEqual(none.code, 0);
      assert.match(`${none.err}${none.out}`, /house\.map\.none/u);
    }
    await w.ok(["house", "add", "location", h14, "--lat", "49.8119", "--lon", "15.4330", "--certainty", "guess"], AGENT);
    assert.match((await w.run(["house", "add", "look-map", h14, "--layer", "cz-relief", "--json"], AGENT)).out, /house\.map\.none/u);
    assert.equal(srv.asked.length, asked);
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("asked in the terminal and in the app: a task of each house that only looks for its picture, on top in their order; the brief; done with its picture or why none; the panorama by hand; /status, GET /houses old and new", opts, async () => {
  const clock = fixedClock();
  const w = new World();
  Object.assign(w.env, clock.env);
  const srv = await services();
  try {
    const { h9, h14 } = await village(w, srv.base);
    // the person's: an agent is refused, no terminal needs --yes
    assert.notEqual((await w.run(["house", "picture", h9, "--find", "--yes"], AGENT)).code, 0);
    const needs = await w.run(["house", "picture", h9, "--find", "--json"]);
    assert.notEqual(needs.code, 0);
    assert.match(needs.out, /needs-input|house\.picture/u);
    assert.deepEqual(findTasks(w, h9), []);
    // several, in their order, the person's point of one
    const cli = (await w.ok(["house", "picture", h14, h9, "--find", "--yes", "--points", JSON.stringify({ [h14]: { lat: 49.8119, lon: 15.433 } }), "--json"])).json;
    assert.deepEqual(cli.tasks.map((t: any) => [t.house, t.made]), [[h14, true], [h9, true]]);
    const [t14] = findTasks(w, h14);
    const [t9] = findTasks(w, h9);
    assert.deepEqual(t14!.lookPoint, { lat: 49.8119, lon: 15.433 });
    assert.equal(t9!.lookPoint, undefined);
    assert.ok(t14!.queueAt!.at > t9!.queueAt!.at, "the first asked first in the queue");
    assert.deepEqual([t9!.queueAt!.do, !!t9!.asked], ["next", true]);
    assert.deepEqual(validateRecord(t14 as never), []);
    // the house's point never changed by the person's point of a task
    assert.equal(house(w, h14)?.location, undefined);
    // the brief: its look first (none yet), candidates, look-picture, look-map, free only, no panorama
    const brief = houseBrief(open(w), t9!)!;
    assert.match(brief, new RegExp(`strom house candidates ${h9}`, "u"));
    assert.match(brief, new RegExp(`strom house add look ${h9}`, "u"));
    assert.match(brief, new RegExp(`strom house add look-map ${h9}`, "u"));
    assert.match(brief, /only under a free licence/u);
    assert.match(brief, /street panorama .*never/u);
    assert.match(houseBrief(open(w), t14!)!, /the person's point 49\.8119, 15\.433/u);
    // done only with its picture or why none; then pictureSearch
    await w.ok(["house", "add", "look", h9, "--text", "chalupa", "--certainty", "guess"], AGENT);
    await w.ok(["house", "add", "look-map", h9], AGENT);
    const done = await w.run(["task", "done", t9!.id, "--result", "obrázek z mapy"], AGENT);
    assert.equal(done.code, 0, done.out + done.err);
    const ps = house(w, h9).pictureSearch!;
    assert.deepEqual([ps.found, ps.task, ps.text], [true, t9!.id, undefined]);

    // the beta app's research: its gate from 3.39.0-beta.2
    w.env.STROM_APP_URL = "https://beta.stromapp.info/run/";
    const info = (await w.ok(["live", "start", "--json"])).json as { url: string };
    const url = info.url;
    try {
      const status = (await request(`${url}/status?app=3.40.0`)).body;
      for (const f of ["house.findPicture", "house.pictureKind", "settings.privatePictures", "house.manualTask"]) assert.ok(status.features.includes(f), f);
      assert.equal(status.houses.privatePictures, false);
      // what a search for a picture takes: none measured here yet (status.houses.estimate, where the tree's people have houses)
      assert.deepEqual(houseEstimate(open(w)).perPicture, { minutes: PICTURE_MINUTES, measured: false });
      // the app asks: already alive — given back, a house with its picture (a view from the map is none) asked again
      const asked = await request(`${url}/houses/picture`, "POST", { houses: [h14, h9], find: true });
      assert.equal(asked.status, 200, JSON.stringify(asked.body));
      assert.deepEqual(asked.body.tasks.map((t: any) => [t.house, t.task, t.made]), [[h14, t14!.id, false], [h9, asked.body.tasks[1].task, true]]);
      assert.deepEqual(asked.body.skipped, []);
      assert.ok(asked.body.head && asked.body.parent);
      const row = ((await request(`${url}/houses?app=3.40.0`)).body.houses as any[]).find((h) => h.id === h14);
      assert.equal(row.look.find, true);
      // refused: more than a hundred, a bad point, a strange body, the photo of one taken in
      const many = await request(`${url}/houses/picture`, "POST", { houses: Array.from({ length: 101 }, (_, i) => `A${String(i + 1).padStart(4, "0")}`), find: true });
      assert.deepEqual([many.status, many.body.code, many.body.reasonCode], [400, "house.body", "house.picture.many"]);
      for (const body of [{ house: h9, find: true, points: { [h9]: { lat: 91, lon: 0 } } }, { house: h9, find: "yes" }, { house: h9, houses: [h9], find: true }, { house: h9, find: true, more: 1 }]) {
        const r = await request(`${url}/houses/picture`, "POST", body);
        assert.deepEqual([r.status, r.body.code], [400, "house.body"], JSON.stringify([body, r.body]));
      }
      // the person turns pictures for private use on in the app
      const on = await request(`${url}/settings/pictures`, "POST", { private: true });
      assert.deepEqual([on.status, on.body.private], [200, true], JSON.stringify(on.body));
      assert.notEqual(on.body.head, on.body.parent);
      const same = await request(`${url}/settings/pictures`, "POST", { private: true });
      assert.deepEqual([same.status, same.body.head === same.body.parent], [200, true]);
      assert.equal((await request(`${url}/settings/pictures`, "POST", { private: "on" })).body.code, "settings.body");
      assert.equal((await request(`${url}/status`)).body.houses.privatePictures, true);
      // a private photo of no. 9: an old app (unknown, or before the gate) never sees it, nor its material; a new app does
      const priv = (await w.ok(["house", "add", "look-picture", h9, "--url", "https://example.org/realitky/9", "--file", `${srv.base}/foto/9.jpg`, "--private", "--json"], AGENT)).json;
      const old = (await request(`${url}/houses/${h9}`)).body;
      assert.ok(!old.look.images.some((i: any) => i.private), "an old app: no picture for private use");
      assert.ok(old.look.images.some((i: any) => i.kind === "map"), "the view from the map among the look's images");
      assert.ok(!old.materials.some((m: any) => m.id === priv.input), "nor its material");
      assert.equal(old.summary.picture, undefined, "an old app: a view from the map is no picture of the house");
      assert.equal((await request(`${url}/houses/${h9}?app=3.39.0-beta.1`)).body.summary.picture, undefined, "before the gate");
      {
        assert.equal(appShowsPictureKind(new Settings(w.env, {}), "3.39.0-beta.2"), true, "the beta app's research");
        const neu = (await request(`${url}/houses/${h9}?app=3.39.0-beta.2`)).body;
        assert.deepEqual([neu.summary.picture.kind, neu.summary.picture.private], ["photo", true]);
        assert.ok(neu.look.images.some((i: any) => i.private && i.file === priv.input));
        assert.ok(neu.materials.some((m: any) => m.id === priv.input && m.sha && m.mime === "image/jpeg"));
        const row = ((await request(`${url}/houses?app=3.39.0-beta.2`)).body.houses as any[]).find((h) => h.id === h9);
        assert.deepEqual([row.summary.picture.kind, row.summary.pictureSearch.found], ["photo", true]);
      }
      // the panorama by hand: a waiting task for the person alone, never run nor woken by an agent; done closes it
      const pano = await request(`${url}/houses/manual`, "POST", { houses: [h9], what: "panorama", points: { [h9]: { lat: 49.81251, lon: 15.43198 } } });
      assert.equal(pano.status, 200, JSON.stringify(pano.body));
      const pt = open(w).get<Task>(pano.body.tasks[0].task)!;
      assert.deepEqual([pt.state, pt.wait?.kind, pt.wait?.human, pt.wait?.url], ["waiting", "web", true, "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=49.812510,15.431980"]);
      assert.deepEqual(validateRecord(pt as never), []);
      const wake = await w.run(["task", "wake", pt.id], AGENT);
      assert.notEqual(wake.code, 0);
      assert.match(`${wake.out}${wake.err}`, /task\.human|person/u);
      const again = await request(`${url}/houses/manual`, "POST", { house: h9, what: "panorama" });
      assert.deepEqual([again.body.tasks[0].task, again.body.tasks[0].made], [pt.id, false]);
      const closed = await request(`${url}/houses/manual`, "POST", { houses: [h9], what: "panorama", done: true });
      assert.deepEqual([closed.status, closed.body.closed], [200, [pt.id]]);
      assert.equal(open(w).get<Task>(pt.id)!.state, "done");
      const nothing = await request(`${url}/houses/manual`, "POST", { houses: [h14], what: "panorama", done: true });
      assert.deepEqual([nothing.status, nothing.body.closed], [200, []]);
      assert.equal((await request(`${url}/houses/manual`, "POST", { house: h9, what: "photo" })).body.code, "house.body");
    } finally {
      await w.run(["live", "stop"]);
    }
    for (const f of ["house.findPicture", "house.pictureKind", "settings.privatePictures", "house.manualTask"]) assert.ok((BRIDGE_FEATURES as readonly string[]).includes(f), f);
  } finally {
    srv.close();
    w.cleanup();
    clock.stop();
  }
});

test("the device's decisions: a picture looked for and the panorama by hand as asking for a story; pictures for private use the computer's", () => {
  const story = deviceAllows("POST", "houses/story", { house: "A12" });
  assert.deepEqual(deviceAllows("POST", "houses/picture", { houses: ["A12"], find: true }), { ...story, path: "houses/picture" });
  assert.deepEqual(deviceAllows("POST", "houses/manual", { house: "A12", what: "panorama" }), { ...story, path: "houses/manual" });
  const priv = deviceAllows("POST", "settings/pictures", { private: true });
  assert.equal(priv.ok, false);
  assert.equal((priv as { action?: string }).action, "settings.pictures");
});

test("the gate APP_SHOWS_PICTURE_KIND: the production app from 3.39.0, an unknown version never; its beta and development copies from 3.39.0-beta.2", () => {
  const prod = new Settings({ STROM_APP_URL: "https://stromapp.info/run/" }, {});
  const beta = new Settings({ STROM_APP_URL: "https://beta.stromapp.info/run/" }, {});
  assert.equal(APP_SHOWS_PICTURE_KIND, "3.39.0");
  assert.equal(APP_SHOWS_PICTURE_KIND_BETA, "3.39.0-beta.2");
  for (const v of [undefined, "3.38.9", "3.39.0-beta.2", "nonsense"]) assert.equal(appShowsPictureKind(prod, v), false, String(v));
  for (const v of ["3.39.0", "9.0.0"]) assert.equal(appShowsPictureKind(prod, v), true, v);
  for (const v of [undefined, "3.38.9", "3.39.0-beta.1", "nonsense"]) assert.equal(appShowsPictureKind(beta, v), false, `beta ${v}`);
  for (const v of ["3.39.0-beta.2", "3.39.0", "9.0.0"]) assert.equal(appShowsPictureKind(beta, v), true, `beta ${v}`);
});
